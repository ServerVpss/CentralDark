import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {posix, win32} from 'node:path';
import test from 'node:test';
import vm from 'node:vm';

const source = readFileSync(new URL('./validar-porta-de-entrada.mjs', import.meta.url), 'utf8');
const parserStart = source.indexOf('function caminhosCitados(texto) {');
const parserEnd = source.indexOf('\nfunction canonicos()', parserStart);
const gateStart = source.indexOf('for (const entrypoint of ENTRADAS) {');
const gateEnd = source.indexOf('\nconst canonicalDocuments = canonicos();', gateStart);
assert.ok(parserStart >= 0 && parserEnd > parserStart && gateStart >= 0 && gateEnd > gateStart);
const parser = source.slice(parserStart, parserEnd);
const entrypointGate = source.slice(gateStart, gateEnd);

function checkReferences(text, existing = [], repoFiles = [], monorepo = false) {
  const files = new Map([['AGENTS.md', text], ...existing.map(path => [path, 'existing owner\n'])]);
  const context = {posix, ENTRADAS: ['AGENTS.md'], errors: [],
    existe: path => files.has(path), ler: path => files.get(path) || '',
    ROOT: monorepo ? '/repo/CentralDark-Core' : '/repo',
    resolve: posix.resolve, join: posix.join,
    git: args => { assert.deepEqual(Array.from(args), ['rev-parse', '--show-toplevel']); return '/repo\n'; },
    existsSync: path => repoFiles.includes(path)};
  vm.runInNewContext(parser + '\n' + entrypointGate, context);
  return Array.from(context.errors);
}

test('skill fragment selects the existing file without becoming a filename', () => {
  const path = '.agents/skills/centraldark-operational-method/SKILL.md';
  const text = `[método](${path}#protocolo-operacional-aprovado-pelo-chefe--execução-direta-e-contraprova-02112026)`;
  assert.deepEqual(checkReferences(text, [path]), []);
});

test('governance fragment keeps the canonical file check', () => {
  const path = 'docs/GOVERNANCA/REGRA-SECRETS-E-VARIAVEIS.md';
  const text = `[receita](${path}#mvp-e-teste-autorizado--autonomia-sem-bloqueio-artificial-16112026)`;
  assert.deepEqual(checkReferences(text, [path]), []);
});

test('a fragment never makes a missing owner pass', () => {
  assert.deepEqual(checkReferences('[missing](docs/missing-owner.md#section)'),
    ['CAMINHO_MORTO:AGENTS.md:docs/missing-owner.md']);
});

test('a missing reference without a fragment remains blocked', () => {
  assert.deepEqual(checkReferences('[missing](docs/missing-owner.md)'),
    ['CAMINHO_MORTO:AGENTS.md:docs/missing-owner.md']);
});

test('external URLs and local-section links do not become checkout paths', () => {
  assert.deepEqual(checkReferences('[source](https://example.invalid/owner.md#section) [here](#section)'), []);
});

test('an anchored root entrypoint resolves within the same checkout', () => {
  assert.deepEqual(checkReferences('[agents](AGENTS.md#section)'), []);
});


test('monorepo entrypoint references resolve at the verified root', () => {
  const text = '`CentralDark-Core/AGENTS.md` and `apps/desktop/DESIGN.md`';
  assert.deepEqual(checkReferences(text, [], ['/repo/CentralDark-Core/AGENTS.md', '/repo/apps/desktop/DESIGN.md'], true), []);
});

test('missing monorepo documents remain blocked', () => {
  const text = '`CentralDark-Core/AGENTS.md` and `apps/desktop/DESIGN.md`';
  assert.deepEqual(checkReferences(text, [], ['/repo/CentralDark-Core/AGENTS.md'], true),
    ['CAMINHO_MORTO:AGENTS.md:apps/desktop/DESIGN.md']);
  assert.deepEqual(checkReferences(text, [], [], true),
    ['CAMINHO_MORTO:AGENTS.md:CentralDark-Core/AGENTS.md', 'CAMINHO_MORTO:AGENTS.md:apps/desktop/DESIGN.md']);
});

test('unverified layout and unrelated paths cannot use a parent fallback', () => {
  assert.deepEqual(checkReferences('`apps/desktop/DESIGN.md`', [], ['/repo/apps/desktop/DESIGN.md']),
    ['CAMINHO_MORTO:AGENTS.md:apps/desktop/DESIGN.md']);
  assert.deepEqual(checkReferences('`apps/missing.md`', [], ['/repo/apps/missing.md'], true),
    ['CAMINHO_MORTO:AGENTS.md:apps/missing.md']);
});

test('TelePanel canonical dispatcher literal is the same resolved path on Linux and Windows', () => {
  const webhook = readFileSync(new URL('../webhook/telepainel-deploy.mjs', import.meta.url), 'utf8');
  const line = webhook.split('\n').find(l => l.startsWith('const DISPATCHER = '));
  assert.ok(line.includes('scripts/vps/deploy-guards-dispatcher.sh'));
  for (const [path, root] of [[posix, '/repo/CentralDark-Core'], [win32, 'C:/repo/CentralDark-Core']]) {
    const expected = path.join(root, 'scripts', 'vps', 'deploy-guards-dispatcher.sh');
    assert.equal(vm.runInNewContext(line + '\nDISPATCHER;', {path, CENTRALDARK_ROOT: root}), expected);
  }
});

test('TelePanel deploy does not update or build after a rejected canonical gate', async () => {
  const webhook = readFileSync(new URL('../webhook/telepainel-deploy.mjs', import.meta.url), 'utf8');
  const start = webhook.indexOf('async function deploy(targetSha) {');
  const end = webhook.indexOf('\nfunction validarAssinatura(', start);
  assert.ok(start >= 0 && end > start);
  const calls = [];
  const sandbox = {rodando: false, log: () => {},
    gateCanonico: async () => { calls.push('gate'); throw new Error('rejected'); },
    safeUpdateFromOrigin: async () => { calls.push('update'); return {ok: true}; },
    rodar: async () => calls.push('build'), REPO_PATH: '/fixture'};
  await vm.runInNewContext(webhook.slice(start, end) + '\ndeploy("fixture");', sandbox);
  assert.deepEqual(calls, ['gate']);
  assert.equal(sandbox.rodando, false);
});
