#!/usr/bin/env bash
# CentralDark Forja: persistent local development entry, same Tauri installer.
# Release builds continue through the existing tauri:build command.
set -euo pipefail
detach=false
if [[ "${1:-}" == "--detach" ]]; then
  detach=true
  shift
fi
if [[ "$(uname -s)" != Linux || $# -gt 1 ]]; then
  echo 'Uso no Linux: bash apps/bootstrap-installer/scripts/dev-forja.sh [--detach] [checkout Core existente]' >&2
  exit 64
fi
repo="$(cd "$(dirname "${BASH_SOURCE[0]}")/../../.." && pwd -P)"
core="$(cd "${1:-${HERMES_SETUP_DEV_REPO_ROOT:-$repo}}" && pwd -P)"
owner="$core/CentralDark-Core/scripts/installer/centraldark-installer-deterministic-beta1.sh"
if [[ ! -f "$core/scripts/install.sh" || ! -f "$owner" || ! -f "$core/CentralDark-Core/scripts/centraldark-inventory-reconcile.sh" ]]; then
  echo 'Core existente não localizado; nenhuma instalação iniciada.' >&2
  exit 64
fi
# WSLg shortcut: keep the same DEV session alive independently of the caller.
# No login autostart, daemon loop, global environment change or duplicate executor.
if "$detach"; then
  unit=centraldark-installer-dev
  if systemctl --user is-active --quiet "$unit.service"; then
    echo 'Instalador DEV já ativo; reutilize a janela existente.'
    exit 0
  fi
  opts=()
  for k in DISPLAY WAYLAND_DISPLAY XDG_RUNTIME_DIR WSL_DISTRO_NAME WSL_INTEROP; do
    if [[ -n "${!k:-}" ]]; then opts+=("--setenv=$k=${!k}"); fi
  done
  for k in CARGO_TARGET_DIR CARGO_PROFILE_DEV_DEBUG CARGO_INCREMENTAL CARGO_BUILD_JOBS; do
    if [[ -n "${!k:-}" ]]; then opts+=("--setenv=$k=${!k}"); fi
  done
  exec systemd-run --user --unit="$unit" --collect --property=Type=exec --property=Restart=no "${opts[@]}" /usr/bin/bash "$repo/apps/bootstrap-installer/scripts/dev-forja.sh" "$core"
fi
export PATH="$(bash "$owner" --forja-deps-path):$PATH"
cd "$repo"
pin="$(node -p 'require("./pm/lock.json").packages.pnpm.version')"
toolchain="${HOME}/.local/share/centraldark/forja-toolchain"
if [[ -x "$toolchain/pnpm-$pin/bin/pnpm" ]]; then
  export PATH="$toolchain/pnpm-$pin/bin:$PATH"
fi
if [[ "$(pnpm --version)" != "$pin" ]]; then
  echo "pnpm $pin exigido pelo lock do projeto." >&2
  exit 64
fi
if [[ ! -x "$repo/apps/bootstrap-installer/node_modules/.bin/tauri" || ! -x "$repo/apps/bootstrap-installer/node_modules/.bin/vite" ]]; then
  echo 'Dependências DEV ausentes: usar o instalador de dependências congeladas existente.' >&2
  exit 64
fi
state="${XDG_STATE_HOME:-$HOME/.local/state}/centraldark/installer-dev"
mkdir -p "$state"
exec 9>"$state/launch.lock"
flock -n 9 || { echo 'Instalador DEV já iniciado; reutilize a janela existente.'; exit 75; }
export HERMES_SETUP_DEV_REPO_ROOT="$core"
# Isolate development logs/state from the installed Hermes runtime.
export HERMES_HOME="$state/hermes"
export CARGO_TARGET_DIR="${CARGO_TARGET_DIR:-$HOME/.cache/centraldark-forja-dev/target}"
export CARGO_PROFILE_DEV_DEBUG="${CARGO_PROFILE_DEV_DEBUG:-0}"
export CARGO_INCREMENTAL="${CARGO_INCREMENTAL:-0}"
export CARGO_BUILD_JOBS="${CARGO_BUILD_JOBS:-2}"
unset TAURI_DEV_HOST
cd "$repo/apps/bootstrap-installer"
printf 'CENTRALDARK_INSTALLER_MODE=DEV\nSOURCE=%s\nCORE=%s\nURL=http://127.0.0.1:5175\n' "$repo" "$core"
# Existing Tauri config starts Vite and watches source. No custom-protocol
# or packaging flags here. Closing the dev session stops its Vite child.
exec pnpm run tauri:dev
