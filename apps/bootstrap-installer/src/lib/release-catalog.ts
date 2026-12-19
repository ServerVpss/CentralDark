// Single catalog owner shared by the Cockpit and native installer.
export * from '../../../../CentralDark-Core/apps/instinto-superior/src/lib/release-catalog.ts'

import { RELEASE_SOURCES, fetchReleaseCatalog as sharedFetch } from '../../../../CentralDark-Core/apps/instinto-superior/src/lib/release-catalog.ts'

// Reuse the shared parser and sources. The loopback DEV surfaces and protected
// /install/ preview use the existing authenticated, public-only release feed.
export function fetchReleaseCatalog(request: typeof fetch = fetch, signal?: AbortSignal) {
  const protectedPreview = import.meta.env?.BASE_URL === '/install/'
  const localDev = typeof window !== 'undefined' && ['localhost', '127.0.0.1', '[::1]'].includes(window.location.hostname)

  if (request !== fetch || !import.meta.env?.DEV || (!protectedPreview && !localDev)) {
    return sharedFetch(request, signal)
  }

  const devRequest: typeof fetch = (input, init) => {
    const index = RELEASE_SOURCES.findIndex(source => String(input) === 'https://api.github.com/repos/' + source.repo + '/releases?per_page=5')

    if (index < 0) {return Promise.reject(new Error('Unknown release source'))}
    // This URL is same-origin and protected by Cloudflare Access. The shared
    // public GitHub request omits cookies; only this local feed needs the session.
    const base = protectedPreview ? '/install/' : '/'

    return fetch(base + '__release-feed/' + index, { ...init, credentials: 'same-origin' })
  }

  return sharedFetch(devRequest, signal)
}
