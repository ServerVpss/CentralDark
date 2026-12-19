import {getComposeServiceHealth} from './compose-health.mjs';

// Compatibility envelope: retain the legacy Swarm map and carry Compose in a
// separate namespace so old Dke consumers cannot mistake unknown health for green.
export function buildSidebarHealthContract({swarmStats, composeServices, snapshotComplete = true}) {
  if (!swarmStats || typeof swarmStats !== 'object' || Array.isArray(swarmStats)) throw new TypeError('swarmStats must be an object');
  if (!Array.isArray(composeServices)) throw new TypeError('composeServices must be an array');
  const compose = {};
  for (const service of composeServices) {
    if (!service || typeof service.projectName !== 'string' || typeof service.serviceName !== 'string') throw new TypeError('invalid Compose service identity');
    const state = getComposeServiceHealth({expectedCount: service.expectedCount, containers: service.containers});
    const key = `${service.projectName}/${service.serviceName}`;
    const runtime = state.active > 0 ? 'running'
      : snapshotComplete && state.stopped === state.expectedCount && state.expectedCount > 0 ? 'stopped'
        : snapshotComplete && state.transitional > 0 ? 'transitioning' : 'unknown';
    const health = snapshotComplete && state.healthy === state.expectedCount && state.expectedCount > 0 ? 'healthy'
      : snapshotComplete && state.unhealthy > 0 ? 'unhealthy' : 'unknown';
    const availability = snapshotComplete && Number.isInteger(state.expectedCount) && state.expectedCount > 0 && state.active === state.expectedCount ? 'available'
      : snapshotComplete && state.active > 0 ? 'partial'
        : snapshotComplete && Number.isInteger(state.expectedCount) && state.expectedCount > 0 ? 'unavailable' : 'unknown';
    compose[key] = {
      projectName: service.projectName,
      serviceName: service.serviceName,
      source: 'compose',
      runtime,
      health,
      availability,
      availabilityRatio: state.expectedCount > 0 ? state.active / state.expectedCount : null,
      state: snapshotComplete ? state.status : 'unknown',
      counts: {expected: state.expectedCount, active: state.active, healthy: state.healthy, unhealthy: state.unhealthy, unknown: state.unknown, stopped: state.stopped, transitional: state.transitional},
    };
  }
  return {swarm: {...swarmStats}, compose, snapshotComplete};
}
