"""Offline structural checker. Never sends messages, changes schedules or proves facts."""
import argparse
import json
import hashlib
from pathlib import Path

MODES = {"question", "teach", "delegate", "correct", "rewrite"}
OUTCOMES = {"draft", "reported", "delivered", "verified", "blocked"}


def nonempty(value):
    return isinstance(value, str) and bool(value.strip())


def string_list(value, required=False):
    return isinstance(value, list) and (not required or bool(value)) and all(nonempty(x) for x in value)


def check(record):
    if not isinstance(record, dict):
        return ["record must be an object"]
    errors = []
    mode = record.get("mode")
    delivery = record.get("delivery")
    outcome = record.get("outcome")
    method = record.get("method")
    if not isinstance(mode, str) or mode not in MODES:
        errors.append("invalid mode")
    if delivery not in ("draft", "send"):
        errors.append("invalid delivery")
    if not isinstance(outcome, str) or outcome not in OUTCOMES:
        errors.append("invalid outcome")
    if method not in ("recipient_context", "specified"):
        errors.append("invalid method")
    if method == "specified" and not nonempty(record.get("specified_method")):
        errors.append("specified method needs the user's exact requirement")
    if not nonempty(record.get("goal")):
        errors.append("goal required")
    material = mode in ("delegate", "correct", "teach")
    if material and not nonempty(record.get("role")):
        errors.append("individual responsibility required")
    for field in ("constraints", "acceptance", "unknowns"):
        if not string_list(record.get(field), required=material and field == "acceptance"):
            errors.append(f"invalid {field}")
    auth = record.get("authorization")
    if not isinstance(auth, dict):
        errors.append("authorization object required")
        auth = {}
    for field in ("send", "schedule"):
        if type(auth.get(field)) is not bool:
            errors.append(f"authorization.{field} must be boolean")
    for field in ("scheduled", "schedule_existing_verified"):
        if type(record.get(field)) is not bool:
            errors.append(f"{field} must be boolean")
    if delivery == "send":
        if auth.get("send") is not True:
            errors.append("send not authorized")
        if record.get("recipient_verified") is not True:
            errors.append("recipient not verified")
    if record.get("scheduled") is True:
        if auth.get("schedule") is not True:
            errors.append("schedule not authorized")
        if record.get("schedule_existing_verified") is not True:
            errors.append("existing schedule not verified")
        if not nonempty(record.get("stop_condition")):
            errors.append("schedule stop condition required")
        if delivery == "draft":
            errors.append("draft cannot change a schedule")
    if mode == "question" and (delivery == "send" or record.get("scheduled") is True or outcome in ("delivered", "verified")):
        errors.append("question cannot become operational action")
    evidence = record.get("evidence")
    kinds = set()
    if not isinstance(evidence, list):
        errors.append("evidence must be a list")
    else:
        for item in evidence:
            if not isinstance(item, dict) or item.get("kind") not in ("readback", "effect", "counterproof", "report") or not nonempty(item.get("ref")):
                errors.append("invalid evidence reference")
            else:
                kinds.add(item["kind"])
    if outcome == "delivered":
        if delivery != "send" or "readback" not in kinds:
            errors.append("delivery requires authorized send and readback")
    if outcome == "verified":
        if delivery != "send":
            errors.append("draft cannot claim verified execution")
        if not {"effect", "counterproof"}.issubset(kinds):
            errors.append("verified outcome requires effect and counterproof")
        if delivery == "send" and "readback" not in kinds:
            errors.append("verified sent outcome requires readback")
    return errors



def check_cooperation(record):
    """Check a shared-intent handoff structurally without sending or authorizing it."""
    if not isinstance(record, dict):
        return ["record must be an object"]
    errors = []
    fields = {"mission_id", "revision", "source_ref", "goal", "scope", "constraints", "acceptance", "authorized_actions"}
    def valid_anchor(a):
        return isinstance(a, dict) and set(a) == fields and all(nonempty(a[k]) for k in ("mission_id", "revision", "source_ref", "goal", "scope")) and all(string_list(a[k], required=k == "acceptance") and len(set(a[k])) == len(a[k]) for k in ("constraints", "acceptance", "authorized_actions"))
    original, carried = record.get("intent"), record.get("carried_intent")
    if not valid_anchor(original) or not valid_anchor(carried):
        return ["invalid intent anchor"]
    if original != carried or record.get("source_verified") is not True:
        errors.append("intent differs or original source not verified")
    sender, role, receiver = record.get("sender"), record.get("sender_role"), record.get("recipient")
    roles = record.get("roles")
    if not isinstance(roles, dict) or not nonempty(sender) or not nonempty(role) or not nonempty(receiver) or sender == receiver or not isinstance(roles.get(sender), str) or roles.get(sender) != role or not nonempty(roles.get(receiver)) or sender.casefold() == "chefe" or record.get("identity_verified") is not True:
        errors.append("individual sender/recipient role not verified")
    kind = record.get("kind")
    if kind not in ("direction", "correction", "report", "proposal", "question", "ack"):
        errors.append("invalid message kind")
    representing = kind in ("direction", "correction")
    if record.get("attribution") != ("representation" if representing else "agent"):
        errors.append("incorrect attribution: do not impersonate the human")
    if record.get("voice") != "first_person" or record.get("semantic_review") is not True or not nonempty(record.get("message")):
        errors.append("first-person message and semantic review required")
    actions = record.get("requested_actions")
    if not string_list(actions) or (isinstance(actions, list) and not set(x for x in actions if isinstance(x, str)).issubset(original["authorized_actions"])):
        errors.append("actions exceed original authorization")
    if not representing and actions:
        errors.append("report/proposal/question/ack cannot grant or dispatch action")
    if representing and (record.get("recipient_scope_verified") is not True or record.get("sender_scope_verified") is not True):
        errors.append("sender dispatch authority or recipient responsibility not verified")
    if record.get("delivery") not in ("draft", "send"):
        errors.append("invalid delivery")
    elif record["delivery"] == "send" and (record.get("send_authorized") is not True or record.get("recipient_verified") is not True):
        errors.append("send not authorized or destination unverified")
    if record.get("draft_only") is not False and record.get("delivery") == "send":
        errors.append("draft-only request cannot be sent")
    if record.get("claims_human_decision") is not False:
        errors.append("agent must not claim new human decisions")
    return errors

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    sub = parser.add_subparsers(dest="command", required=True)
    p = sub.add_parser("check")
    p.add_argument("input", type=Path)
    p = sub.add_parser("check-cooperation")
    p.add_argument("input", type=Path)
    args = parser.parse_args()
    try:
        record = json.loads(args.input.read_text(encoding="utf-8"))
        errors = check_cooperation(record) if args.command == "check-cooperation" else check(record)
    except (OSError, ValueError) as exc:
        errors = [f"input error: {exc}"]
    out = {"status": "FAIL" if errors else "PASS", "scope": "STRUCTURAL_ONLY", "errors": errors}
    if not errors and args.command == "check-cooperation":
        a = record["intent"]
        out.update(intent_revision=a["revision"], intent_fingerprint=hashlib.sha256(json.dumps(a, ensure_ascii=False, sort_keys=True, separators=(",", ":")).encode("utf-8")).hexdigest(), authority_granted=False)
    print(json.dumps(out, ensure_ascii=False))
    return 2 if errors else 0


if __name__ == "__main__":
    raise SystemExit(main())
