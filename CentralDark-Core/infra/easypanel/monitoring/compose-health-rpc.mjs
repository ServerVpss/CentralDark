import {buildSidebarHealthContract} from './sidebar-health-contract.mjs';

// Backend/RPC boundary: Compose health needs an all-state Docker snapshot.
// The live monitor table contains running containers only and is intentionally
// rejected here; absence from that table is not proof of a stopped service.
export function buildComposeHealthRpcResponse({swarmStats, composeSnapshot, snapshotComplete}) {
  if (snapshotComplete !== true) throw new TypeError('a complete all-state Docker snapshot is required');
  if (!Array.isArray(composeSnapshot)) throw new TypeError('composeSnapshot must be an array');
  for (const service of composeSnapshot) {
    if (!service || !Array.isArray(service.containers)) throw new TypeError('Compose snapshot must include all container states');
    if (service.runningOnly === true) throw new TypeError('running-only Compose data cannot establish health');
    for (const container of service.containers) {
      if (!container || typeof container.state !== 'string') throw new TypeError('Compose container state is required');
    }
  }
  return buildSidebarHealthContract({swarmStats, composeServices: composeSnapshot});
}
