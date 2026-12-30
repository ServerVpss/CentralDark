/** Only fields returned by GET /api/system/stats; optional probes may be absent. */
export interface SystemStats {
  hostname?: string
  os?: string
  os_release?: string
  platform?: string
  cpu_percent?: number
  memory?: { used?: number; total?: number; percent?: number }
  disk?: { used?: number; total?: number; percent?: number }
  uptime_seconds?: number
}

export type StatRow = readonly [string, string, number?]

const finite = (value: unknown): value is number => typeof value === 'number' && Number.isFinite(value)
const percent = (value: unknown): number | undefined =>
  finite(value) && value >= 0 && value <= 100 ? value : undefined
const decimal = (value: number): string => value.toLocaleString('pt-BR', { maximumFractionDigits: 1 })
const percentage = (value: number): string => `${decimal(value)}%`
const bytes = (value: unknown): string | undefined =>
  finite(value) && value >= 0 ? decimal(value / 2 ** 30) : undefined

export function parseSystemStats(value: unknown): SystemStats {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) {
    throw new Error('Resposta de estatísticas inválida')
  }
  const source = value as Record<string, unknown>
  const string = (field: unknown) => (typeof field === 'string' && field.trim() ? field.trim() : undefined)
  const metrics = (field: unknown) => {
    if (field === null || typeof field !== 'object' || Array.isArray(field)) {
      return undefined
    }
    const item = field as Record<string, unknown>
    return {
      used: finite(item.used) ? item.used : undefined,
      total: finite(item.total) ? item.total : undefined,
      percent: finite(item.percent) ? item.percent : undefined
    }
  }
  return {
    hostname: string(source.hostname),
    os: string(source.os),
    os_release: string(source.os_release),
    platform: string(source.platform),
    cpu_percent: finite(source.cpu_percent) ? source.cpu_percent : undefined,
    memory: metrics(source.memory),
    disk: metrics(source.disk),
    uptime_seconds: finite(source.uptime_seconds) ? source.uptime_seconds : undefined
  }
}

export function systemStatsRows(stats: SystemStats): StatRow[] {
  const rows: StatRow[] = []
  const cpu = percent(stats.cpu_percent)
  if (cpu !== undefined) {
    rows.push(['CPU', percentage(cpu), cpu])
  }
  const memoryUsed = bytes(stats.memory?.used)
  const memoryTotal = bytes(stats.memory?.total)
  const memoryPercent = percent(stats.memory?.percent)
  if (memoryUsed || memoryTotal || memoryPercent !== undefined) {
    rows.push([
      'Memória RAM',
      memoryUsed && memoryTotal
        ? `${memoryUsed} / ${memoryTotal} GiB`
        : memoryUsed
          ? `${memoryUsed} GiB usados`
          : memoryTotal
            ? `${memoryTotal} GiB total`
            : percentage(memoryPercent!),
      memoryPercent
    ])
  }
  const diskUsed = bytes(stats.disk?.used)
  const diskTotal = bytes(stats.disk?.total)
  const diskPercent = percent(stats.disk?.percent)
  if (diskUsed || diskTotal || diskPercent !== undefined) {
    rows.push([
      'Disco HERMES_HOME',
      diskUsed && diskTotal
        ? `${diskUsed} / ${diskTotal} GiB`
        : diskUsed
          ? `${diskUsed} GiB usados`
          : diskTotal
            ? `${diskTotal} GiB total`
            : percentage(diskPercent!),
      diskPercent
    ])
  }
  if (finite(stats.uptime_seconds) && stats.uptime_seconds >= 0) {
    rows.push(['Sistema · tempo ligado', `${Math.floor(stats.uptime_seconds / 3600)} h`])
  }
  if (stats.os) {
    rows.push(['Sistema operacional', [stats.os, stats.os_release].filter(Boolean).join(' ')])
  }
  if (stats.platform) {
    rows.push(['Sistema · plataforma', stats.platform])
  }
  return rows
}
