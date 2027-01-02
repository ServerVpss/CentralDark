import copy
import unittest
from intent_guard import check


def baseline():
    return {"mode": "delegate", "goal": "Entregar resultado comprovado", "role": "Fiscalizar sem executar", "constraints": ["um escritor"], "acceptance": ["prova"], "unknowns": ["estado vivo"], "method": "recipient_context", "delivery": "draft", "authorization": {"send": False, "schedule": False}, "scheduled": False, "schedule_existing_verified": False, "outcome": "draft", "evidence": []}


def send_record():
    x = baseline()
    x.update(delivery="send", recipient_verified=True)
    x["authorization"]["send"] = True
    return x


class GuardTests(unittest.TestCase):
    def test_valid_draft(self): self.assertEqual(check(baseline()), [])
    def test_wrong_root(self): self.assertTrue(check([]))
    def test_mode(self): self.assertIn("invalid mode", check(dict(baseline(), mode=[])))
    def test_goal(self): self.assertIn("goal required", check(dict(baseline(), goal=" ")))
    def test_role(self): self.assertIn("individual responsibility required", check(dict(baseline(), role=None)))
    def test_acceptance(self): self.assertIn("invalid acceptance", check(dict(baseline(), acceptance=[])))
    def test_unknowns(self): self.assertIn("invalid unknowns", check(dict(baseline(), unknowns="unknown")))
    def test_method(self): self.assertTrue(check(dict(baseline(), method="specified")))
    def test_valid_method(self): self.assertFalse(check(dict(baseline(), method="specified", specified_method="usar X")))
    def test_auth_type(self): self.assertTrue(check(dict(baseline(), authorization={"send":"true", "schedule":False})))
    def test_send_not_authorized(self): self.assertIn("send not authorized", check(dict(baseline(), delivery="send", recipient_verified=True)))
    def test_recipient(self): self.assertIn("recipient not verified", check(dict(send_record(), recipient_verified=False)))
    def test_send_candidate(self): self.assertFalse(check(send_record()))
    def test_question(self): self.assertFalse(check(dict(baseline(), mode="question", role="", acceptance=[])))
    def test_question_order(self): self.assertIn("question cannot become operational action", check(dict(send_record(), mode="question")))
    def test_no_schedule(self): self.assertIn("schedule not authorized", check(dict(send_record(), scheduled=True)))
    def test_schedule_unverified(self):
        x=send_record(); x["authorization"]["schedule"]=True; x.update(scheduled=True, stop_condition="proof")
        self.assertIn("existing schedule not verified", check(x))
    def test_schedule_no_stop(self):
        x=send_record(); x["authorization"]["schedule"]=True; x.update(scheduled=True, schedule_existing_verified=True)
        self.assertIn("schedule stop condition required", check(x))
    def test_valid_schedule(self):
        x=send_record(); x["authorization"]["schedule"]=True; x.update(scheduled=True, schedule_existing_verified=True, stop_condition="proof")
        self.assertFalse(check(x))
    def test_draft_cannot_schedule(self):
        x=baseline(); x["authorization"]["schedule"]=True; x.update(scheduled=True, schedule_existing_verified=True, stop_condition="proof")
        self.assertIn("draft cannot change a schedule", check(x))
    def test_delivered_without_readback(self): self.assertTrue(check(dict(send_record(), outcome="delivered")))
    def test_report_is_not_proof(self): self.assertTrue(check(dict(send_record(), outcome="verified", evidence=[{"kind":"report", "ref":"fixture"}])))
    def test_valid_report(self): self.assertFalse(check(dict(baseline(), outcome="reported", evidence=[{"kind":"report", "ref":"fixture"}])))
    def test_verified_missing_counterproof(self): self.assertTrue(check(dict(send_record(), outcome="verified", evidence=[{"kind":"effect", "ref":"fixture"},{"kind":"readback", "ref":"fixture"}])))
    def test_verified_valid_structure(self): self.assertFalse(check(dict(send_record(), outcome="verified", evidence=[{"kind":k,"ref":"fixture"} for k in ("effect","counterproof","readback")])))
    def test_draft_false_green(self): self.assertIn("draft cannot claim verified execution", check(dict(baseline(), outcome="verified", evidence=[{"kind":"effect","ref":"fixture"},{"kind":"counterproof","ref":"fixture"}])))
    def test_empty_ref(self): self.assertIn("invalid evidence reference", check(dict(send_record(), evidence=[{"kind":"readback","ref":" "}])))
    def test_input_unchanged(self):
        x=baseline(); old=copy.deepcopy(x); check(x); self.assertEqual(x,old)

if __name__ == "__main__": unittest.main()
