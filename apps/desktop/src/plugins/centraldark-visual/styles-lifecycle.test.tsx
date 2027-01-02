/* #OBSERVACOES#
 * @owner: desktop-plugin-sdk
 * @doc_ref: apps/desktop/src/plugins/centraldark-visual/README.md
 * @last_updated: 2027-01-02T10:10:00.493Z
 * @escopo: Isolamento da casca e contratos genéricos do host
 * @implementado: Ciclo e navegação por contribuições nativas; sem dependência privada.
 * @pendente: Título/bandeja, release e gates integrais não homologados.
 * @estado: revisão do recorte comprovado; candidato local, sem publicação.
 * @next_cursor: concluir regressão e conferir checkpoint HERMES-CORE.
 */
import { describe, expect, it } from 'vitest'

import { mountVisualStyles } from './styles-lifecycle'

// Styles are installed globally and the real CSS targets the document root.
describe('bundled visual styles follow the plugin lifetime', () => {
  const selector = 'style[data-centraldark-visual-style]'

  it('does not install a stylesheet at module import and removes every sheet on disable', () => {
    expect(window.document.querySelectorAll(selector)).toHaveLength(0)
    const disposers: Array<() => void> = []
    const enable = () => mountVisualStyles({ onDispose: fn => disposers.push(fn) })
    const disable = () => disposers.splice(0).forEach(fn => fn())

    enable()
    const first = Array.from(window.document.querySelectorAll(selector), node => node.textContent)
    expect(first.length).toBeGreaterThan(10)
    expect(first.some(css => css?.includes('.cd-ragnarok-ready'))).toBe(true)
    expect(first.some(css => css?.includes('.cdos-rov'))).toBe(true)
    disable()
    expect(window.document.querySelectorAll(selector)).toHaveLength(0)
    enable()
    expect(Array.from(window.document.querySelectorAll(selector), node => node.textContent)).toEqual(first)
    disable()
    expect(window.document.querySelectorAll(selector)).toHaveLength(0)
  })

  it('matches the real nested page frame only while the visual plugin is enabled', () => {
    const root = window.document.documentElement
    const shell = root.getAttribute('data-shell')
    const host = root.getAttribute('data-hermes-desktop-host')
    const overlay = root.ownerDocument.createElement('section')
    overlay.setAttribute('data-overlay-surface', '')
    overlay.setAttribute('data-page-surface', 'true')
    const wrapper = overlay.appendChild(root.ownerDocument.createElement('div'))
    const surface = wrapper.appendChild(root.ownerDocument.createElement('div'))
    surface.setAttribute('data-glass-raised', '')
    root.ownerDocument.body.appendChild(overlay)
    root.setAttribute('data-shell', 'portal')
    root.removeAttribute('data-hermes-desktop-host')
    const disposers: Array<() => void> = []
    try {
      mountVisualStyles({ onDispose: fn => disposers.push(fn) })
      const css = Array.from(window.document.querySelectorAll(selector)).map(node => node.textContent).join('\n')
      const rule = css.match(/:root\[data-shell='portal'\]:not\(\[data-hermes-desktop-host='browser'\]\)\s+\[data-overlay-surface\]\[data-page-surface\]:not\(\[data-in-tile\]\)\s*>\s*div\s*>\s*\[data-glass-raised\](?=\s*\{)/)?.[0]
      expect(rule).toBeDefined()
      expect(root.ownerDocument.querySelector(rule!)).toBe(surface)
      overlay.setAttribute('data-in-tile', '')
      expect(root.ownerDocument.querySelector(rule!)).toBeNull()
      overlay.removeAttribute('data-in-tile')
      root.setAttribute('data-hermes-desktop-host', 'browser')
      expect(root.ownerDocument.querySelector(rule!)).toBeNull()
    } finally {
      disposers.forEach(fn => fn())
      overlay.remove()
      if (shell === null) {root.removeAttribute('data-shell')}
      else {root.setAttribute('data-shell', shell)}
      if (host === null) {root.removeAttribute('data-hermes-desktop-host')}
      else {root.setAttribute('data-hermes-desktop-host', host)}
    }
    expect(window.document.querySelectorAll(selector)).toHaveLength(0)
  })
})
