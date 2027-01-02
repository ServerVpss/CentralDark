/* #OBSERVACOES#
 * @owner: desktop-plugin-sdk
 * @doc_ref: apps/desktop/src/plugins/centraldark-visual/README.md
 * @last_updated: 2027-01-02T09:38:14.425Z
 * @escopo: Isolamento da casca e contratos genéricos do host
 * @implementado: Ciclo e navegação por contribuições nativas; sem dependência privada.
 * @pendente: Título/bandeja, release e gates integrais não homologados.
 * @estado: revisão do recorte comprovado; candidato local, sem publicação.
 * @next_cursor: concluir regressão e conferir checkpoint HERMES-CORE.
 */
import { useLayoutEffect, useRef, useState } from 'react'

import { useRootAttribute } from '@/lib/root-attribute'

const edgeHost =
  '[data-pane-host][data-window-end]:not([data-zone-header]), [data-tree-group][data-zone-page][data-window-top][data-window-end]:not([data-zone-header])'
const layoutAttrs = [
  'data-pane-host',
  'data-tree-group',
  'data-window-end',
  'data-window-top',
  'data-zone-page',
  'data-zone-header',
  'data-plugin-page'
]
const nativePage = '[data-plugin-native-caption]'

/** The old caption selector's exact direct-child and pane-edge relation. */
export function nativeCaptionAtEdge(host: HTMLElement): boolean {
  return Boolean(
    host.isConnected &&
    host.hasAttribute('data-plugin-page') &&
    host.parentElement?.closest(edgeHost) &&
    Array.from(host.children).some(
      inner => inner.localName === 'div' && Array.from(inner.children).some(page => page.matches(nativePage))
    )
  )
}

/** Observe host placement and direct page mounting only, never transcript descendants. */
export function watchNativeCaption(host: HTMLElement, onChange: (active: boolean) => void): () => void {
  let ancestry: Node[] = []
  let direct: Node[] = []
  let last: boolean | undefined
  const observer = new MutationObserver(records => {
    if (
      records.some(
        record =>
          record.type === 'attributes' ||
          direct.includes(record.target) ||
          Array.from(record.removedNodes).some(node => ancestry.includes(node)) ||
          Array.from(record.addedNodes).some(node => ancestry.includes(node))
      )
    ) {
      refresh()
    }
  })
  function refresh() {
    observer.disconnect()
    ancestry = [host]
    direct = [host, ...Array.from(host.children).filter(inner => inner.localName === 'div')]
    for (const node of direct) {
      observer.observe(
        node,
        node === host
          ? { childList: true, attributes: true, attributeFilter: ['data-plugin-page'] }
          : { childList: true }
      )
    }
    for (const inner of direct.slice(1) as Element[]) {
      for (const page of Array.from(inner.children)) {
        observer.observe(page, { attributes: true, attributeFilter: ['data-plugin-native-caption'] })
      }
    }
    for (let parent = host.parentElement; parent; parent = parent.parentElement) {
      ancestry.push(parent)
      observer.observe(parent, { childList: true, attributes: true, attributeFilter: layoutAttrs })
    }
    const next = nativeCaptionAtEdge(host)
    if (last !== next) {
      last = next
      onChange(next)
    }
  }
  refresh()
  return () => observer.disconnect()
}

/** The host keeps the reference-counted marker alive only for its mounted native page. */
export function useNativeCaptionHost(enabled: boolean) {
  const ref = useRef<HTMLDivElement>(null)
  const [atEdge, setAtEdge] = useState(false)
  useLayoutEffect(() => {
    if (enabled && ref.current) {
      return watchNativeCaption(ref.current, setAtEdge)
    }
    setAtEdge(false)
  }, [enabled])
  useRootAttribute('data-native-plugin-caption', enabled && atEdge)
  return ref
}
