/**
 * Visible Windows window title. This is presentation only; Electron's app name,
 * package identity, userData path, protocols and update channel stay native.
 */
export const WINDOWS_APP_TITLE = 'CENTRAL DARK'

export function keepWindowsAppTitle(window: {
  setTitle(title: string): void
  on(event: 'page-title-updated', listener: (event: { preventDefault(): void }) => void): unknown
}): void {
  window.setTitle(WINDOWS_APP_TITLE)
  // Cancel only the native caption replacement. Other listeners still receive
  // the event, including the renderer-load error page's native Reload request.
  window.on('page-title-updated', event => event.preventDefault())
}
