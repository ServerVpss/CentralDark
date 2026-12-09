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
        reason_code = "READBACK_INVALID"
        try:
            if not source:
                reason_code = "READBACK_MISSING"
                raise ValueError("no live readback supplied")
            p = Path(source)
            identity = p.resolve(strict=True)
            if identity in seen:
                reason_code = "READBACK_ALIAS"
                raise ValueError("same readback as " + seen[identity])
            seen[identity] = surface
            if surface == "package" and not p.is_file():
                raise ValueError("package ZIP required")
            files = manifest(p)
            if surface == "main":
                base = files
            if base is None:
                reason_code = "CANONICAL_UNAVAILABLE"
                raise ValueError("canonical readback unavailable")
            missing = sorted(base.keys() - files.keys())
            extra = sorted(files.keys() - base.keys())
            changed = sorted(k for k in base.keys() & files.keys() if base[k] != files[k])
            ok = not (missing or extra or changed)
            rows[surface] = {"status": "PASS" if ok else "PENDING", "files": len(files),
                             "expected": len(base), "missing": missing, "extra": extra,
                             "changed": changed, "manifest_sha256": digest(json.dumps(files, sort_keys=True).encode())}
        except (OSError, ValueError, RuntimeError, zipfile.BadZipFile) as exc:
            rows[surface] = {"status": "PENDING", "reason": str(exc), "reason_code": reason_code}
    ok = all(row["status"] == "PASS" for row in rows.values())
    return {"content_gate": "PASS" if ok else "PENDING", "surfaces": rows,
            "evolution": evolution_findings(rows),
            "limit": "Content equality only. Provenance, backup, tests and runtime gates remain required."}


def evolution_findings(rows):
    """Stable findings for the existing !EVOLVE receipt; no writes or self-approval."""
    actions = {
        "READBACK_MISSING": "Obter leitura autorizada ou registrar fronteira e cursor.",
        "READBACK_ALIAS": "Obter leitura independente do destino real.",
        "READBACK_INVALID": "Reproduzir erro e corrigir somente leitura ou pacote afetado.",
        "CANONICAL_UNAVAILABLE": "Recuperar fonte MAIN autenticada antes de comparar.",
        "FILE_MISSING": "Restaurar arquivo canonico pelo owner e conferir inventario.",
        "FILE_EXTRA": "Classificar delta local; preservar ate reconciliacao autorizada.",
        "FILE_CHANGED": "Comparar baseline e delta; reconciliar pelo owner sem sobrescrever trabalho alheio.",
    }
    findings = []
    for surface in REQUIRED:
        row = rows[surface]
        if row["status"] == "PASS":
            continue
        items = [(code, path) for key, code in (("missing", "FILE_MISSING"),
                 ("extra", "FILE_EXTRA"), ("changed", "FILE_CHANGED"))
                 for path in row.get(key, [])]
        if not items:
            items = [(row.get("reason_code", "READBACK_INVALID"), "")]
        for code, path in items:
            key = json.dumps([SKILL, surface, code, path], ensure_ascii=True, separators=(",", ":"))
            findings.append({"finding_id": digest(key.encode())[:24], "surface": surface,
                             "code": code, "relative_path": path, "action": actions[code],
                             "disposition": "EVOLVE_REQUIRED", "cause": "TO_BE_PROVED"})
    return {"status": "REQUIRED" if findings else "NO_NEW_FINDINGS",
            "owner": SKILL, "findings": findings,
            "closure": "Existing RASTRO: recover finding_id, prove cause, correct or record real boundary, regression test, recheck, crystallize verified learning. No automatic edits or approval."}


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

    def test_evolve_each_missing_surface(self):
        for name in REQUIRED:
            with self.subTest(surface=name):
                r = check({k: v for k, v in self.paths.items() if k != name})
                self.assertEqual(r["evolution"]["status"], "REQUIRED")
                self.assertTrue(any(f["surface"] == name and f["code"] == "READBACK_MISSING"
                                    for f in r["evolution"]["findings"]))

    def test_evolve_each_file_delta(self):
        target = self.paths["chatgpt"]
        (target / "SKILL.md").write_text("old", encoding="utf-8")
        (target / "extra.txt").write_text("extra", encoding="utf-8")
        (self.paths["main"] / "new.txt").write_text("new", encoding="utf-8")
        r = check(self.paths)
        fs = [f for f in r["evolution"]["findings"] if f["surface"] == "chatgpt"]
        self.assertEqual({(f["code"], f["relative_path"]) for f in fs},
                         {("FILE_CHANGED", "SKILL.md"), ("FILE_EXTRA", "extra.txt"), ("FILE_MISSING", "new.txt")})
        self.assertEqual(len({f["finding_id"] for f in fs}), len(fs))
        self.assertTrue(all(f["disposition"] == "EVOLVE_REQUIRED" for f in fs))

    def test_evolve_same_failure_stable_id(self):
        target = self.paths["chatgpt"] / "SKILL.md"
        target.write_text("old", encoding="utf-8")
        first = check(self.paths)["evolution"]["findings"]
        target.write_text("different old", encoding="utf-8")
        second = check(self.paths)["evolution"]["findings"]
        self.assertEqual(first, second)

    def test_evolve_recheck_does_not_approve_learning(self):
        target = self.paths["chatgpt"] / "SKILL.md"
        target.write_text("old", encoding="utf-8")
        prior = check(self.paths)
        self.assertEqual(prior["evolution"]["status"], "REQUIRED")
        target.write_bytes((self.paths["main"] / "SKILL.md").read_bytes())
        after = check(self.paths)
        self.assertEqual(after["content_gate"], "PASS")
        self.assertEqual(after["evolution"]["status"], "NO_NEW_FINDINGS")
        self.assertEqual(after["evolution"]["findings"], [])
        self.assertIn("No automatic edits or approval", after["evolution"]["closure"])

    def test_evolve_alias_and_corrupt_package(self):
        self.paths["chatgpt"] = self.paths["main"]
        self.paths["package"].write_bytes(b"bad zip")
        fs = check(self.paths)["evolution"]["findings"]
        self.assertEqual({(f["surface"], f["code"]) for f in fs},
                         {("chatgpt", "READBACK_ALIAS"), ("package", "READBACK_INVALID")})

    def test_extra_file_blocks_gate(self):
        (self.paths["chatgpt"] / "unexpected.txt").write_text("extra", encoding="utf-8")
        result = check(self.paths)
        self.assertEqual(result["surfaces"]["chatgpt"]["status"], "PENDING")
        self.assertEqual(result["content_gate"], "PENDING")

    def test_nonmandatory_missing_file_blocks_surface(self):
        (self.paths["main"] / "receipt.md").write_text("required by manifest", encoding="utf-8")
        result = check(self.paths)
        self.assertEqual(result["surfaces"]["chatgpt"]["missing"], ["receipt.md"])
        self.assertEqual(result["surfaces"]["chatgpt"]["status"], "PENDING")

    def test_duplicate_zip_member_rejected(self):
        import warnings
        with warnings.catch_warnings():
            warnings.simplefilter("ignore", UserWarning)
            with zipfile.ZipFile(self.paths["package"], "a") as archive:
                archive.writestr(SKILL + "/SKILL.md", "current")
        self.assertEqual(check(self.paths)["surfaces"]["package"]["status"], "PENDING")

    def test_zip_symlink_rejected(self):
        info = zipfile.ZipInfo(SKILL + "/link.txt")
        info.create_system = 3
        info.external_attr = 0o120777 << 16
        with zipfile.ZipFile(self.paths["package"], "a") as archive:
            archive.writestr(info, "SKILL.md")
        with self.assertRaisesRegex(ValueError, "duplicate or invalid package file"):
            manifest(self.paths["package"])

    def test_tree_symlink_rejected(self):
        from unittest.mock import patch
        root = self.paths["chatgpt"]
        target = root / "SKILL.md"
        real = Path.is_symlink
        # Deterministic fixture, even on Windows without symlink privilege.
        with patch.object(Path, "is_symlink", lambda p: p == target or real(p)):
            with self.assertRaisesRegex(ValueError, "symlink in readback"):
                manifest(root)

    def test_required_metadata_rejected_at_manifest(self):
        (self.paths["main"] / "agents/openai.yaml").unlink()
        with self.assertRaisesRegex(ValueError, "incomplete skill"):
            manifest(self.paths["main"])

    def test_cli_pending_exit_is_nonzero(self):
        import subprocess
        command = [sys.executable, "-B", __file__]
        for name in REQUIRED:
            if name != "chatgpt":
                command.extend(["--" + name, str(self.paths[name])])
        proc = subprocess.run(command, capture_output=True, text=True, encoding="utf-8", timeout=15)
        self.assertEqual(json.loads(proc.stdout)["content_gate"], "PENDING")
        self.assertEqual(proc.returncode, 2)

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
