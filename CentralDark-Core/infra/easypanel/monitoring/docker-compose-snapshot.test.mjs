import assert from 'node:assert/strict';
import test from 'node:test';

import {buildComposeDockerSnapshot} from './docker-compose-snapshot.mjs';

test('Docker inspect becomes a complete Compose snapshot without inferring health', () => {
  const result = buildComposeDockerSnapshot({
    projectName: 'centraldark_centraldark-mcp-commander',
    declaredServices: ['mcp', 'worker'],
    expectedByService: {
      'centraldark_centraldark-mcp-commander/mcp': 1,
      'centraldark_centraldark-mcp-commander/worker': 1,
    },
    enumerationComplete: true,
    inspectRecords: [
      {
        Id: 'healthy-id',
        Name: '/mcp-1',
        Config: {Labels: {
          'com.docker.compose.project': 'centraldark_centraldark-mcp-commander',
          'com.docker.compose.service': 'mcp',
        }},
        State: {Status: 'running', Health: {Status: 'healthy'}},
      },
      {
        Id: 'stopped-id',
        Name: '/worker-1',
        Config: {Labels: {
          'com.docker.compose.project': 'centraldark_centraldark-mcp-commander',
          'com.docker.compose.service': 'worker',
        }},
        State: {Status: 'exited'},
      },
    ],
  });
  assert.equal(result.snapshotComplete, true);
  assert.deepEqual(result.composeSnapshot.map(({serviceName, expectedCount, containers}) => ({serviceName, expectedCount, containers})), [
    {serviceName: 'mcp', expectedCount: 1, containers: [{id: 'healthy-id', name: 'mcp-1', state: 'running', health: 'healthy'}]},
    {serviceName: 'worker', expectedCount: 1, containers: [{id: 'stopped-id', name: 'worker-1', state: 'exited', health: 'none'}]},
  ]);
});

test('unknown expected count or incomplete enumeration cannot become a complete snapshot', () => {
  const result = buildComposeDockerSnapshot({
    projectName: 'project',
    declaredServices: ['api'],
    expectedByService: {},
    enumerationComplete: true,
    inspectRecords: [],
  });
  assert.equal(result.snapshotComplete, false);
  assert.equal(result.composeSnapshot[0].expectedCount, null);
  assert.deepEqual(result.composeSnapshot[0].containers, []);
});
