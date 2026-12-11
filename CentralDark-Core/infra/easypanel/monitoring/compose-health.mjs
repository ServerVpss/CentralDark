// #OBSERVACOES# @owner monitoring/compose-health.mjs @doc_ref monitoring/README.md
// @last_updated 2026-12-11T05:30:45Z @implementado transitional peers prevent healthy state
// @estado candidate @pendente live EasyPanel consumer @next_cursor official Docker snapshot hook
export function getComposeServiceHealth({expectedCount, containers}) {
  if (expectedCount !== null && (!Number.isInteger(expectedCount) || expectedCount < 0)) throw new TypeError('expectedCount must be a non-negative integer or null');
  if (!Array.isArray(containers)) throw new TypeError('containers must be an array');
  const active = containers.filter((container) => container.state === 'running').length;
  const healthy = containers.filter((container) => container.state === 'running' && container.health === 'healthy').length;
  const unhealthy = containers.filter((container) => container.state === 'running' && container.health === 'unhealthy').length;
  const stoppedStates = new Set(['exited', 'dead', 'stopped']);
  const transitionalStates = new Set(['created', 'restarting', 'paused', 'removing']);
  const stopped = containers.filter((container) => stoppedStates.has(container.state)).length;
  const transitional = containers.filter((container) => transitionalStates.has(container.state)).length;
  const unknown = containers.filter((container) => (container.state === 'running' && !['healthy', 'unhealthy'].includes(container.health)) || (!stoppedStates.has(container.state) && !transitionalStates.has(container.state) && container.state !== 'running')).length;
  let status = 'unknown';
  if (expectedCount !== null) {
    if (expectedCount > 0 && active === expectedCount && healthy === expectedCount && transitional === 0) status = 'healthy';
    else if (expectedCount > 0 && active === 0 && stopped === expectedCount) status = 'stopped';
    else if (unhealthy > 0 || transitional > 0 || (expectedCount > 0 && active > 0 && active < expectedCount) || (stopped > 0 && active > 0) || (expectedCount > stopped && active === 0 && stopped > 0)) status = 'degraded';
  }
  return {status, expectedCount, active, healthy, unhealthy, unknown, stopped, transitional};
}
