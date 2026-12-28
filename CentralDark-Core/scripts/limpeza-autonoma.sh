#!/usr/bin/env bash
# ============================================================
# limpeza-autonoma.sh — Limpeza de logs + relatório Telegram
# Cron real: */15 * * * *; caches limitados a um ciclo diário
# Linha canônica (VPS): flock -n /run/lock/limpeza-autonoma.lock ... --clean-selected journal,gz,pip-cache,npm-cache,quarantine-verified
# ============================================================
set -uo pipefail   # sem -e: evita abort em checks condicionais

INICIO=$(date +%s)
DATA_BR=$(date '+%d/%m/%Y %H:%M')
LOG_PROPRIO="/var/log/limpeza-autonoma.log"
MINUTO=$(date +%M)
MODE="cron"
SELECTED=""

usage() {
  cat <<'EOF'
Uso: scripts/limpeza-autonoma.sh [--map-disk | --clean-selected <journal,gz,rotated,pip-cache,npm-cache,runner-work,quarantine-verified>]

  --map-disk                 somente mede o disco; não limpa nem notifica
  --clean-selected LIST      limpa somente categorias explícitas: journal,gz,rotated,pip-cache,npm-cache,runner-work,quarantine-verified
  --help                     mostra esta ajuda

Sem argumentos, preserva o modo periódico existente.
EOF
}

while [ "$#" -gt 0 ]; do
  case "$1" in
    --map-disk)
      MODE="map"
      shift
      ;;
    --clean-selected)
      MODE="selected"
      SELECTED="${2:-}"
      shift 2
      ;;
    --clean-selected=*)
      MODE="selected"
      SELECTED="${1#*=}"
      shift
      ;;
    --help|-h)
      usage
      exit 0
      ;;
    *)
      echo "Argumento desconhecido: $1" >&2
      usage >&2
      exit 2
      ;;
  esac
done

if [ "$MODE" = "map" ]; then
  echo "MODE=MAP_DISK"
  df -B1 -P /
  echo "JOURNAL_DISK_USAGE"
  journalctl --disk-usage 2>&1 || true
  echo "PIP_CACHE_KB"; du -sk /root/.cache/pip 2>/dev/null || true
  echo "NPM_CACHE_KB"; du -sk /root/.npm/_cacache 2>/dev/null || true
  echo "RUNNER_WORK_KB"; du -sk "${RUNNER_ROOT:-/root/actions-runners}"/*/_work 2>/dev/null || true
  echo "QUARANTINE_KB"; du -sk "${QUARANTINE_ROOT:-/root/_QUARANTINE}" 2>/dev/null || true
  echo "LOG_TREE_BYTES"
  du -x -B1 -d 2 /var/log 2>/dev/null | sort -n | tail -30 || true
  echo "KARE_CANDIDATE"
  if [ -f /var/log/kare/kare-socket.log ]; then
    stat -c 'size=%s mtime=%y path=%n' /var/log/kare/kare-socket.log 2>/dev/null || true
    sha256sum /var/log/kare/kare-socket.log 2>/dev/null || true
    if command -v lsof >/dev/null 2>&1; then
      lsof -- /var/log/kare/kare-socket.log 2>/dev/null || true
    fi
  else
    echo "absent=/var/log/kare/kare-socket.log"
  fi
  exit 0
fi

# --- Telegram ---
_COFRE="/root/CentralDark/secrets/mcp.env"
TOKEN=""
CHAT_ID="-1003669176367"

if [ -f "$_COFRE" ]; then
  _T=$(grep -E '^(TELEGRAM_BOT_TOKEN|SRVER1_BOT_TOKEN)=' "$_COFRE" 2>/dev/null | head -1 | cut -d= -f2- | tr -d '"' | tr -d "'" || true)
  _C=$(grep -E '^(TELEGRAM_ALERTS_CHAT_ID|TELEGRAM_CHANNEL_ID)=' "$_COFRE" 2>/dev/null | head -1 | cut -d= -f2- | tr -d '"' | tr -d "'" || true)
  if [ -n "${_T:-}" ]; then TOKEN="$_T"; fi
  if [ -n "${_C:-}" ]; then CHAT_ID="$_C"; fi
fi

send_telegram() {
  if [ -z "$TOKEN" ]; then return 0; fi
  curl -s -X POST "https://api.telegram.org/bot${TOKEN}/sendMessage" \
    -H "Content-Type: application/json" \
    -d "{\"chat_id\":\"${CHAT_ID}\",\"text\":\"$1\",\"parse_mode\":\"HTML\",\"disable_web_page_preview\":true}" \
    >/dev/null 2>&1 || true
}

# --- Estado inicial ---
DISCO_ANTES=$(df -h / | awk 'NR==2{print $3"/"$4" ("$5")"}')
VAR_LOG_ANTES=$(du -sh /var/log 2>/dev/null | cut -f1 || echo "?")
PM2_ANTES=$(du -sh /root/.pm2/logs 2>/dev/null | cut -f1 || echo "N/A")

ACOES=""

# Mesma limpeza-autonoma, categorias recuperáveis e prova local antes/depois.
# Nunca node_modules, _npx, backups, sessões, cofre ou logs operacionais.
# Cron 15 min existente + selo de 24 horas por categoria (sem novo agendador).
clean_incremental_cache() {
  local cat="$1" cache="" stamp="" min_kb=0 app="" now=0 last=0 used=0 kb=0 before=0 after=0
  case "$cat" in
    pip-cache) cache=/root/.cache/pip; stamp=/var/lib/centraldark/limpeza-pip-cache.stamp; min_kb=131072; app=pip ;;
    npm-cache) cache=/root/.npm/_cacache; stamp=/var/lib/centraldark/limpeza-npm-cache.stamp; min_kb=524288; app=npm ;;
    *) echo "CACHE_UNKNOWN=$cat"; return 2 ;;
  esac
  if [ "$(id -u)" -ne 0 ] || [ -L "$cache" ]; then
    echo "CACHE_$cat=SKIP_OWNER_OR_SYMLINK"; return 0
  fi
  now=$(date +%s)
  if [ -e "$stamp" ]; then
    last=$(stat -c %Y "$stamp" 2>/dev/null || echo 0)
    if [ "$((now-last))" -lt 86400 ]; then
      echo "CACHE_$cat=SKIP_24H"; return 0
    fi
  fi
  used=$(df -P / | awk 'NR==2 {gsub("%","",$5);print $5}')
  if [ "$used" -lt 90 ]; then
    echo "CACHE_$cat=SKIP_SPACE_OK"; return 0
  fi
  if [ "$app" = npm ]; then
    if ps -eo comm= | grep -Eq '^[[:space:]]*(npm|npx|pnpm|yarn)([[:space:]]|$)'; then
      echo "CACHE_$cat=SKIP_INSTALLER_ACTIVE"; return 0
    fi
  else
    if ps -eo comm= | grep -Eq '^[[:space:]]*(pip|pip3|uv)([[:space:]]|$)' ||
       ps -eo args= | grep -Eq '^(/usr/bin/|/usr/local/bin/)?python(3(\.[0-9]+)?)? -m pip '; then
      echo "CACHE_$cat=SKIP_INSTALLER_ACTIVE"; return 0
    fi
  fi
  if [ ! -d "$cache" ]; then
    echo "CACHE_$cat=SKIP_ABSENT"; return 0
  fi
  kb=$(du -sk "$cache" 2>/dev/null | awk 'NR==1{print $1}')
  kb=$(printf '%s' "$kb" | tr -cd '0-9')
  if [ -z "$kb" ]; then
    echo "CACHE_$cat=SKIP_SIZE_UNKNOWN"; return 0
  fi
  if [ "$kb" -lt "$min_kb" ]; then
    install -d -m 0700 /var/lib/centraldark
    touch "$stamp"
    chmod 0600 "$stamp"
    echo "CACHE_$cat=SKIP_BELOW_THRESHOLD"; return 0
  fi
  before=$(df -B1 -P / | awk 'NR==2{print $4}')
  if [ "$app" = npm ]; then
    if ! command -v npm >/dev/null 2>&1 || ! npm cache clean --force >/dev/null 2>&1; then
      echo "CACHE_$cat=FAILED"; return 1
    fi
  else
    if ! python3 -m pip cache purge >/dev/null 2>&1; then
      echo "CACHE_$cat=FAILED"; return 1
    fi
  fi
  after=$(df -B1 -P / | awk 'NR==2{print $4}')
  install -d -m 0700 /var/lib/centraldark
  touch "$stamp"
  chmod 0600 "$stamp"
  echo "CACHE_$cat=CLEANED"
  echo "CACHE_${cat}_RELIEF_BYTES=$((after-before))"
}

# Checkouts dos runners self-hosted (_work/<repo>/<repo>) crescem até 24–27 GB e lotaram o disco
# em 13/10/2026. Só limpa runner OCIOSO (sem Runner.Worker), e só sob pressão (uso >= limite) ou
# checkout acima do teto. Renomeia antes de apagar (janela mínima); o próximo job reclona.
clean_runner_work() {
  local root="${RUNNER_ROOT:-/root/actions-runners}" min_pct="${RUNNER_WORK_MIN_USE_PCT:-70}"
  local max_kb="${RUNNER_WORK_MAX_KB:-10485760}" diag_days="${RUNNER_DIAG_KEEP_DAYS:-7}"
  local used=0 rdir="" name="" ckout="" kb=0 trash="" cleaned=0 busy=0 kept=0
  if [ "$(id -u)" -ne 0 ] || [ ! -d "$root" ] || [ -L "$root" ]; then
    echo "RUNNER_WORK=SKIP_OWNER_OR_ABSENT"; return 0
  fi
  used=$(df -P / | awk 'NR==2 {gsub("%","",$5);print $5}')
  for rdir in "$root"/*/; do
    rdir="${rdir%/}"; name="$(basename -- "$rdir")"
    [ -x "$rdir/bin/Runner.Listener" ] || [ -e "$rdir/bin/Runner.Worker" ] || continue
    if pgrep -f -- "$rdir/bin/Runner.Worker" >/dev/null 2>&1; then
      echo "RUNNER_WORK_${name}=SKIP_JOB_ACTIVE"; busy=$((busy + 1)); continue
    fi
    find "$rdir/_diag" -maxdepth 1 -type f -name '*.log' -mtime +"$diag_days" -delete 2>/dev/null || true
    for ckout in "$rdir"/_work/*/*; do
      [ -d "$ckout" ] && [ ! -L "$ckout" ] || continue
      case "$(basename -- "$(dirname -- "$ckout")")" in _temp|_actions|_tool|_PipelineMapping|_update|.trash-*) continue ;; esac
      case "$ckout" in "$rdir"/_work/*/*) : ;; *) continue ;; esac
      kb=$(du -sk -- "$ckout" 2>/dev/null | awk 'NR==1{print $1}'); kb=$(printf '%s' "$kb" | tr -cd '0-9'); kb=${kb:-0}
      if [ "$used" -lt "$min_pct" ] && [ "$kb" -lt "$max_kb" ]; then
        echo "RUNNER_WORK_${name}=KEEP_SPACE_OK kb=$kb"; kept=$((kept + 1)); continue
      fi
      # Revalida ociosidade imediatamente antes do rename atômico.
      if pgrep -f -- "$rdir/bin/Runner.Worker" >/dev/null 2>&1; then
        echo "RUNNER_WORK_${name}=SKIP_JOB_STARTED"; busy=$((busy + 1)); break
      fi
      trash="$rdir/_work/.trash-$(date +%s)-$$"
      if mv -- "$ckout" "$trash" 2>/dev/null; then
        rm -rf -- "$trash"
        echo "RUNNER_WORK_${name}=CLEANED kb=$kb"; cleaned=$((cleaned + 1))
      else
        echo "RUNNER_WORK_${name}=FAILED"; return 1
      fi
    done
  done
  echo "RUNNER_WORK_SUMMARY cleaned=$cleaned busy=$busy kept=$kept use_pct=$used"
}

# Lotes movidos para /root/_QUARANTINE/<data>/ por scripts de consolidação de
# worktrees (ex.: 2026-10-08-um-lugar-so). Só remove um lote inteiro quando
# seu MANIFEST.txt prova, linha a linha, que CADA entrada já estava limpa no
# momento da quarentena (sujos=0 + commits_so_locais=0, ou o texto equivalente
# "sem commit local, sem stash" usado pela variante de scratch). Uma linha sem
# prova aborta o lote inteiro (fail-closed); nunca interpreta ausência de
# prova como segurança. Período de carência evita apagar quarentena recente
# antes de alguém revisar.
clean_quarantine_verified() {
  local root="${QUARANTINE_ROOT:-/root/_QUARANTINE}" min_age_days="${QUARANTINE_MIN_AGE_DAYS:-3}"
  local batch="" name="" manifest="" total_lines=0 proven_lines=0 age_days=0
  local cleaned=0 skipped_young=0 skipped_unproven=0 skipped_no_manifest=0 kb=0 before=0 after=0
  if [ "$(id -u)" -ne 0 ] || [ ! -d "$root" ] || [ -L "$root" ]; then
    echo "QUARANTINE=SKIP_OWNER_OR_ABSENT"; return 0
  fi
  for batch in "$root"/*/; do
    [ -d "$batch" ] || continue
    batch="${batch%/}"; name="$(basename -- "$batch")"
    manifest="$batch/MANIFEST.txt"
    if [ ! -f "$manifest" ]; then
      echo "QUARANTINE_${name}=SKIP_NO_MANIFEST"; skipped_no_manifest=$((skipped_no_manifest + 1)); continue
    fi
    age_days=$(( ( $(date +%s) - $(stat -c %Y -- "$manifest" 2>/dev/null || echo "$(date +%s)") ) / 86400 ))
    if [ "$age_days" -lt "$min_age_days" ]; then
      echo "QUARANTINE_${name}=SKIP_TOO_RECENT age_days=$age_days"; skipped_young=$((skipped_young + 1)); continue
    fi
    total_lines=$(grep -c . -- "$manifest" 2>/dev/null || echo 0)
    proven_lines=$(grep -Ec 'sujos=0.*commits_so_locais=0|sem commit local, sem stash' -- "$manifest" 2>/dev/null || echo 0)
    if [ "$total_lines" -eq 0 ] || [ "$proven_lines" -ne "$total_lines" ]; then
      echo "QUARANTINE_${name}=SKIP_UNPROVEN total=$total_lines proven=$proven_lines"
      skipped_unproven=$((skipped_unproven + 1)); continue
    fi
    kb=$(du -sk -- "$batch" 2>/dev/null | awk 'NR==1{print $1}'); kb=$(printf '%s' "$kb" | tr -cd '0-9'); kb=${kb:-0}
    before=$(df -B1 -P / | awk 'NR==2{print $4}')
    if rm -rf -- "$batch"; then
      command -v git >/dev/null 2>&1 && [ -d /root/CentralDark/.git ] && git -C /root/CentralDark worktree prune >/dev/null 2>&1 || true
      after=$(df -B1 -P / | awk 'NR==2{print $4}')
      echo "QUARANTINE_${name}=CLEANED kb=$kb lines_proven=$proven_lines relief_bytes=$((after-before))"
      cleaned=$((cleaned + 1))
    else
      echo "QUARANTINE_${name}=FAILED"; return 1
    fi
  done
  echo "QUARANTINE_SUMMARY cleaned=$cleaned skipped_young=$skipped_young skipped_unproven=$skipped_unproven skipped_no_manifest=$skipped_no_manifest"
}

if [ "$MODE" = "selected" ]; then
  IFS=',' read -r -a CATEGORIES <<< "$SELECTED"
  if [ "${#CATEGORIES[@]}" -eq 0 ] || [ -z "${CATEGORIES[0]:-}" ]; then
    echo "Nenhuma categoria válida. Use journal,gz,rotated,pip-cache,npm-cache,runner-work,quarantine-verified." >&2
    exit 2
  fi
  for CATEGORY in "${CATEGORIES[@]}"; do
    case "$CATEGORY" in
      journal|gz|rotated|pip-cache|npm-cache|runner-work|quarantine-verified) : ;;
      *)
        echo "Categoria inválida: $CATEGORY. Use journal,gz,rotated,pip-cache,npm-cache,runner-work,quarantine-verified." >&2
        exit 2
        ;;
    esac
  done

  DISCO_LIVRE_ANTES=$(df -B1 -P / | awk 'NR==2{print $4}')
  JOURNAL_ANTES=$(journalctl --disk-usage 2>/dev/null | awk '/take up/{print $7}' | head -1 || echo "?")
  JOURNAL_DEPOIS="$JOURNAL_ANTES"
  REMOVIDOS=0
  ROTATED_CANDIDATES=0
  ROTATED_REMOVED=0
  ROTATED_BYTES=0
  ROTATED_SKIPPED=0
  CLEAN_ERRORS=0

  case ",${SELECTED}," in
    *,journal,*)
      if ! journalctl --vacuum-size=400M --vacuum-time=14d >/dev/null 2>&1; then
        CLEAN_ERRORS=$((CLEAN_ERRORS + 1))
      fi
      JOURNAL_DEPOIS=$(journalctl --disk-usage 2>/dev/null | awk '/take up/{print $7}' | head -1 || echo "?")
      ;;
  esac

  case ",${SELECTED}," in
    *,gz,*)
      REMOVIDOS=$(find /var/log -name "*.gz" -mtime +7 -type f 2>/dev/null | wc -l || echo 0)
      if [ "$REMOVIDOS" -gt 0 ]; then
        if ! find /var/log -name "*.gz" -mtime +7 -type f -delete 2>/dev/null; then
          CLEAN_ERRORS=$((CLEAN_ERRORS + 1))
        fi
      fi
      ;;
  esac

  case ",${SELECTED}," in
    *,rotated,*)
      if ! command -v lsof >/dev/null 2>&1; then
        CLEAN_ERRORS=$((CLEAN_ERRORS + 1))
      else
        while IFS= read -r -d '' LOG_FILE; do
          ROTATED_CANDIDATES=$((ROTATED_CANDIDATES + 1))
          LOWER_FILE=$(printf '%s' "$LOG_FILE" | tr '[:upper:]' '[:lower:]')
          case "$LOWER_FILE" in
            *auth*|*secure*|*audit*|*incident*|*recovery*|*hermes*|*session*|*checkpoint*|*backup*)
              ROTATED_SKIPPED=$((ROTATED_SKIPPED + 1))
              continue
              ;;
          esac
          if lsof -t -- "$LOG_FILE" >/dev/null 2>&1; then
            ROTATED_SKIPPED=$((ROTATED_SKIPPED + 1))
            continue
          fi
          LOG_SIZE=$(stat -c%s -- "$LOG_FILE" 2>/dev/null || echo 0)
          if rm -f -- "$LOG_FILE"; then
            ROTATED_REMOVED=$((ROTATED_REMOVED + 1))
            ROTATED_BYTES=$((ROTATED_BYTES + LOG_SIZE))
          else
            CLEAN_ERRORS=$((CLEAN_ERRORS + 1))
          fi
        done < <(
          find /var/log /root/.hermes/logs -xdev -type f -mmin +2880 \
            \( -name '*.gz' -o -name '*.old' -o -name '*.log.[0-9]*' -o -name '*.log-??????' \) \
            -print0 2>/dev/null
        )
      fi
      ;;
  esac

  # O mesmo owner aplica caches seguros depois das regras de retenção/rotated.
  # Falhas incrementam ERRORS já previsto no recibo da main.
  case ",${SELECTED}," in
    *,pip-cache,*) clean_incremental_cache pip-cache || CLEAN_ERRORS=$((CLEAN_ERRORS + 1)) ;;
  esac
  case ",${SELECTED}," in
    *,npm-cache,*) clean_incremental_cache npm-cache || CLEAN_ERRORS=$((CLEAN_ERRORS + 1)) ;;
  esac
  case ",${SELECTED}," in
    *,runner-work,*) clean_runner_work || CLEAN_ERRORS=$((CLEAN_ERRORS + 1)) ;;
  esac
  case ",${SELECTED}," in
    *,quarantine-verified,*) clean_quarantine_verified || CLEAN_ERRORS=$((CLEAN_ERRORS + 1)) ;;
  esac

  DISCO_LIVRE_DEPOIS=$(df -B1 -P / | awk 'NR==2{print $4}')
  RELIEF_BYTES=$((DISCO_LIVRE_DEPOIS - DISCO_LIVRE_ANTES))
  printf '%s mode=selected selected=%s journal_before=%s journal_after=%s gz_removed=%s rotated_candidates=%s rotated_removed=%s rotated_bytes=%s rotated_skipped=%s free_before=%s free_after=%s relief_bytes=%s errors=%s\n' \
    "$(date -Is)" "$SELECTED" "$JOURNAL_ANTES" "$JOURNAL_DEPOIS" "$REMOVIDOS" \
    "$ROTATED_CANDIDATES" "$ROTATED_REMOVED" "$ROTATED_BYTES" "$ROTATED_SKIPPED" \
    "$DISCO_LIVRE_ANTES" "$DISCO_LIVRE_DEPOIS" "$RELIEF_BYTES" "$CLEAN_ERRORS" \
    >> "$LOG_PROPRIO" 2>/dev/null || true
  printf 'MODE=CLEAN_SELECTED\nSELECTED=%s\nJOURNAL=%s -> %s\nGZ_REMOVED=%s\nROTATED_CANDIDATES=%s\nROTATED_REMOVED=%s\nROTATED_BYTES=%s\nROTATED_SKIPPED=%s\nDISK_RELIEF_BYTES=%s\nERRORS=%s\n' \
    "$SELECTED" "$JOURNAL_ANTES" "$JOURNAL_DEPOIS" "$REMOVIDOS" "$ROTATED_CANDIDATES" \
    "$ROTATED_REMOVED" "$ROTATED_BYTES" "$ROTATED_SKIPPED" "$RELIEF_BYTES" "$CLEAN_ERRORS"
  exit 0
fi

# --- 1. Vacuum journald (limite 400MB / 14 dias) ---
JOURNAL_ANTES=$(journalctl --disk-usage 2>/dev/null | awk '/take up/{print $7}' | head -1 || echo "?")
journalctl --vacuum-size=400M --vacuum-time=14d >/dev/null 2>&1 || true
JOURNAL_DEPOIS=$(journalctl --disk-usage 2>/dev/null | awk '/take up/{print $7}' | head -1 || echo "?")
if [ "$JOURNAL_ANTES" != "$JOURNAL_DEPOIS" ]; then
  ACOES="${ACOES}• Journal: ${JOURNAL_ANTES} → ${JOURNAL_DEPOIS}\n"
fi

# --- 2. Remover .gz com mais de 7 dias ---
REMOVIDOS=$(find /var/log -name "*.gz" -mtime +7 -type f 2>/dev/null | wc -l || echo 0)
if [ "$REMOVIDOS" -gt 0 ]; then
  find /var/log -name "*.gz" -mtime +7 -type f -delete 2>/dev/null || true
  ACOES="${ACOES}• Removidos ${REMOVIDOS} arquivos .gz antigos\n"
fi

# --- 3. Logs custom > 50MB → mantém últimas 1000 linhas ---
for LOG_FILE in /var/log/gh-pull.log /var/log/multizap-gh-pull.log /var/log/deploy.log /var/log/centraldark-sync.log; do
  if [ -f "$LOG_FILE" ]; then
    TAMANHO=$(stat -c%s "$LOG_FILE" 2>/dev/null || echo 0)
    if [ "$TAMANHO" -gt 52428800 ]; then
      NOME=$(basename "$LOG_FILE")
      tail -1000 "$LOG_FILE" > "${LOG_FILE}.tmp" && mv "${LOG_FILE}.tmp" "$LOG_FILE" || true
      ACOES="${ACOES}• Truncado ${NOME} (últimas 1000 linhas)\n"
    fi
  fi
done

# --- 4. Caddy access logs > 20MB → mantém últimas 500 linhas ---
for LOG_FILE in /var/log/caddy/*.log; do
  if [ -f "$LOG_FILE" ]; then
    TAMANHO=$(stat -c%s "$LOG_FILE" 2>/dev/null || echo 0)
    if [ "$TAMANHO" -gt 20971520 ]; then
      NOME=$(basename "$LOG_FILE")
      tail -500 "$LOG_FILE" > "${LOG_FILE}.tmp" && mv "${LOG_FILE}.tmp" "$LOG_FILE" || true
      ACOES="${ACOES}• Caddy truncado: ${NOME}\n"
    fi
  fi
done

# --- 5. PM2 logs individuais > 50MB → zera ---
PM2_FLUSH=0
for LOG_FILE in /root/.pm2/logs/*.log; do
  if [ -f "$LOG_FILE" ]; then
    TAMANHO=$(stat -c%s "$LOG_FILE" 2>/dev/null || echo 0)
    if [ "$TAMANHO" -gt 52428800 ]; then
      > "$LOG_FILE" || true
      PM2_FLUSH=1
    fi
  fi
done
if [ "$PM2_FLUSH" -eq 1 ]; then
  ACOES="${ACOES}• PM2: logs >50MB zerados\n"
fi

# --- 6. apt cache ---
apt-get clean -q 2>/dev/null || true

# --- Estado final ---
FIM=$(date +%s)
DURACAO=$((FIM - INICIO))
DISCO_DEPOIS=$(df -h / | awk 'NR==2{print $3"/"$4" ("$5")"}')
VAR_LOG_DEPOIS=$(du -sh /var/log 2>/dev/null | cut -f1 || echo "?")
PM2_DEPOIS=$(du -sh /root/.pm2/logs 2>/dev/null | cut -f1 || echo "N/A")

# --- Telegram ---
if [ -n "$ACOES" ]; then
  MSG="🧹 <b>Limpeza Autônoma — CentralDark</b>
📅 ${DATA_BR} · ${DURACAO}s

💾 <b>Disco /</b>
  Antes: ${DISCO_ANTES}
  Depois: ${DISCO_DEPOIS}

📂 <b>/var/log</b>: ${VAR_LOG_ANTES} → ${VAR_LOG_DEPOIS}
🔁 <b>PM2 logs</b>: ${PM2_ANTES} → ${PM2_DEPOIS}

<b>O que foi limpo:</b>
$(printf '%b' "$ACOES")"
  send_telegram "$MSG"

elif [ "$MINUTO" = "00" ]; then
  DISCO_USO=$(df -h / | awk 'NR==2{print $5}')
  DISCO_LIVRE=$(df -h / | awk 'NR==2{print $4}')
  MSG="✅ <b>Saúde VPS</b> · ${DATA_BR}
💾 Disco: ${DISCO_USO} usado · ${DISCO_LIVRE} livre
📂 /var/log: ${VAR_LOG_DEPOIS}
🔁 PM2 logs: ${PM2_DEPOIS}
📓 Journal: ${JOURNAL_DEPOIS}
<i>Tudo limpo — nada a fazer</i>"
  send_telegram "$MSG"
fi

# Log local sempre
echo "[$(date '+%Y-%m-%d %H:%M:%S')] ${DURACAO}s | disco:${DISCO_DEPOIS} | var-log:${VAR_LOG_ANTES}→${VAR_LOG_DEPOIS}" >> "$LOG_PROPRIO" || true
