import { useSyncExternalStore } from 'react'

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
  return () => {
    observer.disconnect()
    document.removeEventListener('visibilitychange', notify)
  }
}
export function useNativeVisualRest() {
  const visible = usePaneVisible()
  const resting = useSyncExternalStore(subscribeWindowRest, windowResting, () => false)
  return !visible || resting
}
