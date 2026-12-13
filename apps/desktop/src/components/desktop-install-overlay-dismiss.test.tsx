// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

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
    setupChoice: null,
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

function setupChoice(overrides: Partial<NonNullable<DesktopBootstrapState['setupChoice']>> = {}) {
  return bootstrapState({
    setupChoice: {
      platform: 'win32',
      activeRoot: 'C:\\Users\\me\\AppData\\Local\\hermes\\hermes-agent',
      local: 'none',
      bundled: false,
      ...overrides
    }
  })
}

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
  Reflect.deleteProperty(window, 'hermesDesktop')
})

describe('DesktopInstallOverlay first-run dismissal', () => {
  it('uses the official CentralDark ROV SVG and exposes an accessible close button', async () => {
    const desktop = installDesktopMock(setupChoice())
    const { container } = render(<DesktopInstallOverlay />)

    await screen.findByRole('dialog', { name: 'Set up Hermes Desktop' })
    expect(container.querySelector('svg[data-centraldark-eye="official"]')).not.toBeNull()
    expect(container.querySelector('img[src*="nous-girl"]')).toBeNull()
    expect(screen.getByRole('button', { name: 'Close' })).toBeTruthy()

    fireEvent.click(screen.getByRole('button', { name: 'Close' }))
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())

    expect(desktop.continueBootstrapLocal).not.toHaveBeenCalled()
    expect(desktop.applyConnectionConfig).not.toHaveBeenCalled()
    expect(desktop.resetBootstrap).not.toHaveBeenCalled()
  })

  it('dismisses when the user clicks the backdrop, without choosing an installation route', async () => {
    const desktop = installDesktopMock(setupChoice())
    render(<DesktopInstallOverlay />)

    const dialog = await screen.findByRole('dialog', { name: 'Set up Hermes Desktop' })
    const backdrop = dialog.parentElement
    expect(backdrop).not.toBeNull()
    fireEvent.click(backdrop as HTMLElement)

    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
    expect(desktop.continueBootstrapLocal).not.toHaveBeenCalled()
    expect(desktop.applyConnectionConfig).not.toHaveBeenCalled()
  })

  it('does not dismiss when the user clicks inside the setup panel', async () => {
    installDesktopMock(setupChoice())
    render(<DesktopInstallOverlay />)

    const dialog = await screen.findByRole('dialog', { name: 'Set up Hermes Desktop' })
    fireEvent.click(dialog)

    expect(screen.getByRole('dialog', { name: 'Set up Hermes Desktop' })).toBe(dialog)
  })

  it('dismisses with Escape and leaves the bootstrap engine untouched', async () => {
    const desktop = installDesktopMock(setupChoice())
    render(<DesktopInstallOverlay />)

    await screen.findByRole('dialog', { name: 'Set up Hermes Desktop' })
    fireEvent.keyDown(window, { key: 'Escape' })

    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
    expect(desktop.continueBootstrapLocal).not.toHaveBeenCalled()
    expect(desktop.applyConnectionConfig).not.toHaveBeenCalled()
    expect(desktop.resetBootstrap).not.toHaveBeenCalled()
  })

  it('reopens for a new setup-choice event after the current choice was dismissed', async () => {
    const desktop = installDesktopMock(setupChoice())
    render(<DesktopInstallOverlay />)

    fireEvent.click(await screen.findByRole('button', { name: 'Close' }))
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())

    act(() => {
      desktop.emitBootstrapEvent({
        type: 'setup-choice',
        active: true,
        platform: 'win32',
        activeRoot: 'C:\\Users\\me\\AppData\\Local\\hermes\\hermes-agent',
        local: 'none',
        bundled: false
      })
    })

    expect(await screen.findByRole('dialog', { name: 'Set up Hermes Desktop' })).toBeTruthy()
  })

  it('closes the remote connection form with Escape without applying a gateway', async () => {
    const desktop = installDesktopMock(setupChoice())
    render(<DesktopInstallOverlay />)

    fireEvent.click(await screen.findByText('Connect to existing Hermes'))
    await screen.findByRole('dialog', { name: 'Connect to existing Hermes' })
    fireEvent.keyDown(window, { key: 'Escape' })

    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
    expect(desktop.applyConnectionConfig).not.toHaveBeenCalled()
  })

  it('closes the remote connection form from its backdrop without applying a gateway', async () => {
    const desktop = installDesktopMock(setupChoice())
    render(<DesktopInstallOverlay />)

    fireEvent.click(await screen.findByText('Connect to existing Hermes'))
    const dialog = await screen.findByRole('dialog', { name: 'Connect to existing Hermes' })
    fireEvent.click(dialog.parentElement as HTMLElement)

    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
    expect(desktop.applyConnectionConfig).not.toHaveBeenCalled()
  })
})
