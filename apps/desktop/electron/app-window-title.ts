/* #OBSERVACOES#
 * @owner: desktop-app-presentation
 * @doc_ref: apps/desktop/src/plugins/centraldark-visual/README.md
 * @last_updated: 2027-01-02T11:26:09.615Z
 * @escopo: Refatoração focal health, contrato nativo preservado.
 * @implementado: Receiver nativo de title/tray com sender/frame/URL/payload estritos.
 * @pendente: CI oficial do candidato final.
 * @estado: CC callback9; 15/15 title/tray, TS 0.
 * @next_cursor: acompanhar PR #2356 e checkpoint HERMES-CORE.
 */
/** Presentation only: never changes application identity, protocols or privileges. */
export interface AppPresentation {
  title: string
  trayOpenLabel: string
  trayQuitLabel: string
}
export const NATIVE_APP_PRESENTATION: AppPresentation = {
  title: 'Hermes',
  trayOpenLabel: 'Open Hermes',
  trayQuitLabel: 'Quit Hermes'
}

export function parseAppPresentation(raw: unknown): AppPresentation | null {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return null
  }
  const values = raw as Record<string, unknown>
  const result = { ...NATIVE_APP_PRESENTATION }
  for (const key of Object.keys(result) as (keyof AppPresentation)[]) {
    const value = values[key]
    if (value === undefined) {
      continue
    }
    if (
      typeof value !== 'string' ||
      value.length > 80 ||
      !value.trim() ||
      [...value].some(char => char.charCodeAt(0) < 32 || char.charCodeAt(0) === 127)
    ) {
      return null
    }
    result[key] = value.trim()
  }
  return result
}

/** The expected app document (not a guest, error page, or another origin). */
export function isAppPresentationUrl(url: string, expectedUrl: string): boolean {
  try {
    const actual = new URL(url)
    const expected = new URL(expectedUrl)
    return (
      actual.protocol === expected.protocol && actual.host === expected.host && actual.pathname === expected.pathname
    )
  } catch {
    return false
  }
}

type CaptionWindow = {
  setTitle(title: string): void
  on(event: 'page-title-updated', listener: (event: { preventDefault(): void }) => void): unknown
}

export function keepWindowsAppTitle(window: CaptionWindow, title = NATIVE_APP_PRESENTATION.title): void {
  window.setTitle(title)
  // Cancel only caption replacement; native error Reload listeners still receive the event.
  window.on('page-title-updated', event => event.preventDefault())
}

type PresentationWindow = CaptionWindow & {
  isDestroyed(): boolean
  once(event: 'closed', listener: () => void): unknown
}

/** One transient app-level presentation, applied to existing and new app windows. */
export function createAppWindowPresentation() {
  let current = { ...NATIVE_APP_PRESENTATION }
  const windows = new Set<PresentationWindow>()
  return {
    current: () => current,
    register(window: PresentationWindow, pinCaption: boolean) {
      windows.add(window)
      if (pinCaption) {
        keepWindowsAppTitle(window, current.title)
      } else {
        window.setTitle(current.title)
      }
      window.once('closed', () => windows.delete(window))
    },
    update(payload: unknown) {
      const next = parseAppPresentation(payload)
      if (!next) {
        return false
      }
      current = next
      for (const win of windows) {
        if (!win.isDestroyed()) {
          win.setTitle(current.title)
        }
      }
      return true
    }
  }
}

type PresentationEvent = {
  sender: { mainFrame: { url: string } }
  senderFrame: { url: string } | null
}
type PresentationHostWindow = {
  isDestroyed(): boolean
  webContents: PresentationEvent['sender']
}

/** The main renderer is the sole owner of app-level presentation. */
export function createAppPresentationReceiver(
  getMainWindow: () => PresentationHostWindow | null,
  getRendererUrl: () => string | null,
  presentation: ReturnType<typeof createAppWindowPresentation>,
  tray: { setPresentation(next: AppPresentation): void }
) {
  return (event: PresentationEvent, payload: unknown): void => {
    const mainWindow = getMainWindow()
    if (
      !mainWindow || mainWindow.isDestroyed() || event.sender !== mainWindow.webContents ||
      !event.senderFrame || event.senderFrame !== event.sender.mainFrame
    ) {
      return
    }

    const rendererUrl = getRendererUrl()
    if (!rendererUrl || !isAppPresentationUrl(event.senderFrame.url, rendererUrl)) {
      return
    }

    if (presentation.update(payload)) {
      tray.setPresentation(presentation.current())
    }
  }
}
