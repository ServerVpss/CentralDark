#!/usr/bin/env python3
"""Resolve known CentralDark vault locations without reading or copying secret values.

Paths in the candidate catalog are relative to the installation, user home, or
system root. Only the selected runtime path is rendered as an absolute path.
This is a lookup helper for the existing VPS/MCP owners, not another vault.
"""
# #OBSERVACOES#
# @owner: scripts/vps/centraldark-vault-bootstrap-inventory.sh
# @doc_ref: infra/easypanel/README.md
# @last_updated: 2026-12-09T00:00:00Z
# @escopo: descoberta read-only de cofres e env_file observados, sem fixar cofre definitivo
from __future__ import annotations

import argparse
import json
import os
import sys
from pathlib import Path

_override = os.environ.get("CENTRALDARK_CORE_ROOT", "").strip()
if _override:
    if not Path(_override).is_absolute():
        raise SystemExit("CENTRALDARK_CORE_ROOT_MUST_BE_ABSOLUTE")
    CORE = Path(_override).expanduser().resolve(strict=False)
else:
    _source = Path(__file__)
    if not _source.is_file():
        raise SystemExit("CENTRALDARK_CORE_ROOT_REQUIRED_FOR_STDIN")
    CORE = _source.resolve().parents[2]
REPO = CORE.parent


def anchored(value: str, base: Path = CORE) -> Path:
    """Relative operator overrides are anchored to Core, never to the caller cwd."""
    p = Path(os.path.expanduser(value))
    return (p if p.is_absolute() else base / p).resolve(strict=False)


def environment():
    system = anchored(os.environ.get("CENTRALDARK_SYSTEM_ROOT") or "/")
    home = anchored(os.environ.get("CENTRALDARK_HOME") or os.environ.get("HOME") or str(Path.home()))
    xdg = anchored(os.environ["XDG_CONFIG_HOME"], home) if os.environ.get("XDG_CONFIG_HOME") else home / ".config"
    return system, home, xdg


def unique(paths):
    seen = set()
    for candidate in paths:
        if candidate is None:
            continue
        path = candidate.resolve(strict=False)
        if str(path) not in seen:
            seen.add(str(path))
            yield path


def override(name):
    value = os.environ.get(name, "").strip()
    return anchored(value) if value else None


def provider_roots():
    system, home, xdg = environment()
    return list(unique([
        override("CENTRALDARK_VAULT_ROOT"),
        system / "etc" / "centraldark" / "secrets",
        home / "CentralDark" / "secrets",
        home / "secrets",
        home / ".centraldark-secrets",
        xdg / "centraldark" / "secrets",
        CORE / "secrets",
        REPO / "secrets",
    ]))


def service_roots():
    system, _, _ = environment()
    return list(unique([
        system / "etc" / "easypanel" / "centraldark-private",
        system / "etc" / "easypanel" / "projects" / "centraldark" / "mcp" / "code",
        CORE / "apps" / "modulos" / "mcp",
    ]))


def file_candidates(purpose):
    system, _, _ = environment()
    service = service_roots()
    vaults = provider_roots()
    chosen_root = override("CENTRALDARK_VAULT_ROOT")
    if purpose == "mcp":
        return list(unique([
            override("CENTRALDARK_MCP_ENV_FILE"),
            service[0] / "mcp.env",
            *(root / "mcp.env" for root in vaults),
            service[2] / ".env",
        ]))
    if purpose == "github":
        return list(unique([
            override("CENTRALDARK_GITHUB_ENV_FILE"),
            *((chosen_root / name for name in ("github.env", ".env", "mcp.env")) if chosen_root else ()),
            override("CENTRALDARK_MCP_ENV_FILE"),
            service[0] / "mcp.env",
            *(p for root in vaults for p in (root / "github.env", root / ".env", root / "mcp.env")),
            service[2] / ".env",
            CORE / ".env",
            REPO / ".env",
        ]))
    if purpose == "pairing":
        return list(unique([
            override("CENTRALDARK_MCP_PAIRING_ENV_FILE"),
            service[0] / "mcp-pairing-public.env",
            *(root / "mcp-pairing-public.env" for root in vaults),
        ]))
    if purpose == "validator":
        return list(unique([
            override("CENTRALDARK_MCP_VALIDATOR_ENV_FILE"),
            service[1] / ".mcp-session-validator.env",
            service[2] / ".mcp-session-validator.env",
        ]))
    if purpose == "legacy-mcp":
        return list(unique([
            override("CENTRALDARK_MCP_LEGACY_ENV_FILE"),
            service[2] / ".env",
        ]))
    raise ValueError("unknown purpose")


def has_github_assignment(path):
    """Check only for a nonempty assignment; never return or log the value."""
    try:
        with path.open("r", encoding="utf-8", errors="replace") as handle:
            for line in handle:
                stripped = line.strip()
                if not stripped or stripped.startswith("#") or "=" not in stripped:
                    continue
                name, value = stripped.split("=", 1)
                name = name.removeprefix("export ").strip()
                if name not in {"GH_TOKEN", "GITHUB_TOKEN"}:
                    continue
                value = value.strip()
                if len(value) >= 2 and value[0] == value[-1] and value[0] in "'\"":
                    value = value[1:-1]
                if value.strip():
                    return True
    except OSError:
        return False
    return False


def existing_file(purpose):
    for path in file_candidates(purpose):
        if not (path.is_file() and os.access(path, os.R_OK)):
            continue
        if purpose == "github" and not has_github_assignment(path):
            continue
        return path
    return None


def provider_root_state():
    """Do not choose an empty directory over an already populated vault."""
    roots = [p for p in provider_roots() if p.is_dir() and os.access(p, os.R_OK | os.X_OK)]
    explicit = override("CENTRALDARK_VAULT_ROOT")
    if explicit is not None and explicit in roots:
        return explicit, "FOUND_EXPLICIT"
    populated = [root for root in roots if (root / ".env").is_file()
                 or any(path.is_file() for path in root.glob("*.env"))]
    if len(populated) == 1:
        return populated[0], "FOUND_POPULATED"
    if len(populated) > 1:
        return None, "AMBIGUOUS"
    if len(roots) == 1:
        return roots[0], "FOUND_EMPTY"
    if len(roots) > 1:
        return None, "AMBIGUOUS"
    return None, "MISSING"


def existing_provider_root():
    return provider_root_state()[0]


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    group = parser.add_mutually_exclusive_group(required=True)
    group.add_argument("--file", choices=("mcp", "github", "pairing", "validator", "legacy-mcp"))
    group.add_argument("--root", choices=("provider",))
    group.add_argument("--planned-root", action="store_true")
    group.add_argument("--roots", action="store_true")
    group.add_argument("--status", action="store_true")
    args = parser.parse_args()
    if args.file:
        path = existing_file(args.file)
        if path is None:
            print("VAULT_ENV_NOT_FOUND=" + args.file, file=sys.stderr)
            return 2
        print(path)
    elif args.root:
        path, status = provider_root_state()
        if path is None:
            print("VAULT_ROOT_" + status + "=provider", file=sys.stderr)
            return 3 if status == "AMBIGUOUS" else 2
        print(path)
    elif args.planned_root:
        system, _, _ = environment()
        print(override("CENTRALDARK_VAULT_ROOT") or (system / "etc" / "centraldark" / "secrets"))
    elif args.roots:
        for path in unique([*provider_roots(), *service_roots()]):
            if path.is_dir() and os.access(path, os.R_OK | os.X_OK):
                print(path)
    else:
        root, status = provider_root_state()
        files = {kind: existing_file(kind) for kind in ("mcp", "github", "pairing", "validator")}
        print(json.dumps({
            "schema": "centraldark.vault-location",
            "mode": "READ_ONLY",
            "provider_root": {"status": status, "path": str(root) if root else None},
            "files": {kind: {"status": "FOUND" if p else "MISSING", "path": str(p) if p else None,
                              "candidates": len(file_candidates(kind))}
                      for kind, p in files.items()},
            "secret_values": "NOT_EMITTED",
            "authentication": "NOT_TESTED",
        }, ensure_ascii=False, sort_keys=True))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
