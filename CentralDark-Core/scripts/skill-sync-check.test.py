#!/usr/bin/env python3
"""Offline fixtures for the canonical skill synchronization owner."""
import importlib.util
import json
import os
from pathlib import Path
import shutil
import subprocess
import tempfile
import time
import unittest

SCRIPT = Path(__file__).with_name("skill-sync-check.sh")


class SyncTest(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory(prefix="cd-skill-sync-test-")
        self.addCleanup(self.tmp.cleanup)
        self.base = Path(self.tmp.name)
        self.repo = self.base / "repo"
        self.repo.mkdir()
        self.home = self.base / "home"
        self.home.mkdir()
        self.git("init", "-q", "-b", "main")
        self.git("config", "user.email", "test@example.invalid")
        self.git("config", "user.name", "fixture")

    def git(self, *args):
        return subprocess.check_output(["git", "-C", str(self.repo), *args], text=True).strip()

    def put(self, path, value):
        p = self.repo / path
        p.parent.mkdir(parents=True, exist_ok=True)
        p.write_text(value)
        return p

    def commit(self):
        self.git("add", "-A")
        self.git("commit", "-qm", "fixture")
        return self.git("rev-parse", "HEAD")

    def seed(self, prefix):
        self.prefix = prefix
        self.mother = prefix + "/mother"
        self.ref = self.mother + "/references/recipe.md"
        self.put(self.mother + "/SKILL.md",
                 "---\nname: mother\ncentraldark_autosync: true\ncentraldark_autosync_references: true\n---\nmethod\n")
        self.put(self.ref, "recipe-v1\n")
        self.put(self.mother + "/references/second.md", "second\n")
        self.put(self.mother + "/references/implementation.py", "not synchronized\n")
        self.put(self.mother + "/references/nested/hidden.md", "not synchronized\n")
        self.put(prefix + "/other/SKILL.md",
                 "---\nname: other\ncentraldark_autosync: true\n---\ncentraldark_autosync_references: true\n")
        self.put(prefix + "/other/references/ignore.md", "excluded\n")
        self.put(prefix + "/disabled/SKILL.md",
                 "---\nname: disabled\n---\ncentraldark_autosync: true\n")
        self.put(prefix + "/disabled/references/ignore.md", "excluded\n")
        (self.repo / self.mother / "references/link.md").symlink_to("recipe.md")
        self.sha = self.commit()
        self.runtime = self.home / "skills"
        self.mirror = self.runtime / "mother" / "references" / "recipe.md"

    def run_sync(self, mode, expected=0, sha=None):
        env = os.environ.copy()
        env.update(CENTRALDARK_ROOT=str(self.repo),
                   CENTRALDARK_SKILL_SYNC_REF=sha or self.sha,
                   HERMES_HOME=str(self.home),
                   CENTRALDARK_SKILL_RUNTIME_ROOT=str(self.runtime),
                   CENTRALDARK_SKILL_SYNC_STATE_DIR=str(self.home / "state"))
        p = subprocess.run(["bash", str(SCRIPT), mode], env=env,
                           text=True, stdout=subprocess.PIPE, stderr=subprocess.STDOUT,
                           timeout=20, check=False)
        self.assertEqual(p.returncode, expected, p.stdout)
        return p.stdout


    def seed_full_package(self):
        self.seed("CentralDark-Core/.agents/skills")
        rel = "centraldark-operational-method/Skills/segredo-agente-remoto"
        self.package_project = self.repo / self.prefix / rel
        self.package_runtime = self.runtime / rel
        files = {
            "SKILL.md": "---\nname: segredo-agente-remoto\n---\nprevious\n",
            "agents/openai.yaml": "metadata\n",
            "assets/icon.svg": "<svg/>\n",
            "paperclip/Invoke-Paperclip.ps1": "# inert fixture\n",
            "paperclip/README.md": "readme\n",
            "paperclip/RECEIPT.md": "proof\n",
            "paperclip/catalog.json": "{}\n",
            "paperclip/test_catalog.py": "# inert fixture\n",
            "references/halo-context-fastpath.yaml": "{}\n",
            "references/owners-e-recibo.md": "owner\n",
            "scripts/smart_ack.py": "# inert fixture\n",
            "scripts/verify_evolution.py": "# inert fixture\n",
        }
        for path, content in files.items():
            self.put(self.prefix + "/" + rel + "/" + path, content)
        self.previous_package = self.commit()
        shutil.copytree(self.package_project, self.package_runtime)
        (self.package_project / "SKILL.md").write_text(files["SKILL.md"].replace("previous", "current"))
        self.package_pin = self.commit()
        remote = self.base / "package-origin.git"
        subprocess.run(["git", "init", "-q", "--bare", "-b", "main", str(remote)], check=True)
        self.git("remote", "add", "origin", str(remote))
        self.git("push", "-q", "origin", "main")
        (self.package_project / "SKILL.md").write_text(files["SKILL.md"])
        shim_dir = self.base / "package-bin"
        shim_dir.mkdir()
        shim = shim_dir / "git"
        shim.write_text(
            '#!/bin/sh\n'
            'if [ "$#" -eq 3 ] && [ "$1 $2 $3" = "remote get-url origin" ]; then\n'
            '  printf "%s\\n" https://github.com/ServerVpss/CentralDark.git\n'
            'else\n  exec "$FIXTURE_GIT" "$@"\nfi\n'
        )
        shim.chmod(0o755)
        self.package_env = os.environ | dict(
            CENTRALDARK_ROOT=str(self.repo), HERMES_HOME=str(self.home),
            CENTRALDARK_SKILL_RUNTIME_ROOT=str(self.runtime),
            CENTRALDARK_SKILL_SYNC_STATE_DIR=str(self.home / "state"),
            PATH=str(shim_dir) + os.pathsep + os.environ["PATH"], FIXTURE_GIT=shutil.which("git"),
        )
        return files

    def run_package(self, mode, expected, pin=None, trusted=True):
        env = self.package_env | {"CENTRALDARK_SKILL_SYNC_REF": pin or self.package_pin}
        if not trusted:
            env["PATH"] = os.environ["PATH"]
        proc = subprocess.run(
            ["bash", str(SCRIPT), mode, "--package", "segredo-agente-remoto"],
            env=env, capture_output=True, text=True, timeout=30,
            check=False,
        )
        self.assertEqual(proc.returncode, expected, proc.stdout + proc.stderr)
        return proc.stdout

    def test_full_package_is_scoped_and_backs_up_main_ancestor(self):
        files = self.seed_full_package()
        before = files["SKILL.md"]
        self.assertIn("PACKAGE_FULL=PENDING", self.run_package("--check", 2))
        self.assertEqual((self.package_project / "SKILL.md").read_text(), before)
        out = self.run_package("--apply", 0)
        self.assertIn("basis=main_ancestor", out)
        self.assertIn("PACKAGE_FILES=12", out)
        self.assertIn("PACKAGE_BACKUP=PASS", out)
        self.assertIn("PACKAGE_FULL=PASS", out)
        self.assertNotIn("MAIN_RUNTIME_LOCK=PASS", out)
        for name, payload in files.items():
            expected = payload.replace("previous", "current") if name == "SKILL.md" else payload
            for d in (self.package_project, self.package_runtime):
                self.assertEqual((d / name).read_text(), expected)
        self.assertFalse(self.mirror.exists())
        self.assertIn("PACKAGE_FULL=PASS", self.run_package("--check", 0))

    def test_full_package_blocks_origin_pin_and_local_drift(self):
        files = self.seed_full_package()
        self.assertIn("BLOCKED_PACKAGE_ORIGIN", self.run_package("--apply", 65, trusted=False))
        self.assertIn("BLOCKED_PACKAGE_NON_MAIN_REF", self.run_package("--apply", 65, self.previous_package))
        (self.package_runtime / "assets/icon.svg").write_text("independent change")
        self.assertIn("PACKAGE_FULL=BLOCKED", self.run_package("--apply", 20))
        self.assertEqual((self.package_project / "SKILL.md").read_text(), files["SKILL.md"])
        self.assertEqual((self.package_runtime / "assets/icon.svg").read_text(), "independent change")

    def assert_counts(self, output, **items):
        for k, v in items.items():
            self.assertIn(f"{k}={v}\n", output, output)

    def test_current_root_and_scope(self):
        self.seed("CentralDark-Core/.agents/skills")
        self.assert_counts(self.run_sync("--check"), AUTOSYNC_SKILLS=2,
                           AUTOSYNC_REFERENCES=2, TARGETS=8, MAIN_RUNTIME_LOCK="PARTIAL")
        self.assertFalse(self.mirror.exists())
        self.assert_counts(self.run_sync("--apply"), INSTALLED=4, MAIN_RUNTIME_LOCK="PASS")
        self.assertEqual(self.mirror.read_text(), "recipe-v1\n")
        self.assertTrue((self.mirror.parent / "second.md").is_file())
        for rel in ("mother/references/implementation.py", "mother/references/nested/hidden.md",
                    "mother/references/link.md", "other/references/ignore.md", "disabled/SKILL.md"):
            self.assertFalse((self.runtime / rel).exists(), rel)
        self.assert_counts(self.run_sync("--seal"), SYNCED=8, UPDATED=0, INSTALLED=0,
                           MAIN_RUNTIME_LOCK="PASS")

    def test_legacy_root(self):
        self.seed(".agents/skills")
        self.assert_counts(self.run_sync("--seal"), AUTOSYNC_REFERENCES=2, TARGETS=8,
                           MAIN_RUNTIME_LOCK="PASS")
        self.assertEqual(self.mirror.read_text(), "recipe-v1\n")

    def test_sealed_advance_and_backup(self):
        self.seed("CentralDark-Core/.agents/skills")
        self.run_sync("--apply")
        self.put(self.ref, "recipe-v2\n")
        self.sha = self.commit()
        self.assert_counts(self.run_sync("--seal"), UPDATED=1, MAIN_RUNTIME_LOCK="PASS")
        self.assertEqual(self.mirror.read_text(), "recipe-v2\n")
        backups = list((self.home / "backups/skill-sync").glob("*/RUNTIME/" + self.ref))
        self.assertEqual(len(backups), 1)
        self.assertEqual(backups[0].read_text(), "recipe-v1\n")

    def test_ancestor_without_seal(self):
        self.seed("CentralDark-Core/.agents/skills")
        self.mirror.parent.mkdir(parents=True)
        self.mirror.write_text("recipe-v1\n")
        self.put(self.ref, "recipe-v2\n")
        self.sha = self.commit()
        output = self.run_sync("--seal")
        self.assertIn("basis=main_ancestor", output)
        self.assertEqual(self.mirror.read_text(), "recipe-v2\n")

    def test_independent_drift_preserved(self):
        self.seed("CentralDark-Core/.agents/skills")
        self.run_sync("--apply")
        self.mirror.write_text("local independent edit\n")
        self.put(self.ref, "recipe-v2\n")
        self.sha = self.commit()
        self.assert_counts(self.run_sync("--seal", 20), ORACLE_REQUIRED=1,
                           MAIN_RUNTIME_LOCK="PARTIAL")
        self.assertEqual(self.mirror.read_text(), "local independent edit\n")

    def test_symlink_target_preserved(self):
        self.seed("CentralDark-Core/.agents/skills")
        self.run_sync("--apply")
        outside = self.base / "outside"
        outside.write_text("outside\n")
        self.mirror.unlink()
        self.mirror.symlink_to(outside)
        output = self.run_sync("--seal", 20)
        self.assertIn("ORACLE_REQUIRED_RUNTIME_UNSAFE_PATH", output)
        self.assertEqual(outside.read_text(), "outside\n")
        self.assertTrue(self.mirror.is_symlink())

    def test_symlink_ancestor_preserved(self):
        self.seed("CentralDark-Core/.agents/skills")
        outside = self.base / "outside"
        outside.mkdir()
        (self.runtime / "mother").mkdir(parents=True)
        (self.runtime / "mother" / "references").symlink_to(outside, target_is_directory=True)
        output = self.run_sync("--seal", 20)
        self.assert_counts(output, ORACLE_REQUIRED=2, MAIN_RUNTIME_LOCK="PARTIAL")
        self.assertEqual(list(outside.iterdir()), [])

    def test_missing_root_fails(self):
        self.put("README.md", "no skills\n")
        self.sha = self.commit()
        self.runtime = self.home / "skills"
        self.assertIn("BLOCKED_SOURCE_MISSING", self.run_sync("--seal", 65))

    def test_ambiguous_root_fails(self):
        self.seed("CentralDark-Core/.agents/skills")
        self.put(".agents/skills/other/SKILL.md", "---\nname: other\n---\n")
        self.sha = self.commit()
        self.assertIn("BLOCKED_AMBIGUOUS_CORE_ROOT", self.run_sync("--seal", 65))

    def test_no_opt_in_fails(self):
        self.put("CentralDark-Core/.agents/skills/other/SKILL.md", "---\nname: other\n---\ncentraldark_autosync: true\n")
        self.sha = self.commit()
        self.runtime = self.home / "skills"
        self.assertIn("BLOCKED_NO_OPT_IN", self.run_sync("--seal", 65))

    def test_lock_busy(self):
        import fcntl
        self.seed("CentralDark-Core/.agents/skills")
        state = self.home / "state"
        state.mkdir()
        with (state / "centraldark-skill-sync.lock").open("w") as lock:
            fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
            self.assertIn("BLOCKED_WRITER_LOCK", self.run_sync("--seal", 75))
        self.assertFalse(self.mirror.exists())

    def test_vps_fast_forward_hook(self):
        self.seed("CentralDark-Core/.agents/skills")
        for name in ("agent", "gateway", "tools", "plugins", "apps"):
            self.put(name + "/.keep", "")
        self.put(".gitignore", "logs/\n")
        self.put("CentralDark-Core/scripts/skill-sync-check.sh", SCRIPT.read_text())
        vps_source = SCRIPT.parent / "vps/auto-sync-main.sh"
        vps_script = self.put("CentralDark-Core/scripts/vps/auto-sync-main.sh", vps_source.read_text())
        self.sha = self.commit()
        self.run_sync("--seal")
        remote = self.base / "remote.git"
        subprocess.run(["git", "init", "-q", "--bare", "-b", "main", str(remote)], check=True)
        self.git("remote", "add", "origin", str(remote))
        self.git("push", "-q", "-u", "origin", "main")
        writer = self.base / "writer"
        subprocess.run(["git", "clone", "-q", str(remote), str(writer)], check=True)
        def write_git(*args):
            return subprocess.check_output(["git", "-C", str(writer), *args], text=True).strip()
        write_git("config", "user.email", "test@example.invalid")
        write_git("config", "user.name", "fixture")
        (writer / self.ref).write_text("recipe-v2-vps-hook\n")
        write_git("add", self.ref)
        write_git("commit", "-qm", "reference-only main change")
        write_git("push", "-q", "origin", "main")
        promoted = write_git("rev-parse", "HEAD")
        env = os.environ.copy()
        env.update(CENTRALDARK_REPO_ROOT=str(self.repo), VPS_REPO_PATH="auto",
                   HERMES_HOME=str(self.home),
                   CENTRALDARK_SKILL_RUNTIME_ROOT=str(self.runtime),
                   CENTRALDARK_SKILL_SYNC_STATE_DIR=str(self.home / "state"),
                   CENTRALDARK_MAIN_PULSE_RECONCILER=str(self.base / "nonexistent"))
        p = subprocess.run(["bash", str(vps_script), "--manual"], env=env,
                           text=True, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, timeout=20, check=False)
        self.assertEqual(p.returncode, 0, p.stdout)
        self.assertIn("SKILL_SYNC_PASS", p.stdout)
        self.assertEqual(self.git("rev-parse", "HEAD"), promoted)
        self.assertEqual(self.mirror.read_text(), "recipe-v2-vps-hook\n")
        self.assertEqual(self.git("status", "--porcelain", "--untracked-files=no"), "")
        # A checker-only change must also invoke the canonical sync hook.
        checker = writer / "CentralDark-Core/scripts/skill-sync-check.sh"
        checker.write_text(checker.read_text() + "\n# fixture: checker-only delta\n")
        write_git("add", str(checker.relative_to(writer)))
        write_git("commit", "-qm", "checker-only main change")
        write_git("push", "-q", "origin", "main")
        p = subprocess.run(["bash", str(vps_script), "--manual"], env=env,
                           text=True, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, timeout=20, check=False)
        self.assertEqual(p.returncode, 0, p.stdout)
        self.assertIn("SKILL_SYNC_PASS", p.stdout)
        self.assertEqual(self.git("rev-parse", "HEAD"), write_git("rev-parse", "HEAD"))
        self.assertEqual(self.mirror.read_text(), "recipe-v2-vps-hook\n")

    def test_utf8_bom_identity_and_opt_in(self):
        self.seed("CentralDark-Core/.agents/skills")
        mother = self.repo / self.mother / "SKILL.md"
        mother.write_bytes(b"\xef\xbb\xbf" + mother.read_bytes())
        self.sha = self.commit()
        self.assert_counts(self.run_sync("--seal"), AUTOSYNC_SKILLS=2,
                           AUTOSYNC_REFERENCES=2, MAIN_RUNTIME_LOCK="PASS",
                           CANONICAL_NAME_CONFLICTS=0, RUNTIME_NAME_UNKNOWN=0)
        live = self.runtime / "mother/SKILL.md"
        self.assertEqual(live.read_bytes(), mother.read_bytes())
        self.assert_counts(self.run_sync("--seal"), MAIN_RUNTIME_LOCK="PASS",
                           RUNTIME_NAME_UNKNOWN=0, SYNCED=8)

    def test_retained_source_opt_out_keeps_one_runtime_identity(self):
        self.seed("CentralDark-Core/.agents/skills")
        alias = self.put(self.prefix + "/historical/mother/SKILL.md",
                         "---\nname: mother\ncentraldark_autosync: false\n---\nretained source\n")
        self.sha = self.commit()
        self.assert_counts(self.run_sync("--seal"), CANONICAL_NAME_CONFLICTS=0,
                           RUNTIME_NAME_CONFLICTS=0, MAIN_RUNTIME_LOCK="PASS")
        self.assertFalse((self.runtime / "historical/mother/SKILL.md").exists())
        self.assertIn("retained source", alias.read_text())
        self.assertTrue((self.runtime / "mother/SKILL.md").is_file())

    def test_duplicate_canonical_blocks_every_write(self):
        self.seed("CentralDark-Core/.agents/skills")
        self.put(self.prefix + "/alias/SKILL.md",
                 "---\nname: mother\ncentraldark_autosync: true\n---\nother owner\n")
        self.sha = self.commit()
        self.assert_counts(self.run_sync("--check"), CANONICAL_NAME_CONFLICTS=1,
                           MAIN_RUNTIME_LOCK="PARTIAL")
        self.assertIn("BLOCKED_SKILL_IDENTITY", self.run_sync("--apply", 20))
        self.assertFalse(self.mirror.exists())
        self.assertFalse((self.runtime / "alias/SKILL.md").exists())

    def test_duplicate_runtime_alias_preserved(self):
        self.seed("CentralDark-Core/.agents/skills")
        alias = self.runtime / "old-owner/SKILL.md"
        alias.parent.mkdir(parents=True)
        alias.write_text("---\nname: mother\n---\nlocal\n")
        self.assert_counts(self.run_sync("--check"), RUNTIME_NAME_CONFLICTS=1,
                           MAIN_RUNTIME_LOCK="PARTIAL")
        self.assertIn("BLOCKED_SKILL_IDENTITY", self.run_sync("--seal", 20))
        self.assertFalse(self.mirror.exists())
        self.assertEqual(alias.read_text(), "---\nname: mother\n---\nlocal\n")

    def test_skills_only_real_git_and_blocked_drift(self):
        self.seed("CentralDark-Core/.agents/skills")
        self.put("CentralDark-Core/scripts/skill-sync-check.sh", SCRIPT.read_text())
        self.sha = self.commit()
        remote = self.base / "remote.git"
        subprocess.run(["git", "init", "-q", "--bare", "-b", "main", str(remote)], check=True)
        canonical = "https://github.com/ServerVpss/CentralDark.git"
        self.git("config", "url." + remote.as_uri() + ".insteadOf", canonical)
        self.git("remote", "add", "origin", canonical)
        self.git("push", "-q", "-u", "origin", "main")
        marker = Path(str(self.repo) + ".centraldark-source-owner")
        marker.write_text("owner=centraldark-auto-sync\nrepo=ServerVpss/CentralDark\n", encoding="utf-8")
        env = os.environ.copy()
        env.update(CENTRALDARK_SOURCE_ROOT=str(self.repo),
                   HERMES_HOME=str(self.home),
                   CENTRALDARK_SKILL_RUNTIME_ROOT=str(self.runtime),
                   CENTRALDARK_SKILL_SYNC_STATE_DIR=str(self.home / "state"),
                   CENTRALDARK_RECEIPT_DIR=str(self.home / "receipt"))
        owner = SCRIPT.parent / "hermes/centraldark-auto-sync.sh"
        def invoke():
            return subprocess.run(["bash", str(owner), "--skills-only"], env=env,
                                  text=True, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, timeout=30, check=False)
        p = invoke()
        self.assertEqual(p.returncode, 0, p.stdout)
        self.assertIn("CENTRALDARK_AUTO_SYNC=PASS", p.stdout)
        self.assertIn("SYNC_MODE=SKILLS_ONLY", p.stdout)
        self.assertEqual(self.mirror.read_text(), "recipe-v1\n")
        self.assertTrue((self.home / "receipt/last-seal.log").is_file())
        self.mirror.write_text("independent local edit\n")
        p = invoke()
        self.assertEqual(p.returncode, 2, p.stdout)
        self.assertIn("PREFLIGHT_UNRESOLVED_ORACLE_REQUIRED=0", p.stdout)
        self.assertNotIn("CENTRALDARK_AUTO_SYNC=PASS", p.stdout)
        self.assertEqual(self.mirror.read_text(), "independent local edit\n")

    @unittest.skipUnless(importlib.util.find_spec("croniter"),
                         "Hermes clock fixture requires its native croniter")
    def test_same_clock_routes_due_groups_without_replay_or_guard_bypass(self):
        from hermes_constants import find_node_executable

        node = find_node_executable("node")
        if not node:
            self.skipTest("Hermes clock fixture requires Node.js")
        self.seed("CentralDark-Core/.agents/skills")
        self.put("CentralDark-Core/scripts/skill-sync-check.sh", SCRIPT.read_text())
        workflow = ".github/workflows/fixture.yml"
        body = "name: fixture\non:\n  workflow_dispatch:\n"
        self.put(workflow, body)
        self.put("CentralDark-Core/" + workflow, body)
        self.put("CentralDark-Core/docs/ARQUITETURA/CENTRALDARK-TRIGGER-FABRIC/WORKFLOW-FAMILIES.json",
                 json.dumps({"clock_mode": "MANUAL_PAUSED_BY_CHEFE", "schedule_bindings": [
                     {"cron": "* * * * *", "workflow": workflow, "capability": "READY"},
                     {"cron": "*/1 * * * *", "workflow": ".github/workflows/missing.yml", "capability": "MISSING"},
                 ]}))
        # Fixture adapter only: prove exact calls into the existing dispatcher
        # interface, with no network/API mutations.
        self.put("CentralDark-Core/scripts/trigger-fabric/workflow-family-dispatcher.mjs",
                 "import { appendFileSync } from 'node:fs';\n"
                 "appendFileSync(process.env.HERMES_HOME + '/clock-calls', JSON.stringify(process.argv.slice(2)) + '\\n');\n")
        self.sha = self.commit()
        remote = self.base / "remote.git"
        subprocess.run(["git", "init", "-q", "--bare", "-b", "main", str(remote)], check=True)
        canonical = "https://github.com/ServerVpss/CentralDark.git"
        self.git("config", "url." + remote.as_uri() + ".insteadOf", canonical)
        self.git("remote", "add", "origin", canonical)
        self.git("push", "-q", "-u", "origin", "main")
        Path(str(self.repo) + ".centraldark-source-owner").write_text(
            "owner=centraldark-auto-sync\nrepo=ServerVpss/CentralDark\n", encoding="utf-8")
        env = os.environ.copy()
        env.pop("GITHUB_TOKEN", None)
        env["PATH"] = str(Path(node).parent) + os.pathsep + env["PATH"]
        env.update(CENTRALDARK_SOURCE_ROOT=str(self.repo), HERMES_HOME=str(self.home),
                   CENTRALDARK_SKILL_RUNTIME_ROOT=str(self.runtime),
                   CENTRALDARK_SKILL_SYNC_STATE_DIR=str(self.home / "state"),
                   CENTRALDARK_RECEIPT_DIR=str(self.home / "receipt"),
                   GITHUB_REPOSITORY="ServerVpss/CentralDark")
        owner = SCRIPT.parent / "hermes/centraldark-auto-sync.sh"
        def invoke():
            return subprocess.run(["bash", str(owner), "--skills-only", "--clock"], env=env,
                                  text=True, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, timeout=45, check=False)
        p = invoke()
        self.assertEqual(p.returncode, 2, p.stdout)
        self.assertIn("GITHUB_CREDENTIAL_UNAVAILABLE", p.stdout)
        self.assertIn("MISSING:PHYSICAL_MISSING", p.stdout)
        self.assertFalse((self.home / "clock-calls").exists())
        self.assertEqual(self.mirror.read_text(), "recipe-v1\n")
        self.mirror.write_text("independent edit\n")
        env["GITHUB_TOKEN"] = "fixture-only"
        p = invoke()
        self.assertEqual(p.returncode, 2, p.stdout)
        self.assertIn("PREFLIGHT_UNRESOLVED_ORACLE_REQUIRED=0", p.stdout)
        self.assertEqual(self.mirror.read_text(), "independent edit\n")
        calls = self.home / "clock-calls"
        self.assertEqual(calls.read_text().splitlines(), ['["--dispatch","--cron","* * * * *"]'])
        # Set a receipt for the current minute to avoid a wall-clock boundary
        # in this isolated fixture; the production clock has no time override.
        (self.home / "receipt/last-workflow-minute").write_text(str(int(time.time()) // 60 + 1) + "\n")
        p = invoke()
        self.assertEqual(p.returncode, 2, p.stdout)
        self.assertIn("DUPLICATE_NO_REEXECUTION", p.stdout)
        self.assertEqual(len(calls.read_text().splitlines()), 1)
        self.assertEqual(self.mirror.read_text(), "independent edit\n")

    def test_removed_reference_not_deleted(self):
        self.seed("CentralDark-Core/.agents/skills")
        self.run_sync("--apply")
        (self.repo / self.ref).unlink()
        self.sha = self.commit()
        output = self.run_sync("--seal", 20)
        self.assert_counts(output, AUTOSYNC_REFERENCES=1, TARGETS=6, ORACLE_REQUIRED=1,
                           MAIN_RUNTIME_LOCK="PARTIAL")
        self.assertIn("ORACLE_REQUIRED_RUNTIME_RETAINED_REFERENCE", output)
        self.assertEqual(self.mirror.read_text(), "recipe-v1\n")
        # Simulate an explicit owner reconciliation, never performed by the sync.
        self.mirror.unlink()
        self.assert_counts(self.run_sync("--seal"), ORACLE_REQUIRED=0, MAIN_RUNTIME_LOCK="PASS")


if __name__ == "__main__":
    unittest.main(verbosity=2)
