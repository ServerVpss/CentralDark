import assert from 'node:assert/strict';
import test from 'node:test';

import {buildComposeMonitorRpcResponse} from './compose-monitor-rpc.mjs';

test('handler candidate preserves legacy rows and adds real Compose health', async () => {
  const listed = [
    {Id: 'prod', Names: ['/prod'], State: 'running', Labels: {'com.docker.compose.project': 'centraldark_prod', 'com.docker.compose.service': 'mcp'}},
    {Id: 'dev', Names: ['/dev'], State: 'running', Labels: {'com.docker.compose.project': 'centraldark_dev', 'com.docker.compose.service': 'mcp'}},
    {Id: 'stopped', Names: ['/stopped'], State: 'exited', Labels: {'com.docker.compose.project': 'centraldark_stopped', 'com.docker.compose.service': 'mcp'}},
  ];
  const inspected = [
    {...listed[0], State: {Status: 'running', Health: {Status: 'healthy'}}},
    {...listed[1], State: {Status: 'running'}},
    {...listed[2], State: {Status: 'exited'}},
  ];
  const dockerClient = {
    async listContainers(options) {
      assert.deepEqual(options, {all: true});
      return listed;
    },
    getContainer(id) {
      return {inspect: async () => inspected.find((record) => record.Id === id)};
    },
  };
  const response = await buildComposeMonitorRpcResponse({
    dockerClient,
    composeServices: [
      {projectName: 'centraldark_prod', serviceName: 'mcp', expectedCount: 1},
      {projectName: 'centraldark_dev', serviceName: 'mcp', expectedCount: 1},
      {projectName: 'centraldark_stopped', serviceName: 'mcp', expectedCount: 1},
    ],
    statsReader: async (id) => ({id}),
    swarmStats: {legacy: {actual: 1, desired: 1}},
  });

  assert.deepEqual(response.rows.map(({containerName, id, projectName, serviceName}) => ({containerName, id, projectName, serviceName})), [
    {containerName: 'prod', id: 'prod', projectName: 'centraldark', serviceName: 'prod'},
    {containerName: 'dev', id: 'dev', projectName: 'centraldark', serviceName: 'dev'},
  ]);
  assert.equal(response.compose['centraldark_prod/mcp'].state, 'healthy');
  assert.equal(response.compose['centraldark_prod/mcp'].availability, 'available');
  assert.equal(response.compose['centraldark_dev/mcp'].state, 'unknown');
  assert.equal(response.compose['centraldark_dev/mcp'].runtime, 'running');
  assert.equal(response.compose['centraldark_dev/mcp'].availability, 'available');
  assert.equal(response.compose['centraldark_stopped/mcp'].state, 'stopped');
  assert.equal(response.compose['centraldark_stopped/mcp'].availability, 'unavailable');
  assert.deepEqual(response.swarm, {legacy: {actual: 1, desired: 1}});
});

console.log('compose-monitor-rpc: legacy rows plus Docker inspect health envelope PASS');

for (const scenario of ['duplicate', 'mismatched inspect ID', 'missing inspect ID', 'removed during inspect']) {
  test(`incomplete Docker enumeration stays unknown: ${scenario}`, async () => {
    const listed = {Id: 'one', Names: ['/one'], Labels: {
      'com.docker.compose.project': 'example',
      'com.docker.compose.service': 'web',
    }};
    const dockerClient = {
      async listContainers() { return scenario === 'duplicate' ? [listed, listed] : [listed]; },
      getContainer() {
        return {async inspect() {
          if (scenario === 'removed during inspect') throw Object.assign(new Error('not found'), {statusCode: 404});
          return {...listed, Id: scenario === 'mismatched inspect ID' ? 'other'
            : scenario === 'missing inspect ID' ? undefined : 'one',
          State: {Status: 'running', Health: {Status: 'healthy'}}};
        }};
      },
    };
    const swarmStats = {legacy: {actual: 1, desired: 1}};
    const response = await buildComposeMonitorRpcResponse({
      dockerClient,
      composeServices: [{projectName: 'example', serviceName: 'web', expectedCount: 1}],
      statsReader: async () => ({}),
      swarmStats,
    });
    assert.equal(response.snapshotComplete, false);
    assert.equal(response.compose['example/web'].state, 'unknown');
    assert.equal(response.compose['example/web'].health, 'unknown');
    assert.equal(response.compose['example/web'].availability, 'unknown');
    assert.deepEqual(response.swarm, swarmStats);
  });
}
