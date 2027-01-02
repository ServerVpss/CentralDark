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
import type { ComponentType, RefAttributes, SVGProps } from 'react'

import { useContributions } from './react/use-contributions'

/** Optional, presentational overrides. No application state or effects are delegated. */
export const VISUAL_ICON_AREA = 'visual.icons'

export type VisualIconProps = Omit<SVGProps<SVGSVGElement>, 'ref' | 'stroke'> & {
  size?: number | string
  stroke?: number | string
  title?: string
}

export interface VisualIconContribution {
  glyphs: readonly string[]
  component: ComponentType<VisualIconProps & RefAttributes<SVGSVGElement>>
}

/** Resolve by active registry contribution; the host keeps its native fallback. */
export function useVisualIcon(glyph: string | null | undefined): VisualIconContribution['component'] | undefined {
  const entries = useContributions(VISUAL_ICON_AREA)
  if (!glyph) {
    return undefined
  }
  for (const entry of entries) {
    const data = entry.data as Partial<VisualIconContribution> | undefined
    if (Array.isArray(data?.glyphs) && data.glyphs.includes(glyph) && data.component) {
      return data.component
    }
  }
  return undefined
}
