export function getComposeServiceHealth({expectedCount, containers}) {
  if (!Number.isInteger(expectedCount) || expectedCount < 0) throw new TypeError('expectedCount must be a non-negative integer');
  if (!Array.isArray(containers)) throw new TypeError('containers must be an array');
  const active = containers.filter((container) => container.state === 'running').length;
  const healthy = containers.filter((container) => container.state === 'running' && container.health === 'healthy').length;
  const unhealthy = containers.filter((container) => container.state === 'running' && container.health === 'unhealthy').length;
  const unknown = containers.filter((container) => container.state === 'running' && !['healthy', 'unhealthy'].includes(container.health)).length;
  const stopped = containers.filter((container) => container.state !== 'running').length;
  let status = 'unknown';
  if (stopped > 0 && active < expectedCount) status = 'stopped';
  else if (active > 0 && unhealthy > 0) status = 'degraded';
  else if (active > 0 && active < expectedCount) status = 'degraded';
  else if (active === expectedCount && healthy === expectedCount) status = 'healthy';
  return {status, expectedCount, active, healthy, unhealthy, unknown, stopped};
}
