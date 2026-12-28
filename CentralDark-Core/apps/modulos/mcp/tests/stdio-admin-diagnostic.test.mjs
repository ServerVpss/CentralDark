import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join, parse } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

// Staging filenames take precedence; after publication, discover normal repository paths.
function files(kind) {
  const here = dirname(fileURLToPath(import.meta.url));
  const staged = [join(here, `canonical-server.${kind}.candidate.js`), join(here, `canonical-admin.${kind}.candidate.js`)];
  if (staged.every(existsSync)) return staged;
  for (const origin of [here, process.cwd()]) {
    for (let dir = origin;; dir = dirname(dir)) {
      for (const root of [dir, join(dir, 'CentralDark-Core/apps/modulos/mcp')]) {
        const paths = [join(root, kind, 'mcp-server.js'), join(root, kind, 'tools/core/mcp-admin.js')];
        if (paths.every(existsSync)) return paths;
      }
      if (dir === parse(dir).root) break;
    }
  }
  throw new Error(`Cannot locate ${kind} server and admin files`);
}

for (const kind of ['src', 'dist']) {
  test(`${kind}: status and transport diagnostics`, async () => {
    const [server, admin] = files(kind).map(path => readFileSync(path, 'utf8'));
    const section = admin.slice(admin.indexOf('name: "mcp_admin_status"'), admin.indexOf('name: "mcp_admin_call"'));
    const match = section.match(/handler: (async \(_input, ctx\) => \{[\s\S]*?\n        \}),/);
    assert.ok(match, 'status handler exists');
    const handler = vm.runInNewContext(`(${match[1]})`, {
      ok: value => value, runtimeTools: [], CATALOG_VERSION: 'test',
      AUTHORIZED_ROUTE_CATALOG: [], startupAuditState: { ready: true },
    });
    const base = { admin: true, oauthScope: 'mcp admin', callerUser: 'local-owner', correlationId: 'cid' };
    const run = ctx => handler({}, ctx);
    const local = await run({ ...base, runtimeTransport: 'stdio' });
    assert.equal(local.accountSession, 'no_centraldark_account');
    assert.equal(local.adminContext, true);
    assert.equal(local.adminProvenance, null);
    assert.equal(local.adminSessionAuthenticated, false);
    assert.equal(local.adminAccessMode, 'trusted_stdio_launch');
    assert.equal(local.adminAccessReady, true);
    assert.equal(local.statusAuthorizesOperation, false);
    for (const proof of ['verified_oauth_admin', 'verified_hub_admin']) {
      const result = await run({ ...base, runtimeTransport: 'stdio', account: { user_id: 'u', role: 'admin' }, authProvenance: proof });
      assert.equal(result.accountSession, 'centraldark_account_linked');
      assert.equal(result.adminAccessMode, proof);
      assert.equal(result.adminSessionAuthenticated, true);
      assert.equal(result.adminAccessReady, true);
      assert.equal(result.statusAuthorizesOperation, false);
    }
    for (const overrides of [
      { callerUser: null }, { correlationId: null }, { oauthScope: 'mcp' }, { admin: false },
      { account: { user_id: 'u', role: 'user' } }, { account: { role: 'admin' } },
      { account: { user_id: 'u', role: 'admin' } },
    ]) {
      const result = await run({ ...base, runtimeTransport: 'stdio', ...overrides });
      assert.equal(result.adminAccessMode, 'unverified');
      assert.equal(result.adminAccessReady, false);
      assert.equal(result.adminSessionAuthenticated, false);
      assert.equal(result.statusAuthorizesOperation, false);
    }
    assert.equal((await run(base)).adminAccessMode, 'unverified');
    assert.equal((await run({ ...base, authProvenance: 'untrusted' })).adminAccessReady, false);

    const serveMatch = server.match(/export async function serveStdio\(options = \{\}\) \{[\s\S]*?\n\}/);
    assert.ok(serveMatch, 'stdio entry exists');
    let captured;
    const fakeProcess = { argv: ['node', 'server', '--stdio', '--admin'], env: {} };
    const serve = vm.runInNewContext(`(${serveMatch[0].replace('export async function', 'async function')})`, {
      process: fakeProcess, ALL_TOOLS: [], randomUUID: () => 'cid',
      buildServer: options => { captured = options; return { connect: async () => {} }; },
      StdioServerTransport: class {},
    });
    await serve({ runtimeTransport: 'unknown' });
    assert.equal(captured.runtimeTransport, 'stdio');
    fakeProcess.argv.pop();
    await serve({ runtimeTransport: 'stdio', admin: true });
    assert.equal(captured.runtimeTransport, 'unknown');
    const contextMatch = server.match(/const toolContext = Object\.freeze\((\{[\s\S]*?\n            \})\);/);
    assert.ok(contextMatch, 'tool context exists');
    const makeContext = vm.runInNewContext(`(options, adminAllowed) => (${contextMatch[1]})`);
    assert.equal(makeContext({ runtimeTransport: 'stdio' }, true).runtimeTransport, 'stdio');
    assert.equal(makeContext({}, false).runtimeTransport, 'unknown');
    assert.doesNotMatch(contextMatch[1], /req\.params|parsed\.data/);
    const httpMatch = server.match(/const server = buildServer\((\{ \.\.\.options, token: ghToken, runtimeTransport: "unknown" \})\);/);
    assert.ok(httpMatch, 'HTTP explicitly overrides marker after options');
    const httpOptions = vm.runInNewContext(`(options, ghToken) => (${httpMatch[1]})`)({ runtimeTransport: 'stdio' }, '');
    assert.equal(makeContext(httpOptions, true).runtimeTransport, 'unknown');
  });
}
