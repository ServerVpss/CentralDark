#!/usr/bin/env bash
set -euo pipefail
# Backup de leitura da Consciência no Drive (Git→Drive, nunca o contrário).
# copy (não sync): nunca apaga nada no Drive, só adiciona/atualiza.
REPO_ROOT="${CENTRALDARK_REPO_ROOT:-$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)}"
[[ -f "$REPO_ROOT/LEIA-ME-IA.md" && -d "$REPO_ROOT/docs/CONSCIENCIA" ]] || { echo 'CENTRALDARK_CORE_ROOT_INVALID' >&2; exit 1; }
rclone copy "$REPO_ROOT/docs/CONSCIENCIA/" gdrive:CentralDark-Memoria/
