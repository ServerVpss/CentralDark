import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

// Execute the existing handler with isolated dependencies. Never contact GitHub,
// a real shell or PM2. Keep the handler body unchanged by the test harness.
const source = readFileSync(new URL('../src/tools/deploy/deploy.js', import.meta.url), 'utf8');
const imports = source.match(/^import .*;$/gm);
assert.equal(imports?.length, 5);
const load = new Function('fixtures', source.replace(/^import .*;\r?$/gm, '')
    .replace('export const deployTools =', 'const deployTools =')
    .concat('\nreturn deployTools;')
    .replace('function validCommitSha(value) {', 'function validCommitSha(value) {')
    .replace(/^/, 'const { z, config, gh, runShell, centraldarkCapabilityTools } = fixtures;\n'));
const a = 'abcdef0' + '1'.repeat(33);
const b = 'abcdef0' + '2'.repeat(33);
async function status({ githubSha = a, vpsSha = a, gitExit = 0, githubError = false, distance = '0', distanceExit = 0, missing = false } = {}) {
    const chain = { optional() { return this; }, describe() { return this; } };
    const commands = [];
    const fixtures = {
        z: { object: x => x, string: () => chain }, config: { github: { owner: 'fixture', repo: 'fixture' }, vps: { repoPath: '/fixture' } },
        gh: { async listCommits() { if (githubError) throw new Error('fixture 401'); return missing ? [] : [{ sha: githubSha, commit: { message: 'fixture', author: { date: 'fixture' } } }]; },
              async listWorkflowRuns() { return { workflow_runs: [] }; } },
        centraldarkCapabilityTools: [],
        async runShell(command) {
            commands.push(command);
            if (command.startsWith('git rev-parse')) return { exitCode: gitExit, stdout: vpsSha + '\nfixture\n' };
            if (command.startsWith('git log')) return { exitCode: gitExit, stdout: gitExit ? '0\n' : vpsSha.slice(0, 7) + '|fixture\n---\n0\n' };
            if (command.startsWith('git rev-list')) return { exitCode: distanceExit, stdout: distance + '\n' };
            return { exitCode: 0, stdout: '[]' };
        }
    };
    const tool = load(fixtures).find(t => t.name === 'deploy_status');
    const r = await tool.handler({ branch: 'main' }, {});
    return { value: JSON.parse(r.content[0].text), commands };
}
test('missing GitHub and git sentinel never produce synced=true', async () => {
    const { value } = await status({ githubError: true, gitExit: 127, vpsSha: '0' });
    assert.equal(value.sincronizado, false); assert.equal(value.sync_state, 'UNKNOWN');
    assert.equal(value.status, 'ERRO');
});
test('same seven-character prefix is not identity', async () => {
    const { value } = await status({ vpsSha: b });
    assert.equal(value.sincronizado, false); assert.equal(value.sync_state, 'DIVERGENT');
    assert.equal(value.status, 'ALERTA');
});
test('exact SHA confirms only source identity', async () => {
    const { value } = await status();
    assert.equal(value.sincronizado, true); assert.equal(value.sync_state, 'MATCH');
    assert.equal(value.github.ultimoCommit.fullSha, a);
    assert.equal(value.vps.commitAtual.fullSha, a);
});
test('failed local git cannot be replaced by text that looks valid', async () => {
    const { value } = await status({ gitExit: 127 });
    assert.equal(value.sincronizado, false); assert.equal(value.sync_state, 'UNKNOWN');
});
test('empty GitHub result and zero sentinel both unknown', async () => {
    for (const options of [{ missing: true }, { githubSha: '0'.repeat(40) }, { vpsSha: '0' }, { vpsSha: '0'.repeat(40) }]) {
        const { value } = await status(options);
        assert.equal(value.sincronizado, false); assert.equal(value.sync_state, 'UNKNOWN');
    }
});
test('unavailable ancestry is unknown, not proof of equality', async () => {
    const { value, commands } = await status({ vpsSha: b, distanceExit: 128 });
    assert.equal(value.sincronizado, false); assert.equal(value.sync_state, 'DIVERGENT');
    assert.equal(value.vps.commitAtual.behind, null);
    assert.ok(commands.includes('git rev-list --count HEAD..' + a));
});
