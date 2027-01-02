#!/usr/bin/env python3
"""Offline planner and evidence consistency verifier; never invokes a connector."""
import argparse
import json
import hashlib
import re
import sys
from pathlib import Path

INTENTS = ("recall", "remember", "review", "dreaming", "resume", "decision", "forget")
SCOPES = ("provider", "private", "canonical")
SURFACES = ("chatgpt", "centraldark", "other")
STATUSES = {"PASS", "PENDING", "FAIL", "NOT_APPLICABLE"}
EMPTY = {"unknown", "pending", "none", "null", "n/a", "tbd", "todo", "example", "fixture", "placeholder"}


def meaningful(value):
    return isinstance(value, str) and bool(value.strip()) and value.strip().lower() not in EMPTY


def digest(value, lengths=(64,)):
    return isinstance(value, str) and len(value) in lengths and re.fullmatch(r"[0-9a-fA-F]+", value) is not None


def result(status, **kw):
    return {"status": status, **kw, "boundary": "OFFLINE_STRUCTURAL_ONLY; NO_REMOTE_EFFECT_OR_AUTHENTICATION_PROVEN"}


def plan(intent, scope, surface, available):
    if intent not in INTENTS or scope not in SCOPES or surface not in SURFACES:
        return result("FAIL", errors=["INVALID_INTENT_SCOPE_OR_SURFACE"])
    if not isinstance(available, (list, tuple, set)) or any(not isinstance(x, str) for x in available):
        return result("FAIL", errors=["INVALID_CAPABILITY_INVENTORY"])
    have = set(available)
    steps, missing = [], []

    def require(label, *choices):
        chosen = next((c for c in choices if c in have), None)
        if chosen:
            steps.append({"step": label, "capability": chosen})
        else:
            missing.append({"step": label, "one_of": list(choices)})

    def read():
        if scope == "provider":
            require("retrieve", "personal_context.search", "provider_retrieval")
        elif scope == "private":
            require("retrieve", "personal_context_search", "consultar_memoria_reserva")
        else:
            require("read_current_owner", "github_read", "git_read")

    if intent in {"recall", "review", "resume", "remember"}:
        read()
    if intent == "resume":
        require("current_state", "current_state_read", "github_read", "git_read")
        require("checkpoint", "checkpoint_read", "github_read", "git_read")
    elif intent == "remember":
        steps.append({"step": "check_authority_scope_and_deduplicate", "capability": "agent_check"})
        if scope == "provider":
            require("request_memory_update", "bio.update", "provider_memory_write")
            require("readback_when_available", "personal_context.search", "provider_retrieval", "provider_memory_settings")
        elif scope == "private":
            require("register_private_context", "personal_context_remember")
            require("readback_same_ledger", "personal_context_search")
        else:
            if {"brain_query", "brain_feedback"} <= have:
                steps.append({"step": "record_observing_preference_if_applicable", "capability": "brain_feedback", "prerequisite": "brain_query"})
            require("publish_existing_owner_after_tests", "github_write", "git_write")
            require("readback_current_owner", "github_read", "git_read")
    elif intent == "review":
        steps.append({"step": "reconcile_without_mutation", "capability": "agent_check"})
    elif intent == "dreaming":
        if scope == "provider":
            require("observe_or_execute_native_consolidation_if_authorized", "provider_dream_review")
        else:
            require("execute_existing_dream_review_if_authorized", "dream_review")
        require("readback_consolidation_result", "dream_review_readback", "provider_dream_readback")
    elif intent == "decision":
        steps.append({"step": "present_choices_and_explicit_confirmation", "capability": "interactive_panel" if "interactive_panel" in have else "text_confirmation"})
    elif intent == "forget":
        # A supersede call is not an erasure mechanism.
        if scope == "provider":
            require("use_supported_forget_controls", "provider_memory_forget", "provider_memory_settings")
        elif scope == "private":
            require("use_authorized_removal_mechanism", "personal_context_forget")
        else:
            require("resolve_authorized_privacy_removal", "canonical_privacy_removal")
        require("verify_removal_and_source_coverage", "privacy_readback")
    return result("PENDING" if missing else "READY", intent=intent, scope=scope, surface=surface,
                  authorization_required=intent in {"remember", "forget", "dreaming", "decision"},
                  steps=steps, missing=missing, executed=False)


def index_records(rows, label, errors):
    output = {}
    if not isinstance(rows, list):
        errors.append(label + ":EXPECTED_LIST")
        return output
    for row in rows:
        if not isinstance(row, dict) or not meaningful(row.get("id")):
            errors.append(label + ":INVALID_ID")
            continue
        key = row["id"]
        if key in output:
            errors.append(label + ":DUPLICATE_ID:" + key)
            continue
        if not digest(row.get("sha256")) or row.get("state") not in {"active", "superseded"}:
            errors.append(label + ":INVALID_RECORD:" + key)
        else:
            output[key] = (row["sha256"].lower(), row["state"])
    return output


def compare(data):
    if not isinstance(data, dict):
        return result("FAIL", errors=["EXPECTED_OBJECT"])
    errors, pending = [], []
    for k in ("scope", "baseline_evidence", "candidate_evidence"):
        if not meaningful(data.get(k)):
            pending.append("MISSING_" + k.upper())
    if data.get("coverage") not in {"complete", "scoped"}:
        pending.append("COVERAGE_NOT_ESTABLISHED")
    old = index_records(data.get("baseline"), "BASELINE", errors)
    new = index_records(data.get("candidate"), "CANDIDATE", errors)
    changes = data.get("authorized_changes")
    expected = {}
    if not isinstance(changes, list):
        errors.append("INVALID_AUTHORIZED_CHANGES")
        changes = []
    for row in changes:
        if not isinstance(row, dict) or not meaningful(row.get("id")):
            errors.append("INVALID_CHANGE_ID")
            continue
        key, action = row["id"], row.get("action")
        if key in expected:
            errors.append("DUPLICATE_CHANGE:" + key)
        if action not in {"add", "correct", "supersede", "forget"}:
            errors.append("INVALID_ACTION:" + key)
        if row.get("authorized") is not True:
            errors.append("UNAUTHORIZED_CHANGE:" + key)
        if not meaningful(row.get("evidence")):
            pending.append("CHANGE_EVIDENCE_MISSING:" + key)
        expected[key] = action
    actual, unchanged = {}, []
    for key in sorted(set(old) | set(new)):
        a, b = old.get(key), new.get(key)
        if a == b:
            unchanged.append(key)
            continue
        if a is None:
            actual[key] = "add"
            if b[1] != "active":
                errors.append("NEW_RECORD_NOT_ACTIVE:" + key)
        elif b is None:
            actual[key] = "forget"
        elif a[0] == b[0] and a[1] == "active" and b[1] == "superseded":
            actual[key] = "supersede"
        elif b[1] == "active":
            actual[key] = "correct"
        else:
            actual[key] = "invalid"
            errors.append("INVALID_STATE_TRANSITION:" + key)
        if expected.get(key) != actual[key]:
            errors.append("UNEXPECTED_DELTA:" + key)
    for key in expected:
        if key not in actual:
            errors.append("AUTHORIZED_DELTA_NOT_OBSERVED:" + key)
    status = "FAIL" if errors else "PENDING" if pending else "PASS"
    return result(status, scope=data.get("scope"), coverage=data.get("coverage"),
                  baseline_count=len(old), candidate_count=len(new), unchanged_count=len(unchanged),
                  changes=actual, errors=errors, pending=pending)


def verify(data):
    if not isinstance(data, dict):
        return result("FAIL", errors=["EXPECTED_OBJECT"])
    op, scope = data.get("operation"), data.get("scope")
    if op not in INTENTS or scope not in SCOPES:
        return result("FAIL", errors=["INVALID_OPERATION_OR_SCOPE"])
    required = {
        "recall": {"retrieval"}, "resume": {"retrieval", "current_state", "checkpoint"},
        "review": {"retrieval", "reconciliation"}, "remember": {"authorization", "write", "readback"},
        "dreaming": {"authorization", "execution", "readback"}, "decision": {"confirmation"},
        "forget": {"authorization", "removal_readback", "source_coverage"},
    }[op].copy()
    errors, pending = [], []
    if op in {"remember", "dreaming", "forget"} and data.get("authorized") is not True:
        pending.append("AUTHORITY_NOT_ESTABLISHED")
    if "claim_applied" in data and not isinstance(data["claim_applied"], bool):
        errors.append("INVALID_APPLICATION_CLAIM")
    applied = data.get("claim_applied") is True
    if applied:
        required.add("application")
        if op == "decision" and data.get("authorized") is not True:
            pending.append("DECISION_APPLICATION_NOT_AUTHORIZED")
    if scope == "canonical" and (op == "remember" or applied):
        required.update({"comparison", "publication"})
        if not digest(data.get("commit_sha"), (40, 64)):
            pending.append("COMMIT_SHA_NOT_ESTABLISHED")
    for k in ("target", "next_cursor"):
        if not meaningful(data.get(k)):
            pending.append("MISSING_" + k.upper())
    refs = data.get("source_refs")
    if not isinstance(refs, list) or not refs or any(not meaningful(x) for x in refs):
        pending.append("SOURCE_REFS_NOT_ESTABLISHED")
    ev = data.get("evidence")
    if not isinstance(ev, dict):
        errors.append("INVALID_EVIDENCE_OBJECT")
        ev = {}
    passed = []
    for key, value in ev.items():
        if not isinstance(value, dict) or value.get("status") not in STATUSES:
            errors.append("INVALID_STAGE:" + key)
            continue
        stage = value["status"]
        if stage == "FAIL":
            errors.append("STAGE_FAILED:" + key)
        elif stage == "PASS":
            if meaningful(value.get("ref")):
                passed.append(key)
            else:
                pending.append("PROOF_REF_MISSING:" + key)
        elif stage == "NOT_APPLICABLE" and not meaningful(value.get("ref")):
            pending.append("NA_JUSTIFICATION_MISSING:" + key)
    for key in sorted(required - set(passed)):
        pending.append("REQUIRED_STAGE_NOT_PROVEN:" + key)
    status = "FAIL" if errors else "PENDING" if pending else "PASS"
    return result(status, operation=op, scope=scope, passed_stages=sorted(passed),
                  required_stages=sorted(required), errors=errors, pending=pending)



def continuity(data):
    """Reconcile an already recovered human intent and checkpoint; no remote I/O."""
    if not isinstance(data, dict):
        return result("FAIL", errors=["EXPECTED_OBJECT"])
    anchor_fields = {"mission_id", "revision", "source_ref", "goal", "scope", "constraints", "acceptance", "authorized_actions"}
    def anchor_valid(a):
        if not isinstance(a, dict) or set(a) != anchor_fields:
            return False
        if not all(meaningful(a[k]) for k in ("mission_id", "revision", "source_ref", "goal", "scope")):
            return False
        return all(isinstance(a[k], list) and all(meaningful(x) for x in a[k]) and len(set(a[k])) == len(a[k]) for k in ("constraints", "acceptance", "authorized_actions")) and bool(a["acceptance"])
    original, recovered = data.get("intent"), data.get("recovered_intent")
    if not anchor_valid(original) or not anchor_valid(recovered):
        return result("FAIL", errors=["INVALID_INTENT_ANCHOR"])
    if original != recovered:
        return result("PENDING", pending=["INTENT_DIVERGENCE_RECONCILE_HUMAN_SOURCE"], reuse=[], next_cursor=None)
    cp = data.get("checkpoint")
    if not isinstance(cp, dict) or cp.get("intent") != original or not all(meaningful(cp.get(k)) for k in ("next_cursor", "source_ref")) or data.get("source_verified") is not True:
        return result("PENDING", pending=["CHECKPOINT_OR_SOURCE_UNVERIFIED"], reuse=[], next_cursor=None)
    def context_valid(c):
        return isinstance(c, dict) and set(c) == {"environment", "scope", "revision", "dependencies"} and all(meaningful(c[k]) for k in c)
    current = data.get("current_context")
    if data.get("current_context_verified") is not True or not context_valid(current) or current["scope"] != original["scope"]:
        return result("PENDING", pending=["CURRENT_CONTEXT_UNVERIFIED"], reuse=[], next_cursor=None)
    proofs = data.get("proofs")
    if not isinstance(proofs, list):
        return result("FAIL", errors=["INVALID_PROOF_LIST"])
    per_proof = data.get("current_proof_contexts", {})
    if not isinstance(per_proof, dict):
        return result("FAIL", errors=["INVALID_CURRENT_PROOF_CONTEXTS"])
    reuse, recheck, seen = [], [], set()
    for p in proofs:
        if not isinstance(p, dict) or not meaningful(p.get("id")) or p["id"] in seen:
            return result("FAIL", errors=["INVALID_OR_DUPLICATE_PROOF_ID"])
        seen.add(p["id"])
        effective = per_proof.get(p["id"], current)
        if p.get("verified") is True and meaningful(p.get("ref")) and p.get("intent_revision") == original["revision"] and context_valid(p.get("context")) and context_valid(effective) and effective["scope"] == original["scope"] and effective["environment"] == current["environment"] and p["context"] == effective:
            reuse.append(p["id"])
        else:
            recheck.append(p["id"])
    if set(per_proof) - seen:
        return result("FAIL", errors=["UNMATCHED_PROOF_CONTEXT"])
    fingerprint = hashlib.sha256(json.dumps(original, ensure_ascii=False, sort_keys=True, separators=(",", ":")).encode("utf-8")).hexdigest()
    return result("READY", reuse=reuse, recheck=recheck, next_cursor=cp["next_cursor"], intent_revision=original["revision"], intent_fingerprint=fingerprint, authority_granted=False)

def load(path):
    with Path(path).open(encoding="utf-8") as f:
        return json.load(f)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    sub = parser.add_subparsers(dest="command", required=True)
    p = sub.add_parser("plan")
    p.add_argument("--intent", required=True, choices=INTENTS)
    p.add_argument("--scope", required=True, choices=SCOPES)
    p.add_argument("--surface", required=True, choices=SURFACES)
    p.add_argument("--available", action="append", default=[])
    for name in ("compare", "verify", "continuity"):
        p = sub.add_parser(name)
        p.add_argument("--input", required=True)
    sub.add_parser("self-test")
    args = parser.parse_args()
    if args.command == "self-test":
        import unittest
        suite = unittest.defaultTestLoader.discover(str(Path(__file__).resolve().parent), pattern="test_*.py")
        tests = unittest.TextTestRunner(verbosity=2).run(suite)
        print(json.dumps({"status": "PASS" if tests.wasSuccessful() else "FAIL", "tests": tests.testsRun,
                          "failures": len(tests.failures), "errors": len(tests.errors), "scope": "OFFLINE_SYNTHETIC"}))
        return 0 if tests.wasSuccessful() and tests.testsRun else 1
    try:
        if args.command == "plan":
            out = plan(args.intent, args.scope, args.surface, args.available)
        elif args.command == "compare":
            out = compare(load(args.input))
        elif args.command == "continuity":
            out = continuity(load(args.input))
        else:
            out = verify(load(args.input))
    except (OSError, ValueError, TypeError) as exc:
        # Do not print arbitrary source contents or credentials in error receipts.
        out = result("FAIL", errors=["INPUT_ERROR:" + type(exc).__name__])
    print(json.dumps(out, ensure_ascii=False, indent=2, sort_keys=True))
    return {"PASS": 0, "READY": 0, "PENDING": 2, "FAIL": 1}[out["status"]]


if __name__ == "__main__":
    sys.exit(main())
