import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createHash } from 'node:crypto';

const GATE = 'scripts/centraldark/canonical-consumption-gate.mjs';

function run(...args) {
  const r = spawnSync('node', [GATE, ...args], { encoding: 'utf8' });
  return { status: r.status, out: JSON.parse(r.stdout) };
}

test('gate é consultivo: nunca bloqueia e orienta a próxima ação', () => {
  const { status, out } = run('--tool-available', '--unknown-claimed', '--measurement-route-exists');
  assert.equal(status, 0);
  assert.equal(out.non_blocking, true);
  assert.deepEqual(out.next_actions, [
    'ATTEMPT_AVAILABLE_TOOL_THEN_REPORT_MEASURED_RESULT',
    'RUN_MEASUREMENT_ROUTE_FOR_AFFECTED_CLAIM_ONLY',
  ]);
});

test('arquivo canônico ausente é aviso com ação, exit 0', () => {
  const { status, out } = run('--file', 'docs/__nao_existe__.md');
  assert.equal(status, 0);
  assert.equal(out.ok, false);
  assert.equal(out.non_blocking, true);
  assert.deepEqual(out.next_actions, ['READ_CANONICAL_PATH_DIRECT_FROM_MAIN_OR_DECLARE_SOUL_STATUS_UNKNOWN']);
});

test('sem aviso não emite next_actions', () => {
  const { status, out } = run();
  assert.equal(status, 0);
  assert.equal(out.next_actions, undefined);
});

test('compact boot retrieves canonical business intent bytes without claiming agent application', () => {
  const { status, out } = run('--learning', 'PERTINENT', '--compact');
  assert.equal(status, 0);
  const intent = out.business_intent;
  assert.equal(intent.status, 'READBACK_PASS');
  const raw = fs.readFileSync(path.join('docs/CONSCIENCIA', intent.path));
  assert.equal(intent.content, raw.toString('utf8'));
  assert.equal(intent.sha256, createHash('sha256').update(raw).digest('hex'));
  assert.equal(intent.mutation_authority, false);
  assert.equal(intent.semantic_application, 'UNKNOWN_UNTIL_AGENT_APPLIES');
});

test('missing or invalid linked note is UNKNOWN, not a global brake', () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'cd-intent-'));
  try {
    const file = path.join(root, 'APRENDIZADOS.md');
    const target = 'LEMBRANCAS/01-cabeca-intencao/2026-11-30-FOCO-EMPRESARIAL-REINVESTIMENTO.md';
    fs.writeFileSync(file, '### 1. Fixture\n');
    assert.equal(run('--file', file, '--compact').out.business_intent.reason, 'CANONICAL_INTENT_LINK_MISSING');
    fs.appendFileSync(file, '[Intent](' + target + ')\n');
    let result = run('--file', file, '--compact');
    assert.equal(result.status, 0);
    assert.equal(result.out.business_intent.status, 'UNKNOWN');
    assert.equal(result.out.business_intent.reason, 'INTENT_READ_FAILED');
    fs.mkdirSync(path.dirname(path.join(root, target)), { recursive: true });
    fs.writeFileSync(path.join(root, target), 'invalid');
    result = run('--file', file, '--compact');
    assert.equal(result.out.business_intent.reason, 'INTENT_CONTENT_INVALID');
    assert.equal(result.out.non_blocking, true);
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});
