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
  return <aside className="cr-flow-palette" aria-label="Paleta do fluxo">
    <h3>Adicionar bloco</h3>
    {(['task', 'criterion'] as const).map(kind => {
      const visual = visualDoBloco(kind)
      const Icone = visual.icon
      const limitMessage = 'Limite de 64 blocos neste rascunho.'
      return <Button key={kind} type="button" variant="secondary" size="sm"
        draggable={!atLimit} disabled={atLimit}
        aria-label={visual.paleta}
        aria-describedby={atLimit ? 'cr-flow-palette-limit' : undefined}
        onDragStart={event => {
          event.dataTransfer.setData(DND_DO_FLUXO, kind)
          event.dataTransfer.effectAllowed = 'move'
        }} onClick={() => onAdd(kind)} data-testid={`paleta-${kind}`}>
        <span className={visual.chipClassName}><Icone size={14} aria-hidden /></span>
        <span>{visual.paleta}</span>
      </Button>
    })}
    {atLimit && <p id="cr-flow-palette-limit" role="status">Limite de 64 blocos neste rascunho. Remova um bloco para adicionar outro.</p>}
    <p>Clique para inserir após a seleção. Arraste para posicionar e ligar à mão.</p>
    <p>Os blocos organizam o pedido. O Hermes decide a execução conforme suas ferramentas e permissões.</p>
  </aside>
}
