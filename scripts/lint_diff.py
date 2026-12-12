#!/usr/bin/env python3
"""Diff ruff + ty diagnostic reports between two git refs.

Produces a Markdown summary suitable for `$GITHUB_STEP_SUMMARY` and for PR
comments. Compares issues by file, rule and message, ignoring line-only shifts.

Usage:
    lint_diff.py \\
        --base-ruff base/ruff.json --head-ruff head/ruff.json \\
        --base-ty   base/ty.json   --head-ty   head/ty.json \\
        [--base-ref origin/main] [--head-ref HEAD]

A successful scan with no findings is represented by a JSON array [].
Missing or unusable reports make the comparison incomplete (exit 2).
"""

from __future__ import annotations

import argparse
import json
import os
import sys
from collections import Counter
from pathlib import Path


def _load_json(path: Path) -> list:
    data = json.loads(path.read_text(encoding="utf-8-sig"))
    if not isinstance(data, list):
        raise ValueError("expected a JSON array")
    return data


def _normalize(entries: list, tool: str, root: Path) -> list[dict]:
    out = []
    for index, entry in enumerate(entries, 1):
        try:
            if tool == "ruff":
                filename, rule, message = entry["filename"], entry["code"], entry["message"]
                location = entry["location"]
                line, column = location["row"], location["column"]
            else:
                location = entry["location"]
                start = location["positions"]["begin"]
                filename, rule = location["path"], entry["check_name"]
                message = entry["description"]
                line, column = start["line"], start.get("column")
            if not all(isinstance(v, str) and v for v in (filename, rule, message)):
                raise ValueError("expected a path, rule and message")
            if type(line) is not int or line < 1:
                raise ValueError("invalid line")
            if column is not None and (type(column) is not int or column < 1):
                raise ValueError("invalid column")
        except (KeyError, TypeError, AttributeError, ValueError) as exc:
            raise ValueError(f"invalid {tool} entry #{index}") from exc
        out.append({
            "rule": rule,
            "path": Path(os.path.relpath(root / filename, root)).as_posix(),
            "line": line,
            "column": column,
            "message": message,
        })
    return out


def _read_report(
    path: Path, tool: str, root: Path
) -> tuple[list[dict] | None, str | None]:
    try:
        return _normalize(_load_json(path), tool, root), None
    except FileNotFoundError:
        return None, "missing report (scan did not produce a usable report)"
    except json.JSONDecodeError:
        return None, "empty or invalid JSON"
    except (OSError, ValueError) as exc:
        reason = str(exc) if type(exc) is ValueError else type(exc).__name__
        return None, reason


def _key(d: dict) -> tuple[str, str, str]:
    """Stable diagnostic identity across commits: (path, rule, message)."""
    # Intentionally omit line so unrelated edits above an issue don't flag it
    # as "new". Same file + same rule + same message = same issue.
    return (d["path"], d["rule"], d["message"])


def _diff(base: list[dict], head: list[dict]) -> tuple[list[dict], list[dict], list[dict]]:
    base_map = {_key(d): d for d in base}
    head_map = {_key(d): d for d in head}
    base_keys = set(base_map)
    head_keys = set(head_map)
    new_keys = head_keys - base_keys
    fixed_keys = base_keys - head_keys
    unchanged_keys = base_keys & head_keys
    # Return head entries for new (current line numbers), base entries for fixed
    return (
        [head_map[k] for k in new_keys],
        [base_map[k] for k in fixed_keys],
        [head_map[k] for k in unchanged_keys],
    )


def _rule_counts(entries: list[dict]) -> list[tuple[str, int]]:
    return Counter(e["rule"] for e in entries).most_common()


def _section(title: str, entries: list[dict], limit: int = 25) -> str:
    if not entries:
        return f"**{title}:** none\n"
    lines = [f"**{title} ({len(entries)}):**\n"]
    # Group by rule for readability
    counts = _rule_counts(entries)
    lines.append("| Rule | Count |")
    lines.append("| --- | ---: |")
    for rule, count in counts[:15]:
        lines.append(f"| `{rule}` | {count} |")
    if len(counts) > 15:
        lines.append(f"| _+{len(counts) - 15} more rules_ | |")
    lines.append("")
    lines.append("<details><summary>First entries</summary>\n")
    lines.append("```")
    for e in entries[:limit]:
        position = f"{e['line']}:{e['column']}" if e['column'] is not None else str(e['line'])
        lines.append(f"{e['path']}:{position}: [{e['rule']}] {e['message']}")
    if len(entries) > limit:
        lines.append(f"... and {len(entries) - limit} more")
    lines.append("```")
    lines.append("</details>\n")
    return "\n".join(lines)


def _tool_report(
    tool_name: str,
    base: list[dict],
    head: list[dict],
) -> str:
    new, fixed, unchanged = _diff(base, head)
    delta = len(head) - len(base)
    delta_str = f"+{delta}" if delta > 0 else str(delta)
    emoji = "🆕" if delta > 0 else ("✅" if delta < 0 else "➖")

    lines = [f"## {tool_name}\n"]
    lines.append(
        f"**Total:** {len(head)} on HEAD, {len(base)} on base "
        f"({emoji} {delta_str})\n"
    )
    lines.append(_section("🆕 New issues", new))
    lines.append(_section("✅ Fixed issues", fixed))
    lines.append(
        f"**Unchanged:** {len(unchanged)} pre-existing issues carried over.\n"
    )
    return "\n".join(lines)


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--base-ruff", type=Path, required=True)
    ap.add_argument("--head-ruff", type=Path, required=True)
    ap.add_argument("--base-ty", type=Path, required=True)
    ap.add_argument("--head-ty", type=Path, required=True)
    ap.add_argument("--base-ref", default="base")
    ap.add_argument("--head-ref", default="HEAD")
    ap.add_argument("--base-root", type=Path, default=Path.cwd())
    ap.add_argument(
        "--output", type=Path, help="Write summary to this file instead of stdout"
    )
    args = ap.parse_args()

    buf = [f"# 🔎 Lint report: `{args.head_ref}` vs `{args.base_ref}`\n"]
    complete = True
    reports = (
        ("ruff", "ruff", args.base_ruff, args.head_ruff),
        ("ty (type checker)", "ty", args.base_ty, args.head_ty),
    )
    for label, tool, base_path, head_path in reports:
        base, base_error = _read_report(base_path, tool, args.base_root)
        head, head_error = _read_report(head_path, tool, Path.cwd())
        if base is not None and head is not None:
            buf.append(_tool_report(label, base, head))
            continue
        complete = False
        buf.append(f"## {label}\n\n**INCOMPLETE**: comparison unavailable.\n")
        for side, error in (("base", base_error), ("HEAD", head_error)):
            if error is not None:
                buf.append(f"- {side}: {error}\n")
                print(f"{tool} {side}: {error}", file=sys.stderr)

    buf.append("_Lint diagnostics are advisory. An incomplete comparison is not a clean result._\n")
    summary = "\n".join(buf)
    if args.output:
        args.output.write_text(summary, encoding="utf-8")
    else:
        print(summary)
    return 0 if complete else 2


if __name__ == "__main__":
    raise SystemExit(main())
