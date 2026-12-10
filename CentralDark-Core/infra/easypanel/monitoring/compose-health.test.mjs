import assert from 'node:assert/strict';
import {getComposeServiceHealth} from './compose-health.mjs';
assert.equal(getComposeServiceHealth({expectedCount: 1, containers: [{state: 'running', health: 'healthy'}]}).status, 'healthy');
assert.equal(getComposeServiceHealth({expectedCount: 1, containers: [{state: 'exited', health: 'none'}]}).status, 'stopped');
assert.equal(getComposeServiceHealth({expectedCount: 1, containers: [{state: 'running', health: 'unhealthy'}]}).status, 'degraded');
assert.equal(getComposeServiceHealth({expectedCount: 1, containers: [{state: 'running', health: 'none'}]}).status, 'unknown');
console.log('compose-health: healthy/stopped/degraded/unknown PASS');
