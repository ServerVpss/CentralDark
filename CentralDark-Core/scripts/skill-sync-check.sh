#!/usr/bin/env bash
set -euo pipefail

MODE="check"
case "${1:-}" in
  --check|"") MODE="check" ;;
  --apply) MODE="apply" ;;
  --seal) MODE="seal" ;;
  *) echo "usage: $0 [--check|--apply|--seal] [--package segredo-agente-remoto]" >&2; exit 64 ;;
esac
PACKAGE=""
if [[ "$#" -gt 1 ]]; then
  [[ "$#" -eq 3 && "$2" == --package && "$3" == segredo-agente-remoto ]] || {
    echo "SKILL_SYNC=BLOCKED_PACKAGE_SCOPE"
    exit 64
  }
  PACKAGE="$3"
fi

ROOT="${CENTRALDARK_ROOT:-$(git rev-parse --show-toplevel 2>/dev/null || pwd)}"
HOME="${HOME:-$(getent passwd "$(id -u)" 2>/dev/null | cut -d: -f6)}"
HOME="${HOME:-/root}"
# Windows Casa: o runtime Hermes vive em %LOCALAPPDATA%\hermes, não em ~/.hermes.
if [[ -z "${HERMES_HOME:-}" && -n "${LOCALAPPDATA:-}" && -d "$LOCALAPPDATA/hermes" ]]; then
  HERMES_HOME="$LOCALAPPDATA/hermes"
fi
HERMES_HOME="${HERMES_HOME:-$HOME/.hermes}"
RUNTIME_ROOT="${CENTRALDARK_SKILL_RUNTIME_ROOT:-$HERMES_HOME/skills}"
STATE_DIR="${CENTRALDARK_SKILL_SYNC_STATE_DIR:-$HERMES_HOME/state}"
STATE_FILE="$STATE_DIR/centraldark-skill-sync.tsv"
LOCK_FILE="$STATE_DIR/centraldark-skill-sync.lock"
BACKUP_ROOT="$HERMES_HOME/backups/skill-sync"
REF="${CENTRALDARK_SKILL_SYNC_REF:-origin/main}"

mkdir -p "$STATE_DIR" "$RUNTIME_ROOT"
LOCK_DIR=""
if command -v flock >/dev/null 2>&1; then
  touch "$LOCK_FILE"
  exec 9>"$LOCK_FILE"
  if ! flock -n 9; then
    echo "SKILL_SYNC=BLOCKED_WRITER_LOCK"
    exit 75
  fi
else
  # Git Bash no Windows não tem flock; mkdir é atômico e serve de lock.
  # Lock órfão após kill -9: remover "$LOCK_FILE.d" manualmente.
  if ! mkdir "$LOCK_FILE.d" 2>/dev/null; then
    echo "SKILL_SYNC=BLOCKED_WRITER_LOCK"
    exit 75
  fi
  LOCK_DIR="$LOCK_FILE.d"
  trap 'rmdir "$LOCK_DIR" 2>/dev/null; true' EXIT
fi

cd "$ROOT"
ROOT="$(git rev-parse --show-toplevel)"
cd "$ROOT"
if [[ -n "$PACKAGE" ]]; then
  # A caller-provided commit is a pin, not authority to install a PR.
  if [[ ! "$REF" =~ ^([0-9a-f]{40}|[0-9a-f]{64})$ ]]; then
    echo "SKILL_SYNC=BLOCKED_PACKAGE_UNPINNED_MAIN"
    exit 65
  fi
  case "$(git remote get-url origin 2>/dev/null)" in
    https://github.com/ServerVpss/CentralDark|https://github.com/ServerVpss/CentralDark.git|git@github.com:ServerVpss/CentralDark|git@github.com:ServerVpss/CentralDark.git|ssh://git@github.com/ServerVpss/CentralDark|ssh://git@github.com/ServerVpss/CentralDark.git) ;;
    *) echo "SKILL_SYNC=BLOCKED_PACKAGE_ORIGIN"; exit 65 ;;
  esac
  export GIT_NO_REPLACE_OBJECTS=1
  git fetch -q origin main
  if [[ "$(git rev-parse --verify FETCH_HEAD^{commit})" != "$REF" ]]; then
    echo "SKILL_SYNC=BLOCKED_PACKAGE_NON_MAIN_REF"
    exit 65
  fi
elif [[ "$REF" == "origin/main" ]]; then
  git fetch -q origin main
fi
MAIN_SHA="$(git rev-parse --verify "$REF^{commit}")"
# Resolve the source from the pinned tree, not from a stale checkout.
SKILL_PREFIX=""
for prefix in CentralDark-Core/.agents/skills .agents/skills; do
  if [[ "$(git cat-file -t "$MAIN_SHA:$prefix" 2>/dev/null || true)" == tree ]]; then
    [[ -z "$SKILL_PREFIX" ]] || { echo "SKILL_SYNC=BLOCKED_AMBIGUOUS_CORE_ROOT"; exit 65; }
    SKILL_PREFIX="$prefix"
  fi
done
[[ -n "$SKILL_PREFIX" ]] || { echo "SKILL_SYNC=BLOCKED_SOURCE_MISSING"; exit 65; }
STAMP="$(date -u +%Y%m%dT%H%M%SZ)"
BACKUP_DIR="$BACKUP_ROOT/$STAMP-$$"
TMP_DIR="$(mktemp -d)"
trap 'rm -rf "$TMP_DIR"; [[ -n "$LOCK_DIR" ]] && rmdir "$LOCK_DIR" 2>/dev/null; true' EXIT

declare -A PREV_HASH
# Track the references actually authorized in this run, separately from historical seals.
declare -A CURRENT_REFERENCE_KEYS=()
if [[ -f "$STATE_FILE" ]]; then
  while IFS=$'\t' read -r key sha ch th ts; do
    [[ -n "$key" ]] || continue
    PREV_HASH["$key"]="$ch"
  done < "$STATE_FILE"
fi

hash_file() {
  # stdin: com nome de arquivo contendo "\" (caminho Windows) o sha256sum prefixa "\" no hash.
  sha256sum < "$1" | awk '{print $1}'
}

target_is_main_ancestor_content() {
  local path="$1" target="$2" target_blob c blob
  [[ -f "$target" ]] || return 1
  target_blob="$(git hash-object "$target")"
  while read -r c; do
    [[ -n "$c" ]] || continue
    blob="$(git rev-parse "$c:$path" 2>/dev/null || true)"
    [[ -n "$blob" ]] || continue
    if [[ "$blob" == "$target_blob" ]]; then
      return 0
    fi
  done < <(git log --format=%H "$MAIN_SHA" -- "$path")
  return 1
}

safe_install() {
  local src="$1" dst="$2" backup_rel="$3"
  mkdir -p "$(dirname "$dst")"
  if [[ -f "$dst" ]]; then
    mkdir -p "$BACKUP_DIR/$(dirname "$backup_rel")"
    cp -a "$dst" "$BACKUP_DIR/$backup_rel"
  fi
  local tmpdst
  tmpdst="$(mktemp "$(dirname "$dst")/.skill-sync.XXXXXX")"
  cp "$src" "$tmpdst"
  chmod --reference="$src" "$tmpdst" 2>/dev/null || chmod 0644 "$tmpdst"
  mv -f "$tmpdst" "$dst"
}

AUTOSYNC=0
REFERENCES=0
CANONICAL_NAME_CONFLICTS=0
RUNTIME_NAME_CONFLICTS=0
RUNTIME_NAME_UNKNOWN=0
SYNCED=0
UPDATED=0
INSTALLED=0
ORACLE_REQUIRED=0
UNKNOWN=0
STATE_TMP="$TMP_DIR/state.tsv"
: > "$STATE_TMP"

record_state() {
  local key="$1" canon_hash="$2" target_hash="$3"
  printf '%s\t%s\t%s\t%s\t%s\n' "$key" "$MAIN_SHA" "$canon_hash" "$target_hash" "$STAMP" >> "$STATE_TMP"
}

# Refuse links and non-directory ancestors inside either approved target root.
target_is_safe() {
  local base="$1" target="$2" parent
  [[ "$target" == "$base/"* && ! -L "$base" && -d "$base" ]] || return 1
  [[ ! -L "$target" && ( ! -e "$target" || -f "$target" ) ]] || return 1
  parent="$(dirname "$target")"
  while [[ "$parent" != "$base" ]]; do
    [[ "$parent" == "$base/"* && ! -L "$parent" && ( ! -e "$parent" || -d "$parent" ) ]] || return 1
    parent="$(dirname "$parent")"
  done
}

process_target() {
  local kind="$1" path="$2" canon="$3" target="$4" canon_hash="$5"
  local key target_hash prev
  key="$kind:$path"
  target_hash=""
  prev="${PREV_HASH[$key]:-}"
  local base="$ROOT"
  [[ "$kind" != RUNTIME ]] || base="$RUNTIME_ROOT"
  if ! target_is_safe "$base" "$target"; then
    ORACLE_REQUIRED=$((ORACLE_REQUIRED + 1))
    echo "ORACLE_REQUIRED_${kind}_UNSAFE_PATH|$path"
    return
  fi

  if [[ ! -f "$target" ]]; then
    echo "MISSING_$kind|$path|canonical=$canon_hash"
    if [[ "$MODE" == "apply" || "$MODE" == "seal" ]]; then
      safe_install "$canon" "$target" "$kind/$path"
      target_hash="$(hash_file "$target")"
      if [[ "$target_hash" != "$canon_hash" ]]; then
        echo "VERIFY_FAIL|$key|canonical=$canon_hash|target=$target_hash"
        exit 70
      fi
      INSTALLED=$((INSTALLED + 1))
      record_state "$key" "$canon_hash" "$target_hash"
      echo "INSTALLED_$kind|$path|hash=$target_hash"
    else
      UNKNOWN=$((UNKNOWN + 1))
    fi
    return
  fi

  target_hash="$(hash_file "$target")"

  if [[ "$target_hash" == "$canon_hash" ]]; then
    SYNCED=$((SYNCED + 1))
    record_state "$key" "$canon_hash" "$target_hash"
    echo "SYNCED_$kind|$path|hash=$target_hash"
    return
  fi

  if [[ -n "$prev" && "$target_hash" == "$prev" ]]; then
    echo "SAFE_FAST_FORWARD_$kind|$path|from=$target_hash|to=$canon_hash|basis=sealed"
    if [[ "$MODE" == "apply" || "$MODE" == "seal" ]]; then
      safe_install "$canon" "$target" "$kind/$path"
      target_hash="$(hash_file "$target")"
      [[ "$target_hash" == "$canon_hash" ]] || { echo "VERIFY_FAIL|$key"; exit 70; }
      UPDATED=$((UPDATED + 1))
      record_state "$key" "$canon_hash" "$target_hash"
      echo "UPDATED_$kind|$path|hash=$target_hash"
    else
      UNKNOWN=$((UNKNOWN + 1))
    fi
    return
  fi

  if target_is_main_ancestor_content "$path" "$target"; then
    echo "SAFE_FAST_FORWARD_$kind|$path|from=$target_hash|to=$canon_hash|basis=main_ancestor"
    if [[ "$MODE" == "apply" || "$MODE" == "seal" ]]; then
      safe_install "$canon" "$target" "$kind/$path"
      target_hash="$(hash_file "$target")"
      [[ "$target_hash" == "$canon_hash" ]] || { echo "VERIFY_FAIL|$key"; exit 70; }
      UPDATED=$((UPDATED + 1))
      record_state "$key" "$canon_hash" "$target_hash"
      echo "UPDATED_$kind|$path|hash=$target_hash"
    else
      UNKNOWN=$((UNKNOWN + 1))
    fi
    return
  fi

  ORACLE_REQUIRED=$((ORACLE_REQUIRED + 1))
  echo "ORACLE_REQUIRED_${kind}_DRIFT|$path|canonical=$canon_hash|target=$target_hash|sealed_previous=${prev:-none}"
}

# Enumerate exact tracked regular blobs. Fail closed on an incomplete inventory.
SCAN_PREFIX="$SKILL_PREFIX"
if [[ -n "$PACKAGE" ]]; then
  SCAN_PREFIX="$SKILL_PREFIX/centraldark-operational-method/Skills/$PACKAGE/"
fi
git ls-tree -r -z --full-tree "$MAIN_SHA" -- "$SCAN_PREFIX" > "$TMP_DIR/tree"
SKILL_PATHS=()
REGULAR_PATHS=()
while IFS= read -r -d '' item; do
  meta="${item%%$'\t'*}"
  path="${item#*$'\t'}"
  case "${meta%% *}" in
    100644|100755) ;;
    *) continue ;; # no git symlinks, submodules or special files
  esac
  REGULAR_PATHS+=("$path")
  [[ "$path" != */SKILL.md ]] || SKILL_PATHS+=("$path")
done < "$TMP_DIR/tree"
[[ "${#SKILL_PATHS[@]}" -gt 0 ]] || { echo "SKILL_SYNC=BLOCKED_EMPTY_INVENTORY"; exit 65; }

# Only literal opt-in keys in the frontmatter authorize this scope.
frontmatter_flag() {
  LC_ALL=C awk -v key="$2" 'NR==1 { sub(/^\357\273\277/,""); sub(/\r$/,""); if ($0!="---") exit; header=1; next }
    header && /^---[[:space:]]*$/ { closed=1; exit }
    header && $0 ~ ("^" key ":[[:space:]]*true[[:space:]]*$") { found=1 }
    END { exit(found && closed ? 0 : 1) }' "$1"
}

# Detect competing identities before writing any skill. Never choose by directory
# order, version string or whichever copy happens to exist in the runtime.
frontmatter_name() {
  LC_ALL=C awk 'NR==1 { sub(/^\357\273\277/,""); sub(/\r$/,""); if ($0!="---") exit; header=1; next }
    header && /^---[[:space:]]*$/ { closed=1; exit }
    header && /^name:[[:space:]]*/ {
      n=$0; sub(/^name:[[:space:]]*/,"",n); sub(/[[:space:]]+$/,"",n)
      if ((substr(n,1,1)=="\"" && substr(n,length(n),1)=="\"") ||
          (substr(n,1,1)=="\047" && substr(n,length(n),1)=="\047")) n=substr(n,2,length(n)-2)
      count++
    }
    END { if (closed && count==1 && n ~ /^[A-Za-z0-9][A-Za-z0-9._-]*$/) print tolower(n); else exit 1 }' "$1"
}

declare -A CANONICAL_NAMES=() OPT_IN_NAMES=() RUNTIME_NAME_FIRST=() RUNTIME_NAME_COUNT=()
OPT_IN_PATHS=()
for path in "${SKILL_PATHS[@]}"; do
  [[ "$path" != "$SKILL_PREFIX/software-development/centraldark-oracle-surface/SKILL.md" ]] || continue
  git show "$MAIN_SHA:$path" > "$TMP_DIR/identity"
  if [[ -n "$PACKAGE" ]]; then
    [[ "$path" == "$SKILL_PREFIX/centraldark-operational-method/Skills/$PACKAGE/SKILL.md" ]] || continue
  else
    frontmatter_flag "$TMP_DIR/identity" centraldark_autosync || continue
  fi
  OPT_IN_PATHS+=("$path")
  if ! name="$(frontmatter_name "$TMP_DIR/identity")"; then
    CANONICAL_NAME_CONFLICTS=$((CANONICAL_NAME_CONFLICTS + 1))
    echo "ORACLE_REQUIRED_CANONICAL_NAME_UNKNOWN|$path"
    continue
  fi
  OPT_IN_NAMES["$path"]="$name"
  if [[ -n "${CANONICAL_NAMES[$name]:-}" ]]; then
    CANONICAL_NAME_CONFLICTS=$((CANONICAL_NAME_CONFLICTS + 1))
    echo "ORACLE_REQUIRED_CANONICAL_DUPLICATE_NAME|$name|${CANONICAL_NAMES[$name]}|$path"
  else
    CANONICAL_NAMES["$name"]="$path"
  fi
done
[[ "${#OPT_IN_PATHS[@]}" -gt 0 ]] || { echo "SKILL_SYNC=BLOCKED_NO_OPT_IN"; exit 65; }

[[ ! -L "$RUNTIME_ROOT" ]] || { echo "SKILL_SYNC=BLOCKED_UNSAFE_RUNTIME_ROOT"; exit 65; }
find "$RUNTIME_ROOT" -type f -name SKILL.md -print0 > "$TMP_DIR/runtime-skills"
while IFS= read -r -d '' item; do
  if ! name="$(frontmatter_name "$item")"; then
    RUNTIME_NAME_UNKNOWN=$((RUNTIME_NAME_UNKNOWN + 1))
    echo "ORACLE_REQUIRED_RUNTIME_NAME_UNKNOWN|${item#"$RUNTIME_ROOT"/}"
    continue
  fi
  RUNTIME_NAME_COUNT["$name"]=$((${RUNTIME_NAME_COUNT[$name]:-0} + 1))
  if [[ -z "${RUNTIME_NAME_FIRST[$name]:-}" ]]; then
    RUNTIME_NAME_FIRST["$name"]="${item#"$RUNTIME_ROOT"/}"
  fi
done < "$TMP_DIR/runtime-skills"
for path in "${OPT_IN_PATHS[@]}"; do
  name="${OPT_IN_NAMES[$path]:-}"
  [[ -n "$name" ]] || continue
  rel="${path#"$SKILL_PREFIX"/}"
  count="${RUNTIME_NAME_COUNT[$name]:-0}"
  if [[ "$count" -gt 1 || ( "$count" -eq 1 && "${RUNTIME_NAME_FIRST[$name]}" != "$rel" ) ]]; then
    RUNTIME_NAME_CONFLICTS=$((RUNTIME_NAME_CONFLICTS + 1))
    echo "ORACLE_REQUIRED_RUNTIME_DUPLICATE_NAME|$name|expected=$rel|existing=${RUNTIME_NAME_FIRST[$name]}|count=$count"
  fi
done

report_name_gate() {
  echo "CANONICAL_NAME_CONFLICTS=$CANONICAL_NAME_CONFLICTS"
  echo "RUNTIME_NAME_CONFLICTS=$RUNTIME_NAME_CONFLICTS"
  echo "RUNTIME_NAME_UNKNOWN=$RUNTIME_NAME_UNKNOWN"
}
if [[ "$MODE" != check && ( "$CANONICAL_NAME_CONFLICTS" -ne 0 || "$RUNTIME_NAME_CONFLICTS" -ne 0 || "$RUNTIME_NAME_UNKNOWN" -ne 0 ) ]]; then
  report_name_gate
  echo "MAIN_SHA=$MAIN_SHA"
  echo "SKILL_SYNC=BLOCKED_SKILL_IDENTITY"
  echo "MAIN_RUNTIME_LOCK=PARTIAL"
  exit 20
fi

sync_blob() {
  local path="$1" canon="$2" rel canon_hash
  # Reject unsupported names only in the authorized synchronization scope.
  if [[ "$path" == *$'\t'* || "$path" == *$'\n'* || "$path" == *$'\r'* || "$path" == *\\* || "$path" == *:* ]]; then
    echo "SKILL_SYNC=BLOCKED_UNSUPPORTED_SOURCE_PATH"
    exit 65
  fi
  rel="${path#"$SKILL_PREFIX"/}"
  canon_hash="$(hash_file "$canon")"
  process_target "PROJECT" "$path" "$canon" "$ROOT/$path" "$canon_hash"
  process_target "RUNTIME" "$path" "$canon" "$RUNTIME_ROOT/$rel" "$canon_hash"
}

write_sync_state() {
  if [[ -f "$STATE_FILE" ]]; then
    while IFS=$'\t' read -r key sha ch th ts; do
      [[ -n "$key" ]] || continue
      if ! grep -Fq "$key"$'\t' "$STATE_TMP"; then
        printf '%s\t%s\t%s\t%s\t%s\n' "$key" "$sha" "$ch" "$th" "$ts" >> "$STATE_TMP"
      fi
    done < "$STATE_FILE"
  fi
  sort -u "$STATE_TMP" > "$STATE_FILE.tmp"
  mv -f "$STATE_FILE.tmp" "$STATE_FILE"
}

# The full-package lane shares the normal lock, target checks, byte comparison,
# install/verification and seal ledger. It never loops over global opt-ins.
package_snapshot() {
  local base="$1" dst="$2" list="$3" item rel actual_hash
  : > "$list"
  target_is_safe "$base" "$dst/SKILL.md" || return 1
  [[ -d "$dst" ]] || return 0
  find "$dst" -mindepth 1 ! -type d -print0 > "$TMP_DIR/package-live" || return 1
  while IFS= read -r -d '' item; do
    rel="${item#"$dst"/}"
    [[ -f "$item" && ! -L "$item" && -n "${PACKAGE_HASH[$rel]:-}" ]] || return 1
    actual_hash="$(hash_file "$item")" || return 1
    printf '%s\t%s\n' "$rel" "$actual_hash"
  done < "$TMP_DIR/package-live" | LC_ALL=C sort > "$list"
}

sync_full_package() {
  local requested="$MODE" prefix package_rel item meta path rel key component kind base dst count before_hash
  package_rel="centraldark-operational-method/Skills/$PACKAGE"
  prefix="$SKILL_PREFIX/$package_rel"
  [[ ! "$ROOT" -ef "$RUNTIME_ROOT" ]] || { echo "SKILL_SYNC=BLOCKED_PACKAGE_ALIAS"; return 65; }
  if [[ "$(git cat-file -t "$MAIN_SHA:$prefix" 2>/dev/null || true)" != tree ]]; then
    echo "SKILL_SYNC=BLOCKED_PACKAGE_MISSING"; return 65
  fi
  local -A PACKAGE_HASH=() spellings=()
  local -a files=()
  local canonical="$TMP_DIR/package-data" expected="$TMP_DIR/package-expected"
  local -A roots=([PROJECT]="$ROOT" [RUNTIME]="$RUNTIME_ROOT")
  local -A destinations=([PROJECT]="$ROOT/$prefix" [RUNTIME]="$RUNTIME_ROOT/$package_rel")
  local project_real runtime_real
  project_real="$(realpath -m "${destinations[PROJECT]}")"
  runtime_real="$(realpath -m "${destinations[RUNTIME]}")"
  if [[ "$OSTYPE" == msys* || "$OSTYPE" == cygwin* ]]; then
    project_real="${project_real,,}"; runtime_real="${runtime_real,,}"
  fi
  if [[ "$project_real" == "$runtime_real" || "$project_real" == "$runtime_real/"* ||
        "$runtime_real" == "$project_real/"* ]]; then
    echo "SKILL_SYNC=BLOCKED_PACKAGE_ALIAS"; return 65
  fi
  mkdir "$canonical"
  git ls-tree -r -z --full-tree "$MAIN_SHA" -- "$prefix/" > "$TMP_DIR/package-tree"
  while IFS= read -r -d '' item; do
    meta="${item%%$'\t'*}"; path="${item#*$'\t'}"; rel="${path#"$prefix"/}"
    if [[ "$path" != "$prefix/"* || ! "$rel" =~ ^[A-Za-z0-9_.-]+(/[A-Za-z0-9_.-]+)*$ ||
          "/$rel/" == */./* || "/$rel/" == */../* || "$rel" == */SKILL.md ||
          "${meta%% *}" != 100644 && "${meta%% *}" != 100755 ]]; then
      echo "SKILL_SYNC=BLOCKED_PACKAGE_SOURCE_PATH"; return 65
    fi
    key="$rel"
    while :; do
      if [[ -n "${spellings[${key,,}]:-}" && "${spellings[${key,,}]}" != "$key" ]]; then
        echo "SKILL_SYNC=BLOCKED_PACKAGE_CASE_COLLISION"; return 65
      fi
      component="${key##*/}"
      case "${component^^}" in
        CON|PRN|AUX|NUL|COM[0-9]|LPT[0-9]|CON.*|PRN.*|AUX.*|NUL.*|COM[0-9].*|LPT[0-9].*|*.)
          echo "SKILL_SYNC=BLOCKED_PACKAGE_SOURCE_PATH"; return 65 ;;
      esac
      spellings["${key,,}"]="$key"
      [[ "$key" == */* ]] || break
      key="${key%/*}"
    done
    [[ -z "${PACKAGE_HASH[$rel]:-}" ]] || return 65
    mkdir -p "$(dirname "$canonical/$rel")"
    git cat-file blob "${meta##* }" > "$canonical/$rel"
    if [[ "${meta%% *}" == 100755 ]]; then chmod 0755 "$canonical/$rel"
    else chmod 0644 "$canonical/$rel"; fi
    PACKAGE_HASH["$rel"]="$(hash_file "$canonical/$rel")"
    files+=("$rel")
  done < "$TMP_DIR/package-tree"
  count="${#files[@]}"
  if [[ "$count" -lt 2 || "$(frontmatter_name "$canonical/SKILL.md")" != "$PACKAGE" ||
        ! -f "$canonical/agents/openai.yaml" ]]; then
    echo "SKILL_SYNC=BLOCKED_PACKAGE_IDENTITY"; return 65
  fi
  for rel in "${files[@]}"; do printf '%s\t%s\n' "$rel" "${PACKAGE_HASH[$rel]}"; done | LC_ALL=C sort > "$expected"
  for kind in PROJECT RUNTIME; do
    base="${roots[$kind]}"; dst="${destinations[$kind]}"
    if ! package_snapshot "$base" "$dst" "$TMP_DIR/before-$kind"; then
      echo "SKILL_SYNC=BLOCKED_PACKAGE_UNEXPECTED_TARGET|$kind"; return 65
    fi
  done

  # Plan every target before changing either tree; one unsafe or locally edited
  # member must not allow a partial update of otherwise eligible members.
  MODE=check
  for rel in "${files[@]}"; do sync_blob "$prefix/$rel" "$canonical/$rel"; done
  if [[ "$ORACLE_REQUIRED" -ne 0 || "$CANONICAL_NAME_CONFLICTS" -ne 0 ||
        "$RUNTIME_NAME_CONFLICTS" -ne 0 || "$RUNTIME_NAME_UNKNOWN" -ne 0 ]]; then
    echo "PACKAGE_FULL=BLOCKED"; return 20
  fi
  printf 'PACKAGE_SCOPE=%s\nMAIN_SHA=%s\nPACKAGE_TREE=%s\nPACKAGE_FILES=%s\n' \
    "$PACKAGE" "$MAIN_SHA" "$(git rev-parse "$MAIN_SHA:$prefix")" "$count"
  if [[ "$UNKNOWN" -eq 0 ]]; then
    echo "PACKAGE_FULL=PASS"; return 0
  fi
  if [[ "$requested" == check ]]; then
    echo "PACKAGE_FULL=PENDING"; return 2
  fi

  mkdir -p "$BACKUP_DIR/full-package"
  for kind in PROJECT RUNTIME; do
    dst="${destinations[$kind]}"
    while IFS=$'\t' read -r rel before_hash; do
      [[ -n "$rel" ]] || continue
      mkdir -p "$(dirname "$BACKUP_DIR/full-package/$kind/$rel")"
      cp -a "$dst/$rel" "$BACKUP_DIR/full-package/$kind/$rel"
      [[ "$(hash_file "$BACKUP_DIR/full-package/$kind/$rel")" == "$before_hash" ]] || return 70
    done < "$TMP_DIR/before-$kind"
    cp "$TMP_DIR/before-$kind" "$BACKUP_DIR/full-package/$kind.sha256.tsv"
  done
  for kind in PROJECT RUNTIME; do
    if ! package_snapshot "${roots[$kind]}" "${destinations[$kind]}" "$TMP_DIR/recheck-$kind" ||
       ! cmp -s "$TMP_DIR/before-$kind" "$TMP_DIR/recheck-$kind"; then
      echo "SKILL_SYNC=BLOCKED_PACKAGE_CHANGED|$kind"; return 20
    fi
  done
  printf 'PACKAGE_BACKUP=%s\n' "$BACKUP_DIR/full-package"
  MODE="$requested"
  UNKNOWN=0; SYNCED=0
  : > "$STATE_TMP"
  for rel in "${files[@]}"; do sync_blob "$prefix/$rel" "$canonical/$rel"; done
  [[ "$ORACLE_REQUIRED" -eq 0 ]] || { echo "PACKAGE_FULL=BLOCKED"; return 20; }
  for kind in PROJECT RUNTIME; do
    if ! package_snapshot "${roots[$kind]}" "${destinations[$kind]}" "$TMP_DIR/after-$kind" ||
       ! cmp -s "$expected" "$TMP_DIR/after-$kind"; then
      echo "PACKAGE_FULL=VERIFY_FAIL|$kind"; return 70
    fi
  done
  write_sync_state
  printf 'PACKAGE_BACKUP=PASS\nPACKAGE_FULL=PASS\n'
}

if [[ -n "$PACKAGE" ]]; then
  sync_full_package
  exit 0
fi

for path in "${OPT_IN_PATHS[@]}"; do
  canon="$TMP_DIR/canonical"
  git show "$MAIN_SHA:$path" > "$canon"

  AUTOSYNC=$((AUTOSYNC + 1))
  # Read this opt-in only from the header of the canonical SKILL.md.
  references_opt_in=0
  if frontmatter_flag "$canon" centraldark_autosync_references; then
    references_opt_in=1
  fi
  sync_blob "$path" "$canon"

  if [[ "$references_opt_in" -eq 1 ]]; then
    prefix="${path%/SKILL.md}/references/"
    for ref_path in "${REGULAR_PATHS[@]}"; do
      [[ "$ref_path" == "$prefix"*.md ]] || continue
      relative="${ref_path#"$prefix"}"
      # This explicit directory allowlist covers direct Markdown files only.
      # Never recurse into implementations, nested skills or other owners.
      [[ "$relative" != */* && "$relative" != SKILL.md ]] || continue
      git show "$MAIN_SHA:$ref_path" > "$TMP_DIR/reference"
      REFERENCES=$((REFERENCES + 1))
      CURRENT_REFERENCE_KEYS["RUNTIME:$ref_path"]=1
      sync_blob "$ref_path" "$TMP_DIR/reference"
    done
  fi
done
[[ "$AUTOSYNC" -gt 0 ]] || { echo "SKILL_SYNC=BLOCKED_NO_OPT_IN"; exit 65; }

# A previously sealed reference can be removed from main or leave opt-in scope.
# Never delete its live copy implicitly, and never claim convergence while it remains.
for key in "${!PREV_HASH[@]}"; do
  [[ "$key" == "RUNTIME:$SKILL_PREFIX/"*/references/*.md ]] || continue
  [[ -z "${CURRENT_REFERENCE_KEYS[$key]:-}" ]] || continue
  path="${key#RUNTIME:}"
  rel="${path#"$SKILL_PREFIX"/}"
  ref_name="${rel##*/references/}"
  [[ "$ref_name" != */* && "$ref_name" != SKILL.md ]] || continue
  # Reject unexpected historical paths before observing their target.
  if [[ "$rel" == ../* || "$rel" == */../* || "$rel" == /* || "$rel" == *\\* || "$rel" == *:* ]]; then
    ORACLE_REQUIRED=$((ORACLE_REQUIRED + 1))
    echo "ORACLE_REQUIRED_RUNTIME_UNSAFE_PREVIOUS_REFERENCE"
    continue
  fi
  target="$RUNTIME_ROOT/$rel"
  if [[ -e "$target" || -L "$target" ]]; then
    ORACLE_REQUIRED=$((ORACLE_REQUIRED + 1))
    echo "ORACLE_REQUIRED_RUNTIME_RETAINED_REFERENCE|$path"
  fi
done

if [[ "$MODE" == "apply" || "$MODE" == "seal" ]]; then
  write_sync_state
fi

# Hermes native catalog registration is independent of opt-in sync.
# Registered does not imply loaded, usable, executed or healthy.
report_native_catalog_binding() {
  local catalog_root="$ROOT/$SKILL_PREFIX" config="$HERMES_HOME/config.yaml"
  if [[ ! -d "$catalog_root" || -L "$catalog_root" ]]; then
    echo "HERMES_NATIVE_CATALOG_BINDING=SOURCE_UNAVAILABLE"
    return
  fi
  if [[ ! -f "$config" || -L "$config" ]]; then
    echo "HERMES_NATIVE_CATALOG_BINDING=CONFIG_UNAVAILABLE"
    return
  fi
  if awk -v target="$catalog_root" '
    /^skills:[[:space:]]*$/ { in_skills=1; next }
    in_skills && /^[^[:space:]#]/ { in_skills=0; in_dirs=0 }
    in_skills && /^  external_dirs:[[:space:]]*$/ { in_dirs=1; next }
    in_dirs && /^  [A-Za-z_][A-Za-z_0-9]*:/ { in_dirs=0 }
    in_dirs && /^    -[[:space:]]+/ {
      path=$0
      sub(/^    -[[:space:]]+/, "", path)
      gsub(/"/, "", path)
      if (path == target) found=1
    }
    END { exit(found ? 0 : 1) }
  ' "$config"; then
    echo "HERMES_NATIVE_CATALOG_BINDING=CONFIGURED"
  else
    echo "HERMES_NATIVE_CATALOG_BINDING=NOT_CONFIGURED"
  fi
}

report_native_catalog_binding
echo "MAIN_SOURCE_SKILL_FILES=${#SKILL_PATHS[@]}"
echo "HERMES_NATIVE_CATALOG_LOADED=UNKNOWN"
echo "HERMES_NATIVE_CATALOG_EXECUTED=UNKNOWN"

echo "MAIN_SHA=$MAIN_SHA"
echo "AUTOSYNC_SKILLS=$AUTOSYNC"
echo "AUTOSYNC_REFERENCES=$REFERENCES"
echo "TARGETS=$(((AUTOSYNC + REFERENCES) * 2))"
echo "SYNCED=$SYNCED"
echo "INSTALLED=$INSTALLED"
echo "UPDATED=$UPDATED"
echo "ORACLE_REQUIRED=$ORACLE_REQUIRED"
echo "UNKNOWN=$UNKNOWN"
report_name_gate

if [[ "$ORACLE_REQUIRED" -eq 0 && "$UNKNOWN" -eq 0 && "$CANONICAL_NAME_CONFLICTS" -eq 0 && "$RUNTIME_NAME_CONFLICTS" -eq 0 && "$RUNTIME_NAME_UNKNOWN" -eq 0 ]]; then
  echo "MAIN_RUNTIME_LOCK=PASS"
else
  echo "MAIN_RUNTIME_LOCK=PARTIAL"
fi

if [[ "$MODE" == "seal" && ( "$ORACLE_REQUIRED" -ne 0 || "$UNKNOWN" -ne 0 ) ]]; then
  exit 20
fi
