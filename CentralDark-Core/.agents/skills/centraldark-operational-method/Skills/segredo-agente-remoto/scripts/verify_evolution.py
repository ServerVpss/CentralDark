#!/usr/bin/env python3
"""Read-only content gate for the existing Segredo Agente Remoto !EVOLVE.

Use independently acquired, authenticated readbacks, never copies of the upload
candidate presented as installed surfaces. This gate checks bytes, not source
provenance, platform permissions, backup restorability or runtime behavior.
"""
import argparse
import hashlib
import json
import os
from pathlib import Path, PurePosixPath
import re
import subprocess
import sys
import tempfile
import unittest
import zipfile

SKILL = "segredo-agente-remoto"
REQUIRED = ("main", "casa", "hermes", "chatgpt", "package")
GIT_SCOPE = "CentralDark-Core/.agents/skills/centraldark-operational-method/Skills/" + SKILL
GIT_REMOTES = {
    "https://github.com/ServerVpss/CentralDark",
    "git@github.com:ServerVpss/CentralDark",
    "ssh://git@github.com/ServerVpss/CentralDark",
}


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


def pinned_main(repo, commit):
    """Build expected SHA-256s from Git objects, never a readback directory.

    The caller first verifies and fetches the published MAIN and supplies its
    exact commit. This read-only gate checks the local tracking ref against
    that pin; it does not assert that the tracking ref is freshly fetched.
    """
    if not repo or not re.fullmatch(r"[0-9a-f]{40}", commit or ""):
        raise ValueError("independent Git repository and full MAIN SHA required")
    repo = Path(repo).resolve(strict=True)
    env = {k: v for k, v in os.environ.items() if not k.startswith("GIT_")}
    env.update(GIT_NO_LAZY_FETCH="1", GIT_OPTIONAL_LOCKS="0")

    def git(*argv):
        try:
            return subprocess.run(
                ["git", "--no-replace-objects", "-C", str(repo), *argv],
                capture_output=True, check=True, timeout=15, env=env,
            ).stdout
        except (subprocess.SubprocessError, OSError) as exc:
            raise ValueError("cannot read pinned MAIN Git object") from exc

    remote = git("remote", "get-url", "origin").decode("utf-8").strip()
    if remote.removesuffix(".git") not in GIT_REMOTES:
        raise ValueError("unexpected origin for CentralDark MAIN")
    if git("rev-parse", "--verify", "refs/remotes/origin/main^{commit}").decode().strip() != commit:
        raise ValueError("MAIN pin does not match refs/remotes/origin/main")
    tree = git("rev-parse", "--verify", f"{commit}:{GIT_SCOPE}").decode().strip()
    if git("cat-file", "-t", tree).strip() != b"tree":
        raise ValueError("canonical skill is not a Git tree")
    files = {}
    for entry in git("ls-tree", "-r", "-z", tree).split(b"\0"):
        if not entry:
            continue
        header, raw_path = entry.split(b"\t", 1)
        mode, kind, oid = header.split()
        name = raw_path.decode("utf-8")
        if mode not in {b"100644", b"100755"} or kind != b"blob" or name in files:
            raise ValueError("canonical skill contains nonregular or duplicate entry")
        files[name] = digest(git("cat-file", "blob", oid.decode("ascii")))
    if not {"SKILL.md", "agents/openai.yaml"}.issubset(files):
        raise ValueError("incomplete canonical Git tree")
    return {"commit": commit, "tree": tree, "files": files}


def check(paths, canonical=None, canonical_error=None):
    rows = {}
    seen = {}
    base = canonical["files"] if canonical else None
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
            if base is None:
                reason_code = "CANONICAL_UNAVAILABLE"
                raise ValueError(canonical_error or "pinned MAIN inventory unavailable")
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
            "canonical": ({
                "commit": canonical["commit"], "tree": canonical["tree"],
                "manifest_sha256": digest(json.dumps(base, sort_keys=True).encode()),
            } if canonical else None),
            "evolution": evolution_findings(rows),
            "limit": "Git pin and byte equality only. Authenticate each live readback and verify backup, tests and runtime separately."}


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

    def check(self, paths, expected=None):
        files = expected if expected is not None else {
            "SKILL.md": digest(b"current"),
            "agents/openai.yaml": digest(b"same"),
        }
        return check(paths, {"commit": "fixture", "tree": "fixture", "files": files})

    def test_complete(self):
        self.assertEqual(self.check(self.paths)["content_gate"], "PASS")

    def test_every_surface_required(self):
        for name in REQUIRED:
            with self.subTest(surface=name):
                self.assertEqual(self.check({k: v for k, v in self.paths.items() if k != name})["content_gate"], "PENDING")

    def test_stale_chatgpt(self):
        (self.paths["chatgpt"] / "SKILL.md").write_text("old", encoding="utf-8")
        r = self.check(self.paths)
        self.assertEqual(r["content_gate"], "PENDING")
        self.assertEqual(r["surfaces"]["chatgpt"]["changed"], ["SKILL.md"])

    def test_partial_chatgpt(self):
        (self.paths["chatgpt"] / "agents/openai.yaml").unlink()
        self.assertEqual(self.check(self.paths)["content_gate"], "PENDING")

    def test_extra_chatgpt(self):
        (self.paths["chatgpt"] / "extra.txt").write_text("drift", encoding="utf-8")
        self.assertEqual(self.check(self.paths)["surfaces"]["chatgpt"]["extra"], ["extra.txt"])

    def test_candidate_alias(self):
        self.paths["chatgpt"] = self.paths["main"]
        self.assertEqual(self.check(self.paths)["content_gate"], "PENDING")

    def test_corrupt_package(self):
        self.paths["package"].write_bytes(b"not zip")
        self.assertEqual(self.check(self.paths)["content_gate"], "PENDING")

    def test_evolve_each_missing_surface(self):
        for name in REQUIRED:
            with self.subTest(surface=name):
                r = self.check({k: v for k, v in self.paths.items() if k != name})
                self.assertEqual(r["evolution"]["status"], "REQUIRED")
                self.assertTrue(any(f["surface"] == name and f["code"] == "READBACK_MISSING"
                                    for f in r["evolution"]["findings"]))

    def test_evolve_each_file_delta(self):
        target = self.paths["chatgpt"]
        (target / "SKILL.md").write_text("old", encoding="utf-8")
        (target / "extra.txt").write_text("extra", encoding="utf-8")
        (self.paths["main"] / "new.txt").write_text("new", encoding="utf-8")
        r = self.check(self.paths, {
            "SKILL.md": digest(b"current"),
            "agents/openai.yaml": digest(b"same"),
            "new.txt": digest(b"new"),
        })
        fs = [f for f in r["evolution"]["findings"] if f["surface"] == "chatgpt"]
        self.assertEqual({(f["code"], f["relative_path"]) for f in fs},
                         {("FILE_CHANGED", "SKILL.md"), ("FILE_EXTRA", "extra.txt"), ("FILE_MISSING", "new.txt")})
        self.assertEqual(len({f["finding_id"] for f in fs}), len(fs))
        self.assertTrue(all(f["disposition"] == "EVOLVE_REQUIRED" for f in fs))

    def test_evolve_same_failure_stable_id(self):
        target = self.paths["chatgpt"] / "SKILL.md"
        target.write_text("old", encoding="utf-8")
        first = self.check(self.paths)["evolution"]["findings"]
        target.write_text("different old", encoding="utf-8")
        second = self.check(self.paths)["evolution"]["findings"]
        self.assertEqual(first, second)

    def test_evolve_recheck_does_not_approve_learning(self):
        target = self.paths["chatgpt"] / "SKILL.md"
        target.write_text("old", encoding="utf-8")
        prior = self.check(self.paths)
        self.assertEqual(prior["evolution"]["status"], "REQUIRED")
        target.write_bytes((self.paths["main"] / "SKILL.md").read_bytes())
        after = self.check(self.paths)
        self.assertEqual(after["content_gate"], "PASS")
        self.assertEqual(after["evolution"]["status"], "NO_NEW_FINDINGS")
        self.assertEqual(after["evolution"]["findings"], [])
        self.assertIn("No automatic edits or approval", after["evolution"]["closure"])

    def test_evolve_alias_and_corrupt_package(self):
        self.paths["chatgpt"] = self.paths["main"]
        self.paths["package"].write_bytes(b"bad zip")
        fs = self.check(self.paths)["evolution"]["findings"]
        self.assertEqual({(f["surface"], f["code"]) for f in fs},
                         {("chatgpt", "READBACK_ALIAS"), ("package", "READBACK_INVALID")})

    def test_extra_file_blocks_gate(self):
        (self.paths["chatgpt"] / "unexpected.txt").write_text("extra", encoding="utf-8")
        result = self.check(self.paths)
        self.assertEqual(result["surfaces"]["chatgpt"]["status"], "PENDING")
        self.assertEqual(result["content_gate"], "PENDING")

    def test_nonmandatory_missing_file_blocks_surface(self):
        (self.paths["main"] / "receipt.md").write_text("required by manifest", encoding="utf-8")
        result = self.check(self.paths, {
            "SKILL.md": digest(b"current"),
            "agents/openai.yaml": digest(b"same"),
            "receipt.md": digest(b"required by manifest"),
        })
        self.assertEqual(result["surfaces"]["chatgpt"]["missing"], ["receipt.md"])
        self.assertEqual(result["surfaces"]["chatgpt"]["status"], "PENDING")

    def test_duplicate_zip_member_rejected(self):
        import warnings
        with warnings.catch_warnings():
            warnings.simplefilter("ignore", UserWarning)
            with zipfile.ZipFile(self.paths["package"], "a") as archive:
                archive.writestr(SKILL + "/SKILL.md", "current")
        self.assertEqual(self.check(self.paths)["surfaces"]["package"]["status"], "PENDING")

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
                self.assertEqual(self.check(self.paths)["surfaces"][surface]["status"], "PENDING")


class GitProvenance(unittest.TestCase):
    """Focused end-to-end cases against a local Git-object fixture."""

    setUp = Regression.setUp

    def prepare(self):
        repo = Path(self.tmp.name) / "repo"
        repo.mkdir()

        def git(*args):
            return subprocess.run(
                ["git", "-C", str(repo), "-c", "user.name=Fixture", "-c",
                 "user.email=fixture@example.invalid", "-c",
                 f"core.hooksPath={repo / 'absent-hooks'}", "-c", "commit.gpgsign=false", *args],
                capture_output=True, check=True, timeout=15,
            ).stdout.decode().strip()

        git("init", "-q")
        git("remote", "add", "origin", "https://github.com/ServerVpss/CentralDark.git")
        src = repo / GIT_SCOPE
        (src / "agents").mkdir(parents=True)
        (src / "SKILL.md").write_text("old", encoding="utf-8")
        (src / "agents/openai.yaml").write_text("same", encoding="utf-8")
        git("add", "--", GIT_SCOPE)
        git("commit", "-qm", "prior")
        old = git("rev-parse", "HEAD")
        (src / "SKILL.md").write_text("current", encoding="utf-8")
        (src / "asset.svg").write_text("shape", encoding="utf-8")
        git("add", "--", GIT_SCOPE)
        git("commit", "-qm", "current")
        pin = git("rev-parse", "HEAD")
        git("update-ref", "refs/remotes/origin/main", pin)
        return repo, src, old, pin, git

    def invoke(self, repo, pin):
        command = [sys.executable, "-B", __file__, "--main-repo", str(repo), "--main-commit", pin]
        for name in REQUIRED:
            command.extend(["--" + name, str(self.paths[name])])
        proc = subprocess.run(command, capture_output=True, check=False, timeout=20)
        return proc.returncode, json.loads(proc.stdout)

    def fill_asset(self):
        for name in REQUIRED[:-1]:
            (self.paths[name] / "asset.svg").write_text("shape", encoding="utf-8")
        with zipfile.ZipFile(self.paths["package"], "a") as z:
            z.writestr(SKILL + "/asset.svg", "shape")

    def test_git_pin_real_complete_and_incomplete(self):
        repo, _, old, pin, _ = self.prepare()
        code, result = self.invoke(repo, pin)
        self.assertEqual(code, 2)
        self.assertEqual(result["canonical"]["commit"], pin)
        for row in result["surfaces"].values():
            self.assertEqual(row["missing"], ["asset.svg"])
        self.fill_asset()
        code, result = self.invoke(repo, pin)
        self.assertEqual((code, result["content_gate"]), (0, "PASS"))
        code, result = self.invoke(repo, old)
        self.assertEqual((code, result["canonical"]), (2, None))

    def test_git_pin_false_origin_or_abbreviation(self):
        repo, _, _, pin, git = self.prepare()
        self.fill_asset()
        self.assertEqual(self.invoke(repo, pin[:12])[0], 2)
        git("remote", "set-url", "origin", "https://github.com/other/other")
        code, result = self.invoke(repo, pin)
        self.assertEqual((code, result["canonical"]), (2, None))

    def test_git_pin_rejects_old_zip_even_if_all_folders_are_current(self):
        repo, _, _, pin, _ = self.prepare()
        self.fill_asset()
        with zipfile.ZipFile(self.paths["package"], "w") as z:
            z.writestr(SKILL + "/SKILL.md", "old")
            z.writestr(SKILL + "/agents/openai.yaml", "same")
        code, result = self.invoke(repo, pin)
        self.assertEqual((code, result["content_gate"]), (2, "PENDING"))
        self.assertEqual(result["surfaces"]["package"]["changed"], ["SKILL.md"])
        self.assertEqual(result["surfaces"]["package"]["missing"], ["asset.svg"])


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    for name in REQUIRED:
        parser.add_argument("--" + name, type=Path)
    parser.add_argument("--main-repo", type=Path, help="Git checkout with independently fetched origin/main")
    parser.add_argument("--main-commit", help="Full SHA of independently verified MAIN")
    parser.add_argument("--self-test", action="store_true")
    args = parser.parse_args()
    if args.self_test:
        loader = unittest.defaultTestLoader
        suite = loader.loadTestsFromTestCase(Regression)
        suite.addTests(GitProvenance(name) for name in loader.getTestCaseNames(GitProvenance)
                       if name.startswith("test_git_pin_"))
        result = unittest.TextTestRunner(verbosity=2).run(suite)
        return 0 if result.wasSuccessful() else 1
    try:
        canonical = pinned_main(args.main_repo, args.main_commit)
        error = None
    except (OSError, RuntimeError, ValueError) as exc:
        canonical = None
        error = str(exc)
    result = check(vars(args), canonical, error)
    print(json.dumps(result, ensure_ascii=False, indent=2))
    return 0 if result["content_gate"] == "PASS" else 2


if __name__ == "__main__":
    sys.exit(main())
