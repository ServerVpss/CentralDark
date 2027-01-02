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
import type { Contribution } from '@/contrib/types'

/** Plugin-provided tabs of the native Library; the host retains its own header and navigation. */
export const LIBRARY_TABS_AREA = 'library.tabs'

export interface LibraryTabContribution {
  /** URL query tab value. Native values are reserved, and duplicate values resolve once. */
  tabId: string
  label: string
}

export interface RegisteredLibraryTab {
  id: string
  label: string
  contributionId: string
  render: NonNullable<Contribution['render']>
}

/** The resolved registry is already ordered. A plugin can never shadow native filters. */
export function resolveLibraryTabs(
  contributions: readonly Contribution[],
  reservedIds: readonly string[]
): RegisteredLibraryTab[] {
  const seen = new Set(reservedIds)
  const tabs: RegisteredLibraryTab[] = []
  for (const contribution of contributions) {
    const data = contribution.data as Partial<LibraryTabContribution> | null | undefined
    if (typeof contribution.render !== 'function' || typeof data?.tabId !== 'string' ||
        !/^[a-z][a-z0-9_-]{0,63}$/.test(data.tabId) || typeof data.label !== 'string' || !data.label.trim() ||
        seen.has(data.tabId)) {
      continue
    }
    seen.add(data.tabId)
    tabs.push({ id: data.tabId, label: data.label, contributionId: contribution.id, render: contribution.render })
  }
  return tabs
}
