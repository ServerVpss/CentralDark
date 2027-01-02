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
import type { ComponentType, ReactNode, RefObject } from 'react'

import type { Contribution } from './types'

/** One optional rail presentation. The host owns the native navigation, resize
 * and accessibility contracts. The first usable registered layout wins;
 * unregistering it restores the native layout without changing saved prefs. */
export const SIDEBAR_NAV_LAYOUT_AREA = 'sidebarNav.layout'

export interface SidebarNavLayoutItem {
  id: string
  area: string
  label: string
  route?: string
  active: boolean
}

/** Visual overrides only. The native row keeps its click, focus, metric,
 * context-menu, unread and panel-toggle behavior. */
export interface SidebarNavRowPresentation {
  buttonClassName?: string
  iconClassName?: string
  labelClassName?: string
  icon?: ReactNode
  trailing?: ReactNode
}

export interface SidebarNavLayoutProps {
  items: readonly SidebarNavLayoutItem[]
  primaryItems: readonly SidebarNavLayoutItem[]
  pluginItems: readonly SidebarNavLayoutItem[]
  collapsed: boolean
  compact: boolean
  effectiveWidth: number
  navId: string
  navRef: RefObject<HTMLElement | null>
  toggleNav: () => void
  /** Only known, currently registered native rows are accepted. */
  navigateTo: (id: string) => void
  renderRow: (id: string, presentation?: SidebarNavRowPresentation) => ReactNode
  footer?: ReactNode
  footerBell?: ReactNode
  settings: ReactNode
  update: ReactNode
  appVersion?: string
  search: () => void
}

export interface SidebarNavLayoutContribution {
  rootClassName?: string
  collapsedClassName?: string
  Layout: ComponentType<SidebarNavLayoutProps>
}

export function resolveSidebarNavLayout(contributions: readonly Contribution[], failed?: Contribution | null) {
  for (const contribution of contributions) {
    if (contribution === failed) {
      continue
    }

    const data = contribution.data as SidebarNavLayoutContribution | undefined
    if (typeof data?.Layout === 'function') {
      return { contribution, data }
    }
  }

  return null
}
