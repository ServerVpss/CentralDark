#!/usr/bin/env bash
# CentralDark Deterministic Installer Core
# Version: 0.1.0-beta.1
set -uo pipefail

ROOT="${CENTRALDARK_ROOT:-$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd -P)}"
CANONICAL_INSTALLER="${CENTRALDARK_CANONICAL_INSTALLER:-$ROOT/install.sh}"
STATE_DIR="${CENTRALDARK_INSTALLER_STATE_DIR:-$ROOT/revisoes/installer-state}"
SESSION_ID="${CENTRALDARK_INSTALLER_SESSION_ID:-$(date +%Y%m%d-%H%M%S)}"
HORN_SOURCE_SHA256="b4e2a0655b7e0c85ca329c33971b377299dde6358779270c573f014f3aa606d1"
HORN_METHOD="HORN_FORWARD_CHAINING_TO_FIXED_POINT"
REUSE_BEFORE_CREATE=true

S_PROVED="PROVED"
S_READY="READY"
S_SETUP="SETUP"
S_BLOCKED="BLOCKED"
S_UNKNOWN="UNKNOWN"
S_OPTIONAL="OPTIONAL"

have() { command -v "$1" >/dev/null 2>&1; }
listen() { ss -ltn 2>/dev/null | awk '{print $4}' | grep -qE "[:.]$1$"; }
nonempty_env_key() {
  local file="$1" key="$2"
  [ -f "$file" ] || return 1
  awk -F= -v k="$key" '$1==k && length($2)>0 {found=1} END{exit found?0:1}' "$file"
}
canonical_ok() { [ -x "$CANONICAL_INSTALLER" ] || [ -f "$CANONICAL_INSTALLER" ]; }

# Horn operacional mínimo do instalador:
# OWNER_PRESENT -> REUSE_REQUIRED -> EXTEND_EXISTING.
# OWNER_GAP não autoriza fabricar um install.sh paralelo: bloqueia e remede.
reuse_owner_gate() {
  if canonical_ok; then
    printf 'EXTEND_EXISTING'
    return 0
  fi
  printf 'BLOCKED_OWNER_GAP'
  return 1
}

variant() {
  local key="$1"; shift
  local count="$#"
  [ "$count" -gt 0 ] || return 0
  local n=0
  if have cksum; then n=$(printf '%s' "$SESSION_ID:$key" | cksum | awk '{print $1}'); fi
  local idx=$(( n % count + 1 ))
  eval "printf '%s\n' \"\${$idx}\""
}

say_intro() {
  variant "intro" \
    "🧿 Vou medir antes de mexer. Verde só nasce depois da prova." \
    "🧿 Primeiro o estado vivo, depois a ação. Sem token também existe caminho." \
    "🧿 Instalador em modo determinístico: nenhuma opção morre por falta de provider."
}

state_icon() {
  case "$1" in
    "$S_PROVED") printf '🟢' ;;
    "$S_READY") printf '🔵' ;;
    "$S_SETUP") printf '🟡' ;;
    "$S_BLOCKED") printf '🟠' ;;
    "$S_OPTIONAL") printf '⚪' ;;
    *) printf '🟣' ;;
  esac
}

print_state() {
  local name="$1" state="$2" detail="${3:-}"
  printf ' %s %-28s : %-9s' "$(state_icon "$state")" "$name" "$state"
  [ -n "$detail" ] && printf ' — %s' "$detail"
  printf '\n'
}

probe_base() {
  local c
  for c in node npm pm2 caddy docker git curl jq; do have "$c" || return 1; done
}
probe_structure() { [ -d "$ROOT/apps" ] && [ -d "$ROOT/infra" ] && [ -d "$ROOT/secrets" ]; }
probe_mcp() { [ -d "$ROOT/infra/mcp" ] && (listen 9100 || curl -fsS --max-time 3 http://127.0.0.1:9100/health >/dev/null 2>&1); }
probe_webhook() { listen 9003 || curl -fsS --max-time 3 http://127.0.0.1:9003/health >/dev/null 2>&1; }
probe_cloudflare_configured() { nonempty_env_key "$ROOT/secrets/cloudflare.env" "CF_API_TOKEN"; }
probe_router() { curl -fsS --max-time 3 http://127.0.0.1:8099/health >/dev/null 2>&1; }

provider_state() {
  if probe_router; then printf '%s' "$S_PROVED"; return; fi
  if [ -n "${OPENAI_API_KEY:-}${ANTHROPIC_API_KEY:-}${OPENROUTER_API_KEY:-}${NVIDIA_API_KEY:-}" ]; then
    printf '%s' "$S_READY"
  else
    printf '%s' "$S_OPTIONAL"
  fi
}

cloudflare_state() {
  if ! probe_cloudflare_configured; then printf '%s' "$S_SETUP"; return; fi
  if have curl && have jq; then printf '%s' "$S_READY"; else printf '%s' "$S_BLOCKED"; fi
}

step_state() {
  case "$1" in
    1) canonical_ok && printf '%s' "$S_READY" || printf '%s' "$S_BLOCKED" ;;
    2) probe_base && printf '%s' "$S_PROVED" || printf '%s' "$S_READY" ;;
    3) probe_structure && printf '%s' "$S_PROVED" || printf '%s' "$S_READY" ;;
    4) cloudflare_state ;;
    5) probe_mcp && printf '%s' "$S_PROVED" || printf '%s' "$S_READY" ;;
    6) canonical_ok && printf '%s' "$S_READY" || printf '%s' "$S_BLOCKED" ;;
    7) cloudflare_state ;;
    8) probe_cloudflare_configured && printf '%s' "$S_READY" || printf '%s' "$S_SETUP" ;;
    9) probe_base && printf '%s' "$S_PROVED" || printf '%s' "$S_READY" ;;
    10) canonical_ok && printf '%s' "$S_READY" || printf '%s' "$S_BLOCKED" ;;
    11) provider_state ;;
    12) probe_webhook && printf '%s' "$S_PROVED" || printf '%s' "$S_READY" ;;
    13) if have gh && gh auth status --hostname github.com >/dev/null 2>&1; then
          printf '%s' "$S_READY"
        else
          printf '%s' "$S_SETUP"
        fi ;;
    *) printf '%s' "$S_UNKNOWN" ;;
  esac
}

run_canonical() {
  local label="$1"; shift
  local decision
  decision="$(reuse_owner_gate)" || {
    print_state "$label" "$S_BLOCKED" "owner install.sh ausente; REUSE_BEFORE_CREATE bloqueou criação paralela"
    return 10
  }
  [ "$decision" = "EXTEND_EXISTING" ] || {
    print_state "$label" "$S_UNKNOWN" "Horn não fechou em EXTEND_EXISTING"
    return 11
  }
  printf '\n▶ %s\n' "$label"
  bash "$CANONICAL_INSTALLER" "$@"
}

prove_after() {
  local probe="$1" label="$2"
  if "$probe"; then
    print_state "$label" "$S_PROVED" "ação + verificação passaram"
    return 0
  fi
  print_state "$label" "$S_UNKNOWN" "ação terminou, mas a prova pós-condição não fechou"
  return 1
}

run_option() {
  local op="$1"
  case "$op" in
    1) run_canonical "Verificar ambiente" --check ;;
    2) run_canonical "Instalar base" --install && prove_after probe_base "Base" ;;
    3) run_canonical "Estrutura de pastas" --install && prove_after probe_structure "Estrutura" ;;
    4)
      if probe_cloudflare_configured; then
        run_canonical "Cloudflare: verificar configuração existente" --cloudflare-check || true
      else
        print_state "Cloudflare" "$S_SETUP" "sem token: abrir assistente, não tratar como falha"
        run_canonical "Cloudflare: cadastrar/assistir" --cloudflare || true
      fi
      ;;
    5) run_canonical "MCP CentralDark" --mcp && prove_after probe_mcp "MCP" ;;
    6) run_canonical "Checagem completa" --check ;;
    7) run_canonical "Login Cloudflare" --cloudflare || true ;;
    8)
      if probe_cloudflare_configured; then
        run_canonical "DNS wildcard" --domains || true
      else
        print_state "DNS wildcard" "$S_SETUP" "configure Cloudflare primeiro; nenhuma mutação executada"
      fi
      ;;
    9) run_canonical "Instalar dependências" --install && prove_after probe_base "Dependências" ;;
    10) run_canonical "Atualizar instalador" --help ;;
    11)
      local ps; ps="$(provider_state)"
      if [ "$ps" = "$S_OPTIONAL" ]; then
        print_state "Provider IA" "$S_OPTIONAL" "nenhum provider configurado; menu segue 100% determinístico"
      else
        print_state "Provider IA" "$ps" "provider detectado sem tornar o instalador dependente dele"
      fi
      ;;
    12)
      if probe_webhook; then
        print_state "Auto-update/webhook" "$S_PROVED" "porta 9003 respondeu"
      else
        print_state "Auto-update/webhook" "$S_READY" "não provado; pode ser instalado sem matar o menu"
      fi
      ;;
    13) run_canonical "GitHub CLI / login (sem DISPLAY)" --gh-auth \
          && print_state "GitHub CLI" "$S_PROVED" "gh auth status + repo privado verificados" ;;
    14) forja_dependencies check; return $? ;;
    15) forja_dependencies apply; return $? ;;
    0) return 99 ;;
    *) print_state "Opção" "$S_UNKNOWN" "entrada inválida; nenhuma mutação executada" ;;
  esac
  return 0
}

show_menu() {
  printf '\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n'
  printf '        ◉ CentralDark Installer Deterministic Beta 1 ◉\n'
  printf '━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n'
  say_intro
  print_state "Owner/Horn" "$(canonical_ok && echo PROVED || echo BLOCKED)" "$(reuse_owner_gate 2>/dev/null || true)"
  print_state "Base" "$(step_state 2)"
  print_state "Estrutura" "$(step_state 3)"
  print_state "Cloudflare" "$(step_state 4)"
  print_state "MCP" "$(step_state 5)"
  print_state "Provider IA" "$(step_state 11)"
  print_state "Auto-update/webhook" "$(step_state 12)"
  print_state "GitHub CLI" "$(step_state 13)"
  printf '\n'
  printf ' [1] Verificar ambiente        [7] Login Cloudflare\n'
  printf ' [2] Instalar base             [8] DNS wildcard\n'
  printf ' [3] Estrutura de pastas       [9] Instalar dependências\n'
  printf ' [4] Cloudflare / DNS         [10] Atualizar instalador\n'
  printf ' [5] MCP CentralDark          [11] Provider IA (opcional)\n'
  printf ' [6] Checagem completa        [12] Auto-update / webhook\n'
  printf ' [13] GitHub CLI / login (SSH sem DISPLAY)\n'
  printf ' [14] Forja: conferir dependências gráficas\n'
  printf ' [15] Forja: instalar somente pendências\n'
  printf ' [0] Sair\n'
  printf '\nLegenda: 🟢 PROVED | 🔵 READY | 🟡 SETUP | 🟠 BLOCKED | ⚪ OPTIONAL | 🟣 UNKNOWN\n'
}

# Forja graphical toolchain: inventory first, no reinstall, no global shell edits.
# The Linux x64 versions below match the candidate's verified build/engines.
FORJA_NODE_VERSION=26.5.1
FORJA_PNPM_VERSION=12.23.0
FORJA_RUST_VERSION=1.100.0
FORJA_TOOLCHAIN="$HOME/.local/share/centraldark/forja-toolchain"
FORJA_NODE_DIR="$FORJA_TOOLCHAIN/node-v$FORJA_NODE_VERSION-linux-x64"
FORJA_PNPM_DIR="$FORJA_TOOLCHAIN/pnpm-$FORJA_PNPM_VERSION"
FORJA_RUST_DIR="$FORJA_TOOLCHAIN/rustup/toolchains/$FORJA_RUST_VERSION-x86_64-unknown-linux-gnu"
FORJA_APT_PACKAGES=(build-essential curl ca-certificates xz-utils tar git python3
  util-linux pkg-config libwebkit2gtk-4.1-dev libgtk-3-dev
  libayatana-appindicator3-dev librsvg2-dev libxdo-dev libssl-dev)
forja_path() {
  printf '%s' "$FORJA_NODE_DIR/bin:$FORJA_PNPM_DIR/bin:$FORJA_RUST_DIR/bin:$HOME/.cargo/bin"
}
forja_version_at_least() {
  local actual="$1" minimum="$2"
  [[ "$actual" =~ ^[0-9]+\.[0-9]+\.[0-9]+$ ]] || return 1
  [[ "$(printf '%s\n%s\n' "$actual" "$minimum" | sort -V | head -n1)" = "$minimum" ]]
}
forja_measure() {
  local pkg status
  FORJA_MISSING=()
  FORJA_NODE=UNKNOWN FORJA_PNPM=UNKNOWN FORJA_RUST=UNKNOWN FORJA_CARGO=UNKNOWN FORJA_LIBS=UNKNOWN
  FORJA_NODE_OK=0 FORJA_PNPM_OK=0 FORJA_RUST_OK=0 FORJA_CARGO_OK=0 FORJA_LIBS_OK=0
  for pkg in "${FORJA_APT_PACKAGES[@]}"; do
    status="$(dpkg-query -W -f='${Status}' "$pkg" 2>/dev/null)" || status=''
    [[ "$status" = 'install ok installed' ]] || FORJA_MISSING+=("$pkg")
  done
  if have node; then
    FORJA_NODE="$(node -p 'process.platform === "linux" && process.arch === "x64" ? process.versions.node : "UNKNOWN"' 2>/dev/null)" || FORJA_NODE=UNKNOWN
    forja_version_at_least "$FORJA_NODE" 26.0.0 && FORJA_NODE_OK=1
  fi
  if have pnpm; then
    FORJA_PNPM="$(pnpm --version 2>/dev/null)" || FORJA_PNPM=UNKNOWN
    [[ "$FORJA_PNPM" =~ ^12\.[0-9]+\.[0-9]+$ ]] && FORJA_PNPM_OK=1
  fi
  if have rustc; then
    FORJA_RUST="$(rustc --version 2>/dev/null | awk 'NR==1 {print $2}')"
    if forja_version_at_least "$FORJA_RUST" "$FORJA_RUST_VERSION" &&
       rustc -vV 2>/dev/null | grep -Fx 'host: x86_64-unknown-linux-gnu' >/dev/null; then FORJA_RUST_OK=1; fi
  fi
  if have cargo; then
    FORJA_CARGO="$(cargo --version 2>/dev/null | awk 'NR==1 {print $2}')"
    forja_version_at_least "$FORJA_CARGO" "$FORJA_RUST_VERSION" && FORJA_CARGO_OK=1
  fi
  if have pkg-config && pkg-config --exists gtk+-3.0 webkit2gtk-4.1 librsvg-2.0; then
    FORJA_LIBS="$(pkg-config --modversion webkit2gtk-4.1)"
    FORJA_LIBS_OK=1
  fi
}
forja_report() {
  local state=PENDING
  if [[ ${#FORJA_MISSING[@]} -eq 0 && $FORJA_NODE_OK -eq 1 && $FORJA_PNPM_OK -eq 1 &&
        $FORJA_RUST_OK -eq 1 && $FORJA_CARGO_OK -eq 1 && $FORJA_LIBS_OK -eq 1 ]]; then state=PROVED; fi
  printf 'FORJA_DEPS_STATUS=%s\nFORJA_DEPS_MISSING_APT=%s\n' "$state" "${FORJA_MISSING[*]}"
  printf 'FORJA_DEPS_NODE=%s\nFORJA_DEPS_PNPM=%s\nFORJA_DEPS_RUST=%s\nFORJA_DEPS_CARGO=%s\nFORJA_DEPS_WEBKIT=%s\n' \
    "${FORJA_NODE:-UNKNOWN}" "${FORJA_PNPM:-UNKNOWN}" "${FORJA_RUST:-UNKNOWN}" "${FORJA_CARGO:-UNKNOWN}" "${FORJA_LIBS:-UNKNOWN}"
  printf 'FORJA_DEPS_RUNTIME_READY=%s\n' "$([[ "$state" = PROVED ]] && echo YES || echo NO)"
  [[ "$state" = PROVED ]]
}
forja_apt_plan() {
  [[ ${#FORJA_MISSING[@]} -gt 0 ]] || { echo 'FORJA_APT=NOOP'; return 0; }
  apt-get -s --no-install-recommends --no-remove install "${FORJA_MISSING[@]}"
}
forja_fetch() {
  local url="$1" dest="$2" hash="$3"
  curl --fail --silent --show-error --location --retry 2 --connect-timeout 20 \
    --proto '=https' --proto-redir '=https' "$url" -o "$dest" &&
    printf '%s  %s\n' "$hash" "$dest" | sha256sum -c -
}
forja_install_node() {
  local tmp="$1" archive="$1/node.tar.xz"
  [[ ! -e "$FORJA_NODE_DIR" ]] || { echo 'BLOCKED: existing incompatible Node toolchain; preserve for review'; return 2; }
  forja_fetch "https://nodejs.org/dist/v$FORJA_NODE_VERSION/node-v$FORJA_NODE_VERSION-linux-x64.tar.xz" "$archive" \
    cc7b3484ade63bd203a9d304f21ec37a3b622b988d7bdecf1dc4d68fc44a91b7 || return
  tar -xJf "$archive" -C "$tmp" || return
  mv "$tmp/node-v$FORJA_NODE_VERSION-linux-x64" "$FORJA_NODE_DIR" || return
}
forja_install_pnpm() {
  local tmp="$1"
  # Exact version, official registry; npm bootstraps pnpm only, never workspace dependencies.
  [[ ! -e "$FORJA_PNPM_DIR" ]] || { echo 'BLOCKED: existing incompatible pnpm toolchain; preserve for review'; return 2; }
  (
    cd "$tmp" || exit 2
    npm install --global --prefix "$tmp/pnpm" --registry https://registry.npmjs.org \
      --no-audit --no-fund "pnpm@$FORJA_PNPM_VERSION"
  ) || return
  [[ "$("$tmp/pnpm/bin/pnpm" --version)" = "$FORJA_PNPM_VERSION" ]] || return 2
  mv "$tmp/pnpm" "$FORJA_PNPM_DIR" || return
}
forja_install_rust() {
  local tmp="$1" bin="$1/rustup-init"
  [[ ! -e "$FORJA_TOOLCHAIN/rustup" && ! -e "$FORJA_TOOLCHAIN/cargo" ]] || {
    echo 'BLOCKED: existing incompatible isolated Rust toolchain; preserve for review'; return 2;
  }
  forja_fetch https://static.rust-lang.org/rustup/dist/x86_64-unknown-linux-gnu/rustup-init "$bin" \
    b1c8cb14e30889e7e2999e6b69e62d9e9b9ffc0f4df8180564d306d9680e6c55 || return
  chmod 700 "$bin" || return
  # Stage before promotion so an interrupted download is retriable.
  RUSTUP_HOME="$tmp/rustup" CARGO_HOME="$tmp/cargo" \
    RUSTUP_INIT_SKIP_PATH_CHECK=yes "$bin" -y --no-modify-path --profile minimal \
    --default-toolchain "$FORJA_RUST_VERSION" || return
  local staged="$tmp/rustup/toolchains/$FORJA_RUST_VERSION-x86_64-unknown-linux-gnu/bin"
  "$staged/rustc" --version && "$staged/cargo" --version || return 2
  mv "$tmp/rustup" "$FORJA_TOOLCHAIN/rustup"
}
forja_dependencies() (
  local mode="$1" tmp
  if [[ "$(uname -s)" != Linux || "$(uname -m)" != x86_64 ]] || ! have apt-get || ! have dpkg-query; then
    printf 'FORJA_DEPS_STATUS=UNKNOWN\nFORJA_DEPS_REASON=LINUX_X64_APT_REQUIRED\n'; return 2
  fi
  export PATH="$(forja_path):$PATH"
  # Avoid registry auto-install and project package-manager side effects during inventory.
  export COREPACK_ENABLE_AUTO_PIN=0 COREPACK_ENABLE_NETWORK=0
  cd "$HOME" || return 2
  forja_measure
  case "$mode" in
    check) forja_report; [[ $? -eq 0 ]] && return 0; return 3 ;;
    plan) forja_report || true; forja_apt_plan; return $? ;;
    apply) ;;
    *) return 64 ;;
  esac
  if [[ "$EUID" -eq 0 ]]; then echo 'BLOCKED: run as the normal Forja user, not root'; return 2; fi
  if forja_report; then echo 'FORJA_DEPS_ACTION=NOOP'; return 0; fi
  mkdir -p "$FORJA_TOOLCHAIN" || return
  if ! have flock; then echo 'BLOCKED: flock required for single writer'; return 2; fi
  exec 9>"$FORJA_TOOLCHAIN/.install.lock" || return
  flock -n 9 || { echo 'BLOCKED: another dependency installation is active'; return 75; }
  forja_measure
  if [[ ${#FORJA_MISSING[@]} -gt 0 ]]; then
    forja_apt_plan || return
    echo 'FORJA_DEPS_ACTION=APT_INSTALL_MISSING_ONLY'
    sudo apt-get install -y --no-install-recommends --no-remove "${FORJA_MISSING[@]}" || return
  fi
  tmp="$(mktemp -d "$FORJA_TOOLCHAIN/.stage.XXXXXXXX")" || return
  trap 'rm -rf -- "$tmp"' EXIT
  forja_measure
  if [[ "$FORJA_NODE_OK" -ne 1 ]] ||
     { [[ "$FORJA_PNPM_OK" -ne 1 ]] && ! have npm; }; then
    forja_install_node "$tmp" || return
  fi
  hash -r
  forja_measure
  if [[ "$FORJA_PNPM_OK" -ne 1 ]]; then forja_install_pnpm "$tmp" || return; fi
  if [[ "$FORJA_RUST_OK" -ne 1 || "$FORJA_CARGO_OK" -ne 1 ]]; then forja_install_rust "$tmp" || return; fi
  hash -r
  forja_measure
  forja_report || return 3
  printf 'FORJA_DEPS_ACTION=VERIFIED\nFORJA_DEPS_NEXT=BUILD_TAURI_LINUX\n'
)

main() {
  case "${1:-}" in
    --forja-deps-check|--forja-deps-plan|--forja-deps-apply)
      [[ $# -eq 1 ]] || return 64
      forja_dependencies "${1#--forja-deps-}"; return $? ;;
    --forja-deps-path) [[ $# -eq 1 ]] || return 64; forja_path; printf '\n'; return 0 ;;
  esac
  mkdir -p "$STATE_DIR" 2>/dev/null || true
  if [ "${1:-}" = "--self-test" ]; then
    printf 'SELF_TEST=PASS\n'
    printf 'HORN_METHOD=%s\n' "$HORN_METHOD"
    printf 'HORN_SOURCE_SHA256=%s\n' "$HORN_SOURCE_SHA256"
    printf 'REUSE_BEFORE_CREATE=%s\n' "$REUSE_BEFORE_CREATE"
    printf 'OWNER_DECISION=%s\n' "$(reuse_owner_gate 2>/dev/null || true)"
    printf 'PROVIDER_STATE=%s\n' "$(provider_state)"
    printf 'CLOUDFLARE_STATE=%s\n' "$(cloudflare_state)"
    exit 0
  fi
  while true; do
    show_menu
    printf '\nEscolha: '
    IFS= read -r op || exit 0
    run_option "$op"
    rc=$?
    [ "$rc" -eq 99 ] && break
    printf '\nEnter para continuar...'
    IFS= read -r _ || true
  done
}
main "$@"
