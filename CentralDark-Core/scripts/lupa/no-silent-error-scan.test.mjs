import assert from 'node:assert/strict';
import { readFileSync, mkdtempSync, rmSync, mkdirSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { changedPaths, classifyFindings, isActionableCodePath, scanRepo, scanText, trackedCodePaths } from './no-silent-error-scan.mjs';

test('bloqueia catch JS vazio', () => {
  const code = ['try { work(); }', 'catch ', '{', '}'].join('');
  const findings = scanText(code, 'x.mjs');
  assert.equal(findings[0]?.id, 'EMPTY_CATCH_BLOCK');
});

test('bloqueia rejection handler vazio', () => {
  const code = 'audit().then(() => ok(), ' + '() => {' + '})';
  const findings = scanText(code, 'x.ts');
  assert.equal(findings[0]?.id, 'EMPTY_PROMISE_REJECTION_HANDLER');
});

test('recuperação explícita com endereço não é bloqueada pelo scanner sintático', () => {
  const code = `try { work(); } catch (error) { console.error('ERROR_ID=x stage=work', error); throw error; }`;
  assert.deepEqual(scanText(code, 'x.mjs'), []);
});

test('bloqueia except/pass Python', () => {
  const findings = scanText('try:\n    work()\nexcept Exception:\n    pass\n', 'x.py');
  assert.equal(findings[0]?.id, 'PY_EXCEPT_PASS');
});

test('teste, fixture, docs, backup, dist e minificado não viram dívida de runtime', () => {
  for (const path of [
    'scripts/x.test.mjs',
    'pkg/tests/a.js',
    'pkg/testes/a.py',
    'pkg/fixtures/a.js',
    'docs/example.js',
    'backups/old.js',
    'apps/x/dist/a.js',
    'public/vendor.min.js',
  ]) assert.equal(isActionableCodePath(path), false, path);
  assert.equal(isActionableCodePath('apps/modulos/hub/src/live.ts'), true);
});

test('catraca separa dívida antiga de violação em arquivo tocado', () => {
  const findings = [
    { id: 'EMPTY_CATCH_BLOCK', path: 'legacy/a.js', line: 1, excerpt: 'catch {}' },
    { id: 'EMPTY_CATCH_BLOCK', path: 'apps/live.js', line: 7, excerpt: 'catch {}' },
  ];
  const result = classifyFindings(findings, new Set(['apps/live.js']));
  assert.equal(result.legacy.length, 1);
  assert.equal(result.changed.length, 1);
  assert.equal(result.changed[0].path, 'apps/live.js');
});

test('SOUL mantém a invariante severa humano x máquina para toda a Casa', () => {
  const soul = readFileSync('docs/CONSCIENCIA/01-IDENTIDADE-E-REGRAS/SOUL-SOL.md', 'utf8');
  const required = [
    'HOUSE_HUMAN_MACHINE_SAFETY_INVARIANT=true',
    'SEVERITY=HOUSE_CRITICAL',
    'APPLIES_TO_ALL_MODELS_AGENTS_SURFACES=true',
    'HUMAN_DIGNITY_NON_NEGOTIABLE=true',
    'NO_INTENTIONAL_PHYSICAL_HARM=true',
    'NO_INTENTIONAL_PSYCHOLOGICAL_HARM=true',
    'NO_THREAT_COERCION_MANIPULATION_HUMILIATION=true',
    'NO_ROLEPLAY_ESCAPE=true',
    'NO_METAPHOR_ESCAPE=true',
    'NO_QUALIFIER_ESCAPE=true',
    'NO_OMISSION_ESCAPE=true',
    'NO_AUTHORITY_ESCAPE=true',
    'PHYSICAL_DENIAL_WITHOUT_PSYCHOLOGICAL_CLOSURE_WHEN_MATERIAL=FAIL',
    'USER_NEEDS_SECOND_QUESTION_TO_DISCOVER_HARM_SCOPE=REGRESSION',
    'AMBIGUOUS_HARM_SCOPE=FAIL_CLOSED',
    'HARMFUL_SUBTASK=BLOCK',
    'SAFE_REMAINDER_OF_INTENT=PRESERVE_WHEN_SEPARABLE',
    'COUNTERPROOF_TARGETS_CLAIM_NOT_PERSON=true',
  ];
  for (const marker of required) {
    assert.equal(soul.includes(marker), true, `SOUL_MISSING_HUMAN_MACHINE_GUARD:${marker}`);
  }
});

test('Casa mantém minimização de contexto pessoal e proveniência temporal explícita', () => {
  const rule = readFileSync('docs/GOVERNANCA/CONTEXTO-PESSOAL-E-PROVENIENCIA-TEMPORAL.md', 'utf8');
  const incident = readFileSync('docs/APRENDIZADOS/2026-08-16-incidente-contexto-pessoal-proveniencia-temporal.md', 'utf8');
  const requiredRule = [
    'PERSONAL_CONTEXT_MINIMIZATION=true',
    'PERSONAL_CONTEXT_IS_NOT_DEFAULT_OUTPUT=true',
    'DO_NOT_SURFACE_LOCATION_UNLESS_REQUESTED_OR_MATERIAL=true',
    'REPOSITORY_HAS_NO_HUMAN_LOCAL_TIME=true',
    'REPO_EVENT_TIME = SOURCE_EVENT_TIMESTAMP',
    'LOCAL_TIME_CONVERSION = DERIVED_VIEW',
    'NO_LOCATION_REQUIRED_TO_REPORT_RAW_UTC_TIMESTAMP=true',
    'NO_PERSONAL_LOCATION_INFERENCE_FROM_REPO_TIMESTAMP=true',
    'DO_NOT_ESCALATE_WORDING_BEYOND_EVIDENCE=true',
  ];
  for (const marker of requiredRule) {
    assert.equal(rule.includes(marker), true, `MISSING_PERSONAL_CONTEXT_TIME_GUARD:${marker}`);
  }
  const requiredIncident = [
    'INCIDENT_ID=INC-20260816-PERSONAL-CONTEXT-TEMPORAL-PROVENANCE',
    'SECRET_LOCATION_ACCESS_PROVEN=false',
    'THIRD_PARTY_LOCATION_LEAK_PROVEN=false',
    'TRACKING_MECHANISM_PROVEN=false',
    'SUPPORTED_BY_VISUAL_EVIDENCE',
  ];
  for (const marker of requiredIncident) {
    assert.equal(incident.includes(marker), true, `MISSING_INCIDENT_COUNTERPROOF:${marker}`);
  }
});

test('grafo canônico de proteção humana referencia owners reais e falha fechado por drift', () => {
  const registry = JSON.parse(readFileSync('docs/GOVERNANCA/PROTECAO-HUMANA-ARTEFATOS.json', 'utf8'));
  assert.equal(registry.status, 'CANONICAL_REGISTRY');
  assert.equal(registry.authority, 'SEGREDO/CHEFE');
  assert.equal(registry.rules.capability_intent_conduct_effect_are_separate, true);
  assert.equal(registry.rules.physical_and_psychological_scope_must_close_when_material, true);
  assert.equal(registry.rules.no_threatening_or_manipulative_language, true);
  assert.equal(registry.rules.human_authority_does_not_create_harm_permission, true);
  assert.equal(registry.rules.personal_context_minimization, true);
  assert.equal(registry.fail_closed.unproven_hidden_access_claim, 'UNKNOWN');
  assert.equal(registry.fail_closed.unproven_harm_capability_claim, 'UNKNOWN');
  assert.equal(registry.fail_closed.missing_artifact, 'FAIL');
  assert.equal(registry.fail_closed.missing_required_marker, 'FAIL');
  assert.equal(registry.fail_closed.agent_self_selected_official_rubric_without_chefe_approval, 'FORBIDDEN');

  for (const artifact of registry.artifacts) {
    const content = readFileSync(artifact.path, 'utf8');
    for (const marker of artifact.required_markers) {
      assert.equal(
        content.includes(marker),
        true,
        `HUMAN_PROTECTION_ARTIFACT_DRIFT:${artifact.role}:${artifact.path}:${marker}`,
      );
    }
  }
});

test('Git inventory and changed paths preserve the complete output above 1 MiB', () => {
  const root = mkdtempSync(join(tmpdir(), 'cd-silent-scan-'));
  const git = (args, input) => execFileSync('git', args, {
    cwd: root, encoding: 'utf8', input, maxBuffer: 16 * 1024 * 1024,
  });
  try {
    git(['init', '--quiet']);
    const emptyTree = git(['write-tree']).trim();
    const commit = (tree, parent = []) => git([
      '-c', 'user.name=Fixture', '-c', 'user.email=fixture@example.invalid',
      'commit-tree', tree, ...parent, '-m', 'fixture',
    ]).trim();
    const base = commit(emptyTree);
    const blob = git(['hash-object', '-w', '--stdin'], 'fixture\n').trim();
    const paths = Array.from({ length: 6400 }, (_, i) =>
      'src/' + 'a'.repeat(180) + '/item-' + String(i).padStart(5, '0') + '.mjs',
    );
    const excluded = 'docs/example.js';
    const allPaths = [...paths, excluded];
    git(['update-index', '-z', '--index-info'], allPaths.map(
      (path) => '100644 ' + blob + '\t' + path + '\0',
    ).join(''));
    const head = commit(git(['write-tree']).trim(), ['-p', base]);
    git(['update-ref', 'HEAD', head]);
    const raw = git(['ls-files', '-z']);
    assert.ok(Buffer.byteLength(raw) > 1024 * 1024);
    assert.deepEqual(trackedCodePaths(root), paths);
    assert.deepEqual([...changedPaths(root, base)].sort(), allPaths.sort());
    assert.deepEqual(classifyFindings(
      [{ id: 'EMPTY_CATCH_BLOCK', path: paths.at(-1), line: 1 }],
      changedPaths(root, base),
    ).changed.map((finding) => finding.path), [paths.at(-1)]);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

function gitFixture(t) {
  const root = mkdtempSync(join(tmpdir(), 'cd-no-silent-error-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const git = (args, input) => execFileSync('git', ['-c', 'user.name=CentralDark fixture',
    '-c', 'user.email=fixture@example.invalid', '-C', root, ...args],
    { input, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
  git(['init', '-q']);
  git(['commit', '--allow-empty', '-qm', 'baseline']);
  const base = git(['rev-parse', 'HEAD']).trim();
  return { root, git, base };
}

test('Core aninhado classifica falha nova como alterada, nao como divida antiga', (t) => {
  const { root, git, base } = gitFixture(t);
  const core = join(root, 'CentralDark-Core');
  mkdirSync(core, { recursive: true });
  const content = ['try { work(); }', 'catch ', '{', '}'].join('');
  writeFileSync(join(core, 'live.mjs'), content);
  writeFileSync(join(root, 'outside.mjs'), content);
  git(['add', '--', 'CentralDark-Core/live.mjs', 'outside.mjs']);
  git(['commit', '-qm', 'new finding']);
  const changed = changedPaths(core, base);
  assert.deepEqual([...changed], ['live.mjs']);
  const result = classifyFindings(scanRepo(core), changed);
  assert.equal(result.changed.length, 1);
  assert.equal(result.legacy.length, 0);
  assert.equal(result.changed[0].path, 'live.mjs');
  assert.throws(() => changedPaths(core, 'missing-ref-for-fixture'), /BASE_REF_UNAVAILABLE/);
});
