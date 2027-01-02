import assert from 'node:assert/strict'
import { EventEmitter } from 'node:events'

import { test } from 'vitest'

import { keepWindowsAppTitle } from './app-window-title'
import { loadRendererLoadErrorPage, RELOAD_REQUEST_TITLE } from './renderer-load-error-page'

function windowFixture() {
  const events = new EventEmitter()
  const webContents = new EventEmitter()
  const loads: string[] = []
  let title = ''

  return {
    webContents,
    loads,
    setTitle(value: string) {
      title = value
    },
    getTitle: () => title,
    on(event: 'page-title-updated', listener: (event: { preventDefault(): void }) => void) {
      events.on(event, listener)
    },
    loadURL: async (url: string) => {
      loads.push(url)
    },
    pageTitle(value: string) {
      const event = {
        defaultPrevented: false,
        preventDefault() {
          this.defaultPrevented = true
        }
      }

      webContents.emit('page-title-updated', event, value)
      events.emit('page-title-updated', event, value, true)
      if (!event.defaultPrevented) {
        title = value
      }
      return event
    }
  }
}

test('the Windows caption stays CENTRAL DARK across renderer title changes', () => {
  const window = windowFixture()
  let observed = 0
  window.on('page-title-updated', () => {
    observed += 1
  })
  keepWindowsAppTitle(window)

  assert.equal(window.getTitle(), 'CENTRAL DARK')
  for (const title of ['Hermes', 'CENTRALDARK \u00b7 OS', 'A session title']) {
    assert.equal(window.pageTitle(title).defaultPrevented, true)
    assert.equal(window.getTitle(), 'CENTRAL DARK')
  }
  assert.equal(observed, 3)
})

test('keeping the Windows caption preserves native error-page Reload on every attempt', async () => {
  const window = windowFixture()
  const reloadUrl = 'file:///C:/Hermes%20Agent/dist/index.html'
  keepWindowsAppTitle(window)
  await loadRendererLoadErrorPage(window, { errorDescription: 'renderer unavailable', reloadUrl })

  assert.equal(window.loads.length, 1)
  assert.ok(window.loads[0].startsWith('data:text/html;charset=utf-8,'))
  for (let attempt = 1; attempt <= 2; attempt += 1) {
    assert.equal(window.pageTitle(`${RELOAD_REQUEST_TITLE}${attempt}`).defaultPrevented, true)
    assert.equal(window.getTitle(), 'CENTRAL DARK')
    assert.deepEqual(window.loads.slice(1), Array(attempt).fill(reloadUrl))
  }
})
