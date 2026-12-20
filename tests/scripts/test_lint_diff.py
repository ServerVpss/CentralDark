"""Regression tests for advisory lint report integrity."""

import json
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

SCRIPT = Path(__file__).resolve().parents[2] / "scripts" / "lint_diff.py"
CORE_PATH = Path("CentralDark-Core/scripts/probe.py")


class LintDiffTests(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.root = Path(tmp.name)
        self.base = self.root / "base"
        self.head = self.root / "head"
        self.base.mkdir()
        self.head.mkdir()
        for tool in ("ruff", "ty"):
            for root in (self.base, self.head):
                (root / f"{tool}.json").write_text("[]", encoding="utf-8")

    def compare(self):
        return subprocess.run(
            [
                sys.executable, str(SCRIPT),
                "--base-root", str(self.base),
                "--base-ruff", str(self.base / "ruff.json"),
                "--base-ty", str(self.base / "ty.json"),
                "--head-ruff", str(self.head / "ruff.json"),
                "--head-ty", str(self.head / "ty.json"),
            ],
            cwd=self.head, capture_output=True, text=True, encoding="utf-8", check=False,
        )

    def test_only_valid_empty_arrays_report_clean(self):
        result = self.compare()
        self.assertEqual(result.returncode, 0, result.stderr)
        self.assertEqual(result.stdout.count("Total:** 0 on HEAD, 0 on base"), 2)

    def test_unusable_head_reports_cannot_claim_clean_or_fixed(self):
        report = self.head / "ruff.json"
        bad_reports = (None, "", " ", "{", "{}", "null", "[null]", "[{}]")
        for content in bad_reports:
            with self.subTest(content=content):
                if content is None:
                    report.unlink(missing_ok=True)
                else:
                    report.write_text(content, encoding="utf-8")
                result = self.compare()
                self.assertEqual(result.returncode, 2)
                self.assertIn("**INCOMPLETE**", result.stdout)
                self.assertIn("ruff HEAD:", result.stderr)
                ruff_section = result.stdout.split("## ty")[0]
                self.assertNotIn("Total:", ruff_section)
                self.assertNotIn("Fixed issues", ruff_section)

    def test_bad_base_is_incomplete_without_hiding_independent_tool(self):
        (self.base / "ty.json").write_bytes(b"\xff")
        result = self.compare()
        self.assertEqual(result.returncode, 2)
        self.assertIn("ty base:", result.stderr)
        self.assertIn("## ruff\n\n**Total:", result.stdout)
        self.assertIn("## ty (type checker)\n\n**INCOMPLETE**", result.stdout)

    def test_core_paths_match_across_checkout_roots_and_line_shifts(self):
        for root, line in ((self.base, 3), (self.head, 8)):
            entry = {
                "code": "F401",
                "filename": str(root / CORE_PATH),
                "location": {"row": line, "column": 8},
                "message": "unused import",
            }
            (root / "ruff.json").write_text(json.dumps([entry]), encoding="utf-8")
        entry = {
            "check_name": "invalid-assignment",
            "description": "incompatible assignment",
            "location": {
                "path": CORE_PATH.as_posix(),
                "positions": {"begin": {"line": 10, "column": 4}},
            },
        }
        (self.head / "ty.json").write_text(json.dumps([entry]), encoding="utf-8")
        result = self.compare()
        self.assertEqual(result.returncode, 0, result.stderr)
        self.assertIn("**Unchanged:** 1", result.stdout)
        self.assertIn(f"{CORE_PATH.as_posix()}:10:4: [invalid-assignment]", result.stdout)
        self.assertNotIn(str(self.root), result.stdout)
