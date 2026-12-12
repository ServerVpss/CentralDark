#!/usr/bin/env bash
# =============================================================================
# PADRAO CANONICO — writer automatico na main (anti falso-verde)
# =============================================================================
# Owner: scripts/lupa/writer-safe-push-main.sh
# Consumidores: notion-sync, estado-retomada, painel-vivo, painel-validacao,
#               linear-pendencias-sync (+ qualquer writer automatico futuro)
#
# Contrato:
# - ZERO rebase -X ours
# - ZERO force-push
# - ZERO merge cego
# - Cada tentativa observa origin/main fresca em worktree descartavel
# - Regenera (se REGENERATE_CMD) OU reaplica payload local (PATHS)
# - Gate global obrigatorio antes do push
# - Push rejeitado por concorrencia => retry (max MAX_TRIES)
# - Apos esgotar tentativas => fail-closed com TAG_BLOCKED_DIVERGENCE
#
# Env obrigatoria:
#   WRITER_TAG        ex: NOTION_REPORT | ESTADO_RETOMADA | PAINEL_VIVO
#   COMMIT_MESSAGE    mensagem do commit (pode ter quebras via $'...\n...')
#   PATHS             paths relativos separados por espaco (escopo do writer)
#
# Env opcional:
#   AUTO_DISCOVER     1 = descobrir delta rastreado elegível no mesmo owner
#   AUTO_DISCOVER_SCOPE prefixes relativos separados por virgula (obrigatorio com AUTO_DISCOVER)
#   DRY_RUN            1 = mostrar seleção e não criar worktree/commit/push
#   REGENERATE_CMD    comando rodado DENTRO do worktree antes do git add
#   MAX_TRIES         default 3
#   GIT_AUTHOR_NAME   default CentralDark Bot
#   GIT_AUTHOR_EMAIL  default bot@centralldark.com
#   SOURCE_ROOT       raiz com payload ja gerado (default: cwd)
#   PAYLOAD_BASE_SHA  commit usado para preparar o payload (default: HEAD inicial);
#                     imutavel durante retries; mudanca remota no escopo bloqueia
#   PYTHON_BIN        Python comprovado para gates (default: python)
#   WRITER_SPARSE     default 1 = materializar contrato + escopo no worktree
#   WRITER_FULL_CHECKOUT_REASON  justificativa obrigatoria quando WRITER_SPARSE=0
#   WRITER_TRACE_PR    PR existente da missao para recibo e readback antes da faxina
#   WRITER_TRACE_REPO  repo oficial do recibo (default: GITHUB_REPOSITORY)
#   Sem rota de recibo validada, nao criar bancada nem publicar; falha posterior preserva o delta.
#   WRITER_TEMP_ROOT   raiz autorizada; Casa usa F:/_worktrees por default
#   WRITER_SPARSE_PATHS paths extras para dependencias dos gates, separados por espaco
# =============================================================================
set -euo pipefail

WRITER_TAG="${WRITER_TAG:?WRITER_TAG obrigatorio}"
COMMIT_MESSAGE="${COMMIT_MESSAGE:?COMMIT_MESSAGE obrigatorio}"
AUTO_DISCOVER="${AUTO_DISCOVER:-0}"
AUTO_DISCOVER_SCOPE="${AUTO_DISCOVER_SCOPE:-}"
DRY_RUN="${DRY_RUN:-0}"
PATHS="${PATHS:-}"
REGENERATE_CMD="${REGENERATE_CMD:-}"
MAX_TRIES="${MAX_TRIES:-3}"
GIT_AUTHOR_NAME="${GIT_AUTHOR_NAME:-CentralDark Bot}"
GIT_AUTHOR_EMAIL="${GIT_AUTHOR_EMAIL:-bot@centralldark.com}"
SOURCE_ROOT="${SOURCE_ROOT:-$(pwd)}"
PAYLOAD_BASE_SHA="${PAYLOAD_BASE_SHA:-$(git rev-parse HEAD)}"
PYTHON_BIN="${PYTHON_BIN:-python}"
WRITER_SPARSE="${WRITER_SPARSE:-1}"
WRITER_FULL_CHECKOUT_REASON="${WRITER_FULL_CHECKOUT_REASON:-}"
WRITER_TRACE_PR="${WRITER_TRACE_PR:-}"
WRITER_TRACE_REPO="${WRITER_TRACE_REPO:-${GITHUB_REPOSITORY:-}}"
WRITER_SPARSE_PATHS="${WRITER_SPARSE_PATHS:-}"
REPO_ROOT="$(git rev-parse --show-toplevel)"
cd "$REPO_ROOT"

if ! [[ "$WRITER_TAG" =~ ^[A-Za-z0-9_-]+$ && "$MAX_TRIES" =~ ^[1-9][0-9]*$ ]] ||
   ! [[ "$WRITER_SPARSE" == 0 || "$WRITER_SPARSE" == 1 ]]; then
  echo "WRITER_ARGUMENT_INVALID=1" >&2
  exit 2
fi
if ! [[ "$PAYLOAD_BASE_SHA" =~ ^[0-9a-fA-F]{40}$|^[0-9a-fA-F]{64}$ ]] ||
   ! git cat-file -e "$PAYLOAD_BASE_SHA^{commit}" 2>/dev/null; then
  echo "${WRITER_TAG}_PAYLOAD_BASE_INVALID=1" >&2
  exit 2
fi
readonly PAYLOAD_BASE_SHA
if [ "$WRITER_SPARSE" = "0" ]; then
  if ! [[ "$WRITER_FULL_CHECKOUT_REASON" =~ [^[:space:]] ]]; then
    echo "${WRITER_TAG}_FULL_CHECKOUT_REASON_REQUIRED=1" >&2
    exit 2
  fi
  echo "${WRITER_TAG}_FULL_CHECKOUT_EXCEPTION=$WRITER_FULL_CHECKOUT_REASON"
fi

# shellcheck disable=SC2206
if [ "$AUTO_DISCOVER" = "1" ]; then
  if [ -n "$PATHS" ]; then
    echo "${WRITER_TAG}_AUTO_DISCOVER_PATHS_CONFLICT=1" >&2
    exit 2
  fi
  [ -n "$AUTO_DISCOVER_SCOPE" ] || {
    echo "${WRITER_TAG}_AUTO_DISCOVER_SCOPE_REQUIRED=1" >&2
    exit 2
  }
  IFS=',' read -r -a SCOPE_ARR <<< "$AUTO_DISCOVER_SCOPE"
  for prefix in "${SCOPE_ARR[@]}"; do
    case "$prefix" in
      ""|.|/*|*../*|../*|*"$'\n'"*|*"$'\r'"*)
        echo "${WRITER_TAG}_AUTO_DISCOVER_SCOPE_INVALID=1" >&2
        exit 2 ;;
    esac
  done
  mapfile -d '' -t RAW_PATH_ARR < <(git diff HEAD --name-only -z --diff-filter=ACMRTUXB -- .)
  PATH_ARR=()
  for p in "${RAW_PATH_ARR[@]}"; do
    in_scope=0
    for prefix in "${SCOPE_ARR[@]}"; do
      case "$p" in
        "$prefix"|"$prefix"/*) in_scope=1; break ;;
      esac
    done
    [ "$in_scope" -eq 1 ] || continue
    base=$(basename "$p")
    case "$p" in
      .env|.env.*|*/.env|*/.env.*|*secret*|*token*|*credential*|*password*|*.pem|*.key|*.crt|*.p12|*.pfx|.venv_status|*/.venv_status/*|node_modules|*/node_modules/*|.venv|*/.venv/*|__pycache__|*/__pycache__/*|.pytest_cache|*/.pytest_cache/*|dist|*/dist/*|build|*/build/*|*.zip|*.7z|*.tar|*.tgz|*.gz|*/status/*|status/*|*/logs/*|logs/*|*/missions/*|missions/*|*.next_run|*.state.json|*.estado.json|*analyst-decision.json|*last-report.json|*graph.json|status.json|*/status.json|*-health.json|*-status.json|*.jsonl|*.npmrc|*.netrc|id_rsa|kubeconfig|*.pem|*.pub|*.p12|*.pfx|*.jks|*.keystore|*.truststore|*.cer|*.sig|*.asc|*.gpg|*.gnupg|*.b64|*.base64|*.env.local|*.env.production|*.env.staging|*.env.test|*.env.development|*.credentials|*credentials*|*credential*|*auth*token*|*access*token*|*refresh*token*|*api*key*|*apikey*|*private*key*|*public*key*|*ssh*key*|*id_*|*.ssh*|*.ssh/config|*.ssh/known_hosts|*.ssh/id_*|*.ssh/agent|*.ssh/authorized_keys|*.ssh/id_ed25519|*.ssh/id_rsa|*.ssh/id_ecdsa|*.ssh/id_dsa|*.ssh/id_xmss|*.ssh/id_bliss|*.ssh/id_gssapi_krb5|*.ssh/id_whatevs)
        continue ;;
    esac
    case "$base" in
      GRAFO-VIVO.md|latest.md|ESTADO-DA-RETOMADA.md) continue ;;
    esac
    PATH_ARR+=("$p")
  done
  if [ "${#PATH_ARR[@]}" -eq 0 ]; then
    echo "${WRITER_TAG}_NO_ELIGIBLE_TRACKED_DELTA=1"
    exit 0
  fi
  printf '🔎 %s AUTO_DISCOVER_PATHS=%s\n' "$WRITER_TAG" "${PATH_ARR[*]}"
else
  [ -n "$PATHS" ] || { echo "PATHS ou AUTO_DISCOVER=1 obrigatorio" >&2; exit 2; }
  read -r -a PATH_ARR <<< "$PATHS"
fi

for p in "${PATH_ARR[@]}"; do
  case "$p" in
    ""|.|./|*./|*/.|*/./*|/*|*..*|*"$'\n'"*|*"$'\r'"*|*[[:space:]]*)
      echo "${WRITER_TAG}_PATH_INVALID=1" >&2
      exit 2 ;;
  esac
  if [[ "$p" =~ (^|/)\./?($|/) ]]; then
    echo "${WRITER_TAG}_PATH_INVALID=1" >&2
    exit 2
  fi
  if [[ "$p" == *'*'* || "$p" == *'?'* || "$p" == *'['* || "$p" == *']'* || "$p" == *'{'* || "$p" == *'}'* || "$p" == *';'* || "$p" == *'='* || "$p" == *'\\'* || "$p" == *'('* || "$p" == *')'* ]]; then
    echo "${WRITER_TAG}_PATH_INVALID=1" >&2
    exit 2
  fi
  if [[ "$p" != apps/modulos/mcp/dist/* ]]; then
    case "$p" in
      .env|.env.*|*/.env|*/.env.*|*secret*|*token*|*credential*|*password*|.venv_status|*/.venv_status/*|node_modules|*/node_modules/*|.venv|*/.venv/*|__pycache__|*/__pycache__/*|.pytest_cache|*/.pytest_cache/*|dist|*/dist/*|build|*/build/*|*.zip|*.7z|*.tar|*.tgz|*.gz|*/status/*|status/*|*/logs/*|logs/*|*/missions/*|missions/*|*.next_run|*.state.json|*.estado.json|*analyst-decision.json|*last-report.json|*graph.json|status.json|*/status.json|*-health.json|*-status.json|*.jsonl|*.npmrc|*.netrc|id_rsa|kubeconfig|*.pem|*.pub|*.p12|*.pfx|*.jks|*.keystore|*.truststore|*.cer|*.sig|*.asc|*.gpg|*.gnupg|*.b64|*.base64|*.env.local|*.env.production|*.env.staging|*.env.test|*.env.development|*.credentials|*credentials*|*credential*|*auth*token*|*access*token*|*refresh*token*|*api*key*|*apikey*|*private*key*|*public*key*|*ssh*key*|*id_*|*.ssh*|*.ssh/config|*.ssh/known_hosts|*.ssh/id_*|*.ssh/agent|*.ssh/authorized_keys|*.ssh/id_ed25519|*.ssh/id_rsa|*.ssh/id_ecdsa|*.ssh/id_dsa|*.ssh/id_xmss|*.ssh/id_bliss|*.ssh/id_gssapi_krb5|*.ssh/id_whatevs)
        echo "${WRITER_TAG}_PATH_FORBIDDEN=1" >&2
        exit 2 ;;
    esac
  fi
done

if [ "$DRY_RUN" = "1" ]; then
  printf '🧾 %s DRY_RUN=1; nenhuma worktree, alteração, commit ou publicação será feita\n' "$WRITER_TAG"
  exit 0
fi

has_payload() {
  local p
  for p in "${PATH_ARR[@]}"; do
    if [ -e "$SOURCE_ROOT/$p" ]; then
      return 0
    fi
  done
  return 1
}

if [ -z "$REGENERATE_CMD" ] && ! has_payload; then
  echo "${WRITER_TAG}_NO_PAYLOAD=1"
  exit 0
fi

# Use the existing owner for workspace identity and final absence readback.
EPHEMERAL_HELPER="$REPO_ROOT/CentralDark-Core/scripts/centraldark/ephemeral-workspace.mjs"
if [ ! -f "$EPHEMERAL_HELPER" ]; then
  EPHEMERAL_HELPER="$REPO_ROOT/scripts/centraldark/ephemeral-workspace.mjs"
fi
[ -f "$EPHEMERAL_HELPER" ] || { echo "${WRITER_TAG}_EPHEMERAL_OWNER_MISSING=1" >&2; exit 2; }
if [ "${COMPUTERNAME:-}" = "SEGREDO" ]; then
  TASK_ROOT="${WRITER_TEMP_ROOT:-F:/_worktrees}"
else
  TASK_ROOT="${WRITER_TEMP_ROOT:-${RUNNER_TEMP:-${TMPDIR:-/tmp}}}"
fi
[ -d "$TASK_ROOT" ] || { echo "${WRITER_TAG}_TEMP_ROOT_MISSING=1" >&2; exit 2; }
TASK_ROOT="$(cd "$TASK_ROOT" && pwd -P)"
TASK_NAME="writer-$WRITER_TAG-$$-$RANDOM-$RANDOM"
TASK_TEMP="$TASK_ROOT/$TASK_NAME"
WORKTREE=""
CLEANUP_ALLOWED=0
RETAINED_ATTEMPTS=0
cleanup_trace() {
  local phase="$1" body="$2" pr number comment readback
  if ! [[ "$WRITER_TRACE_PR" =~ ^[1-9][0-9]*$ ]] ||
     [ "${WRITER_TRACE_REPO,,}" != "servervpss/centraldark" ] ||
     ! command -v gh >/dev/null 2>&1; then
    echo "${WRITER_TAG}_PENDING_CLEANUP reason=PR_TRACE_ROUTE_MISSING phase=$phase" >&2
    return 1
  fi
  pr="repos/$WRITER_TRACE_REPO"
  number="$(gh api --hostname github.com "$pr/pulls/$WRITER_TRACE_PR" --jq .number)" || return 1
  [ "$number" = "$WRITER_TRACE_PR" ] || return 1
  comment="$(gh api --hostname github.com --method POST "$pr/issues/$WRITER_TRACE_PR/comments" -f "body=$body" --jq .id)" || return 1
  [[ "$comment" =~ ^[1-9][0-9]*$ ]] || return 1
  readback="$(gh api --hostname github.com "$pr/issues/comments/$comment" --jq .body)" || return 1
  [ "$readback" = "$body" ] || return 1
  echo "${WRITER_TAG}_TRACE_READBACK=$comment phase=$phase"
}
# Verify the actual durable trace route and scope before creating any workspace.
# Do not guess a PR number or create a new PR automatically.
if ! cleanup_trace START "WRITER=$WRITER_TAG PHASE=WORKSPACE_PLANNED BASE=$PAYLOAD_BASE_SHA TEMP=$TASK_TEMP SCOPE=${PATH_ARR[*]}"; then
  echo "${WRITER_TAG}_TRACE_ROUTE_REQUIRED=1 no_workspace_created=true" >&2
  exit 22
fi
measure_scoped_base() {
  git fetch --no-tags origin refs/heads/main || return 1
  BASE_SHA="$(git rev-parse FETCH_HEAD)" || return 1
  # Immutable payload base: unrelated remote advances are OK, scoped changes are not.
  if ! git diff --quiet "$PAYLOAD_BASE_SHA" "$BASE_SHA" -- "${PATH_ARR[@]}"; then
    echo "${WRITER_TAG}_BLOCKED_SCOPED_DRIFT payload_base=$PAYLOAD_BASE_SHA remote=$BASE_SHA" >&2
    return 21
  fi
}
measure_scoped_base || exit $?
node "$EPHEMERAL_HELPER" create --root "$TASK_ROOT" --name "$TASK_NAME" \
  --owner "$WRITER_TAG" --purpose git-worktree-publication
cleanup_worktree() {
  [ -n "$WORKTREE" ] || return 1
  [ "$CLEANUP_ALLOWED" -eq 1 ] || return 1
  local head remote status registered path outcome links
  head="$(git -C "$WORKTREE" rev-parse HEAD)" || return 1
  remote="$(git ls-remote origin refs/heads/main | cut -f1)" || return 1
  [ "$head" = "$remote" ] || return 1
  status="$(git -C "$WORKTREE" status --porcelain=v1 --untracked-files=all --ignored=matching)" || return 1
  [ -z "$status" ] || return 1
  links="$(find "$WORKTREE" -type l -print -quit)" || return 1
  [ -z "$links" ] || return 1
  path="$(git -C "$WORKTREE" rev-parse --show-toplevel)" || return 1
  outcome=PUSH_READBACK_AND_GATES_PASS
  if [ "$head" = "$BASE_SHA" ]; then outcome=NO_CHANGE; fi
  cleanup_trace BEFORE "WRITER=$WRITER_TAG PHASE=TRACE_BEFORE_DELETE SHA=$head WORKTREE=$path TEMP=$TASK_TEMP RESULT=$outcome STATUS=VERIFIED_MAIN_CLEAN" || return 1
  git worktree remove "$WORKTREE" || return 1
  [ ! -e "$WORKTREE" ] || return 1
  registered="$(git worktree list --porcelain)" || return 1
  if printf '%s\n' "$registered" | grep -Fxq "worktree $path"; then return 1; fi
  WORKTREE=""
  cleanup_trace AFTER "WRITER=$WRITER_TAG PHASE=DELETE_READBACK SHA=$head WORKTREE=$path STATUS=ABSENT_AND_UNREGISTERED" || return 1
}
cleanup_writer() {
  local result=$? unexpected links
  trap - EXIT
  if [ "$result" -ne 0 ] || [ "$CLEANUP_ALLOWED" -ne 1 ] ||
     [ "$RETAINED_ATTEMPTS" -ne 0 ] || ! cleanup_worktree; then
    echo "${WRITER_TAG}_PENDING_CLEANUP temp=$TASK_TEMP worktree=$WORKTREE result=$result" >&2
    exit "$result"
  fi
  # Only the canonical marker and the copy of the input payload may remain.
  if ! unexpected="$(find "$TASK_TEMP" -mindepth 1 -maxdepth 1 ! -name payload ! -name .centraldark-ephemeral.json -print -quit)" ||
     ! links="$(find "$TASK_TEMP" -type l -print -quit)" ||
     [ -n "$unexpected" ] || [ -n "$links" ]; then
    echo "${WRITER_TAG}_PENDING_CLEANUP temp=$TASK_TEMP reason=UNCLASSIFIED_RESIDUE" >&2
    exit "$result"
  fi
  if ! node "$EPHEMERAL_HELPER" cleanup --path "$TASK_TEMP" || [ -e "$TASK_TEMP" ]; then
    echo "${WRITER_TAG}_PENDING_CLEANUP temp=$TASK_TEMP reason=TEMP_READBACK_FAILED" >&2
    exit 1
  fi
  if ! cleanup_trace AFTER_TEMP "WRITER=$WRITER_TAG PHASE=DELETE_READBACK TEMP=$TASK_TEMP STATUS=ABSENT"; then
    echo "${WRITER_TAG}_PENDING_CLEANUP reason=FINAL_TRACE_READBACK_MISSING" >&2
    exit 1
  fi
  echo "${WRITER_TAG}_WORKTREE_CLEANUP=PASS"
  exit "$result"
}
trap cleanup_writer EXIT
trap 'exit 130' INT
trap 'exit 143' TERM

PAYLOAD_DIR=""
if [ -z "$REGENERATE_CMD" ]; then
  PAYLOAD_DIR="$TASK_TEMP/payload"
  mkdir -p "$PAYLOAD_DIR"
  for p in "${PATH_ARR[@]}"; do
    if [ -e "$SOURCE_ROOT/$p" ]; then
      mkdir -p "$PAYLOAD_DIR/$(dirname "$p")"
      cp -a "$SOURCE_ROOT/$p" "$PAYLOAD_DIR/$p"
    fi
  done
fi

for TRY in $(seq 1 "$MAX_TRIES"); do
  echo "🔄 ${WRITER_TAG} tentativa $TRY/$MAX_TRIES"
  # The first base was measured before allocating the workspace.
  if [ "$TRY" -gt 1 ]; then measure_scoped_base || exit $?; fi
  if git cat-file -e "$BASE_SHA:CentralDark-Core/CENTRALDARK_AI_BOOT.yaml" 2>/dev/null; then
    CONTRACT_PREFIX="CentralDark-Core/"
  else
    CONTRACT_PREFIX=""
  fi
  WORKTREE="$TASK_TEMP/worktree-$TRY"

  if [ -e "$WORKTREE" ]; then
    echo "❌ WORKTREE_TEMP_JA_EXISTE=$WORKTREE"
    exit 1
  fi

  if [ "$WRITER_SPARSE" = "1" ]; then
    git worktree add --detach --no-checkout "$WORKTREE" "$BASE_SHA"
    # info/sparse-checkout belongs to this linked worktree. Per-command config
    # avoids changing core.sparseCheckout or extensions.worktreeConfig for Casa.
    SPARSE_FILE="$(git -C "$WORKTREE" rev-parse --path-format=absolute --git-path info/sparse-checkout)"
    mkdir -p "$(dirname "$SPARSE_FILE")"
    {
      printf '/*\n!/*/\n/.github/\n'
      if [ -n "$CONTRACT_PREFIX" ]; then
        printf '/CentralDark-Core/*\n!/CentralDark-Core/*/\n'
      fi
      for p in docs scripts .agents .github .claude skills; do
        printf '/%s%s/\n' "$CONTRACT_PREFIX" "$p"
      done
      for p in "${PATH_ARR[@]}"; do printf '/%s\n' "$p"; done
      read -r -a SPARSE_EXTRA_ARR <<< "$WRITER_SPARSE_PATHS"
      for p in "${SPARSE_EXTRA_ARR[@]}"; do
        if ! [[ "$p" =~ ^[[:alnum:]_.@/-]+$ ]] || [[ "$p" == /* || "$p" == *..* ]]; then
          echo "${WRITER_TAG}_SPARSE_PATH_INVALID=1" >&2
          exit 2
        fi
        printf '/%s\n' "$p"
      done
    } > "$SPARSE_FILE"
    git -C "$WORKTREE" -c core.sparseCheckout=true -c core.sparseCheckoutCone=false read-tree -mu HEAD
  else
    git worktree add --detach "$WORKTREE" "$BASE_SHA"
  fi

  # Não execute o corpo dentro de `if ( ... )`: Bash desativa `errexit`
  # para comandos usados como condição, o que pode transformar gate vermelho
  # em push falso-verde. Execute a subshell fora da condição e capture RC.
  STATUS=0
  set +e
  (
    set -euo pipefail
    cd "$WORKTREE"
    CONTRACT_ROOT="$WORKTREE/${CONTRACT_PREFIX%/}"

    if [ -n "$REGENERATE_CMD" ]; then
      # Não carregar perfil/rc/BASH_ENV aqui. Bootstrap de shell pode executar `cd` e tirar
      # o regenerate do worktree limpo, aplicando delta no checkout operacional.
      # A subshell já está posicionada no worktree canônico desta tentativa.
      REGENERATE_CWD="$(pwd -P)"
      EXPECTED_WORKTREE="$(cd "$WORKTREE" && pwd -P)"
      if [ "$REGENERATE_CWD" != "$EXPECTED_WORKTREE" ]; then
        echo "${WRITER_TAG}_REGENERATE_CWD_MISMATCH expected=$EXPECTED_WORKTREE observed=$REGENERATE_CWD" >&2
        exit 1
      fi
      env -u BASH_ENV -u ENV /bin/bash --noprofile --norc -c "$REGENERATE_CMD"
      if [ "$(pwd -P)" != "$EXPECTED_WORKTREE" ]; then
        echo "${WRITER_TAG}_REGENERATE_ESCAPED_WORKTREE expected=$EXPECTED_WORKTREE observed=$(pwd -P)" >&2
        exit 1
      fi
    else
      for p in "${PATH_ARR[@]}"; do
        if [ -e "$PAYLOAD_DIR/$p" ]; then
          mkdir -p "$(dirname "$p")"
          rm -rf "$p"
          cp -a "$PAYLOAD_DIR/$p" "$p"
        fi
      done
    fi

    git add -- "${PATH_ARR[@]}"
    if git diff --cached --quiet; then
      echo "${WRITER_TAG}_NO_CHANGE=1"
      exit 0
    fi

    git -c user.name="$GIT_AUTHOR_NAME" -c user.email="$GIT_AUTHOR_EMAIL" commit -m "$COMMIT_MESSAGE"

    HEAD_SHA="$(git rev-parse HEAD)"
    echo "🚪 Gate global pré-main tag=$WRITER_TAG base=${BASE_SHA:0:12} head=${HEAD_SHA:0:12}"
    if [ -f "$CONTRACT_ROOT/scripts/trigger-fabric/verify_repo_contract.py" ]; then
      (cd "$CONTRACT_ROOT" && "$PYTHON_BIN" scripts/trigger-fabric/verify_repo_contract.py .)
    fi

    RESPONSE_CONTRACT="$CONTRACT_ROOT/docs/CONSCIENCIA/PADRAO-RESPOSTA-SEGREDO-CHEFE.md"
    test -f "$RESPONSE_CONTRACT" || {
      echo "CHEFE_SYSTEMATIC_PROOF_CONTRACT=FAIL reason=MISSING_OWNER"
      exit 1
    }
    for needle in \
      'CHEFE_SYSTEMATIC_PROOF_REQUIRED=true' \
      'SYSTEMATIC_PROOF_REQUIRED_FOR_MATERIAL_CONFIRMATIONS=true' \
      'CONFIRMATIONS_ONE_TOPIC_BELOW_ANOTHER=true' \
      'CONFIRMATIONS_MUST_INCLUDE_ALL_MATERIAL_PROVEN_ITEMS_IN_SCOPE=true' \
      'PROOF_REF_REQUIRED_FOR_PROVEN=true' \
      'SAME_TARGET_PROOF_REQUIRED=true' \
      'SAME_HEAD_REQUIRED_FOR_GIT_CLAIMS=true' \
      'SOURCE_ROLE_MUST_BE_QUALIFIED=true' \
      'NO_REGRESSION_OF_EXISTING_RESPONSE_LAYERS=true' \
      'EXISTING_PROVEN_FORMATS_REMAIN_REQUIRED=true' \
      'EVIDENCE_MUST_MATCH_CLAIM=true' \
      'ZERO_TRUST_FOR_MATERIAL_CLAIMS=true' \
      'GREEN_WITHOUT_RECONSTRUCTIBLE_PROOF=INCOMPLETE'
    do
      grep -Fq "$needle" "$RESPONSE_CONTRACT" || {
        echo "CHEFE_SYSTEMATIC_PROOF_CONTRACT=FAIL missing=$needle"
        exit 1
      }
    done
    echo "CHEFE_SYSTEMATIC_PROOF_CONTRACT=PASS"

    (
      cd "$CONTRACT_ROOT"
      node scripts/lupa/validar-continuidade-global.mjs --repo-root .
      node scripts/lupa/validar-porta-de-entrada.mjs --repo-root .
    )

    if git push origin HEAD:main; then
      REMOTE_HEAD="$(git ls-remote origin refs/heads/main | cut -f1)"
      if [ "$REMOTE_HEAD" != "$HEAD_SHA" ]; then
        echo "❌ ${WRITER_TAG}_REMOTE_HEAD_MISMATCH expected=$HEAD_SHA observed=$REMOTE_HEAD"
        exit 1
      fi
      echo "REMOTE_HEAD_VERIFIED=$REMOTE_HEAD"
      echo "✅ ${WRITER_TAG}_PUSH_OK tentativa=$TRY head=${HEAD_SHA:0:12} remote=${REMOTE_HEAD:0:12}"
      exit 0
    fi

    echo "⚠️ ${WRITER_TAG}_PUSH_REJECTED tentativa=$TRY — concorrencia; observando main de novo"
    exit 75
  )
  STATUS=$?
  set -e

  if [ "$STATUS" -eq 0 ]; then
    CLEANUP_ALLOWED=1
    exit 0
  fi
  # Failed/rejected attempts can contain unpublished commits; do not discard them.
  RETAINED_ATTEMPTS=$((RETAINED_ATTEMPTS + 1))
  echo "${WRITER_TAG}_WORKTREE_PRESERVED=$WORKTREE status=$STATUS" >&2
  WORKTREE=""
  if [ "$STATUS" -ne 75 ]; then
    echo "❌ ${WRITER_TAG}_FAIL status=$STATUS (nao concorrencial)"
    exit "$STATUS"
  fi

  sleep 2
done

echo "${WRITER_TAG}_BLOCKED_DIVERGENCE apos ${MAX_TRIES} tentativas"
exit 1
