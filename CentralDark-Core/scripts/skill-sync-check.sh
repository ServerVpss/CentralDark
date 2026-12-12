#!/usr/bin/env bash
set -euo pipefail

MODE="check"
case "${1:-}" in
  --check|"") MODE="check" ;;
  --apply) MODE="apply" ;;
  --seal) MODE="seal" ;;
  *) echo "usage: $0 [--check|--apply|--seal]" >&2; exit 64 ;;
esac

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
if [[ "$REF" == "origin/main" ]]; then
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
git ls-tree -r -z --full-tree "$MAIN_SHA" -- "$SKILL_PREFIX" > "$TMP_DIR/tree"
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
  frontmatter_flag "$TMP_DIR/identity" centraldark_autosync || continue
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
