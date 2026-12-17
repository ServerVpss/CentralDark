const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { resolveSshRoutes } = require('../out/ssh-routes.js');
test('active SSH window reuses its exact validated alias', () => {
  assert.deepEqual(resolveSshRoutes('ssh-remote', ['ssh-remote+contabo', 'ssh-remote+contabo']), [{ name: 'ACTIVE_SSH', alias: 'contabo', options: [] }]);
  assert.equal(resolveSshRoutes('ssh-remote', ['ssh-remote+other-configured-host'])[0].alias, 'other-configured-host');
});
test('local window uses canonical Contabo alias, never retired fallback', () => {
  assert.deepEqual(resolveSshRoutes(undefined, []), [{ name: 'CONTABO', alias: 'contabo', options: [] }]);
});
test('ambiguous or unsafe remote authority fails closed', () => {
  for (const authorities of [[], ['ssh-remote+-oProxyCommand=bad'], ['ssh-remote+contabo', 'ssh-remote+other'], ['ssh-remote+foo%20bar']]) {
    assert.deepEqual(resolveSshRoutes('ssh-remote', authorities), []);
  }
  assert.deepEqual(resolveSshRoutes('wsl', []), []);
});
test('connection and updater consume the same routes and preserve SSH strictness', () => {
  const source = fs.readFileSync(path.join(__dirname, '..', 'src', 'extension.ts'), 'utf8');
  assert.match(source, /for \(const route of sshRoutes\(\)\)/);
  assert.match(source, /checkVsCodeUpdates\(context, sshExecutable, sshRoutes\(\), true\)/);
  assert.match(source, /registerVsCodeAutoUpdate\(context, sshExecutable, sshRoutes\(\)\)/);
  assert.match(source, /remote-ssh\.connectToHost', succeeded\.alias/);
  assert.match(source, /StrictHostKeyChecking=yes/);
  assert.doesNotMatch(source, /alias: 'Segredo-VPS'|alias: 'segredo-vpss'/);
});
