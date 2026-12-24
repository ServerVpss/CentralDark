import { useCallback, useEffect, useSyncExternalStore, type RefObject } from 'react'
import { usePaneVisible } from '@/components/pane-shell/pane-visibility'
import { RENDERER_ANIMATIONS_PAUSED_ATTRIBUTE as ATTR } from '@/lib/renderer-loop-pause'

// Consume the native renderer's existing pause state, plus its pane visibility.
// This adapter does not own power policy or change the agent's execution state.
function windowResting() {
  return document.hidden || document.documentElement.hasAttribute(ATTR)
}
function subscribeWindowRest(notify: () => void) {
  const observer = new MutationObserver(notify)
  observer.observe(document.documentElement, { attributes: true, attributeFilter: [ATTR] })
  document.addEventListener('visibilitychange', notify)
  return () => { observer.disconnect(); document.removeEventListener('visibilitychange', notify) }
}
export function useNativeVisualRest() {
  const visible = usePaneVisible()
  const resting = useSyncExternalStore(subscribeWindowRest, windowResting, () => false)
  return !visible || resting
}

// The existing opaque frames cannot read the parent's DOM. Relay only a boolean;
// no new file access, network, Electron bridge, or permissions.
export function useRestingFrame(frame: RefObject<HTMLIFrameElement | null>) {
  const paused = useNativeVisualRest()
  const sync = useCallback(() => {
    frame.current?.contentWindow?.postMessage({ type: 'centraldark:visual-rest', paused }, '*')
  }, [frame, paused])
  useEffect(sync, [sync])
  return sync
}
export const FRAME_REST_HEAD = '<style>:root[data-renderer-animations-paused] *, :root[data-renderer-animations-paused] *::before, :root[data-renderer-animations-paused] *::after{animation-play-state:paused!important}</style><script>(' + function () {
  const attr = 'data-renderer-animations-paused'
  // An embedded document begins at rest until its owning frame supplies its state.
  let parentPaused = window.parent !== window
  const sync = () => {
    const paused = parentPaused || document.hidden
    const root = document.documentElement
    if (root.hasAttribute(attr) === paused) return
    root.toggleAttribute(attr, paused)
    window.dispatchEvent(new Event('centraldark:visual-rest'))
  }
  window.addEventListener('message', event => {
    if (event.source !== window.parent || event.data?.type !== 'centraldark:visual-rest' || typeof event.data.paused !== 'boolean') return
    parentPaused = event.data.paused
    sync()
  })
  document.addEventListener('visibilitychange', sync)
  sync()
}.toString() + ')();</script>'
