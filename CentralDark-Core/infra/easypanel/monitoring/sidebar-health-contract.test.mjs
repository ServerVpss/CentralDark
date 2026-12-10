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
assert.equal(contract.compose['centraldark/mcp'].availability, 'unknown');
assert.equal(contract.compose['centraldark/mcp'].health, 'unknown');
assert.equal(contract.compose['centraldark/partial'].state, 'degraded');
assert.equal(contract.compose['centraldark/partial'].availability, 'degraded');
assert.equal(contract.compose['centraldark/unknown'].state, 'unknown');
assert.equal(contract.compose['centraldark/unknown'].availability, 'unknown');
console.log('sidebar-health-contract: legacy Swarm preserved and Compose states explicit PASS');
