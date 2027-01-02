/* #OBSERVACOES#
 * @owner: centraldark-visual
 * @doc_ref: apps/desktop/src/plugins/centraldark-visual/README.md
 * @last_updated: 2027-01-02T10:13:03.746Z
 * @escopo: Identidade, sidebar, ROV, cursor e mascote
 * @implementado: Marca, menus, 20 receitas e cursor preservados; preview fixo retirado.
 * @pendente: Aceite visual integral do pacote não concluído.
 * @estado: revisão do recorte comprovado; candidato local, sem publicação.
 * @next_cursor: concluir regressão e conferir checkpoint HERMES-CORE.
 */
import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'

import { createPluginContext } from '@/contrib/plugin'
import { I18nProvider } from '@/i18n'
import { rovLibraryContribution } from '@/plugins/centraldark-visual/rov-library'
import { _resetItemIndexForTests } from '@/store/item-index'
import { $removedSessionIds } from '@/store/session-removal'
import { $shellChoice } from '@/store/shell-variant'

import { LIBRARY_TABS_AREA, resolveLibraryTabs } from './library-contrib'
import { LibraryPage } from './library-page'

const listAllProfileSessions = vi.hoisted(() => vi.fn())
const getSessionMessages = vi.hoisted(() => vi.fn())
const openSessionFromPicker = vi.hoisted(() => vi.fn())
const setSessionOwnerHint = vi.hoisted(() => vi.fn())

vi.mock('@/hermes', async () => ({
  ...(await vi.importActual('@/hermes')),
  listAllProfileSessions,
  getSessionMessages
}))
vi.mock('../open-session', () => ({ openSessionFromPicker }))
vi.mock('@/store/session', async () => ({ ...(await vi.importActual('@/store/session')), setSessionOwnerHint }))

const IMAGES = 30

beforeEach(() => {
  $shellChoice.set(true)
  listAllProfileSessions.mockResolvedValue({
    sessions: [
      { id: 'art', title: 'Moodboard', profile: 'design', connection_id: 'studio', last_active: 10, message_count: 4 }
    ]
  })
  getSessionMessages.mockResolvedValue({
    session_id: 'art',
    messages: [
      ...Array.from({ length: IMAGES }, (_, index) => ({
        role: 'assistant',
        timestamp: 1000 + index,
        content: `MEDIA:/out/shot-${String(index).padStart(2, '0')}.png`
      })),
      { role: 'assistant', timestamp: 2000, content: 'MEDIA:/out/brief.md and https://example.com/guide' }
    ]
  })
  vi.stubGlobal('hermesDesktop', {
    readFileText: vi.fn().mockResolvedValue({ path: '/out/brief.md', text: '# Brief\n\nLaunch checklist ready.' }),
    saveGatewayFile: vi.fn().mockResolvedValue({ saved: true }),
    api: vi.fn().mockImplementation((req: { path?: string }) =>
      req?.path?.includes('/api/fs/read-text')
        ? Promise.resolve({ path: '/out/brief.md', text: '# Brief\n\nLaunch checklist ready.' })
        : Promise.resolve('data:image/png;base64,AA==')
    )
  })
})

afterEach(() => {
  cleanup()
  $shellChoice.set(null)
  vi.clearAllMocks()
  vi.unstubAllGlobals()
  window.localStorage.clear()
  _resetItemIndexForTests()
  $removedSessionIds.set(new Set())
})

const mount = (path = '/') =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <I18nProvider configClient={null} initialLocale="en">
        <LibraryPage />
      </I18nProvider>
    </MemoryRouter>
  )

it.each(['file://nas/share/', String.raw`\\nas\share` + '\\'])(
  'reads only the selected share image in preview and full size: %s',
  async root => {
    listAllProfileSessions.mockResolvedValue({
      sessions: [{ id: 'art', profile: 'design', connection_id: 'local', last_active: 10, message_count: 2 }]
    })
    getSessionMessages.mockResolvedValue({
      session_id: 'art',
      messages: ['chart.png', 'neighbor.png'].map((name, timestamp) => ({
        role: 'assistant',
        timestamp: 1000 + timestamp,
        content: `MEDIA:${root}${name}`
      }))
    })
    const src = 'data:image/png;base64,AA=='
    const readFileDataUrl = vi.fn(async () => src)
    vi.stubGlobal('hermesDesktop', { readFileDataUrl })
    mount('/?tab=image')
    const chart = await screen.findByRole('button', { name: /chart\.png/ })
    expect(screen.getByRole('button', { name: /neighbor\.png/ })).toBeTruthy()
    expect(readFileDataUrl).not.toHaveBeenCalled()
    fireEvent.click(chart)
    await waitFor(() => expect(readFileDataUrl).toHaveBeenCalledTimes(1), { timeout: 1000 })
    fireEvent.click(await screen.findByRole('button', { name: 'Open full size' }))
    const dialog = await screen.findByRole('dialog', { name: 'chart.png' })
    expect((await within(dialog).findByAltText('chart.png')).getAttribute('src')).toBe(src)
    expect(readFileDataUrl.mock.calls).toEqual([
      [String.raw`\\nas\share\chart.png`, undefined],
      [String.raw`\\nas\share\chart.png`, undefined]
    ])
  }
)

it('counts each kind in the horizontal tab bar and pages the images 24 at a time', async () => {
  mount('/?tab=image')

  const tabs = await screen.findByRole('tablist', { name: 'Library' })
  await waitFor(() => expect(within(tabs).getByRole('tab', { name: /Images,\s*30/ })).toBeTruthy())
  expect(within(tabs).getByRole('tab', { name: /All,\s*32/ })).toBeTruthy()
  expect(screen.getByText('1–24 of 30 images')).toBeTruthy()

  fireEvent.click(screen.getByRole('button', { name: 'Page 2' }))
  expect(screen.getByText('25–30 of 30 images')).toBeTruthy()
  expect(screen.getAllByRole('button', { name: /^shot-\d+\.png/ })).toHaveLength(6)
})

it('opens an item’s chat on the machine and profile that own it', async () => {
  mount('/?tab=file')

  fireEvent.click(await screen.findByRole('button', { name: /Moodboard/ }))

  expect(setSessionOwnerHint).toHaveBeenCalledWith('art', { connectionId: 'studio', profile: 'design' })
  expect(openSessionFromPicker).toHaveBeenCalledWith('art', expect.any(Function))
})

it('steps through an image preview with the arrows, enlarges it, and Escape closes one layer at a time', async () => {
  mount('/?tab=image')

  fireEvent.click(await screen.findByRole('button', { name: /^shot-29\.png/ }))
  expect(screen.getByText('1 of 30')).toBeTruthy()

  fireEvent.keyDown(screen.getByText('1 of 30'), { key: 'ArrowRight' })
  expect(screen.getByRole('heading', { name: 'shot-28.png' })).toBeTruthy()

  const enlarge = await screen.findByRole('button', { name: 'Open full size' })
  enlarge.focus()
  fireEvent.click(enlarge)
  const dialog = await screen.findByRole('dialog', { name: 'shot-28.png' })

  fireEvent.click(within(dialog).getByRole('button', { name: 'Download' }))
  await waitFor(() =>
    expect(window.hermesDesktop.saveGatewayFile).toHaveBeenCalledWith(
      expect.objectContaining({ connectionId: 'studio', path: '/out/shot-28.png', profile: 'design', sessionId: 'art' })
    )
  )

  fireEvent.keyDown(dialog, { key: 'Escape' })
  await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
  await waitFor(() => expect(enlarge.ownerDocument.activeElement).toBe(screen.getByRole('button', { name: 'Open full size' })))

  fireEvent.keyDown(screen.getByRole('button', { name: 'Open full size' }), { key: 'Escape' })
  expect(screen.queryByText(/of 30$/)).toBeNull()
  expect(screen.getByText('1–24 of 30 images')).toBeTruthy()
})

it('says when the library could not be checked, and Try again checks again', async () => {
  listAllProfileSessions.mockRejectedValueOnce(new Error('offline'))
  mount()

  const alert = await screen.findByRole('alert')
  expect(within(alert).getByText('The library could not load')).toBeTruthy()

  await act(async () => fireEvent.click(within(alert).getByRole('button', { name: 'Try again' })))

  await waitFor(() => expect(screen.queryByRole('alert')).toBeNull())
  expect(listAllProfileSessions).toHaveBeenCalledTimes(2)
  expect(await screen.findByRole('button', { name: 'brief.md' })).toBeTruthy()
})

it('heads All with a strip per kind, each counting what its View all opens', async () => {
  mount('/')

  const links = await screen.findByRole('button', { name: 'View all: Links' })
  expect(screen.getByRole('heading', { name: 'Files 1' })).toBeTruthy()
  expect(screen.getByRole('heading', { name: 'Links 1' })).toBeTruthy()

  fireEvent.click(links)

  await waitFor(() => expect(window.document.querySelector('a[href="https://example.com/guide"]')).toBeTruthy())
  expect(screen.queryByRole('button', { name: 'brief.md' })).toBeNull()
})

it('closes a preview whose image went away, and opens the next image on the stage', async () => {
  mount('/?tab=image')

  fireEvent.click(await screen.findByRole('button', { name: /^shot-29\.png/ }))
  fireEvent.click(await screen.findByRole('button', { name: 'Open full size' }))
  await screen.findByRole('dialog', { name: 'shot-29.png' })

  act(() => $removedSessionIds.set(new Set(['art'])))
  await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())

  $removedSessionIds.set(new Set())
  await act(async () => fireEvent.click(screen.getByRole('button', { name: 'Refresh' })))
  // The image is back in the list; its preview and full-window view do not reopen by themselves.
  fireEvent.click(await screen.findByRole('button', { name: /^shot-28\.png/ }))

  expect(screen.getByRole('heading', { name: 'shot-28.png' })).toBeTruthy()
  expect(screen.queryByRole('dialog')).toBeNull()
})

it('previews markdown files inline in Library with Rendered/Source toggle and Escape back to the list (HADESK-96)', async () => {
  mount('/?tab=file')

  fireEvent.click(await screen.findByRole('button', { name: 'brief.md' }))

  const preview = await screen.findByRole('heading', { name: 'brief.md' })
  expect(preview).toBeTruthy()
  expect(await screen.findByText('Launch checklist ready.')).toBeTruthy()

  fireEvent.click(screen.getByRole('button', { name: 'Source' }))
  expect(screen.getByText(/# Brief/)).toBeTruthy()

  fireEvent.keyDown(preview.closest('[data-slot="library-markdown-preview"]')!, { key: 'Escape' })
  await waitFor(() => expect(window.document.querySelector('[data-slot="library-markdown-preview"]')).toBeNull())
})

it('gives the Links table one set of column tracks, its Added date inside the chat cell (HADESK-274)', async () => {
  mount('/?tab=link')

  const table = await screen.findByRole('table')
  const headers = [...table.querySelectorAll('thead th')]
  const row = table.querySelector('tbody tr')
  expect(row).toBeTruthy()

  // Header and body cells name the same tracks, so the columns cannot drift apart.
  const cells = [...row!.querySelectorAll('td')]
  expect(headers.map(th => th.className)).toEqual([
    'library-col-tag',
    'library-col-name',
    'library-col-location',
    'library-col-chat'
  ])
  expect(cells.map(td => td.className)).toEqual(headers.map(th => th.className))

  // "Added" is the second line of the chat cell, under the column's own header.
  expect(headers[3].textContent).toBe('Chat')
  expect(cells[3].querySelector('.library-chat-title')?.textContent).toBeTruthy()
  expect(cells[3].querySelector('.library-chat-date')?.textContent).toBeTruthy()
})

it('keeps the item details copy path control on the path row, not in the left padding (HADESK-274)', async () => {
  mount('/?tab=file')

  fireEvent.click(await screen.findByRole('button', { name: 'brief.md' }))

  const preview = await screen.findByRole('heading', { name: 'brief.md' })
  const meta = preview.closest<HTMLElement>('.library-preview')!.querySelector<HTMLElement>('.library-preview-meta')!
  const pathRow = meta.querySelector<HTMLElement>('.library-preview-path')!
  const actions = meta.querySelector<HTMLElement>('.library-preview-actions')!

  // The path and the copy control sit in the one meta row — the value's own row —
  // so the button stays beside the value it copies instead of wrapping away from it.
  expect(meta.contains(pathRow)).toBe(true)
  expect(meta.contains(actions)).toBe(true)
  expect(pathRow.contains(actions)).toBe(false)

  const copy = within(actions).getByRole('button', { name: 'Copy path' })
  expect(within(pathRow).getByText(/brief\.md/)).toBeTruthy()
  expect(meta.querySelectorAll('.library-preview-actions')).toHaveLength(1)
  expect(copy.closest('.library-preview-meta')).toBe(meta)
})


it('restores the original ROV gallery inside native Library, with local-only filtering and copy', async () => {
  const previous = Object.getOwnPropertyDescriptor(navigator, 'clipboard')
  const writeText = vi.fn().mockResolvedValue(undefined)
  const scrollIntoView = Object.getOwnPropertyDescriptor(Element.prototype, 'scrollIntoView')
  Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText } })
  Object.defineProperty(Element.prototype, 'scrollIntoView', { configurable: true, value: vi.fn() })
  const dispose = createPluginContext('centraldark-visual').register(rovLibraryContribution)
  try {
    const { container } = mount('/artifacts?tab=rov')
    const tabs = screen.getByRole('tablist')
    expect(within(tabs).getAllByRole('tab').map(el => el.getAttribute('data-tab-id'))).toEqual(['all', 'image', 'file', 'link', 'rov'])
    expect(within(tabs).getByRole('tab', { name: 'ROV Livraria' }).getAttribute('aria-selected')).toBe('true')
    const cards = () => container.querySelectorAll('.cdos-rov-card')
    expect(cards()).toHaveLength(20)
    expect(container.querySelector('.cdos-rov-hero h1')?.textContent).toBe('Comandos claros.Prova real.')
    expect(listAllProfileSessions).not.toHaveBeenCalled()
    const categories = screen.getByRole('group', { name: 'Categorias de receitas' })
    fireEvent.click(within(categories).getByRole('button', { name: /Navegar/ }))
    expect(cards()).toHaveLength(9)
    fireEvent.click(within(categories).getByRole('button', { name: /Auditoria/ }))
    expect(cards()).toHaveLength(4)
    fireEvent.click(within(categories).getByRole('button', { name: /Todos/ }))
    const search = screen.getByRole('searchbox', { name: 'Buscar receitas' })
    fireEvent.keyDown(search.ownerDocument, { key: '/' })
    expect(search.ownerDocument.activeElement).toBe(search)
    fireEvent.change(search, { target: { value: 'zz-no-such-recipe-zz' } })
    expect(cards()).toHaveLength(0)
    fireEvent.click(screen.getByRole('button', { name: 'Limpar filtros' }))
    expect(cards()).toHaveLength(20)
    fireEvent.change(search, { target: { value: 'Integridade por hash' } })
    expect(cards()).toHaveLength(1)
    const open = within(cards()[0] as HTMLElement).getByRole('button', { name: /Abrir e copiar/ })
    fireEvent.click(open)
    const dialog = screen.getByRole('dialog')
    expect(within(dialog).getByRole('heading', { name: 'Integridade por hash' })).toBeTruthy()
    const content = dialog.querySelector('pre')?.textContent
    expect(content).toBeTruthy()
    fireEvent.click(within(dialog).getByRole('button', { name: 'Copiar template' }))
    await waitFor(() => expect(writeText).toHaveBeenCalledExactlyOnceWith(content))
    fireEvent.keyDown(dialog.ownerDocument, { key: 'Escape' })
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(cards()).toHaveLength(1)
    fireEvent.click(within(tabs).getByRole('tab', { name: /Links/i }))
    await waitFor(() => expect(container.querySelector('.cdos-rov')).toBeNull())
    await waitFor(() => expect(listAllProfileSessions).toHaveBeenCalled())
    fireEvent.click(screen.getByRole('tab', { name: 'ROV Livraria' }))
    expect(cards()).toHaveLength(20)
  } finally {
    act(() => dispose())
    if (previous) {Object.defineProperty(navigator, 'clipboard', previous)}
    else {Reflect.deleteProperty(navigator, 'clipboard')}
    if (scrollIntoView) {Object.defineProperty(Element.prototype, 'scrollIntoView', scrollIntoView)}
    else {Reflect.deleteProperty(Element.prototype, 'scrollIntoView')}
  }
})

it('uses native Library when the optional tab is disabled and restores it when registered again', async () => {
  const previous = Object.getOwnPropertyDescriptor(Element.prototype, 'scrollIntoView')
  Object.defineProperty(Element.prototype, 'scrollIntoView', { configurable: true, value: vi.fn() })
  let dispose = createPluginContext('centraldark-visual').register(rovLibraryContribution)

  try {
    const { container } = mount('/artifacts?tab=rov')
    expect(screen.getByRole('tab', { name: 'ROV Livraria' }).getAttribute('aria-selected')).toBe('true')
    expect(container.querySelectorAll('.cdos-rov-card')).toHaveLength(20)
    fireEvent.click(screen.getAllByRole('button', { name: /Abrir e copiar/ })[0])
    expect(screen.getByRole('dialog')).toBeTruthy()

    act(() => dispose())
    expect(screen.queryByRole('tab', { name: 'ROV Livraria' })).toBeNull()
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(container.querySelector('.cdos-rov')).toBeNull()
    expect(screen.getAllByRole('tab').map(tab => tab.getAttribute('data-tab-id'))).toEqual(['all', 'image', 'file', 'link'])
    await waitFor(() => expect(listAllProfileSessions).toHaveBeenCalled())

    act(() => { dispose = createPluginContext('centraldark-visual').register(rovLibraryContribution) })
    expect(screen.getByRole('tab', { name: 'ROV Livraria' }).getAttribute('aria-selected')).toBe('true')
    expect(container.querySelectorAll('.cdos-rov-card')).toHaveLength(20)
    expect(screen.queryByRole('dialog')).toBeNull()
  } finally {
    act(() => dispose())
    if (previous) {Object.defineProperty(Element.prototype, 'scrollIntoView', previous)}
    else {Reflect.deleteProperty(Element.prototype, 'scrollIntoView')}
  }
})

it('does not allow a Library extension to shadow native tabs or duplicate URL values', () => {
  const render = () => null
  const tab = (id: string, tabId: string, label: string) => ({ id, area: LIBRARY_TABS_AREA, data: { tabId, label }, render })
  expect(resolveLibraryTabs([
    tab('native', 'all', 'Not All'),
    tab('invalid', 'bad&query', 'Invalid'),
    tab('first', 'recipe', 'Recipes'),
    tab('duplicate', 'recipe', 'Duplicate'),
    tab('blank', 'other', '  ')
  ], ['all', 'image', 'file', 'link'])).toEqual([
    { id: 'recipe', label: 'Recipes', contributionId: 'first', render }
  ])
})
