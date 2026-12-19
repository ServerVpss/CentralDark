#!/usr/bin/env bash
set -Eeuo pipefail

SCRIPT_DIR="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
DISCOVERED_REPO="$(git -C "$SCRIPT_DIR" rev-parse --show-toplevel 2>/dev/null || true)"
REPO="${CENTRALDARK_REPO:-$DISCOVERED_REPO}"
[[ -n "$REPO" ]] || { echo "CENTRALDARK_REPO_NOT_DISCOVERED"; exit 2; }
SCRATCH="${CENTRALDARK_SCRATCH:-$REPO/_worktrees/main-pinned-runtime-fastpath}"
LOCK="${CENTRALDARK_FASTPATH_LOCK:-/tmp/centraldark-main-pinned-fastpath.lock}"
BACKUP_ROOT="${CENTRALDARK_FASTPATH_BACKUP_ROOT:-$REPO/logs/backups/main-pinned}"
TMP_ROOT="${CENTRALDARK_TMP_ROOT:-${TMPDIR:-$REPO/.tmp}}"
OWNER=""
SOURCE=""
DRY_RUN=0
PROOF_FAIL_AFTER_PROMOTION=0
MCP_NEEDS_BUILD=0
# Atualizacao coerente src+dist do mesmo MCP; sem segundo executor.
MCP_BUILD_UNITS=(
  "mcp-server"
  "index"
  "device-pairing"
  "tools/core/mcp-admin"
  "tools/deploy/centraldark-capabilities"
  "tools/core/mcp-policy"
  "tools/github/github"
  "tools/github/github-tools"
  "tools/github/github-write"
)
# Conjunto causal fixado da reconciliação do Gateway 729fdcf: sem glob.
# #OBSERVACOES# @owner: MCP deploy | @doc_ref: docs/CONSCIENCIA/MICRO-DEPLOY/MAIN-PINNED-RUNTIME-FAST-PATH-FALLBACK.md
# @last_updated: 2026-12-19T00:45:16Z | @pendente: provar promoção integral e rollback no runtime autorizado.
MCP_GATEWAY_UNITS=(
  "config" "desktop-pairing-config" "device-pairing" "events" "index"
  "mcp-server" "modes/admin/tools/admin-git" "oauth" "sessions"
  "tool-result-envelope" "tools/aprendizado/aprendizado" "tools/casa/casa-private"
  "tools/core/mcp-admin" "tools/core/mcp-policy" "tools/deploy/centraldark-capabilities"
  "tools/deploy/deploy" "tools/github/github-write" "tools/github/github"
  "tools/vps/vps-lazy"
)
FILES=()
RUNTIME_FILES=()
SOURCE_ONLY_FILES=()
RUNTIME_LAYOUT="UNMEASURED"

while [[ $# -gt 0 ]]; do
  case "$1" in
    --owner) OWNER="${2:-}"; shift 2 ;;
    --source) SOURCE="${2:-}"; shift 2 ;;
    --file) FILES+=("${2:-}"); shift 2 ;;
    --dry-run) DRY_RUN=1; shift ;;
    --proof-fail-after-promotion) PROOF_FAIL_AFTER_PROMOTION=1; shift ;;
    *) echo "ARG_UNKNOWN=$1"; exit 2 ;;
  esac
done

[[ "${#FILES[@]}" -gt 0 ]] || { echo "FILESET_EMPTY"; exit 3; }

TARGET_ROOT="$REPO"
SYSTEMD_SERVICE=""
RUNTIME_DRIVER=""
DOCKER_CONTAINER=""
RUNTIME_DIR=""
EXPECTED_EXEC=""
HEALTH=""
HEARTBEAT=""
TOOLS=""
APPS=()
PREFIXES=()
case "$OWNER" in
  mcp)
    PREFIXES=("apps/modulos/mcp/")
    TARGET_ROOT="${CENTRALDARK_MCP_TARGET_ROOT:-$REPO}"
    RUNTIME_DRIVER="${CENTRALDARK_MCP_RUNTIME_DRIVER:-docker}"
    DOCKER_CONTAINER="${CENTRALDARK_MCP_CONTAINER:-centraldark_mcp-mcp-1}"
    RUNTIME_DIR="/app/CentralDark-Core/apps/modulos/mcp"
    EXPECTED_EXEC="node dist/index.js"
    HEALTH="http://127.0.0.1:9100/health"
    HEARTBEAT="http://127.0.0.1:9100/heartbeat"
    TOOLS="http://127.0.0.1:9100/tools.json"
    ;;
  hub_bot) PREFIXES=("apps/bot-telegram/"); APPS=("CentralDark-HubBot-Srver1" "CentralDark-HubBot-Guardiao"); RUNTIME_DRIVER="pm2" ;;
  hermes)
    PREFIXES=("apps/modulos/HERMES-CORE/" "docs/ARQUITETURA/CENTRALDARK-TRIGGER-FABRIC/" ".agents/skills/centraldark-operational-method/")
    RUNTIME_DRIVER="systemd"
    SYSTEMD_SERVICE="centraldark-hermes-core.service"
    EXPECTED_EXEC="$TARGET_ROOT/apps/modulos/HERMES-CORE/core/orchestrator.mjs"
    HEALTH="http://127.0.0.1:8899/health"
    ;;
  oauth_broker) PREFIXES=("apps/modulos/oauth-broker/"); RUNTIME_DRIVER="systemd"; SYSTEMD_SERVICE="centraldark-oauth-broker.service"; EXPECTED_EXEC="$TARGET_ROOT/apps/modulos/oauth-broker/server.mjs"; HEALTH="http://127.0.0.1:8098/health" ;;
  *) echo "OWNER_UNKNOWN"; exit 4 ;;
esac

allowed_file() {
  local rel="$1" p
  [[ "$rel" != /* && "$rel" != *".."* && -n "$rel" ]] || return 1
  # Receita do MCP atualizada na MESMA transacao de codigo; nao abrir docs inteiros.
  if [[ "$OWNER" == mcp && "$rel" == "docs/CONSCIENCIA/MICRO-DEPLOY/MAIN-PINNED-RUNTIME-FAST-PATH-FALLBACK.json" ]]; then return 0; fi
  [[ ! "$rel" =~ (^|/)(\.env|secrets?|credentials?|tokens?|sessions?)(/|$) ]] || return 1
  for p in "${PREFIXES[@]}"; do [[ "$rel" == "$p"* ]] && return 0; done
  return 1
}
for rel in "${FILES[@]}"; do allowed_file "$rel" || { echo "FILE_OUTSIDE_OWNER_SCOPE=$rel"; exit 5; }; done

# O conjunto expandido é indivisível: 19 pares exatos e duas sourcemaps.
# Nenhum arquivo adicional pode ser misturado nesta transação.
GATEWAY_GROUP=0
if [[ "$OWNER" == mcp && ${#FILES[@]} -eq 40 ]]; then
  GATEWAY_GROUP=1
  for unit in "${MCP_GATEWAY_UNITS[@]}"; do
    for kind in src dist; do
      wanted="apps/modulos/mcp/$kind/$unit.js"
      count=0
      for rel in "${FILES[@]}"; do [[ "$rel" != "$wanted" ]] || ((count+=1)); done
      [[ "$count" == 1 ]] || { GATEWAY_GROUP=0; break; }
    done
  done
  for wanted in apps/modulos/mcp/dist/index.js.map apps/modulos/mcp/dist/device-pairing.js.map; do
    count=0
    for rel in "${FILES[@]}"; do [[ "$rel" != "$wanted" ]] || ((count+=1)); done
    [[ "$count" == 1 ]] || GATEWAY_GROUP=0
  done
  [[ "$SOURCE" == "729fdcf02e1fbdb5e931ef436e2eb7bc92fc4e54" ]] || GATEWAY_GROUP=0
fi
if [[ "$OWNER" == mcp && "$SOURCE" == "729fdcf02e1fbdb5e931ef436e2eb7bc92fc4e54" && "$GATEWAY_GROUP" != 1 ]]; then
  echo "MCP_GATEWAY_GROUP_REQUIRED"; exit 6
fi

# The native systemd runtime is intentionally narrow until each additional
# runtime dependency receives its own measured promotion contract.
if [[ "$OWNER" == "mcp" ]]; then
  if [[ "$GATEWAY_GROUP" == 1 ]]; then
    MCP_NEEDS_BUILD=1
    MCP_BUILD_UNITS=("${MCP_GATEWAY_UNITS[@]}")
  else
  for rel in "${FILES[@]}"; do
    case "$rel" in
      apps/modulos/mcp/src/index.js|apps/modulos/mcp/dist/index.js) ;;
      # Promovido 2026-10-08: F1_GIT do One Heart (teste tests/operational-telemetry.test.mjs).
      apps/modulos/mcp/src/operational-telemetry.js|apps/modulos/mcp/dist/operational-telemetry.js) ;;
      # Promovido 2026-10-23: espelha o resultado da tool em structuredContent (leitura não chega vazia).
      # Módulo puro, sem imports; contrato medido em tests/tool-result-envelope.test.mjs (8/8).
      apps/modulos/mcp/src/tool-result-envelope.js|apps/modulos/mcp/dist/tool-result-envelope.js) ;;
      # Novas capacidades reutilizam o mesmo executor e compilam em worktree isolada na VPS.
      apps/modulos/mcp/src/tools/github/github-tools.js|apps/modulos/mcp/dist/tools/github/github-tools.js) MCP_NEEDS_BUILD=1 ;;
      apps/modulos/mcp/src/tools/core/mcp-policy.js|apps/modulos/mcp/dist/tools/core/mcp-policy.js) MCP_NEEDS_BUILD=1 ;;
      apps/modulos/mcp/src/mcp-server.js|apps/modulos/mcp/dist/mcp-server.js) MCP_NEEDS_BUILD=1 ;;
      apps/modulos/mcp/src/device-pairing.js|apps/modulos/mcp/dist/device-pairing.js) MCP_NEEDS_BUILD=1 ;;
      apps/modulos/mcp/src/tools/core/mcp-admin.js|apps/modulos/mcp/dist/tools/core/mcp-admin.js) MCP_NEEDS_BUILD=1 ;;
      apps/modulos/mcp/src/tools/deploy/centraldark-capabilities.js|apps/modulos/mcp/dist/tools/deploy/centraldark-capabilities.js) MCP_NEEDS_BUILD=1 ;;
      apps/modulos/mcp/src/tools/github/github.js|apps/modulos/mcp/dist/tools/github/github.js) MCP_NEEDS_BUILD=1 ;;
      apps/modulos/mcp/src/tools/github/github-write.js|apps/modulos/mcp/dist/tools/github/github-write.js) MCP_NEEDS_BUILD=1 ;;
      docs/CONSCIENCIA/MICRO-DEPLOY/MAIN-PINNED-RUNTIME-FAST-PATH-FALLBACK.json) ;;
      *) echo "MCP_NATIVE_FILESET_NOT_APPROVED=$rel"; exit 6 ;;
    esac
  done
  fi
fi

has_file() {
  local match="$1" rel
  for rel in "${FILES[@]}"; do
    [[ "$rel" == "$match" ]] && return 0
  done
  return 1
}
# Para atualizacao MCP, source e artefato devem ser validados juntos; o layout do runtime define a promocao.
if [[ "$MCP_NEEDS_BUILD" == 1 ]]; then
  for pair in "${MCP_BUILD_UNITS[@]}"; do
    if has_file "apps/modulos/mcp/src/$pair.js" || has_file "apps/modulos/mcp/dist/$pair.js"; then
      has_file "apps/modulos/mcp/src/$pair.js" && has_file "apps/modulos/mcp/dist/$pair.js" || {
        echo "MCP_SOURCE_DIST_PAIR_REQUIRED=$pair"; exit 8;
      }
    fi
  done
fi

# Os paths da API continuam relativos ao Core. O Git real usa CentralDark-Core/.
# Restringir esta correcao ao owner MCP Docker medido, sem alterar outros owners.
SOURCE_GIT_PREFIX=""
if [[ "$OWNER" == "mcp" && "$RUNTIME_DRIVER" == "docker" ]]; then
  SOURCE_GIT_PREFIX="CentralDark-Core/"
fi
SOURCE_CORE="$SCRATCH/${SOURCE_GIT_PREFIX%/}"
SOURCE_CORE="${SOURCE_CORE%/}"

exec 9>"$LOCK"
flock -w 90 9 || { echo "LOCK_TIMEOUT"; exit 21; }
cd "$REPO"
export HOME="${HOME:-/root}"
PM2_HOME_DIR="${CENTRALDARK_PM2_HOME:-${PM2_HOME:-$HOME/.pm2}}"
git fetch --prune origin main >/dev/null
MAIN_SHA="$(git rev-parse origin/main)"
SOURCE="${SOURCE:-$MAIN_SHA}"
[[ "$SOURCE" =~ ^[0-9a-f]{40}$ ]] || { echo "SOURCE_SHA_INVALID"; exit 22; }
git merge-base --is-ancestor "$SOURCE" "$MAIN_SHA" || { echo "SOURCE_NOT_IN_MAIN"; exit 23; }

# O scratch só pode ser usado se estiver registrado, limpo e no SHA solicitado.
# Não limpar nem descartar trabalho desconhecido.
[[ "$SCRATCH" == /* && "$REPO" == /* && "$TARGET_ROOT" == /* ]] || { echo "SCRATCH_ABSOLUTE_PATH_REQUIRED"; exit 24; }
[[ ! -L "$SCRATCH" ]] || { echo "SCRATCH_SYMLINK_BLOCKED"; exit 24; }
REPO_REAL="$(readlink -f "$REPO")"
TARGET_REAL="$(readlink -f "$TARGET_ROOT")"
SCRATCH_REAL="$(readlink -m "$SCRATCH")"
[[ -n "$REPO_REAL" && -n "$TARGET_REAL" && "$SCRATCH_REAL" != "/" ]] || { echo "SCRATCH_REALPATH_INVALID"; exit 24; }
[[ "$SCRATCH_REAL" == "$SCRATCH" ]] || { echo "SCRATCH_PATH_MISMATCH"; exit 24; }
for protected in "$REPO_REAL" "$TARGET_REAL"; do
  [[ "$SCRATCH_REAL" != "$protected" && "$protected" != "$SCRATCH_REAL"/* ]] || {
    echo "SCRATCH_TOUCHES_PROTECTED_ROOT"; exit 25;
  }
done
mkdir -p "$(dirname "$SCRATCH")"
if git worktree list --porcelain | grep -Fx "worktree $SCRATCH" >/dev/null 2>&1; then
  [[ -d "$SCRATCH" ]] || { echo "REGISTERED_SCRATCH_MISSING"; exit 26; }
else
  # Diretório nao registrado pode conter dados de outro owner: nunca rm -rf.
  [[ ! -e "$SCRATCH" ]] || { echo "UNREGISTERED_SCRATCH_KEEP_ACTIVE"; exit 26; }
  git worktree add --detach "$SCRATCH" "$SOURCE" >/dev/null
fi
[[ "$(readlink -f "$SCRATCH")" == "$SCRATCH_REAL" ]] || { echo "SCRATCH_REALPATH_CHANGED"; exit 27; }
[[ "$(git -C "$SCRATCH" rev-parse --show-toplevel)" == "$SCRATCH_REAL" ]] || { echo "SCRATCH_GIT_ROOT_MISMATCH"; exit 27; }
[[ "$(git -C "$SCRATCH" rev-parse HEAD)" == "$SOURCE" ]] || { echo "SCRATCH_HEAD_MISMATCH"; exit 27; }
[[ -z "$(git -C "$SCRATCH" status --porcelain --untracked-files=all --ignored)" ]] || { echo "SCRATCH_NOT_CLEAN"; exit 27; }
MCP_BUILD_LINK=""

# BUILD NA VPS: somente worktree versionada. Nunca npm install ou build no runtime dirty.
if [[ "$MCP_NEEDS_BUILD" == 1 ]]; then
  MCP_MODULES="$REPO/${SOURCE_GIT_PREFIX}apps/modulos/mcp/node_modules"
  MCP_TSC="$MCP_MODULES/.bin/tsc"
  [[ -d "$MCP_MODULES" && -x "$MCP_TSC" ]] || { echo "MCP_BUILD_DEPS_MISSING"; exit 28; }
  [[ ! -e "$SOURCE_CORE/apps/modulos/mcp/node_modules" ]] || { echo "SCRATCH_BUILD_DEPS_COLLISION"; exit 28; }
  ln -s "$MCP_MODULES" "$SOURCE_CORE/apps/modulos/mcp/node_modules"
  MCP_BUILD_LINK="$SOURCE_CORE/apps/modulos/mcp/node_modules"
  # Compila todas as dependencias no scratch; --noResolve deixava imports sem prova.
  for unit in "${MCP_BUILD_UNITS[@]}"; do
    node --check "$SOURCE_CORE/apps/modulos/mcp/src/$unit.js"
  done
  # Gera em irmão de dist para conservar os caminhos relativos das sourcemaps,
  # sem alterar os blobs versionados. O diretório permanece para auditoria.
  MCP_BUILD_OUTPUT="$(mktemp -d "$SOURCE_CORE/apps/modulos/mcp/.mcp-pinned-build.XXXXXX")"
  "$MCP_TSC" --project "$SOURCE_CORE/apps/modulos/mcp/tsconfig.json" --outDir "$MCP_BUILD_OUTPUT"
  if [[ "$GATEWAY_GROUP" == 1 ]]; then
    for unit in "${MCP_GATEWAY_UNITS[@]}"; do
      git -C "$SCRATCH" show "$SOURCE:${SOURCE_GIT_PREFIX}apps/modulos/mcp/dist/$unit.js" | cmp -s - "$MCP_BUILD_OUTPUT/$unit.js" || {
        echo "MCP_BUILD_PINNED_MISMATCH=$unit"; exit 28;
      }
    done
    for unit in index device-pairing; do
      git -C "$SCRATCH" show "$SOURCE:${SOURCE_GIT_PREFIX}apps/modulos/mcp/dist/$unit.js.map" | cmp -s - "$MCP_BUILD_OUTPUT/$unit.js.map" || {
        echo "MCP_BUILD_PINNED_MAP_MISMATCH=$unit"; exit 28;
      }
    done
  fi
  for unit in "${MCP_BUILD_UNITS[@]}"; do
    node --check "$MCP_BUILD_OUTPUT/$unit.js"
  done
  node --test \
    "$SOURCE_CORE/apps/modulos/mcp/tests/admin-ssh-microdeploy.test.mjs" \
    "$SOURCE_CORE/apps/modulos/mcp/tests/centraldark-capabilities.test.mjs"
  echo "MCP_BUILD_VPS_TEST=PASS"
fi

mcp_tool_count() {
  curl -fsS --max-time 3 "$TOOLS" | python3 -c 'import json,sys; x=json.load(sys.stdin); print(len(x.get("tools",x) if isinstance(x,dict) else x))'
}
runtime_resource_id() {
  case "$RUNTIME_DRIVER" in
    docker) printf '%s\n' "$DOCKER_CONTAINER" ;;
    systemd) printf '%s\n' "$SYSTEMD_SERVICE" ;;
    pm2) (IFS=,; printf '%s\n' "${APPS[*]}") ;;
    *) printf '%s\n' "unknown" ;;
  esac
}
runtime_pid() {
  case "$RUNTIME_DRIVER" in
    docker) docker inspect -f '{{.State.Pid}}' "$DOCKER_CONTAINER" ;;
    systemd) systemctl show "$SYSTEMD_SERVICE" --no-pager -p MainPID --value ;;
    *) printf '\n' ;;
  esac
}
runtime_identity_capture() {
  RUNTIME_CONTAINER_ID=""
  RUNTIME_IMAGE_ID=""
  RUNTIME_IMAGE_REF=""
  RUNTIME_CONFIG_FINGERPRINT=""
  if [[ "$RUNTIME_DRIVER" == "docker" ]]; then
    RUNTIME_CONTAINER_ID="$(docker inspect -f '{{.Id}}' "$DOCKER_CONTAINER")"
    RUNTIME_IMAGE_ID="$(docker inspect -f '{{.Image}}' "$DOCKER_CONTAINER")"
    RUNTIME_IMAGE_REF="$(docker inspect -f '{{.Config.Image}}' "$DOCKER_CONTAINER")"
    RUNTIME_CONFIG_FINGERPRINT="$(docker inspect "$DOCKER_CONTAINER" | python3 -c 'import hashlib,json,sys; x=json.load(sys.stdin)[0]; v={"id":x.get("Id"),"image":x.get("Image"),"image_ref":x.get("Config",{}).get("Image"),"workdir":x.get("Config",{}).get("WorkingDir"),"cmd":x.get("Config",{}).get("Cmd"),"network":x.get("HostConfig",{}).get("NetworkMode"),"restart":x.get("HostConfig",{}).get("RestartPolicy",{}).get("Name"),"mounts":sorted([(m.get("Source"),m.get("Destination"),m.get("RW")) for m in x.get("Mounts",[])])}; print(hashlib.sha256(json.dumps(v,sort_keys=True,separators=(",",":")).encode()).hexdigest())')"
    [[ -n "$RUNTIME_CONTAINER_ID" && -n "$RUNTIME_IMAGE_ID" && -n "$RUNTIME_CONFIG_FINGERPRINT" ]] || return 1
  fi
}
runtime_identity_verify() {
  [[ "$RUNTIME_DRIVER" != "docker" ]] && return 0
  local current_id current_image current_fp
  current_id="$(docker inspect -f '{{.Id}}' "$DOCKER_CONTAINER")" || return 1
  current_image="$(docker inspect -f '{{.Image}}' "$DOCKER_CONTAINER")" || return 1
  current_fp="$(docker inspect "$DOCKER_CONTAINER" | python3 -c 'import hashlib,json,sys; x=json.load(sys.stdin)[0]; v={"id":x.get("Id"),"image":x.get("Image"),"image_ref":x.get("Config",{}).get("Image"),"workdir":x.get("Config",{}).get("WorkingDir"),"cmd":x.get("Config",{}).get("Cmd"),"network":x.get("HostConfig",{}).get("NetworkMode"),"restart":x.get("HostConfig",{}).get("RestartPolicy",{}).get("Name"),"mounts":sorted([(m.get("Source"),m.get("Destination"),m.get("RW")) for m in x.get("Mounts",[])])}; print(hashlib.sha256(json.dumps(v,sort_keys=True,separators=(",",":")).encode()).hexdigest())')" || return 1
  [[ "$current_id" == "$RUNTIME_CONTAINER_ID" && "$current_image" == "$RUNTIME_IMAGE_ID" && "$current_fp" == "$RUNTIME_CONFIG_FINGERPRINT" ]]
}
# Uma ausencia inesperada de arquivo NAO prova layout dist-only.
# A excecao MVP exige o diretorio src inteiro ausente e o entrypoint compilado.
runtime_layout_read() {
  if [[ "$OWNER" != "mcp" || "$RUNTIME_DRIVER" != "docker" ]]; then
    printf '%s\n' "FULL"
    return 0
  fi
  docker exec "$DOCKER_CONTAINER" sh -c '
    root="$1"
    [ -d "$root" ] && [ -r "$root" ] && [ -x "$root" ] &&
      [ -f "$root/dist/index.js" ] && [ ! -L "$root/dist/index.js" ] || exit 71
    [ ! -L "$root/src" ] || exit 71
    if [ -d "$root/src" ]; then
      printf "%s\n" FULL
    elif [ ! -e "$root/src" ]; then
      printf "%s\n" DIST_ONLY
    else
      exit 71
    fi
  ' sh "$RUNTIME_DIR"
}
runtime_layout_verify() {
  local observed
  observed="$(runtime_layout_read)" || return 1
  [[ "$observed" == "$RUNTIME_LAYOUT" ]]
}
select_runtime_files() {
  local rel
  RUNTIME_FILES=()
  SOURCE_ONLY_FILES=()
  RUNTIME_LAYOUT="$(runtime_layout_read)" || { echo "MCP_RUNTIME_LAYOUT_UNPROVED"; return 1; }
  case "$RUNTIME_LAYOUT" in FULL|DIST_ONLY) ;; *) return 1 ;; esac
  for rel in "${FILES[@]}"; do
    if [[ "${GATEWAY_GROUP:-0}" == 1 && "$rel" == apps/modulos/mcp/src/* ]]; then
      case "$rel" in
        apps/modulos/mcp/src/index.js|apps/modulos/mcp/src/tools/casa/casa-private.js|apps/modulos/mcp/src/tools/core/mcp-admin.js) ;;
        *)
          target_exists "$rel" || { echo "TARGET_FILE_MISSING=$rel"; return 1; }
          [[ "$(target_sha256 "$rel")" == "$(sha256sum "$SOURCE_CORE/$rel" | cut -d' ' -f1)" ]] || {
            echo "MCP_UNCHANGED_SOURCE_DRIFT=$rel"; return 1;
          }
          SOURCE_ONLY_FILES+=("$rel")
          continue ;;
      esac
    fi
    if [[ "$RUNTIME_LAYOUT" == "DIST_ONLY" && "$OWNER" == "mcp" &&
          "$RUNTIME_DRIVER" == "docker" && "$MCP_NEEDS_BUILD" == "1" &&
          "$rel" == "apps/modulos/mcp/src/device-pairing.js" ]] &&
       has_file "apps/modulos/mcp/dist/device-pairing.js"; then
      SOURCE_ONLY_FILES+=("$rel")
      continue
    fi
    target_exists "$rel" || { echo "TARGET_FILE_MISSING=$rel"; return 1; }
    RUNTIME_FILES+=("$rel")
  done
  [[ "${#RUNTIME_FILES[@]}" -gt 0 ]]
}

runtime_file_path() {
  local rel="$1"
  if [[ "$OWNER" == "mcp" && "$RUNTIME_DRIVER" == "docker" ]]; then
    case "$rel" in
      apps/modulos/mcp/*) printf '%s/%s\n' "$RUNTIME_DIR" "${rel#apps/modulos/mcp/}" ;;
      docs/CONSCIENCIA/MICRO-DEPLOY/MAIN-PINNED-RUNTIME-FAST-PATH-FALLBACK.json) printf '/app/CentralDark-Core/%s\n' "$rel" ;;
      *) return 1 ;;
    esac
  else
    printf '%s/%s\n' "$TARGET_ROOT" "$rel"
  fi
}
target_exists() {
  local rel="$1" target
  target="$(runtime_file_path "$rel")" || return 1
  if [[ "$OWNER" == "mcp" && "$RUNTIME_DRIVER" == "docker" ]]; then docker exec "$DOCKER_CONTAINER" test -e "$target"; else [[ -e "$target" ]]; fi
}
target_sha256() {
  local rel="$1" target
  target="$(runtime_file_path "$rel")" || return 1
  if [[ "$OWNER" == "mcp" && "$RUNTIME_DRIVER" == "docker" ]]; then docker exec "$DOCKER_CONTAINER" sha256sum "$target" | cut -d' ' -f1; else sha256sum "$target" | cut -d' ' -f1; fi
}
target_backup() {
  local rel="$1" target
  target="$(runtime_file_path "$rel")" || return 1
  mkdir -p "$BACKUP/$(dirname "$rel")"
  if [[ "$OWNER" == "mcp" && "$RUNTIME_DRIVER" == "docker" ]]; then docker cp -a "$DOCKER_CONTAINER:$target" "$BACKUP/$rel"; else cp -a "$target" "$BACKUP/$rel"; fi
}
target_promote() {
  local rel="$1" source="$2" target expected observed
  target="$(runtime_file_path "$rel")" || return 1
  expected="$(sha256sum "$source" | cut -d' ' -f1)"
  if [[ "$OWNER" == "mcp" && "$RUNTIME_DRIVER" == "docker" ]]; then docker cp -a "$source" "$DOCKER_CONTAINER:$target"; else cp -a "$source" "$target"; fi
  observed="$(target_sha256 "$rel")" || return 1
  [[ "$observed" == "$expected" ]]
}
target_restore() {
  local rel="$1" target
  target="$(runtime_file_path "$rel")" || return 1
  [[ -e "$BACKUP/$rel" ]] || return 1
  if [[ "$OWNER" == "mcp" && "$RUNTIME_DRIVER" == "docker" ]]; then docker cp -a "$BACKUP/$rel" "$DOCKER_CONTAINER:$target"; else cp -a "$BACKUP/$rel" "$target"; fi
}
backup_sha256() {
  local rel="$1"
  [[ -e "$BACKUP/$rel" ]] || return 1
  sha256sum "$BACKUP/$rel" | cut -d' ' -f1
}
verify_restored_file() {
  local rel="$1" restored backup
  restored="$(target_sha256 "$rel")" || return 1
  backup="$(backup_sha256 "$rel")" || return 1
  [[ "$restored" == "$backup" ]]
}
require_mcp_runtime_owner() {
  git -C "$TARGET_ROOT" rev-parse --is-inside-work-tree >/dev/null 2>&1 || { echo "MCP_RUNTIME_CHECKOUT_NOT_GIT"; exit 31; }
  if [[ "$RUNTIME_DRIVER" == "docker" ]]; then
    command -v docker >/dev/null 2>&1 || { echo "MCP_DOCKER_CLI_MISSING"; exit 31; }
    docker inspect "$DOCKER_CONTAINER" >/dev/null 2>&1 || { echo "MCP_DOCKER_CONTAINER_MISSING"; exit 32; }
    docker inspect "$DOCKER_CONTAINER" | python3 -c 'import json,sys; x=json.load(sys.stdin)[0]; wd=sys.argv[1]; cmd=sys.argv[2]; assert x["State"]["Running"] is True; assert x["Config"].get("WorkingDir")==wd; assert " ".join(x["Config"].get("Cmd") or [])==cmd' "$RUNTIME_DIR" "$EXPECTED_EXEC" || { echo "MCP_DOCKER_RUNTIME_MISMATCH"; exit 33; }
    if [[ "${GATEWAY_GROUP:-0}" == 1 ]]; then
      docker inspect "$DOCKER_CONTAINER" | python3 -c 'import json,sys; x=json.load(sys.stdin)[0]; l=x["Config"].get("Labels") or {}; ports=x["NetworkSettings"].get("Ports") or {}; assert l.get("com.docker.compose.project")=="centraldark_centraldark-mcp-commander"; assert l.get("com.docker.compose.service")=="mcp"; assert x["Config"].get("Image")=="centraldark/mcp:prod-device-dispatch"; assert {"HostIp":"127.0.0.1","HostPort":"9100"} in (ports.get("9100/tcp") or [])' || { echo "MCP_GATEWAY_BINDING_MISMATCH"; exit 33; }
    fi
  elif [[ "$RUNTIME_DRIVER" == "systemd" ]]; then
    [[ -d "$RUNTIME_DIR" ]] || { echo "MCP_NATIVE_RUNTIME_MISSING"; exit 31; }
    local show
    show="$(systemctl show "$SYSTEMD_SERVICE" --no-pager -p ActiveState -p WorkingDirectory -p ExecStart -p FragmentPath -p MainPID)"
    grep -qx 'ActiveState=active' <<<"$show" || { echo "MCP_NATIVE_SERVICE_NOT_ACTIVE"; exit 32; }
    grep -Fqx "WorkingDirectory=$RUNTIME_DIR" <<<"$show" || { echo "MCP_NATIVE_WORKDIR_MISMATCH"; exit 33; }
    grep -Fq "$EXPECTED_EXEC" <<<"$show" || { echo "MCP_NATIVE_EXEC_MISMATCH"; exit 34; }
  else
    echo "MCP_RUNTIME_DRIVER_UNSUPPORTED=$RUNTIME_DRIVER"; exit 34
  fi
  curl -fsS --max-time 3 "$HEALTH" >/dev/null || { echo "MCP_NATIVE_PRE_HEALTH_FAILED"; exit 35; }
  runtime_identity_capture || { echo "MCP_RUNTIME_IDENTITY_CAPTURE_FAILED"; exit 35; }
}
restart_runtime() {
  case "$RUNTIME_DRIVER" in
    docker) docker restart "$DOCKER_CONTAINER" >/dev/null ;;
    systemd) systemctl restart "$SYSTEMD_SERVICE"; systemctl is-active --quiet "$SYSTEMD_SERVICE" ;;
    pm2) local app; for app in "${APPS[@]}"; do PM2_HOME="$PM2_HOME_DIR" pm2 restart "$app" --update-env >/dev/null; done ;;
    *) return 1 ;;
  esac
}
wait_runtime() {
  local tries="${1:-20}" _ app state
  for _ in $(seq 1 "$tries"); do
    case "$RUNTIME_DRIVER" in
      docker) [[ "$(docker inspect -f '{{.State.Running}}' "$DOCKER_CONTAINER" 2>/dev/null)" == "true" ]] && { [[ -z "$HEALTH" ]] || curl -fsS --max-time 3 "$HEALTH" >/dev/null 2>&1; } && return 0 ;;
      systemd) systemctl is-active --quiet "$SYSTEMD_SERVICE" && { [[ -z "$HEALTH" ]] || curl -fsS --max-time 3 "$HEALTH" >/dev/null 2>&1; } && return 0 ;;
      pm2)
        state=1
        for app in "${APPS[@]}"; do PM2_HOME="$PM2_HOME_DIR" pm2 jlist | python3 -c 'import json,sys; a=sys.argv[1]; x=json.load(sys.stdin); sys.exit(0 if any(i.get("name")==a and i.get("pm2_env",{}).get("status")=="online" for i in x) else 1)' "$app" || state=0; done
        [[ "$state" == 1 ]] && { [[ -z "$HEALTH" ]] || curl -fsS --max-time 3 "$HEALTH" >/dev/null 2>&1; } && return 0 ;;
    esac
    sleep 1
  done
  return 1
}

PRE_PID=""
PRE_TOOLS=""
POST_PID=""
POST_TOOLS=""
if [[ "$OWNER" == "mcp" ]]; then
  require_mcp_runtime_owner
  PRE_PID="$(runtime_pid)"
  PRE_TOOLS="$(mcp_tool_count)"
fi

STAMP="$(date -u +%Y%m%dT%H%M%SZ)"
BACKUP="$BACKUP_ROOT/$OWNER/$STAMP"
RECEIPT="$REPO/logs/receipts/main-pinned-$OWNER-$STAMP.json"
mkdir -p "$(dirname "$RECEIPT")"
mkdir -p "$TMP_ROOT"
TMP_MERGE="$(mktemp -d "$TMP_ROOT/main-pinned-merge.XXXXXX")"
promoted=0
runtime_restart_attempted=0
DOUBLE_COMPENSATION_STATE="NOT_RUN"
CURRENT_PHASE="plan"
RESOURCE_ID="$(runtime_resource_id)"
OPERATION_ID="microdeploy-${OWNER}-${STAMP}-${SOURCE:0:12}"
FILESET_JSON="$(printf '%s\n' "${FILES[@]}" | python3 -c 'import json,sys; print(json.dumps([x.rstrip("\n") for x in sys.stdin if x.rstrip("\n")]))')"
RUNTIME_FILES_JSON='[]'
SOURCE_ONLY_FILES_JSON='[]'
BASELINE_TSV="$TMP_MERGE/baseline.tsv"
: > "$BASELINE_TSV"
BASELINE_JSON='[]'

write_receipt() {
  local result="$1" exit_code="$2" rollback_state="$3" phase="$4"
  RESULT="$result" EXIT_CODE="$exit_code" ROLLBACK_STATE="$rollback_state" FAILURE_PHASE="$phase" \
  SOURCE="$SOURCE" MAIN_SHA="$MAIN_SHA" OWNER="$OWNER" BACKUP="$BACKUP" RECEIPT="$RECEIPT" \
  TARGET_ROOT="$TARGET_ROOT" PRE_PID="$PRE_PID" POST_PID="$POST_PID" PRE_TOOLS="$PRE_TOOLS" \
  POST_TOOLS="$POST_TOOLS" MCP_NEEDS_BUILD="$MCP_NEEDS_BUILD" OPERATION_ID="$OPERATION_ID" \
  RESOURCE_ID="$RESOURCE_ID" RUNTIME_DRIVER="$RUNTIME_DRIVER" FILESET_JSON="$FILESET_JSON" \
  BASELINE_JSON="$BASELINE_JSON" RUNTIME_FILES_JSON="$RUNTIME_FILES_JSON" SOURCE_ONLY_FILES_JSON="$SOURCE_ONLY_FILES_JSON" RUNTIME_LAYOUT="$RUNTIME_LAYOUT" \
  RUNTIME_CONTAINER_ID="${RUNTIME_CONTAINER_ID:-}" \
  RUNTIME_IMAGE_ID="${RUNTIME_IMAGE_ID:-}" RUNTIME_IMAGE_REF="${RUNTIME_IMAGE_REF:-}" \
  RUNTIME_CONFIG_FINGERPRINT="${RUNTIME_CONFIG_FINGERPRINT:-}" \
  PROOF_FAIL_AFTER_PROMOTION="$PROOF_FAIL_AFTER_PROMOTION" DOUBLE_COMPENSATION_STATE="$DOUBLE_COMPENSATION_STATE" \
  python3 - <<'PY'
import datetime, json, os, re
path=os.environ["RECEIPT"]
fileset=json.loads(os.environ["FILESET_JSON"])
sensitive=re.compile(r'(^|/)(\.env|secrets?|credentials?|tokens?|sessions?)(/|$)',re.I)
if any(sensitive.search(p) for p in fileset):
    raise SystemExit("RECEIPT_SENSITIVE_FILESET_BLOCKED")
payload = {
  "schema": "centraldark.main-pinned-runtime-fast-path.receipt.v3",
  "recorded_at": datetime.datetime.now(datetime.timezone.utc).isoformat(),
  "operation_id": os.environ["OPERATION_ID"], "resource_id": os.environ["RESOURCE_ID"],
  "source_sha": os.environ["SOURCE"], "main_sha": os.environ["MAIN_SHA"],
  "owner": os.environ["OWNER"], "runtime_driver": os.environ["RUNTIME_DRIVER"],
  "runtime_identity": {
    "container_id": os.environ.get("RUNTIME_CONTAINER_ID") or None,
    "image_id": os.environ.get("RUNTIME_IMAGE_ID") or None,
    "image_ref": os.environ.get("RUNTIME_IMAGE_REF") or None,
    "config_fingerprint": os.environ.get("RUNTIME_CONFIG_FINGERPRINT") or None,
  },
  "target_root": os.environ["TARGET_ROOT"], "fileset": fileset,
  "runtime_layout": os.environ["RUNTIME_LAYOUT"],
  "runtime_fileset": json.loads(os.environ["RUNTIME_FILES_JSON"]),
  "source_only_fileset": json.loads(os.environ["SOURCE_ONLY_FILES_JSON"]),
  "baseline": json.loads(os.environ["BASELINE_JSON"]),
  "backup": os.environ["BACKUP"], "pid_before": os.environ["PRE_PID"] or None,
  "pid_after": os.environ["POST_PID"] or None, "tool_count_before": os.environ["PRE_TOOLS"] or None,
  "tool_count_after": os.environ["POST_TOOLS"] or None, "build_vps": os.environ.get("MCP_NEEDS_BUILD") == "1",
  "proof_fail_after_promotion": os.environ.get("PROOF_FAIL_AFTER_PROMOTION") == "1",
  "result": os.environ["RESULT"], "exit_code": int(os.environ["EXIT_CODE"]),
  "rollback_state": os.environ["ROLLBACK_STATE"], "double_compensation": os.environ["DOUBLE_COMPENSATION_STATE"],
  "failure_phase": os.environ["FAILURE_PHASE"], "secrets_exposed": False,
}
directory=os.path.dirname(path) or "."
tmp=path+".tmp."+os.environ["OPERATION_ID"]
with open(tmp, "w", encoding="utf-8") as f:
    json.dump(payload, f, sort_keys=True); f.write("\n"); f.flush(); os.fsync(f.fileno())
os.replace(tmp,path)
try:
    dfd=os.open(directory, os.O_RDONLY | getattr(os,"O_DIRECTORY",0))
    try: os.fsync(dfd)
    finally: os.close(dfd)
except OSError:
    pass
with open(path, "r", encoding="utf-8") as f:
    check=json.load(f)
required=("schema","operation_id","resource_id","source_sha","owner","fileset","runtime_layout","runtime_fileset","source_only_fileset","result","exit_code","failure_phase")
if any(k not in check for k in required):
    raise SystemExit("RECEIPT_READBACK_MISSING_FIELD")
for key in required:
    if check.get(key) != payload.get(key):
        raise SystemExit("RECEIPT_READBACK_MISMATCH:"+key)
print("RECEIPT_READBACK=PASS")
PY
}

assert_no_ambiguous_intent() {
  RECEIPT_DIR="$(dirname "$RECEIPT")" OWNER="$OWNER" RESOURCE_ID="$RESOURCE_ID" python3 - <<'PY'
import glob,json,os,sys
prefix=os.path.join(os.environ["RECEIPT_DIR"],"main-pinned-"+os.environ["OWNER"]+"-*.json")
for path in glob.glob(prefix):
    try:
        with open(path,encoding="utf-8") as f: x=json.load(f)
    except Exception:
        print("AMBIGUOUS_RECEIPT_CORRUPT="+path); sys.exit(1)
    if x.get("schema")=="centraldark.main-pinned-runtime-fast-path.receipt.v3" and x.get("resource_id")==os.environ["RESOURCE_ID"] and x.get("result")=="PREPARED":
        print("AMBIGUOUS_PREPARED_RECEIPT="+path); sys.exit(1)
PY
}

rollback() {
  local rc=$? rollback_ok=1 rollback_state="NOT_REQUIRED" failed_phase="$CURRENT_PHASE"
  trap - EXIT ERR
  set +e
  if [[ "$rc" -ne 0 && "$promoted" == "1" ]]; then
    echo "ROLLBACK_BEGIN"
    CURRENT_PHASE="rollback"
    if runtime_identity_verify; then
      for rel in "${RUNTIME_FILES[@]}"; do
        target_restore "$rel" || rollback_ok=0
        verify_restored_file "$rel" || rollback_ok=0
      done
      if [[ "$PROOF_FAIL_AFTER_PROMOTION" == "1" && "$rollback_ok" == "1" ]]; then
        DOUBLE_COMPENSATION_STATE="PASS"
        for rel in "${RUNTIME_FILES[@]}"; do
          target_restore "$rel" || DOUBLE_COMPENSATION_STATE="FAIL"
          verify_restored_file "$rel" || DOUBLE_COMPENSATION_STATE="FAIL"
        done
        [[ "$DOUBLE_COMPENSATION_STATE" == "PASS" ]] || rollback_ok=0
      fi
      if [[ "$runtime_restart_attempted" == "1" ]]; then restart_runtime || rollback_ok=0; fi
      wait_runtime || rollback_ok=0
      runtime_identity_verify || rollback_ok=0
      runtime_layout_verify || rollback_ok=0
    else
      echo "ROLLBACK_RUNTIME_IDENTITY_DRIFT"
      rollback_ok=0
    fi
    if [[ "$rollback_ok" == "1" ]]; then rollback_state="PASS"; echo "ROLLBACK_STATE=PASS"; else rollback_state="FAIL"; echo "ROLLBACK_STATE=FAIL"; fi
    echo "ROLLBACK_END"
  fi
  if [[ "$rc" -ne 0 ]]; then
    write_receipt "FAIL" "$rc" "$rollback_state" "$failed_phase" || echo "FAILURE_RECEIPT_WRITE_FAILED"
    [[ -f "$RECEIPT" ]] && echo "FAILURE_RECEIPT=$RECEIPT"
  fi
  rm -rf "$TMP_MERGE"
  if [[ -n "${MCP_BUILD_LINK:-}" && -L "$MCP_BUILD_LINK" && "$(readlink "$MCP_BUILD_LINK")" == "$MCP_MODULES" ]]; then
    rm -- "$MCP_BUILD_LINK"
  fi
  exit "$rc"
}
trap rollback EXIT ERR

# Validate the complete causal pair against the pinned Git tree, even when a
# source file is intentionally not part of the compiled container.
for rel in "${FILES[@]}"; do
  git -C "$SCRATCH" cat-file -e "$SOURCE:${SOURCE_GIT_PREFIX}$rel" 2>/dev/null || { echo "SOURCE_FILE_MISSING=$rel"; exit 36; }
  [[ -f "$SOURCE_CORE/$rel" ]] || { echo "SOURCE_WORKTREE_FILE_MISSING=$rel"; exit 36; }
done
runtime_identity_verify || { echo "RUNTIME_IDENTITY_DRIFT_BEFORE_PLAN"; exit 47; }
select_runtime_files || exit 37
RUNTIME_FILES_JSON="$(printf '%s\n' "${RUNTIME_FILES[@]}" | python3 -c 'import json,sys; print(json.dumps([x.rstrip("\n") for x in sys.stdin if x.rstrip("\n")]))')"
SOURCE_ONLY_FILES_JSON="$(printf '%s\n' "${SOURCE_ONLY_FILES[@]}" | python3 -c 'import json,sys; print(json.dumps([x.rstrip("\n") for x in sys.stdin if x.rstrip("\n")]))')"
echo "PLAN_RUNTIME_LAYOUT=$RUNTIME_LAYOUT"
for rel in "${SOURCE_ONLY_FILES[@]}"; do echo "PLAN_SOURCE_ONLY=$rel"; done
for rel in "${RUNTIME_FILES[@]}"; do
  SOURCE_FILE="$SOURCE_CORE/$rel"
  target_exists "$rel" || { echo "TARGET_FILE_MISSING=$rel"; exit 37; }
  if [[ "$OWNER" == "mcp" && "$RUNTIME_DRIVER" != "docker" ]]; then
    TARGET_FILE="$TARGET_ROOT/$rel"
    BASE_FILE="$TMP_MERGE/base-${rel//\//_}"
    MERGED_FILE="$TMP_MERGE/merged-${rel//\//_}"
    git -C "$TARGET_ROOT" show "HEAD:$rel" > "$BASE_FILE" || { echo "MCP_NATIVE_BASE_MISSING=$rel"; exit 38; }
    set +e
    git merge-file -p "$TARGET_FILE" "$BASE_FILE" "$SOURCE_FILE" > "$MERGED_FILE"
    merge_rc=$?
    set -e
    [[ "$merge_rc" == 0 ]] || { echo "BLOCKED_DIRTY_TARGET_OVERLAP=$rel"; exit 39; }
    cmp -s "$MERGED_FILE" "$SOURCE_FILE" || { echo "BLOCKED_DIRTY_TARGET_OVERLAP=$rel"; exit 40; }
  fi
  TARGET_SHA="$(target_sha256 "$rel")"
  SOURCE_SHA="$(sha256sum "$SOURCE_FILE" | cut -d' ' -f1)"
  echo "PLAN_FILE=$rel"
  echo "PLAN_TARGET_SHA256=$TARGET_SHA"
  echo "PLAN_SOURCE_SHA256=$SOURCE_SHA"
  printf '%s\t%s\t%s\n' "$rel" "$TARGET_SHA" "$SOURCE_SHA" >> "$BASELINE_TSV"
done
BASELINE_JSON="$(python3 - "$BASELINE_TSV" <<'PY'
import json,sys
rows=[]
with open(sys.argv[1],encoding="utf-8") as f:
    for line in f:
        rel,target,source=line.rstrip("\n").split("\t")
        rows.append({"file":rel,"target_sha256":target,"source_sha256":source})
print(json.dumps(rows,sort_keys=True,separators=(",",":")))
PY
)"

echo "PLAN_OWNER=$OWNER"
echo "PLAN_TARGET_ROOT=$TARGET_ROOT"
echo "PLAN_BACKUP=$BACKUP"
echo "PLAN_RECEIPT=$RECEIPT"
echo "PLAN_RESTART=${RUNTIME_DRIVER}:${RESOURCE_ID}"
echo "PLAN_ROLLBACK=restore_files_then_restart_same_owner"
if [[ "$DRY_RUN" == 1 ]]; then
  echo "MAIN_PINNED_MICRODEPLOY_DRY_RUN=PASS"
  exit 0
fi

assert_no_ambiguous_intent || { echo "AMBIGUOUS_PRIOR_INTENT_BLOCKED"; exit 46; }
runtime_identity_verify && runtime_layout_verify || { echo "RUNTIME_LAYOUT_OR_IDENTITY_DRIFT_BEFORE_SNAPSHOT"; exit 47; }
CURRENT_PHASE="prepared"
write_receipt "PREPARED" "0" "NOT_REQUIRED" "prepared"

# Fase 1: snapshot COMPLETO. Nenhum arquivo do runtime foi mutado ainda.
CURRENT_PHASE="snapshot"
mkdir -p "$BACKUP"
for rel in "${RUNTIME_FILES[@]}"; do
  planned="$(awk -F '\t' -v f="$rel" '$1==f {print $2}' "$BASELINE_TSV")"
  [[ -n "$planned" && "$(target_sha256 "$rel")" == "$planned" ]] || { echo "TARGET_DRIFT_BEFORE_BACKUP=$rel"; exit 47; }
  target_backup "$rel" || { echo "BACKUP_FAILED=$rel"; exit 37; }
  [[ "$(backup_sha256 "$rel")" == "$(target_sha256 "$rel")" ]] || { echo "BACKUP_HASH_MISMATCH=$rel"; exit 37; }
done
# Fase 2: ativar rollback ANTES da primeira cópia; falha parcial restaura todos.
CURRENT_PHASE="promotion"
runtime_identity_verify && runtime_layout_verify || { echo "RUNTIME_LAYOUT_OR_IDENTITY_DRIFT_BEFORE_PROMOTION"; exit 47; }
for rel in "${RUNTIME_FILES[@]}"; do
  planned="$(awk -F '\t' -v f="$rel" '$1==f {print $2}' "$BASELINE_TSV")"
  [[ -n "$planned" && "$(target_sha256 "$rel")" == "$planned" ]] || { echo "TARGET_DRIFT_BEFORE_PROMOTION=$rel"; exit 47; }
done
promoted=1
for rel in "${RUNTIME_FILES[@]}"; do target_promote "$rel" "$SOURCE_CORE/$rel" || { echo "PROMOTION_HASH_MISMATCH=$rel"; exit 41; }; done
runtime_layout_verify || { echo "RUNTIME_LAYOUT_DRIFT_AFTER_PROMOTION"; exit 47; }
if [[ "$PROOF_FAIL_AFTER_PROMOTION" == "1" ]]; then
  CURRENT_PHASE="proof_after_promotion"
  echo "PROOF_FAILURE_AFTER_PROMOTION=ARMED"
  exit 46
fi
CURRENT_PHASE="restart"
runtime_restart_attempted=1
restart_runtime
CURRENT_PHASE="health"
wait_runtime || { echo "RUNTIME_NOT_HEALTHY_AFTER_RESTART"; exit 42; }
runtime_identity_verify && runtime_layout_verify || { echo "RUNTIME_LAYOUT_OR_IDENTITY_DRIFT_AFTER_RESTART"; exit 47; }

POST_PID=""
POST_TOOLS=""
if [[ "$OWNER" == "mcp" ]]; then
  POST_PID="$(runtime_pid)"
  curl -fsS --max-time 3 "$HEARTBEAT" | python3 -c 'import json,sys; x=json.load(sys.stdin); assert x.get("ok") is True and "operational" in x' || { echo "MCP_NATIVE_HEARTBEAT_FAILED"; exit 43; }
  POST_TOOLS="$(mcp_tool_count)"
  if [[ "$POST_TOOLS" != "$PRE_TOOLS" ]]; then
    # Nova tool aprovada pode acrescentar UM item; queda ou salto fora do escopo = rollback.
    if [[ "$MCP_NEEDS_BUILD" == 1 ]] && (( POST_TOOLS == PRE_TOOLS + 1 )); then
      echo "MCP_TOOL_COUNT_EXTENDED_BY_ONE_REQUIRES_ADMIN_CATALOG_READBACK"
    else
      echo "MCP_NATIVE_TOOL_COUNT_CHANGED=$PRE_TOOLS:$POST_TOOLS"; exit 44
    fi
  fi
fi

CURRENT_PHASE="receipt"
write_receipt "PASS" "0" "NOT_REQUIRED" "completed"
echo "RECEIPT=$RECEIPT"
echo "MAIN_PINNED_MICRODEPLOY=PASS"
echo "SOURCE_SHA=$SOURCE"
echo "OWNER=$OWNER"
echo "FILESET_COUNT=${#FILES[@]}"
echo "RUNTIME_FILESET_COUNT=${#RUNTIME_FILES[@]}"
echo "SOURCE_ONLY_FILESET_COUNT=${#SOURCE_ONLY_FILES[@]}"
promoted=0
rm -rf "$TMP_MERGE"
if [[ -n "${MCP_BUILD_LINK:-}" && -L "$MCP_BUILD_LINK" && "$(readlink "$MCP_BUILD_LINK")" == "$MCP_MODULES" ]]; then
  rm -- "$MCP_BUILD_LINK"
fi
echo "SCRATCH_BUILD_ARTIFACT_PRESERVED=${MCP_BUILD_OUTPUT:-none}"
trap - EXIT ERR
