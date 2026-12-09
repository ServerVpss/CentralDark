"""Guard CentralDark review routing against upstream administrative drift."""

from __future__ import annotations

import re
import sys
from collections.abc import Iterator
from pathlib import Path

# This is a repository routing allowlist, not a runtime permission claim.
# Extend it only after verifying the identity's repository access and role.
OWNERS = frozenset({"@segredounlock"})
WORKFLOW_ROOTS = (
    ".github/workflows",
    ".github/actions",
    "CentralDark-Core/.github/workflows",
)
UPSTREAM_REVIEW_REF = re.compile(
    r"\bhermes[-_]agent[-_]core\b|\borgs/nousresearch/teams(?:[/\s'\"?]|$)",
    re.IGNORECASE,
)


def policy_lines(text: str) -> Iterator[tuple[int, str]]:
    for line_no, line in enumerate(text.splitlines(), 1):
        value = line.strip()
        if value and not value.startswith("#"):
            yield line_no, value


def owner_errors(text: str) -> Iterator[str]:
    lines = list(policy_lines(text))
    if not lines:
        yield ".github/CODEOWNERS: no active rules"
    for line_no, rule in lines:
        _, *owners = rule.split()
        owners = owners[:owners.index("#")] if "#" in owners else owners
        if not owners or not set(owners) <= OWNERS:
            yield f".github/CODEOWNERS:{line_no}: unverified or missing review owner"


def workflow_errors(text: str, path: str) -> Iterator[str]:
    for line_no, line in policy_lines(text):
        if UPSTREAM_REVIEW_REF.search(line):
            yield f"{path}:{line_no}: upstream administrative review reference"


def check(root: Path) -> list[str]:
    owners = root / ".github/CODEOWNERS"
    try:
        errors = list(owner_errors(owners.read_text(encoding="utf-8-sig")))
    except (OSError, UnicodeError):
        errors = [".github/CODEOWNERS: could not read active review routing"]
    for directory in WORKFLOW_ROOTS:
        for path in sorted((root / directory).rglob("*")):
            if path.suffix not in {".yaml", ".yml"} or path.is_dir():
                continue
            rel = path.relative_to(root).as_posix()
            try:
                if path.is_symlink() or not path.resolve().is_relative_to(root):
                    raise ValueError("not a repository file")
                errors.extend(workflow_errors(path.read_text(encoding="utf-8-sig"), rel))
            except (OSError, UnicodeError, ValueError):
                errors.append(f"{rel}: could not inspect workflow review routing")
    return errors


def main() -> int:
    errors = check(Path.cwd().resolve())
    for error in errors:
        print(error, file=sys.stderr)
    if not errors:
        print("CentralDark review routing: static checks passed; reviewer eligibility is separate.")
    return 1 if errors else 0


if __name__ == "__main__":
    raise SystemExit(main())
