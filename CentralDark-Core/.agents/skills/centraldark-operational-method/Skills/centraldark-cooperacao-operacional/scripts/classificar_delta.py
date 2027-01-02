#!/usr/bin/env python3
"""Classificar um delta sanitizado; nenhuma operação externa."""
import argparse
import json
import re
import sys
import unittest
from typing import Any


def cooperative_gate(d):
    """Optional for legacy records; mandatory when running shared-intent missions."""
    x = d.get("cooperation")
    if not isinstance(x, dict):
        return "RECUPERAR_CONTEXTO", "Contrato cooperativo ausente ou inválido."
    if x.get("intent_check") != "PASS" or x.get("continuity") != "READY" or x.get("sources_verified") is not True or not all(isinstance(x.get(k), str) and x[k].strip() for k in ("intent_revision", "checkpoint_ref", "guard_ref")):
        return "RECONCILIAR_INTENCAO", "Conferir âncora, identidade, autorização e checkpoint antes de encaminhar."
    a, b = x.get("guard_intent_fingerprint"), x.get("continuity_intent_fingerprint")
    if not isinstance(a, str) or not re.fullmatch(r"[0-9a-f]{64}", a) or a != b:
        return "RECONCILIAR_INTENCAO", "Recibos da intenção não correspondem à mesma âncora."
    if d.get("needs_human") is True:
        reason = x.get("human_reason")
        if reason == "authorized_operational" and x.get("operational_authority_verified") is True:
            return "RESOLVER_NA_EQUIPE", "Escolha operacional já autorizada deve ser tratada pelo responsável."
        if reason not in ("new_authority", "mandatory_approval", "irreversible_risk", "unresolvable_intent"):
            return "CONFIRMAR_NECESSIDADE_HUMANA", "Determinar se há limite real de autoridade; não presumir permissão."
    return None


def crystallize(d):
    def out(status, why):
        return {"status": status, "motivo": why, "boundary": "OFFLINE_STRUCTURAL_ONLY"}
    if not isinstance(d, dict):
        return out("FAIL", "Entrada inválida.")
    if d.get("authorized") is not True or d.get("owner_inventory_verified") is not True:
        return out("PENDING", "Conferir autorização e owner existente.")
    cases = d.get("cases")
    if not isinstance(cases, list) or len(cases) < 2:
        return out("PENDING", "Demonstrar repetição em pelo menos dois casos reais.")
    def known(v): return isinstance(v, str) and bool(v.strip()) and v.lower() not in ("unknown", "pending", "fixture", "example")
    if not known(d.get("principle")):
        return out("PENDING", "Definir o princípio comum comprovado.")
    if not all(isinstance(c, dict) and all(known(c.get(k)) for k in ("id", "context", "effect_ref", "counterproof_ref")) and c.get("real_verified") is True and c.get("principle") == d["principle"] for c in cases):
        return out("PENDING", "Exigir efeito e contraprova reais em cada caso.")
    if len({c["id"] for c in cases}) != len(cases) or len({c["context"] for c in cases}) < 2 or len({c["effect_ref"] for c in cases}) != len(cases):
        return out("PENDING", "Casos repetidos ou sem transferência independente.")
    owner = d.get("owner")
    if known(owner) and d.get("existing_recipe_sufficient") is True:
        return out("REUSE_EXISTING", "Reutilizar a ferramenta existente, sem duplicar.")
    if known(owner):
        return out("EXTEND_EXISTING", "Cristalizar no owner existente com teste de regressão e pacote integral.")
    if d.get("owner_absence_verified") is True and d.get("new_skill_authorized") is True:
        return out("CREATE_CANDIDATE", "Lacuna real autorizada; criar somente o candidato necessário.")
    return out("PENDING", "Localizar owner ou obter decisão sobre lacuna real.")


def compare_missions(d):
    def out(status, why, **kw):
        return {"status": status, "motivo": why, "boundary": "OBSERVATIONAL_COMPARISON_NOT_CAUSAL_PROOF", **kw}
    if not isinstance(d, dict) or not isinstance(d.get("pairs"), list) or not d["pairs"]:
        return out("PENDING", "Sem pares de missões comparáveis.")
    metrics = ("duration_seconds", "human_interventions", "rework", "intent_deviations")
    totals = {k: {"baseline": 0, "method": 0} for k in (*metrics, "verified_outcomes")}
    seen, refs = set(), set()
    for p in d["pairs"]:
        if not isinstance(p, dict) or p.get("comparability_verified") is not True:
            return out("PENDING", "Comparabilidade não demonstrada.")
        a, b = p.get("baseline"), p.get("method")
        for r in (a, b):
            if not isinstance(r, dict) or r.get("real_verified") is not True or not all(isinstance(r.get(k), str) and r[k].strip() for k in ("run_id", "evidence_ref", "comparison_key")) or type(r.get("verified_outcome")) is not bool or any(type(r.get(k)) is not int or r[k] < 0 for k in metrics):
                return out("PENDING", "Faltam medições reais, desfecho ou referência de evidência.")
            if r["run_id"] in seen or r["evidence_ref"] in refs:
                return out("FAIL", "Execução ou referência de evidência duplicada.")
            seen.add(r["run_id"]); refs.add(r["evidence_ref"])
        if a["comparison_key"] != b["comparison_key"] or a["evidence_ref"] == b["evidence_ref"]:
            return out("PENDING", "Objetivo, condições ou evidências incompatíveis.")
        for label, r in (("baseline", a), ("method", b)):
            for k in metrics: totals[k][label] += r[k]
            totals["verified_outcomes"][label] += int(r["verified_outcome"])
    for v in totals.values(): v["delta"] = v["method"] - v["baseline"]
    return out("PASS", "Comparação descritiva; não prova causalidade ou ganho universal.", pairs=len(d["pairs"]), metrics=totals)

def classify(d):
    def yes(k):
        return d.get(k) is True
    def result(action, why):
        return {"acao": action, "motivo": why, "mission_id": d.get("mission_id"), "scope": d.get("scope"), "delta_key": d.get("delta_key"), "writer": d.get("writer")}
    if not all(isinstance(d.get(k), str) and d[k].strip() for k in ("mission_id", "scope")):
        return result("RECUPERAR_CONTEXTO", "Missão ou escopo não identificado.")
    if not yes("intent_authorized") or not yes("scope_matches") or d.get("paused") is not False:
        return result("PRESERVAR_LIMITE", "Autorização, escopo ou pausa não permite prosseguir.")
    if yes("delivery_uncertain"):
        return result("VERIFICAR_ENTREGA", "Envio incerto: conferir antes de repetir.")
    if "cooperation" in d:
        gate = cooperative_gate(d)
        if gate:
            return result(*gate)
    if yes("needs_human"):
        action = d.get("human_action")
        if isinstance(action, str) and action.strip():
            return result("SOLICITAR_ACAO_HUMANA", action)
        return result("LOCALIZAR_ACAO_HUMANA", "Determinar tela, botão e efeito exatos.")
    kinds = {e.get("kind") for e in d.get("evidence", []) if isinstance(e, dict) and e.get("verified") is True and isinstance(e.get("ref"), str) and e["ref"].strip() and isinstance(e.get("observation"), str) and e["observation"].strip()}
    criteria = d.get("criteria", [])
    if d.get("state") in ("implemented", "tested", "complete_candidate"):
        if any(isinstance(c, dict) and c.get("result") == "fail" for c in criteria):
            return result("INVESTIGAR_FALHA", "Há critério reprovado; trabalhar na causa nova.")
        passed = bool(criteria) and all(isinstance(c, dict) and c.get("id") and c.get("result") == "pass" for c in criteria)
        if passed and all(yes(k) for k in ("effect_verified", "counterproof_verified", "receipt_verified", "baseline_preserved")) and {"runtime", "receipt", "independent"}.issubset(kinds):
            return result("FIXED_POINT_ELEGIVEL", "Critérios e registros presentes; conferir checkpoint canônico antes de fechar.")
        return result("CONTRAPROVAR", "Implementação não substitui efeito, recibo, contraprova e baseline.")
    if not isinstance(d.get("writer"), str) or not d["writer"].strip() or d.get("writer_state") not in ("active", "idle"):
        return result("CONFIRMAR_ESCRITOR", "Não criar ou assumir outro escritor sem confirmação.")
    key = d.get("delta_key")
    if isinstance(key, str) and key.strip() and key in d.get("delivered_delta_keys", []):
        return result("AGUARDAR_OU_RETOMAR_MESMO_FIO", "Delta já recebido; não repetir. Recuperar cursor se parado.")
    if yes("cause_proven") and "runtime" in kinds and kinds.intersection({"log", "source"}) and isinstance(key, str) and key.strip():
        return result("ENCAMINHAR_DELTA", "Causa nova sustentada por estado real e log ou fonte. Um escritor.")
    if d.get("state") == "blocked":
        return result("INVESTIGAR_CAUSA", "Hipótese ainda não comprovada; medir erro sem duplicar.")
    if d.get("writer_state") == "active":
        return result("PRESERVAR_EXECUCAO", "Escritor ativo; acompanhar somente mudança material.")
    return result("RETOMAR_MESMO_FIO", "Usar último cursor provado; não abrir missão paralela.")

class TestClassifier(unittest.TestCase):
    def setUp(self):
        self.d: dict[str, Any] = {"mission_id":"m", "scope":"s", "intent_authorized":True, "scope_matches":True, "paused":False, "delta_key":"e", "writer_state":"active", "writer":"Hermes", "state":"blocked", "cause_proven":True, "evidence":[{"kind":"runtime","ref":"stat","observation":"UID","verified":True},{"kind":"log","ref":"journal","observation":"refused","verified":True}]}
    def check(self, expected, **patch):
        self.assertEqual(classify(dict(self.d, **patch))["acao"], expected)
    def test_novo_delta(self): self.check("ENCAMINHAR_DELTA")
    def test_nao_duplicar(self): self.check("AGUARDAR_OU_RETOMAR_MESMO_FIO", delivered_delta_keys=["e"])
    def test_envio_incerto(self): self.check("VERIFICAR_ENTREGA", delivery_uncertain=True)
    def test_simulacao(self): self.check("INVESTIGAR_CAUSA", evidence=[{"kind":"runtime","ref":"fixture","observation":"simulado","verified":False}])
    def test_sem_autorizacao(self): self.check("PRESERVAR_LIMITE", intent_authorized=False)
    def test_pausa(self): self.check("PRESERVAR_LIMITE", paused=True)
    def test_escritor_desconhecido(self): self.check("CONFIRMAR_ESCRITOR", writer_state="unknown")
    def test_humano(self): self.check("SOLICITAR_ACAO_HUMANA", needs_human=True, human_action="Abra a sessão original e permita uma vez.")
    def test_humano_sem_acao(self): self.check("LOCALIZAR_ACAO_HUMANA", needs_human=True)
    def test_implementado_nao_e_fim(self): self.check("CONTRAPROVAR", state="implemented")
    def test_criterio_falho(self): self.check("INVESTIGAR_FALHA", state="tested", criteria=[{"id":"x","result":"fail"}])
    def test_elegivel(self):
        proof = self.d["evidence"] + [{"kind":k,"ref":k,"observation":"prova","verified":True} for k in ("receipt","independent")]
        self.check("FIXED_POINT_ELEGIVEL", state="complete_candidate", criteria=[{"id":"real","result":"pass"}], effect_verified=True,counterproof_verified=True,receipt_verified=True,baseline_preserved=True,evidence=proof)
    def test_falso_verde(self):
        self.check("CONTRAPROVAR", state="complete_candidate", criteria=[{"id":"real","result":"pass"}], effect_verified=True,counterproof_verified=True,receipt_verified=True,baseline_preserved=True)
    def test_outra_missao(self): self.check("PRESERVAR_LIMITE", scope_matches=False)
    def test_ativo_sem_novidade(self): self.check("PRESERVAR_EXECUCAO", state="working", cause_proven=False)


class TestCooperativeMethod(unittest.TestCase):
    def setUp(self):
        self.d: dict[str, Any] = {"mission_id":"m","scope":"s","intent_authorized":True,"scope_matches":True,"paused":False,"writer":"HERMES","writer_state":"idle","state":"working","cooperation":{"intent_check":"PASS","continuity":"READY","sources_verified":True,"intent_revision":"r1","checkpoint_ref":"cp1","guard_ref":"g1","guard_intent_fingerprint":"a"*64,"continuity_intent_fingerprint":"a"*64}}
        self.cr: dict[str, Any] = {"authorized":True,"owner_inventory_verified":True,"owner":"existing","principle":"p","cases":[{"id":f"case{i}","context":f"ctx{i}","principle":"p","effect_ref":f"ref{i}","counterproof_ref":f"cp{i}","real_verified":True} for i in (1,2)]}
        self.compare: dict[str, Any] = {"pairs":[{"comparability_verified":True,"baseline":{"run_id":"a","evidence_ref":"r-a","comparison_key":"k","real_verified":True,"duration_seconds":100,"human_interventions":3,"rework":2,"intent_deviations":1,"verified_outcome":True},"method":{"run_id":"b","evidence_ref":"r-b","comparison_key":"k","real_verified":True,"duration_seconds":60,"human_interventions":1,"rework":0,"intent_deviations":0,"verified_outcome":True}}]}
    def test_continue(self): self.assertEqual(classify(self.d)["acao"],"RETOMAR_MESMO_FIO")
    def test_gate_drift(self): self.d["cooperation"]["intent_check"]="FAIL"; self.assertEqual(classify(self.d)["acao"],"RECONCILIAR_INTENCAO")
    def test_team_choice(self): self.d["needs_human"]=True; self.d["cooperation"].update(human_reason="authorized_operational",operational_authority_verified=True); self.assertEqual(classify(self.d)["acao"],"RESOLVER_NA_EQUIPE")
    def test_unknown_human_need(self): self.d["needs_human"]=True; self.assertEqual(classify(self.d)["acao"],"CONFIRMAR_NECESSIDADE_HUMANA")
    def test_operational_authority_unknown(self): self.d["needs_human"]=True; self.d["cooperation"]["human_reason"]="authorized_operational"; self.assertEqual(classify(self.d)["acao"],"CONFIRMAR_NECESSIDADE_HUMANA")
    def test_anchor_mismatch(self): self.d["cooperation"]["continuity_intent_fingerprint"]="b"*64; self.assertEqual(classify(self.d)["acao"],"RECONCILIAR_INTENCAO")
    def test_human_authority(self): self.d.update(needs_human=True,human_action="Aprovar no cartão"); self.d["cooperation"]["human_reason"]="mandatory_approval"; self.assertEqual(classify(self.d)["acao"],"SOLICITAR_ACAO_HUMANA")
    def test_pause_priority(self): self.d["paused"]=True; self.assertEqual(classify(self.d)["acao"],"PRESERVAR_LIMITE")
    def test_uncertain_priority(self): self.d["delivery_uncertain"]=True; self.assertEqual(classify(self.d)["acao"],"VERIFICAR_ENTREGA")
    def test_extend(self): self.assertEqual(crystallize(self.cr)["status"],"EXTEND_EXISTING")
    def test_reuse(self): self.cr["existing_recipe_sufficient"]=True; self.assertEqual(crystallize(self.cr)["status"],"REUSE_EXISTING")
    def test_only_one_case(self): self.cr["cases"].pop(); self.assertEqual(crystallize(self.cr)["status"],"PENDING")
    def test_unproven_case(self): self.cr["cases"][0]["real_verified"]=False; self.assertEqual(crystallize(self.cr)["status"],"PENDING")
    def test_same_context(self): self.cr["cases"][1]["context"]=self.cr["cases"][0]["context"]; self.assertEqual(crystallize(self.cr)["status"],"PENDING")
    def test_new_owner_without_authority(self): self.cr["owner"]=None; self.assertEqual(crystallize(self.cr)["status"],"PENDING")
    def test_comparison(self): x=compare_missions(self.compare); self.assertEqual(x["metrics"]["duration_seconds"]["delta"],-40)
    def test_not_comparable(self): self.compare["pairs"][0]["method"]["comparison_key"]="other"; self.assertEqual(compare_missions(self.compare)["status"],"PENDING")
    def test_missing_metrics(self): del self.compare["pairs"][0]["method"]["rework"]; self.assertEqual(compare_missions(self.compare)["status"],"PENDING")
    def test_duplicate_runs(self): self.compare["pairs"]*=2; self.assertEqual(compare_missions(self.compare)["status"],"FAIL")
    def test_outcome_failure_counted(self): self.compare["pairs"][0]["method"]["verified_outcome"]=False; self.assertEqual(compare_missions(self.compare)["metrics"]["verified_outcomes"]["delta"],-1)

if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    group = parser.add_mutually_exclusive_group()
    group.add_argument("--self-test", action="store_true")
    group.add_argument("--crystallize", action="store_true")
    group.add_argument("--compare-missions", action="store_true")
    args = parser.parse_args()
    if args.self_test:
        unittest.main(argv=[sys.argv[0]])
    else:
        try:
            data = json.load(sys.stdin)
            if not isinstance(data, dict):
                raise ValueError("JSON deve ser objeto")
            for field in ("evidence", "criteria", "delivered_delta_keys"):
                if field in data and not isinstance(data[field], list):
                    raise ValueError(f"{field} deve ser lista")
            output = crystallize(data) if args.crystallize else compare_missions(data) if args.compare_missions else classify(data)
            print(json.dumps(output, ensure_ascii=False))
            if output.get("status") in ("PENDING", "FAIL"):
                sys.exit(2 if output["status"] == "PENDING" else 1)
        except (ValueError, TypeError) as err:
            print(json.dumps({"acao":"ENTRADA_INVALIDA","motivo":str(err)}, ensure_ascii=False))
            sys.exit(2)
