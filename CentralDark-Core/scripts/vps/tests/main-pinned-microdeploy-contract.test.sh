#!/usr/bin/env bash
set -Eeuo pipefail
# Test only the real projection and file primitives, with a disposable fake Docker.
# Never invoke the deployment entrypoint or any Docker daemon from this test.
SCRIPT_UNDER_TEST="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)/main-pinned-microdeploy.sh"
functions="$(awk '
  /^has_file\(\) \{/ { take=1; first=1 }
  /^# Para atualizacao MCP/ { if(take && first) first_end=1; take=0 }
  /^runtime_layout_read\(\) \{/ { take=1; second=1 }
  /^require_mcp_runtime_owner\(\) \{/ { if(take && second) second_end=1; take=0 }
  take { print }
  END { if(!(first && first_end && second && second_end)) exit 2 }
' "$SCRIPT_UNDER_TEST")"
source /dev/stdin <<< "$functions"
declare -F has_file runtime_layout_read runtime_layout_verify select_runtime_files target_backup target_promote target_restore verify_restored_file >/dev/null
T=$(mktemp -d)
trap 'rm -rf -- "$T"' EXIT
OWNER=mcp
RUNTIME_DRIVER=docker
DOCKER_CONTAINER=fixture
RUNTIME_DIR="$T/runtime"
TARGET_ROOT="$T/runtime"
BACKUP="$T/backup"
MCP_NEEDS_BUILD=1
src=apps/modulos/mcp/src/device-pairing.js
dist=apps/modulos/mcp/dist/device-pairing.js
FILES=("$src" "$dist")
mkdir -p "$RUNTIME_DIR/dist"
printf 'entry\n' > "$RUNTIME_DIR/dist/index.js"
printf 'original\n' > "$RUNTIME_DIR/dist/device-pairing.js"
printf 'candidate\n' > "$T/new.js"
# No real Docker process or network is invoked. Restrict all operations to fixture paths.
docker() {
  local a b
  case "$1" in
    exec)
      [[ "$2" == fixture ]] || return 72
      shift 2
      if [[ "${FAIL_PROBE:-0}" == 1 ]]; then return 73; fi
      "$@" ;;
    cp)
      [[ "$2" == -a ]] || return 72
      a="${3#fixture:}"; b="${4#fixture:}"
      [[ "$a" == "$T/"* && "$b" == "$T/"* ]] || return 72
      cp -a -- "$a" "$b" ;;
    *) return 72 ;;
  esac
}
select_runtime_files
[[ "$RUNTIME_LAYOUT" == DIST_ONLY && "${RUNTIME_FILES[*]}" == "$dist" && "${SOURCE_ONLY_FILES[*]}" == "$src" ]]
runtime_layout_verify
printf 'DIST_ONLY_PAIR=PASS\n'
old=$(target_sha256 "$dist")
for rel in "${RUNTIME_FILES[@]}"; do target_backup "$rel"; target_promote "$rel" "$T/new.js"; done
[[ "$(target_sha256 "$dist")" != "$old" && ! -e "$RUNTIME_DIR/src" ]]
for i in 1 2; do
  for rel in "${RUNTIME_FILES[@]}"; do target_restore "$rel"; verify_restored_file "$rel"; done
  [[ "$(target_sha256 "$dist")" == "$old" && ! -e "$RUNTIME_DIR/src" ]]
  runtime_layout_verify
done
printf 'DIST_ONLY_DOUBLE_RESTORE=PASS\n'
FILES=("$src")
if select_runtime_files >/dev/null; then exit 81; fi
printf 'UNPAIRED_SOURCE_BLOCK=PASS\n'
FILES=("$src" "$dist" apps/modulos/mcp/src/index.js)
if select_runtime_files >/dev/null; then exit 82; fi
printf 'UNRELATED_MISSING_SOURCE_BLOCK=PASS\n'
FILES=("$src" "$dist")
rm "$RUNTIME_DIR/dist/device-pairing.js"
if select_runtime_files >/dev/null; then exit 83; fi
printf 'MISSING_DIST_BLOCK=PASS\n'
printf 'original\n' > "$RUNTIME_DIR/dist/device-pairing.js"
mkdir "$RUNTIME_DIR/src"
if select_runtime_files >/dev/null; then exit 84; fi
printf 'PARTIAL_SOURCE_TREE_BLOCK=PASS\n'
printf 'source\n' > "$RUNTIME_DIR/src/device-pairing.js"
select_runtime_files
[[ "$RUNTIME_LAYOUT" == FULL && "${RUNTIME_FILES[*]}" == "$src $dist" && "${#SOURCE_ONLY_FILES[@]}" == 0 ]]
printf 'FULL_PAIR=PASS\n'
mv "$RUNTIME_DIR/src" "$T/saved-src"
if runtime_layout_verify; then exit 85; fi
printf 'LAYOUT_DRIFT_BLOCK=PASS\n'
ln -s "$T/saved-src" "$RUNTIME_DIR/src"
if select_runtime_files >/dev/null; then exit 86; fi
printf 'SYMLINK_LAYOUT_BLOCK=PASS\n'
rm "$RUNTIME_DIR/src"
FAIL_PROBE=1
if select_runtime_files >/dev/null; then exit 87; fi
printf 'DOCKER_PROBE_FAILURE_BLOCK=PASS\n'

# Grupo fixo: fixture FULL independente, sem executar o entrypoint de deploy.
FAIL_PROBE=0
GATEWAY_GROUP=1
SOURCE_CORE="$T/source"
RUNTIME_DIR="$T/gateway-runtime"
BACKUP="$T/gateway-backup"
units=(
  config desktop-pairing-config device-pairing events index mcp-server
  modes/admin/tools/admin-git oauth sessions tool-result-envelope
  tools/aprendizado/aprendizado tools/casa/casa-private tools/core/mcp-admin
  tools/core/mcp-policy tools/deploy/centraldark-capabilities tools/deploy/deploy
  tools/github/github-write tools/github/github tools/vps/vps-lazy
)
FILES=()
for unit in "${units[@]}"; do
  for kind in src dist; do FILES+=("apps/modulos/mcp/$kind/$unit.js"); done
done
FILES+=(apps/modulos/mcp/dist/index.js.map apps/modulos/mcp/dist/device-pairing.js.map)
[[ ${#FILES[@]} == 40 ]]
for rel in "${FILES[@]}"; do
  runtime_file="$RUNTIME_DIR/${rel#apps/modulos/mcp/}"
  mkdir -p "$(dirname "$runtime_file")" "$(dirname "$SOURCE_CORE/$rel")"
  printf 'original:%s\n' "$rel" > "$runtime_file"
  cp "$runtime_file" "$SOURCE_CORE/$rel"
  case "$rel" in
    apps/modulos/mcp/src/index.js|apps/modulos/mcp/src/tools/casa/casa-private.js|apps/modulos/mcp/src/tools/core/mcp-admin.js|apps/modulos/mcp/dist/*)
      printf 'candidate:%s\n' "$rel" > "$SOURCE_CORE/$rel" ;;
  esac
done
select_runtime_files
[[ "$RUNTIME_LAYOUT" == FULL && ${#RUNTIME_FILES[@]} == 24 && ${#SOURCE_ONLY_FILES[@]} == 16 ]]
declare -A baseline
for rel in "${FILES[@]}"; do baseline["$rel"]="$(target_sha256 "$rel")"; done
for rel in "${RUNTIME_FILES[@]}"; do
  target_backup "$rel"
  [[ "$(backup_sha256 "$rel")" == "${baseline[$rel]}" ]]
done
# Simula erro de cópia depois de sete promoções; todos os backups devem existir.
for rel in "${RUNTIME_FILES[@]:0:7}"; do target_promote "$rel" "$SOURCE_CORE/$rel"; done
for rel in "${RUNTIME_FILES[@]:0:7}"; do
  [[ "$(target_sha256 "$rel")" != "${baseline[$rel]}" ]]
done
for rel in "${RUNTIME_FILES[@]:7}"; do
  [[ "$(target_sha256 "$rel")" == "${baseline[$rel]}" ]]
done
for rel in "${SOURCE_ONLY_FILES[@]}"; do
  [[ "$(target_sha256 "$rel")" == "${baseline[$rel]}" && ! -e "$BACKUP/$rel" ]]
done
for pass in 1 2; do
  for rel in "${RUNTIME_FILES[@]}"; do
    target_restore "$rel"
    verify_restored_file "$rel"
    [[ "$(target_sha256 "$rel")" == "${baseline[$rel]}" ]]
  done
done
for rel in "${SOURCE_ONLY_FILES[@]}"; do [[ "$(target_sha256 "$rel")" == "${baseline[$rel]}" ]]; done
printf 'GATEWAY_PARTIAL_PROMOTION_DOUBLE_RESTORE=PASS\n'

drift="${SOURCE_ONLY_FILES[0]}"
printf 'unexpected drift\n' >> "$RUNTIME_DIR/${drift#apps/modulos/mcp/}"
if select_runtime_files > "$T/drift.log"; then exit 88; fi
grep -Fx "MCP_UNCHANGED_SOURCE_DRIFT=$drift" "$T/drift.log" >/dev/null
printf 'GATEWAY_SOURCE_DRIFT_BLOCK=PASS\n'
