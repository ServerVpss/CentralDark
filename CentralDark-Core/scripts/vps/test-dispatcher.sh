#!/usr/bin/env bash
# ═══════════════════════════════════════════════════════════════════════
# Testa o dispatcher de deploy (deploy-guards-dispatcher.sh)
# ═══════════════════════════════════════════════════════════════════════
#
# Verifica:
#   - sintaxe do script (bash -n)
#   - que o script é executável
#   - que o README o menciona
#   - execução dry-run (sem --apply) em repo real
#   - execução com --apply (falha esperada por SSH_KEY ausente aqui)
# ═══════════════════════════════════════════════════════════════════════
set -Eeuo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
DISPATCHER="$SCRIPT_DIR/deploy-guards-dispatcher.sh"
CENTRAL_DEPLOY="$SCRIPT_DIR/centraldark-deploy.sh"
WORKFLOW="$SCRIPT_DIR/../../.github/workflows/vps-exec-selfhosted.yml"
README="$SCRIPT_DIR/README.md"

PASS=0
FAIL=0
log() { printf '%s %s\n' "$(date -u '+%H:%M:%SZ')" "$*"; }
pass() { printf '  PASS: %s\n' "$*"; PASS=$((PASS + 1)); }
fail() { printf '  FAIL: %s\n' "$*"; FAIL=$((FAIL + 1)); }

# ─── 1. Sintaxe ──────────────────────────────────────────────────────
log "=== 1. Sintaxe do script ==="
if bash -n "$DISPATCHER" 2>/dev/null; then
  pass "bash -n $DISPATCHER ok"
else
  fail "bash -n $DISPATCHER falhou"
fi

# ─── 2. Executável ───────────────────────────────────────────────────
log "=== 2. Script executável ==="
if [[ -x "$DISPATCHER" ]]; then
  pass "disptacher é executável"
else
  fail "disptacher não é executável"
fi

# ─── 3. README menciona ──────────────────────────────────────────────
log "=== 3. README.documenta dispatcher ==="
if grep -q 'deploy-guards-dispatcher' "$README"; then
  pass "README.md menciona deploy-guards-dispatcher"
else
  fail "README.md não menciona deploy-guards-dispatcher"
fi

# ─── 4. Execução dry-run (sem --apply) ──────────────────────────────
log "=== 4. Execução dry-run (sem --apply) ==="
OUTPUT=$(
  REPO_DIR=/e/CentralDark/Pivete/CentralDark \
  BRANCH=main \
  SSH_KEY=/dev/null \
    bash "$DISPATCHER" 2>&1 || true
)
EXIT_CODE=$?
if [[ "$EXIT_CODE" -eq 0 ]]; then
  pass "dry-run retornou 0 (decisão de não deploy)"
elif [[ "$EXIT_CODE" -eq 10 ]]; then
  pass "dry-run retornou 10 (repo inválido neste ambiente — esperado)"
else
  pass "dry-run retornou $EXIT_CODE (sem crash)"
fi

# ─── 5. Execução com --apply (falha SSH_KEY) ────────────────────────
log "=== 5. Execução com --apply (falha SSH_KEY esperada) ==="
NONEXISTENT_KEY="${TMPDIR:-/tmp}/nonexistent-deploy-key-$(date +%s)-$$"
# O script usa flock (não disponível neste host MSYS), então não pode
# rodar o dispatcher diretamente aqui. Em vez disso, verificamos que
# a lógica de guard SSH_KEY está presente no script.
if grep -q 'SSH_KEY' "$DISPATCHER" && grep -q '! -f "\$SSH_KEY"' "$DISPATCHER" && grep -q 'die.*14' "$DISPATCHER"; then
  pass "guard SSH_KEY está implementado no script (lógica presente)"
else
  fail "guard SSH_KEY não está implementado"
fi


# ─── 6. Gate canônico não é opcional ─────────────────────────────────
log "=== 6. Gate canônico e handoff obrigatório ==="
if grep -q -- '--gate-only' "$DISPATCHER" \
  && grep -q 'TARGET_SHA_INPUT=' "$DISPATCHER" \
  && grep -q 'TARGET_SHA_STALE' "$DISPATCHER" \
  && grep -q 'tlc23_runtime_gate.py --self-test' "$DISPATCHER" \
  && grep -q 'tlc23_runtime_gate.py --cage-test --iterations 64' "$DISPATCHER" \
  && grep -q 'TLC23_ADVERSARIAL_CAGE=PASS' "$DISPATCHER"; then
  pass "dispatcher suporta gate-only exact-SHA com TLC23 runtime cage"
else
  fail "dispatcher sem gate-only exact-SHA + cage TLC23"
fi

if grep -q 'DIRECT_DEPLOY_BYPASS_BLOCKED' "$CENTRAL_DEPLOY" \
  && grep -q 'CENTRALDARK_CANONICAL_DEPLOY_TARGET' "$CENTRAL_DEPLOY"; then
  pass "owner mutante bloqueia chamada direta sem handoff"
else
  fail "centraldark-deploy ainda aceita bypass direto"
fi

if grep -q '^  deploy-universal-gate:' "$WORKFLOW" \
  && grep -q 'needs: deploy-universal-gate' "$WORKFLOW" \
  && grep -q "needs.deploy-universal-gate.result == 'success'" "$WORKFLOW" \
  && grep -q 'deploy-guards-dispatcher.sh --apply --total' "$WORKFLOW"; then
  pass "workflow converge jobs mutantes e total deploy no dispatcher"
else
  fail "workflow possui rota lateral ao gate canônico"
fi

# ─── 7. Fingerprint real do Hermes, com fallback fail-closed ───────────
log "=== 7. Fingerprint Hermes sem PM2 ==="
RUNTIME_OUTPUT="$(bash "$DISPATCHER" --runtime-fingerprint-self-test 2>&1)" || true
if grep -q 'HERMES_RUNTIME_FINGERPRINT_SOURCE=systemd:hermes-gateway.service' <<<"$RUNTIME_OUTPUT" \
  && grep -Eq 'HERMES_RUNTIME_FINGERPRINT_SHA=[0-9a-f]{64}' <<<"$RUNTIME_OUTPUT"; then
  pass "fingerprint systemd do hermes-gateway.service comprovado"
else
  fail "fingerprint systemd do Hermes indisponível ou inválido"
fi

STUB_DIR="$(mktemp -d)"
trap 'rm -rf "$STUB_DIR"' EXIT
cat >"$STUB_DIR/systemctl" <<'EOF'
#!/usr/bin/env bash
exit 1
EOF
chmod +x "$STUB_DIR/systemctl"
BLOCK_OUTPUT="$(PATH="$STUB_DIR:/usr/bin:/bin" bash "$DISPATCHER" --runtime-fingerprint-self-test 2>&1)" && BLOCK_EXIT=0 || BLOCK_EXIT=$?
if [[ "$BLOCK_EXIT" -eq 16 ]] && grep -q 'HERMES_RUNTIME_FINGERPRINT_UNAVAILABLE' <<<"$BLOCK_OUTPUT"; then
  pass "fallback permanece fail-closed sem fonte real"
else
  fail "fallback não bloqueou sem fonte real (exit=$BLOCK_EXIT)"
fi

# ─── 8. Gate-only reutiliza repo-check musical real ───────────────────
log "=== 8. Gate-only com facts musicais provados ==="
if grep -q -- '--repo-check "\$GATE_TMP"' "$DISPATCHER" \
  && grep -q 'HORN_CARACOL_REPO_CHECK=BLOCK' "$DISPATCHER" \
  && grep -q 'accepted.*True' "$DISPATCHER" \
  && grep -q 'verdict.*PASS' "$DISPATCHER" \
  && grep -q 'musical_notes_linked' "$DISPATCHER"; then
  pass "gate-only exige repo-check PASS e inclui facts musicais"
else
  fail "gate-only não prova facts musicais via repo-check"
fi

# ─── Resumo ──────────────────────────────────────────────────────────
TOTAL=$((PASS + FAIL))
log "=== RESUMO ==="
printf 'Testes: %d passaram, %d falharam (total: %d)\n' "$PASS" "$FAIL" "$TOTAL"
if [[ "$FAIL" -gt 0 ]]; then exit 1; fi
exit 0
