// Shared DEV observation contract. This is a readback, never an execution grant.
const sectionIds = new Set([1, 2, 3, 4, 5, 6, 8, 9, 10, 11, 12, 14, 16])
const states = new Set(['OBSERVADO', 'OFFLINE', 'PENDENTE'])

export interface Observation {
  id: number
  status: 'OBSERVADO' | 'OFFLINE' | 'PENDENTE'
  summary: string
  details: string
  exitCode: number | null
  observedAt: string
}

function isText(value: unknown, max: number): value is string {
  if (typeof value !== 'string' || value.length === 0 || value.length > max) {
    return false
  }
  for (let index = 0; index < value.length; index += 1) {
    const code = value.charCodeAt(index)
    if ((code >= 0 && code <= 9) || (code >= 11 && code <= 31) || code === 127) {
      return false
    }
  }
  return true
}

export function parseForjaObservations(input: unknown): {
  schema: 'centraldark.forja.observation.v1'
  target: 'Forja'
  ownerBlob: string
  sections: Observation[]
} {
  if (!input || typeof input !== 'object') {
    throw new Error('Invalid observation')
  }
  const data = input as Record<string, unknown>
  if (
    data.schema !== 'centraldark.forja.observation.v1' ||
    data.target !== 'Forja' ||
    typeof data.ownerBlob !== 'string' ||
    !/^[a-f0-9]{40}$/.test(data.ownerBlob) ||
    !Array.isArray(data.sections) ||
    data.sections.length > sectionIds.size
  ) {
    throw new Error('Invalid observation')
  }
  const seen = new Set<number>()
  const sections = data.sections.map((row: unknown): Observation => {
    if (!row || typeof row !== 'object') {
      throw new Error('Invalid section')
    }
    const item = row as Record<string, unknown>
    if (
      typeof item.id !== 'number' ||
      !sectionIds.has(item.id) ||
      seen.has(item.id) ||
      typeof item.status !== 'string' ||
      !states.has(item.status) ||
      !isText(item.summary, 180) ||
      item.summary.includes('\n') ||
      !isText(item.details, 1200) ||
      !(
        item.exitCode === null ||
        (typeof item.exitCode === 'number' &&
          Number.isInteger(item.exitCode) &&
          item.exitCode >= 0 &&
          item.exitCode <= 255)
      ) ||
      typeof item.observedAt !== 'string' ||
      item.observedAt.length > 40 ||
      !Number.isFinite(Date.parse(item.observedAt)) ||
      Date.parse(item.observedAt) > Date.now() + 60000
    ) {
      throw new Error('Invalid section')
    }
    seen.add(item.id)
    return {
      id: item.id,
      status: item.status as Observation['status'],
      summary: item.summary,
      details: item.details,
      exitCode: item.exitCode,
      observedAt: item.observedAt
    }
  })
  return { schema: 'centraldark.forja.observation.v1', target: 'Forja', ownerBlob: data.ownerBlob, sections }
}
