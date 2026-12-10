import assert from 'node:assert/strict';
import test from 'node:test';
import { buildFixedPointExecutionHeader, FIXED_POINT_TEN_CRITERIA } from '../lupa/horn-reuse-fixed-point.mjs';

import { buildDreamReviewWithPatterns, routePatternAutonomy } from './dream-review-run.mjs';

const HEAD = 'a'.repeat(40);
const TARGET = 'docs/CONSCIENCIA/APRENDIZADOS.md';
const TLC23_SHA = 'b4e2a0655b7e0c85ca329c33971b377299dde6358779270c573f014f3aa606d1';
const TLC23_HORN_PASS = {
  status: 'PASS',
  pdf_sha256: TLC23_SHA,
  evidence_ref: 'test:dream-tlc23-horn:pass',
};
const CHILD_CONTRACT = {
  root_contract_ref: 'docs/CONSCIENCIA/CONTRATO-RECONCILIACAO-ANTES-DE-CRIAR.json',
  root_contract_schema: 6,
  root_goal_id: 'RG-DREAM',
  parent_contract_id: 'ROOT',
  child_contract_id: 'CC-DREAM',
  self_goal_id: 'SG-DREAM',
  owner: 'scripts/memory-linker/dream-review-run.mjs',
  scope: [TARGET],
  expected_delta: 'route proven memory pattern to the authorized writer',
  done_condition: 'canonical writer call is accepted or fail-closed with exact cause',
  evidence_required: ['test:dream-review-run'],
  counterproof: 'negative writer/head/scope cases remain blocked',
  dependencies: [],
  next_cursor: 'DREAM_WRITE_THEN_T1',
  status: 'PENDING',
  root_authority: 'SEGREDO/CHEFE',
  tlc23_horn_gate: TLC23_HORN_PASS,
};

function verified(type, ref) {
  return { type, ref, status: 'PASS', verified: true };
}

function event(index, overrides = {}) {
  return {
    timestamp: `2026-08-14T1${index}:00:00-03:00`,
    source: `test:pattern-${index}`,
    source_class: 'TOOL_MEASURED',
    session_id: `session-${index}`,
    head_sha: HEAD,
    kind: 'RULE',
    target: TARGET,
    claim: `Observacao material ${index}`,
    learning_delta: index === 1
      ? 'Registrar delta reutilizavel antes de promover para o canonico.'
      : 'Registrar delta reutilizavel e promover regra no canonico.',
    evidence: [verified('test', `event-${index}-pass`)],
    owner_evidence: [verified('owner', TARGET)],
    consumer_evidence: [verified('consumer', `consumer-${index}-pass`)],
    ...overrides,
  };
}

function executionHeader() {
  const measuredAt = new Date().toISOString();
  // Synthetic attempts only: no runtime sensor is asserted PASS by this fixture.
  const result = buildFixedPointExecutionHeader({
    agent_id: 'SOL',
    mission_id: 'memory-pattern-autonomy',
    intent_id: 'test:dream-intent',
    goal_fingerprint: 'test:dream-goal',
    observed_head: HEAD,
    evaluation_ref: 'test:dream-evaluation',
    execution_ref: 'test:dream-review-run',
    criteria: FIXED_POINT_TEN_CRITERIA.map(({ id }) => ({
      id,
      evaluated: true,
      status: 'UNKNOWN',
      source: 'test:fixture:' + id,
      attempt_ref: 'test:attempt:' + id,
      evaluated_at: measuredAt,
      measured_at: measuredAt,
      reason: 'No runtime sensor asserted by this unit fixture',
    })),
  }, { nowMs: Date.parse(measuredAt) });
  assert.equal(result.accepted, true);
  assert.equal(result.verdict, 'NEXT_DELTA');
  return result.header;
}

function jarvisState(overrides = {}) {
  return {
    mission_id: 'memory-pattern-autonomy',
    coordinator: 'SOL',
    head: { sha: HEAD },
    root_goal: { id: 'RG-DREAM', authority: 'SEGREDO/CHEFE', scope: [TARGET] },
    self_goal_receipts: [],
    writer: { agent: 'hermes-pivete', role: 'HERMES' },
    scope: { allowed: [TARGET], denied: [] },
    trail: { route_id: 'memory-pattern-route' },
    global_contract_entry: {
      scope_id: 'canon/centraldark-universal-contract-20260919',
      contract_schema: 6,
      phase: 'ENTRY',
      observed_head: HEAD,
      fixed_point_execution_header: executionHeader(),
      trace_id: 'dream-contract-entry',
      child_contract: CHILD_CONTRACT,
      tlc23_horn_gate: TLC23_HORN_PASS,
      github_t0: { status: 'PASS', head_sha: HEAD },
      vps_t0: { status: 'PASS', head_sha: HEAD },
      cross_surface_drift_classified: true,
      owner_proof: { status: 'PASS', owner: TARGET },
      writer_scope_proof: { status: 'PASS', scope: TARGET },
      preflight: { status: 'PASS', evidence_ref: 'test:dream-preflight' },
      counterproof_plan: { status: 'READY', evidence_ref: 'test:dream-counterproof-plan' },
      rollback: { status: 'PREPARED', evidence_ref: 'git:dream-rollback' },
      next_cursor: 'DREAM_WRITE_THEN_T1',
      fixed_point: false,
    },
    ...overrides,
  };
}

test('façade do Dream Review descobre padrao e gera handoff sem aplicar direto', () => {
  const proposal = buildDreamReviewWithPatterns([event(1), event(2)], { headSha: HEAD });
  assert.equal(proposal.candidate_count, 2);
  assert.equal(proposal.pattern_discovery.pattern_count, 1);
  assert.equal(proposal.pattern_discovery.autonomy_handoff_eligible_count, 1);
  assert.equal(proposal.pattern_discovery.autonomy_queue[0].action, 'HANDOFF_TO_AUTHORIZED_WRITER');
  assert.equal(proposal.pattern_discovery.autonomy_queue[0].apply_directly, false);
  assert.equal(proposal.direct_canonical_mutation, false);
});

test('fonte externa recorrente continua fora da fila autonoma', () => {
  const proposal = buildDreamReviewWithPatterns([
    event(1, { source: 'web:https://example.invalid/a', source_class: 'EXTERNAL_UNTRUSTED' }),
    event(2, { source: 'web:https://example.invalid/b', source_class: 'EXTERNAL_UNTRUSTED' }),
  ], { headSha: HEAD });
  assert.equal(proposal.pattern_discovery.pattern_count, 1);
  assert.equal(proposal.pattern_discovery.autonomy_handoff_eligible_count, 0);
  assert.equal(proposal.pattern_discovery.autonomy_queue.length, 0);
});

test('fila elegivel vira CALL aceito pelo writer canonico sem executar transporte', () => {
  const state = jarvisState();
  const proposal = buildDreamReviewWithPatterns([event(1), event(2)], {
    headSha: HEAD,
    jarvisState: state,
  });
  assert.equal(proposal.autonomy_routing.mode, 'CANONICAL_AGENT_CALL_ROUTING');
  assert.equal(proposal.autonomy_routing.protocol, 'CENTRALDARK_AGENT_CALL_V1');
  assert.equal(proposal.autonomy_routing.queue_count, 1);
  assert.equal(proposal.autonomy_routing.accepted_call_count, 1);
  assert.equal(proposal.autonomy_routing.blocked_call_count, 0);
  assert.equal(proposal.autonomy_routing.explicit_allowed_scope_required, true);
  assert.equal(proposal.autonomy_routing.transport_execution, false);
  assert.equal(proposal.autonomy_routing.routed[0].call.to, 'hermes-pivete');
  assert.deepEqual(proposal.autonomy_routing.routed[0].call.fixed_point_execution_header, state.global_contract_entry.fixed_point_execution_header);
  assert.equal(proposal.autonomy_routing.routed[0].receipt.fixed_point_header_usage, 'USED_WITH_GAPS');
  assert.equal(proposal.autonomy_routing.routed[0].receipt.accepted, true);
  assert.equal(proposal.autonomy_routing.routed[0].receipt.write_authorized, true);
});

test('roteamento bloqueia HEAD velho em vez de fabricar autonomia', () => {
  const proposal = buildDreamReviewWithPatterns([event(1), event(2)], { headSha: HEAD });
  const routing = routePatternAutonomy(proposal, jarvisState({ head: { sha: 'b'.repeat(40) } }));
  assert.equal(routing.accepted_call_count, 0);
  assert.equal(routing.blocked_call_count, 1);
  assert.equal(routing.routed[0].receipt.accepted, false);
  assert.equal(routing.routed[0].receipt.status, 'BLOCKED_STALE_HEAD');
});

test('roteamento bloqueia ausencia de writer em vez de assumir caneta', () => {
  const proposal = buildDreamReviewWithPatterns([event(1), event(2)], { headSha: HEAD });
  const routing = routePatternAutonomy(proposal, jarvisState({ writer: { agent: 'NONE', role: 'HERMES' } }));
  assert.equal(routing.accepted_call_count, 0);
  assert.equal(routing.blocked_call_count, 1);
  assert.equal(routing.routed[0].receipt.accepted, false);
  assert.equal(routing.routed[0].receipt.status, 'BLOCKED_NO_WRITER');
});

test('roteamento bloqueia escopo vazio mesmo que agent-call isolado aceitasse lista aberta', () => {
  const proposal = buildDreamReviewWithPatterns([event(1), event(2)], { headSha: HEAD });
  const routing = routePatternAutonomy(proposal, jarvisState({ scope: { allowed: [], denied: [] } }));
  assert.equal(routing.accepted_call_count, 0);
  assert.equal(routing.blocked_call_count, 1);
  assert.equal(routing.routed[0].receipt.accepted, false);
  assert.equal(routing.routed[0].receipt.status, 'BLOCKED_AUTHORIZED_SCOPE_UNPROVEN');
});

for (const [name, mutate, expected] of [
  ['missing header', () => undefined, 'BLOCKED_FIXED_POINT_EXECUTION_HEADER_MISSING'],
  ['wrong agent', (h) => ({ ...h, agent_id: 'OTHER' }), 'BLOCKED_FIXED_POINT_EXECUTION_HEADER_AGENT_MISMATCH'],
  ['wrong mission', (h) => ({ ...h, mission_id: 'OTHER' }), 'BLOCKED_FIXED_POINT_EXECUTION_HEADER_MISSION_MISMATCH'],
  ['wrong head', (h) => ({ ...h, observed_head: 'b'.repeat(40) }), 'BLOCKED_FIXED_POINT_EXECUTION_HEADER_HEAD_MISMATCH'],
  ['stale header', (h) => ({ ...h, measured_at: '2000-01-01T00:00:00Z' }), 'BLOCKED_FIXED_POINT_EXECUTION_HEADER_STALE'],
  ['invalid schema', (h) => ({ ...h, schema: 'invalid' }), 'BLOCKED_FIXED_POINT_EXECUTION_HEADER_SCHEMA_OR_OWNER'],
  ['missing attempt', (h) => ({ ...h, criteria: h.criteria.map((r, i) => i === 0 ? { ...r, attempt_ref: '' } : r) }), 'BLOCKED_FIXED_POINT_EXECUTION_HEADER_CRITERION_NOT_ACTUALLY_MEASURED'],
]) {
  test('roteamento bloqueia ' + name, () => {
    const proposal = buildDreamReviewWithPatterns([event(1), event(2)], { headSha: HEAD });
    const state = jarvisState();
    state.global_contract_entry.fixed_point_execution_header = mutate(state.global_contract_entry.fixed_point_execution_header);
    const routing = routePatternAutonomy(proposal, state);
    assert.equal(routing.accepted_call_count, 0);
    assert.equal(routing.blocked_call_count, 1);
    assert.equal(routing.routed[0].receipt.accepted, false);
    assert.equal(routing.routed[0].receipt.write_authorized, false);
    assert.equal(routing.routed[0].receipt.status, expected);
    if (name === 'missing header') assert.equal(Object.hasOwn(routing.routed[0].call, 'fixed_point_execution_header'), false);
    assert.equal(routing.transport_execution, false);
  });
}

test('cabecalho valido nao substitui prova global de preflight', () => {
  const proposal = buildDreamReviewWithPatterns([event(1), event(2)], { headSha: HEAD });
  const state = jarvisState();
  delete state.global_contract_entry.preflight;
  const routing = routePatternAutonomy(proposal, state);
  assert.equal(routing.accepted_call_count, 0);
  assert.equal(routing.routed[0].receipt.status, 'BLOCKED_GLOBAL_CONTRACT_PREFLIGHT');
  assert.equal(routing.routed[0].receipt.write_authorized, false);
});
