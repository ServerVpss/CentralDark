import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {copyFile, mkdtemp, readFile, rm, writeFile} from 'node:fs/promises';
import {createServer, request as httpRequest} from 'node:http';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import test from 'node:test';
import {brotliCompressSync, brotliDecompressSync, gunzipSync, gzipSync} from 'node:zlib';

import {transformPanelEdgeUpstreamResponse, preparePanelEdgeUpstreamRequest} from './panel-edge/proxy-css-integration.mjs';
import {buildComposeHealthRpcResponse} from './monitoring/compose-health-rpc.mjs';
import {getDkeSidebarIndicator} from './monitoring/dke-sidebar-adapter.mjs';

const cssSource = Buffer.from([
  '@font-face{src:url(/assets/inter-latin-wght-normal-Dx4kXJAl.woff2)}',
  '@font-face{src:url(/assets/inter-latin-ext-wght-normal-DO1Apj_S.woff2)}',
  '@font-face{src:url(./files/inter-latin-wght-normal.woff2)}',
  '@font-face{src:url(./files/inter-latin-ext-wght-normal.woff2)}',
].join(''));

function digest(bytes) {
  return createHash('sha256').update(bytes).digest('hex');
}

function exchange(port, pathname, headers = {}) {
  return new Promise((resolve, reject) => {
    const req = httpRequest({host: '127.0.0.1', port, path: pathname, headers, agent: false}, (res) => {
      const chunks = [];
      res.on('data', (chunk) => chunks.push(chunk));
      res.on('end', () => resolve({statusCode: res.statusCode, headers: res.headers, body: Buffer.concat(chunks)}));
    });
    req.on('error', reject);
    req.setTimeout(3000, () => req.destroy(new Error(`HTTP bench timed out for ${pathname}`)));
    req.end();
  });
}

test('Panel Edge HTTP flow repairs stale CSS validators across plain, gzip and Brotli', async (t) => {
  const forwarded = [];
  const server = createServer((incoming, outgoing) => {
    const prepared = preparePanelEdgeUpstreamRequest({
      method: incoming.method,
      url: incoming.url,
      headers: incoming.headers,
    });
    const pathname = new URL(incoming.url, 'http://bench.invalid').pathname;
    if (pathname === '/assets/index-gO1gc34r.css') {
      forwarded.push(prepared.headers);
      if (prepared.headers['if-none-match'] === '"legacy-bad-css"') {
        outgoing.writeHead(304, {etag: '"legacy-bad-css"'}).end();
        return;
      }
      const acceptEncoding = prepared.headers['accept-encoding'] ?? '';
      const encoding = acceptEncoding.includes('br') ? 'br'
        : acceptEncoding.includes('gzip') ? 'gzip' : '';
      const body = encoding === 'br' ? brotliCompressSync(cssSource)
        : encoding === 'gzip' ? gzipSync(cssSource) : cssSource;
      const upstreamHeaders = {
        'content-type': 'text/css; charset=utf-8',
        'content-length': String(body.length),
        etag: '"legacy-bad-css"',
        'last-modified': 'Wed, 09 Dec 2026 12:00:00 GMT',
        'cache-control': 'public, max-age=31536000, immutable',
        vary: 'Accept-Encoding',
      };
      if (encoding) upstreamHeaders['content-encoding'] = encoding;
      const edge = transformPanelEdgeUpstreamResponse({
        statusCode: 200,
        headers: upstreamHeaders,
        body,
      });
      outgoing.writeHead(edge.statusCode, edge.headers).end(edge.body);
      return;
    }
    if (prepared.headers['if-none-match'] === '"cached-other-resource"') {
      outgoing.writeHead(304, {etag: '"cached-other-resource"'}).end();
      return;
    }
    outgoing.writeHead(200, {'content-type': 'text/plain'}).end('unchanged');
  });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  t.after(() => new Promise((resolve, reject) => {
    server.close((error) => error ? reject(error) : resolve());
    server.closeAllConnections();
  }));
  const {port} = server.address();

  for (const [encoding, decode] of [
    ['', (body) => body],
    ['gzip', gunzipSync],
    ['br', brotliDecompressSync],
  ]) {
    const response = await exchange(port, '/assets/index-gO1gc34r.css', {
      'accept-encoding': encoding || 'identity',
      'if-none-match': '"legacy-bad-css"',
      'if-modified-since': 'Wed, 09 Dec 2026 12:00:00 GMT',
      range: 'bytes=0-25',
    });
    assert.equal(response.statusCode, 200, `stale ${encoding || 'identity'} CSS cache must receive a full response`);
    assert.equal(forwarded.at(-1)['if-none-match'], undefined);
    assert.equal(forwarded.at(-1)['if-modified-since'], undefined);
    assert.equal(forwarded.at(-1).range, undefined);
    const decoded = decode(response.body).toString('utf8');
    assert.match(decoded, /\/assets\/inter-latin-wght-normal-Dx4kXJAl\.woff2/);
    assert.match(decoded, /\/assets\/inter-latin-ext-wght-normal-DO1Apj_S\.woff2/);
    assert.doesNotMatch(decoded, /\.\/files\/inter-/);
    assert.equal(response.headers.etag, undefined);
    assert.equal(response.headers['last-modified'], undefined);
    assert.equal(response.headers['cache-control'], 'no-cache');
    assert.equal(response.headers.vary, 'Accept-Encoding');
    assert.equal(Number(response.headers['content-length']), response.body.length);
    if (encoding) assert.equal(response.headers['content-encoding'], encoding);
  }

  const ordinary304 = await exchange(port, '/assets/app.js', {'if-none-match': '"cached-other-resource"'});
  assert.equal(ordinary304.statusCode, 304, 'unrelated resource validators keep the upstream 304 contract');
  const unrelatedRequest = preparePanelEdgeUpstreamRequest({
    method: 'GET', url: '/assets/app.js', headers: {'if-none-match': '"cached-other-resource"'},
  });
  assert.equal(unrelatedRequest.headers['if-none-match'], '"cached-other-resource"');
  console.log('integration-bench CSS: stale validators, gzip, Brotli, 304 and headers PASS');
});

test('complete Docker snapshot flows through RPC to four Dke states while Swarm remains unchanged', () => {
  const swarmStats = Object.freeze({legacy: Object.freeze({actual: 2, desired: 3})});
  const snapshot = [
    {projectName: 'bench', serviceName: 'healthy', expectedCount: 1, containers: [{state: 'running', health: 'healthy'}]},
    {projectName: 'bench', serviceName: 'stopped', expectedCount: 1, containers: [{state: 'exited', health: 'none'}]},
    {projectName: 'bench', serviceName: 'degraded', expectedCount: 1, containers: [{state: 'running', health: 'unhealthy'}]},
    {projectName: 'bench', serviceName: 'unknown', expectedCount: 1, containers: [{state: 'running', health: 'none'}]},
    {projectName: 'bench', serviceName: 'missing-container-evidence', expectedCount: 1, containers: []},
  ];
  assert.throws(() => buildComposeHealthRpcResponse({swarmStats, composeSnapshot: snapshot}), /complete all-state/);
  assert.throws(() => buildComposeHealthRpcResponse({
    swarmStats,
    composeSnapshot: [{...snapshot[0], runningOnly: true}],
    snapshotComplete: true,
  }), /running-only/);

  const rpc = buildComposeHealthRpcResponse({swarmStats, composeSnapshot: snapshot, snapshotComplete: true});
  assert.deepEqual(rpc.swarm, {legacy: {actual: 2, desired: 3}});
  const expected = [
    ['healthy', 'healthy', 'green', 'running', 'healthy', 'available'],
    ['stopped', 'stopped', 'red', 'stopped', 'unknown', 'unavailable'],
    ['degraded', 'degraded', 'yellow', 'running', 'unhealthy', 'available'],
    ['unknown', 'unknown', 'gray', 'running', 'unknown', 'available'],
    ['missing-container-evidence', 'unknown', 'gray', 'unknown', 'unknown', 'unavailable'],
  ];
  for (const [service, state, color, runtime, health, availability] of expected) {
    const composeState = rpc.compose[`bench/${service}`];
    const indicator = getDkeSidebarIndicator({type: 'compose', composeState});
    assert.equal(composeState.state, state);
    assert.equal(composeState.runtime, runtime);
    assert.equal(composeState.health, health);
    assert.equal(composeState.availability, availability);
    assert.equal(composeState.availabilityRatio, service === 'missing-container-evidence' ? 0 : service === 'unknown' ? 1 : service === 'stopped' ? 0 : 1);
    assert.equal(indicator.color, color);
    assert.equal(indicator.label.toLowerCase(), state);
    assert.match(indicator.tooltip, new RegExp(`runtime=${runtime}.*health=${health}.*availability=${availability}`));
  }
  assert.equal(getDkeSidebarIndicator({type: 'swarm', legacyStats: rpc.swarm.legacy}).color, 'yellow');
  assert.deepEqual(rpc.swarm, {legacy: {actual: 2, desired: 3}}, 'Compose aggregation must not alter Swarm task data');
  console.log('integration-bench monitoring: full snapshot, four visual states and Swarm preservation PASS');
});

test('isolated candidate transaction verifies backup hash, staged hash and exact rollback', async (t) => {
  const sandbox = await mkdtemp(join(tmpdir(), 'centraldark-easypanel-transaction-'));
  t.after(() => rm(sandbox, {recursive: true, force: true}));
  const target = join(sandbox, 'transaction-target.fixture');
  const backup = join(sandbox, 'transaction-target.backup');
  const staged = join(sandbox, 'transaction-target.staged');
  const original = Buffer.from('sandbox transaction baseline\n');
  const candidate = await readFile(new URL('./panel-edge/proxy-css-integration.mjs', import.meta.url));
  const order = [];

  await writeFile(target, original);
  const beforeHash = digest(await readFile(target));
  order.push('hash-before');
  await copyFile(target, backup);
  assert.equal(digest(await readFile(backup)), beforeHash);
  order.push('backup-verified');
  await writeFile(staged, candidate);
  const candidateHash = digest(await readFile(staged));
  order.push('candidate-hash');
  await copyFile(staged, target);
  assert.equal(digest(await readFile(target)), candidateHash);
  order.push('candidate-applied-in-sandbox');
  await copyFile(backup, target);
  assert.equal(digest(await readFile(target)), beforeHash);
  order.push('rollback-readback');

  assert.deepEqual(order, ['hash-before', 'backup-verified', 'candidate-hash', 'candidate-applied-in-sandbox', 'rollback-readback']);
  console.log(`integration-bench transaction: backup=${beforeHash} candidate=${candidateHash} rollback=${beforeHash} PASS (sandbox fixture only)`);
});
