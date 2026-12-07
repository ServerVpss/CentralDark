// Regression checks for projections of the existing Core response.
// No installer operation or network request is performed by these tests.
import test from 'node:test'
import assert from 'node:assert/strict'
import { forjaViews, projectForjaOutput } from '../src/lib/forja-menu.ts'

test('all sixteen groups have unique, nonempty menu entries', () => {
  for (let section = 1; section <= 16; section++) {
    const entries = forjaViews(section)
    assert.ok(entries.length > 0)
    assert.equal(entries[0].id, 'complete')
    assert.equal(new Set(entries.map(entry => entry.id)).size, entries.length)
    assert.ok(entries.every(entry => entry.title && entry.description))
  }
})

test('conversation and reconciliation retain explicit confirmation actions', () => {
  for (const section of [7, 15]) {
    assert.equal(forjaViews(section).length, 1)
    assert.match(forjaViews(section)[0].description, /confirmação/i)
  }
})

test('web MCP discovery is not presented as native execution', () => {
  assert.equal(forjaViews(13, true).length, 1)
  assert.match(forjaViews(13, true)[0].description, /não execução remota/)
})

test('complete view keeps the original response byte-for-byte', () => {
  const sample = 'HOST=forja\r\n  error: detail\r\n'
  for (let section = 1; section <= 16; section++) {
    assert.equal(projectForjaOutput(sample, section, 'complete'), sample)
  }
})

test('Git views show observations, not guessed values', () => {
  const sample = 'WORKSPACE=/data/CentralDark\nBRANCH=main\nHEAD=abc123\nALTERACOES_TRACKED=2\nGH_LINUX=UNKNOWN'
  assert.equal(projectForjaOutput(sample, 10, 'branch'), 'BRANCH=main')
  assert.equal(projectForjaOutput(sample, 10, 'head'), 'HEAD=abc123')
  assert.equal(projectForjaOutput(sample, 10, 'changes'), 'ALTERACOES_TRACKED=2')
  assert.equal(projectForjaOutput('SOURCE=UNKNOWN: checkout nao localizado', 10, 'head'), 'SOURCE=UNKNOWN: checkout nao localizado')
  assert.match(projectForjaOutput('no data', 10, 'head'), /ausência de informação não comprova falha/)
})

test('monitor preserves multi-line samples without unrelated blocks', () => {
  const sample = [
    'HOST=forja', 'KERNEL=linux', 'CPU=example',
    'MEMORIA:', 'Mem: 11Gi 2Gi', 'Swap: 3Gi 0B',
    'DISCO:', '/dev/sdd 433G', 'PROCESSOS TOP CPU:', '42 node',
    'SERVICOS ATIVOS:', 'ssh.service', 'UKUI_SYSTEM_MONITOR=/usr/bin/ukui-system-monitor'
  ].join('\n')
  assert.equal(projectForjaOutput(sample, 11, 'memory'), 'MEMORIA:\nMem: 11Gi 2Gi\nSwap: 3Gi 0B')
  assert.equal(projectForjaOutput(sample, 11, 'disk'), 'DISCO:\n/dev/sdd 433G')
  assert.equal(projectForjaOutput(sample, 11, 'processes'), 'PROCESSOS TOP CPU:\n42 node')
  assert.equal(projectForjaOutput(sample, 11, 'services'), 'SERVICOS ATIVOS:\nssh.service')
})

test('semaphore and toolchain keep observed values and states', () => {
  assert.equal(projectForjaOutput('Versão principal: SHA abc\nAlinhados: 3\nPendentes: 1', 14, 'revisions'), 'Versão principal: SHA abc')
  assert.equal(projectForjaOutput('FORJA_DEPS_NODE=v26\nFORJA_DEPS_RUST=UNKNOWN\nFORJA_DEPS_WEBKIT=present', 16, 'tools'), 'FORJA_DEPS_NODE=v26\nFORJA_DEPS_RUST=UNKNOWN')
})
