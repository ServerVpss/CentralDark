#!/usr/bin/env python3
import hashlib
import importlib.util
import pathlib
import sys
import unittest

MODULE_PATH = pathlib.Path(__file__).with_name("rastro_fiscal.py")
SPEC = importlib.util.spec_from_file_location("rastro_fiscal", MODULE_PATH)
M = importlib.util.module_from_spec(SPEC)
sys.modules[SPEC.name] = M
SPEC.loader.exec_module(M)

FULL = "a" * 40
PATH = "docs/ARQUITETURA/CENTRALDARK-TRIGGER-FABRIC/RASTRO.md"
REPO = "ServerVpss/CentralDark"


def backend(content="OWNER=AGENTS.md\nTRACE_PRESENT != TRACE_VALID\n", *, main=FULL, ledger=True, unavailable=False):
    return M.FakeBackend(
        commits={FULL: {PATH: content}},
        main=main,
        ledger={FULL} if ledger else set(),
        unavailable=unavailable,
    )


def traced_text(sha=FULL, path=PATH, readback="TRACE_PRESENT != TRACE_VALID", current=None):
    current_line = f"CURRENT_MAIN={current}\n" if current else ""
    return (
        "Gravei direto na main.\n"
        f"{current_line}"
        f"COMMIT_SHA={sha}\n"
        f"PATH={path}\n"
        f"LINK=https://github.com/{REPO}/commit/{sha}\n"
        f"READBACK={readback}\n"
        "LEDGER_REF=#1562\n"
    )


class RastroFiscalTests(unittest.TestCase):
    @staticmethod
    def valid_note(creation="2026-10-01T10:00:00-03:00"):
        body = (
            "---\n"
            f"data_criacao: {creation}\n"
            "ultima_atualizacao: 2026-10-26T13:10:00-03:00\n"
            "ultima_modificacao: 2026-10-26T13:10:00-03:00\n"
            "ultima_verificacao: 2026-10-26T13:11:00-03:00\n"
            "fuso_horario: America/Sao_Paulo\n"
            "hash_conteudo: \n"
            "rastro: OWNER+RUN+READBACK\n"
            "grupo_notas: GRUPO_05\n"
            "relacionado_a: docs/CONSCIENCIA/PROGRAMAS/INTENCAO-DEVOLVIDA-LOOP-MESTRE-20260923.md\n"
            "estado_evidencia: PASS\n"
            "---\n"
            "# Nota de teste\n"
        )
        digest = hashlib.sha256(body.encode("utf-8")).hexdigest()
        return body.replace("hash_conteudo: \n", f"hash_conteudo: sha256:{digest}\n")

    def test_note_metadata_hash_and_group_pass(self):
        text = self.valid_note()
        r = M.verify_note_metadata(text, "notes/test.md")
        self.assertEqual("PASS", r["verdict"])
        self.assertFalse(r["modified_note"])
        self.assertEqual("GRUPO_05", r["grupo_notas"])
        self.assertEqual(text, self.valid_note())

    def test_note_changed_without_hash_refresh_fails(self):
        r = M.verify_note_metadata(self.valid_note() + "mudanca nao reconciliada")
        self.assertEqual("FAIL", r["verdict"])
        self.assertTrue(any(c["name"] == "note_hash" and c["verdict"] == "FAIL" for c in r["checks"]))

    def test_note_without_required_metadata_fails(self):
        r = M.verify_note_metadata("---\ntitle: legado\n---\n# Conteudo")
        self.assertEqual("FAIL", r["verdict"])
        self.assertIn("ultima_verificacao", r["missing_fields"])

    def test_note_unknown_creation_is_not_fake_pass(self):
        r = M.verify_note_metadata(self.valid_note(creation="UNKNOWN"))
        self.assertEqual("UNKNOWN", r["verdict"])
        self.assertTrue(any(c["name"] == "note_creation_provenance" for c in r["checks"]))

    def test_true_complete_trace_passes(self):
        r = M.verify_text(traced_text(), REPO, backend())
        self.assertEqual("PASS", r.verdict)

    def test_fake_commit_fails(self):
        r = M.verify_text(traced_text(sha="b" * 40), REPO, backend())
        self.assertEqual("FAIL", r.verdict)
        self.assertTrue(any(c.name == "commit_exists" and c.verdict == "FAIL" for c in r.checks))

    def test_false_path_fails(self):
        r = M.verify_text(traced_text(path="docs/NAO-EXISTE.md"), REPO, backend())
        self.assertEqual("FAIL", r.verdict)
        self.assertTrue(any(c.name == "path_at_commit" and c.verdict == "FAIL" for c in r.checks))

    def test_content_does_not_support_claim_fails(self):
        r = M.verify_text(traced_text(readback="FRASE QUE NAO EXISTE"), REPO, backend())
        self.assertEqual("FAIL", r.verdict)
        self.assertTrue(any(c.name == "readback_supports_claim" and c.verdict == "FAIL" for c in r.checks))

    def test_old_head_presented_as_current_fails(self):
        old = "c" * 40
        r = M.verify_text(traced_text(current=old), REPO, backend())
        self.assertEqual("FAIL", r.verdict)
        self.assertTrue(any(c.name == "current_main" and c.verdict == "FAIL" for c in r.checks))

    def test_gravei_without_trace_fails(self):
        r = M.verify_text("Gravei a regra na main.", REPO, backend())
        self.assertEqual("FAIL", r.verdict)

    def test_memory_without_location_fails(self):
        r = M.verify_text("Salvei isso na memória.", REPO, backend())
        self.assertEqual("FAIL", r.verdict)
        self.assertTrue(any(c.name == "memory_location" and c.verdict == "FAIL" for c in r.checks))

    def test_github_unavailable_is_unknown(self):
        r = M.verify_text(traced_text(), REPO, backend(unavailable=True))
        self.assertEqual("UNKNOWN", r.verdict)

    def test_direct_main_without_ledger_fails(self):
        r = M.verify_text(traced_text(), REPO, backend(ledger=False))
        self.assertEqual("FAIL", r.verdict)
        self.assertTrue(any(c.name == "ledger_active" and c.verdict == "FAIL" for c in r.checks))

    def test_direct_main_uses_dynamic_current_ledger(self):
        class TrackingBackend(M.FakeBackend):
            def __init__(self):
                super().__init__(
                    commits={FULL: {PATH: "OWNER=AGENTS.md\nTRACE_PRESENT != TRACE_VALID\n"}},
                    main=FULL,
                    ledger={FULL},
                )
                self.issue_seen = "UNSET"

            def ledger_has_sha(self, sha, issue=None, ledger_ref=None):
                self.issue_seen = issue
                return super().ledger_has_sha(sha, issue, ledger_ref)

        b = TrackingBackend()
        r = M.verify_text(traced_text().replace("LEDGER_REF=#1562\n", ""), REPO, b)
        self.assertEqual("PASS", r.verdict)
        self.assertIsNone(b.issue_seen)

    def test_active_funnel_is_resolved_by_marker_not_historical_number(self):
        class FunnelBackend(M.GitHubBackend):
            def __init__(self):
                super().__init__(REPO)
                self.calls = []

            def _gh(self, endpoint):
                self.calls.append(endpoint)
                if endpoint == f"repos/{REPO}/pulls?state=open&per_page=100&page=1":
                    return [
                        {"number": 1757, "body": "historical"},
                        {"number": 1977, "body": "<!-- CENTRALDARK_HUD_FUNNEL_CONTINUITY --> current"},
                    ]
                if endpoint == f"repos/{REPO}/issues/1977":
                    return {"body": f"CURRENT receipt {FULL}", "comments": 0}
                raise AssertionError(f"unexpected endpoint: {endpoint}")

        b = FunnelBackend()
        self.assertTrue(b.ledger_has_sha(FULL))
        self.assertIn(f"repos/{REPO}/issues/1977", b.calls)
        self.assertNotIn(f"repos/{REPO}/issues/1757", b.calls)

    def test_multiple_active_funnels_are_unknown_not_arbitrary(self):
        class AmbiguousBackend(M.GitHubBackend):
            def __init__(self):
                super().__init__(REPO)

            def _gh(self, endpoint):
                if endpoint == f"repos/{REPO}/pulls?state=open&per_page=100&page=1":
                    return [
                        {"number": 1977, "body": "CENTRALDARK_HUD_FUNNEL_CONTINUITY"},
                        {"number": 2001, "body": "CENTRALDARK_HUD_FUNNEL_CONTINUITY"},
                    ]
                raise AssertionError(f"unexpected endpoint: {endpoint}")

        with self.assertRaises(M.BackendUnavailable):
            AmbiguousBackend().ledger_has_sha(FULL)

    def test_link_repo_mismatch_fails(self):
        text = traced_text().replace(
            f"https://github.com/{REPO}/commit/",
            "https://github.com/outro/repo/commit/",
        )
        r = M.verify_text(text, REPO, backend())
        self.assertEqual("FAIL", r.verdict)

    def test_ledger_exact_comment_ref_is_checked_directly(self):
        class ExactCommentBackend(M.GitHubBackend):
            def __init__(self):
                super().__init__(REPO)
                self.calls = []

            def _gh(self, endpoint):
                self.calls.append(endpoint)
                if endpoint == "repos/ServerVpss/CentralDark/issues/comments/5850127935":
                    return {"body": f"receipt commit {FULL}"}
                raise AssertionError(f"unexpected endpoint: {endpoint}")

        b = ExactCommentBackend()
        self.assertTrue(
            b.ledger_has_sha(
                FULL,
                1562,
                "https://github.com/ServerVpss/CentralDark/pull/1562#issuecomment-5850127935",
            )
        )
        self.assertEqual(
            ["repos/ServerVpss/CentralDark/issues/comments/5850127935"],
            b.calls,
        )

    def test_ledger_over_100_comments_starts_from_newest_page(self):
        class PaginatedBackend(M.GitHubBackend):
            def __init__(self):
                super().__init__(REPO)
                self.calls = []

            def _gh(self, endpoint):
                self.calls.append(endpoint)
                if endpoint == "repos/ServerVpss/CentralDark/issues/1562":
                    return {"comments": 299}
                if endpoint.endswith("comments?per_page=100&page=3"):
                    return [{"body": "old"} for _ in range(98)] + [{"body": f"receipt {FULL}"}]
                if "comments?per_page=100&page=" in endpoint:
                    return [{"body": "older"}]
                raise AssertionError(f"unexpected endpoint: {endpoint}")

        b = PaginatedBackend()
        self.assertTrue(b.ledger_has_sha(FULL, 1562))
        self.assertIn("comments?per_page=100&page=3", b.calls[1])
        self.assertEqual(2, len(b.calls))


    def test_local_shell_gap_requires_cross_surface_handoff(self):
        text = "Sem shell nesta superficie; TLC23 BLOCKED terminal; fronteira real."
        r = M.verify_text(text, REPO, backend(main=FULL))
        self.assertEqual("FAIL", r.verdict)
        self.assertTrue(any(c.name == "local_blocker_requires_cross_surface_handoff" and c.verdict == "FAIL" for c in r.checks))

    def test_local_shell_gap_with_handoff_evidence_is_not_failed_by_that_rule(self):
        text = (
            "Sem shell nesta superficie; blocker local. "
            "LOCAL_BLOCKED_IS_NOT_GLOBAL_BLOCKER=true "
            "CAPABILITY_HANDOFF=CASA -> SSH -> VPS "
            "ROTAS_TENTADAS=local_shell,mcp_catalog,casa_handoff"
        )
        r = M.verify_text(text, REPO, backend(main=FULL))
        self.assertFalse(any(c.name == "local_blocker_requires_cross_surface_handoff" and c.verdict == "FAIL" for c in r.checks))

    def test_response_without_trace_contract_is_executable(self):
        self.assertEqual("INVALID", M.RESPONSE_WITHOUT_TRACE)
        r = M.verify_text("Gravei a regra na main.", REPO, backend())
        self.assertEqual("FAIL", r.verdict)
        self.assertTrue(
            any(
                c.name == "write_claim_has_trace"
                and "RESPONSE_WITHOUT_TRACE=INVALID" in c.detail
                for c in r.checks
            )
        )


    @staticmethod
    def replay_fixture():
        base, created, updated, deleted = ("b" * 40, "c" * 40, "d" * 40, "e" * 40)
        target = "docs/receipts/temporary-rastro-proof.txt"
        payload = {
            "schema": M.REPLAY_SCHEMA, "repo": REPO, "path": target,
            "main_sha": base, "create_sha": created,
            "update_sha": updated, "delete_sha": deleted,
            "created_content": "created\n", "updated_content": "updated\n",
        }

        class ReplayBackend(M.FakeBackend):
            def __init__(self):
                super().__init__(commits={
                    base: {}, created: {target: "created\n"},
                    updated: {target: "updated\n"}, deleted: {}
                }, main=base)
                self.parents = {created: base, updated: created, deleted: updated}

            def commit(self, sha):
                obj = super().commit(sha)
                if obj:
                    full = obj["sha"]
                    obj["parents"] = ([{"sha": self.parents[full]}]
                                      if full in self.parents else [])
                    obj["commit"] = {"tree": {"sha": "same-tree" if
                                               full in (base, deleted) else full}}
                return obj

        return payload, ReplayBackend()

    def test_historical_replay_pass_and_repeated_identical_output(self):
        fixture, backend = self.replay_fixture()
        first = M.verify_session_replay(fixture, REPO, backend)
        second = M.verify_session_replay(fixture, REPO, backend)
        self.assertEqual("PASS", first["verdict"])
        self.assertEqual(first, second)
        self.assertEqual("NOT_TESTED", first["current_write"])
        self.assertFalse(first["modified_repository"])

    def test_historical_replay_wrong_update_must_fail(self):
        fixture, backend = self.replay_fixture()
        fixture["updated_content"] = "fabricated"
        self.assertEqual("FAIL", M.verify_session_replay(fixture, REPO, backend)["verdict"])

    def test_historical_replay_file_not_deleted_must_fail(self):
        fixture, backend = self.replay_fixture()
        backend.commits[fixture["delete_sha"]][fixture["path"]] = "leftover"
        self.assertEqual("FAIL", M.verify_session_replay(fixture, REPO, backend)["verdict"])

    def test_historical_replay_wrong_parent_must_fail(self):
        fixture, backend = self.replay_fixture()
        backend.parents[fixture["update_sha"]] = fixture["main_sha"]
        self.assertEqual("FAIL", M.verify_session_replay(fixture, REPO, backend)["verdict"])

    def test_historical_replay_unavailable_is_unknown(self):
        fixture, backend = self.replay_fixture()
        backend.unavailable = True
        self.assertEqual("UNKNOWN", M.verify_session_replay(fixture, REPO, backend)["verdict"])

    def test_historical_replay_rejects_path_traversal_and_wrong_repo(self):
        fixture, backend = self.replay_fixture()
        fixture["path"] = "../secrets"
        self.assertEqual("FAIL", M.verify_session_replay(fixture, REPO, backend)["verdict"])
        fixture["path"] = "docs/receipts/temporary-rastro-proof.txt"
        fixture["repo"] = "other/repo"
        self.assertEqual("FAIL", M.verify_session_replay(fixture, REPO, backend)["verdict"])


    def test_historical_replay_digest_is_canonical_and_metadata_outside(self):
        fixture, backend = self.replay_fixture()
        first = M.verify_session_replay(fixture, REPO, backend)
        second = M.verify_session_replay(fixture, REPO, backend)
        digest = first["REPLAY_RESULT"]["sha256"]
        self.assertRegex(digest, r"^[0-9a-f]{64}$")
        self.assertEqual(digest, second["REPLAY_RESULT"]["sha256"])
        self.assertEqual(first["REPLAY_RESULT"]["verdict"], first["verdict"])
        self.assertIsNone(first["EXECUTION_METADATA"])
        self.assertEqual("HISTORICAL_GITHUB_REPLAY_ONLY", first["PROOF_SCOPE"])
        self.assertIn("CURRENT_DELETE_BY_CENTRALDARK_MCP", first["UNTESTED_FRONTIERS"])

    def test_historical_replay_digest_tracks_evidence_not_environment(self):
        fixture, backend = self.replay_fixture()
        first = M.verify_session_replay(fixture, REPO, backend)
        backend.commits[fixture["delete_sha"]][fixture["path"]] = "residual"
        second = M.verify_session_replay(fixture, REPO, backend)
        self.assertEqual("FAIL", second["verdict"])
        self.assertNotEqual(first["REPLAY_RESULT"]["sha256"], second["REPLAY_RESULT"]["sha256"])

    def test_note_metadata_has_timestamp_but_is_not_replay(self):
        a = M.verify_note_metadata(self.valid_note(), "notes/test.md")
        b = M.verify_note_metadata(self.valid_note(), "notes/test.md")
        self.assertEqual("PASS", a["verdict"])
        self.assertEqual("PASS", b["verdict"])
        self.assertIn("checked_at", a)
        self.assertNotIn("REPLAY_RESULT", a)




class JourneyFiscalTests(unittest.TestCase):
    def fixture(self):
        marker = "<!-- CENTRALDARK_DAILY_JOURNEY:J1 -->"
        mission = "<!-- CENTRALDARK_HUD_MISSION_ID:M1 -->"
        note = marker+"\nM1\nhttps://github.com/"+REPO+"/pull/10#issuecomment-101\nhttps://github.com/"+REPO+"/pull/20#issuecomment-202\n"
        p={"schema":M.JOURNEY_SCHEMA,"journey_id":"J1","mission_id":"M1","observed_at":"2026-12-06T20:00:00Z",
           "check_in":"measured","journey":"WIP","checklist":[{"item":"runtime","state":"PENDING","evidence":"not tested","next_cursor":"RENDER"}],
           "checkpoint":{"state":"WIP_PUBLISHED","reference":"PR 10","commit_sha":FULL},"check_out":"unfinished",
           "next_cursor":"RENDER","learning":"NO_NEW_LEARNING","recipe":"NO_NEW_RECIPE","main_sha":FULL,
           "checklist_sha256":hashlib.sha256(note.encode()).hexdigest(),"mission_pr":10,"mission_comment_id":101,"hud_pr":20,"hud_comment_id":202}
        class B(M.FakeBackend):
            def resolve_active_funnel_issue(self):
                self._guard()
                return 20
        b=B(commits={FULL:{M.DAILY_CHECKLIST_PATH:note}},main=FULL,comments={
            101:{"issue_url":f"https://api.github.com/repos/{REPO}/issues/10","body":marker+"\n"+mission+"\nRENDER"},
            202:{"issue_url":f"https://api.github.com/repos/{REPO}/issues/20","body":marker+"\n"+mission+"\nRENDER"}})
        return p,b,note.encode()

    def test_wip_preserved_without_mission_pass(self):
        p,b,n=self.fixture()
        r=M.verify_journey_receipt(p,REPO,b,n)
        self.assertEqual("PASS",r["verdict"])
        self.assertEqual("NOT_EVALUATED",r["mission_fixed_point"])
        self.assertFalse(r["modified_repository"])

    def test_missing_checkout(self):
        p,b,n=self.fixture()
        del p["check_out"]
        self.assertEqual("FAIL",M.verify_journey_receipt(p,REPO,b,n)["verdict"])

    def test_wrong_mission_or_pr(self):
        p,b,n=self.fixture()
        b.comments[202]["body"]=b.comments[202]["body"].replace("MISSION_ID:M1","MISSION_ID:M2")
        self.assertEqual("FAIL",M.verify_journey_receipt(p,REPO,b,n)["verdict"])
        p,b,n=self.fixture()
        b.comments[101]["issue_url"]=f"https://api.github.com/repos/{REPO}/issues/999"
        self.assertEqual("FAIL",M.verify_journey_receipt(p,REPO,b,n)["verdict"])

    def test_stale_main(self):
        p,b,n=self.fixture()
        b.main="b"*40
        self.assertEqual("FAIL",M.verify_journey_receipt(p,REPO,b,n)["verdict"])

    def test_missing_or_different_vault(self):
        p,b,n=self.fixture()
        self.assertEqual("FAIL",M.verify_journey_receipt(p,REPO,b,n+b"dirty")["verdict"])
        self.assertEqual("UNKNOWN",M.verify_journey_receipt(p,REPO,b)["verdict"])

    def test_local_only_wip(self):
        p,b,n=self.fixture()
        p["checkpoint"]={"state":"LOCAL_PENDING","reference":"local"}
        self.assertEqual("UNKNOWN",M.verify_journey_receipt(p,REPO,b,n)["verdict"])

    def test_missing_commit(self):
        p,b,n=self.fixture()
        p["checkpoint"]["commit_sha"]="b"*40
        self.assertEqual("FAIL",M.verify_journey_receipt(p,REPO,b,n)["verdict"])


class McccFiscalTests(unittest.TestCase):
    # Ordem independente do executor: evita que alterar a tupla e o teste juntos
    # transforme 28 campos em 29/29.
    fields = """MISSION_ID CHECKPOINT_ID DELTA_ID FINDING_ID DATA_ISO AGENTE OWNER REPO BRANCH MAIN_SHA HEAD_SHA BLOB_SHA ARQUIVO LINHA DESCOBERTA HIPOTESE CAUSA BASELINE_T0 MENOR_DELTA TESTE RESULTADO_T1 CONTRAPROVA EVIDENCIA_SHA256 RECIBO STATUS DEPENDENCIAS ULTIMO_PASS NEXT_CURSOR FIXED_POINT""".split()

    def fixture(self):
        content = "prova UTF-8: ação\n"
        raw = content.encode()
        record = dict.fromkeys(self.fields, "valor de fixture")
        record.update(MISSION_ID="M1", CHECKPOINT_ID="C1", DELTA_ID="D1", FINDING_ID="F1",
                      DATA_ISO="2026-12-17T22:24:23Z", REPO=REPO, BRANCH="main",
                      HEAD_SHA=FULL, MAIN_SHA=FULL, ARQUIVO=PATH,
                      BLOB_SHA=hashlib.sha1(b"blob " + str(len(raw)).encode() + b"\0" + raw, usedforsecurity=False).hexdigest(),
                      EVIDENCIA_SHA256=hashlib.sha256(raw).hexdigest(),
                      RECIBO=f"https://github.com/{REPO}/blob/{FULL}/{PATH}#L1",
                      STATUS="PENDENTE", FIXED_POINT="PENDENTE")
        return record, backend(content)

    def render(self, record):
        import json
        fence = chr(96)*3
        return fence+"yaml\n" + "\n".join(k+": "+json.dumps(v, ensure_ascii=False) for k,v in record.items())+"\n"+fence+"\n"

    def test_mccc_exact_order_and_verified_source(self):
        p,b=self.fixture()
        self.assertEqual(29, len(self.fields))
        self.assertEqual(tuple(self.fields), M.MCCC_FIELDS)
        r=M.verify_checkpoint_records(self.render(p),REPO,b,[("M1","C1","D1","F1")])
        self.assertEqual(("PASS","PASS","PASS"),(r["verdict"],r["structure_verdict"],r["evidence_verdict"]))
        self.assertEqual("NOT_EVALUATED",r["mission_fixed_point"])
        self.assertFalse(r["modified_checkpoint"])
        self.assertEqual(29,r["records"][0]["fields"])

    def test_mccc_all_29_single_omissions_fail(self):
        p,b=self.fixture()
        for k in self.fields:
            with self.subTest(k=k):
                q=p.copy();del q[k]
                r=M.verify_checkpoint_records(self.render(q),REPO,b)
                self.assertEqual("FAIL",r["structure_verdict"])
                self.assertTrue(any(k in c["detail"] for c in r["checks"]))

    def test_mccc_order_duplicate_empty_extra_and_unclosed_fail(self):
        p,b=self.fixture()
        s=self.render(p)
        reversed_keys=dict(reversed(list(p.items())))
        variants=[self.render(reversed_keys), s.replace('FINDING_ID: "F1"','FINDING_ID: "F1"\nFINDING_ID: "F1"'),
                  s.replace('CAUSA: "valor de fixture"','CAUSA: ""'),
                  s.replace('CAUSA: "valor de fixture"','CAUSA: null'),
                  s.replace('CAUSA: "valor de fixture"','CAUSA: # sem dado'),
                  s.replace('CAUSA: "valor de fixture"','CAUSA: "valor"\nEXTRA: "valor"'),
                  s.rsplit(chr(96)*3,1)[0], s+s]
        for variant in variants:
            with self.subTest(variant=variant[:60]):
                self.assertEqual("FAIL",M.verify_checkpoint_records(variant,REPO,b)["structure_verdict"])

    def test_mccc_expected_record_cannot_be_replaced_by_history(self):
        p,b=self.fixture()
        self.assertEqual("FAIL",M.verify_checkpoint_records(self.render(p),REPO,b,[("M1","C1","D2","F2")])["verdict"])
        self.assertEqual("FAIL",M.verify_checkpoint_records("# sem registro",REPO,b)["verdict"])

    def test_mccc_invalid_hash_date_repo_and_receipt_fail(self):
        p,b=self.fixture()
        for k,value in [("MAIN_SHA","abc"),("HEAD_SHA","PENDENTE"),("BLOB_SHA","inventado"),
                        ("EVIDENCIA_SHA256","123"),("DATA_ISO","2026-12-17T22:24:23"),
                        ("REPO","Other/repo"),("RECIBO","https://github.com/Other/repo/commit/"+FULL)]:
            with self.subTest(k=k):
                q=p.copy();q[k]=value
                self.assertEqual("FAIL",M.verify_checkpoint_records(self.render(q),REPO,b)["structure_verdict"])

    def test_mccc_pending_reason_is_structural_pass_not_proof(self):
        p,b=self.fixture()
        p["EVIDENCIA_SHA256"]="UNKNOWN: artefato ainda não relido"
        r=M.verify_checkpoint_records(self.render(p),REPO,b)
        self.assertEqual(("UNKNOWN","PASS","UNKNOWN"),(r["verdict"],r["structure_verdict"],r["evidence_verdict"]))
        p["BLOB_SHA"]="PENDENTE_ATE_PUBLICACAO_DO_DELTA"
        self.assertEqual("UNKNOWN",M.verify_checkpoint_records(self.render(p),REPO,b)["verdict"])

    def test_mccc_bad_blob_commit_and_wrong_comment_fail(self):
        p,b=self.fixture()
        p["BLOB_SHA"]="b"*40
        self.assertEqual("FAIL",M.verify_checkpoint_records(self.render(p),REPO,b)["evidence_verdict"])
        p,b=self.fixture();p["MAIN_SHA"]="b"*40
        self.assertEqual("FAIL",M.verify_checkpoint_records(self.render(p),REPO,b)["evidence_verdict"])
        p,b=self.fixture();p["RECIBO"]=f"https://github.com/{REPO}/pull/3#issuecomment-42"
        b.comments[42]={"issue_url":f"https://api.github.com/repos/{REPO}/issues/99","body":FULL}
        self.assertEqual("FAIL",M.verify_checkpoint_records(self.render(p),REPO,b)["evidence_verdict"])

    def test_mccc_hash_unbound_and_network_not_green(self):
        p,b=self.fixture()
        p["EVIDENCIA_SHA256"]="b"*64
        self.assertEqual("UNKNOWN",M.verify_checkpoint_records(self.render(p),REPO,b)["verdict"])
        p,b=self.fixture();b.unavailable=True
        self.assertEqual("UNKNOWN",M.verify_checkpoint_records(self.render(p),REPO,b)["verdict"])

    def test_mccc_normal_fiscal_detects_incomplete_record(self):
        p,b=self.fixture();del p["TESTE"]
        r=M.verify_text(self.render(p),REPO,b)
        self.assertEqual("FAIL",r.verdict)
        self.assertTrue(any(c.name.endswith("_structure") for c in r.checks))

    def test_mccc_unknown_test_or_counterproof_never_promoted(self):
        p,b=self.fixture()
        for key in ("TESTE","RESULTADO_T1","CONTRAPROVA","ULTIMO_PASS","CAUSA","BASELINE_T0"):
            with self.subTest(key=key):
                q=p.copy();q[key]="UNKNOWN"
                self.assertEqual("FAIL",M.verify_checkpoint_records(self.render(q),REPO,b)["structure_verdict"])
                q[key]="UNKNOWN: prova não medida"
                r=M.verify_checkpoint_records(self.render(q),REPO,b)
                self.assertEqual(("PASS","UNKNOWN"),(r["structure_verdict"],r["verdict"]))
        p["LINHA"]="NAO_APLICAVEL: novo pacote"
        self.assertEqual("PASS",M.verify_checkpoint_records(self.render(p),REPO,b)["verdict"])

    def test_mccc_quoted_commands_and_list_text_are_scalars(self):
        p,b=self.fixture()
        p["TESTE"]="!MCCC: teste autorizado"
        p["MENOR_DELTA"]="[texto de descrição, não lista YAML]"
        self.assertEqual("PASS",M.verify_checkpoint_records(self.render(p),REPO,b)["verdict"])
        raw=self.render(p).replace('MENOR_DELTA: "[texto de descrição, não lista YAML]"','MENOR_DELTA: [a, b]')
        self.assertEqual("FAIL",M.verify_checkpoint_records(raw,REPO,b)["structure_verdict"])

    def commit_fixture(self):
        p,b=self.fixture()
        block=self.render(p)
        message="fix: prova\n\n#OBSERVACOES#\n"+block
        path="checkpoint/README.md"
        sha="c"*40
        b.commits[sha]={path:"# Checkpoint\n"+block}
        original=b.commit
        b.commit=lambda value: {"sha":sha,"commit":{"message":message}} if value==sha and not b.unavailable else original(value)
        return p,b,block,message,path,sha

    def test_commit_mccc_same_record_and_exact_sha(self):
        _p,b,_block,_msg,path,sha=self.commit_fixture()
        r=M.verify_published_commit(sha,path,REPO,b,[("M1","C1","D1","F1")])
        self.assertEqual(("PASS","PASS","PASS"),(r["verdict"],r["structure_verdict"],r["commit_checkpoint_verdict"]))
        self.assertEqual("NOT_EVALUATED",r["mission_fixed_point"])
        self.assertEqual(sha,r["commit_sha"])

    def test_commit_mccc_all_29_omissions_and_wrong_marker_fail(self):
        p,b,block,msg,_path,_sha=self.commit_fixture()
        for key in self.fields:
            with self.subTest(key=key):
                q=p.copy();del q[key]
                r=M.verify_commit_message("fix\n\n#OBSERVACOES#\n"+self.render(q),block,REPO,b)
                self.assertEqual("FAIL",r["verdict"])
        for invalid_msg in ("fix", "fix\n"+block, msg+ "\n#OBSERVACOES#\n", block+"\n#OBSERVACOES#"):
            self.assertEqual("FAIL",M.verify_commit_message(invalid_msg,block,REPO,b)["verdict"])

    def test_commit_mccc_mismatch_missing_duplicate_and_wrong_identity_fail(self):
        p,b,block,msg,path,sha=self.commit_fixture()
        q=p.copy();q["TESTE"]="outro teste"
        for checkpoint in ("# vazio", self.render(q), block+block, block+self.render(q)):
            self.assertEqual("FAIL",M.verify_commit_message(msg,checkpoint,REPO,b)["commit_checkpoint_verdict"])
        self.assertEqual("FAIL",M.verify_commit_message(msg,block,REPO,b,[("M1","C1","D2","F2")])["verdict"])
        self.assertEqual("FAIL",M.verify_published_commit(sha,"outro.md",REPO,b)["verdict"])
        self.assertEqual("FAIL",M.verify_published_commit("c"*12,path,REPO,b)["verdict"])
        self.assertEqual("FAIL",M.verify_published_commit(sha,"../checkpoint.md",REPO,b)["verdict"])

    def test_commit_mccc_unknown_does_not_become_pass(self):
        p,b,block,_msg,path,sha=self.commit_fixture()
        p["EVIDENCIA_SHA256"]="UNKNOWN: ainda não medido"
        block=self.render(p)
        r=M.verify_commit_message("#OBSERVACOES#\n"+block,block,REPO,b)
        self.assertEqual(("UNKNOWN","PASS"),(r["verdict"],r["commit_checkpoint_verdict"]))
        b.unavailable=True
        self.assertEqual("UNKNOWN",M.verify_published_commit(sha,path,REPO,b)["verdict"])

    def test_commit_mccc_old_incomplete_message_detected(self):
        _p,b,_block,_msg,path,sha=self.commit_fixture()
        b.commit=lambda value: {"sha":sha,"commit":{"message":"fix: legado"}} if value==sha else {"sha":value}
        r=M.verify_published_commit(sha,path,REPO,b)
        self.assertEqual("FAIL",r["verdict"])

    def test_commit_mccc_cli_remote_and_candidate(self):
        import tempfile
        import contextlib
        import io
        from unittest.mock import patch
        _p,b,block,msg,path,sha=self.commit_fixture()
        with tempfile.TemporaryDirectory() as tmp:
            m=pathlib.Path(tmp)/"message.txt";m.write_text(msg,encoding="utf-8")
            c=m.with_name("checkpoint.md");c.write_text(block,encoding="utf-8")
            with patch.object(M,"GitHubBackend",return_value=b),contextlib.redirect_stdout(io.StringIO()):
                self.assertEqual(0,M.main(["--repo",REPO,"--commit-sha",sha,"--checkpoint-path",path]))
                self.assertEqual(0,M.main(["--repo",REPO,"--checkpoint-file",str(c),"--commit-message-file",str(m)]))
                m.write_text("fix: sem recibo",encoding="utf-8")
                self.assertEqual(1,M.main(["--repo",REPO,"--checkpoint-file",str(c),"--commit-message-file",str(m)]))

    def test_mccc_cli_exit_codes(self):
        import tempfile
        import contextlib
        import io
        from unittest.mock import patch
        p,b=self.fixture()
        with tempfile.TemporaryDirectory() as tmp:
            f=pathlib.Path(tmp)/"checkpoint.md"
            with patch.object(M,"GitHubBackend",return_value=b),contextlib.redirect_stdout(io.StringIO()):
                f.write_text(self.render(p),encoding="utf-8")
                self.assertEqual(0,M.main(["--checkpoint-file",str(f),"--expect-record","M1","C1","D1","F1","--repo",REPO]))
                self.assertEqual(1,M.main(["--checkpoint-file",str(f),"--expect-record","M1","C1","D2","F2","--repo",REPO]))
                p["EVIDENCIA_SHA256"]="UNKNOWN: sem hash"
                f.write_text(self.render(p),encoding="utf-8")
                self.assertEqual(2,M.main(["--checkpoint-file",str(f),"--repo",REPO]))
                self.assertEqual(2,M.main(["--checkpoint-file",str(f.with_name("ausente.md")),"--repo",REPO]))


if __name__ == "__main__":
    unittest.main()
