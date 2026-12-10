export function getComposeServiceHealth({expectedCount, containers}) {
  if (!Number.isInteger(expectedCount) || expectedCount < 0) throw new TypeError('expectedCount must be a non-negative integer');
  if (!Array.isArray(containers)) throw new TypeError('containers must be an array');
  const active = containers.filter((container) => container.state === 'running').length;
  const healthy = containers.filter((container) => container.state === 'running' && container.health === 'healthy').length;
  const unhealthy = containers.filter((container) => container.state === 'running' && container.health === 'unhealthy').length;
  const stoppedStates = new Set(['exited', 'dead', 'stopped', 'created', 'restarting']);
  const unknown = containers.filter((container) => (container.state === 'running' && !['healthy', 'unhealthy'].includes(container.health)) || !stoppedStates.has(container.state) && container.state !== 'running').length;
  const stopped = containers.filter((container) => stoppedStates.has(container.state)).length;
  let status = 'unknown';
  if (expectedCount > 0 && active === expectedCount && healthy === expectedCount) status = 'healthy';
  else if (expectedCount > 0 && active === 0 && stopped > 0) status = 'stopped';
  else if (unhealthy > 0 || (expectedCount > 0 && active < expectedCount && active > 0) || (stopped > 0 && active > 0)) status = 'degraded';
  return {status, expectedCount, active, healthy, unhealthy, unknown, stopped};
}
