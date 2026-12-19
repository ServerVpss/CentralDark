#!/usr/bin/env python3
"""CentralDark + Hermes: checkpoints de execução verificada, independentes da sessão.
Uso: verified-checkpoint.py --help. Só PASS + contraprova gera estado corrente.
"""
import argparse
from contextlib import contextmanager
from datetime import datetime, timezone
try:
    import fcntl
except ImportError:  # Windows
    fcntl = None
    import msvcrt
import hashlib
import json
import os
from pathlib import Path
import re
import shlex
import subprocess
import sys
import tempfile
import uuid

SCHEMA = "centraldark.hermes.verified-execution.v1"
VALID_NAME = re.compile(r"^[A-Za-z0-9][A-Za-z0-9_.-]{0,79}$")

ATTRIBUTION_FIELDS = ("authorized_by", "mission_owner", "executor", "technical_owner",
                      "source_commit", "pr_ref")

def normalize_attribution(values=None):
    """Declared identity never substitutes for verified proof or authorization."""
    if values is None:
        values = {}
    if not isinstance(values, dict) or set(values) - set(ATTRIBUTION_FIELDS):
        stop("ATTRIBUTION_FIELDS_INVALID")
    normalized = {}
    for field in ATTRIBUTION_FIELDS:
        value = values.get(field) or "UNKNOWN"
        if not isinstance(value, str) or len(value) > 180 or not value.strip():
            stop("ATTRIBUTION_VALUE_INVALID_" + field)
        value = value.strip()
        if any(ord(c) < 32 or ord(c) == 127 for c in value):
            stop("ATTRIBUTION_CONTROL_CHARACTER_" + field)
        if field == "source_commit" and value != "UNKNOWN" and not re.fullmatch(r"[a-fA-F0-9]{7,40}", value):
            stop("ATTRIBUTION_COMMIT_INVALID")
        if field == "pr_ref" and value != "UNKNOWN" and not re.fullmatch(
            r"(?:#[1-9][0-9]*|https://github\.com/[A-Za-z0-9_.-]+/[A-Za-z0-9_.-]+/pull/[1-9][0-9]*)", value
        ):
            stop("ATTRIBUTION_PR_INVALID")
        normalized[field] = value
    return normalized

def attribution_complete(values):
    return all(values.get(field, "UNKNOWN") != "UNKNOWN"
               for field in ("authorized_by", "mission_owner", "executor", "technical_owner"))

def render_attribution(current, target):
    """Generate text for a commit or PR, without writing to GitHub."""
    identity = normalize_attribution(current.get("attribution"))
    fields = {
        "Mission": current["mission"],
        "Step": current["step"],
        "Authorized-By": identity["authorized_by"],
        "Responsible": identity["mission_owner"],
        "Executor": identity["executor"],
        "Technical-Owner": identity["technical_owner"],
        "Source-Commit": identity["source_commit"],
        "PR": identity["pr_ref"],
        "Receipt-SHA256": current["sha256"],
        "Proof-Status": current.get("outcome", "UNKNOWN"),
        "Attribution-Status": ("DECLARED_COMPLETE_NOT_AUTHENTICATED"
                               if attribution_complete(identity) else "INCOMPLETE_UNKNOWN"),
        "Next-Cursor": current.get("next_cursor", "UNKNOWN")
    }
    if target == "commit":
        return "\n".join("CentralDark-" + key + ": " + str(value) for key, value in fields.items())
    return "\n".join([
        "### Identidade e prova do checkpoint", "",
        "| Campo | Valor declarado ou observado |",
        "| --- | --- |",
        *("| " + k.replace("-", " ") + " | " + str(v).replace("|", "&#124;") + " |"
          for k, v in fields.items()),
        "",
        "Identidades declaradas nao autenticam autoria; o SHA verifica o receipt da etapa."
    ])


def encode(data):
    return json.dumps(data, ensure_ascii=False, sort_keys=True, separators=(",", ":")).encode("utf-8")

def sha(data):
    return hashlib.sha256(data).hexdigest()

def stop(error, code=2):
    print(json.dumps({"ok": False, "error": error}, ensure_ascii=False), file=sys.stderr)
    raise SystemExit(code)

def location(mission):
    if not VALID_NAME.fullmatch(mission):
        stop("MISSION_INVALID")
    root = Path(os.environ.get("CENTRALDARK_HERMES_CHECKPOINTS", str(Path.home() / ".hermes/centraldark/verified-execution"))).expanduser()
    if root.is_symlink():
        stop("STATE_ROOT_SYMLINK")
    root.mkdir(parents=True, exist_ok=True, mode=0o700)
    if mission == "latest":
        candidates = []
        for item in root.iterdir():
            if not item.is_dir() or item.is_symlink() or not VALID_NAME.fullmatch(item.name):
                continue
            pointer = item / "current.json"
            if pointer.is_file() and not pointer.is_symlink():
                try:
                    record = json.loads(pointer.read_text(encoding="utf-8"))
                    if record.get("outcome") == "VERIFIED" and record.get("mission") == item.name:
                        candidates.append((str(record.get("at", "")), item.name))
                except (ValueError, OSError):
                    continue
        if not candidates:
            stop("NO_VERIFIED_CHECKPOINT", 4)
        mission = max(candidates)[1]
    folder = root / mission
    if folder.is_symlink():
        stop("MISSION_SYMLINK")
    folder.mkdir(mode=0o700, exist_ok=True)
    os.chmod(folder, 0o700)
    return folder

@contextmanager
def one_writer(folder):
    path = folder / ".lock"
    with path.open("a+") as handle:
        os.chmod(path, 0o600)
        if fcntl is not None:
            fcntl.flock(handle, fcntl.LOCK_EX)
        else:
            handle.seek(0)
            while True:  # msvcrt trava 1 byte e tenta de novo ate obter o lock exclusivo
                try:
                    msvcrt.locking(handle.fileno(), msvcrt.LK_LOCK, 1)
                    break
                except OSError:
                    continue
        try:
            yield
        finally:
            if fcntl is None:
                handle.seek(0)
                msvcrt.locking(handle.fileno(), msvcrt.LK_UNLCK, 1)

def atomic(path, payload):
    fd, tmp = tempfile.mkstemp(prefix=".current-", dir=path.parent)
    try:
        with os.fdopen(fd, "wb") as h:
            h.write(encode(payload) + b"\n")
            h.flush()
            os.fsync(h.fileno())
        os.chmod(tmp, 0o600)
        os.replace(tmp, path)
        if hasattr(os, "O_DIRECTORY"):  # fsync de diretorio so existe em POSIX
            dirfd = os.open(path.parent, os.O_RDONLY | os.O_DIRECTORY)
            try:
                os.fsync(dirfd)
            finally:
                os.close(dirfd)
    finally:
        if os.path.exists(tmp):
            os.unlink(tmp)

def read_chain(folder, plan_events=None):
    journal = folder / "events.jsonl"
    previous = "0" * 64
    current, failed = None, None
    count, passed = 0, 0
    if journal.exists():
        with journal.open("rb") as h:
            for raw in h:
                count += 1
                try:
                    event = json.loads(raw)
                    hash_value = event.pop("sha256")
                except (ValueError, KeyError):
                    stop("JOURNAL_PARSE_FAILURE_LINE_%s" % count, 3)
                if event.get("schema") != SCHEMA or event.get("prev_sha256") != previous or sha(encode(event)) != hash_value:
                    stop("JOURNAL_HASH_CHAIN_INVALID_LINE_%s" % count, 3)
                event["sha256"] = hash_value
                previous = hash_value
                if plan_events is not None:
                    plan_events.append(event)
                if event.get("outcome") == "VERIFIED":
                    current = event
                    passed += 1
                elif event.get("outcome") == "FAILED":
                    failed = event
    pointer = folder / "current.json"
    if current is None and pointer.exists():
        stop("CURRENT_POINTER_WITHOUT_PROOF", 3)
    if current:
        try:
            existing = json.loads(pointer.read_text()) if pointer.exists() else None
        except (ValueError, OSError):
            existing = None
        if existing != current:
            atomic(pointer, current)   # journal is authoritative across power loss
    return previous, current, failed, count, passed

def add_event(folder, prev, values):
    event = {"schema": SCHEMA, "prev_sha256": prev, **values}
    event["sha256"] = sha(encode(event))
    journal = folder / "events.jsonl"
    with journal.open("ab") as h:
        os.chmod(journal, 0o600)
        h.write(encode(event) + b"\n")
        h.flush()
        os.fsync(h.fileno())
    if event["outcome"] == "VERIFIED":
        atomic(folder / "current.json", event)
    return event

def file_hash(path):
    h = hashlib.sha256()
    with path.open("rb") as stream:
        for chunk in iter(lambda: stream.read(128 * 1024), b""):
            h.update(chunk)
    return h.hexdigest()

def execute(argv, cwd, timeout, stdout_path, stderr_path):
    with stdout_path.open("wb") as out, stderr_path.open("wb") as err:
        os.chmod(stdout_path, 0o600)
        os.chmod(stderr_path, 0o600)
        try:
            return subprocess.run(argv, cwd=cwd, stdout=out, stderr=err, timeout=timeout, check=False).returncode
        except subprocess.TimeoutExpired:
            return 124
        except FileNotFoundError:
            err.write(b"Executable not found\n")
            return 127

def step(folder, mission, step_id, cursor, argv, expect, verifier, intent, timeout, cwd, plan_hash="", index=None, attribution=None):
    if not VALID_NAME.fullmatch(step_id):
        stop("STEP_ID_INVALID")
    if not argv or not argv[0]:
        stop("COMMAND_REQUIRED")
    if not expect and not verifier:
        stop("PROOF_REQUIRED_EXPECT_OR_VERIFY")
    if timeout < 1 or timeout > 86400:
        stop("TIMEOUT_INVALID")
    cwd = str(Path(cwd).resolve())
    if not Path(cwd).is_dir():
        stop("CWD_MISSING")
    prev, current, _, _, _ = read_chain(folder)
    identity = normalize_attribution(attribution)
    fingerprint = {"mission": mission, "step": step_id, "next": cursor,
                   "argv": argv, "expect": expect or "", "verify": verifier or [],
                   "cwd": cwd, "plan": plan_hash}
    if any(value != "UNKNOWN" for value in identity.values()):
        fingerprint["attribution"] = identity
    signature = sha(encode(fingerprint))
    if current and current.get("fingerprint") == signature:
        print(json.dumps({"ok": True, "status": "REUSED_VERIFIED", "step": step_id,
                          "next_cursor": current["next_cursor"], "receipt_sha256": current["sha256"]}, ensure_ascii=False))
        return True
    logs = folder / "logs"
    logs.mkdir(mode=0o700, exist_ok=True)
    ident = uuid.uuid4().hex[:12]
    stdout_path, stderr_path = logs / (ident + ".stdout"), logs / (ident + ".stderr")
    code = execute(argv, cwd, timeout, stdout_path, stderr_path)
    match = None if not expect else (
        stdout_path.stat().st_size <= 64 * 1024 * 1024 and expect.encode("utf-8") in stdout_path.read_bytes())
    verify_code = None
    if code == 0 and (not expect or match) and verifier:
        verify_code = execute(verifier, cwd, timeout, logs / (ident + ".verify.stdout"), logs / (ident + ".verify.stderr"))
    passed = code == 0 and (not expect or match) and (not verifier or verify_code == 0)
    record = add_event(folder, prev, {
        "at": datetime.now(timezone.utc).isoformat(), "mission": mission, "step": step_id,
        "step_index": index, "intent": intent, "next_cursor": cursor, "fingerprint": signature,
        "attribution": identity, "attribution_complete": attribution_complete(identity),
        "plan_sha256": plan_hash, "outcome": "VERIFIED" if passed else "FAILED",
        "command_exit": code, "expect_pass": match, "verify_exit": verify_code,
        "stdout_sha256": file_hash(stdout_path), "stderr_sha256": file_hash(stderr_path),
        "log_id": ident, "log_directory": str(logs), "argv": argv, "verify_argv": verifier or [],
        "cwd": cwd})
    print(json.dumps({"ok": passed, "status": "VERIFIED_100" if passed else "FAILED_NO_PROMOTION",
                      "mission": mission, "step": step_id, "exit": code, "expect_pass": match,
                      "verify_exit": verify_code, "next_cursor": cursor if passed else (current or {}).get("next_cursor", step_id),
                      "receipt_sha256": record["sha256"], "log_id": ident}, ensure_ascii=False))
    return passed

# #OBSERVACOES# | owner: scripts/hermes/verified-checkpoint.py
# RULES.md#CENTRALDARK_EXECUTION_FIRST_PROTOCOL | 2026-12-19
# Opt-in dependency plans use the existing journal and executable plan authority.
# Each declared dependency must be backed by an actual verified step in this plan.
def execute_dependency_plan(folder, args, obj, steps, plan_hash):
    import importlib.util

    known = set()
    for item in steps:
        deps = item.get("depends_on")
        argv, check = item.get("argv"), item.get("verify_argv")
        expect = item.get("expect")
        if (not isinstance(deps, list) or any(not isinstance(d, str) or d not in known for d in deps)
                or len(set(deps)) != len(deps)):
            stop("PLAN_DEPENDENCIES_INVALID")
        if not isinstance(argv, list) or not argv or not all(isinstance(x, str) for x in argv) or not argv[0]:
            stop("PLAN_ARGV_INVALID")
        if check is not None and (not isinstance(check, list) or not check or not all(isinstance(x, str) for x in check)):
            stop("PLAN_VERIFY_ARGV_INVALID")
        if expect is not None and not isinstance(expect, str):
            stop("PLAN_EXPECT_INVALID")
        if not expect and not check:
            stop("PROOF_REQUIRED_EXPECT_OR_VERIFY")
        if not isinstance(obj.get("attribution", {}), dict) or not isinstance(item.get("attribution", {}), dict):
            stop("PLAN_ATTRIBUTION_INVALID")
        normalize_attribution({**obj.get("attribution", {}), **item.get("attribution", {})})
        known.add(item["id"])

    events = []
    read_chain(folder, events)
    verified = {}
    indices = {item["id"]: idx for idx, item in enumerate(steps)}
    for event in events:
        sid = event.get("step")
        if (event.get("plan_sha256") != plan_hash or sid not in indices
                or event.get("step_index") != indices[sid]
                or event.get("cwd") != str(Path(args.cwd).resolve())
                or sid in verified):
            stop("PLAN_CHECKPOINT_SCOPE_MISMATCH", 3)
        if event.get("outcome") == "VERIFIED":
            verified[sid] = event["sha256"]

    resolver = Path(__file__).resolve().parent.parent / "trigger-fabric" / "centraldark_master_cycle.py"
    if not resolver.is_file():
        stop("CONTINUITY_RESOLVER_UNAVAILABLE")
    spec = importlib.util.spec_from_file_location("centraldark_master_cycle", resolver)
    master = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(master)
    atomic(folder / "active-plan.json", obj)

    for idx, item in enumerate(steps):
        sid = item["id"]
        if sid in verified:
            continue
        requirements = [
            {"id": d, "required": True, "status": "PASS", "evidence": verified[d]}
            if d in verified else
            {"id": d, "required": True, "status": "PENDING",
             "evidence": "plan:" + plan_hash + ":unverified:" + d,
             "resume_condition": "verified step " + d}
            for d in item["depends_on"]
        ]
        # The resolver only restricts the already-invoked plan; it grants no permissions.
        front = {"id": sid, "action": sid, "authorized": True, "requirements_complete": True,
                 "requirements": requirements,
                 "routes": [{"id": "verified-checkpoint", "authorized": True, "available": True,
                             "evidence": "existing plan executor:" + plan_hash}]}
        decision = master.resolve_execution_continuity([front], active=True, intent_ok=True)
        print(json.dumps({"step": sid, "continuity_decision": decision}, ensure_ascii=False))
        if decision["ready_fronts"] != [sid]:
            continue
        remaining = [other["id"] for other in steps if other["id"] != sid and other["id"] not in verified]
        cursor = remaining[0] if remaining else "COMPLETO"
        if step(folder, args.mission, sid, cursor, item["argv"], item.get("expect"),
                item.get("verify_argv"), obj.get("intent", ""), args.timeout, args.cwd,
                plan_hash, idx, {**obj.get("attribution", {}), **item.get("attribution", {})}):
            _, latest, _, _, _ = read_chain(folder)
            if not latest or latest.get("step") != sid or latest.get("plan_sha256") != plan_hash:
                stop("PLAN_STEP_PROOF_MISSING", 3)
            verified[sid] = latest["sha256"]

    pending = [item["id"] for item in steps if item["id"] not in verified]
    print(json.dumps({"ok": not pending, "status": "PLAN_PENDING" if pending else "PLAN_COMPLETE",
                      "mission": args.mission, "verified": len(verified), "pending": pending,
                      "next_cursor": pending[0] if pending else "COMPLETO", "plan_sha256": plan_hash}))
    return not pending


def main():
    cli = argparse.ArgumentParser(description="CentralDark Hermes: executar -> contraprovar -> checkpoint -> retomar")
    subs = cli.add_subparsers(dest="action", required=True)
    for name in ("run", "plan", "status", "resume", "verify", "render"):
        p = subs.add_parser(name)
        p.add_argument("--mission", required=True)
        if name == "run":
            p.add_argument("--step", required=True)
            p.add_argument("--next", required=True)
            p.add_argument("--intent", default="")
            p.add_argument("--authorized-by", default="UNKNOWN")
            p.add_argument("--responsible", default="UNKNOWN")
            p.add_argument("--executor", default="UNKNOWN")
            p.add_argument("--technical-owner", default="UNKNOWN")
            p.add_argument("--source-commit", default="UNKNOWN")
            p.add_argument("--pr-ref", default="UNKNOWN")
            p.add_argument("--expect")
            p.add_argument("--verify-command", help="comando independente, separado com shlex; sem shell implícito")
            p.add_argument("--timeout", type=int, default=180)
            p.add_argument("--cwd", default=os.getcwd())
            p.add_argument("command", nargs=argparse.REMAINDER)
        if name == "plan":
            p.add_argument("--file", required=True)
            p.add_argument("--timeout", type=int, default=180)
            p.add_argument("--cwd", default=os.getcwd())
        if name == "resume":
            p.add_argument("--format", choices=("prompt", "json"), default="prompt")
        if name == "render":
            p.add_argument("--format", choices=("commit", "pr"), required=True)
    args = cli.parse_args()
    if args.mission == "latest" and args.action in ("run", "plan"):
        stop("LATEST_IS_READ_ONLY_USE_NAMED_MISSION")
    folder = location(args.mission)
    with one_writer(folder):
        if args.action == "run":
            argv = args.command[1:] if args.command[:1] == ["--"] else args.command
            ok = step(folder, args.mission, args.step, args.next, argv, args.expect,
                      shlex.split(args.verify_command) if args.verify_command else None,
                      args.intent, args.timeout, args.cwd, attribution={
                          "authorized_by": args.authorized_by,
                          "mission_owner": args.responsible,
                          "executor": args.executor,
                          "technical_owner": args.technical_owner,
                          "source_commit": args.source_commit,
                          "pr_ref": args.pr_ref})
            if not ok:
                raise SystemExit(1)
        elif args.action == "plan":
            obj = json.loads(Path(args.file).read_text(encoding="utf-8"))
            if obj.get("schema") != "centraldark.hermes.execution-plan.v1" or obj.get("mission") != args.mission:
                stop("PLAN_SCHEMA_OR_MISSION_INVALID")
            steps = obj.get("steps")
            if not isinstance(steps, list) or not steps or any(not isinstance(x, dict) for x in steps):
                stop("PLAN_STEPS_INVALID")
            ids = [x.get("id") for x in steps]
            if any(not isinstance(x, str) or not VALID_NAME.fullmatch(x) for x in ids) or len(ids) != len(set(ids)):
                stop("PLAN_IDS_INVALID")
            plan_hash = sha(encode(obj))
            _, current, _, _, _ = read_chain(folder)
            if current and current.get("plan_sha256") != plan_hash:
                stop("PLAN_CHANGED_USE_NEW_MISSION_OR_RECONCILE", 3)
            if any("depends_on" in item for item in steps):
                if not execute_dependency_plan(folder, args, obj, steps, plan_hash):
                    raise SystemExit(1)
                return
            start = current["step_index"] + 1 if current else 0
            atomic(folder / "active-plan.json", obj)
            if start > len(steps):
                stop("PLAN_CURSOR_OUT_OF_RANGE", 3)
            for idx in range(start, len(steps)):
                item = steps[idx]
                argv, check = item.get("argv"), item.get("verify_argv")
                if not isinstance(argv, list) or not argv or not all(isinstance(x, str) for x in argv):
                    stop("PLAN_ARGV_INVALID")
                if check is not None and (not isinstance(check, list) or not all(isinstance(x, str) for x in check)):
                    stop("PLAN_VERIFY_ARGV_INVALID")
                cursor = item.get("next_cursor") or (steps[idx + 1]["id"] if idx + 1 < len(steps) else "COMPLETO")
                inherited = obj.get("attribution") or {}
                overridden = item.get("attribution") or {}
                if not isinstance(inherited, dict) or not isinstance(overridden, dict):
                    stop("PLAN_ATTRIBUTION_INVALID")
                if not step(folder, args.mission, item["id"], cursor, argv, item.get("expect"),
                            check, obj.get("intent", ""), args.timeout, args.cwd, plan_hash, idx,
                            {**inherited, **overridden}):
                    raise SystemExit(1)
            print(json.dumps({"ok": True, "status": "PLAN_COMPLETE", "mission": args.mission,
                              "steps": len(steps), "plan_sha256": plan_hash}, ensure_ascii=False))
        else:
            _, current, failed, count, passed = read_chain(folder)
            if args.action == "verify":
                print(json.dumps({"ok": True, "status": "HASH_CHAIN_PASS", "events": count,
                                  "current_sha256": (current or {}).get("sha256")}, ensure_ascii=False))
            elif args.action == "status":
                print(json.dumps({"ok": True, "mission": folder.name, "verified": passed,
                                  "events": count, "last_step": (current or {}).get("step"),
                                  "next_cursor": (current or {}).get("next_cursor"),
                                  "last_failure": (failed or {}).get("step"),
                                  "current_sha256": (current or {}).get("sha256"),
                                  "attribution": normalize_attribution((current or {}).get("attribution")),
                                  "attribution_complete": attribution_complete(normalize_attribution((current or {}).get("attribution"))),
                                  "storage": str(folder)}, ensure_ascii=False))
            elif args.action == "resume":
                if not current:
                    stop("NO_VERIFIED_CHECKPOINT", 4)
                if args.format == "json":
                    print(json.dumps(current, ensure_ascii=False, indent=2))
                else:
                    print("INTENCAO=" + current.get("intent", ""))
                    print("MISSAO=" + folder.name)
                    print("ULTIMO_PASS=" + current["step"])
                    print("NEXT_CURSOR=" + current["next_cursor"])
                    print("PROVA_SHA256=" + current["sha256"])
                    identity = normalize_attribution(current.get("attribution"))
                    print("AUTORIZADO_POR_DECLARADO=" + identity["authorized_by"])
                    print("RESPONSAVEL_MISSAO=" + identity["mission_owner"])
                    print("EXECUTOR_DECLARADO=" + identity["executor"])
                    print("OWNER_TECNICO=" + identity["technical_owner"])
                    print("PR_REFERENCIA=" + identity["pr_ref"])
                    print("ATRIBUICAO_VERIFICADA=NAO")
                    print("CONTINUE_A_PARTIR_DE_NEXT_CURSOR_SEM_REPETIR_PASS")
                    print("O_CHECKPOINT_E_PERSISTENTE_FORA_DO_CONTEXTO_DA_SESSAO")
            elif args.action == "render":
                if not current:
                    stop("NO_VERIFIED_CHECKPOINT", 4)
                print(render_attribution(current, args.format))

if __name__ == "__main__":
    main()
