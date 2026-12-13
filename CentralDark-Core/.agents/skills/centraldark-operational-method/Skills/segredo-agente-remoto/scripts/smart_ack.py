#!/usr/bin/env python3
"""Read-only SMART_ACK decision helper for the existing handoff/RASTRO.
Inputs are normalized, independently verified observations, NOT raw messages.
No transport, authorization, writer acquisition, persistence or task approval.
"""
import argparse
import hashlib
import json
import sys
import unittest
from pathlib import Path

KEYS = ("intent_id", "round_id", "delta_id", "parent_receipt")
WORK_GATES = ("authorized", "disjoint", "dependencies_clear", "writer_available")


def present(value):
    return isinstance(value, str) and bool(value.strip())


def scope_paths(paths):
    """Canonical repo-relative scopes; casefold conservatively for Windows."""
    if not isinstance(paths, list) or not paths:
        raise ValueError("missing scope paths")
    result = []
    for path in paths:
        if not present(path) or "\\" in path or ":" in path:
            raise ValueError("noncanonical scope path")
        parts = path.split("/")
        if any(not part or part in (".", "..") or part != part.rstrip(". ") for part in parts):
            raise ValueError("noncanonical scope segment")
        result.append(tuple(part.casefold() for part in parts))
    return result


def scope_check(work):
    """Advisory check of a fresh, verified PR/RASTRO scope snapshot, not a lock."""
    try:
        snapshot = work["scope_snapshot"]
        keys = ("pr_ref", "main_sha", "head_sha")
        if (not all(present(work.get(k)) and work[k] == snapshot.get(k) for k in keys)
                or snapshot.get("readback_verified") is not True
                or snapshot.get("complete") is not True
                or not present(work.get("writer")) or not present(work.get("lock_ref"))):
            raise ValueError("missing or stale scope snapshot")
        proposed = scope_paths(work["paths"])
        claims = snapshot["claims"]
        if not isinstance(claims, list):
            raise ValueError("invalid scope claims")
        conflicts = set()
        for claim in claims:
            if (not present(claim.get("writer")) or not present(claim.get("receipt_ref"))
                    or claim.get("readback_verified") is not True
                    or claim.get("status") not in ("ACTIVE", "UNKNOWN", "RELEASED")):
                raise ValueError("unverified scope claim")
            occupied = scope_paths(claim["paths"])
            if claim["status"] == "RELEASED":
                continue
            if claim["status"] == "ACTIVE" and claim["writer"] == work["writer"]:
                continue
            if any(a[:len(b)] == b or b[:len(a)] == a for a in proposed for b in occupied):
                conflicts.add(claim["receipt_ref"])
        return {"status": "CONFLICT" if conflicts else "CLEAR", "conflicting_receipts": sorted(conflicts)}
    except (KeyError, TypeError, ValueError, AttributeError):
        return {"status": "UNKNOWN", "conflicting_receipts": []}


def classify(data):
    expected = data["expected"]
    if not all(present(expected.get(k)) for k in KEYS + ("source", "target")):
        raise ValueError("incomplete expected handoff")
    if expected["source"] == expected["target"]:
        raise ValueError("source and target must differ")
    observations = data.get("observations", [])
    reviewed = data.get("reviewed_result_keys", [])
    work = data.get("independent_work", {})
    if not isinstance(observations, list) or not isinstance(reviewed, list) or not isinstance(work, dict):
        raise ValueError("invalid observation or work envelope")
    valid = {}
    rejected = 0
    conflict = False
    for obs in observations:
        if not isinstance(obs, dict):
            rejected += 1
            continue
        if (not all(obs.get(k) == expected[k] for k in KEYS)
                or obs.get("source") != expected["target"]
                or obs.get("target") != expected["source"]
                or obs.get("identity_verified") is not True
                or obs.get("readback_verified") is not True
                or obs.get("kind") not in ("ACK", "PONG")
                or not present(obs.get("receipt_ref"))):
            rejected += 1
            continue
        kind = obs["kind"]
        if kind == "PONG" and not all(present(obs.get(k)) for k in ("result_ref", "next_cursor")):
            rejected += 1
            continue
        signature = (kind, obs.get("result_ref") if kind == "PONG" else None,
                     obs.get("next_cursor") if kind == "PONG" else None)
        ref = obs["receipt_ref"]
        if ref in valid and valid[ref] != signature:
            conflict = True
        valid[ref] = signature
    acks = sorted(ref for ref, sig in valid.items() if sig[0] == "ACK")
    pongs = {sig[1:] for sig in valid.values() if sig[0] == "PONG"}
    conflict = conflict or len(pongs) > 1
    scope = scope_check(work)
    independent = scope["status"] == "CLEAR" and all(work.get(k) is True for k in WORK_GATES)
    result_key = None
    result_ref = None
    if conflict:
        status, action = "CONFLICT", "RECONCILE_RECEIPTS"
    elif pongs:
        result_ref, cursor = next(iter(pongs))
        identity = [expected[k] for k in KEYS + ("source", "target")] + [result_ref, cursor]
        result_key = hashlib.sha256(json.dumps(identity, ensure_ascii=True, separators=(",", ":")).encode()).hexdigest()
        status = "ACK_CONFIRMED" if acks else "RECEIVED_VIA_PONG"
        action = "RESULT_ALREADY_REVIEWED" if result_key in reviewed else "COUNTERPROVE_PONG"
    else:
        status = "ACK_CONFIRMED" if acks else "ACK_PENDING"
        action = "CONTINUE_INDEPENDENT" if independent else "WAIT_NEXT_AUTHORIZED_TURN"
    return {"ack_status": status, "explicit_ack_readback": bool(acks) and not conflict,
            "receipt_confirmed": status in ("ACK_CONFIRMED", "RECEIVED_VIA_PONG"),
            "next_action": action, "result_key": result_key, "result_ref": result_ref,
            "accepted_receipt_refs": sorted(valid), "rejected_count": rejected,
            "independent_work_eligible": independent, "scope_check": scope, "resend_allowed": False,
            "writer_transfer": "NOT_PROVEN", "technical_effect": "NOT_PROVEN",
            "visual_effect": "NOT_PROVEN"}


class Regression(unittest.TestCase):
    def setUp(self):
        self.expected = dict(intent_id="i", round_id="r", delta_id="d", parent_receipt="p", source="sol", target="dot")
        self.data = {"expected": self.expected, "observations": []}

    def event(self, kind="ACK", **changes):
        event = dict(self.expected, kind=kind, source="dot", target="sol", receipt_ref="ack-1",
                     identity_verified=True, readback_verified=True)
        if kind == "PONG":
            event.update(receipt_ref="pong-1", result_ref="candidate-sha", next_cursor="EVOLVE")
        event.update(changes)
        return event

    def test_pending_no_resend(self):
        r = classify(self.data)
        self.assertEqual(r["next_action"], "WAIT_NEXT_AUTHORIZED_TURN")
        self.assertFalse(r["receipt_confirmed"])
        self.assertFalse(r["resend_allowed"])

    def work(self):
        work = dict.fromkeys(WORK_GATES, True)
        work.update(pr_ref="pr", main_sha="main", head_sha="head", writer="sol/session", lock_ref="lease", paths=["tools/a.py"])
        work["scope_snapshot"] = dict(pr_ref="pr", main_sha="main", head_sha="head", readback_verified=True, complete=True, claims=[])
        return work

    def claim(self, **changes):
        claim = dict(writer="dot/session", paths=["tools/b.py"], receipt_ref="claim", readback_verified=True, status="ACTIVE")
        claim.update(changes)
        return claim

    def test_independent_work_needs_every_gate(self):
        self.data["independent_work"] = self.work()
        self.assertEqual(classify(self.data)["next_action"], "CONTINUE_INDEPENDENT")
        for gate in WORK_GATES:
            with self.subTest(gate=gate):
                self.data["independent_work"][gate] = False
                self.assertEqual(classify(self.data)["next_action"], "WAIT_NEXT_AUTHORIZED_TURN")
                self.data["independent_work"][gate] = True

    def test_scope_missing_or_stale_blocks_write(self):
        work = self.work()
        self.data["independent_work"] = work
        for key, value in (("head_sha", "old"), ("main_sha", "old"), ("pr_ref", "other"), ("complete", False), ("readback_verified", False)):
            with self.subTest(key=key):
                snapshot = work["scope_snapshot"]
                old = snapshot[key]
                snapshot[key] = value
                self.assertFalse(classify(self.data)["independent_work_eligible"])
                snapshot[key] = old
        for key in ("scope_snapshot", "lock_ref", "writer", "paths"):
            old = work.pop(key)
            self.assertEqual(classify(self.data)["scope_check"]["status"], "UNKNOWN")
            self.assertFalse(classify(self.data)["independent_work_eligible"])
            work[key] = old

    def test_scope_overlap_parent_child_and_case(self):
        work = self.work()
        self.data["independent_work"] = work
        for path in ("tools/a.py", "Tools/A.py", "tools", "tools/a.py/child"):
            with self.subTest(path=path):
                work["scope_snapshot"]["claims"] = [self.claim(paths=[path])]
                r = classify(self.data)
                self.assertFalse(r["independent_work_eligible"])
                self.assertEqual(r["scope_check"]["conflicting_receipts"], ["claim"])
        work["scope_snapshot"]["claims"] = [self.claim(paths=["tools/a.py.bak"]), self.claim(paths=["scripts/a.py"])]
        self.assertTrue(classify(self.data)["independent_work_eligible"])

    def test_scope_unknown_and_verified_release(self):
        work = self.work()
        self.data["independent_work"] = work
        claim = self.claim(paths=["tools/a.py"], status="UNKNOWN")
        work["scope_snapshot"]["claims"] = [claim]
        self.assertFalse(classify(self.data)["independent_work_eligible"])
        claim.update(status="RELEASED", readback_verified=False)
        self.assertEqual(classify(self.data)["scope_check"]["status"], "UNKNOWN")
        claim["readback_verified"] = True
        self.assertTrue(classify(self.data)["independent_work_eligible"])

    def test_scope_same_role_other_session_is_conflict(self):
        work = self.work()
        self.data["independent_work"] = work
        claim = self.claim(writer="sol/other-session", paths=["tools/a.py"])
        work["scope_snapshot"]["claims"] = [claim]
        self.assertFalse(classify(self.data)["independent_work_eligible"])
        claim["writer"] = work["writer"]
        self.assertTrue(classify(self.data)["independent_work_eligible"])
        claim["status"] = "UNKNOWN"
        self.assertFalse(classify(self.data)["independent_work_eligible"])

    def test_scope_rejects_noncanonical_and_malformed_claims(self):
        work = self.work()
        self.data["independent_work"] = work
        for path in ("/tools/a.py", "tools/../a.py", "tools//a.py", "C:/tools/a.py", "tools/a.py.", "tools/./a.py", "tools\\a.py"):
            with self.subTest(path=path):
                work["paths"] = [path]
                self.assertEqual(classify(self.data)["scope_check"]["status"], "UNKNOWN")
        work["paths"] = ["tools/a.py"]
        for claims in ([{}], [self.claim(paths=[])], [self.claim(readback_verified=False)], "unknown"):
            work["scope_snapshot"]["claims"] = claims
            self.assertFalse(classify(self.data)["independent_work_eligible"])

    def test_explicit_ack_not_task_or_writer_proof(self):
        self.data["observations"] = [self.event()]
        r = classify(self.data)
        self.assertEqual(r["ack_status"], "ACK_CONFIRMED")
        self.assertTrue(r["explicit_ack_readback"])
        self.assertEqual(r["technical_effect"], "NOT_PROVEN")
        self.assertEqual(r["writer_transfer"], "NOT_PROVEN")
        self.assertEqual(r["visual_effect"], "NOT_PROVEN")

    def test_pong_before_ack_does_not_fabricate_explicit_ack(self):
        self.data["observations"] = [self.event("PONG")]
        r = classify(self.data)
        self.assertEqual(r["ack_status"], "RECEIVED_VIA_PONG")
        self.assertTrue(r["receipt_confirmed"])
        self.assertFalse(r["explicit_ack_readback"])
        self.assertEqual(r["next_action"], "COUNTERPROVE_PONG")
        self.data["observations"].append(self.event())
        self.assertEqual(classify(self.data)["result_key"], r["result_key"])

    def test_wrong_correlation_or_unverified_identity(self):
        for k, v in [(k, "other") for k in KEYS + ("source", "target", "receipt_ref")] + [("identity_verified", False), ("readback_verified", "true"), ("kind", "PING")]:
            with self.subTest(field=k):
                self.data["observations"] = [self.event(**{k: "" if k == "receipt_ref" else v})]
                self.assertFalse(classify(self.data)["receipt_confirmed"])

    def test_incomplete_pong_not_ack(self):
        self.data["observations"] = [self.event("PONG", result_ref="")]
        self.assertFalse(classify(self.data)["receipt_confirmed"])

    def test_duplicate_and_mirror_replay(self):
        e = self.event("PONG")
        self.data["observations"] = [e, e, dict(e, receipt_ref="mirror")]
        r = classify(self.data)
        self.assertEqual(r["accepted_receipt_refs"], ["mirror", "pong-1"])
        self.data["reviewed_result_keys"] = [r["result_key"]]
        self.assertEqual(classify(self.data)["next_action"], "RESULT_ALREADY_REVIEWED")
        self.assertEqual(classify(self.data)["technical_effect"], "NOT_PROVEN")

    def test_conflicting_pongs_need_reconciliation(self):
        self.data["observations"] = [self.event("PONG"), self.event("PONG", receipt_ref="second", result_ref="other")]
        self.assertEqual(classify(self.data)["next_action"], "RECONCILE_RECEIPTS")
        self.assertFalse(classify(self.data)["receipt_confirmed"])

    def test_same_ref_conflict(self):
        self.data["observations"] = [self.event(), self.event("PONG", receipt_ref="ack-1")]
        self.assertEqual(classify(self.data)["ack_status"], "CONFLICT")

    def test_incomplete_expected_rejected(self):
        self.expected["delta_id"] = ""
        with self.assertRaises(ValueError):
            classify(self.data)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--self-test", action="store_true")
    parser.add_argument("--receipt", type=Path)
    args = parser.parse_args()
    if args.self_test:
        result = unittest.TextTestRunner(verbosity=2).run(unittest.defaultTestLoader.loadTestsFromTestCase(Regression))
        return 0 if result.wasSuccessful() else 1
    if not args.receipt:
        parser.error("--receipt or --self-test required")
    try:
        result = classify(json.loads(args.receipt.read_text(encoding="utf-8")))
    except (OSError, ValueError, TypeError, KeyError, AttributeError):
        print(json.dumps({"ack_status": "UNKNOWN", "next_action": "RECONCILE_RECEIPTS", "resend_allowed": False}))
        return 2
    print(json.dumps(result, ensure_ascii=False, indent=2))
    return 2 if result["ack_status"] in ("ACK_PENDING", "CONFLICT") else 0


if __name__ == "__main__":
    sys.exit(main())
