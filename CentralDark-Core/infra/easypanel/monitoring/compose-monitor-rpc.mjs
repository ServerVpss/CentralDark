import {buildComposeHealthRpcResponse} from './compose-health-rpc.mjs';
import {buildComposeDockerSnapshot} from './docker-compose-snapshot.mjs';

function labelsOf(record) {
  return record?.Config?.Labels ?? record?.config?.labels ?? record?.Labels ?? {};
}

function composeRecords(records, projectName) {
  return records.filter((record) => labelsOf(record)['com.docker.compose.project'] === projectName);
}

function serviceNamesFor(composeServices, projectName) {
  return composeServices
    .filter((service) => service.projectName === projectName)
    .map((service) => service.serviceName);
}

function expectedByServiceFor(composeServices, projectName) {
  return Object.fromEntries(composeServices
    .filter((service) => service.projectName === projectName)
    .map((service) => [`${projectName}/${service.serviceName}`, service.expectedCount]));
}

async function inspectAll(dockerClient, records) {
  let complete = true;
  const seen = new Set();
  const inspected = await Promise.all(records.map(async (record) => {
    const id = record.Id ?? record.id;
    if (typeof id !== 'string' || id.length === 0) throw new TypeError('Docker container ID is required');
    if (seen.has(id)) {
      complete = false;
      return null;
    }
    seen.add(id);
    let detail;
    try {
      detail = await dockerClient.getContainer(id).inspect();
    } catch (error) {
      if (error?.statusCode !== 404) throw error;
      complete = false;
      return null;
    }
    if (!detail || (detail.Id ?? detail.id) !== id) {
      complete = false;
      return null;
    }
    return detail;
  }));
  return {records: inspected.filter(Boolean), complete};
}

function legacyRow(record, stats) {
  const labels = labelsOf(record);
  const source = labels['com.docker.swarm.service.name'] ?? labels['com.docker.compose.project'];
  const [projectName, serviceName] = source
    ? source === 'easypanel' ? ['easypanel', 'panel']
      : source.startsWith('easypanel-') ? ['easypanel', source.slice(10)]
        : source.split('_')
    : ['unknown', 'unknown'];
  return {
    containerName: (record.Names?.[0] ?? record.Name ?? '').replace(/^\//, ''),
    id: record.Id ?? record.id,
    projectName,
    serviceName,
    stats,
  };
}

// Candidate for the existing monitorOld handler. It keeps the legacy table
// rows intact and adds a separate Compose health envelope for the sidebar.
export async function buildComposeMonitorRpcResponse({
  dockerClient,
  composeServices,
  statsReader,
  swarmStats,
}) {
  if (!dockerClient || typeof dockerClient.listContainers !== 'function') throw new TypeError('dockerClient is required');
  if (!Array.isArray(composeServices)) throw new TypeError('composeServices must be an array');
  if (typeof statsReader !== 'function') throw new TypeError('statsReader is required');

  const listed = await dockerClient.listContainers({all: true});
  if (!Array.isArray(listed)) throw new TypeError('Docker listContainers must return an array');
  const {records: inspected, complete: enumerationComplete} = await inspectAll(dockerClient, listed);
  const projectNames = [...new Set(composeServices.map((service) => service.projectName))];
  const snapshots = [];
  let snapshotComplete = true;
  for (const projectName of projectNames) {
    const result = buildComposeDockerSnapshot({
      inspectRecords: inspected,
      declaredServices: serviceNamesFor(composeServices, projectName),
      expectedByService: expectedByServiceFor(composeServices, projectName),
      projectName,
      enumerationComplete,
    });
    snapshots.push(...result.composeSnapshot);
    snapshotComplete &&= result.snapshotComplete;
  }

  const compose = buildComposeHealthRpcResponse({
    swarmStats,
    composeSnapshot: snapshots,
    snapshotComplete,
  });
  const running = inspected.filter((record) => record.State?.Status === 'running');
  const rows = await Promise.all(running.map(async (record) => legacyRow(record, await statsReader(record.Id))));
  return {rows, ...compose};
}
