// @vitest-environment jsdom
import { act, cleanup, renderHook } from '@testing-library/react'
import { type ReactNode } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { PaneVisibleContext } from '@/components/pane-shell/pane-visibility'
import { useNativeVisualRest } from '@/sdk/native-view-rest'

import { useRestingFrame } from './native-visual-rest'

const attr = 'data-renderer-animations-paused'
afterEach(() => {
  cleanup()
  document.documentElement.removeAttribute(attr)
  vi.restoreAllMocks()
})
describe('CentralDark native rest adapter', () => {
  it('follows the native window pause marker even when document.hidden is false', async () => {
    vi.spyOn(document, 'hidden', 'get').mockReturnValue(false)
    const { result } = renderHook(() => useNativeVisualRest())
    expect(result.current).toBe(false)
    await act(async () => {
      document.documentElement.setAttribute(attr, '')
      await Promise.resolve()
    })
    expect(result.current).toBe(true)
    await act(async () => {
      document.documentElement.removeAttribute(attr)
      await Promise.resolve()
    })
    expect(result.current).toBe(false)
  })
  it('rests an inactive kept-alive pane without hiding the whole window', () => {
    vi.spyOn(document, 'hidden', 'get').mockReturnValue(false)
    const wrapper = ({ children }: { children: ReactNode }) => (
      <PaneVisibleContext.Provider value={false}>{children}</PaneVisibleContext.Provider>
    )
    const { result } = renderHook(() => useNativeVisualRest(), { wrapper })
    expect(result.current).toBe(true)
  })
  it('relays only the native boolean to the already owned opaque frame', async () => {
    vi.spyOn(document, 'hidden', 'get').mockReturnValue(false)
    const postMessage = vi.fn()
    const frame = { current: { contentWindow: { postMessage } } as unknown as HTMLIFrameElement }
    const { result } = renderHook(() => useRestingFrame(frame))
    expect(postMessage).toHaveBeenLastCalledWith({ type: 'centraldark:visual-rest', paused: false }, '*')
    await act(async () => {
      document.documentElement.setAttribute(attr, '')
      await Promise.resolve()
    })
    expect(postMessage).toHaveBeenLastCalledWith({ type: 'centraldark:visual-rest', paused: true }, '*')
    await act(async () => {
      document.documentElement.removeAttribute(attr)
      await Promise.resolve()
    })
    expect(postMessage).toHaveBeenLastCalledWith({ type: 'centraldark:visual-rest', paused: false }, '*')
    result.current()
    expect(postMessage).toHaveBeenLastCalledWith({ type: 'centraldark:visual-rest', paused: false }, '*')
  })
})
