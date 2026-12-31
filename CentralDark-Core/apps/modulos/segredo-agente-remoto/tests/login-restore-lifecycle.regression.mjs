// !RASTRO @owner: segredo-agente-remoto
// Exercise the actual restore-effect callback with a controlled lifecycle.
// This is a scheduling regression fixture, not a browser/DPAPI integration test.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { setImmediate as flush } from 'node:timers/promises';

const source = readFileSync(new URL('../src/components/RemoteAgentLogin.tsx', import.meta.url), 'utf8');
const marker = source.indexOf('const isAuthenticatedForRestore = useEffectEvent(() => signedIn);');
const begin = source.indexOf('useEffect(() => {', marker);
const end = source.indexOf('const createAccount', begin);
assert.ok(marker >= 0 && begin > marker && end > begin, 'restore effect not found');
const effect = source.slice(begin, end);
const run = new Function(
  'useEffect', 'isTauri', 'isAuthenticatedForRestore', 'setRestoringSession',
  'restoreProtectedSession', 'setVaultReady', 'setRemember', 'setSignedIn',
  'setStatus', 'setMessage', 'recordDiagnostic', effect,
);
function fixture({ authenticated = false, native = true, restore = async () => true } = {}) {
  let calls = 0;
  const changes = [];
  const state = { authenticated };
  const mount = () => {
    let cleanup;
    run(
      (callback, dependencies) => {
        assert.deepEqual(dependencies, [], 'restore must not reactivate on login/logout');
        cleanup = callback();
      },
      () => native, () => state.authenticated,
      value => changes.push(['restoring', value]),
      async () => { calls++; return restore(); },
      value => changes.push(['vaultReady', value]),
      value => changes.push(['remember', value]),
      value => { state.authenticated = value; changes.push(['signedIn', value]); },
      value => changes.push(['status', value]),
      value => changes.push(['message', value]),
      async () => {},
    );
    return cleanup ?? (() => {});
  };
  return { mount, state, changes, get calls() { return calls; } };
}
const strict = fixture();
strict.mount()(); // discarded first mount; cleanup before async restore starts
strict.mount();
await flush();
assert.equal(strict.calls, 1);
assert.equal(strict.state.authenticated, true);
assert.deepEqual(strict.changes.filter(e => e[0] === 'restoring'), [['restoring', true], ['restoring', false]]);
const refreshed = fixture({ authenticated: true });
refreshed.mount();
await flush();
assert.equal(refreshed.calls, 0, 'authenticated Fast Refresh must not rotate again');
assert.deepEqual(refreshed.changes, [['restoring', false]]);
let finish;
const expired = fixture({ restore: () => new Promise(resolve => { finish = resolve; }) });
const cleanup = expired.mount();
await flush();
assert.equal(expired.calls, 1);
cleanup();
finish(true);
await flush();
assert.deepEqual(expired.changes, [['restoring', true]], 'unmounted effect must not change renderer state');
const web = fixture({ native: false });
web.mount();
await flush();
assert.equal(web.calls, 0);
console.log('PASS: single active restore, authenticated refresh skipped, cleanup suppresses stale UI, browser no native restore');

