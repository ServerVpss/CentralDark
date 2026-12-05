#!/usr/bin/env bash
set -euo pipefail

ROOT="$(mktemp -d)"
trap 'rm -rf "$ROOT"' EXIT
mkdir -p "$ROOT/revisoes" "$ROOT/secrets"

cat > "$ROOT/install.sh" <<'EOF'
#!/usr/bin/env bash
printf '%s\n' "$*" >> "${CENTRALDARK_TEST_LOG:?}"
exit 0
EOF
chmod +x "$ROOT/install.sh"

SCRIPT="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)/centraldark-installer-deterministic-beta1.sh"
LOG="$ROOT/calls.log"
export CENTRALDARK_ROOT="$ROOT"
export CENTRALDARK_CANONICAL_INSTALLER="$ROOT/install.sh"
export CENTRALDARK_TEST_LOG="$LOG"
unset OPENAI_API_KEY ANTHROPIC_API_KEY OPENROUTER_API_KEY NVIDIA_API_KEY || true

out="$(bash "$SCRIPT" --self-test)"
grep -q 'SELF_TEST=PASS' <<<"$out"
grep -q 'HORN_METHOD=HORN_FORWARD_CHAINING_TO_FIXED_POINT' <<<"$out"
grep -q 'REUSE_BEFORE_CREATE=true' <<<"$out"
grep -q 'OWNER_DECISION=EXTEND_EXISTING' <<<"$out"
grep -q 'PROVIDER_STATE=OPTIONAL' <<<"$out"
grep -q 'CLOUDFLARE_STATE=SETUP' <<<"$out"

out="$(printf '11\n\n0\n' | bash "$SCRIPT")"
grep -q 'Provider IA' <<<"$out"
grep -q 'OPTIONAL' <<<"$out"

: > "$LOG"
out="$(printf '8\n\n0\n' | bash "$SCRIPT")"
grep -q 'DNS wildcard' <<<"$out"
grep -q 'SETUP' <<<"$out"
if grep -q -- '--domains' "$LOG"; then
  echo 'FAIL: DNS executou sem Cloudflare configurado' >&2
  exit 1
fi

# Contraprova: sem owner canônico o wrapper não fabrica install.sh paralelo.
export CENTRALDARK_CANONICAL_INSTALLER="$ROOT/ausente-install.sh"
out="$(bash "$SCRIPT" --self-test)"
grep -q 'OWNER_DECISION=BLOCKED_OWNER_GAP' <<<"$out"

export CENTRALDARK_CANONICAL_INSTALLER="$ROOT/install.sh"
# Fase Linux opcional do owner raiz: leitura/dry-run sem instalar ou registrar.
CANONICAL_INSTALLER="$(cd "$(dirname "$SCRIPT")/../.." && pwd)/install.sh"
if [ -f "$CANONICAL_INSTALLER" ]; then
  RUNNER_TEST_HOME="$ROOT/runner-linux-dry-run"
  rc=0
  out="$(CENTRALDARK_RUNNER_HOME="$RUNNER_TEST_HOME" bash "$CANONICAL_INSTALLER" --runner-linux-check 2>&1)" || rc=$?
  case "$(uname -s)" in
    Linux)
      [ "$rc" -eq 0 ]
      grep -q 'RUNNER_REGISTERED_LOCAL=NO' <<<"$out"
      ;;
    *)
      [ "$rc" -eq 2 ]
      grep -q 'BLOCKED_NOT_LINUX' <<<"$out"
      ;;
  esac
  rc=0
  out="$(CENTRALDARK_RUNNER_HOME="$RUNNER_TEST_HOME" bash "$CANONICAL_INSTALLER" --runner-linux-install --dry-run 2>&1)" || rc=$?
  case "$(uname -s)" in
    Linux) [ "$rc" -eq 0 ]; grep -q 'RUNNER_install_DRY_RUN=PASS' <<<"$out" ;;
    *) [ "$rc" -eq 2 ]; grep -q 'BLOCKED_NOT_LINUX' <<<"$out" ;;
  esac
  rc=0
  out="$(CENTRALDARK_RUNNER_HOME="$RUNNER_TEST_HOME" bash "$CANONICAL_INSTALLER" --runner-linux-activate --dry-run 2>&1)" || rc=$?
  case "$(uname -s)" in
    Linux) [ "$rc" -eq 0 ]; grep -q 'RUNNER_activate_DRY_RUN=PASS' <<<"$out" ;;
    *) [ "$rc" -eq 2 ]; grep -q 'BLOCKED_NOT_LINUX' <<<"$out" ;;
  esac
  [ ! -e "$RUNNER_TEST_HOME" ]
  echo 'RUNNER_LINUX_PHASE_DRY_RUN_TEST=PASS'
fi

# Forja dependency plan/check: isolate PATH and HOME; never install anything.
if [[ "$(uname -s)" = Linux && "$(uname -m)" = x86_64 ]]; then
  F="$ROOT/forja-deps-fixture"
  mkdir -p "$F/bin" "$F/home"
  cat > "$F/bin/probe" <<'EOF'
#!/usr/bin/env bash
case "${0##*/}" in
  dpkg-query)
    if [[ "${MISSING_WEBKIT:-0}" = 1 && "${*: -1}" = libwebkit2gtk-4.1-dev ]]; then exit 1; fi
    printf 'install ok installed';;
  node) printf '%s\n' "${NODE_VERSION:-26.5.1}";;
  pnpm) printf '12.23.0\n';;
  rustc) case "$1" in -vV) printf 'host: x86_64-unknown-linux-gnu\n'; printf '%131072s\n' 'metadata after host';; *) printf 'rustc 1.100.0\n';; esac;;
  cargo) printf 'cargo 1.100.0\n';;
  pkg-config) case "$1" in --exists) exit 0;; *) printf '2.44.0\n';; esac;;
  apt-get) printf '%s\n' "$*" >> "$FORJA_APT_TEST_LOG"; [[ "$1" = -s ]];;
  *) exit 88;;
esac
EOF
  chmod +x "$F/bin/probe"
  for c in dpkg-query node pnpm rustc cargo pkg-config apt-get; do ln -s probe "$F/bin/$c"; done
  export FORJA_APT_TEST_LOG="$F/apt.log"
  out="$(HOME="$F/home" PATH="$F/bin:/usr/bin:/bin" bash "$SCRIPT" --forja-deps-check)"
  grep -q 'FORJA_DEPS_STATUS=PROVED' <<<"$out"
  [ ! -e "$F/home/.local" ]
  rc=0
  out="$(NODE_VERSION=22.22.0 MISSING_WEBKIT=1 HOME="$F/home" PATH="$F/bin:/usr/bin:/bin" bash "$SCRIPT" --forja-deps-check)" || rc=$?
  [ "$rc" -eq 3 ]
  grep -q 'FORJA_DEPS_STATUS=PENDING' <<<"$out"
  grep -q '^FORJA_DEPS_MISSING_APT=libwebkit2gtk-4.1-dev$' <<<"$out"
  [ ! -e "$FORJA_APT_TEST_LOG" ]
  out="$(MISSING_WEBKIT=1 HOME="$F/home" PATH="$F/bin:/usr/bin:/bin" bash "$SCRIPT" --forja-deps-plan)"
  grep -q 'FORJA_DEPS_STATUS=PENDING' <<<"$out"
  [ "$(cat "$FORJA_APT_TEST_LOG")" = '-s --no-install-recommends --no-remove install libwebkit2gtk-4.1-dev' ]
  [ ! -e "$F/home/.local" ]
  echo 'FORJA_DEPENDENCIES_INCREMENTAL_TEST=PASS'
fi

echo 'DETERMINISTIC_INSTALLER_TEST=PASS'
