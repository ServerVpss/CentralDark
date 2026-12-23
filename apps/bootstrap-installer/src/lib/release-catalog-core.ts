/** Read-only GitHub release discovery. Upstream is reference, not an approved update. */
export const RELEASE_SOURCES = [
  { name: 'CentralDark · OS', repo: 'ServerVpss/CentralDark', kind: 'fork' },
  { name: 'CentralDark Bot', repo: 'ServerVpss/Centraldark-OS-Bot', kind: 'fork' },
  { name: 'Agente Remoto / MCP', repo: 'ServerVpss/CentralDarkDesktopCommanderMCP', kind: 'fork' },
  { name: 'Hermes oficial', repo: 'NousResearch/hermes-agent', kind: 'upstream' },
  { name: 'OpenBot oficial', repo: 'nightly-labs/openbot', kind: 'upstream' }
] as const

export type ReleaseSource = typeof RELEASE_SOURCES[number]
export interface ReleaseItem {
  tag: string
  prerelease: boolean
  publishedAt: string | null
  assets: number
}
export interface ReleaseResult {
  source: ReleaseSource
  status: 'available' | 'empty' | 'unavailable'
  releases: ReleaseItem[]
}

export function parseReleases(value: unknown): ReleaseItem[] {
  if (!Array.isArray(value)) {throw new Error('Invalid release list')}

  return value.flatMap((entry: unknown): ReleaseItem[] => {
    if (!entry || typeof entry !== 'object') {throw new Error('Invalid release')}
    const row = entry as Record<string, unknown>

    if (row['draft'] === true) {return []}

    if (row['draft'] !== false || typeof row['tag_name'] !== 'string' || !row['tag_name'].trim()
      || typeof row['prerelease'] !== 'boolean' || !Array.isArray(row['assets'])) {
      throw new Error('Invalid release metadata')
    }

    return [{
      tag: row['tag_name'],
      prerelease: row['prerelease'],
      publishedAt: typeof row['published_at'] === 'string' ? row['published_at'] : null,
      assets: row['assets'].length
    }]
  })
}

export async function fetchReleaseCatalog(
  request: typeof fetch = fetch,
  signal?: AbortSignal
): Promise<ReleaseResult[]> {
  return Promise.all(RELEASE_SOURCES.map(async (source): Promise<ReleaseResult> => {
    try {
      const timeout = AbortSignal.timeout(8000)

      const response = await request('https://api.github.com/repos/' + source.repo + '/releases?per_page=5', {
        headers: { Accept: 'application/vnd.github+json' },
        signal: signal ? AbortSignal.any([signal, timeout]) : timeout,
        credentials: 'omit',
        redirect: 'error',
        cache: 'no-store'
      })

      if (!response.ok) {throw new Error('Release source unavailable')}
      const releases = parseReleases(await response.json())

      return { source, status: releases.length ? 'available' : 'empty', releases }
    } catch {
      return { source, status: 'unavailable', releases: [] }
    }
  }))
}

/** One recent publication per source, stable when present. Own releases lead;
 * upstream is reference only. Never infer an installed version or upgrade. */
export function selectLauncherNews(rows: readonly ReleaseResult[]) {
  const time = (item: ReleaseItem) => {
    const value = Date.parse(item.publishedAt ?? '')

    return Number.isFinite(value) ? value : 0
  }

  return rows.flatMap(row => {
    if (row.status !== 'available') {return []}
    const sorted = [...row.releases].sort((a, b) => time(b) - time(a))
    const item = sorted.find(release => !release.prerelease) ?? sorted[0]

    return item ? [{ source: row.source, item }] : []
  }).sort((a, b) => Number(a.source.kind === 'upstream') - Number(b.source.kind === 'upstream')
    || time(b.item) - time(a.item))
}

/** Detect newly published stable releases after a first successful observation.
 * A failed query must not erase the baseline. Publication is not installation. */
export type ReleaseBaseline = ReadonlyMap<string, { tag: string; publishedAt: number }>

export function observeReleaseNews(rows: readonly ReleaseResult[], previous: ReleaseBaseline) {
  const baseline = new Map(previous)
  const news: ReturnType<typeof selectLauncherNews> = []

  for (const entry of selectLauncherNews(rows)) {
    if (entry.item.prerelease) {continue}
    const publishedAt = Date.parse(entry.item.publishedAt ?? '')

    if (!Number.isFinite(publishedAt)) {continue}
    const key = entry.source.repo
    const old = baseline.get(key)

    if (!old || publishedAt > old.publishedAt) {
      baseline.set(key, { tag: entry.item.tag, publishedAt })

      if (old && old.tag !== entry.item.tag) {news.push(entry)}
    }
  }

  return { baseline, news }
}

/** Local observations from the native installer; not a signed origin or update authorization. */
export interface InstalledComponent {
  component: 'hermes' | 'openbot'
  version: string | null
  commit: string | null
  source: string
  state: 'observed' | 'unknown' | 'not-detected'
  configuredFeed: string | null
  stampDirty: boolean | null
}

/** Numeric stable version relation only. Never equates version strings with commits or approval. */
export function comparePublishedVersion(installed: string | null, published: string): 'newer' | 'same' | 'older' | 'unknown' {
  const parse = (value: string | null) => {
    if (!value || value.length > 128 || !/^v?(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/.test(value)) {return null}

    return value.replace(/^v/, '').split('.').map(part => BigInt(part))
  }

  const local = parse(installed), remote = parse(published)

  if (!local || !remote) {return 'unknown'}

  for (let i = 0; i < 3; i++) {
    const a = local[i], b = remote[i]

    if (a === undefined || b === undefined) {return 'unknown'}

    if (a !== b) {return b > a ? 'newer' : 'older'}
  }

  return 'same'
}

/** Human hand-off to the existing GitHub funnel. Never sends a mutation.
 * The Bot fork has issues disabled, so all review drafts use the OS issue ledger.
 * A subsequent PR belongs in the target fork, not in the upstream repository. */
export function upstreamReviewLinks(source: ReleaseSource, item: ReleaseItem) {
  if (source.kind !== 'upstream') {return null}

  const destination = source.repo === 'NousResearch/hermes-agent' ? 'ServerVpss/CentralDark'
    : source.repo === 'nightly-labs/openbot' ? 'ServerVpss/Centraldark-OS-Bot' : null

  if (!destination || item.tag.length > 128 || !/^[A-Za-z0-9][A-Za-z0-9._+/-]*$/.test(item.tag)
    || item.tag.includes('..') || item.tag.endsWith('/')) {return null}

  const ledger = 'https://github.com/ServerVpss/CentralDark/issues'
  const sourceRelease = 'https://github.com/' + source.repo + '/releases/tag/' + encodeURIComponent(item.tag)
  const title = '[Upstream] ' + source.repo + ' @ ' + item.tag

  const body = [
    'Triagem de fornecedor — não autoriza instalação ou merge.',
    '',
    'Fonte: ' + sourceRelease,
    'Fork de destino: https://github.com/' + destination,
    'Canal: ' + (item.prerelease ? 'pré-release' : 'estável'),
    '',
    '### Selecionar melhorias (preencher a partir do changelog e diff)',
    '- [ ] Mudança/commit a avaliar:',
    '- [ ] Mudanças que devem permanecer fora:',
    '',
    '### Integração seletiva',
    '- Reutilizar owner e PR existente quando aplicável.',
    '- Identificar dependências e impacto nas personalizações CentralDark.',
    '- Provar os testes, contraprova e readback antes de promover.',
    '- Registrar PR do fork e SHA aprovados. Nenhum update automático.',
  ].join('\n')

  const issueQuery = new URLSearchParams({ q: 'is:issue in:title "' + title + '"' })
  const prQuery = new URLSearchParams({ q: 'is:pr "' + item.tag + '"' })

  return {
    destination,
    releaseUrl: sourceRelease,
    existingIssuesUrl: ledger + '?' + issueQuery,
    existingPrsUrl: 'https://github.com/' + destination + '/pulls?' + prQuery,
    draftIssueUrl: ledger + '/new?' + new URLSearchParams({ title, body }),
  }
}
