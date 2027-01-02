/* #OBSERVACOES#
 * @owner: centraldark-visual
 * @doc_ref: apps/desktop/src/plugins/centraldark-visual/README.md
 * @last_updated: 2027-01-02T09:38:14.425Z
 * @escopo: Identidade, sidebar, ROV, cursor e mascote
 * @implementado: Marca, menus, 20 receitas e cursor preservados; preview fixo retirado.
 * @pendente: Aceite visual integral do pacote não concluído.
 * @estado: revisão do recorte comprovado; candidato local, sem publicação.
 * @next_cursor: concluir regressão e conferir checkpoint HERMES-CORE.
 */
import { forwardRef } from 'react'

import { useVisualIcon, type VisualIconProps } from '@/contrib/visual-icon'

/** The native pixel-style square alert used for both failed turns and plan limits.
 * An active visual contribution can replace only its glyph. */
export const SquareAlertIcon = forwardRef<SVGSVGElement, VisualIconProps>(function SquareAlertIcon(
  { size = 20, width = size, height = size, stroke: _stroke, title, ...props },
  ref
) {
  const Override = useVisualIcon('square-alert')
  if (Override) {
    return <Override {...props} height={height} ref={ref} size={size} title={title} width={width} />
  }

  return (
    <svg aria-hidden={props['aria-label'] || props['aria-labelledby'] || title ? undefined : true} fill="currentColor" focusable="false" {...props} height={height} ref={ref} viewBox="0 0 20 20" width={width}>
      {title && <title>{title}</title>}
      <rect height="1.667" width="13.333" x="3.333" y="1.667" />
      <rect height="1.667" width="13.333" x="3.333" y="16.667" />
      <rect height="13.333" width="1.667" x="16.667" y="3.333" />
      <rect height="13.333" width="1.667" x="1.667" y="3.333" />
      <rect height="6.667" width="1.667" x="9.167" y="5" />
      <rect height="1.667" width="1.667" x="9.167" y="13.333" />
    </svg>
  )
})
