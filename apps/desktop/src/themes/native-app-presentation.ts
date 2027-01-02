import { registry } from '@/contrib/registry'

import { APPEARANCE_DEFAULTS_AREA, appearanceDefaults } from './appearance-defaults'

/** Publish only transient presentation to the native main-window bridge. */
export function installNativeAppPresentation(): () => void {
  const publish = () => {
    const { title, trayOpenLabel, trayQuitLabel } = appearanceDefaults()
    window.hermesDesktop?.setAppPresentation?.({ title, trayOpenLabel, trayQuitLabel })
  }
  publish()
  return registry.subscribeArea(APPEARANCE_DEFAULTS_AREA, publish)
}
