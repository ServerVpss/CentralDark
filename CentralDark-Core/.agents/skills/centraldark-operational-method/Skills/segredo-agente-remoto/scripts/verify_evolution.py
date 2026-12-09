#!/usr/bin/env python3
"""Read-only content gate for the existing Segredo Agente Remoto !EVOLVE.

Use independently acquired, authenticated readbacks, never copies of the upload
candidate presented as installed surfaces. This gate checks bytes, not source
provenance, platform permissions, backup restorability or runtime behavior.
"""
import argparse
import hashlib
import json
from pathlib import Path, PurePosixPath
import sys
import tempfile
import unittest
import zipfile

SKILL = "segredo-agente-remoto"
REQUIRED = ("main", "casa", "hermes", "chatgpt", "package")


def digest(data):
    return hashlib.sha256(data).hexdigest()


def manifest(path):
    path = Path(path)
    result = {}
    if path.is_symlink():
        raise ValueError("symlink root")
    if path.is_dir():
        for item in sorted(path.rglob("*")):
            if item.is_symlink():
                raise ValueError("symlink in readback")
            if item.is_file():
                result[item.relative_to(path).as_posix()] = digest(item.read_bytes())
            elif not item.is_dir():
                raise ValueError("nonregular file")
    elif path.is_file():
        with zipfile.ZipFile(path) as archive:
            for item in archive.infolist():
                name = item.filename
                parts = PurePosixPath(name).parts
                if not parts or ".." in parts or "\\" in name or parts[0] != SKILL:
                    raise ValueError("invalid package path")
                if item.is_dir():
                    continue
                rel = PurePosixPath(*parts[1:]).as_posix()
                if rel == "." or rel in result or (item.external_attr >> 16) & 0o170000 == 0o120000:
                    raise ValueError("duplicate or invalid package file")
                result[rel] = digest(archive.read(item))
    else:
        raise ValueError("readback missing")
    if not {"SKILL.md", "agents/openai.yaml"}.issubset(result):
        raise ValueError("incomplete skill")
    return result


def check(paths):
    rows = {}
    seen = {}
    base = None
    for surface in REQUIRED:
        source = paths.get(surface)
        try:
            if not source:
                raise ValueError("no live readback supplied")
            p = Path(source)
            identity = p.resolve(strict=True)
            if identity in seen:
                raise ValueError("same readback as " + seen[identity])
            seen[identity] = surface
            if surface == "package" and not p.is_file():
                raise ValueError("package ZIP required")
            files = manifest(p)
            if surface == "main":
                base = files
            if base is None:
                raise ValueError("canonical readback unavailable")
            missing = sorted(base.keys() - files.keys())
            extra = sorted(files.keys() - base.keys())
            changed = sorted(k for k in base.keys() & files.keys() if base[k] != files[k])
            ok = not (missing or extra or changed)
            rows[surface] = {"status": "PASS" if ok else "PENDING", "files": len(files),
                             "expected": len(base), "missing": missing, "extra": extra,
                             "changed": changed, "manifest_sha256": digest(json.dumps(files, sort_keys=True).encode())}
        except (OSError, ValueError, RuntimeError, zipfile.BadZipFile) as exc:
            rows[surface] = {"status": "PENDING", "reason": str(exc)}
    ok = all(row["status"] == "PASS" for row in rows.values())
    return {"content_gate": "PASS" if ok else "PENDING", "surfaces": rows,
            "limit": "Content equality only. Provenance, backup, tests and runtime gates remain required."}


class Regression(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.addCleanup(self.tmp.cleanup)
        root = Path(self.tmp.name)
        self.paths = {}
        for surface in REQUIRED[:-1]:
            p = root / surface
            (p / "agents").mkdir(parents=True)
            (p / "SKILL.md").write_text("current", encoding="utf-8")
            (p / "agents/openai.yaml").write_text("same", encoding="utf-8")
            self.paths[surface] = p
        self.paths["package"] = root / "skill.zip"
        with zipfile.ZipFile(self.paths["package"], "w") as z:
            for p in self.paths["main"].rglob("*"):
                if p.is_file():
                    z.write(p, SKILL + "/" + p.relative_to(self.paths["main"]).as_posix())

    def test_complete(self):
        self.assertEqual(check(self.paths)["content_gate"], "PASS")

    def test_every_surface_required(self):
        for name in REQUIRED:
            with self.subTest(surface=name):
                self.assertEqual(check({k: v for k, v in self.paths.items() if k != name})["content_gate"], "PENDING")

    def test_stale_chatgpt(self):
        (self.paths["chatgpt"] / "SKILL.md").write_text("old", encoding="utf-8")
        r = check(self.paths)
        self.assertEqual(r["content_gate"], "PENDING")
        self.assertEqual(r["surfaces"]["chatgpt"]["changed"], ["SKILL.md"])

    def test_partial_chatgpt(self):
        (self.paths["chatgpt"] / "agents/openai.yaml").unlink()
        self.assertEqual(check(self.paths)["content_gate"], "PENDING")

    def test_extra_chatgpt(self):
        (self.paths["chatgpt"] / "extra.txt").write_text("drift", encoding="utf-8")
        self.assertEqual(check(self.paths)["surfaces"]["chatgpt"]["extra"], ["extra.txt"])

    def test_candidate_alias(self):
        self.paths["chatgpt"] = self.paths["main"]
        self.assertEqual(check(self.paths)["content_gate"], "PENDING")

    def test_corrupt_package(self):
        self.paths["package"].write_bytes(b"not zip")
        self.assertEqual(check(self.paths)["content_gate"], "PENDING")

    def test_other_surface_drift(self):
        for surface in ("casa", "hermes"):
            with self.subTest(surface=surface):
                (self.paths[surface] / "SKILL.md").write_text("old", encoding="utf-8")
                self.assertEqual(check(self.paths)["surfaces"][surface]["status"], "PENDING")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    for name in REQUIRED:
        parser.add_argument("--" + name, type=Path)
    parser.add_argument("--self-test", action="store_true")
    args = parser.parse_args()
    if args.self_test:
        result = unittest.TextTestRunner(verbosity=2).run(unittest.defaultTestLoader.loadTestsFromTestCase(Regression))
        return 0 if result.wasSuccessful() else 1
    result = check(vars(args))
    print(json.dumps(result, ensure_ascii=False, indent=2))
    return 0 if result["content_gate"] == "PASS" else 2


if __name__ == "__main__":
    sys.exit(main())
