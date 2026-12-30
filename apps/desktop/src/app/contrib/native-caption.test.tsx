// @vitest-environment jsdom
import { act, cleanup, render } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { nativeCaptionAtEdge, useNativeCaptionHost, watchNativeCaption } from './native-caption'

const marker = 'data-cd-native-caption'
afterEach(cleanup)

function Frame({ show = true, enabled = true }: { show?: boolean; enabled?: boolean }) {
  const ref = useNativeCaptionHost(enabled)
  return (
    <div data-plugin-page="" ref={ref}>
      <div>{show && <section className="cdos-followup-preview" />}</div>
    </div>
  )
}
function Host({ show = true, enabled = true }: { show?: boolean; enabled?: boolean }) {
  return (
    <div data-tree-group="workspace" data-window-end="" data-window-top="" data-zone-page="">
      <Frame enabled={enabled} show={show} />
    </div>
  )
}

describe('CentralDark native caption placement', () => {
  it('tracks page mounting, edge and header changes and clears on unmount', async () => {
    const view = render(<Host show={false} />)
    const zone = view.container.querySelector<HTMLElement>('[data-tree-group]')!
    const root = document.documentElement
    expect(root.hasAttribute(marker)).toBe(false)
    await act(async () => {
      view.rerender(<Host />)
    })
    expect(root.hasAttribute(marker)).toBe(true)
    await act(async () => {
      zone.removeAttribute('data-window-end')
    })
    expect(root.hasAttribute(marker)).toBe(false)
    await act(async () => {
      zone.setAttribute('data-window-end', '')
    })
    expect(root.hasAttribute(marker)).toBe(true)
    await act(async () => {
      zone.setAttribute('data-zone-header', '')
    })
    expect(root.hasAttribute(marker)).toBe(false)
    await act(async () => {
      zone.removeAttribute('data-zone-header')
    })
    expect(root.hasAttribute(marker)).toBe(true)
    view.unmount()
    expect(root.hasAttribute(marker)).toBe(false)
  })

  it('preserves another mounted holder and ignores other plugins', () => {
    const first = render(<Host />)
    const second = render(<Host />)
    render(<Host enabled={false} />)
    first.unmount()
    expect(document.documentElement.hasAttribute(marker)).toBe(true)
    second.unmount()
    expect(document.documentElement.hasAttribute(marker)).toBe(false)
  })

  it('observes placement and direct page mounting, not chat mutations', async () => {
    const view = render(
      <div>
        <div data-pane-host="a" data-window-end="">
          <div data-plugin-page="">
            <div>
              <main className="cdos-agent-bridge">
                <p />
              </main>
            </div>
          </div>
        </div>
        <div data-pane-host="b" />
      </div>
    )
    const host = view.container.querySelector<HTMLElement>('[data-plugin-page]')!
    const other = view.container.querySelector<HTMLElement>('[data-pane-host="b"]')!
    const page = host.querySelector<HTMLElement>('main')!
    const changed = vi.fn()
    const stop = watchNativeCaption(host, changed)
    try {
      expect(nativeCaptionAtEdge(host)).toBe(true)
      expect(changed).toHaveBeenLastCalledWith(true)
      await act(async () => {
        page.querySelector('p')!.textContent = 'new chat content'
      })
      expect(changed).toHaveBeenCalledTimes(1)
      await act(async () => {
        other.append(host)
      })
      expect(changed).toHaveBeenLastCalledWith(false)
      await act(async () => {
        other.setAttribute('data-window-end', '')
      })
      expect(changed).toHaveBeenLastCalledWith(true)
      const inner = page.parentElement!
      await act(async () => {
        page.remove()
      })
      expect(changed).toHaveBeenLastCalledWith(false)
      await act(async () => {
        inner.append(page)
      })
      expect(changed).toHaveBeenLastCalledWith(true)
      stop()
      await act(async () => {
        other.removeAttribute('data-window-end')
      })
      expect(changed).toHaveBeenCalledTimes(5)
    } finally {
      stop()
      view.container.querySelector('[data-pane-host="a"]')!.append(host)
    }
  })
})
