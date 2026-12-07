// Single catalog owner shared by the Cockpit and native installer.
export * from '../../../../CentralDark-Core/apps/instinto-superior/src/lib/release-catalog.ts'

import { fetchReleaseCatalog as sharedFetch, RELEASE_SOURCES } from '../../../../CentralDark-Core/apps/instinto-superior/src/lib/release-catalog.ts'

// Reuse the shared parser and sources. Only this protected DEV preview uses the
// local, read-only release feed. Native and other surfaces keep their transport.
export function fetchReleaseCatalog(request: typeof fetch = fetch, signal?: AbortSignal) {
  if (request !== fetch || !import.meta.env?.DEV || import.meta.env.BASE_URL !== '/install/' || '__TAURI_INTERNALS__' in window) {
    return sharedFetch(request, signal)
  }
  const devRequest: typeof fetch = (input, init) => {
    const index = RELEASE_SOURCES.findIndex(source => String(input) === 'https://api.github.com/repos/' + source.repo + '/releases?per_page=5')
    if (index < 0) return Promise.reject(new Error('Unknown release source'))
    // This URL is same-origin and protected by Cloudflare Access. The shared
    // public GitHub request omits cookies; only this local feed needs the session.
    return fetch(import.meta.env.BASE_URL + '__release-feed/' + index, { ...init, credentials: 'same-origin' })
  }
  return sharedFetch(devRequest, signal)
}
