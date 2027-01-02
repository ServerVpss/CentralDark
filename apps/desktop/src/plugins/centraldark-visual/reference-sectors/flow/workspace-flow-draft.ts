import { createFlowDraft, type FlowDraft } from './draft-model'

export const COCKPIT_WORKSPACE_STORAGE_KEY = 'centraldark-harness-cockpit-workspaces-v1'
const FLOW_KEY = 'agent-mode'

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
}

function isFlowDraft(value: unknown): value is FlowDraft {
  if (!isRecord(value) || value.version !== 1 || !Array.isArray(value.nodes) || !Array.isArray(value.links)) {
    return false
  }
  const nodesAreValid = value.nodes.every(
    node =>
      isRecord(node) &&
      typeof node.id === 'string' &&
      (node.kind === 'intent' || node.kind === 'task' || node.kind === 'criterion') &&
      isRecord(node.position) &&
      typeof node.position.x === 'number' &&
      typeof node.position.y === 'number' &&
      typeof node.text === 'string' &&
      (node.role === undefined || typeof node.role === 'string')
  )
  const linksAreValid = value.links.every(
    link =>
      isRecord(link) &&
      typeof link.id === 'string' &&
      typeof link.source === 'string' &&
      typeof link.target === 'string'
  )
  return nodesAreValid && linksAreValid
}

export function readWorkspaceFlowDraft(storage: Pick<Storage, 'getItem'>): FlowDraft {
  try {
    const stored: unknown = JSON.parse(storage.getItem(COCKPIT_WORKSPACE_STORAGE_KEY) || 'null')
    if (!isRecord(stored) || !isRecord(stored.flowDrafts)) {
      return createFlowDraft()
    }
    const draft = stored.flowDrafts[FLOW_KEY]
    return isFlowDraft(draft) ? draft : createFlowDraft()
  } catch {
    return createFlowDraft()
  }
}

export function writeWorkspaceFlowDraft(storage: Pick<Storage, 'getItem' | 'setItem'>, draft: FlowDraft): void {
  let current: Record<string, unknown> = {}
  try {
    const stored: unknown = JSON.parse(storage.getItem(COCKPIT_WORKSPACE_STORAGE_KEY) || 'null')
    if (isRecord(stored)) {
      current = stored
    }
  } catch {
    /* A malformed old value is replaced with the current defaults on the next workspace save. */
  }
  const existingDrafts = isRecord(current.flowDrafts) ? current.flowDrafts : {}
  storage.setItem(
    COCKPIT_WORKSPACE_STORAGE_KEY,
    JSON.stringify({
      ...current,
      flowDrafts: { ...existingDrafts, [FLOW_KEY]: draft }
    })
  )
}
