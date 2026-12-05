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
