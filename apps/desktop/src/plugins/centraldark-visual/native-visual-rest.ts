import { useNativeVisualRest } from '@hermes/plugin-sdk'
import { type RefObject, useCallback, useEffect } from 'react'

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
export const FRAME_REST_HEAD =
  '<style>:root[data-renderer-animations-paused] *, :root[data-renderer-animations-paused] *::before, :root[data-renderer-animations-paused] *::after{animation-play-state:paused!important}</style><script>(' +
  function () {
    const attr = 'data-renderer-animations-paused'
    // An embedded document begins at rest until its owning frame supplies its state.
    let parentPaused = window.parent !== window
    const sync = () => {
      const paused = parentPaused || document.hidden
      const root = document.documentElement
      if (root.hasAttribute(attr) === paused) {
        return
      }
      root.toggleAttribute(attr, paused)
      window.dispatchEvent(new Event('centraldark:visual-rest'))
    }
    window.addEventListener('message', event => {
      if (
        event.source !== window.parent ||
        event.data?.type !== 'centraldark:visual-rest' ||
        typeof event.data.paused !== 'boolean'
      ) {
        return
      }
      parentPaused = event.data.paused
      sync()
    })
    document.addEventListener('visibilitychange', sync)
    sync()
  }.toString() +
  ')();</script>'
