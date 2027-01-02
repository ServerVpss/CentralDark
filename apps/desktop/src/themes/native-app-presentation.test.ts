import { afterEach, expect, it, vi } from 'vitest'

import { registry } from '@/contrib/registry'

import { APPEARANCE_DEFAULTS_AREA } from './appearance-defaults'
import { installNativeAppPresentation } from './native-app-presentation'

afterEach(() => vi.unstubAllGlobals())

it('publishes activation, deactivation and reactivation without persistent writes', () => {
  const setAppPresentation = vi.fn()
  vi.stubGlobal('window', { hermesDesktop: { setAppPresentation } })
  const disposeInstaller = installNativeAppPresentation()
  const contribution = {
    id: 'test-presentation',
    area: APPEARANCE_DEFAULTS_AREA,
    data: { title: 'Product Shell', trayOpenLabel: 'Open Shell', trayQuitLabel: 'Quit Shell' }
  }
  let dispose = () => {}
  try {
    const native = { title: undefined, trayOpenLabel: undefined, trayQuitLabel: undefined }
    expect(setAppPresentation).toHaveBeenLastCalledWith(native)
    dispose = registry.register(contribution)
    expect(setAppPresentation).toHaveBeenLastCalledWith(contribution.data)
    dispose()
    expect(setAppPresentation).toHaveBeenLastCalledWith(native)
    dispose = registry.register(contribution)
    expect(setAppPresentation).toHaveBeenLastCalledWith(contribution.data)
  } finally {
    dispose()
    disposeInstaller()
  }
})
