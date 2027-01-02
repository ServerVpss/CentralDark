/* #OBSERVACOES#
 * @owner: desktop-plugin-sdk
 * @doc_ref: apps/desktop/src/plugins/centraldark-visual/README.md
 * @last_updated: 2027-01-02T11:11:55.731Z
 * @escopo: Contraprova do candidato Hermes Desktop sem modificar runtime.
 * @implementado: Testa contribuição CentralDark real ON e retorno ao rail nativo OFF.
 * @pendente: CI oficial do HEAD final e validação aplicável.
 * @estado: 5/5 no lote sidebar/probe.
 * @next_cursor: acompanhar PR de validação #2356 e checkpoint HERMES-CORE.
 */
import { act, cleanup, createEvent, fireEvent, render as renderReact, screen, within } from '@testing-library/react'
import type { ReactNode } from 'react'
import { MemoryRouter } from 'react-router'
import { afterEach, expect, it, vi } from 'vitest'

import { group, split } from '@/components/pane-shell/tree/model'
import { $layoutTree, noteActiveTreeGroup } from '@/components/pane-shell/tree/store'
import { RootTooltipProvider } from '@/components/ui/tooltip'
import { registry } from '@/contrib/registry'
import { SIDEBAR_NAV_LAYOUT_AREA } from '@/contrib/sidebar-layout'
import { I18nProvider } from '@/i18n'
import { en } from '@/i18n/en'
import { centralDarkSidebarLayout } from '@/plugins/centraldark-visual/sidebar-layout'
import { $interfaceMode, setInterfaceMode } from '@/store/interface-mode'
import { SIDEBAR_NAV_PREFS_AREA } from '@/store/sidebar-nav'

import { AppContextMenu } from '../../context-menu/app-context-menu'
import { $contextMenu } from '../../context-menu/store'
import { ROUTES_AREA, SIDEBAR_NAV_AREA } from '../../routes'

import { SimplifiedGlobalNav } from './simplified-global-nav'

// The native English assertions use an explicit locale; the app default is pt-br.
const render = (ui: ReactNode) => renderReact(<I18nProvider configClient={null} initialLocale="en">{ui}</I18nProvider>)

afterEach(() => {
  cleanup()
  $layoutTree.set(null)
  noteActiveTreeGroup(null)
})

// Each destination is picked from another one: the open destination's button folds its panel instead.
it.each([
  [en.simplifiedAgents.chats, '/', '/artifacts'],
  ['Agents', '/profiles', '/'],
  ['Hermes Market', '/capabilities', '/'],
  [en.simplifiedAgents.library, '/artifacts', '/'],
  ['Routines', '/cron', '/']
])('navigates from the core %s destination to %s without plugin pages', (label, route, from) => {
  const onNavigate = vi.fn()
  render(
    <MemoryRouter initialEntries={[from]}>
      <RootTooltipProvider>
        <SimplifiedGlobalNav onNavigate={onNavigate} />
      </RootTooltipProvider>
    </MemoryRouter>
  )
  fireEvent.click(screen.getByRole('button', { name: label }))
  expect(onNavigate).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ route }))
})

it('keeps plugin pages reachable and respects visibility, preferences, and unloading', () => {
  const previousMode = $interfaceMode.get()
  setInterfaceMode('simple')

  const dispose = registry.registerMany([
    { area: ROUTES_AREA, id: 'test-board-route', data: { path: '/board' }, render: () => null },
    {
      area: SIDEBAR_NAV_AREA,
      id: 'test-board',
      source: 'plugin:test-plugin',
      data: { label: 'Test board', path: '/board' }
    },
    {
      area: SIDEBAR_NAV_AREA,
      id: 'test-advanced',
      data: { label: 'Advanced page', path: '/advanced', tier: 'advanced' }
    },
    { area: SIDEBAR_NAV_AREA, id: 'test-hidden', data: { label: 'Hidden page', path: '/hidden' } },
    { area: SIDEBAR_NAV_AREA, id: 'test-invalid', data: { label: 'Invalid page', path: 'invalid' } },
    { area: SIDEBAR_NAV_PREFS_AREA, id: 'test-prefs', data: { hide: ['test-hidden'] } }
  ])

  try {
    const onNavigate = vi.fn()
    render(
      <MemoryRouter initialEntries={['/board']}>
        <RootTooltipProvider>
          <SimplifiedGlobalNav onNavigate={onNavigate} />
        </RootTooltipProvider>
      </MemoryRouter>
    )
    const capabilities = screen.getByRole('button', { name: 'Hermes Market' })
    expect(capabilities.hasAttribute('aria-current')).toBe(false)
    expect(screen.queryByRole('button', { name: 'Advanced page' })).toBeNull()
    expect(screen.queryByRole('button', { name: 'Hidden page' })).toBeNull()
    expect(screen.queryByRole('button', { name: 'Invalid page' })).toBeNull()
    const board = screen.getByRole('button', { name: 'Test board' })
    expect(board.getAttribute('aria-current')).toBe('page')
    expect(screen.getByRole('button', { name: 'Chats' }).hasAttribute('aria-current')).toBe(false)
    act(() => {
      $layoutTree.set(
        split('row', [
          group(['workspace'], { id: 'workspace-group' }),
          group(['session-tile:chat-one'], { id: 'chat-group' })
        ])
      )
      noteActiveTreeGroup('chat-group')
    })
    expect(board.hasAttribute('aria-current')).toBe(false)
    act(() => noteActiveTreeGroup('workspace-group'))
    expect(board.getAttribute('aria-current')).toBe('page')
    fireEvent.click(board)
    expect(onNavigate).toHaveBeenCalledWith(expect.objectContaining({ route: '/board' }))
    act(dispose)
    expect(screen.queryByRole('button', { name: 'Test board' })).toBeNull()
  } finally {
    cleanup()
    dispose()
    setInterfaceMode(previousMode)
  }
})

it('right-clicking a rail destination opens no menu, not even the app-wide one', () => {
  const dispose = registry.register({
    area: SIDEBAR_NAV_AREA,
    id: 'plain:page',
    source: 'plugin:plain',
    data: { label: 'Plain', path: '/plain' }
  })

  const desktopWindow = window as unknown as { hermesDesktop?: Window['hermesDesktop'] }
  const previousBridge = desktopWindow.hermesDesktop

  desktopWindow.hermesDesktop = {
    openExternal: vi.fn().mockResolvedValue(undefined),
    writeClipboard: vi.fn().mockResolvedValue(true)
  } as unknown as Window['hermesDesktop']

  try {
    render(
      <MemoryRouter>
        <RootTooltipProvider>
          <AppContextMenu />
          <SimplifiedGlobalNav onNavigate={vi.fn()} />
        </RootTooltipProvider>
      </MemoryRouter>
    )

    for (const name of ['Plain', en.simplifiedAgents.library, en.simplifiedAgents.chats]) {
      const event = createEvent.contextMenu(screen.getByRole('button', { name }))

      fireEvent(screen.getByRole('button', { name }), event)
      expect(event.defaultPrevented).toBe(true)
    }

    expect($contextMenu.get()).toBeNull()
    expect(screen.queryByRole('menu')).toBeNull()
  } finally {
    cleanup()
    dispose()
    desktopWindow.hermesDesktop = previousBridge
  }
})

const registerVisualLayout = () => registry.register({ id: 'test-visual-layout', area: SIDEBAR_NAV_LAYOUT_AREA, data: centralDarkSidebarLayout })

const coreRailLabels = () =>
  [...screen.getByRole('navigation').querySelectorAll('.cdos-hermes-navigation button')]
    .map(button => button.getAttribute('aria-label'))

it('applies nav preferences within the CentralDark rail, preserving its dedicated Library placement', () => {
  const disposeVisualLayout = registerVisualLayout()
  const dispose = registry.registerMany([
    { area: SIDEBAR_NAV_AREA, id: 'mgr:board', source: 'plugin:mgr', data: { label: 'Board', path: '/board' } },
    {
      area: SIDEBAR_NAV_PREFS_AREA,
      id: 'mgr:prefs',
      source: 'plugin:mgr',
      data: { hide: ['cron', 'capabilities', 'chat', 'profiles', 'settings'], order: ['mgr:board', 'artifacts'] }
    }
  ])
  try {
    render(<MemoryRouter><RootTooltipProvider><SimplifiedGlobalNav onNavigate={vi.fn()} /></RootTooltipProvider></MemoryRouter>)
    const library = screen.getByRole('button', { name: en.simplifiedAgents.library })
    expect(library.closest('.cdos-section')).toBeTruthy()
    expect(library.closest('.cdos-hermes-navigation')).toBeNull()
    expect(screen.getAllByRole('button', { name: en.simplifiedAgents.library })).toHaveLength(1)
    expect(coreRailLabels()).toEqual([en.simplifiedAgents.chats, 'Agents', 'Board', 'Connections', 'Hermes Market'])
    expect(screen.queryByRole('button', { name: 'Routines' })).toBeNull()
    expect(screen.getByRole('button', { name: en.commandCenter.settings })).toBeTruthy()
    // Library remains in the fixed visual section but is still governed by its native visibility preference.
    let showLibrary: (() => void) | undefined
    act(() => { showLibrary = registry.register({ area: SIDEBAR_NAV_PREFS_AREA, id: 'mgr:hide-library', data: { hide: ['artifacts'] } }) })
    expect(screen.queryByRole('button', { name: en.simplifiedAgents.library })).toBeNull()
    act(() => showLibrary?.())
    expect(screen.getByRole('button', { name: en.simplifiedAgents.library })).toBeTruthy()
    act(dispose)
    expect(coreRailLabels()).toEqual([en.simplifiedAgents.chats, 'Agents', 'Connections', 'Hermes Market', 'Routines'])
    expect(screen.getAllByRole('button', { name: en.simplifiedAgents.library })).toHaveLength(1)
    act(disposeVisualLayout)
    expect(screen.getByRole('button', { name: en.simplifiedAgents.library }).closest('.cdos-section')).toBeNull()
    expect(screen.getByRole('navigation').querySelector('.cdos-hermes-navigation')).toBeNull()
    expect(screen.getByRole('button', { name: en.simplifiedAgents.library }).closest('[data-slot=rail-core]')).toBeTruthy()
  } finally {
    cleanup()
    dispose()
    disposeVisualLayout()
  }
})

it('marks a plugin destination open on its nested routes, not on a sibling prefix', () => {
  const dispose = registry.register({
    area: SIDEBAR_NAV_AREA,
    id: 'nested:board',
    source: 'plugin:nested',
    data: { label: 'Board', path: '/board' }
  })

  try {
    for (const [path, open] of [
      ['/board/cards/42', true],
      ['/boardroom', false]
    ] as const) {
      render(
        <MemoryRouter initialEntries={[path]}>
          <RootTooltipProvider>
            <SimplifiedGlobalNav onNavigate={vi.fn()} />
          </RootTooltipProvider>
        </MemoryRouter>
      )
      expect(screen.getByRole('button', { name: 'Board' }).getAttribute('aria-current')).toBe(open ? 'page' : null)
      cleanup()
    }
  } finally {
    dispose()
  }
})

it('separates plugin destinations behind a horizontal divider and scrollable plugin group', () => {
  const mountNav = () =>
    render(
      <MemoryRouter initialEntries={['/']}>
        <RootTooltipProvider>
          <SimplifiedGlobalNav onNavigate={vi.fn()} />
        </RootTooltipProvider>
      </MemoryRouter>
    )

  // Without plugins: no plugin divider and no plugin scroll container.
  const initial = mountNav()
  expect(initial.container.querySelector("[data-slot='rail-divider']")).toBeNull()
  expect(initial.container.querySelector("[data-slot='rail-plugins']")).toBeNull()
  cleanup()

  const dispose = registry.registerMany([
    { area: SIDEBAR_NAV_AREA, id: 'p:board', source: 'plugin:p', data: { codicon: 'project', label: 'Board', path: '/board' } },
    { area: SIDEBAR_NAV_AREA, id: 'p:notes', source: 'plugin:p', data: { codicon: 'note', label: 'Notes', path: '/notes' } }
  ])

  try {
    const { container } = mountNav()
    const divider = container.querySelector<HTMLElement>("[data-slot='rail-divider']")!
    const core = container.querySelector<HTMLElement>("[data-slot='rail-core']")
    const plugins = container.querySelector<HTMLElement>("[data-slot='rail-plugins']")

    expect(core).toBeTruthy()
    expect(plugins).toBeTruthy()
    expect(plugins?.className).toContain('portal-rail-plugins')
    expect(plugins?.className).toContain('scroll-fade-y')
    expect(within(core!).queryByRole('button', { name: 'Board' })).toBeNull()
    expect(within(plugins!).getAllByRole('button').map(b => b.getAttribute('aria-label'))).toEqual(['Board', 'Notes'])
    expect(core!.compareDocumentPosition(divider) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    expect(divider.compareDocumentPosition(plugins!) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
  } finally {
    cleanup()
    dispose()
  }
})


it('places the registered records destination in the existing CentralDark quick navigation only once', () => {
  const disposeVisualLayout = registerVisualLayout()
  const previousMode = $interfaceMode.get()
  setInterfaceMode('simple')
  const dispose = registry.registerMany([
    { area: ROUTES_AREA, id: 'test-centraldark-records-route', data: { path: '/centraldark-registros' }, render: () => null },
    { area: SIDEBAR_NAV_AREA, id: 'test-centraldark-records-nav', source: 'plugin:centraldark-visual', data: { label: 'Registros', path: '/centraldark-registros' } }
  ])
  try {
    const onNavigate = vi.fn()
    render(<MemoryRouter initialEntries={['/sala-de-controle']}><RootTooltipProvider><SimplifiedGlobalNav onNavigate={onNavigate} /></RootTooltipProvider></MemoryRouter>)
    const records = screen.getByRole('button', { name: /^Registros$/ })
    expect(records.closest('.cdos-navigation')).toBeTruthy()
    expect(records.hasAttribute('disabled')).toBe(false)
    fireEvent.click(records)
    expect(onNavigate).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ route: '/centraldark-registros' }))
    expect(screen.getByRole('button', { name: /Visão geral.*pendente/ }).hasAttribute('disabled')).toBe(true)
  } finally {
    cleanup()
    dispose()
    disposeVisualLayout()
    setInterfaceMode(previousMode)
  }
})

it('keeps the dedicated Jarvis button distinct from Hermes Chats', () => {
  const onNavigate = vi.fn()
  const dispose = registry.registerMany([
    { area: ROUTES_AREA, id: 'test-jarvis-route', data: { path: '/centraldark-jarvis' }, render: () => null },
    { area: SIDEBAR_NAV_AREA, id: 'test-jarvis-nav', source: 'plugin:centraldark-visual', data: { label: 'SEGREDO AGENTE/JARVIS', path: '/centraldark-jarvis' } }
  ])
  try {
    render(<MemoryRouter initialEntries={['/centraldark-jarvis']}><RootTooltipProvider><SimplifiedGlobalNav onNavigate={onNavigate} /></RootTooltipProvider></MemoryRouter>)
    const jarvis = screen.getByRole('button', { name: 'SEGREDO AGENTE/JARVIS' })
    expect(jarvis.getAttribute('aria-current')).toBe('page')
    fireEvent.click(jarvis)
    expect(onNavigate).toHaveBeenLastCalledWith(expect.objectContaining({ route: '/centraldark-jarvis', area: 'plugin' }))
    fireEvent.click(screen.getByRole('button', { name: en.simplifiedAgents.chats }))
    expect(onNavigate).toHaveBeenLastCalledWith(expect.objectContaining({ route: '/', area: 'chat' }))
  } finally { cleanup(); dispose() }
})

it('keeps the localized Library button on the native artifacts route', () => {
  const disposeVisualLayout = registerVisualLayout()
  try {
    const onNavigate = vi.fn()
    renderReact(<I18nProvider configClient={null} initialLocale="pt-br"><MemoryRouter initialEntries={['/']}><RootTooltipProvider><SimplifiedGlobalNav onNavigate={onNavigate} /></RootTooltipProvider></MemoryRouter></I18nProvider>)
    const library = screen.getByRole('button', { name: /^Biblioteca$/ })
    expect(library.closest('.cdos-section')).toBeTruthy()
    fireEvent.click(library)
    expect(onNavigate).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ route: '/artifacts', area: 'artifacts' }))
  } finally { cleanup(); disposeVisualLayout() }
})
