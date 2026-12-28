import { expect, vi } from 'vitest'

import type * as LanguagesModule from '../i18n/languages'

// The upstream behavior suites use English copy as their fixture. Keep CentralDark's
// real pt-br default in the locale-contract suites and explicitly localized tests.
const realLocaleTests = [
  '/src/store/skill-deeplink-install.test.ts',
  '/src/store/inbox.test.ts',
  '/src/lib/shell-copy.test.ts',
  '/src/lib/desktop-slash-commands.test.ts'
]

export function installLegacyLocaleFixture(): void {
  const testPath = expect.getState().testPath?.replaceAll('\\', '/') ?? ''
  vi.doUnmock('../i18n/languages')
  if (!testPath || testPath.includes('/src/i18n/') || realLocaleTests.some(path => testPath.endsWith(path))) {
    return
  }

  // Only select the test fixture's fallback catalog. The actual normalization,
  // saved-language and provider selection functions are never replaced.
  vi.doMock('../i18n/languages', async importOriginal => {
    const actual = await importOriginal<typeof LanguagesModule>()
    return { ...actual, DEFAULT_LOCALE: 'en' as const }
  })
}
