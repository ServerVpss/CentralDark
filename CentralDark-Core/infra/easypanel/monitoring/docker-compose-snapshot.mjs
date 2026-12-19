// Normalizes Docker ps -a/inspect data for the existing Compose RPC boundary.
// Docker remains the authority; this module does not infer state from a panel
// table or from the absence of a running-container response.

function labelsOf(record) {
  return record?.Config?.Labels ?? record?.config?.labels ?? record?.Labels ?? {};
}

function stateOf(record) {
  return record?.State?.Status ?? record?.state?.status;
}

function healthOf(record) {
  const health = record?.State?.Health ?? record?.state?.health;
  const status = health?.Status ?? health?.status;
  return status && status !== 'none' ? status : 'none';
}

function expectedCountFor(expectedByService, key) {
  const value = expectedByService?.[key];
  return Number.isInteger(value) && value >= 0 ? value : null;
}

export function buildComposeDockerSnapshot({
  inspectRecords,
  declaredServices,
  expectedByService,
  projectName,
  enumerationComplete = false,
}) {
  if (!Array.isArray(inspectRecords)) throw new TypeError('inspectRecords must be an array');
  if (!Array.isArray(declaredServices)) throw new TypeError('declaredServices must be an array');
  if (typeof projectName !== 'string' || projectName.length === 0) throw new TypeError('projectName is required');

  const services = new Map();
  for (const serviceName of declaredServices) {
    if (typeof serviceName !== 'string' || serviceName.length === 0) throw new TypeError('declared service name is required');
    const key = `${projectName}/${serviceName}`;
    services.set(key, {
      projectName,
      serviceName,
      expectedCount: expectedCountFor(expectedByService, key),
      containers: [],
    });
  }

  for (const record of inspectRecords) {
    const labels = labelsOf(record);
    const recordProject = labels['com.docker.compose.project'];
    const serviceName = labels['com.docker.compose.service'];
    if (recordProject !== projectName || typeof serviceName !== 'string') continue;
    const key = `${projectName}/${serviceName}`;
    if (!services.has(key)) {
      services.set(key, {
        projectName,
        serviceName,
        expectedCount: expectedCountFor(expectedByService, key),
        containers: [],
      });
    }
    const state = stateOf(record);
    if (typeof state !== 'string' || state.length === 0) throw new TypeError('Docker inspect record must include State.Status');
    services.get(key).containers.push({
      id: record.Id ?? record.id,
      name: String(record.Name ?? record.name ?? '').replace(/^\//, ''),
      state,
      health: healthOf(record),
    });
  }

  const snapshot = [...services.values()];
  const expectedKnown = snapshot.every((service) => Number.isInteger(service.expectedCount));
  const serviceSetComplete = declaredServices.every((serviceName) => services.has(`${projectName}/${serviceName}`));
  return {
    composeSnapshot: snapshot,
    snapshotComplete: enumerationComplete && expectedKnown && serviceSetComplete,
  };
}
