import copy
import unittest
from typing import Any
from intent_guard import check_cooperation

def anchor() -> dict[str, Any]:
    return {"mission_id":"m1","revision":"r1","source_ref":"decision-1","goal":"melhorar velocidade","scope":"produto","constraints":["preservar funções","sem excluir"],"acceptance":["efeito comprovado"],"authorized_actions":["read","measure"]}

class CooperativeIntentTests(unittest.TestCase):
    def setUp(self):
        a=anchor(); self.d: dict[str, Any] = {"intent":a,"carried_intent":copy.deepcopy(a),"source_verified":True,"roles":{"JARVIS":"representante","SOL":"gerente","HERMES":"executor","GREG":"fiscal"},"sender":"SOL","sender_role":"gerente","recipient":"HERMES","identity_verified":True,"kind":"direction","attribution":"representation","voice":"first_person","message":"Quero medir sem excluir.","semantic_review":True,"requested_actions":["measure"],"recipient_scope_verified":True,"sender_scope_verified":True,"delivery":"draft","draft_only":True,"send_authorized":False,"recipient_verified":False,"claims_human_decision":False}
    def test_valid(self): self.assertFalse(check_cooperation(self.d))
    def test_role_swap(self): self.d["sender_role"]="representante"; self.assertTrue(check_cooperation(self.d))
    def test_role_unverified(self): self.d["identity_verified"]=False; self.assertTrue(check_cooperation(self.d))
    def test_goal_drift(self): self.d["carried_intent"]["goal"]="outro"; self.assertTrue(check_cooperation(self.d))
    def test_constraints_drift(self): self.d["carried_intent"]["constraints"].pop(); self.assertTrue(check_cooperation(self.d))
    def test_permission_drift(self): self.d["requested_actions"].append("delete"); self.assertTrue(check_cooperation(self.d))
    def test_proposal_not_order(self): self.d.update(kind="proposal",attribution="agent"); self.assertTrue(check_cooperation(self.d))
    def test_proposal_own_voice(self): self.d.update(kind="proposal",attribution="agent",requested_actions=[],message="Proponho medir."); self.assertFalse(check_cooperation(self.d))
    def test_independent_dissent(self): self.d.update(sender="GREG",sender_role="fiscal",recipient="SOL",kind="report",attribution="agent",requested_actions=[],message="Discordo com base na contraprova."); self.assertFalse(check_cooperation(self.d))
    def test_human_impersonation(self): self.d["claims_human_decision"]=True; self.assertTrue(check_cooperation(self.d))
    def test_semantic_review(self): self.d["semantic_review"]=False; self.assertTrue(check_cooperation(self.d))
    def test_draft_never_sent(self): self.d.update(delivery="send",send_authorized=True,recipient_verified=True); self.assertTrue(check_cooperation(self.d))
    def test_send_verified(self): self.d.update(delivery="send",draft_only=False,send_authorized=True,recipient_verified=True); self.assertFalse(check_cooperation(self.d))
    def test_no_new_permissions(self): self.d.update(delivery="send",draft_only=False,send_authorized=False,recipient_verified=True); self.assertTrue(check_cooperation(self.d))
    def test_no_mutation(self): before=copy.deepcopy(self.d);check_cooperation(self.d); self.assertEqual(self.d,before)
    def test_dispatch_authority_unknown(self): self.d["sender_scope_verified"]=False; self.assertTrue(check_cooperation(self.d))
