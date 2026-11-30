import { useEffect, useRef, type RefObject } from 'react'

import './game-cursor.css'

// The pointer remains owned by the OS. Only its visual representation is
// replaced in the installer content. Original CentralDark vector frames;
// no game assets, native hooks, click injection or extra render loop.
const NATIVE_TARGETS = 'input:not([type="button"]):not([type="submit"]):not([type="reset"]), textarea, select, [contenteditable]:not([contenteditable="false"]), [role="textbox"], [role="slider"], [aria-disabled="true"], :disabled, [data-native-cursor], [data-tauri-drag-region]'
const ACTION_TARGETS = 'button, a[href], [role="button"], [role="link"], summary, input[type="button"], input[type="submit"], input[type="reset"]'

export function GameCursor({ surface, viewKey }: {
  surface: RefObject<HTMLElement | null>
  viewKey: string
}) {
  const sprite = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    const root = surface.current
    const cursor = sprite.current
    if (!root || !cursor) {return}

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
    const contrast = window.matchMedia('(forced-colors: active)')
    const hide = () => {
      cursor.hidden = true
      delete root.dataset.gameCursor
      delete cursor.dataset.pose
      delete cursor.dataset.pressed
    }

    const draw = (event: PointerEvent) => {
      const target = event.target
      if (event.pointerType !== 'mouse' || reduced.matches || contrast.matches ||
        document.hidden || !(target instanceof Element) || !root.contains(target) ||
        target.closest(NATIVE_TARGETS) || (event.buttons & 2) !== 0) {
        hide()
        return
      }
      // Preserve the native selection cursor during a drag on text/content.
      const action = Boolean(target.closest(ACTION_TARGETS))
      if (!action && ((event.buttons & 1) !== 0 || window.getSelection()?.type === 'Range')) {
        hide()
        return
      }
      // Fixed viewport coordinates: both sprite poses share the (3,3) hotspot.
      // No React setState on motion, no synthetic pointer events.
      cursor.style.transform = 'translate3d(' + (event.clientX - 3) + 'px,' + (event.clientY - 3) + 'px,0)'
      const pose = action ? 'hand' : 'arrow'
      if (cursor.dataset.pose !== pose) {cursor.dataset.pose = pose}
      const pressed = action && (event.buttons & 1) !== 0 ? 'yes' : 'no'
      if (cursor.dataset.pressed !== pressed) {cursor.dataset.pressed = pressed}
      cursor.hidden = false
      if (root.dataset.gameCursor !== 'active') {root.dataset.gameCursor = 'active'}
    }

    const accessibilityChange = () => {
      if (reduced.matches || contrast.matches) {hide()}
    }
    const events = ['pointerover', 'pointermove', 'pointerdown', 'pointerup'] as const
    for (const event of events) {root.addEventListener(event, draw, { passive: true })}
    root.addEventListener('pointerleave', hide)
    root.addEventListener('pointercancel', hide)
    root.addEventListener('contextmenu', hide)
    window.addEventListener('blur', hide)
    window.addEventListener('keydown', hide)
    document.addEventListener('visibilitychange', hide)
    reduced.addEventListener('change', accessibilityChange)
    contrast.addEventListener('change', accessibilityChange)
    hide()

    return () => {
      for (const event of events) {root.removeEventListener(event, draw)}
      root.removeEventListener('pointerleave', hide)
      root.removeEventListener('pointercancel', hide)
      root.removeEventListener('contextmenu', hide)
      window.removeEventListener('blur', hide)
      window.removeEventListener('keydown', hide)
      document.removeEventListener('visibilitychange', hide)
      reduced.removeEventListener('change', accessibilityChange)
      contrast.removeEventListener('change', accessibilityChange)
      hide()
    }
  }, [surface, viewKey])

  return (
    <span aria-hidden="true" className="centraldark-game-cursor" hidden ref={sprite}>
      <svg className="centraldark-cursor-orbit" viewBox="0 0 32 32" fill="none">
        <g className="centraldark-cursor-orbit-rotor">
          <circle cx="16" cy="16" r="13.2" stroke="#6f5418" strokeWidth="1" opacity=".55" />
          <path d="M16 1.7V5.4M16 26.6V30.3M1.7 16H5.4M26.6 16H30.3" stroke="#f0c351" strokeWidth="1.6" strokeLinecap="round" />
          <path d="M5.8 5.8L8.4 8.4M23.6 23.6L26.2 26.2M26.2 5.8L23.6 8.4M8.4 23.6L5.8 26.2" stroke="#c38a23" strokeWidth="1.1" strokeLinecap="round" />
          <path d="M16 2.8A13.2 13.2 0 0 1 25.35 6.65" stroke="#fff1b6" strokeWidth="2.2" strokeLinecap="round" />
        </g>
      </svg>
      <svg className="centraldark-cursor-arrow" viewBox="0 0 32 32" fill="none" shapeRendering="crispEdges">
        <path d="M3 3V25L9 19L14 29L19 26L14 17H23Z" fill="#0b0e13" stroke="#0b0e13" strokeWidth="3" strokeLinejoin="miter" />
        <path d="M3 3V25L9 19L14 29L19 26L14 17H23Z" fill="#d4a339" stroke="#f9e4a3" strokeWidth="1.5" />
        <path className="centraldark-cursor-light" d="M5 6V20L9 16L17 16Z" fill="#fff2bd" />
      </svg>
      <svg className="centraldark-cursor-hand" viewBox="0 0 32 32" fill="none" shapeRendering="crispEdges">
        <path d="M3 3H7L14 12V9H18V12H22V15H26V19H28V25L23 30H13L7 23V19H11L3 8Z" fill="#10141b" stroke="#10141b" strokeWidth="3" />
        <path d="M3 3H7L14 12V9H18V12H22V15H26V19H28V25L23 30H13L7 23V19H11L3 8Z" fill="#f7e9cf" stroke="#191715" strokeWidth="1.5" />
        <path d="M5 5L15 17M16 12V19M20 15V20M24 18V22" stroke="#a08a61" strokeWidth="1.5" />
        <path d="M10 22L14 27H24L27 24" stroke="#c6a75d" strokeWidth="2" />
        <path d="M13 28H24V31H13Z" fill="#d4a339" stroke="#10141b" />
        <path className="centraldark-cursor-light" d="M4 4H6L13 13L11 15L4 7ZM16 10H17V14H16Z" fill="#fffdf6" />
      </svg>
    </span>
  )
}
