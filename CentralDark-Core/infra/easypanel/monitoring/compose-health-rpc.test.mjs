import assert from 'node:assert/strict';
import {buildComposeHealthRpcResponse} from './compose-health-rpc.mjs';

const base = {projectName: 'centraldark', serviceName: 'mcp', expectedCount: 1};
const cases = [
  [{...base, containers: [{state: 'running', health: 'healthy'}]}, 'healthy', 'green'],
  [{...base, containers: [{state: 'exited', health: 'unknown'}]}, 'stopped', 'red'],
  [{...base, containers: [{state: 'running', health: 'unhealthy'}]}, 'degraded', 'yellow'],
  [{...base, containers: [{state: 'running', health: 'unknown'}]}, 'unknown', 'gray'],
];
for (const [service, state] of cases) {
  const response = buildComposeHealthRpcResponse({swarmStats: {legacy: {actual: 1, desired: 1}}, composeSnapshot: [service], snapshotComplete: true});
  assert.equal(response.compose['centraldark/mcp'].state, state);
  assert.equal(response.swarm.legacy.desired, 1);
}
const incomplete = buildComposeHealthRpcResponse({swarmStats: {}, composeSnapshot: [{projectName: 'centraldark', serviceName: 'unknown-count', expectedCount: null, containers: [{state: 'running', health: 'none'}]}], snapshotComplete: false});
assert.equal(incomplete.snapshotComplete, false);
assert.equal(incomplete.compose['centraldark/unknown-count'].state, 'unknown');
assert.equal(incomplete.compose['centraldark/unknown-count'].runtime, 'running');
assert.equal(incomplete.compose['centraldark/unknown-count'].availability, 'unknown');
assert.equal(incomplete.compose['centraldark/unknown-count'].counts.expected, null);
assert.throws(() => buildComposeHealthRpcResponse({swarmStats: {}, composeSnapshot: [{...base, runningOnly: true, containers: []}], snapshotComplete: true}), /running-only/);
assert.throws(() => buildComposeHealthRpcResponse({swarmStats: {}, composeSnapshot: [{...base, containers: [{}]}], snapshotComplete: true}), /state/);
assert.throws(() => buildComposeHealthRpcResponse({swarmStats: {}, composeSnapshot: [{...base, containers: []}]}), /snapshotComplete/);
console.log('compose-health-rpc: incomplete snapshot is explicit unknown and Swarm preserved PASS');
