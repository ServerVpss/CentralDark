import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  auditPromotionLabels,
  classifyAuthorityAction,
  classifyLabels,
  classifyOperationalLabels,
  LABEL_CLASSES,
  labelsForDecision,
} from './label-gate.mjs';

const canonical = new Set(['📚 DOCS', '🟢 CORREÇÃO-SEGURA']);
const authorityAliases = new Set(['permito-segredo', 'PERMITO-SEGREDO']);
const promotionLabels = [
  '👑 PERMITO-SEGREDO',
  '🔄 GIT',
  '🤖 AUTO',
  '🟡 IA-PRECISA-REVISAR',
];

assert.deepEqual(
  classifyLabels({ labels: [], canonical, authorityAliases }).status,
  'BLOCK',
  'PR sem label canônica continua bloqueada',
);

assert.deepEqual(
  classifyLabels({ labels: ['📚 DOCS'], canonical, authorityAliases }).status,
  'PASS',
  'label canônica passa',
);

assert.deepEqual(
  classifyLabels({ labels: ['qualquer-coisa'], canonical, authorityAliases }).reason,
  'SEM_LABEL_CANONICA',
  'ausência de label canônica vence antes de classificar lixo lateral',
);

assert.deepEqual(
  classifyLabels({ labels: ['📚 DOCS', 'qualquer-coisa'], canonical, authorityAliases }).reason,
  'LABEL_NAO_CANONICA',
  'label não canônica bloqueia quando já existe label canônica',
);

assert.deepEqual(
  classifyLabels({ labels: ['📚 DOCS', 'permito-segredo'], canonical, authorityAliases }).status,
  'PASS',
  'alias de autoridade compatível não cria segundo catálogo',
);

assert.deepEqual(
  labelsForDecision({ eventAction: 'opened', eventLabels: [], liveLabels: ['📚 DOCS'] }),
  ['📚 DOCS'],
  'opened usa estado vivo convergido quando disponível',
);

assert.deepEqual(
  labelsForDecision({ eventAction: 'opened', eventLabels: [], liveLabels: [] }),
  [],
  'opened sem convergência continua bloqueável',
);

assert.deepEqual(
  labelsForDecision({ eventAction: 'labeled', eventLabels: ['📚 DOCS'], liveLabels: [] }),
  ['📚 DOCS'],
  'eventos posteriores continuam julgando o próprio snapshot do evento',
);

assert.equal(
  classifyLabels({ labels: ['📚 DOCS'], canonical: new Set(), authorityAliases }).reason,
  'CATALOGO_CANONICO_VAZIO',
  'catálogo vazio falha fechado',
);

assert.deepEqual(
  LABEL_CLASSES.PROMOTION,
  promotionLabels,
  'promoção normal exige só selo + baseline, não label de agente',
);

assert.equal(
  LABEL_CLASSES.PROVENANCE.includes('🧠 AGENTE-CHATGPT'),
  true,
  'AGENTE-CHATGPT existe como proveniência',
);

assert.equal(
  LABEL_CLASSES.PROMOTION.includes('🧠 AGENTE-CHATGPT'),
  false,
  'AGENTE-CHATGPT não entra no gate obrigatório de promoção',
);

assert.equal(
  auditPromotionLabels([...promotionLabels]).status,
  'PASS',
  'promotion labels completas passam sem AGENTE-CHATGPT',
);

assert.equal(
  auditPromotionLabels([...promotionLabels, '🧠 AGENTE-HERMES']).okForPromotionLabelSet,
  true,
  'label de agente diferente não bloqueia promoção quando selo existe',
);

assert.equal(
  auditPromotionLabels(['🔄 GIT', '🤖 AUTO', '🟡 IA-PRECISA-REVISAR']).errors.includes('PROMOTION_LABEL_MISSING:👑 PERMITO-SEGREDO'),
  true,
  'sem autoridade canônica, promoção falha',
);

assert.equal(
  auditPromotionLabels([...promotionLabels, 'permito-segredo']).warnings.includes('DUPLICATE_AUTHORITY_ALIAS:permito-segredo'),
  true,
  'alias de autoridade é compatibilidade/ruído, não nova autoridade',
);

assert.equal(
  auditPromotionLabels([...promotionLabels, '🟢 SUCESSO']).warnings.includes('RESULT_LABEL_NOT_PROMOTION_INPUT'),
  true,
  'resultado visual não vira input de promoção',
);

assert.equal(
  auditPromotionLabels([...promotionLabels, '🟢 CORREÇÃO-SEGURA']).warnings.includes('STATUS_LABEL_NOT_PROOF'),
  true,
  'status verde sem execução não vira prova',
);

assert.equal(
  auditPromotionLabels([...promotionLabels, 'label-solta']).warnings.includes('UNKNOWN_LABEL_CONSUMER:label-solta'),
  true,
  'label sem consumidor fica UNKNOWN, não PASS',
);

assert.deepEqual(
  classifyOperationalLabels(['🤖 IA-VALIDAR', '🐞 BUG', 'dependencies']).map((item) => item.class),
  ['CAPABILITY', 'CATEGORY', 'GENERIC_METADATA'],
  'capacidade, categoria e metadado não se substituem',
);

assert.equal(
  classifyAuthorityAction({
    labels: ['👑 PERMITO-SEGREDO'],
    actionClass: 'DEPLOY',
    intentAuthorized: true,
    target: 'site',
    rollbackReady: true,
  }).status,
  'PASS',
  'deploy exige autoridade + classe + alvo + rollback',
);

// #OBSERVACOES# @owner: Lupa / fiscal de labels | @doc_ref: .github/workflows/README.md#ci-causal-label-catalog-and-native-bundle
// @last_updated: 2026-12-19T14:15:18Z | @implementado: contraprova Git isolada do caminho, BASE_SHA e opt-in sem autoridade.
assert.equal(classifyLabels({ labels: ['📚 DOCS', 'run-e2e'], canonical, authorityAliases }).status, 'PASS');
assert.equal(classifyLabels({ labels: ['run-e2e'], canonical, authorityAliases }).reason, 'SEM_LABEL_CANONICA');
assert.equal(classifyLabels({ labels: ['run-e2e'], canonical: new Set(['run-e2e']), authorityAliases }).reason, 'SEM_LABEL_CANONICA');
assert.equal(classifyLabels({ labels: ['📚 DOCS', 'run-e2e', 'qualquer-coisa'], canonical, authorityAliases }).reason, 'LABEL_NAO_CANONICA');
assert.equal(classifyAuthorityAction({ labels: ['run-e2e'], actionClass: 'DEPLOY', intentAuthorized: true, target: 'site', rollbackReady: true }).reason, 'SEM_PERMITO_SEGREDO');

const fixtureRoot = mkdtempSync(join(tmpdir(), 'cd-label-gate-'));
try {
  const git = (...args) => execFileSync('git', ['-C', fixtureRoot, ...args], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
  const commit = (message) => git('-c', 'user.name=Fixture', '-c', 'user.email=fixture@example.invalid', 'commit', '-qm', message);
  git('init', '-q');
  const fixtureCore = join(fixtureRoot, 'CentralDark-Core');
  const coreSeedDir = join(fixtureCore, '.github', 'workflows');
  mkdirSync(coreSeedDir, { recursive: true });
  const seed = "const canonical = [['📚 DOCS','0075CA','Docs']].map(([name,color,description]) => ({name,color,description}));";
  writeFileSync(join(coreSeedDir, 'bots-labels-seed.yml'), seed);
  git('add', 'CentralDark-Core');
  commit('canonical Core seed');
  const base = git('rev-parse', 'HEAD');
  assert.throws(() => git('show', base + ':.github/workflows/bots-labels-seed.yml'));
  const eventPath = join(fixtureRoot, 'event.json');
  const gatePath = fileURLToPath(new URL('./label-gate-run.mjs', import.meta.url));
  function runGate(cwd, labels, baseSha = base) {
    writeFileSync(eventPath, JSON.stringify({ action: 'synchronize', pull_request: { base: { sha: baseSha }, labels: labels.map(name => ({ name })) } }));
    return spawnSync(process.execPath, [gatePath], { cwd, encoding: 'utf8', env: { ...process.env, BASE_SHA: baseSha, GITHUB_EVENT_PATH: eventPath, GITHUB_TOKEN: '', GITHUB_REPOSITORY: '', CENTRALDARK_ACTION_CLASS: '' } });
  }
  for (const cwd of [fixtureRoot, fixtureCore]) {
    const good = runGate(cwd, ['📚 DOCS', 'run-e2e']);
    assert.equal(good.status, 0, good.stderr);
    assert.match(good.stdout, /LABEL_GATE=PASS/);
    const optInOnly = runGate(cwd, ['run-e2e']);
    assert.equal(optInOnly.status, 1);
    assert.match(optInOnly.stderr, /SEM_LABEL_CANONICA/);
    const unknown = runGate(cwd, ['📚 DOCS', 'run-e2e', 'qualquer-coisa']);
    assert.equal(unknown.status, 1);
    assert.match(unknown.stderr, /LABEL_NAO_CANONICA/);
  }
  const rootSeedDir = join(fixtureRoot, '.github', 'workflows');
  mkdirSync(rootSeedDir, { recursive: true });
  writeFileSync(join(rootSeedDir, 'bots-labels-seed.yml'), seed.replace('📚 DOCS', 'FAKE-HEAD'));
  git('add', '.github');
  commit('untrusted candidate root decoy');
  assert.equal(runGate(fixtureRoot, ['📚 DOCS']).status, 0);
  assert.equal(runGate(fixtureRoot, ['FAKE-HEAD']).status, 1);
  git('rm', 'CentralDark-Core/.github/workflows/bots-labels-seed.yml');
  commit('fixture missing Core seed');
  const missing = runGate(fixtureRoot, ['FAKE-HEAD'], git('rev-parse', 'HEAD'));
  assert.notEqual(missing.status, 0, 'missing canonical base must fail closed even with root decoy');
} finally {
  rmSync(fixtureRoot, { recursive: true, force: true });
}

console.log('label-gate: PASS');
