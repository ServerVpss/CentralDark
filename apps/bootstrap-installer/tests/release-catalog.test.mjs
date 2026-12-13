import { test } from 'node:test'
import assert from 'node:assert/strict'
import { RELEASE_SOURCES, parseReleases, fetchReleaseCatalog, selectLauncherNews, observeReleaseNews, comparePublishedVersion, upstreamReviewLinks } from '../src/lib/release-catalog.ts'
const item = { draft: false, tag_name: 'v1.2.3', prerelease: false, assets: [{}], published_at: '2026-11-30T12:00:00Z' }
test('preserves tag, channel and asset count, skips drafts', () => {
  assert.deepEqual(parseReleases([item, { draft: true }, { ...item, tag_name: 'rc', prerelease: true }]), [
    { tag: 'v1.2.3', prerelease: false, assets: 1, publishedAt: item.published_at },
    { tag: 'rc', prerelease: true, assets: 1, publishedAt: item.published_at }
  ])
})
test('invalid responses never become an empty catalogue', () => {
  for (const bad of [{ message: 'rate limit' }, [null], [{ ...item, tag_name: '' }], [{ ...item, assets: null }]]) {
    assert.throws(() => parseReleases(bad))
  }
})
test('queries only fixed sources, never credentials, distinguishes error and no releases', async () => {
  const calls = []
  const rows = await fetchReleaseCatalog(async (url, options) => {
    calls.push(url)
    assert.equal(options.credentials, 'omit')
    assert.equal(options.redirect, 'error')
    if (url.includes('Centraldark-OS-Bot')) {return new Response('denied', { status: 403 })}
    if (url.includes('CentralDarkDesktopCommanderMCP')) {return new Response('[]')}
    return new Response(JSON.stringify([item]))
  })
  assert.deepEqual(calls, RELEASE_SOURCES.map(s => 'https://api.github.com/repos/' + s.repo + '/releases?per_page=5'))
  assert.deepEqual(rows.map(r => r.status), ['available', 'unavailable', 'empty', 'available', 'available'])
  assert.equal(rows.filter(r => r.source.kind === 'upstream').length, 2)
})
test('one failed fetch does not erase successful sources', async () => {
  const rows = await fetchReleaseCatalog(async url => {
    if (url.includes('nightly-labs')) {throw new Error('offline')}
    return new Response(JSON.stringify([item]))
  })
  assert.equal(rows[4].status, 'unavailable')
  assert.equal(rows.filter(r => r.status === 'available').length, 4)
})

test('news leads with own publications, one per source, and never includes unavailable data', () => {
  const release = (tag, prerelease, publishedAt) => ({ tag, prerelease, publishedAt, assets: 1 })
  const rows = [
    { source: RELEASE_SOURCES[0], status: 'available', releases: [release('canary', true, '2026-11-30'), release('stable', false, '2026-11-29')] },
    { source: RELEASE_SOURCES[1], status: 'unavailable', releases: [release('stale', false, '2026-11-30')] },
    { source: RELEASE_SOURCES[2], status: 'available', releases: [release('pre', true, '2026-11-30')] },
    { source: RELEASE_SOURCES[3], status: 'available', releases: [release('official', false, '2026-11-30')] },
    { source: RELEASE_SOURCES[4], status: 'empty', releases: [] }
  ]
  assert.deepEqual(selectLauncherNews(rows).map(row => row.item.tag), ['pre', 'stable', 'official'])
  assert.equal(rows[0].releases[0].tag, 'canary')
})

test('first observation is a baseline; newer stable publication appears once', () => {
  const source = RELEASE_SOURCES[0]
  const row = (tag, publishedAt, prerelease = false) => [{ source, status: 'available', releases: [{ tag, publishedAt, prerelease, assets: 1 }] }]
  const first = observeReleaseNews(row('v1', '2026-11-29'), new Map())
  assert.equal(first.news.length, 0)
  const second = observeReleaseNews(row('v2', '2026-11-30'), first.baseline)
  assert.equal(second.news[0].item.tag, 'v2')
  assert.equal(observeReleaseNews(row('v2', '2026-11-30'), second.baseline).news.length, 0)
  assert.equal(observeReleaseNews(row('v0', '2026-11-28'), second.baseline).baseline.get(source.repo).tag, 'v2')
})
test('partial outages, prerelease and invalid time never fabricate new publications', () => {
  const source = RELEASE_SOURCES[4]
  const row = (tag, publishedAt, prerelease = false) => [{ source, status: 'available', releases: [{ tag, publishedAt, prerelease, assets: 1 }] }]
  const first = observeReleaseNews(row('v1', '2026-11-29'), new Map())
  const failed = observeReleaseNews([{ source, status: 'unavailable', releases: [] }], first.baseline)
  assert.equal(failed.baseline.get(source.repo).tag, 'v1')
  assert.equal(observeReleaseNews(row('v2-beta', '2026-12-01', true), failed.baseline).news.length, 0)
  assert.equal(observeReleaseNews(row('v2', 'bad-date'), failed.baseline).news.length, 0)
  const next = observeReleaseNews(row('v2', '2026-11-30'), failed.baseline)
  assert.equal(next.news[0].source.kind, 'upstream')
})

test('version comparison distinguishes stable numbers, never treats a sha or prerelease as a release', () => {
  assert.equal(comparePublishedVersion('0.23.1', 'v0.23.10'), 'newer')
  assert.equal(comparePublishedVersion('0.81.2', 'v0.81.2'), 'same')
  assert.equal(comparePublishedVersion('0.81.2', 'v0.80.9'), 'older')
  for (const tag of ['v0.81.3-beta', 'nightly', '3e57351e', 'v01.2.3', 'v2026.11', 'v0.81.2+foo']) {
    assert.equal(comparePublishedVersion('0.81.2', tag), 'unknown')
  }
  assert.equal(comparePublishedVersion(null, 'v0.81.3'), 'unknown')
  assert.equal(comparePublishedVersion('0.23.1+26466.gbf485fb.dirty', 'v0.23.2'), 'unknown')
})

test('upstream review uses existing issue ledger and correct fork without executing update', () => {
  const item = {tag:'v0.81.3', prerelease:false, publishedAt:'2026-11-30', assets:1}
  const bot = upstreamReviewLinks(RELEASE_SOURCES[4], item)
  const issue = new URL(bot.draftIssueUrl)
  assert.equal(issue.pathname, '/ServerVpss/CentralDark/issues/new')
  assert.equal(issue.searchParams.get('title'), '[Upstream] nightly-labs/openbot @ v0.81.3')
  assert.match(issue.searchParams.get('body'), /Fork de destino: https:\/\/github.com\/ServerVpss\/Centraldark-OS-Bot/)
  assert.match(issue.searchParams.get('body'), /Selecionar melhorias/)
  assert.equal(new URL(bot.existingPrsUrl).pathname,'/ServerVpss/Centraldark-OS-Bot/pulls')
  assert.equal(new URL(bot.existingIssuesUrl).pathname,'/ServerVpss/CentralDark/issues')
  assert.equal(upstreamReviewLinks(RELEASE_SOURCES[3], item).destination,'ServerVpss/CentralDark')
  assert.equal(upstreamReviewLinks(RELEASE_SOURCES[0], item),null)
})
test('untrusted tag and unrelated source cannot create a review target', () => {
  const item = {tag:'v1',prerelease:false,publishedAt:null,assets:0}
  for (const tag of ['a"b', '../bad', 'http://evil', 'v1\n@someone', 'a'.repeat(129)]) {
    assert.equal(upstreamReviewLinks(RELEASE_SOURCES[4], {...item,tag}),null)
  }
  assert.equal(upstreamReviewLinks({name:'Fake',repo:'evil/repo',kind:'upstream'},item),null)
})
