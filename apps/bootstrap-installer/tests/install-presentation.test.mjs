import test from 'node:test'
import assert from 'node:assert/strict'
import { formatStageTitle, formatFailureMessage } from '../src/lib/format.ts'

test('native Windows/Linux and update labels are localized without changing stage IDs', () => {
  const titles = [
    'System prerequisites', 'Download Hermes Agent', 'Create Python environment',
    'Install Python dependencies', 'Prepare config and skills', 'Install command and app + desktop',
    'Install command and app', 'Configure API keys and settings', 'Configure gateway service',
    'Build desktop app', 'Finish install', 'Preparing to update', 'Downloading the latest version',
    'Rebuilding the desktop app', 'Installing the update', 'System packages', 'Python environment',
    'Hermes repository', 'Python dependencies', 'Node runtime', 'Desktop app'
  ]
  for (const title of titles) {
    assert.notEqual(formatStageTitle(title), title)
  }
  assert.equal(formatStageTitle('Download Hermes Agent'), 'Baixar CentralDark · OS')
  assert.equal(formatStageTitle('uv'), 'uv')
  assert.equal(formatStageTitle('future stage'), 'future stage')
  assert.equal(formatStageTitle('__proto__'), '__proto__')
})

test('stash failure is localized and preserves the original checkout path', () => {
  const path = 'C:/Users/Administrador/AppData/Local/hermes/hermes-agent'
  const error = `could not stash local changes in ${path}; commit or move them aside, then rerun`
  const message = formatFailureMessage(error, false)
  assert.ok(message.includes(path))
  assert.match(message, /Não foi possível guardar as alterações locais/)
  assert.match(message, /commit/)
})

test('cancelled, missing and unknown errors have honest Portuguese summaries', () => {
  assert.equal(formatFailureMessage('Install cancelled.', false), 'Instalação cancelada.')
  assert.equal(formatFailureMessage('Update cancelled.', true), 'Atualização cancelada.')
  assert.equal(formatFailureMessage(null, false), 'Ocorreu um erro durante a instalação.')
  assert.equal(formatFailureMessage('unexpected detail', true), 'Ocorreu um erro durante a atualização.')
})
