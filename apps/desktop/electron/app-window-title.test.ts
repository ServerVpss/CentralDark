import assert from 'node:assert/strict'
import { EventEmitter } from 'node:events'

import { test } from 'vitest'

import {
  createAppWindowPresentation,
  isAppPresentationUrl,
  keepWindowsAppTitle,
  NATIVE_APP_PRESENTATION,
  parseAppPresentation
} from './app-window-title'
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
    isDestroyed: () => false,
    once: (event: 'closed', listener: () => void) => events.once(event, listener),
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

test('the native Windows caption stays Hermes across unexpected renderer titles', () => {
  const window = windowFixture()
  let observed = 0
  window.on('page-title-updated', () => {
    observed += 1
  })
  keepWindowsAppTitle(window)

  assert.equal(window.getTitle(), 'Hermes')
  for (const title of ['Hermes', 'CENTRALDARK \u00b7 OS', 'A session title']) {
    assert.equal(window.pageTitle(title).defaultPrevented, true)
    assert.equal(window.getTitle(), 'Hermes')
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
    assert.equal(window.getTitle(), 'Hermes')
    assert.deepEqual(window.loads.slice(1), Array(attempt).fill(reloadUrl))
  }
})

test('changes current and future app captions, then returns to the native defaults', () => {
  const controller = createAppWindowPresentation()
  const first = windowFixture()
  controller.register(first, true)
  assert.equal(first.getTitle(), 'Hermes')
  assert.equal(
    controller.update({ title: 'Product Shell', trayOpenLabel: 'Open Shell', trayQuitLabel: 'Quit Shell' }),
    true
  )
  assert.equal(first.getTitle(), 'Product Shell')
  const second = windowFixture()
  controller.register(second, true)
  assert.equal(second.getTitle(), 'Product Shell')
  assert.equal(controller.update({}), true)
  assert.equal(first.getTitle(), 'Hermes')
  assert.equal(second.getTitle(), 'Hermes')
  assert.deepEqual(controller.current(), NATIVE_APP_PRESENTATION)
  assert.equal(controller.update({ title: 'Product Shell' }), true)
  assert.equal(first.getTitle(), 'Product Shell')
})

test('rejects malformed presentation and non-app documents', () => {
  assert.equal(parseAppPresentation(null), null)
  assert.equal(parseAppPresentation({ title: 'x'.repeat(81) }), null)
  assert.equal(parseAppPresentation({ trayQuitLabel: '\nInjected' }), null)
  assert.equal(parseAppPresentation({ title: 123 }), null)
  assert.deepEqual(parseAppPresentation({}), NATIVE_APP_PRESENTATION)
  assert.equal(isAppPresentationUrl('http://127.0.0.1:5173/#/chat', 'http://127.0.0.1:5173/'), true)
  assert.equal(isAppPresentationUrl('http://evil.test:5173/', 'http://127.0.0.1:5173/'), false)
  assert.equal(isAppPresentationUrl('data:text/html,fail', 'file:///C:/app/index.html'), false)
  assert.equal(isAppPresentationUrl('file:///C:/app/index.html#/', 'file:///C:/app/index.html'), true)
  assert.equal(isAppPresentationUrl('file:///C:/other/index.html', 'file:///C:/app/index.html'), false)
})
