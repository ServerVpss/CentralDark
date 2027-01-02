import copy
import unittest
from typing import Any
from memory_cycle import continuity

def anchor() -> dict[str, Any]:
    return {"mission_id":"m1","revision":"r1","source_ref":"decision-1","goal":"melhorar velocidade","scope":"produto","constraints":["preservar funções","sem excluir"],"acceptance":["efeito comprovado"],"authorized_actions":["read","measure"]}

class ContinuityTests(unittest.TestCase):
    def setUp(self):
        a=anchor(); ctx={"environment":"casa","scope":"produto","revision":"sha1","dependencies":"dep1"}
        self.d: dict[str, Any] = {"intent":a,"recovered_intent":copy.deepcopy(a),"source_verified":True,"checkpoint":{"intent":copy.deepcopy(a),"source_ref":"cp1","next_cursor":"measure"},"current_context":ctx,"current_context_verified":True,"proofs":[{"id":"p1","ref":"receipt1","verified":True,"intent_revision":"r1","context":copy.deepcopy(ctx)}]}
    def test_reuse(self):
        x=continuity(self.d); self.assertEqual((x["status"],x["reuse"],x["recheck"],x["authority_granted"]),("READY",["p1"],[],False))
    def test_goal_drift(self):
        self.d["recovered_intent"]["goal"]="novo objetivo"; self.assertEqual(continuity(self.d)["status"],"PENDING")
    def test_authority_drift(self):
        self.d["recovered_intent"]["authorized_actions"].append("delete"); self.assertEqual(continuity(self.d)["status"],"PENDING")
    def test_revision_drift(self):
        self.d["checkpoint"]["intent"]["revision"]="r0"; self.assertEqual(continuity(self.d)["status"],"PENDING")
    def test_revocation(self):
        self.d["recovered_intent"]["authorized_actions"]=[]; self.assertEqual(continuity(self.d)["status"],"PENDING")
    def test_source_unknown(self):
        self.d["source_verified"]=False; self.assertEqual(continuity(self.d)["status"],"PENDING")
    def test_scope_wrong(self):
        self.d["current_context"]["scope"]="other"; self.assertEqual(continuity(self.d)["status"],"PENDING")
    def test_only_affected_proof_rechecked(self):
        old=copy.deepcopy(self.d["proofs"][0]); old["id"]="p0"; old["context"]["dependencies"]="dep0"; self.d["proofs"].append(old)
        x=continuity(self.d); self.assertEqual((x["reuse"],x["recheck"]),(["p1"],["p0"]))
    def test_unverified_proof(self):
        self.d["proofs"][0]["verified"]=False; self.assertEqual(continuity(self.d)["recheck"],["p1"])
    def test_duplicate(self):
        self.d["proofs"].append(copy.deepcopy(self.d["proofs"][0])); self.assertEqual(continuity(self.d)["status"],"FAIL")
    def test_no_mutation(self):
        before=copy.deepcopy(self.d); continuity(self.d); self.assertEqual(self.d,before)
    def test_invalid_anchor(self):
        self.d["intent"]["acceptance"]=[]; self.assertEqual(continuity(self.d)["status"],"FAIL")
    def test_current_context_unverified(self):
        self.d["current_context_verified"]=False; self.assertEqual(continuity(self.d)["status"],"PENDING")
    def test_per_proof_unchanged_dependencies(self):
        self.d["current_context"]["revision"]="sha2"; self.d["current_proof_contexts"]={"p1":copy.deepcopy(self.d["proofs"][0]["context"])}
        self.assertEqual(continuity(self.d)["reuse"],["p1"])
    def test_mismatched_scope_per_proof(self):
        x=copy.deepcopy(self.d["proofs"][0]["context"]); x["scope"]="other"; self.d["current_proof_contexts"]={"p1":x}
        self.assertEqual(continuity(self.d)["recheck"],["p1"])
