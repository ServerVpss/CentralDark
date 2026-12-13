#!/usr/bin/env bash
set -euo pipefail

SCRIPT_UNDER_TEST="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)/auto-sync-main.sh"
CONFIG_UNDER_TEST="$(cd "$(dirname "${BASH_SOURCE[0]}")/../../../apps/modulos/mcp/src" && pwd)/config.js"
FIXTURE="$(mktemp -d)"
trap 'rm -rf "$FIXTURE"' EXIT

fail() { echo "FAIL $*" >&2; exit 1; }
make_root() {
  local root="$1"
  mkdir -p "$root"/{agent,gateway,tools,plugins,apps}
  touch "$root"/{agent,gateway,tools,plugins,apps}/.keep
  mkdir -p "$root/CentralDark-Core"/{scripts/vps,apps/modulos/mcp/src}
  : > "$root/CentralDark-Core/CENTRALDARK_AI_BOOT.yaml"
  : > "$root/CentralDark-Core/LEIA-ME-IA.md"
  cp "$SCRIPT_UNDER_TEST" "$root/CentralDark-Core/scripts/vps/auto-sync-main.sh"
  cp "$CONFIG_UNDER_TEST" "$root/CentralDark-Core/apps/modulos/mcp/src/config.js"
  printf '{"type":"module"}\n' > "$root/CentralDark-Core/apps/modulos/mcp/package.json"
  chmod +x "$root/CentralDark-Core/scripts/vps/auto-sync-main.sh"
}
probe_js() {
  local root="$1"; shift
  env "$@" node -e "import(process.argv[1]).then(m => process.stdout.write(m.config.vps.repoPath)).catch(e => { console.error(e.message); process.exit(2); })" "file://$root/CentralDark-Core/apps/modulos/mcp/src/config.js"
}
probe_bash() {
  local root="$1"; shift
  env "$@" bash "$root/CentralDark-Core/scripts/vps/auto-sync-main.sh" --print-resolved-root
}

ROOT="$FIXTURE/relocated-centraldark"
make_root "$ROOT"
git -C "$ROOT" init -q -b main
git -C "$ROOT" config user.email "test@centraldark.local"
git -C "$ROOT" config user.name "CentralDark test"
touch "$ROOT/.gitkeep"
printf 'logs/\n' > "$ROOT/.gitignore"
git -C "$ROOT" add .
git -C "$ROOT" commit -qm fixture

for mode in auto valid-root valid-core relative invalid; do
  case "$mode" in
    auto) envs=(CENTRALDARK_REPO_ROOT=auto VPS_REPO_PATH=auto) ;;
    valid-root) envs=(CENTRALDARK_REPO_ROOT="$ROOT" VPS_REPO_PATH=auto) ;;
    valid-core) envs=(CENTRALDARK_REPO_ROOT="$ROOT/CentralDark-Core" VPS_REPO_PATH=auto) ;;
    relative) envs=(CENTRALDARK_REPO_ROOT=. VPS_REPO_PATH=auto) ;;
    invalid) envs=(CENTRALDARK_REPO_ROOT=/stale/host/path VPS_REPO_PATH=auto) ;;
  esac
  bash_root="$(probe_bash "$ROOT" "${envs[@]}")"
  js_root="$(probe_js "$ROOT" "${envs[@]}")"
  [[ "$bash_root" == "$ROOT" ]] || fail "bash $mode resolved $bash_root"
  [[ "$js_root" == "$ROOT" ]] || fail "js $mode resolved $js_root"
done

BROKEN="$FIXTURE/broken"
mkdir -p "$BROKEN/CentralDark-Core/scripts/vps" "$BROKEN/CentralDark-Core/apps/modulos/mcp/src"
cp "$SCRIPT_UNDER_TEST" "$BROKEN/CentralDark-Core/scripts/vps/auto-sync-main.sh"
cp "$CONFIG_UNDER_TEST" "$BROKEN/CentralDark-Core/apps/modulos/mcp/src/config.js"
if env CENTRALDARK_REPO_ROOT=auto VPS_REPO_PATH=auto bash "$BROKEN/CentralDark-Core/scripts/vps/auto-sync-main.sh" --print-resolved-root >/dev/null 2>&1; then
  fail "bash accepted missing markers"
fi
if env CENTRALDARK_REPO_ROOT=auto VPS_REPO_PATH=auto node -e "import(process.argv[1])" "file://$BROKEN/CentralDark-Core/apps/modulos/mcp/src/config.js" >/dev/null 2>&1; then
  fail "js accepted missing markers"
fi

REMOTE="$FIXTURE/remote.git"
git init -q --bare "$REMOTE"
git --git-dir="$REMOTE" symbolic-ref HEAD refs/heads/main
git -C "$ROOT" remote add origin "$REMOTE"
git -C "$ROOT" push -q -u origin main
WRITER="$FIXTURE/writer"
git clone -q "$REMOTE" "$WRITER"
git -C "$WRITER" config user.email "test@centraldark.local"
git -C "$WRITER" config user.name "CentralDark test"
printf 'remote-v2\n' > "$WRITER/apps/revision.txt"
git -C "$WRITER" add apps/revision.txt
git -C "$WRITER" commit -qm remote-v2
git -C "$WRITER" push -q origin main
REMOTE_HEAD="$(git -C "$WRITER" rev-parse HEAD)"
printf 'preserve-me\n' > "$ROOT/runtime-local.txt"

bash "$ROOT/CentralDark-Core/scripts/vps/auto-sync-main.sh"
[[ "$(git -C "$ROOT" rev-parse HEAD)" == "$REMOTE_HEAD" ]] || fail "fast-forward did not reach remote commit"
[[ "$(cat "$ROOT/runtime-local.txt")" == "preserve-me" ]] || fail "untracked local file not restored"
[[ -z "$(git -C "$ROOT" status --porcelain --untracked-files=no)" ]] || fail "auto-sync changed tracked Git state"
git -C "$ROOT" check-ignore -q logs/.auto-sync.lock || fail "checkout lock is not ignored"

printf 'remote-v3\n' > "$WRITER/apps/revision.txt"
git -C "$WRITER" add apps/revision.txt
git -C "$WRITER" commit -qm remote-v3
git -C "$WRITER" push -q origin main
HEAD_BEFORE_LOCK="$(git -C "$ROOT" rev-parse HEAD)"
flock "$ROOT/logs/.auto-sync.lock" sleep 2 &
LOCK_HOLDER=$!
sleep 0.2
bash "$ROOT/CentralDark-Core/scripts/vps/auto-sync-main.sh"
[[ "$(git -C "$ROOT" rev-parse HEAD)" == "$HEAD_BEFORE_LOCK" ]] || fail "second runner bypassed checkout lock"
wait "$LOCK_HOLDER"
bash "$ROOT/CentralDark-Core/scripts/vps/auto-sync-main.sh"
[[ "$(git -C "$ROOT" rev-parse HEAD)" == "$(git -C "$WRITER" rev-parse HEAD)" ]] || fail "sync after lock release did not fast-forward"
[[ -z "$(git -C "$ROOT" status --porcelain --untracked-files=no)" ]] || fail "lock/log artifacts changed tracked Git state"
git -C "$ROOT" check-ignore -q logs/.auto-sync.lock || fail "checkout lock is not ignored after rerun"


# Webhook mode: no successful receipt for another revision or a busy lock.
EVENT_BEFORE="$(git -C "$ROOT" rev-parse HEAD)"
printf 'event-target\n' > "$WRITER/apps/revision.txt"
git -C "$WRITER" add apps/revision.txt
git -C "$WRITER" commit -qm event-target
git -C "$WRITER" push -q origin main
EVENT_TARGET="$(git -C "$WRITER" rev-parse HEAD)"
if bash "$ROOT/CentralDark-Core/scripts/vps/auto-sync-main.sh" --target-sha "$EVENT_BEFORE" >/dev/null 2>&1; then fail "stale event accepted"; fi
[[ "$(git -C "$ROOT" rev-parse HEAD)" == "$EVENT_BEFORE" && "$(cat "$ROOT/runtime-local.txt")" == preserve-me ]] || fail "stale event mutated checkout"
for invalid in bad 0000000000000000000000000000000000000000; do
  if bash "$ROOT/CentralDark-Core/scripts/vps/auto-sync-main.sh" --target-sha "$invalid" >/dev/null 2>&1; then fail "invalid SHA accepted"; fi
done
git -C "$ROOT" switch -qc fixture-feature
if bash "$ROOT/CentralDark-Core/scripts/vps/auto-sync-main.sh" --target-sha "$EVENT_TARGET" >/dev/null 2>&1; then fail "non-main event accepted"; fi
git -C "$ROOT" switch -q main
flock "$ROOT/logs/.auto-sync.lock" sleep 2 & LOCK_HOLDER=$!
sleep 0.2
set +e
bash "$ROOT/CentralDark-Core/scripts/vps/auto-sync-main.sh" --target-sha "$EVENT_TARGET" >/dev/null 2>&1
EVENT_LOCK_RC=$?
set -e
wait "$LOCK_HOLDER"
[[ "$EVENT_LOCK_RC" -eq 75 ]] || fail "busy event falsely successful"
[[ "$(git -C "$ROOT" rev-parse HEAD)" == "$EVENT_BEFORE" ]] || fail "busy event advanced checkout"
for repeat in 1 2; do
  EVENT_OUTPUT="$(bash "$ROOT/CentralDark-Core/scripts/vps/auto-sync-main.sh" --target-sha "$EVENT_TARGET")"
  grep -qx "CHECKOUT_SYNC_PASS sha=$EVENT_TARGET runtime_deploy=UNKNOWN" <<<"$EVENT_OUTPUT" || fail "missing exact event receipt"
  [[ "$(git -C "$ROOT" rev-parse HEAD)" == "$EVENT_TARGET" ]] || fail "event target did not match HEAD"
done
[[ "$(cat "$ROOT/runtime-local.txt")" == preserve-me ]] || fail "event lost local file"
echo "EVENT_PIN_CONTRACT_PASS stale invalid zero feature lock exact repeat; RUNTIME_DEPLOY_UNKNOWN"

FAKE_BIN="$FIXTURE/fake-bin"
FAKE_LOG="$FIXTURE/systemctl.log"
mkdir -p "$FAKE_BIN"
cat > "$FAKE_BIN/systemctl" <<'SH'
#!/usr/bin/env bash
case "$1" in
  show) printf 'ExecStart=%s\nWorkingDirectory=%s\n' "$FAKE_UNIT_EXEC" "$FAKE_UNIT_CWD" ;;
  restart) printf '%s\n' "$2" >> "$FAKE_SYSTEMCTL_LOG" ;;
  is-active) exit 0 ;;
  *) exit 64 ;;
esac
SH
chmod +x "$FAKE_BIN/systemctl"
printf 'restart-v4\n' > "$WRITER/CentralDark-Core/apps/modulos/mcp/restart-probe.txt"
git -C "$WRITER" add CentralDark-Core/apps/modulos/mcp/restart-probe.txt
git -C "$WRITER" commit -qm restart-v4
git -C "$WRITER" push -q origin main
PATH="$FAKE_BIN:$PATH" FAKE_UNIT_EXEC="$ROOT/CentralDark-Core/apps/modulos/mcp/dist/index.js" \
  FAKE_UNIT_CWD="$ROOT" FAKE_SYSTEMCTL_LOG="$FAKE_LOG" \
  bash "$ROOT/CentralDark-Core/scripts/vps/auto-sync-main.sh" --restart-service centraldark-native-mcp-http.service
[[ "$(cat "$FAKE_LOG")" == "centraldark-native-mcp-http.service" ]] || fail "authorized exact service was not restarted"

: > "$FAKE_LOG"
printf 'restart-v5\n' >> "$WRITER/CentralDark-Core/apps/modulos/mcp/restart-probe.txt"
git -C "$WRITER" add CentralDark-Core/apps/modulos/mcp/restart-probe.txt
git -C "$WRITER" commit -qm restart-v5
git -C "$WRITER" push -q origin main
set +e
PATH="$FAKE_BIN:$PATH" FAKE_UNIT_EXEC="/outside/checkout/index.js" FAKE_UNIT_CWD="/outside/checkout" FAKE_SYSTEMCTL_LOG="$FAKE_LOG" \
  bash "$ROOT/CentralDark-Core/scripts/vps/auto-sync-main.sh" --restart-service centraldark-native-mcp-http.service >/dev/null 2>&1
restart_rc=$?
set -e
[[ "$restart_rc" -ne 0 ]] || fail "out-of-checkout service unit was accepted"
[[ ! -s "$FAKE_LOG" ]] || fail "out-of-checkout service was restarted"

printf 'PASS resolver matrix, isolated remote fast-forward, preservation, mutual exclusion, scoped restart and clean Git\n'

# Literal filenames and broken symlinks are preserved in the original TSV.
printf 'space-value\n' > "$ROOT/space name"
printf 'literal-value\n' > "$ROOT/[literal]*"
ln -s absent-fixture-target "$ROOT/dangling-link"
bash "$ROOT/CentralDark-Core/scripts/vps/auto-sync-main.sh"
[[ "$(cat "$ROOT/space name")" == space-value ]] || fail "space path not restored"
[[ "$(cat "$ROOT/[literal]*")" == literal-value ]] || fail "literal pathspec not restored"
[[ -L "$ROOT/dangling-link" && "$(readlink "$ROOT/dangling-link")" == absent-fixture-target ]] || fail "broken symlink not restored"

# TSV-incompatible names must stop the entire current preservation preflight.
for special in $'tab\tname' $'line\nname' $'cr\rname'; do
  printf 'unsupported\n' > "$ROOT/$special"
  before="$(git -C "$ROOT" rev-parse HEAD)"
  if bash "$ROOT/CentralDark-Core/scripts/vps/auto-sync-main.sh" >/dev/null 2>&1; then
    fail "unsupported TSV name accepted"
  fi
  [[ "$(git -C "$ROOT" rev-parse HEAD)" == "$before" ]] || fail "HEAD moved on unsupported path"
  [[ "$(cat "$ROOT/$special")" == unsupported && "$(cat "$ROOT/runtime-local.txt")" == preserve-me ]] || fail "preflight moved original"
  grep -q 'PRESERVATION_UNSUPPORTED_PATH' "$ROOT/logs/auto-sync.log" || fail "missing blocked receipt"
  rm -- "$ROOT/$special"
done

# Inject a manifest write failure before any movement.
printf() {
  if [[ "$1" == '%s\t%s\n' && "${INJECT_MANIFEST_FAIL:-}" == 1 ]]; then return 88; fi
  builtin printf "$@"
}
export -f printf
set +e
INJECT_MANIFEST_FAIL=1 bash "$ROOT/CentralDark-Core/scripts/vps/auto-sync-main.sh" >/dev/null 2>&1
manifest_rc=$?
set -e
unset -f printf
[[ "$manifest_rc" -eq 88 && "$(cat "$ROOT/runtime-local.txt")" == preserve-me && -L "$ROOT/dangling-link" ]] || fail "manifest failure moved a source"

# Inject failure or crash only in the disposable fixture, at the selected mv.
REAL_MV="$(command -v mv)"
mkdir -p "$FIXTURE/crash-bin"
cat > "$FIXTURE/crash-bin/mv" <<'SH'
#!/usr/bin/env bash
set -eu
src="${@: -2:1}"; dst="${@: -1}"
if [[ "$src" == "$CRASH_FIXTURE_ROOT/crash-only.txt" && "$dst" == "$CRASH_FIXTURE_ROOT-preserve/"* ]]; then
  case "$INJECT_MOVE_MODE" in
    before) exit 89 ;;
    after) "$REAL_MV" "$@"; exit 90 ;;
    kill) "$REAL_MV" "$@"; kill -KILL "$PPID" ;;
    *) exit 64 ;;
  esac
else
  exec "$REAL_MV" "$@"
fi
SH
chmod +x "$FIXTURE/crash-bin/mv"
printf 'crash-value\n' > "$ROOT/crash-only.txt"
for mode in before after; do
  set +e
  PATH="$FIXTURE/crash-bin:$PATH" CRASH_FIXTURE_ROOT="$ROOT" REAL_MV="$REAL_MV" INJECT_MOVE_MODE="$mode" \
    bash "$ROOT/CentralDark-Core/scripts/vps/auto-sync-main.sh" >/dev/null 2>&1
  move_rc=$?
  set -e
  [[ "$mode" == before && "$move_rc" -eq 89 || "$mode" == after && "$move_rc" -eq 90 ]] || fail "injected move failure not reproduced"
  [[ "$(cat "$ROOT/crash-only.txt")" == crash-value ]] || fail "move failure did not preserve source"
done
set +e
PATH="$FIXTURE/crash-bin:$PATH" CRASH_FIXTURE_ROOT="$ROOT" REAL_MV="$REAL_MV" INJECT_MOVE_MODE=kill \
  bash "$ROOT/CentralDark-Core/scripts/vps/auto-sync-main.sh" >/dev/null 2>&1
crash_rc=$?
set -e
[[ "$crash_rc" -eq 137 && ! -e "$ROOT/crash-only.txt" ]] || fail "fixture crash not reproduced"
shopt -s nullglob
markers=("$ROOT-preserve"/auto-sync-untracked-*/.in-progress)
[[ "${#markers[@]}" -eq 1 ]] || fail "interrupted journal marker missing"
[[ "$(cat "$(dirname "${markers[0]}")/untracked/crash-only.txt")" == crash-value ]] || fail "interrupted backup missing"
bash "$ROOT/CentralDark-Core/scripts/vps/auto-sync-main.sh"
[[ "$(cat "$ROOT/crash-only.txt")" == crash-value ]] || fail "interrupted preservation not recovered"
[[ "$(cat "$ROOT/[literal]*")" == literal-value && -L "$ROOT/dangling-link" ]] || fail "recovery lost another path"
markers=("$ROOT-preserve"/auto-sync-untracked-*/.in-progress)
[[ "${#markers[@]}" -eq 0 ]] || fail "interrupted journal not closed"

# A newly tracked file wins; its historical local backup must not be consumed.
printf 'local-collision\n' > "$ROOT/collision.txt"
printf 'remote-collision\n' > "$WRITER/collision.txt"
git -C "$WRITER" add collision.txt
git -C "$WRITER" commit -qm collision
git -C "$WRITER" push -q origin main
bash "$ROOT/CentralDark-Core/scripts/vps/auto-sync-main.sh"
[[ "$(cat "$ROOT/collision.txt")" == remote-collision ]] || fail "tracked collision overwritten"
saved_collision=("$ROOT-preserve"/auto-sync-untracked-*/untracked/collision.txt)
[[ "${#saved_collision[@]}" -eq 1 && "$(cat "${saved_collision[0]}")" == local-collision ]] || fail "collision backup lost"
git -C "$WRITER" rm -q collision.txt
git -C "$WRITER" commit -qm remove-collision
git -C "$WRITER" push -q origin main
bash "$ROOT/CentralDark-Core/scripts/vps/auto-sync-main.sh"
[[ ! -e "$ROOT/collision.txt" && "$(cat "${saved_collision[0]}")" == local-collision ]] || fail "historical backup resurrected"
[[ -z "$(git -C "$ROOT" status --porcelain --untracked-files=no)" ]] || fail "recovery changed tracked state"

# Reject an entire invalid journal before restoring even its valid entry.
bad="$ROOT-preserve/auto-sync-untracked-invalid-fixture"
mkdir -p "$bad/untracked/.git"
printf 'valid-backup\n' > "$bad/untracked/valid.txt"
printf 'invalid-backup\n' > "$bad/untracked/.git/config"
printf '%s\t%s\n' valid.txt "$bad/untracked/valid.txt" .git/config "$bad/untracked/.git/config" > "$bad/MANIFEST.tsv"
: > "$bad/.in-progress"
config_before="$(git -C "$ROOT" hash-object .git/config)"
if bash "$ROOT/CentralDark-Core/scripts/vps/auto-sync-main.sh" >/dev/null 2>&1; then
  fail "invalid journal accepted"
fi
[[ ! -e "$ROOT/valid.txt" && "$(cat "$bad/untracked/valid.txt")" == valid-backup ]] || fail "partial invalid journal restored"
[[ "$(git -C "$ROOT" hash-object .git/config)" == "$config_before" && -f "$bad/.in-progress" ]] || fail "invalid journal touched Git metadata"
grep -q 'PRESERVATION_RECOVERY_REQUIRED' "$ROOT/logs/auto-sync.log" || fail "invalid journal did not block"
printf 'PASS literal paths, fail-closed TSV preflight, write-ahead failures, interrupted journal recovery, collision and invalid journal\n'
