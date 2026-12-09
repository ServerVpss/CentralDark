#!/usr/bin/env python3
"""Isolated regression and mutation tests for the existing CentralDark vault owners."""
# #OBSERVACOES#
# @owner: tests/test_vault_path_discovery.py
# @doc_ref: infra/easypanel/README.md
# @last_updated: 2026-12-09T00:00:00Z
import json
import os
from pathlib import Path
import subprocess
import tempfile
import threading
import unittest
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

CORE = Path(__file__).resolve().parents[1]
RESOLVER = CORE / "scripts/vps/resolve-vault-paths.py"
INVENTORY = CORE / "scripts/vps/centraldark-vault-bootstrap-inventory.sh"
MCP = CORE / "scripts/mcp-restart-with-env.sh"
HYDRATE = CORE / "scripts/vps/hydrate-provider-secrets.sh"
SENTINEL = "TEST_SENTINEL_NOT_A_REAL_SECRET"


class VaultDiscoveryTest(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory(prefix="centraldark-vault-test-")
        self.addCleanup(self.temp.cleanup)
        self.root = Path(self.temp.name)
        self.system = self.root / "system"
        self.home = self.root / "home"
        self.home.mkdir()
        self.system.mkdir()
        self.env = os.environ.copy()
        for key in (
            "CENTRALDARK_CORE_ROOT", "CENTRALDARK_VAULT_ROOT", "CENTRALDARK_GITHUB_ENV_FILE",
            "CENTRALDARK_MCP_ENV_FILE", "CENTRALDARK_MCP_PAIRING_ENV_FILE",
            "CENTRALDARK_MCP_VALIDATOR_ENV_FILE", "CENTRALDARK_MCP_LEGACY_ENV_FILE",
            "CENTRALDARK_VAULT_CREATE", "GH_TOKEN", "GITHUB_TOKEN",
            "CENTRALDARK_HERMES_DASHBOARD_URL", "CENTRALDARK_HERMES_DASHBOARD_BEARER",
            "CLOUDFLARE_API_TOKEN", "BUILDKITE_API_TOKEN",
        ):
            self.env.pop(key, None)
        self.env.update({
            "CENTRALDARK_SYSTEM_ROOT": str(self.system),
            "CENTRALDARK_HOME": str(self.home),
            "HOME": str(self.home),
            "XDG_CONFIG_HOME": str(self.home / ".config"),
        })

    def run_tool(self, script, *args, env=None):
        command = ["python3", str(script)] if str(script).endswith(".py") else ["bash", str(script)]
        return subprocess.run(command + list(args), cwd=self.root,
                              env=env or self.env, text=True, capture_output=True)

    def file(self, relative, content="TEST_DATA=1\n"):
        path = self.root / relative
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_text(content, encoding="utf-8")
        return path

    def test_missing_does_not_create_a_vault(self):
        result = self.run_tool(RESOLVER, "--status")
        self.assertEqual(result.returncode, 0, result.stderr)
        state = json.loads(result.stdout)
        self.assertEqual(state["provider_root"]["status"], "MISSING")
        self.assertEqual(state["files"]["mcp"]["status"], "MISSING")
        self.assertEqual(state["secret_values"], "NOT_EMITTED")
        self.assertFalse((self.system / "etc/centraldark/secrets").exists())

    def test_finds_observed_easypanel_mcp_file(self):
        target = self.file("system/etc/easypanel/centraldark-private/mcp.env")
        result = self.run_tool(RESOLVER, "--file", "mcp")
        self.assertEqual(result.returncode, 0, result.stderr)
        self.assertEqual(result.stdout.strip(), str(target.resolve()))

    def test_finds_pairing_and_validator_separately(self):
        pairing = self.file("system/etc/easypanel/centraldark-private/mcp-pairing-public.env")
        validator = self.file("system/etc/easypanel/projects/centraldark/mcp/code/.mcp-session-validator.env")
        for purpose, target in (("pairing", pairing), ("validator", validator)):
            with self.subTest(purpose=purpose):
                result = self.run_tool(RESOLVER, "--file", purpose)
                self.assertEqual(result.returncode, 0, result.stderr)
                self.assertEqual(result.stdout.strip(), str(target.resolve()))

    def test_github_key_in_observed_service_file(self):
        target = self.file("system/etc/easypanel/centraldark-private/mcp.env",
                           "GITHUB_TOKEN=" + SENTINEL + "\n")
        result = self.run_tool(RESOLVER, "--file", "github")
        self.assertEqual(result.returncode, 0, result.stderr)
        self.assertEqual(result.stdout.strip(), str(target.resolve()))
        self.assertNotIn(SENTINEL, result.stdout + result.stderr)

    def test_fallback_skips_file_without_github_key(self):
        self.file("system/etc/easypanel/centraldark-private/mcp.env", "MCP_HOST=localhost\n")
        target = self.file("home/CentralDark/secrets/github.env",
                           "GH_TOKEN='" + SENTINEL + "'\n")
        result = self.run_tool(RESOLVER, "--file", "github")
        self.assertEqual(result.returncode, 0, result.stderr)
        self.assertEqual(result.stdout.strip(), str(target.resolve()))

    def test_empty_github_key_does_not_mask_fallback(self):
        self.file("system/etc/easypanel/centraldark-private/mcp.env", 'GITHUB_TOKEN=""\n')
        target = self.file("home/secrets/.env", "export GITHUB_TOKEN=" + SENTINEL + "\n")
        result = self.run_tool(RESOLVER, "--file", "github")
        self.assertEqual(result.stdout.strip(), str(target.resolve()))

    def test_explicit_relative_path_is_anchored_to_core(self):
        target = self.file("relative/credentials.env", "GH_TOKEN=" + SENTINEL + "\n")
        env = {**self.env, "CENTRALDARK_GITHUB_ENV_FILE": os.path.relpath(target, CORE)}
        result = self.run_tool(RESOLVER, "--file", "github", env=env)
        self.assertEqual(result.returncode, 0, result.stderr)
        self.assertEqual(result.stdout.strip(), str(target.resolve()))

    def test_explicit_missing_path_falls_back_to_observed(self):
        target = self.file("system/etc/easypanel/centraldark-private/mcp.env",
                           "GH_TOKEN=" + SENTINEL + "\n")
        env = {**self.env, "CENTRALDARK_GITHUB_ENV_FILE": "not-found.env"}
        result = self.run_tool(RESOLVER, "--file", "github", env=env)
        self.assertEqual(result.stdout.strip(), str(target.resolve()))

    def test_no_github_assignment_fails_closed(self):
        self.file("system/etc/easypanel/centraldark-private/mcp.env", "MCP_HOST=localhost\n")
        result = self.run_tool(RESOLVER, "--file", "github")
        self.assertEqual(result.returncode, 2)
        self.assertEqual(result.stdout, "")
        self.assertIn("VAULT_ENV_NOT_FOUND=github", result.stderr)

    def test_provider_root_symlink_is_deduplicated(self):
        real = self.home / "CentralDark/secrets"
        real.mkdir(parents=True)
        link = self.system / "etc/centraldark/secrets"
        link.parent.mkdir(parents=True)
        link.symlink_to(real, target_is_directory=True)
        result = self.run_tool(RESOLVER, "--root", "provider")
        self.assertEqual(result.stdout.strip(), str(real.resolve()))
        roots = self.run_tool(RESOLVER, "--roots")
        self.assertEqual(roots.stdout.splitlines().count(str(real.resolve())), 1)

    def test_roots_include_existing_service_and_vault(self):
        service = self.system / "etc/easypanel/centraldark-private"
        vault = self.home / "secrets"
        service.mkdir(parents=True)
        vault.mkdir(parents=True)
        result = self.run_tool(RESOLVER, "--roots")
        self.assertEqual(result.returncode, 0, result.stderr)
        self.assertIn(str(service.resolve()), result.stdout.splitlines())
        self.assertIn(str(vault.resolve()), result.stdout.splitlines())
        self.assertNotIn(SENTINEL, result.stdout)

    def test_inventory_locate_mode_is_read_only(self):
        self.file("system/etc/easypanel/centraldark-private/mcp.env")
        result = self.run_tool(INVENTORY, "--locate", "--status")
        self.assertEqual(result.returncode, 0, result.stderr)
        self.assertEqual(json.loads(result.stdout)["mode"], "READ_ONLY")
        self.assertFalse(list(self.home.glob("Vault-Cofre-CentralDark-*")))

    def test_mcp_locate_only_never_restarts(self):
        target = self.file("system/etc/easypanel/centraldark-private/mcp.env",
                           "GITHUB_TOKEN=" + SENTINEL + "\n")
        result = self.run_tool(MCP, "--locate-only")
        self.assertEqual(result.returncode, 0, result.stderr)
        self.assertEqual(result.stdout.strip(), str(target.resolve()))
        self.assertNotIn(SENTINEL, result.stdout + result.stderr)

    def test_mcp_uses_env_as_data_not_shell(self):
        marker = self.root / "UNEXPECTED_EXECUTION"
        self.file("system/etc/easypanel/centraldark-private/mcp.env",
                  "GITHUB_TOKEN=" + SENTINEL + "\n"
                  + "EVIL=$(touch " + str(marker) + ")\n")
        fakebin = self.root / "bin"
        fakebin.mkdir()
        pm2 = fakebin / "pm2"
        pm2.write_text('#!/bin/sh\n'
                       'printf "%s\\n" "$*" >> "$PM2_CALLS"\n'
                       'if [ -n "$GITHUB_TOKEN" ]; then echo HAS_GITHUB_TOKEN >> "$PM2_CALLS"; fi\n')
        pm2.chmod(0o755)
        calls = self.root / "pm2-calls.txt"
        env = {**self.env, "PATH": str(fakebin) + os.pathsep + self.env["PATH"],
               "PM2_CALLS": str(calls)}
        result = self.run_tool(MCP, env=env)
        self.assertEqual(result.returncode, 0, result.stderr)
        self.assertIn("restart MCP-CentralDark --update-env", calls.read_text())
        self.assertIn("save", calls.read_text())
        self.assertIn("HAS_GITHUB_TOKEN", calls.read_text())
        self.assertFalse(marker.exists())
        self.assertNotIn(SENTINEL, result.stdout + result.stderr + calls.read_text())

    def test_hydrate_does_not_create_vault_implicitly(self):
        env = {**self.env, "GITHUB_TOKEN": SENTINEL}
        result = self.run_tool(HYDRATE, env=env)
        self.assertEqual(result.returncode, 2)
        self.assertIn("HYDRATE_BLOCKED=NO_EXISTING_PROVIDER_VAULT", result.stderr)
        self.assertFalse((self.system / "etc/centraldark/secrets").exists())

    def test_hydrate_reuses_existing_root_without_leak(self):
        vault = self.home / "CentralDark/secrets"
        vault.mkdir(parents=True)
        env = {**self.env, "GITHUB_TOKEN": SENTINEL}
        for _ in range(2):
            result = self.run_tool(HYDRATE, env=env)
            self.assertEqual(result.returncode, 0, result.stderr)
            self.assertNotIn(SENTINEL, result.stdout + result.stderr)
        output = vault / "github.env"
        self.assertEqual(output.read_text().count("GITHUB_TOKEN="), 1)
        self.assertEqual(output.stat().st_mode & 0o777, 0o600)
        self.assertFalse((self.system / "etc/centraldark/secrets").exists())

    def test_hydrate_does_not_modify_docker_env_by_inference(self):
        vault = self.home / "secrets"
        vault.mkdir(parents=True)
        docker_env = self.file("system/etc/easypanel/centraldark-private/mcp.env",
                               "MCP_HOST=localhost\n")
        env = {**self.env, "CLOUDFLARE_API_TOKEN": SENTINEL}
        result = self.run_tool(HYDRATE, env=env)
        self.assertEqual(result.returncode, 0, result.stderr)
        self.assertEqual(docker_env.read_text(), "MCP_HOST=localhost\n")
        self.assertTrue((vault / "cloudflare.env").is_file())

    def test_opt_in_create_only_under_configured_system_root(self):
        env = {**self.env, "CENTRALDARK_VAULT_CREATE": "1",
               "GITHUB_TOKEN": SENTINEL}
        result = self.run_tool(HYDRATE, env=env)
        self.assertEqual(result.returncode, 0, result.stderr)
        target = self.system / "etc/centraldark/secrets/github.env"
        self.assertTrue(target.is_file())
        self.assertFalse((self.home / "CentralDark/secrets").exists())

    def test_mutation_missing_key_filter_is_detected(self):
        self.file("system/etc/easypanel/centraldark-private/mcp.env",
                  "MCP_HOST=localhost\n")
        expected = self.file("home/secrets/github.env",
                             "GITHUB_TOKEN=" + SENTINEL + "\n")
        baseline = self.run_tool(RESOLVER, "--file", "github")
        self.assertEqual(baseline.stdout.strip(), str(expected.resolve()))
        mutant_dir = self.root / "mutant/CentralDark-Core/scripts/vps"
        mutant_dir.mkdir(parents=True)
        mutant = mutant_dir / "resolve-vault-paths.py"
        source = RESOLVER.read_text()
        needle = 'if purpose == "github" and not has_github_assignment(path):'
        self.assertIn(needle, source)
        mutant.write_text(source.replace(needle, "if False:", 1))
        mutated = self.run_tool(mutant, "--file", "github")
        self.assertNotEqual(mutated.stdout.strip(), str(expected.resolve()))

    def test_mutation_missing_legacy_root_is_detected(self):
        expected = self.home / "CentralDark/secrets"
        expected.mkdir(parents=True)
        baseline = self.run_tool(RESOLVER, "--root", "provider")
        self.assertEqual(baseline.stdout.strip(), str(expected.resolve()))
        mutant_dir = self.root / "mutant/CentralDark-Core/scripts/vps"
        mutant_dir.mkdir(parents=True)
        mutant = mutant_dir / "resolve-vault-paths.py"
        source = RESOLVER.read_text()
        needle = 'home / "CentralDark" / "secrets",'
        self.assertIn(needle, source)
        mutant.write_text(source.replace(needle, "", 1))
        mutated = self.run_tool(mutant, "--root", "provider")
        self.assertNotEqual(mutated.stdout.strip(), str(expected.resolve()))


    def test_populated_vault_wins_over_empty_legacy_directory(self):
        (self.system / "etc/centraldark/secrets").mkdir(parents=True)
        populated = self.home / "CentralDark/secrets"
        populated.mkdir(parents=True)
        (populated / "github.env").write_text("GITHUB_TOKEN=" + SENTINEL + "\n")
        result = self.run_tool(RESOLVER, "--root", "provider")
        self.assertEqual(result.returncode, 0, result.stderr)
        self.assertEqual(result.stdout.strip(), str(populated.resolve()))

    def test_ambiguous_populated_vaults_block_hydration(self):
        first = self.system / "etc/centraldark/secrets"
        second = self.home / "CentralDark/secrets"
        for root in (first, second):
            root.mkdir(parents=True)
            (root / "github.env").write_text("GITHUB_TOKEN=EXISTING_TEST\n")
        result = self.run_tool(RESOLVER, "--root", "provider")
        self.assertEqual(result.returncode, 3)
        self.assertIn("VAULT_ROOT_AMBIGUOUS", result.stderr)
        env = {**self.env, "CENTRALDARK_VAULT_CREATE": "1",
               "GITHUB_TOKEN": SENTINEL}
        result = self.run_tool(HYDRATE, env=env)
        self.assertEqual(result.returncode, 3)
        self.assertIn("HYDRATE_BLOCKED=AMBIGUOUS_PROVIDER_VAULT", result.stderr)
        for root in (first, second):
            self.assertEqual((root / "github.env").read_text(), "GITHUB_TOKEN=EXISTING_TEST\n")

    def test_explicit_root_disambiguates(self):
        first = self.system / "etc/centraldark/secrets"
        second = self.home / "CentralDark/secrets"
        for root in (first, second):
            root.mkdir(parents=True)
            (root / "github.env").write_text("GITHUB_TOKEN=EXISTING_TEST\n")
        env = {**self.env, "CENTRALDARK_VAULT_ROOT": str(second)}
        result = self.run_tool(RESOLVER, "--root", "provider", env=env)
        self.assertEqual(result.returncode, 0, result.stderr)
        self.assertEqual(result.stdout.strip(), str(second.resolve()))


    def test_explicit_vault_root_has_priority_for_github_file(self):
        chosen = self.home / "secrets"
        chosen.mkdir(parents=True)
        target = chosen / "github.env"
        target.write_text("GITHUB_TOKEN=" + SENTINEL + "\n")
        self.file("system/etc/easypanel/centraldark-private/mcp.env",
                  "GITHUB_TOKEN=OTHER_TEST_VALUE\n")
        env = {**self.env, "CENTRALDARK_VAULT_ROOT": str(chosen)}
        result = self.run_tool(RESOLVER, "--file", "github", env=env)
        self.assertEqual(result.returncode, 0, result.stderr)
        self.assertEqual(result.stdout.strip(), str(target.resolve()))

    def test_explicit_core_root_supports_relocated_installation(self):
        alt = self.root / "relocated/CentralDark-Core"
        alt.mkdir(parents=True)
        target = alt / "custom/github.env"
        target.parent.mkdir(parents=True)
        target.write_text("GH_TOKEN=" + SENTINEL + "\n")
        env = {**self.env, "CENTRALDARK_CORE_ROOT": str(alt),
               "CENTRALDARK_GITHUB_ENV_FILE": "custom/github.env"}
        result = self.run_tool(RESOLVER, "--file", "github", env=env)
        self.assertEqual(result.returncode, 0, result.stderr)
        self.assertEqual(result.stdout.strip(), str(target.resolve()))


    def test_new_observation_is_detected_without_cache_or_restart(self):
        before = self.run_tool(RESOLVER, "--file", "mcp")
        self.assertEqual(before.returncode, 2)
        target = self.file("system/etc/easypanel/centraldark-private/mcp.env")
        after = self.run_tool(RESOLVER, "--file", "mcp")
        self.assertEqual(after.returncode, 0, after.stderr)
        self.assertEqual(after.stdout.strip(), str(target.resolve()))
        target.unlink()
        missing_again = self.run_tool(RESOLVER, "--file", "mcp")
        self.assertEqual(missing_again.returncode, 2)

    def test_unconfigured_directory_is_not_scanned(self):
        self.file("other-application/secrets/github.env",
                  "GITHUB_TOKEN=" + SENTINEL + "\n")
        result = self.run_tool(RESOLVER, "--file", "github")
        self.assertEqual(result.returncode, 2)
        self.assertEqual(result.stdout, "")


    def fake_dashboard(self, payload=None, status=200, redirect=None):
        calls = []
        class Handler(BaseHTTPRequestHandler):
            def do_GET(self):
                calls.append((self.path, self.headers.get("Authorization")))
                self.send_response(status)
                self.send_header("Content-Type", "application/json")
                if redirect:
                    self.send_header("Location", redirect)
                self.end_headers()
                self.wfile.write(json.dumps(payload or {}).encode())
            def log_message(self, *_args):
                pass
        server = ThreadingHTTPServer(("127.0.0.1", 0), Handler)
        thread = threading.Thread(target=server.serve_forever, daemon=True)
        thread.start()
        self.addCleanup(server.server_close)
        self.addCleanup(server.shutdown)
        env = {**self.env,
               "CENTRALDARK_HERMES_DASHBOARD_URL": "http://127.0.0.1:" + str(server.server_port),
               "CENTRALDARK_HERMES_DASHBOARD_BEARER": "TEST_DASHBOARD_AUTH"}
        return env, calls

    def test_hermes_not_configured_is_not_absent_credential(self):
        result = self.run_tool(RESOLVER, "--hermes-status")
        state = json.loads(result.stdout)
        self.assertEqual(state["status"], "UNCONFIGURED")
        self.assertEqual(state["credentials"]["GH_TOKEN"], "UNKNOWN")

    def test_native_gateway_status_is_read_only_and_preserves_local_fallback(self):
        env, calls = self.fake_dashboard({
            "GITHUB_TOKEN": {"is_set": True, "redacted_value": SENTINEL},
            "GH_TOKEN": {"is_set": False},
            "OTHER_SECRET": {"is_set": True, "redacted_value": SENTINEL},
        })
        result = self.run_tool(RESOLVER, "--status", env=env)
        self.assertEqual(result.returncode, 0)
        state = json.loads(result.stdout)
        self.assertEqual(state["hermes"]["status"], "METADATA_READ")
        self.assertEqual(state["hermes"]["credentials"]["GITHUB_TOKEN"], "CONFIGURED")
        self.assertEqual(state["hermes"]["credentials"]["GH_TOKEN"], "NOT_CONFIGURED")
        self.assertEqual(state["hermes"]["provider_authentication"], "NOT_TESTED")
        self.assertEqual(state["files"]["github"]["status"], "MISSING")
        self.assertNotIn("OTHER_SECRET", result.stdout)
        self.assertNotIn(SENTINEL, result.stdout + result.stderr)
        self.assertNotIn("TEST_DASHBOARD_AUTH", result.stdout + result.stderr)
        self.assertEqual(calls, [("/api/env", "Bearer TEST_DASHBOARD_AUTH")])
        legacy = self.run_tool(RESOLVER, "--file", "github", env=env)
        self.assertEqual(legacy.returncode, 2)
        self.assertEqual(len(calls), 1)

    def test_all_three_consumers_share_native_status(self):
        env, calls = self.fake_dashboard({"CLOUDFLARE_API_TOKEN": {"is_set": True}})
        for script, args in (
            (INVENTORY, ["--locate", "--hermes-status"]),
            (HYDRATE, ["--hermes-status"]),
            (MCP, ["--hermes-status"]),
        ):
            result = self.run_tool(script, *args, "--credential-name", "CLOUDFLARE_API_TOKEN", env=env)
            self.assertEqual(result.returncode, 0, result.stderr)
            self.assertEqual(json.loads(result.stdout)["credentials"]["CLOUDFLARE_API_TOKEN"],
                             "CONFIGURED")
        self.assertEqual(len(calls), 3)
        self.assertFalse((self.system / "etc/centraldark/secrets").exists())

    def test_hermes_auth_failure_stays_unknown(self):
        env, calls = self.fake_dashboard(status=401)
        result = self.run_tool(RESOLVER, "--hermes-status", env=env)
        state = json.loads(result.stdout)
        self.assertEqual(state["status"], "AUTH_REQUIRED")
        self.assertEqual(state["credentials"]["GITHUB_TOKEN"], "UNKNOWN")
        self.assertEqual(len(calls), 1)

    def test_hermes_redirect_is_not_followed(self):
        env, calls = self.fake_dashboard(status=302, redirect="/other")
        result = self.run_tool(RESOLVER, "--hermes-status", env=env)
        self.assertEqual(json.loads(result.stdout)["status"], "ROUTE_UNAVAILABLE")
        self.assertEqual(len(calls), 1)

    def test_hermes_invalid_origin_is_rejected_before_network(self):
        env = {**self.env, "CENTRALDARK_HERMES_DASHBOARD_URL": "http://example.invalid",
               "CENTRALDARK_HERMES_DASHBOARD_BEARER": SENTINEL}
        result = self.run_tool(RESOLVER, "--hermes-status", env=env)
        self.assertEqual(json.loads(result.stdout)["status"], "INVALID_ORIGIN")
        self.assertNotIn(SENTINEL, result.stdout + result.stderr)

    def test_hermes_missing_binding_does_not_make_request(self):
        env, calls = self.fake_dashboard()
        env.pop("CENTRALDARK_HERMES_DASHBOARD_BEARER")
        result = self.run_tool(RESOLVER, "--hermes-status", env=env)
        self.assertEqual(json.loads(result.stdout)["status"], "AUTH_BINDING_MISSING")
        self.assertEqual(calls, [])

    def test_hermes_unlisted_and_malformed_metadata_are_distinct(self):
        env, _ = self.fake_dashboard({"GH_TOKEN": {"is_set": "true"}})
        result = self.run_tool(RESOLVER, "--hermes-status", env=env)
        state = json.loads(result.stdout)
        self.assertEqual(state["credentials"]["GH_TOKEN"], "UNKNOWN")
        self.assertEqual(state["credentials"]["GITHUB_TOKEN"], "NOT_LISTED")


if __name__ == "__main__":
    unittest.main(verbosity=2)
