#!/usr/bin/env bash
# Reinicia somente o MCP legado PM2; nao altera o servico Docker/EasyPanel.
# Descoberta de cofres: scripts/vps/resolve-vault-paths.py (owner do inventario).
# #OBSERVACOES#
# @owner: scripts/mcp-restart-with-env.sh
# @doc_ref: infra/easypanel/README.md
# @last_updated: 2026-12-09T00:00:00Z
# @implementado: busca relativa, fallback por locais observados e leitura sem source/eval
set -euo pipefail
umask 077

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd -P)"
RESOLVER="$SCRIPT_DIR/vps/resolve-vault-paths.py"

case "${1:-}" in
  --locate-only) exec python3 "$RESOLVER" --file github ;;
  --status|--hermes-status) MODE="$1"; shift; exec python3 "$RESOLVER" "$MODE" "$@" ;;
  "") ;;
  *) echo "USO: $0 [--locate-only|--status|--hermes-status]" >&2; exit 64 ;;
esac

ENV_FILE="$(python3 "$RESOLVER" --file github)" || {
  echo "MCP_PM2_RESTART=BLOCKED_NO_GITHUB_ENV" >&2
  exit 2
}
if ! command -v pm2 >/dev/null 2>&1; then
  echo "MCP_PM2_RESTART=BLOCKED_PM2_NOT_INSTALLED" >&2
  exit 127
fi

# Nao executar shell de arquivos .env encontrados por fallback. Somente os
# dois nomes permitidos sao interpretados como dados e enviados ao PM2 via env.
python3 - "$ENV_FILE" <<'PY'
import os
import subprocess
import sys
from pathlib import Path

path = Path(sys.argv[1])
env = os.environ.copy()
env.pop("GH_TOKEN", None)
env.pop("GITHUB_TOKEN", None)
loaded = set()
with path.open("r", encoding="utf-8", errors="replace") as handle:
    for raw in handle:
        line = raw.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        key, value = line.split("=", 1)
        key = key.removeprefix("export ").strip()
        if key not in {"GH_TOKEN", "GITHUB_TOKEN"}:
            continue
        value = value.strip()
        if len(value) >= 2 and value[0] == value[-1] and value[0] in "'\"":
            value = value[1:-1]
        if value and "\x00" not in value:
            env[key] = value
            loaded.add(key)

if not loaded:
    print("MCP_PM2_RESTART=BLOCKED_EMPTY_GITHUB_ENV", file=sys.stderr)
    raise SystemExit(2)

def run_pm2(*args):
    try:
        subprocess.run(["pm2", *args], env=env, check=True,
                       stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    except subprocess.CalledProcessError as exc:
        print(f"MCP_PM2_{args[0].upper()}=FAILED_EXIT_{exc.returncode}", file=sys.stderr)
        raise SystemExit(1)

run_pm2("restart", "MCP-CentralDark", "--update-env")
print("MCP_PM2_RESTART_COMMAND=OK")
run_pm2("save")
print("MCP_PM2_SAVE_COMMAND=OK")
print("MCP_PM2_HEALTH=NOT_TESTED")
PY
