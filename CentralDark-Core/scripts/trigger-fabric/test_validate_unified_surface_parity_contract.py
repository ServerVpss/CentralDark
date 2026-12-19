#!/usr/bin/env python3
"""Contraprova executável do validador de CENTRALDARK_UNIFIED_SURFACE_PARITY_01.

Cada ataque roda numa cópia temporária do conjunto validado; o repositório
nunca é mutado. Os ataques são os rasgos reais achados em 2026-09-26 pela
caneta Claude enquanto a caneta SOL costurava:

- valor falso com "true" só em comentário passava (substring);
- negação "NAO_CRIAR_..._PARITY_02" / "não substitui Hermes" reprovava (falso vermelho);
- afirmação "O GEV/JEV substitui Hermes" passava (só frase exata proibida).
"""

from __future__ import annotations

import shutil
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
VALIDATOR = Path("scripts/trigger-fabric/validate_unified_surface_parity_contract.py")
CONTRACT = Path("docs/ARQUITETURA/CENTRALDARK-UNIFIED-SURFACE-PARITY-01.yaml")
GRAMMAR = Path("docs/ARQUITETURA/CENTRALDARK-UNIFIED-SURFACE-PARITY-01.invocation-grammar.md")
SKILL = Path(".agents/skills/centraldark-operational-method/Skills/centraldark-unified-surface-parity/SKILL.md")
VOICE_CLASSIFIER = Path(".claude/skills/synced/voice-semantic-classifier/SKILL.md")
INTENT_ROUTER = Path(".agents/skills/centraldark-operational-method/Skills/centraldark-intent-deploy-router/SKILL.md")
RECEIPT = Path("docs/RECEIPTS/2026-09-26-CENTRALDARK-UNIFIED-SURFACE-PARITY-01.md")


def validated_files() -> list[Path]:
    """Lê REQUIRED_FILES do próprio validador: dono novo entra sozinho na cópia."""
    import importlib.util

    spec = importlib.util.spec_from_file_location("parity_validator", ROOT / VALIDATOR)
    module = importlib.util.module_from_spec(spec)
    assert spec.loader is not None
    spec.loader.exec_module(module)
    return [VALIDATOR] + [Path(p).resolve().relative_to(ROOT) for p in module.REQUIRED_FILES]


FILES = validated_files()


class ParityValidatorCounterproof(unittest.TestCase):
    def setUp(self) -> None:
        self.tmp = Path(tempfile.mkdtemp(prefix="parity-counterproof-"))
        for rel in FILES:
            dst = self.tmp / rel
            dst.parent.mkdir(parents=True, exist_ok=True)
            shutil.copy2(ROOT / rel, dst)

    def tearDown(self) -> None:
        shutil.rmtree(self.tmp, ignore_errors=True)

    def run_validator(self) -> tuple[int, str]:
        proc = subprocess.run(
            [sys.executable, str(self.tmp / VALIDATOR)],
            capture_output=True, text=True, timeout=60, check=False,
        )
        return proc.returncode, proc.stdout + proc.stderr

    def mutate(self, rel: Path, old: str | None, new: str) -> None:
        path = self.tmp / rel
        text = path.read_text(encoding="utf-8")
        if old is None:
            text = text.rstrip("\n") + "\n" + new + "\n"
        else:
            self.assertIn(old, text, f"ataque inválido: âncora ausente em {rel}")
            text = text.replace(old, new, 1)
        path.write_text(text, encoding="utf-8")

    def set_plugin_fields(self, **fields: str) -> None:
        """Fixa campos PLUGIN_* do recibo sem depender do estado atual (UNKNOWN ou PASS real)."""
        path = self.tmp / Path("docs/RECEIPTS/2026-09-26-CENTRALDARK-UNIFIED-SURFACE-PARITY-01.md")
        text = path.read_text(encoding="utf-8")
        import re as _re
        for key, value in fields.items():
            pattern = _re.compile(rf"(?m)^{_re.escape(key)}=.*$")
            if value is None:
                text = pattern.sub("", text)
            elif pattern.search(text):
                text = pattern.sub(f"{key}={value}", text)
            else:
                text = text.rstrip("\n") + f"\n{key}={value}\n"
        path.write_text(text, encoding="utf-8")

    UNKNOWN_PLUGIN = dict(PLUGIN_PUBLICATION_STATUS="UNKNOWN", PLUGIN_ID="UNKNOWN", PLUGIN_RELEASE_ID="UNKNOWN",
                          PLUGIN_URL="UNKNOWN", PLUGIN_SCOPE="UNKNOWN", PLUGIN_RELEASE_READBACK="UNKNOWN")
    _SRC = __import__("json").loads((ROOT / ".agents/plugins/centraldark-unified-surface-parity/SOURCE.json").read_text(encoding="utf-8"))
    _MAN = __import__("json").loads((ROOT / ".agents/plugins/centraldark-unified-surface-parity/plugin.json").read_text(encoding="utf-8"))
    FULL_PLUGIN = dict(PLUGIN_PUBLICATION_STATUS="PASS", PLUGIN_ID=_SRC["published_plugin_id"],
                       PLUGIN_RELEASE_ID=_SRC["published_release_id"],
                       PLUGIN_URL="https://example.invalid/p", PLUGIN_SCOPE="USER",
                       PLUGIN_RELEASE_READBACK=f"{_SRC['published_release_id']}|is_current=true|version={_SRC['published_version']}")

    def assert_fail(self, marker: str) -> None:
        code, out = self.run_validator()
        self.assertNotEqual(code, 0, out)
        self.assertIn(marker, out)

    def test_plugin_metadata_drift_fails(self) -> None:
        self.mutate(
            Path(".agents/plugins/centraldark-unified-surface-parity/plugin.json"),
            f'"version": "{self._MAN["version"]}"', '"version": "9.9.9"',
        )
        self.assert_fail("PLUGIN_VERSION_MISMATCH")

    def test_plugin_capabilities_drift_fails(self) -> None:
        self.mutate(
            Path(".agents/plugins/centraldark-unified-surface-parity/plugin.json"),
            '"Write"', '"NotWrite"',
        )
        self.assert_fail("PLUGIN_CAPABILITIES_INVALID")

    def test_plugin_release_identity_drift_fails(self) -> None:
        self.mutate(
            Path(".agents/plugins/centraldark-unified-surface-parity/SOURCE.json"),
            '"release_id": "pluginrel_6acc564ddd4881918f5a732c0816ea23"',
            '"release_id": "pluginrel_counterproof"',
        )
        self.assert_fail("PLUGIN_RELEASE_MISMATCH")

    def test_pending_candidate_cannot_be_claimed_published(self) -> None:
        self.set_plugin_fields(**{**self.FULL_PLUGIN, "PLUGIN_RELEASE_READBACK":
            self.FULL_PLUGIN["PLUGIN_RELEASE_ID"] + "|is_current=true|version=" + self._MAN["version"]})
        self.assert_fail("PLUGIN_PUBLICATION_READBACK_DRIFT")

    def test_pending_candidate_bytes_must_match(self) -> None:
        self.mutate(Path(".agents/plugins/centraldark-unified-surface-parity/mcp.json"),
                    "/api/mcp", "/mcp")
        self.assert_fail("PLUGIN_CANDIDATE_BLOB_DRIFT")

    def test_pending_candidate_status_cannot_be_forged(self) -> None:
        self.mutate(Path(".agents/plugins/centraldark-unified-surface-parity/SOURCE.json"),
                    '"release_updated": false', '"release_updated": true')
        self.assert_fail("PLUGIN_VERSION_MISMATCH")

    def test_clean_set_passes(self) -> None:
        code, out = self.run_validator()
        self.assertEqual(code, 0, out)
        self.assertIn("UNIFIED_SURFACE_PARITY_CONTRACT=PASS", out)

    def test_false_value_hidden_by_comment_fails(self) -> None:
        self.mutate(CONTRACT, "same_canonical_session: true",
                    "same_canonical_session: false  # same_canonical_session: true")
        self.assert_fail("WRONG_VALUE")

    def test_removed_readback_law_fails(self) -> None:
        self.mutate(CONTRACT, "CLAIM_WITHOUT_COMMIT_ON_MAIN: INVALID", "CLAIM_WITHOUT_COMMIT_ON_MAIN_REMOVED: x")
        self.assert_fail("CLAIM_WITHOUT_COMMIT_ON_MAIN")

    def test_duplicate_false_value_fails(self) -> None:
        self.mutate(CONTRACT, None, "shared_ordered_trace: false")
        self.assert_fail("WRONG_VALUE")

    def test_affirmative_parallel_version_fails(self) -> None:
        self.mutate(GRAMMAR, None, "Criar CENTRALDARK_UNIFIED_SURFACE_PARITY_02 agora")
        self.assert_fail("FORBIDDEN_MARKER")

    def test_affirmative_replaces_hermes_fails(self) -> None:
        self.mutate(SKILL, None, "O GEV/JEV substitui Hermes")
        self.assert_fail("FORBIDDEN_MARKER")

    def test_affirmative_replaces_sol_fails(self) -> None:
        self.mutate(SKILL, None, "Este motor substitui SOL no fluxo")
        self.assert_fail("FORBIDDEN_MARKER")

    def test_voice_canonical_preflight_is_required(self) -> None:
        self.mutate(
            VOICE_CLASSIFIER,
            "VOICE_CANONICAL_CONSUMPTION_PREFLIGHT=true",
            "VOICE_CANONICAL_CONSUMPTION_PREFLIGHT=false",
        )
        self.assert_fail("VOICE_CANONICAL_CONSUMPTION_PREFLIGHT=true")

    def test_voice_invalid_recipient_must_rediscover_route(self) -> None:
        self.mutate(
            VOICE_CLASSIFIER,
            "VOICE_INVALID_RECIPIENT_REDISCOVER_ROUTE=true",
            "VOICE_INVALID_RECIPIENT_REDISCOVER_ROUTE=false",
        )
        self.assert_fail("VOICE_INVALID_RECIPIENT_REDISCOVER_ROUTE=true")

    def test_voice_tool_call_visibility_binding_is_required(self) -> None:
        self.mutate(
            VOICE_CLASSIFIER,
            "VOICE_TOOL_CALL_VISIBILITY_REUSES_UNIFIED_SURFACE_OWNER=true",
            "VOICE_TOOL_CALL_VISIBILITY_REUSES_UNIFIED_SURFACE_OWNER=false",
        )
        self.assert_fail("VOICE_TOOL_CALL_VISIBILITY_REUSES_UNIFIED_SURFACE_OWNER=true")

    def test_voice_does_not_become_renderer_owner(self) -> None:
        self.mutate(
            GRAMMAR,
            "voice_semantic_classifier_is_renderer_owner: false",
            "voice_semantic_classifier_is_renderer_owner: true",
        )
        self.assert_fail("voice_semantic_classifier_is_renderer_owner: false")

    def test_voice_flag_contradiction_fails(self) -> None:
        self.mutate(VOICE_CLASSIFIER, None, "NO_SECOND_PARSER=false")
        self.assert_fail("CONTRADICTION")

    def test_router_flag_contradiction_fails(self) -> None:
        self.mutate(INTENT_ROUTER, None, "GRAMMAR_DISPATCH_PRECEDES_TOOL_SELECTION=false")
        self.assert_fail("CONTRADICTION")

    def test_live_voice_binding_cannot_be_declared_pass(self) -> None:
        self.mutate(Path(".agents/INTENT-DEPLOY-BINDING.json"),
                    '"live_voice_binding_status": "UNKNOWN_UNTIL_MEASURED"',
                    '"live_voice_binding_status": "PASS"')
        self.assert_fail("live_voice_binding_status")

    def test_route_link_outside_owner_fails(self) -> None:
        self.mutate(GRAMMAR, "→ 🧾 !REGISTRA", "→ 🧾 !REGISTRA\n→ 🦄 !GATILHO_INVENTADO")
        self.assert_fail("ROUTE_LINK_NOT_IN_OWNER")

    def test_route_claimed_as_full_family_fails(self) -> None:
        self.mutate(GRAMMAR, "ROUTE_ABOVE_IS_SUBSET_OF_OWNER=true", "ROUTE_ABOVE_IS_SUBSET_OF_OWNER=false")
        self.assert_fail("ROUTE_ABOVE_IS_SUBSET_OF_OWNER")

    def test_plugin_publication_pass_requires_identity_release_url(self) -> None:
        self.set_plugin_fields(**{**self.UNKNOWN_PLUGIN, "PLUGIN_PUBLICATION_STATUS": "PASS"})
        self.assert_fail("PLUGIN_PUBLICATION_PROOF_INCOMPLETE")

    def test_plugin_directory_miss_cannot_become_absence_proof(self) -> None:
        self.mutate(CONTRACT,
                    "PLUGIN_DIRECTORY_MISS_NEQ_NOT_PUBLISHED: true",
                    "PLUGIN_DIRECTORY_MISS_NEQ_NOT_PUBLISHED: false")
        self.assert_fail("WRONG_VALUE")

    RECEIPT_PATH = Path("docs/RECEIPTS/2026-09-26-CENTRALDARK-UNIFIED-SURFACE-PARITY-01.md")

    def test_hidden_second_plugin_pass_fails(self) -> None:
        self.set_plugin_fields(**self.UNKNOWN_PLUGIN)
        self.mutate(self.RECEIPT_PATH, None, "PLUGIN_PUBLICATION_STATUS=PASS")
        self.assert_fail("PLUGIN_PUBLICATION_STATUS_CONFLICT")

    def test_plugin_pass_without_release_readback_fails(self) -> None:
        self.set_plugin_fields(**{**self.FULL_PLUGIN, "PLUGIN_RELEASE_READBACK": "UNKNOWN"})
        self.assert_fail("PLUGIN_RELEASE_READBACK")

    def test_plugin_pass_with_stale_release_fails(self) -> None:
        self.set_plugin_fields(**{**self.FULL_PLUGIN, "PLUGIN_RELEASE_ID": "pluginrel_stale",
                                  "PLUGIN_RELEASE_READBACK": "pluginrel_stale|is_current=true|version=0.1.0"})
        self.assert_fail("PLUGIN_PUBLICATION_RELEASE_DRIFT")

    def test_plugin_pass_with_stale_readback_version_fails(self) -> None:
        self.set_plugin_fields(**{**self.FULL_PLUGIN, "PLUGIN_RELEASE_READBACK": self.FULL_PLUGIN["PLUGIN_RELEASE_ID"] + "|is_current=true|version=0.1.0"})
        self.assert_fail("PLUGIN_PUBLICATION_READBACK_DRIFT")

    def test_plugin_pass_with_full_identity_and_readback_passes(self) -> None:
        self.set_plugin_fields(**self.FULL_PLUGIN)
        code, out = self.run_validator()
        self.assertEqual(code, 0, out)

    def test_negation_is_the_rule_not_the_violation(self) -> None:
        self.mutate(SKILL, None, "GEV/JEV nunca substitui Hermes")
        self.mutate(GRAMMAR, None, "NAO_CRIAR_CENTRALDARK_UNIFIED_SURFACE_PARITY_02")
        code, out = self.run_validator()
        self.assertEqual(code, 0, out)


if __name__ == "__main__":
    unittest.main(verbosity=2)
