// Click/drag/capability guards adapted from PaletaDaAutomacao.tsx. See ./NOTICE.md.
import { Button } from '../button'

import type { DraftKind } from './draft-model'
import { visualDoBloco } from './visual'

export const DND_DO_FLUXO = 'application/x-centraldark-flow-block'
export type ItemDaPaleta = Exclude<DraftKind, 'intent'>

interface Props {
  onAdd: (kind: ItemDaPaleta) => void
  atLimit: boolean
}

export function PaletaDoFluxo({ onAdd, atLimit }: Props) {
  return (
    <aside aria-label="Paleta do fluxo" className="cr-flow-palette">
      <h3>Adicionar bloco</h3>
      {(['task', 'criterion'] as const).map(kind => {
        const visual = visualDoBloco(kind)
        const Icone = visual.icon
        const limitMessage = 'Limite de 64 blocos neste rascunho.'
        return (
          <Button
            aria-describedby={atLimit ? 'cr-flow-palette-limit' : undefined}
            aria-label={visual.paleta}
            data-testid={`paleta-${kind}`}
            disabled={atLimit}
            draggable={!atLimit}
            key={kind}
            onClick={() => onAdd(kind)}
            onDragStart={event => {
              event.dataTransfer.setData(DND_DO_FLUXO, kind)
              event.dataTransfer.effectAllowed = 'move'
            }}
            size="sm"
            type="button"
            variant="secondary"
          >
            <span className={visual.chipClassName}>
              <Icone aria-hidden size={14} />
            </span>
            <span>{visual.paleta}</span>
          </Button>
        )
      })}
      {atLimit && (
        <p id="cr-flow-palette-limit" role="status">
          Limite de 64 blocos neste rascunho. Remova um bloco para adicionar outro.
        </p>
      )}
      <p>Clique para inserir após a seleção. Arraste para posicionar e ligar à mão.</p>
      <p>Os blocos organizam o pedido. O Hermes decide a execução conforme suas ferramentas e permissões.</p>
    </aside>
  )
}
