import { test } from 'node:test'
import assert from 'node:assert/strict'
import { RELEASE_SOURCES, parseReleases, fetchReleaseCatalog } from '../src/lib/release-catalog.ts'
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
