import assert from 'node:assert/strict';
import {getDkeSidebarIndicator} from './dke-sidebar-adapter.mjs';

const counts = {active: 1, expected: 1};
for (const [state, color] of [['healthy', 'green'], ['stopped', 'red'], ['degraded', 'yellow'], ['unknown', 'gray']]) {
  const result = getDkeSidebarIndicator({type: 'compose', composeState: {state, runtime: state === 'stopped' ? 'stopped' : 'running', health: state === 'healthy' ? 'healthy' : 'unknown', counts}});
  assert.equal(result.color, color);
  assert.match(result.tooltip, new RegExp(`runtime=.*health=.*running 1/1`));
}
assert.deepEqual(getDkeSidebarIndicator({type: 'compose'}), {color: 'gray', label: 'Unknown', tooltip: undefined});
assert.equal(getDkeSidebarIndicator({type: 'swarm', legacyStats: {actual: 1, desired: 1}}).color, 'green');
assert.equal(getDkeSidebarIndicator({type: 'swarm', legacyStats: {actual: 0, desired: 1}}).color, 'yellow');
assert.equal(getDkeSidebarIndicator({type: 'swarm', legacyStats: {actual: 1, desired: 0}}).color, 'red');
console.log('dke-sidebar-adapter: Compose four states and Swarm compatibility PASS');
