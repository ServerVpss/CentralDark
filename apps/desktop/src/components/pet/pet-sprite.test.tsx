import { act } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('@/store/pet', () => {
  const listeners = new Set<(state: string) => void>()

  return {
    $petState: {
      get: () => 'idle',
      listen: (callback: (state: string) => void) => {
        listeners.add(callback)

        return () => {
          listeners.delete(callback)
        }
      }
    }
  }
})

import { reactRoot } from '@/test/react-root'

import { installWindowStateBridge, setDocumentHidden, type WindowStateBridge } from '../../test/window-state'

import { PetSprite } from './pet-sprite'
import { petContourStarPositions } from './pet-star-geometry'

const INFO = {
  enabled: true,
  frameH: 16,
  frameW: 16,
  framesPerState: 2,
  loopMs: 120,
  scale: 1,
  spritesheetBase64: 'stub',
  stateRows: ['idle']
}

const mount = reactRoot()
let windowState: WindowStateBridge
let drawImage: ReturnType<typeof vi.fn>

function installRaf() {
  let nextId = 1
  const frames = new Map<number, FrameRequestCallback>()

  const request = vi.fn((callback: FrameRequestCallback) => {
    const id = nextId++
    frames.set(id, callback)

    return id
  })

  const cancel = vi.fn((id: number) => {
    frames.delete(id)
  })

  Object.defineProperty(window, 'requestAnimationFrame', { configurable: true, value: request })
  Object.defineProperty(window, 'cancelAnimationFrame', { configurable: true, value: cancel })

  return {
    cancel,
    pending: () => frames.size,
    request,
    runNext: (now: number) => {
      const next = frames.entries().next().value

      if (!next) {
        throw new Error('No pending RAF')
      }

      const [id, callback] = next
      frames.delete(id)
      callback(now)
    }
  }
}

describe('PetSprite RAF scheduling', () => {
  beforeEach(() => {
    ;(globalThis as typeof globalThis & { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true
    vi.useFakeTimers()
    setDocumentHidden(false)
    Object.defineProperty(window, 'devicePixelRatio', { configurable: true, value: 1 })
    vi.spyOn(document, 'hasFocus').mockReturnValue(true)
    windowState = installWindowStateBridge()
    vi.stubGlobal(
      'Image',
      class extends EventTarget {
        complete = true
        naturalWidth = 16
        src = ''
      } as unknown as typeof Image
    )
    drawImage = vi.fn()
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue({
      clearRect: vi.fn(),
      drawImage,
      imageSmoothingEnabled: false
    } as unknown as CanvasRenderingContext2D)
  })

  afterEach(() => {
    mount.unmount()
    vi.useRealTimers()
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
    setDocumentHidden(false)
    delete (window as unknown as { hermesDesktop?: unknown }).hermesDesktop
  })

  it('sleeps between visible sprite frames instead of chaining RAFs', () => {
    const raf = installRaf()

    mount.render(<PetSprite info={INFO} />)

    expect(raf.request).toHaveBeenCalledTimes(1)

    act(() => {
      raf.runNext(0)
    })

    expect(raf.request).toHaveBeenCalledTimes(1)
    expect(raf.pending()).toBe(0)
    expect(vi.getTimerCount()).toBe(1)

    act(() => {
      vi.advanceTimersByTime(60)
    })

    expect(raf.request).toHaveBeenCalledTimes(2)
  })

  it.each([12, 30])('plays all %i concrete row frames while retaining the original cadence', count => {
    const raf = installRaf()
    const info = { ...INFO, framesPerState: 6, framesByState: { run: 6 }, framesByRow: { running: count }, stateRows: ['idle', 'running'] }
    mount.render(<PetSprite info={info} stateOverride="run" />)
    act(() => raf.runNext(0))
    for (let frame = 1; frame <= count; frame++) {
      act(() => vi.advanceTimersByTime(20))
      act(() => raf.runNext(frame * 20))
    }
    expect(drawImage.mock.calls.map(call => call[1])).toEqual([...Array.from({ length: count }, (_, i) => i * 16), 0])
    expect(drawImage.mock.calls.every(call => call[2] === 16)).toBe(true)
  })


  it('renders ten independent decorative RGB stars only for Segredo', () => {
    installRaf()
    mount.render(<PetSprite info={{ ...INFO, slug: 'gojo-neon-segredo-candidato' }} />)
    const stars = Array.from(mount.container?.querySelectorAll<HTMLElement>('[data-pet-star]') ?? [])
    expect(stars).toHaveLength(10)
    expect(new Set(stars.map(star => star.style.animationDelay)).size).toBe(10)
    expect(mount.container?.querySelector('[data-pet-ambient-stars]')?.getAttribute('aria-hidden')).toBe('true')
    expect(mount.container?.querySelectorAll('canvas')).toHaveLength(1)
    mount.render(<PetSprite info={{ ...INFO, slug: 'gojo-neon-centraldark' }} />)
    expect(mount.container?.querySelectorAll('[data-pet-star]')).toHaveLength(0)
  })


  it('tracks the occupied silhouette rather than the empty sprite cell', () => {
    const w = 192, h = 208
    const sample = (dy: number) => {
      const pixels = new Uint8ClampedArray(w * h * 4)
      for (let y = 64 + dy; y < 146 + dy; y++) {
        for (let x = 38; x < 100; x++) pixels[(y * w + x) * 4 + 3] = 255
      }
      for (let y = 88 + dy; y < 138 + dy; y++) {
        for (let x = 121; x < 167; x++) pixels[(y * w + x) * 4 + 3] = 255
      }
      return pixels
    }
    const source = sample(0)
    const a = petContourStarPositions(source, w, h)
    const b = petContourStarPositions(sample(20), w, h)
    expect(a).toHaveLength(10)
    expect(b).toHaveLength(10)
    for (let i = 0; i < a.length; i++) {
      const p = a[i]
      expect(b[i]).toEqual({ x: p.x, y: p.y + 20 })
      let nearest = Infinity
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        if (source[(y * w + x) * 4 + 3]) nearest = Math.min(nearest, Math.hypot(x - p.x, y - p.y))
      }
      expect(nearest).toBeGreaterThanOrEqual(5.5)
      expect(nearest).toBeLessThanOrEqual(12)
      for (const q of a.slice(0, i)) expect(Math.hypot(p.x - q.x, p.y - q.y)).toBeGreaterThanOrEqual(13)
    }
    expect(petContourStarPositions(new Uint8ClampedArray(source.length), w, h)).toEqual([])
  })

  it('moves the rendered Segredo star field with the current frame geometry', () => {
    const w = 192, h = 208
    const mask = (dy: number) => {
      const rgba = new Uint8ClampedArray(w * h * 4)
      for (let y = 64 + dy; y < 146 + dy; y++) {
        for (let x = 38; x < 100; x++) rgba[(y * w + x) * 4 + 3] = 255
      }
      for (let y = 88 + dy; y < 138 + dy; y++) {
        for (let x = 121; x < 167; x++) rgba[(y * w + x) * 4 + 3] = 255
      }
      return { data: rgba }
    }
    const getImageData = vi.fn().mockReturnValueOnce(mask(0)).mockReturnValueOnce(mask(20))
    vi.mocked(HTMLCanvasElement.prototype.getContext).mockReturnValue({
      clearRect: vi.fn(), drawImage, getImageData
    } as unknown as CanvasRenderingContext2D)
    const raf = installRaf()
    mount.render(<PetSprite info={{ ...INFO, frameW: w, frameH: h, slug: 'gojo-neon-segredo-candidato' }} />)
    const field = mount.container?.querySelector<HTMLElement>('[data-pet-ambient-stars]')
    const stars = Array.from(field?.children ?? []) as HTMLElement[]
    act(() => raf.runNext(0))
    expect(field?.style.visibility).toBe('visible')
    const top = stars.map(star => parseFloat(star.style.top))
    expect(top.every(Number.isFinite)).toBe(true)
    act(() => vi.advanceTimersByTime(60))
    act(() => raf.runNext(60))
    for (let i = 0; i < stars.length; i++) {
      expect(parseFloat(stars[i].style.top) - top[i]).toBeCloseTo(100 * 20 / h, 3)
    }
    expect(getImageData).toHaveBeenCalledTimes(2)
    act(() => vi.advanceTimersByTime(60))
    act(() => raf.runNext(120))
    expect(getImageData).toHaveBeenCalledTimes(2)
  })

  it('uses a DPR-sized backing store while preserving the CSS footprint', () => {
    Object.defineProperty(window, 'devicePixelRatio', { configurable: true, value: 2 })
    const raf = installRaf()

    mount.render(<PetSprite info={INFO} />)

    const canvas = mount.container?.querySelector('canvas')

    expect(canvas).not.toBeNull()
    expect(canvas?.width).toBe(32)
    expect(canvas?.height).toBe(32)
    expect(canvas?.style.width).toBe('16px')
    expect(canvas?.style.height).toBe('16px')

    act(() => {
      raf.runNext(0)
    })

    expect(drawImage).toHaveBeenCalledWith(expect.anything(), 0, 0, 16, 16, 0, 0, 32, 32)
  })

  it('cancels pending RAF work while the Electron window is paused and resumes when visible', () => {
    const raf = installRaf()

    mount.render(<PetSprite info={INFO} />)

    expect(raf.request).toHaveBeenCalledTimes(1)

    act(() => {
      windowState.emit({ isMinimized: true, isVisible: false })
    })

    expect(raf.cancel).toHaveBeenCalledTimes(1)
    expect(raf.pending()).toBe(0)

    act(() => {
      windowState.emit({ isMinimized: false, isVisible: true })
    })

    expect(raf.request).toHaveBeenCalledTimes(2)
  })

  it('keeps animating while unfocused and leaves no work after unmount', () => {
    const raf = installRaf()

    mount.render(<PetSprite info={INFO} />)

    act(() => window.dispatchEvent(new Event('blur')))
    expect(raf.pending()).toBe(1)

    act(() => window.dispatchEvent(new Event('focus')))
    expect(raf.pending()).toBe(1)

    act(() => raf.runNext(0))
    expect(vi.getTimerCount()).toBe(1)

    mount.unmount()
    expect(raf.pending()).toBe(0)
    expect(vi.getTimerCount()).toBe(0)

    act(() => {
      vi.advanceTimersByTime(500)
      window.dispatchEvent(new Event('focus'))
    })
    expect(raf.pending()).toBe(0)
  })
})
