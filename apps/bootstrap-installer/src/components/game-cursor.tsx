import './game-cursor.css'

import { invoke } from '@tauri-apps/api/core'
import { type RefObject, useEffect, useRef, useState } from 'react'

const NATIVE_TARGETS = '[data-native-cursor], [data-tauri-drag-region], textarea, select, input:not([type="button"]):not([type="submit"]):not([type="reset"]):not([type="checkbox"]):not([type="radio"]), [contenteditable]:not([contenteditable="false"]), [role="textbox"], [role="slider"], :disabled, [aria-disabled="true"]'
const CLICK_TARGETS = 'button, a[href], summary, [role="button"], [role="link"], [role="menuitem"], [role="tab"], [role="option"], input[type="button"], input[type="submit"], input[type="reset"], input[type="checkbox"], input[type="radio"], label[for]'
// Original local ACT CLICK action: three slots, 100ms base × default 2.
// The game's compiled sheet maps the slots to 13, 14, 14.
const CLICK_SEQUENCE = [13, 14, 14] as const
const CLICK_FRAME_MS = 200
type Pose = 'arrow' | 'hand' | 'pressed'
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

    if (blob.type !== 'image/png' || blob.size !== 15882) {return null}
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

    let pose: Pose = 'arrow'

    const paintFrame = (index: number) => {
      if (index === lastFrameRef.current) {return}
      lastFrameRef.current = index
      frame.style.backgroundPosition = (-index * asset.frameWidth) + 'px 0px'
    }

    const stopAnimation = () => {
      if (rafRef.current) {cancelAnimationFrame(rafRef.current)}
      rafRef.current = 0
      startRef.current = 0
      lastFrameRef.current = -1
      pose = 'arrow'
      delete cursor.dataset.pose
      frame.style.backgroundPosition = '0px 0px'
    }

    const animate = (now: number) => {
      if (!startRef.current) {startRef.current = now}
      const sequence = pose === 'arrow' ? asset.sequence : CLICK_SEQUENCE
      const slot = Math.floor((now - startRef.current) / (pose === 'arrow' ? asset.frameMs : CLICK_FRAME_MS)) % sequence.length
      paintFrame(pose === 'pressed' ? 14 : reduced.matches ? sequence[0] : sequence[slot])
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

      const action = Boolean(target.closest(CLICK_TARGETS))
      const nextPose: Pose = action ? ((event.buttons & 1) !== 0 ? 'pressed' : 'hand') : 'arrow'

      if (pose !== nextPose || cursor.hidden) {
        pose = nextPose
        cursor.dataset.pose = pose
        startRef.current = 0
        paintFrame(pose === 'arrow' ? asset.sequence[0] : pose === 'pressed' ? 14 : CLICK_SEQUENCE[0])
      }

      // Both DEFAULT and CLICK use the original (0,0) hotspot.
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
    root.addEventListener('contextmenu', hide)
    window.addEventListener('keydown', hide)
    window.addEventListener('blur', hide)
    document.addEventListener('visibilitychange', hide)
    reduced.addEventListener('change', accessibilityChange)
    contrast.addEventListener('change', accessibilityChange)
    hide()

    return () => {
      for (const event of events) {root.removeEventListener(event, draw)}
      root.removeEventListener('pointerleave', hide)
      root.removeEventListener('pointercancel', hide)
      root.removeEventListener('contextmenu', hide)
      window.removeEventListener('keydown', hide)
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
