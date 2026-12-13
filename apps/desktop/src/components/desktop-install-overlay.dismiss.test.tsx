// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import type { DesktopBootstrapEvent, DesktopBootstrapState } from '@/global'

import { DesktopInstallOverlay } from './desktop-install-overlay'

function bootstrapState(overrides: Partial<DesktopBootstrapState> = {}): DesktopBootstrapState {
  return {
    active: false,
    manifest: null,
    stages: {},
    error: null,
    log: [],
    startedAt: null,
    completedAt: null,
    setupChoice: {
      platform: 'win32',
      activeRoot: 'C:\\Users\\me\\AppData\\Local\\hermes\\hermes-agent',
      local: 'none',
      bundled: false
    },
    unsupportedPlatform: null,
    bundled: false,
    ...overrides
  }
}

function installDesktopMock(state: DesktopBootstrapState) {
  const listeners = new Set<(event: DesktopBootstrapEvent) => void>()
  const desktop = {
    getBootstrapState: vi.fn().mockResolvedValue(state),
    onBootstrapEvent: vi.fn((listener: (event: DesktopBootstrapEvent) => void) => {
      listeners.add(listener)
      return () => listeners.delete(listener)
    }),
    continueBootstrapLocal: vi.fn().mockResolvedValue({ ok: true }),
    resetBootstrap: vi.fn().mockResolvedValue({ ok: true }),
    probeConnectionConfig: vi.fn(),
    testConnectionConfig: vi.fn(),
    applyConnectionConfig: vi.fn(),
    oauthLoginConnectionConfig: vi.fn(),
    openExternal: vi.fn(),
    emitBootstrapEvent: (event: DesktopBootstrapEvent) => {
      for (const listener of listeners) listener(event)
    }
  }

  Object.defineProperty(window, 'hermesDesktop', { configurable: true, value: desktop })
  return desktop
}

beforeEach(() => vi.restoreAllMocks())
afterEach(() => {
  cleanup()
  vi.useRealTimers()
  Reflect.deleteProperty(window, 'hermesDesktop')
})

describe('Desktop first-run setup dismissal', () => {
  it('uses the official CentralDark ROV eye and closes with the visible close button', async () => {
    const desktop = installDesktopMock(bootstrapState())
    render(<DesktopInstallOverlay />)

    const dialog = await screen.findByRole('dialog', { name: 'Configurar o CentralDark · OS' })
    expect(dialog.querySelector('[data-centraldark-eye="official"]')).toBeTruthy()
    expect(dialog.querySelector('[data-centraldark-brand-frame="official"]')).toBeTruthy()

    fireEvent.click(screen.getByRole('button', { name: 'Fechar' }))

    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
    expect(desktop.continueBootstrapLocal).not.toHaveBeenCalled()
  })

  it('dismisses only when the backdrop itself is clicked', async () => {
    installDesktopMock(bootstrapState())
    render(<DesktopInstallOverlay />)

    const backdrop = await screen.findByTestId('desktop-setup-backdrop')
    const dialog = screen.getByRole('dialog')

    fireEvent.click(dialog)
    expect(screen.getByRole('dialog')).toBe(dialog)

    fireEvent.click(backdrop)
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
  })

  it('dismisses the first-run choice with Escape', async () => {
    installDesktopMock(bootstrapState())
    render(<DesktopInstallOverlay />)

    await screen.findByRole('dialog', { name: 'Configurar o CentralDark · OS' })
    fireEvent.keyDown(window, { key: 'Escape' })

    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
  })

  it('returns from remote setup to the choice on Escape, then dismisses on the next Escape', async () => {
    installDesktopMock(bootstrapState())
    render(<DesktopInstallOverlay />)

    fireEvent.click(await screen.findByText('Conectar a um CentralDark · OS existente'))
    await screen.findByText('URL do gateway')

    fireEvent.keyDown(window, { key: 'Escape' })
    await screen.findByRole('dialog', { name: 'Configurar o CentralDark · OS' })

    fireEvent.keyDown(window, { key: 'Escape' })
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
  })

  it('does not dismiss while local bootstrap is starting', async () => {
    const desktop = installDesktopMock(bootstrapState())
    desktop.continueBootstrapLocal.mockImplementation(() => new Promise<{ ok: boolean }>(() => undefined))
    render(<DesktopInstallOverlay />)

    const dialog = await screen.findByRole('dialog', { name: 'Configurar o CentralDark · OS' })
    fireEvent.click(screen.getByText('Instalar o CentralDark · OS localmente'))

    await waitFor(() => expect(screen.getByRole('button', { name: 'Fechar' }).hasAttribute('disabled')).toBe(true))
    fireEvent.click(screen.getByTestId('desktop-setup-backdrop'))
    fireEvent.keyDown(window, { key: 'Escape' })

    expect(screen.getByRole('dialog')).toBe(dialog)
  })
})
