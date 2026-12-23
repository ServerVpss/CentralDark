#!/usr/bin/env python3
"""Restore the exact upstream reset files omitted from the pinned Docker image."""
import argparse
import hashlib
import json
from pathlib import Path, PurePosixPath
import re
import urllib.request


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("service_dir", type=Path, help="Existing EasyPanel omniroute service directory")
    parser.add_argument("--check", action="store_true", help="Verify installed files without downloads")
    args = parser.parse_args()
    service = args.service_dir.resolve(strict=True)
    if service.name != "omniroute" or not (service / "code" / "docker-compose.yml").is_file():
        parser.error("Expected the existing omniroute service directory")
    source = Path(__file__).resolve().parent
    manifest = json.loads((source / "upstream-reset-manifest.json").read_text())
    if manifest["repository"] != "cheaper-inference/OmniRoute":
        raise SystemExit("Unexpected upstream repository")
    commit = manifest["commit"]
    if not re.fullmatch(r"[0-9a-f]{40}", commit):
        raise SystemExit("Expected an immutable commit SHA")
    destination = service / "maintenance"
    pending = []
    verified = 0
    for entry in manifest["files"]:
        relative = PurePosixPath(entry["path"])
        if relative.is_absolute() or ".." in relative.parts:
            raise SystemExit("Invalid upstream relative path")
        target = destination.joinpath(*relative.parts)
        if not target.resolve().is_relative_to(destination.resolve()):
            raise SystemExit("Destination escapes the maintenance directory")
        expected = entry["sha256"]
        if target.exists():
            if hashlib.sha256(target.read_bytes()).hexdigest() != expected:
                raise SystemExit(f"Existing file differs; preserve and review: {relative}")
            verified += 1
            continue
        if args.check:
            raise SystemExit(f"Missing upstream file: {relative}")
        url = f"https://raw.githubusercontent.com/{manifest['repository']}/{commit}/{relative}"
        with urllib.request.urlopen(url, timeout=20) as response:
            payload = response.read(1024 * 1024 + 1)
        if len(payload) > 1024 * 1024 or hashlib.sha256(payload).hexdigest() != expected:
            raise SystemExit(f"Upstream integrity check failed: {relative}")
        pending.append((target, payload))
    # Fetch and verify the complete missing set before writing any file.
    for target, payload in pending:
        target.parent.mkdir(parents=True, exist_ok=True)
        with target.open("xb") as output:
            output.write(payload)
        target.chmod(0o644)
    print(json.dumps({"verified": verified, "installed": len(pending), "commit": commit}))


if __name__ == "__main__":
    main()
