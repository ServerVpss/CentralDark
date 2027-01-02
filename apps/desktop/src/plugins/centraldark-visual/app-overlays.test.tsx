// @vitest-environment jsdom
/* #OBSERVACOES#
 * @owner: centraldark-visual
 * @doc_ref: apps/desktop/src/plugins/centraldark-visual/README.md
 * @last_updated: 2027-01-02T10:10:00.493Z
 * @escopo: Identidade, sidebar, ROV, cursor e mascote
 * @implementado: Marca, menus, 20 receitas e cursor preservados; preview fixo retirado.
 * @pendente: Aceite visual integral do pacote não concluído.
 * @estado: revisão do recorte comprovado; candidato local, sem publicação.
 * @next_cursor: concluir regressão e conferir checkpoint HERMES-CORE.
 */
import { act, cleanup, render, waitFor } from '@testing-library/react'
import { StrictMode } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { Slot } from '@/contrib/react/slot'
import { registry } from '@/contrib/registry'
import { APP_OVERLAY_AREAS } from '@/sdk/app-overlays'

import { RagnarokCursor } from './cursor/components/RagnarokCursor'

vi.mock('@hermes/plugin-sdk', async () => ({
  useNativeVisualRest: (await import('@/sdk/native-view-rest')).useNativeVisualRest,
  useViewedInterval: (await import('@/hooks/use-viewed-interval')).useViewedInterval
}))

const disposers: (() => void)[] = []
const readyClass = 'cd-ragnarok-ready'

function registerCursor() {
  const dispose = registry.register({ id: 'test:cursor', area: APP_OVERLAY_AREAS.all, source: 'plugin:test', render: () => <RagnarokCursor scope="body" /> })
  disposers.push(dispose)
  return dispose
}


// The real cursor owns document-wide focus and body styles, outside the render container.
function mockCursorBitmap() {
  const decode = vi.fn<() => Promise<void>>().mockResolvedValue(undefined)
  vi.stubGlobal('Image', class { src = ''; decode = decode })
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue({ drawImage: vi.fn(), imageSmoothingEnabled: true } as unknown as CanvasRenderingContext2D)
  vi.spyOn(HTMLCanvasElement.prototype, 'toDataURL').mockReturnValue('data:image/png;base64,AA==')
  vi.spyOn(window.document, 'hasFocus').mockReturnValue(true)
  return decode
}

function assertCursorOff() {
  expect(window.document.body.classList.contains(readyClass)).toBe(false)
  expect(window.document.body.style.getPropertyValue('--cd-ragnarok-arrow')).toBe('')
  expect(window.document.body.style.getPropertyValue('--cd-ragnarok-hand')).toBe('')
}

afterEach(() => {
  cleanup()
  disposers.splice(0).forEach(dispose => dispose())
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

describe('CentralDark renderer overlay lifetime', () => {
  it('mounts, removes and remounts the real cursor with clean body state', async () => {
    mockCursorBitmap()
    render(<StrictMode><Slot area={APP_OVERLAY_AREAS.all} /></StrictMode>)
    assertCursorOff()
    let stop!: () => void
    act(() => { stop = registerCursor() })
    await waitFor(() => expect(window.document.body.classList.contains(readyClass)).toBe(true))
    expect(window.document.body.style.getPropertyValue('--cd-ragnarok-arrow')).toContain('url(')
    expect(window.document.body.style.getPropertyValue('--cd-ragnarok-hand')).toContain('url(')
    act(() => stop())
    assertCursorOff()
    act(() => { stop = registerCursor() })
    await waitFor(() => expect(window.document.body.classList.contains(readyClass)).toBe(true))
    act(() => stop())
    assertCursorOff()
  })

  it('does not write body state if disabled before image decode completes', async () => {
    const decode = mockCursorBitmap()
    let release!: () => void
    const pending = new Promise<void>(resolve => { release = resolve })
    decode.mockReturnValue(pending)
    render(<Slot area={APP_OVERLAY_AREAS.all} />)
    let stop!: () => void
    act(() => { stop = registerCursor() })
    act(() => stop())
    await act(async () => { release(); await pending })
    assertCursorOff()
  })

  it('does not mount a decorative second mascot alongside the native pet', () => {
    const view = render(<><div data-slot="floating-pet" /><Slot area={APP_OVERLAY_AREAS.all} /></>)
    expect(view.container.querySelectorAll('[data-slot="floating-pet"]')).toHaveLength(1)
    expect(view.container.querySelector('.cdv-mascot-preview')).toBeNull()
  })
})
