import assert from 'node:assert/strict';
import {buildSidebarHealthContract} from './sidebar-health-contract.mjs';

const swarm = {api: {actual: 1, desired: 1}};
const contract = buildSidebarHealthContract({
  swarmStats: swarm,
  composeServices: [
    {projectName: 'centraldark', serviceName: 'mcp', expectedCount: 1, containers: [{state: 'running', health: 'none'}]},
    {projectName: 'centraldark', serviceName: 'partial', expectedCount: 2, containers: [{state: 'running', health: 'healthy'}, {state: 'exited', health: 'none'}]},
    {projectName: 'centraldark', serviceName: 'unknown', expectedCount: 0, containers: []},
  ],
});
assert.deepEqual(contract.swarm, swarm);
assert.equal(contract.compose['centraldark/mcp'].state, 'unknown');
assert.equal(contract.compose['centraldark/mcp'].runtime, 'running');
assert.equal(contract.compose['centraldark/mcp'].availability, 'available');
assert.equal(contract.compose['centraldark/mcp'].availabilityRatio, 1);
assert.equal(contract.compose['centraldark/mcp'].health, 'unknown');
assert.equal(contract.compose['centraldark/partial'].state, 'degraded');
assert.equal(contract.compose['centraldark/partial'].availability, 'partial');
assert.equal(contract.compose['centraldark/partial'].availabilityRatio, 0.5);
assert.equal(contract.compose['centraldark/unknown'].state, 'unknown');
assert.equal(contract.compose['centraldark/unknown'].availability, 'unknown');
assert.equal(contract.compose['centraldark/unknown'].availabilityRatio, null);
const incomplete = buildSidebarHealthContract({
  swarmStats: swarm,
  composeServices: [{projectName: 'centraldark', serviceName: 'unknown-count', expectedCount: null, containers: [{state: 'running', health: 'none'}]}],
  snapshotComplete: false,
});
assert.equal(incomplete.compose['centraldark/unknown-count'].state, 'unknown');
assert.equal(incomplete.compose['centraldark/unknown-count'].runtime, 'running');
assert.equal(incomplete.compose['centraldark/unknown-count'].availability, 'unknown');
assert.equal(incomplete.compose['centraldark/unknown-count'].availabilityRatio, null);
console.log('sidebar-health-contract: legacy Swarm preserved and Compose states explicit PASS');
