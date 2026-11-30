import { invoke } from '@tauri-apps/api/core'
import { useEffect, useRef, useState, type RefObject } from 'react'

import './game-cursor.css'

const NATIVE_TARGETS = '[data-native-cursor], [data-tauri-drag-region]'
const DEFAULT_DEV_SHEET = '/centraldark-local/ragnarok-cursor/cursors-runtime-sheet.png'

interface NativeCursorAsset {
  png: number[]
  frameWidth: number
  frameHeight: number
  sheetWidth: number
  frameMs: number
  sequence: number[]
}

interface CursorAsset {
  url: string
  frameWidth: number
  frameHeight: number
  sheetWidth: number
  frameMs: number
  sequence: number[]
  revoke: boolean
}

async function loadCursorAsset(): Promise<CursorAsset | null> {
  if ('__TAURI_INTERNALS__' in window) {
    try {
      const asset = await invoke<NativeCursorAsset>('get_ragnarok_cursor_asset')
      const url = URL.createObjectURL(new Blob([new Uint8Array(asset.png)], { type: 'image/png' }))
      return { ...asset, url, revoke: true }
    } catch {
      return null
    }
  }

  try {
    const response = await fetch(DEFAULT_DEV_SHEET, { cache: 'no-store' })
    if (!response.ok) {return null}
    const blob = await response.blob()
    const url = URL.createObjectURL(blob)
    return {
      url,
      frameWidth: 50,
      frameHeight: 50,
      sheetWidth: 2200,
      frameMs: 100,
      sequence: [0, 1, 2, 3, 4, 5, 0, 0, 0, 0, 0],
      revoke: true
    }
  } catch {
    return null
  }
}

export function GameCursor({ surface, viewKey }: {
  surface: RefObject<HTMLElement | null>
  viewKey: string
}) {
  const cursorRef = useRef<HTMLSpanElement>(null)
  const frameRef = useRef<HTMLSpanElement>(null)
  const rafRef = useRef(0)
  const startRef = useRef(0)
  const lastFrameRef = useRef(-1)
  const [asset, setAsset] = useState<CursorAsset | null>(null)

  useEffect(() => {
    let disposed = false
    let loaded: CursorAsset | null = null
    void loadCursorAsset().then(result => {
      if (disposed) {
        if (result?.revoke) {URL.revokeObjectURL(result.url)}
        return
      }
      loaded = result
      setAsset(result)
    })
    return () => {
      disposed = true
      if (loaded?.revoke) {URL.revokeObjectURL(loaded.url)}
    }
  }, [])

  useEffect(() => {
    const root = surface.current
    const cursor = cursorRef.current
    const frame = frameRef.current
    if (!root || !cursor || !frame || !asset) {return}

    frame.style.width = asset.frameWidth + 'px'
    frame.style.height = asset.frameHeight + 'px'
    frame.style.backgroundImage = 'url("' + asset.url + '")'
    frame.style.backgroundSize = asset.sheetWidth + 'px ' + asset.frameHeight + 'px'
    cursor.style.width = asset.frameWidth + 'px'
    cursor.style.height = asset.frameHeight + 'px'

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
    const contrast = window.matchMedia('(forced-colors: active)')

    const stopAnimation = () => {
      if (rafRef.current) {cancelAnimationFrame(rafRef.current)}
      rafRef.current = 0
      startRef.current = 0
      lastFrameRef.current = -1
      frame.style.backgroundPosition = '0px 0px'
    }

    const animate = (now: number) => {
      if (!startRef.current) {startRef.current = now}
      const slot = Math.floor((now - startRef.current) / asset.frameMs) % asset.sequence.length
      const index = reduced.matches ? 0 : asset.sequence[slot]
      if (index !== lastFrameRef.current) {
        lastFrameRef.current = index
        frame.style.backgroundPosition = (-index * asset.frameWidth) + 'px 0px'
      }
      rafRef.current = requestAnimationFrame(animate)
    }

    const show = () => {
      cursor.hidden = false
      root.dataset.gameCursor = 'ragnarok'
      if (!rafRef.current) {rafRef.current = requestAnimationFrame(animate)}
    }

    const hide = () => {
      cursor.hidden = true
      delete root.dataset.gameCursor
      stopAnimation()
    }

    const draw = (event: PointerEvent) => {
      const target = event.target
      if (event.pointerType !== 'mouse' || contrast.matches || document.hidden ||
        !(target instanceof Element) || !root.contains(target) ||
        target.closest(NATIVE_TARGETS) || (event.buttons & 2) !== 0) {
        hide()
        return
      }
      // CursorManager do Ragnarok posiciona o container 50x50 exatamente em
      // pageX/pageY no cursor DEFAULT (startX/startY = 0/0).
      cursor.style.transform = 'translate3d(' + event.clientX + 'px,' + event.clientY + 'px,0)'
      show()
    }

    const accessibilityChange = () => {
      if (contrast.matches) {hide()}
      else if (!cursor.hidden && !rafRef.current) {rafRef.current = requestAnimationFrame(animate)}
    }

    const events = ['pointerover', 'pointermove', 'pointerdown', 'pointerup'] as const
    for (const event of events) {root.addEventListener(event, draw, { passive: true })}
    root.addEventListener('pointerleave', hide)
    root.addEventListener('pointercancel', hide)
    window.addEventListener('blur', hide)
    document.addEventListener('visibilitychange', hide)
    reduced.addEventListener('change', accessibilityChange)
    contrast.addEventListener('change', accessibilityChange)
    hide()

    return () => {
      for (const event of events) {root.removeEventListener(event, draw)}
      root.removeEventListener('pointerleave', hide)
      root.removeEventListener('pointercancel', hide)
      window.removeEventListener('blur', hide)
      document.removeEventListener('visibilitychange', hide)
      reduced.removeEventListener('change', accessibilityChange)
      contrast.removeEventListener('change', accessibilityChange)
      hide()
      frame.style.backgroundImage = ''
    }
  }, [asset, surface, viewKey])

  if (!asset) {return null}

  return (
    <span aria-hidden="true" className="centraldark-game-cursor" hidden ref={cursorRef}>
      <span className="centraldark-ragnarok-cursor-frame" ref={frameRef} />
    </span>
  )
}
