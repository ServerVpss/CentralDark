import assert from 'node:assert/strict';
import {getComposeServiceHealth} from './compose-health.mjs';
// #OBSERVACOES# @owner monitoring/compose-health.test.mjs @doc_ref monitoring/README.md
// @last_updated 2026-12-11T05:30:45Z @implementado overlap transition counterproof
// @estado candidate @pendente live EasyPanel consumer @next_cursor official Docker snapshot hook
assert.equal(getComposeServiceHealth({expectedCount: 1, containers: [{state: 'running', health: 'healthy'}]}).status, 'healthy');
assert.equal(getComposeServiceHealth({expectedCount: 1, containers: [{state: 'exited', health: 'none'}]}).status, 'stopped');
assert.equal(getComposeServiceHealth({expectedCount: 1, containers: [{state: 'running', health: 'unhealthy'}]}).status, 'degraded');
assert.equal(getComposeServiceHealth({expectedCount: 1, containers: [{state: 'running', health: 'none'}]}).status, 'unknown');
assert.equal(getComposeServiceHealth({expectedCount: 0, containers: []}).status, 'unknown');
assert.equal(getComposeServiceHealth({expectedCount: null, containers: [{state: 'running', health: 'none'}]}).status, 'unknown');
assert.equal(getComposeServiceHealth({expectedCount: 1, containers: [{state: 'unknown', health: 'none'}]}).status, 'unknown');
assert.equal(getComposeServiceHealth({expectedCount: 1, containers: [{state: 'restarting', health: 'none'}]}).status, 'degraded');
assert.equal(getComposeServiceHealth({expectedCount: 1, containers: [{state: 'created', health: 'none'}]}).status, 'degraded');
assert.equal(getComposeServiceHealth({expectedCount: 1, containers: [{state: 'running', health: 'healthy'}, {state: 'restarting', health: 'none'}]}).status, 'degraded');
const mixed = getComposeServiceHealth({expectedCount: 3, containers: [{state: 'running', health: 'unhealthy'}, {state: 'running', health: 'healthy'}, {state: 'exited', health: 'none'}]});
assert.equal(mixed.status, 'degraded');
assert.deepEqual({active: mixed.active, healthy: mixed.healthy, unhealthy: mixed.unhealthy, stopped: mixed.stopped}, {active: 2, healthy: 1, unhealthy: 1, stopped: 1});
console.log('compose-health: healthy/stopped/degraded/unknown PASS');
