import {getComposeServiceHealth} from './compose-health.mjs';

// Compatibility envelope: retain the legacy Swarm map and carry Compose in a
// separate namespace so old Dke consumers cannot mistake unknown health for green.
export function buildSidebarHealthContract({swarmStats, composeServices}) {
  if (!swarmStats || typeof swarmStats !== 'object' || Array.isArray(swarmStats)) throw new TypeError('swarmStats must be an object');
  if (!Array.isArray(composeServices)) throw new TypeError('composeServices must be an array');
  const compose = {};
  for (const service of composeServices) {
    if (!service || typeof service.projectName !== 'string' || typeof service.serviceName !== 'string') throw new TypeError('invalid Compose service identity');
    const state = getComposeServiceHealth({expectedCount: service.expectedCount, containers: service.containers});
    const key = `${service.projectName}/${service.serviceName}`;
    compose[key] = {
      projectName: service.projectName,
      serviceName: service.serviceName,
      source: 'compose',
      runtime: state.active > 0 ? 'running' : state.stopped > 0 ? 'stopped' : 'unknown',
      health: state.healthy === state.active && state.active > 0 ? 'healthy' : state.unhealthy > 0 ? 'unhealthy' : 'unknown',
      availability: state.expectedCount > 0 && state.active === state.expectedCount ? 'available' : state.active > 0 ? 'partial' : 'unavailable',
      state: state.status,
      counts: {expected: state.expectedCount, active: state.active, healthy: state.healthy, unhealthy: state.unhealthy, unknown: state.unknown, stopped: state.stopped},
    };
  }
  return {swarm: {...swarmStats}, compose};
}
