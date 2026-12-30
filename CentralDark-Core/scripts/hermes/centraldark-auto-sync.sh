#!/usr/bin/env bash
# Keep a clean CentralDark main worktree aligned and prove its boot gates.
set -euo pipefail

# Installed Docker runtime: reuse the existing no-agent job without the
# legacy worktree/audio cleanup or the full boot loop.
skills_only_fail() { printf 'CENTRALDARK_AUTO_SYNC=BLOCKED\nREASON=%s\n' "$*" >&2; exit 2; }

# One native Hermes tick; the existing dispatcher still owns all routing.
# Called under the source-owner lock. Never schedule another process here.
workflow_clock_tick() {
  python3 - "$@" <<'PY_CLOCK'
import datetime
import json
import os
from pathlib import Path
import re
import subprocess
import sys
import tempfile

from croniter import croniter

root, ref, receipt, epoch = sys.argv[1:]
root, receipt = Path(root), Path(receipt)
minute = int(epoch) // 60
when = datetime.datetime.fromtimestamp(minute * 60, datetime.timezone.utc)
registry_rel = "CentralDark-Core/docs/ARQUITETURA/CENTRALDARK-TRIGGER-FABRIC/WORKFLOW-FAMILIES.json"
dispatcher_rel = "CentralDark-Core/scripts/trigger-fabric/workflow-family-dispatcher.mjs"

def git(*args):
    return subprocess.check_output(["git", "-C", str(root), *args], text=True).strip()

def blocked(reason):
    print("WORKFLOW_CLOCK=BLOCKED REASON=" + reason, flush=True)
    raise SystemExit(2)

registry = json.loads(git("show", ref + ":" + registry_rel))
if registry.get("clock_mode") != "MANUAL_PAUSED_BY_CHEFE":
    blocked("GITHUB_CLOCK_NOT_PAUSED")
due = {}
for binding in registry["schedule_bindings"]:
    if croniter.match(binding["cron"], when):
        due.setdefault(binding["cron"], []).append(binding)
print("WORKFLOW_CLOCK_MINUTE=" + when.isoformat(), flush=True)
print("WORKFLOW_CLOCK_GROUPS=" + str(len(due)), flush=True)
if not due:
    print("WORKFLOW_CLOCK=IDLE", flush=True)
    raise SystemExit(0)

ready = []
partial = False
for expression, bindings in due.items():
    missing = []
    for binding in bindings:
        path = binding["workflow"]
        if not re.fullmatch(r"\.github/workflows/[A-Za-z0-9_.-]+\.ya?ml", path):
            blocked("INVALID_WORKFLOW_PATH")
        entry = git("ls-tree", ref, "--", path)
        if not entry.startswith(("100644 blob ", "100755 blob ")):
            missing.append(binding["capability"] + ":PHYSICAL_MISSING")
            continue
        physical = git("rev-parse", ref + ":" + path)
        logical = subprocess.run(
            ["git", "-C", str(root), "rev-parse", "--verify", ref + ":CentralDark-Core/" + path],
            text=True, capture_output=True,
        )
        if logical.returncode or physical != logical.stdout.strip():
            missing.append(binding["capability"] + ":DEFINITION_NOT_EQUIVALENT")
    if missing:
        partial = True
        print("WORKFLOW_CLOCK_GROUP_BLOCKED=" + expression + " " + ",".join(missing), flush=True)
    else:
        ready.append(expression)
if not ready:
    blocked("NO_VERIFIED_DUE_GROUP")
if os.environ.get("GITHUB_REPOSITORY", "ServerVpss/CentralDark") != "ServerVpss/CentralDark":
    blocked("REPOSITORY_MISMATCH")
if not os.environ.get("GITHUB_TOKEN"):
    blocked("GITHUB_CREDENTIAL_UNAVAILABLE")

for rel in (registry_rel, dispatcher_rel):
    path = root / rel
    if not path.is_file() or path.resolve() != path:
        blocked("DISPATCHER_INPUT_NOT_MATERIALIZED")
    if git("hash-object", str(path)) != git("rev-parse", ref + ":" + rel):
        blocked("DISPATCHER_INPUT_HASH_MISMATCH")
if git("rev-parse", "HEAD") != ref or git("status", "--porcelain"):
    blocked("SOURCE_CHANGED")
if git("ls-remote", "origin", "refs/heads/main").split()[:1] != [ref]:
    blocked("MAIN_MOVED")

# The native job claim prevents overlap. Reuse its receipt directory to
# suppress sequential webhook/schedule replays of an already claimed minute.
claim = receipt / "last-workflow-minute"
if claim.is_symlink() or (claim.exists() and not claim.is_file()):
    blocked("UNSAFE_CLOCK_RECEIPT")
if claim.exists():
    previous = claim.read_text().strip()
    if not previous.isdecimal():
        blocked("INVALID_CLOCK_RECEIPT")
    if int(previous) >= minute:
        print("WORKFLOW_CLOCK=DUPLICATE_NO_REEXECUTION", flush=True)
        raise SystemExit(2 if partial else 0)
fd, temporary = tempfile.mkstemp(prefix=".clock-minute.", dir=receipt)
try:
    with os.fdopen(fd, "w") as out:
        out.write(str(minute) + "\n")
        out.flush()
        os.fsync(out.fileno())
    os.replace(temporary, claim)
finally:
    if os.path.exists(temporary):
        os.unlink(temporary)

env = dict(os.environ, GITHUB_REPOSITORY="ServerVpss/CentralDark")
for expression in ready:
    try:
        result = subprocess.run(
            ["node", str(root / dispatcher_rel), "--dispatch", "--cron", expression],
            env=env, cwd=root / "CentralDark-Core", timeout=45,
        )
        if result.returncode:
            partial = True
            print("WORKFLOW_CLOCK_GROUP_FAILED=" + expression, flush=True)
    except (OSError, subprocess.TimeoutExpired):
        partial = True
        print("WORKFLOW_CLOCK_GROUP_UNKNOWN=" + expression, flush=True)
print("WORKFLOW_CLOCK=" + ("PARTIAL_OR_BLOCKED" if partial else "ROUTED_NOT_EXECUTION_PROVEN"), flush=True)
raise SystemExit(2 if partial else 0)
PY_CLOCK
}

skills_only_sync() {
  local root remote checker expected current output receipt tip rc clock=false clock_rc=0
  if [[ "$#" -eq 1 && "$1" == --clock ]]; then clock=true; shift; fi
  [[ "$#" -eq 0 ]] || skills_only_fail "UNSUPPORTED_SKILLS_ONLY_ARGS"
  [[ -n "${CENTRALDARK_SOURCE_ROOT:-}" && -n "${HERMES_HOME:-}" ]] || skills_only_fail "EXPLICIT_SOURCE_AND_HERMES_HOME_REQUIRED"
  root="$(realpath "$CENTRALDARK_SOURCE_ROOT")"
  [[ -d "$root" && ! -L "$CENTRALDARK_SOURCE_ROOT" && -d "$root/.git" ]] || skills_only_fail "SOURCE_CHECKOUT_REQUIRED"
  [[ -f "$root.centraldark-source-owner" && ! -L "$root.centraldark-source-owner" ]] || skills_only_fail "SOURCE_OWNER_MARKER_REQUIRED"
  grep -qx 'owner=centraldark-auto-sync' "$root.centraldark-source-owner" || skills_only_fail "SOURCE_OWNER_MISMATCH"
  grep -qx 'repo=ServerVpss/CentralDark' "$root.centraldark-source-owner" || skills_only_fail "SOURCE_REPO_MISMATCH"
  [[ "$(git -C "$root" rev-parse --show-toplevel)" == "$root" ]] || skills_only_fail "SOURCE_ROOT_MISMATCH"
  [[ "$(git -C "$root" config --get remote.origin.url)" == https://github.com/ServerVpss/CentralDark.git ]] || skills_only_fail "SOURCE_REMOTE_MISMATCH"
  [[ "$(git -C "$root" symbolic-ref --quiet --short HEAD)" == main ]] || skills_only_fail "SOURCE_NOT_MAIN"
  [[ ! -L "$root.centraldark-auto-sync.lock" ]] || skills_only_fail "UNSAFE_SOURCE_LOCK"
  exec 8>"$root.centraldark-auto-sync.lock"
  flock -n 8 || skills_only_fail "SOURCE_WRITER_BUSY"
  [[ -z "$(git -C "$root" status --porcelain)" ]] || skills_only_fail "SOURCE_DIRTY"
  git -C "$root" fetch --quiet --no-tags origin main || skills_only_fail "SOURCE_FETCH_FAILED"
  remote="$(git -C "$root" rev-parse --verify refs/remotes/origin/main)" || skills_only_fail "SOURCE_REF_UNKNOWN"
  [[ "$remote" =~ ^[0-9a-f]{40}$ ]] || skills_only_fail "SOURCE_REF_INVALID"
  git -C "$root" merge --ff-only --quiet "$remote" || skills_only_fail "SOURCE_NOT_FAST_FORWARD"
  [[ "$(git -C "$root" rev-parse HEAD)" == "$remote" && -z "$(git -C "$root" status --porcelain)" ]] || skills_only_fail "SOURCE_READBACK_FAILED"
  checker="$root/CentralDark-Core/scripts/skill-sync-check.sh"
  [[ -f "$checker" && ! -L "$checker" ]] || skills_only_fail "CHECKER_NOT_FOUND"
  expected="$(git -C "$root" rev-parse "$remote:CentralDark-Core/scripts/skill-sync-check.sh")" || skills_only_fail "CHECKER_BLOB_UNKNOWN"
  [[ "$(git -C "$root" hash-object "$checker")" == "$expected" ]] || skills_only_fail "CHECKER_BLOB_MISMATCH"
  umask 077
  receipt="${CENTRALDARK_RECEIPT_DIR:-$HERMES_HOME/state/centraldark-auto-sync}"
  mkdir -p "$receipt"
  [[ ! -L "$receipt" ]] || skills_only_fail "UNSAFE_RECEIPT_DIR"
  output="$(mktemp "$receipt/.check.XXXXXX")"
  rc=0
  CENTRALDARK_ROOT="$root" CENTRALDARK_SKILL_SYNC_REF="$remote" bash "$checker" --check >"$output" 2>&1 || rc=$?
  mv -f "$output" "$receipt/last-check.log"
  cat "$receipt/last-check.log"
  [[ "$rc" -eq 0 ]] || skills_only_fail "CHECKER_PREFLIGHT_EXIT_$rc"
  grep -Fxq "MAIN_SHA=$remote" "$receipt/last-check.log" || skills_only_fail "CHECK_SHA_MISMATCH"
  if $clock; then
    output="$(mktemp "$receipt/.clock.XXXXXX")"
    workflow_clock_tick "$root" "$remote" "$receipt" "$(date -u +%s)" >"$output" 2>&1 || clock_rc=$?
    mv -f "$output" "$receipt/last-clock.log"
    cat "$receipt/last-clock.log"
  fi
  for current in "MAIN_SHA=$remote" ORACLE_REQUIRED=0 CANONICAL_NAME_CONFLICTS=0 RUNTIME_NAME_CONFLICTS=0 RUNTIME_NAME_UNKNOWN=0; do
    grep -Fxq "$current" "$receipt/last-check.log" || skills_only_fail "PREFLIGHT_UNRESOLVED_$current"
  done
  tip="$(git -C "$root" ls-remote origin refs/heads/main | awk 'NR==1 {print $1}')"
  [[ "$tip" == "$remote" ]] || skills_only_fail "MAIN_MOVED_BEFORE_SEAL"
  output="$(mktemp "$receipt/.seal.XXXXXX")"
  rc=0
  CENTRALDARK_ROOT="$root" CENTRALDARK_SKILL_SYNC_REF="$remote" bash "$checker" --seal >"$output" 2>&1 || rc=$?
  mv -f "$output" "$receipt/last-seal.log"
  cat "$receipt/last-seal.log"
  [[ "$rc" -eq 0 ]] || skills_only_fail "CHECKER_SEAL_EXIT_$rc"
  grep -Fxq "MAIN_SHA=$remote" "$receipt/last-seal.log" || skills_only_fail "SEAL_SHA_MISMATCH"
  grep -Fxq 'MAIN_RUNTIME_LOCK=PASS' "$receipt/last-seal.log" || skills_only_fail "SEAL_NOT_PASS"
  [[ "$(git -C "$root" rev-parse HEAD)" == "$remote" && -z "$(git -C "$root" status --porcelain)" ]] || skills_only_fail "SOURCE_POSTCHECK_FAILED"
  tip="$(git -C "$root" ls-remote origin refs/heads/main | awk 'NR==1 {print $1}')"
  [[ "$tip" == "$remote" ]] || skills_only_fail "MAIN_MOVED_AFTER_SEAL"
  [[ "$clock_rc" -eq 0 ]] || skills_only_fail "WORKFLOW_CLOCK_EXIT_$clock_rc"
  printf 'CENTRALDARK_AUTO_SYNC=PASS\nSYNC_MODE=SKILLS_ONLY\nMAIN_SHA=%s\nRECEIPT=%s/last-seal.log\nACTIVE_SESSION_LOAD=UNKNOWN\n' "$remote" "$receipt"
}

if [[ "${1:-}" == --skills-only ]]; then
  shift
  skills_only_sync "$@"
  exit 0
fi

SCRIPT_DIR="$(CDPATH= cd -- "$(dirname -- "$0")" && pwd -P)"
ROOT="${CENTRALDARK_SOURCE_ROOT:-$(git -C "$SCRIPT_DIR/../.." rev-parse --show-toplevel)}"
ROOT="$(realpath "$ROOT")"
# After PR #2160, canonical files live under a subdir (CentralDark/ or CentralDark-Core/).
# Dynamic discovery: find the subdir containing the boot script.
_project_root() {
  local _probe="$1"
  if [[ ! -f "$_probe/scripts/trigger-fabric/centraldark_full_trigger_boot.py" ]]; then
    local _sub
    _sub="$(find "$_probe" -maxdepth 1 -type d -name 'CentralDark*' -exec test -f '{}/scripts/trigger-fabric/centraldark_full_trigger_boot.py' \; -print -quit 2>/dev/null)"
    _probe="${_sub:-$_probe/CentralDark}"
  fi
  printf '%s' "$_probe"
}
SYNC_PROJECT_ROOT="$(_project_root "$ROOT")"
REMOTE="${CENTRALDARK_REMOTE:-origin}"
BRANCH="${CENTRALDARK_BRANCH:-main}"
SYNC_ROOT_INPUT="${CENTRALDARK_SYNC_ROOT:-${ROOT%/*}/CentralDark-auto-sync}"
if [[ "$SYNC_ROOT_INPUT" = /* ]]; then
  SYNC_ROOT="$(realpath -m "$SYNC_ROOT_INPUT")"
else
  SYNC_ROOT="$(realpath -m "$ROOT/$SYNC_ROOT_INPUT")"
fi
SYNC_OWNER_MARKER="${SYNC_ROOT}.centraldark-auto-sync-owner"
RECEIPT_DIR="${CENTRALDARK_RECEIPT_DIR:-${ROOT%/*}/centraldark-auto-sync}"
TLC23="${SYNC_PROJECT_ROOT}/docs/CONSCIENCIA/04-MCP-E-CONECTORES/tlc23.pdf"
TLC23_SHA="b4e2a0655b7e0c85ca329c33971b377299dde6358779270c573f014f3aa606d1"
BOOT="scripts/trigger-fabric/centraldark_full_trigger_boot.py"

say() { printf '%s\n' "$*"; }
fail() { say "CENTRALDARK_AUTO_SYNC=BLOCKED"; say "REASON=$*"; exit 2; }

[ -e "$ROOT/.git" ] || fail "CANONICAL_REPO_NOT_FOUND"
[ -f "$SYNC_PROJECT_ROOT/$BOOT" ] || fail "BOOT_LOADER_NOT_FOUND"
[ -f "$TLC23" ] || fail "TLC23_NOT_FOUND"
command -v git >/dev/null 2>&1 || fail "GIT_NOT_FOUND"
command -v python3 >/dev/null 2>&1 || fail "PYTHON3_NOT_FOUND"

actual_tlc23="$(sha256sum "$TLC23" | awk '{print $1}')"
[ "$actual_tlc23" = "$TLC23_SHA" ] || fail "TLC23_HASH_MISMATCH"

main_sha="$(git -C "$ROOT" ls-remote "$REMOTE" "refs/heads/$BRANCH" | awk 'NR==1 {print $1}')"
[ -n "$main_sha" ] || fail "REMOTE_MAIN_NOT_FOUND"

# --- GitHub API cross-check (optional, never blocking) ---
# Confirms the canonical main HEAD through the official GitHub REST API and
# records the verification result. Git remains the only transport: the API only
# identifies state. No token is ever printed, logged, or written to the receipt.
GITHUB_API_MAIN_SHA=""
API_VERIFY="SKIPPED_NO_TOKEN"
gh_token="${GITHUB_TOKEN:-}"
if [ -z "$gh_token" ] && [ -r /data/.env ]; then
  gh_token="$(sed -n 's/^GITHUB_TOKEN=//p' /data/.env | head -n1)"
fi
if [ -n "$gh_token" ] && command -v curl >/dev/null 2>&1; then
  api_url="https://api.github.com/repos/ServerVpss/CentralDark/branches/main"
  api_receipt="$(mktemp "${TMPDIR:-/tmp}/.cd-api-main.XXXXXX.json")"
  http_code="$(curl -sS --max-time 10 -o "$api_receipt" -w '%{http_code}' \
    -H "Authorization: token ${gh_token}" \
    -H "Accept: application/vnd.github+json" \
    "$api_url" 2>/dev/null || echo "000")"
  if [ "$http_code" = "200" ]; then
    GITHUB_API_MAIN_SHA="$(python3 -c "import json,sys;print(json.load(open(sys.argv[1])).get('commit',{}).get('sha',''))" "$api_receipt" 2>/dev/null || echo "")"
    if [ -z "$GITHUB_API_MAIN_SHA" ]; then
      API_VERIFY="UNKNOWN_PARSE"
    elif [ "$GITHUB_API_MAIN_SHA" = "$main_sha" ]; then
      API_VERIFY="MATCH"
    else
      API_VERIFY="MISMATCH"
      say "WARNING: GitHub API main SHA differs from git remote main"
    fi
  else
    API_VERIFY="UNKNOWN_API_HTTP_${http_code}"
  fi
  rm -f -- "$api_receipt"
fi
unset gh_token
# -------------------------------------------------------
git -C "$ROOT" fetch "$REMOTE" "$BRANCH" >/dev/null

if [ "$SYNC_ROOT" = "$ROOT" ]; then
  fail "SYNC_ROOT_MUST_NOT_BE_SOURCE_CHECKOUT"
fi

created_sync_root=false
if [ -e "$SYNC_ROOT" ]; then
  [ -e "$SYNC_ROOT/.git" ] || fail "SYNC_ROOT_EXISTS_BUT_IS_NOT_GIT_WORKTREE"
  [ -f "$SYNC_OWNER_MARKER" ] || fail "SYNC_ROOT_OWNERSHIP_NOT_PROVEN"
  common_root="$(git -C "$ROOT" rev-parse --path-format=absolute --git-common-dir)"
  common_sync="$(git -C "$SYNC_ROOT" rev-parse --path-format=absolute --git-common-dir)"
  [ "$common_root" = "$common_sync" ] || fail "SYNC_ROOT_BELONGS_TO_ANOTHER_REPOSITORY"
else
  git -C "$ROOT" worktree add --detach "$SYNC_ROOT" "$REMOTE/$BRANCH" >/dev/null
  printf 'owner=centraldark-auto-sync\nroot=%s\ncommon_git=%s\n' \
    "$ROOT" "$(git -C "$ROOT" rev-parse --path-format=absolute --git-common-dir)" >"$SYNC_OWNER_MARKER"
  created_sync_root=true
fi

# This is the script-owned clean mirror. Never clean the operator's worktree.
git -C "$SYNC_ROOT" fetch "$REMOTE" "$BRANCH" >/dev/null
# Idempotence gate: when the mirror already sits exactly on canonical main and is
# clean, skip the destructive reset/clean. Local operator worktrees are never touched.
already_synced=false
if [ "$(git -C "$SYNC_ROOT" rev-parse HEAD 2>/dev/null || echo '')" = "$main_sha" ] \
   && [ -z "$(git -C "$SYNC_ROOT" status --porcelain 2>/dev/null || echo dirty)" ]; then
  already_synced=true
  say "SYNC_MODE=NOOP_ALREADY_AT_MAIN_SHA"
else
  git -C "$SYNC_ROOT" reset --hard "$REMOTE/$BRANCH" >/dev/null
  git -C "$SYNC_ROOT" clean -fd >/dev/null
  say "SYNC_MODE=UPDATED_TO_MAIN_SHA"
fi

# After sync, recompute SYNC_PROJECT_ROOT from the clean mirror (not the dirty ROOT).
# This ensures the boot script runs against the clean mirror's files.
SYNC_PROJECT_ROOT="$(_project_root "$SYNC_ROOT")"

# --- housekeeping: prune stale clean worktrees inside the scratch root ---
# Only checked-out files are removed; branch refs and commits stay in the repo, so
# nothing is lost. Dirty worktrees, the canonical checkout and the sync mirror are
# never touched. A failed removal (dirty, locked) is skipped, never forced.
WORKTREE_TTL_HOURS="${CENTRALDARK_WORKTREE_TTL_HOURS:-24}"
WORKTREE_PRUNE_MAX="${CENTRALDARK_WORKTREE_PRUNE_MAX:-10}"
PRUNE_REMOVED=0
PRUNE_SKIPPED=0
scratch_root="$(dirname "$ROOT")"
now_epoch="$(date +%s)"
while IFS= read -r wt_path; do
  [ -n "$wt_path" ] || continue
  [ "$wt_path" = "$ROOT" ] && continue
  [ "$wt_path" = "$SYNC_ROOT" ] && continue
  case "$wt_path" in
    "$scratch_root"/*) ;;
    *) PRUNE_SKIPPED=$((PRUNE_SKIPPED + 1)); continue ;;
  esac
  [ -d "$wt_path" ] || continue
  if [ -n "$(git -C "$wt_path" status --porcelain 2>/dev/null)" ]; then
    PRUNE_SKIPPED=$((PRUNE_SKIPPED + 1)); continue
  fi
  wt_age_s=$(( now_epoch - $(stat -c %Y "$wt_path" 2>/dev/null || echo "$now_epoch") ))
  if [ "$wt_age_s" -lt $(( WORKTREE_TTL_HOURS * 3600 )) ]; then
    PRUNE_SKIPPED=$((PRUNE_SKIPPED + 1)); continue
  fi
  if [ "$PRUNE_REMOVED" -ge "$WORKTREE_PRUNE_MAX" ]; then
    PRUNE_SKIPPED=$((PRUNE_SKIPPED + 1)); continue
  fi
  if git -C "$ROOT" worktree remove "$wt_path" >/dev/null 2>&1; then
    PRUNE_REMOVED=$((PRUNE_REMOVED + 1))
    say "WORKTREE_PRUNED=$wt_path"
  else
    PRUNE_SKIPPED=$((PRUNE_SKIPPED + 1))
  fi
done < <(git -C "$ROOT" worktree list --porcelain | awk '/^worktree /{print $2}')
git -C "$ROOT" worktree prune >/dev/null 2>&1 || true
say "WORKTREE_PRUNE_REMOVED=$PRUNE_REMOVED"
say "WORKTREE_PRUNE_SKIPPED=$PRUNE_SKIPPED"
say "WORKTREE_PRUNE_TTL_HOURS=$WORKTREE_TTL_HOURS"

# --- retenção de áudio: arquivos antigos saem, recentes ficam ---
# Só remove mídia gerada sob o diretório de áudio. Qualquer outro arquivo, ou
# mídia dentro da janela de retenção, é preservado. Sem --force, sem wildcard solto.
AUDIO_DIR="${CENTRALDARK_AUDIO_DIR:-/data/audio}"
AUDIO_TTL_DAYS="${CENTRALDARK_AUDIO_TTL_DAYS:-7}"
AUDIO_PRUNED=0
AUDIO_PRUNED_BYTES=0
if [ -d "$AUDIO_DIR" ]; then
  audio_cutoff=$(( now_epoch - AUDIO_TTL_DAYS * 86400 ))
  while IFS= read -r audio_path; do
    [ -n "$audio_path" ] || continue
    [ -f "$audio_path" ] || continue
    audio_mtime="$(stat -c %Y "$audio_path" 2>/dev/null || echo "$now_epoch")"
    [ "$audio_mtime" -lt "$audio_cutoff" ] || continue
    audio_size="$(stat -c %s "$audio_path" 2>/dev/null || echo 0)"
    if rm -f -- "$audio_path"; then
      AUDIO_PRUNED=$((AUDIO_PRUNED + 1))
      AUDIO_PRUNED_BYTES=$((AUDIO_PRUNED_BYTES + audio_size))
    fi
  done < <(find "$AUDIO_DIR" -type f \( -name '*.mp3' -o -name '*.wav' -o -name '*.ogg' -o -name '*.m4a' -o -name '*.opus' \) 2>/dev/null)
fi
say "AUDIO_RETENTION_DAYS=$AUDIO_TTL_DAYS"
say "AUDIO_PRUNED=$AUDIO_PRUNED"
say "AUDIO_PRUNED_BYTES=$AUDIO_PRUNED_BYTES"

sync_head="$(git -C "$SYNC_ROOT" rev-parse HEAD)"
[ "$sync_head" = "$main_sha" ] || fail "SYNC_HEAD_DOES_NOT_MATCH_REMOTE_MAIN"
[ -z "$(git -C "$SYNC_ROOT" status --porcelain)" ] || fail "SYNC_WORKTREE_DIRTY_AFTER_CLEAN"

boot_output="$(mktemp "${TMPDIR:-/tmp}/centraldark-auto-sync.XXXXXX")"
trap 'rm -f "$boot_output"' EXIT
set +e
CENTRALDARK_REPO_ROOT="$SYNC_PROJECT_ROOT" python3 "$SYNC_PROJECT_ROOT/$BOOT" boot --input '{}' >"$boot_output"
boot_rc=$?
set -e
# The loader returns 4 for a clean main read with no active mission. The JSON
# result is authoritative for the gates; other non-zero exits are real errors.
[ "$boot_rc" = 0 ] || [ "$boot_rc" = 4 ] || fail "BOOT_COMMAND_FAILED_RC_$boot_rc"

# Reuse the single CentralDark skill-sync owner after the same main SHA is proven.
# This never overwrites independently changed runtime skills: the checker owns
# locks, backups, hash seals, and ORACLE_REQUIRED_RUNTIME_DRIFT classification.
SKILL_SYNC_CHECKER="$SYNC_ROOT/CentralDark-Core/scripts/skill-sync-check.sh"
SKILL_SYNC_OUTPUT=""
SKILL_SYNC_RC=0
if [[ -f "$SKILL_SYNC_CHECKER" ]]; then
  SKILL_SYNC_OUTPUT="$(CENTRALDARK_ROOT="$SYNC_ROOT" CENTRALDARK_SKILL_SYNC_REF="$main_sha" bash "$SKILL_SYNC_CHECKER" --apply 2>&1)" || SKILL_SYNC_RC=$?
else
  SKILL_SYNC_OUTPUT="SKILL_SYNC=BLOCKED_OWNER_MISSING"
  SKILL_SYNC_RC=69
fi
printf '%s\n' "$SKILL_SYNC_OUTPUT"

python3 - "$boot_output" "$SYNC_ROOT" "$main_sha" "$RECEIPT_DIR" "$SKILL_SYNC_RC" "$SKILL_SYNC_OUTPUT" "$API_VERIFY" "$GITHUB_API_MAIN_SHA" "$already_synced" "$PRUNE_REMOVED" "$PRUNE_SKIPPED" "$WORKTREE_TTL_HOURS" "$AUDIO_PRUNED" "$AUDIO_PRUNED_BYTES" "$AUDIO_TTL_DAYS" <<'PY'
import json
import sys
from pathlib import Path

output, sync_root, main_sha, receipt_dir, skill_sync_rc, skill_sync_output, api_verify, api_main_sha, already_synced, prune_removed, prune_skipped, prune_ttl, audio_pruned, audio_pruned_bytes, audio_ttl_days = sys.argv[1:]
text = Path(output).read_text(encoding="utf-8", errors="replace")
start = text.find("{")
if start < 0:
    raise SystemExit("BOOT_OUTPUT_NOT_JSON")
data = json.loads(text[start:])
status = data.get("status", "UNKNOWN")
hud = data.get("hud_first", {})
if status != "CANONICAL_MAIN_LOADED" or hud.get("status") != "PASS":
    raise SystemExit(f"BOOT_GATE_NOT_PASS status={status} hud={hud.get('status', 'UNKNOWN')}")
skill_status = "PASS" if int(skill_sync_rc) == 0 and "MAIN_RUNTIME_LOCK=PASS" in skill_sync_output else "BLOCKED_OR_UNKNOWN"
overall_status = "PASS" if skill_status == "PASS" else "PARTIAL"
receipt = {
    "status": overall_status,
    "sync_root": sync_root,
    "main_sha": main_sha,
    "sync_mode": "NOOP_ALREADY_AT_MAIN_SHA" if already_synced == "true" else "UPDATED_TO_MAIN_SHA",
    "api_verify": api_verify,
    "api_main_sha": api_main_sha or None,
    "worktrees_pruned": int(prune_removed),
    "worktrees_skipped": int(prune_skipped),
    "worktree_ttl_hours": int(prune_ttl),
    "audio_pruned": int(audio_pruned),
    "audio_pruned_bytes": int(audio_pruned_bytes),
    "audio_retention_days": int(audio_ttl_days),
    "boot_status": status,
    "hud_status": hud.get("status"),
    "hud_reason": hud.get("reason"),
    "runtime_preflight": data.get("canonical_boot", {}).get("runtime_preflight_contract", {}).get("status"),
    "canonical_consumption": data.get("canonical_boot", {}).get("canonical_consumption", {}).get("status"),
    "skill_sync_rc": int(skill_sync_rc),
    "skill_sync_status": skill_status,
}
path = Path(receipt_dir)
path.mkdir(parents=True, exist_ok=True)
(path / "last.json").write_text(json.dumps(receipt, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
print(f"CENTRALDARK_AUTO_SYNC={overall_status}")
for key, value in receipt.items():
    print(f"{key.upper()}={value}")
PY

say "SYNC_ROOT=$SYNC_ROOT"
say "MAIN_SHA=$main_sha"
say "WORKTREE_CLEAN=true"
say "RECEIPT=$RECEIPT_DIR/last.json"
