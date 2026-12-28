import assert from 'node:assert/strict'
import { test } from 'vitest'

import desktopRules from '../apps/desktop/oxlint-plugins/desktop-rules.mjs'

const rule = desktopRules.rules['no-plugin-relative-escape']

function findings(filename, importPath, visitor = 'ImportDeclaration') {
  const messages = []
  const visitors = rule.create({ filename, report: diagnostic => messages.push(diagnostic.messageId) })
  visitors[visitor]({ source: { value: importPath } })
  return messages
}

test('allows relative assets within the same plugin on Linux and Windows', () => {
  assert.deepEqual(findings('/repo/src/plugins/visual/cursor/paint.ts', '../assets/frame.png'), [])
  assert.deepEqual(findings('C:\\repo\\src\\plugins\\visual\\cursor\\paint.ts', '..\\assets\\frame.png'), [])
  assert.deepEqual(findings('src/plugins/visual/main.ts', '@hermes/plugin-sdk'), [])
})

test('blocks relative imports and re-exports that leave the plugin', () => {
  for (const visitor of ['ImportDeclaration', 'ImportExpression', 'ExportNamedDeclaration', 'ExportAllDeclaration']) {
    for (const path of ['../../i18n/catalog', './../sibling/private', '../../stores/local']) {
      assert.deepEqual(findings('src/plugins/visual/main.ts', path, visitor), ['escape'])
    }
  }
})
