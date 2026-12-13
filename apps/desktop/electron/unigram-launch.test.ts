import assert from 'node:assert/strict'

import { test } from 'vitest'

import { trustedUnigramRenderer, unigramLaunchCommand } from './unigram-launch'

test('uses only the fixed installed Unigram AUMID through Explorer', () => {
  assert.deepEqual(unigramLaunchCommand('win32', 'C:\\Windows'), {
    executable: 'C:\\Windows\\explorer.exe',
    args: ['shell:AppsFolder\\38833FF26BA1D.UnigramPreview_g9c9v27vpyspw!App']
  })
  assert.equal(unigramLaunchCommand('linux', '/windows'), null)
})

test('accepts only the main frame of the current renderer origin', () => {
  assert.equal(trustedUnigramRenderer({ senderId: 7, ownerId: 7, isMainFrame: true, senderUrl: 'http://127.0.0.1:5174/#/', rendererUrl: 'http://127.0.0.1:5174/' }), true)
  assert.equal(trustedUnigramRenderer({ senderId: 7, ownerId: 8, isMainFrame: true, senderUrl: 'http://127.0.0.1:5174/', rendererUrl: 'http://127.0.0.1:5174/' }), false)
  assert.equal(trustedUnigramRenderer({ senderId: 7, ownerId: 7, isMainFrame: false, senderUrl: 'http://127.0.0.1:5174/', rendererUrl: 'http://127.0.0.1:5174/' }), false)
  assert.equal(trustedUnigramRenderer({ senderId: 7, ownerId: 7, isMainFrame: true, senderUrl: 'https://example.test/', rendererUrl: 'http://127.0.0.1:5174/' }), false)
})
