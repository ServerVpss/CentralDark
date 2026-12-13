#!/usr/bin/env bash
# CENTRALDARK Auto-Sync: existing owner; cron every 5 minutes.
# Fail closed on dirty/divergent/non-main checkouts. No stash, rebase, reset or force.
# MVP manual: --manual prints readback; --restart-service NAME is strictly optional and owner-scoped.
set -euo pipefail

MANUAL=0
PRINT_RESOLVED_ROOT=0
RESTART_SERVICE=""
TARGET_SHA=""
while [[ $# -gt 0 ]]; do
  case "$1" in
    --manual) MANUAL=1; shift ;;
    --print-resolved-root) PRINT_RESOLVED_ROOT=1; shift ;;
    --target-sha)
      [[ $# -ge 2 && "$2" =~ ^[0-9a-f]{40}$ && "$2" != 0000000000000000000000000000000000000000 && -z "$TARGET_SHA" ]] || { echo "TARGET_SHA_INVALID" >&2; exit 64; }
      TARGET_SHA="$2"; shift 2 ;;
    --restart-service)
      [[ $# -ge 2 && -n "${2:-}" ]] || { echo "USAGE: --restart-service NAME" >&2; exit 64; }
      RESTART_SERVICE="$2"; MANUAL=1; shift 2 ;;
    *) echo "UNKNOWN_OPTION=$1 (use --manual | --print-resolved-root | --restart-service NAME)" >&2; exit 64 ;;
  esac
done

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd -P)"
CORE_ROOT="$(cd "$SCRIPT_DIR/../.." && pwd -P)"
DISCOVERED_REPO="$(cd "$CORE_ROOT/.." && pwd -P)"

is_centraldark_root() {
  local candidate="$1"
  [[ -e "$candidate/.git" && -d "$candidate/agent" && -d "$candidate/gateway" && \
     -d "$candidate/tools" && -d "$candidate/plugins" && -d "$candidate/apps" && \
     -d "$candidate/CentralDark-Core" ]]
}

resolve_repo_root() {
  local configured="" candidate=""
  for configured in "${CENTRALDARK_REPO_ROOT:-}" "${VPS_REPO_PATH:-}"; do
    [[ -n "$configured" && "${configured,,}" != "auto" ]] || continue
    if [[ "$configured" == /* ]]; then
      candidate="$configured"
    else
      candidate="$DISCOVERED_REPO/$configured"
    fi
    if [[ -d "$candidate" ]]; then
      candidate="$(cd "$candidate" && pwd -P)"
      [[ "$(basename "$candidate")" != "CentralDark-Core" ]] || candidate="$(cd "$candidate/.." && pwd -P)"
      if is_centraldark_root "$candidate"; then
        printf '%s\n' "$candidate"
        return 0
      fi
    fi
  done
  if is_centraldark_root "$DISCOVERED_REPO"; then
    printf '%s\n' "$DISCOVERED_REPO"
    return 0
  fi
  return 1
}

REPO="$(resolve_repo_root)" || { echo "CENTRALDARK_REPO_ROOT_NOT_FOUND" >&2; exit 2; }
if [[ "$PRINT_RESOLVED_ROOT" -eq 1 ]]; then
  printf '%s\n' "$REPO"
  exit 0
fi
LOG="$REPO/logs/auto-sync.log"
mkdir -p "$(dirname "$LOG")"
# O lock pertence a este checkout, mas fica no diretório de runtime já ignorado.
# Assim dois checkouts não competem e o mecanismo não suja o Git.
LOCKFILE="$REPO/logs/.auto-sync.lock"

exec 200>"$LOCKFILE"
flock -n 200 || { printf '%s [SKIP] owner lock busy\n' "$(date -u +%FT%TZ)" >> "$LOG"; [[ -z "$TARGET_SHA" ]] && exit 0; exit 75; }
cd "$REPO"

STATUS="$REPO/logs/auto-sync-status.json"

log() {
  if [[ "$MANUAL" -eq 1 ]]; then
    printf '%s [%s] %s\n' "$(date -u +%FT%TZ)" "$1" "$2" | tee -a "$LOG"
  else
    printf '%s [%s] %s\n' "$(date -u +%FT%TZ)" "$1" "$2" >> "$LOG"
  fi
}
# Alimenta o coração (operational-telemetry F1_GIT): um arquivo, sobrescrito a cada ciclo.
status() {
  mkdir -p "$REPO/logs" 2>/dev/null || return 0
  python3 - "$STATUS" "$1" "$2" "$(git rev-parse --verify HEAD 2>/dev/null || true)" \
    "$(git rev-parse --verify refs/remotes/origin/main 2>/dev/null || true)" \
    "$(git symbolic-ref --quiet --short HEAD 2>/dev/null || echo DETACHED)" <<'PY' 2>/dev/null || true
import json, os, sys, datetime
path, result, reason, head, origin, branch = sys.argv[1:7]
tmp = path + ".tmp"
with open(tmp, "w") as f:
    json.dump({"schema": "centraldark.auto-sync-status.v1", "t": datetime.datetime.now(datetime.timezone.utc).isoformat(),
               "result": result, "reason": reason, "head": head, "origin_main": origin, "branch": branch,
               "owner": "scripts/vps/auto-sync-main.sh", "runtime_deploy": "UNKNOWN"}, f)
os.replace(tmp, path)
PY
}
blocked() { log "BLOCKED" "$1"; status "BLOCKED" "$1"; exit 2; }

# Only a named service whose ACTIVE unit consumes this exact checkout can be
# restarted. Separate MCP runtime (/root/CentralDark_MCP_RUNTIME) is NOT touched
# by git fast-forward and must never be marked as synchronized by a restart.
restart_if_needed() {
  local from="$1" to="$2"
  [[ -n "$RESTART_SERVICE" ]] || return 0
  local prefix="" unit="" active=""
  case "$RESTART_SERVICE" in
    centraldark-native-mcp-http.service) prefix="CentralDark-Core/apps/modulos/mcp/" ;;
    hermes-gateway.service) prefix="CentralDark-Core/apps/modulos/HERMES-CORE/" ;;
    *) log "BLOCKED" "RESTART_SERVICE_NOT_ALLOWLISTED name=$RESTART_SERVICE"; return 3 ;;
  esac
  if [[ "$from" == "$to" ]]; then
    log "SKIP" "RESTART_NOT_NEEDED main unchanged; service=$RESTART_SERVICE"
    return 0
  fi
  if ! git diff --name-only "$from" "$to" | grep -q "^$prefix"; then
    log "SKIP" "RESTART_NOT_NEEDED no service-owned source delta; service=$RESTART_SERVICE"
    return 0
  fi
  if ! command -v systemctl >/dev/null 2>&1; then
    log "BLOCKED" "SYSTEMCTL_UNAVAILABLE service=$RESTART_SERVICE"
    return 3
  fi
  unit="$(systemctl show "$RESTART_SERVICE" --property=ExecStart --property=WorkingDirectory --no-pager 2>/dev/null)" || {
    log "BLOCKED" "SERVICE_UNIT_READ_FAILED service=$RESTART_SERVICE"
    return 3
  }
  if [[ "$unit" != *"$REPO/"* && "$unit" != *"WorkingDirectory=$REPO"* ]]; then
    log "BLOCKED" "SERVICE_SOURCE_OUTSIDE_CHECKOUT service=$RESTART_SERVICE; CHECKOUT_SYNC_ONLY; RUNTIME_UNKNOWN"
    return 3
  fi
  if ! systemctl restart "$RESTART_SERVICE"; then
    log "BLOCKED" "SERVICE_RESTART_FAILED service=$RESTART_SERVICE"
    return 3
  fi
  if ! systemctl is-active --quiet "$RESTART_SERVICE"; then
    log "BLOCKED" "SERVICE_NOT_ACTIVE_AFTER_RESTART service=$RESTART_SERVICE"
    return 3
  fi
  log "OK" "SERVICE_RESTART_SCOPED_PASS service=$RESTART_SERVICE; HEALTH_E2E_UNKNOWN"
}

# Existing Hermes skill-sync owner: when canonical main advances an opted-in skill,
# reconcile main -> ~/.hermes/skills through its hash/backup/one-writer gates.
# Never use a PR HEAD, modify approvals config, or bypass dirty-checkout fail-close.
sync_hermes_skills_on_main_delta() {
  local from="$1" to="$2" checker="$REPO/CentralDark-Core/scripts/skill-sync-check.sh"
  local diff_rc=0 result=""
  [[ "$from" != "$to" ]] || return 0
  if git diff --quiet "$from" "$to" -- CentralDark-Core/.agents/skills/ CentralDark-Core/scripts/skill-sync-check.sh; then
    return 0
  else
    diff_rc=$?
    if [[ "$diff_rc" -ne 1 ]]; then
      log "SKILL_SYNC_UNKNOWN" "diff_unavailable main=$to"
      return 0
    fi
  fi
  [[ -f "$checker" ]] || {
    log "SKILL_SYNC_UNKNOWN" "owner_missing=scripts/skill-sync-check.sh main=$to"
    return 0
  }
  # Pin both the checked-out tree and skill-sync source to the SAME promoted SHA.
  if [[ "$(git rev-parse --verify HEAD)" != "$to" ]] ||
     [[ "$(git symbolic-ref --quiet --short HEAD)" != "main" ]]; then
    log "SKILL_SYNC_BLOCKED" "checkout_not_at_promoted_main expected=$to"
    return 0
  fi
  if result="$(CENTRALDARK_ROOT="$REPO" CENTRALDARK_SKILL_SYNC_REF="$to" bash "$checker" --apply 2>&1)"; then
    if grep -qx 'MAIN_RUNTIME_LOCK=PASS' <<<"$result"; then
      log "SKILL_SYNC_PASS" "main=$to owner=scripts/skill-sync-check.sh; SKILL_LOADED_IN_ACTIVE_SESSION=UNKNOWN"
    else
      log "SKILL_SYNC_PARTIAL" "main=$to owner=scripts/skill-sync-check.sh; ORACLE_REQUIRED_OR_UNKNOWN; SKILL_LOADED_IN_ACTIVE_SESSION=UNKNOWN"
    fi
  else
    local rc=$?
    log "SKILL_SYNC_BLOCKED" "main=$to owner=scripts/skill-sync-check.sh exit=$rc; no_forced_overwrite"
  fi
}

run_pulse() {
  local pulse="${CENTRALDARK_MAIN_PULSE_RECONCILER:-$REPO/scripts/vps/main-pulse-reconciler.sh}"
  [[ -x "$pulse" ]] || { log "PULSE_UNKNOWN" "owner_missing path=$pulse"; return 0; }
  if "$pulse" --source "${1:-}" --trigger auto-sync >>"$LOG" 2>&1; then
    log "PULSE_PASS" "owner=$pulse"
  else
    local rc=$?
    log "PULSE_UNKNOWN" "owner=$pulse exit=$rc; CHECKOUT_SYNC_REMAINS_PASS"
  fi
}

branch=$(git symbolic-ref --quiet --short HEAD) || blocked "detached HEAD; no checkout mutation"
before=$(git rev-parse --verify HEAD) || blocked "HEAD unavailable"
# Tracked edits belong to another writer and remain fail-closed.
# Source-only bridge for active Forge branches. Fetches ONLY Git refs/objects; it
# does not check out, merge, stage, deploy, restart or run the main-pulse microdeploy.
# The canonical scratch worktree belongs exclusively to main-pinned-microdeploy
# (which resets/cleans it) and must never become a persistent sync checkout.
if [[ "$branch" != "main" ]]; then
  [[ -z "$TARGET_SHA" ]] || blocked "TARGET_REQUIRES_MAIN; branch=$branch"
  tracked_count="$(git status --porcelain=v1 --untracked-files=no | wc -l | tr -d '[:space:]')"
  if ! git fetch --quiet origin main; then
    blocked "SOURCE_FETCH_FAILED; branch=$branch preserved; HEAD=$before"
  fi
  remote="$(git rev-parse --verify refs/remotes/origin/main)" ||
    blocked "SOURCE_REF_UNKNOWN; branch=$branch preserved; HEAD=$before"
  [[ "$remote" =~ ^[0-9a-f]{40}$ ]] ||
    blocked "SOURCE_REF_INVALID; branch=$branch preserved; HEAD=$before"
  [[ "$(git rev-parse --verify HEAD)" == "$before" ]] ||
    blocked "ACTIVE_HEAD_MOVED_DURING_SOURCE_FETCH; no checkout mutation"
  log "SOURCE_ONLY" "REMOTE_MAIN_FETCH_PASS sha=$remote; branch=$branch head=$before tracked_count=$tracked_count; CHECKOUT_PRESERVED=YES; RUNTIME_DEPLOY=UNKNOWN"
  status "PARTIAL" "SOURCE_REF_SYNC_PASS; ACTIVE_BRANCH_PRESERVED=$branch; CHECKOUT_SYNC=BLOCKED; RUNTIME_DEPLOY=UNKNOWN"
  exit 0
fi
[[ -z "$(git status --porcelain --untracked-files=no)" ]] || blocked "tracked changes owned elsewhere; HEAD=$before"
# A webhook event cannot authorize a different revision.
if [[ -n "$TARGET_SHA" ]]; then
  git fetch --quiet origin main || blocked "TARGET_FETCH_FAILED"
  pinned_remote="$(git rev-parse --verify refs/remotes/origin/main)" || blocked "TARGET_REF_UNKNOWN"
  [[ "$pinned_remote" == "$TARGET_SHA" ]] || blocked "TARGET_SHA_MISMATCH expected=$TARGET_SHA actual=$pinned_remote"
fi

# Preserve untracked runtime scopes with the existing TSV manifest. NUL Git
# records preserve spaces and literal names; TSV-incompatible paths fail closed.
# A per-directory in-progress marker lets the same restore routine recover a
# process interruption. Historical backups without the marker are left alone.
PRESERVE_ROOT="$(dirname "$REPO")/$(basename "$REPO")-preserve"
PRESERVE_DIR=""
path_exists() { [[ -e "$1" || -L "$1" ]]; }
manifest_path_ok() {
  local rel="$1"
  [[ -n "$rel" && "$rel" != /* && "$rel" != *$'\t'* && "$rel" != *$'\n'* && "$rel" != *$'\r'* ]] || return 1
  case "/$rel/" in */../*|*/./*|*//*|*/.git/*) return 1 ;; esac
}
same_parent() {
  local parent="$1" resolved
  resolved="$(realpath -m -- "$parent")" || return 1
  [[ "$resolved" == "$parent" ]]
}
restore_untracked() {
  local dir="$1" manifest="$1/MANIFEST.tsv" marker="$1/.in-progress"
  local line rel saved parent i rc
  local -a rows=()
  [[ -d "$dir" && ! -L "$dir" && -f "$manifest" && ! -L "$manifest" && -f "$marker" && ! -L "$marker" ]] || return 1
  same_parent "$dir/untracked" || return 1
  mapfile -t rows < "$manifest" || return 1
  # Validate the complete journal before moving anything, including recovery.
  for line in "${rows[@]}"; do
    [[ "$line" == *$'\t'* ]] || return 1
    rel="${line%%$'\t'*}"; saved="${line#*$'\t'}"
    manifest_path_ok "$rel" && [[ "$saved" == "$dir/untracked/$rel" ]] || return 1
    same_parent "$(dirname "$saved")" || return 1
  done
  for ((i=${#rows[@]}-1; i>=0; i--)); do
    line="${rows[i]}"; rel="${line%%$'\t'*}"; saved="${line#*$'\t'}"
    if ! path_exists "$saved"; then
      path_exists "$REPO/$rel" || return 1
      continue
    fi
    if git --literal-pathspecs ls-files --error-unmatch -- "$rel" >/dev/null 2>&1; then
      log "PRESERVED" "untracked path became tracked; left backup=$saved path=$rel" || return 1
      continue
    else
      rc=$?
      [[ "$rc" -eq 1 ]] || return 1
    fi
    parent="$(dirname "$REPO/$rel")"
    if path_exists "$REPO/$rel" || ! same_parent "$parent"; then
      log "PRESERVED" "restore collision or unsafe parent; left backup=$saved path=$rel" || return 1
      continue
    fi
    mkdir -p -- "$parent" || return 1
    mv -nT -- "$saved" "$REPO/$rel" || return 1
    if path_exists "$saved"; then
      log "PRESERVED" "restore collision; left backup=$saved path=$rel" || return 1
    else
      path_exists "$REPO/$rel" || return 1
    fi
  done
  rm -f -- "$marker" || return 1
}
finish_preservation() {
  local rc=$?
  trap - EXIT
  if [[ -n "$PRESERVE_DIR" ]] && path_exists "$PRESERVE_DIR/.in-progress"; then
    if ! restore_untracked "$PRESERVE_DIR"; then
      log "BLOCKED" "PRESERVATION_RESTORE_FAILED dir=$PRESERVE_DIR" || true
      status "BLOCKED" "PRESERVATION_RESTORE_FAILED"
      rc=2
    fi
  fi
  exit "$rc"
}
[[ "$PRESERVE_ROOT" != *$'\t'* && "$PRESERVE_ROOT" != *$'\n'* && "$PRESERVE_ROOT" != *$'\r'* ]] ||
  blocked "PRESERVATION_UNSUPPORTED_ROOT"
same_parent "$PRESERVE_ROOT" || blocked "PRESERVATION_UNSAFE_ROOT"
if [[ -d "$PRESERVE_ROOT" ]]; then
  for prior in "$PRESERVE_ROOT"/auto-sync-untracked-*; do
    path_exists "$prior/.in-progress" || continue
    restore_untracked "$prior" || blocked "PRESERVATION_RECOVERY_REQUIRED dir=$prior"
    log "RECOVERED" "interrupted preservation journal reconciled dir=$prior"
  done
fi

# Preflight every record before moving any current untracked path. Capture the
# exit status of git itself, not just that of a process-substitution consumer.
status_file="$(mktemp "$REPO/logs/.auto-sync-untracked.XXXXXX")" || blocked "PRESERVATION_LIST_FAILED"
if ! git status --porcelain=v1 -z --untracked-files=normal > "$status_file"; then
  rm -f -- "$status_file"
  blocked "PRESERVATION_LIST_FAILED"
fi
entries=()
if ! mapfile -d '' -t entries < "$status_file"; then
  rm -f -- "$status_file"
  blocked "PRESERVATION_LIST_FAILED"
fi
rm -f -- "$status_file"
paths=()
for line in "${entries[@]}"; do
  [[ "$line" == \?\?\ * ]] || blocked "tracked changes appeared during preservation preflight"
  rel="${line#?? }"; rel="${rel%/}"
  manifest_path_ok "$rel" || blocked "PRESERVATION_UNSUPPORTED_PATH"
  path_exists "$REPO/$rel" && same_parent "$(dirname "$REPO/$rel")" ||
    blocked "PRESERVATION_SOURCE_CHANGED"
  paths+=("$rel")
done
if [[ "${#paths[@]}" -gt 0 ]]; then
  mkdir -p -- "$PRESERVE_ROOT"
  STAMP="$(date -u +%Y%m%dT%H%M%SZ)"
  PRESERVE_DIR="$(mktemp -d "$PRESERVE_ROOT/auto-sync-untracked-$STAMP-XXXXXX")"
  PRESERVE_MANIFEST="$PRESERVE_DIR/MANIFEST.tsv"
  mkdir -p -- "$PRESERVE_DIR/untracked"
  : > "$PRESERVE_MANIFEST"
  : > "$PRESERVE_DIR/.in-progress"
  trap 'finish_preservation' EXIT
  for rel in "${paths[@]}"; do
    path_exists "$REPO/$rel" && same_parent "$(dirname "$REPO/$rel")" ||
      blocked "PRESERVATION_SOURCE_CHANGED"
    saved="$PRESERVE_DIR/untracked/$rel"
    mkdir -p -- "$(dirname "$saved")"
    # Write intent before moving; if the journal write fails, leave source untouched.
    printf '%s\t%s\n' "$rel" "$saved" >> "$PRESERVE_MANIFEST"
    mv -T -- "$REPO/$rel" "$saved"
  done
  log "PRESERVE" "untracked runtime scopes moved to $PRESERVE_DIR"
fi

if [[ -z "$TARGET_SHA" ]] && ! git fetch --quiet origin main; then
  blocked "fetch failed; HEAD=$before"
fi
remote=$(git rev-parse --verify refs/remotes/origin/main) || blocked "origin/main unavailable"
[[ -z "$TARGET_SHA" || "$remote" == "$TARGET_SHA" ]] || blocked "TARGET_SHA_MISMATCH expected=$TARGET_SHA actual=$remote"
if [[ "$before" == "$remote" ]]; then
  if [[ -n "$PRESERVE_DIR" ]]; then
    restore_untracked "$PRESERVE_DIR" || blocked "PRESERVATION_RESTORE_FAILED dir=$PRESERVE_DIR"
  fi
  log "OK" "CHECKOUT_SYNC_PASS sha=$before; RUNTIME_DEPLOY_UNKNOWN"
  status "PASS" "already at origin/main"
  restart_if_needed "$before" "$before"
  run_pulse || true
  if [[ -n "$TARGET_SHA" ]]; then
    [[ "$(git rev-parse --verify HEAD)" == "$TARGET_SHA" ]] || blocked "TARGET_READBACK_CHANGED"
    printf 'CHECKOUT_SYNC_PASS sha=%s runtime_deploy=UNKNOWN\n' "$TARGET_SHA"
  fi
  exit 0
fi
if ! git merge-base --is-ancestor "$before" "$remote"; then
  blocked "diverged: HEAD=$before origin/main=$remote; no automatic rebase/reset"
fi
if ! git merge --ff-only --quiet "$remote"; then
  blocked "fast-forward failed; HEAD=$before origin/main=$remote"
fi
after=$(git rev-parse --verify HEAD)
[[ "$after" == "$remote" ]] || blocked "readback mismatch: HEAD=$after origin/main=$remote"
if [[ -n "$PRESERVE_DIR" ]]; then
  restore_untracked "$PRESERVE_DIR" || blocked "PRESERVATION_RESTORE_FAILED dir=$PRESERVE_DIR"
fi
log "SYNC" "CHECKOUT_SYNC_PASS from=$before to=$after; RUNTIME_DEPLOY_UNKNOWN"
status "PASS" "fast-forward from=$before"
sync_hermes_skills_on_main_delta "$before" "$after"
restart_if_needed "$before" "$after"
run_pulse "$after" || true
if [[ -n "$TARGET_SHA" ]]; then
  [[ "$(git rev-parse --verify HEAD)" == "$TARGET_SHA" ]] || blocked "TARGET_READBACK_CHANGED"
  printf 'CHECKOUT_SYNC_PASS sha=%s runtime_deploy=UNKNOWN\n' "$TARGET_SHA"
fi
