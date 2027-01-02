/* #OBSERVACOES#
 * @owner: desktop-plugin-sdk
 * @doc_ref: apps/desktop/src/plugins/centraldark-visual/README.md
 * @last_updated: 2027-01-02T09:38:14.425Z
 * @escopo: Isolamento da casca e contratos genéricos do host
 * @implementado: Ciclo e navegação por contribuições nativas; sem dependência privada.
 * @pendente: Título/bandeja, release e gates integrais não homologados.
 * @estado: revisão do recorte comprovado; candidato local, sem publicação.
 * @next_cursor: concluir regressão e conferir checkpoint HERMES-CORE.
 */
import assert from 'node:assert/strict'
import { test } from 'node:test'
import plugin from './desktop-rules.mjs'

const configured = plugin.rules['no-host-plugin-import']

function violations(filename, kind, value) {
  const reports = []
  const handlers = configured.create({
    filename,
    options: [{ protectedPlugins: ['test-visual'] }],
    report: report => reports.push(report)
  })
  const source = { value }
  if (kind === 'CallExpression') {
    handlers[kind]?.({ callee: { type: 'Identifier', name: 'require' }, arguments: [source] })
  } else {
    handlers[kind]?.({ source })
  }
  return reports.length
}

test('blocks static aliases, relative paths, reexports, dynamic imports and require', () => {
  const host = 'D:/repo/src/app/example.tsx'
  for (const kind of ['ImportDeclaration', 'ExportNamedDeclaration', 'ExportAllDeclaration', 'ImportExpression', 'CallExpression']) {
    assert.equal(violations(host, kind, '@/plugins/test-visual/eye'), 1)
    assert.equal(violations(host, kind, '../plugins/test-visual/eye'), 1)
  }
})

test('permits public SDK, generic host modules, native existing integrations and plugin-local imports', () => {
  const host = 'D:/repo/src/app/example.tsx'
  for (const source of ['@hermes/plugin-sdk', '@/contrib/registry', '@/plugins/hermes-bots/data', './private']) {
    assert.equal(violations(host, 'ImportDeclaration', source), 0)
  }
  assert.equal(violations('D:/repo/src/plugins/test-visual/entry.tsx', 'ImportDeclaration', './view'), 0)
})

test('existing plugin fence blocks relative escape to host', () => {
  const reports = []
  const rule = plugin.rules['no-plugin-relative-escape']
  const handlers = rule.create({ filename: 'D:/repo/src/plugins/test-visual/entry.tsx', report: value => reports.push(value) })
  handlers.ImportDeclaration({ source: { value: '../../app/private' } })
  handlers.ImportDeclaration({ source: { value: './view' } })
  assert.equal(reports.length, 1)
})
