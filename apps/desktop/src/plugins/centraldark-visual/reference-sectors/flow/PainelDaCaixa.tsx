// Header, controlled properties and connection panel adapted from DeskcommCRM. See ./NOTICE.md.
import { Button } from '../button'

import type { DraftLink, DraftNode } from './draft-model'
import { visualDoBloco } from './visual'

interface Props {
  node?: DraftNode
  link?: DraftLink
  roles: readonly string[]
  problems: readonly string[]
  onChange: (id: string, patch: { text?: string; role?: string }) => void
  onRemove: () => void
}

export function PainelDaCaixa({ node, link, roles, problems, onChange, onRemove }: Props) {
  const visual = visualDoBloco(node?.kind ?? 'intent')
  const Icone = visual.icon
  return (
    <aside aria-label="Propriedades do bloco" className="cr-flow-properties">
      <div className="cr-flow-node-heading">
        <span className={visual.chipClassName}>
          <Icone aria-hidden size={16} />
        </span>
        <div>
          <small className="cr-flow-stage">Rascunho</small>
          <h3>{node ? visual.paleta : link ? 'Ligação' : 'Seu fluxo'}</h3>
        </div>
      </div>
      {node ? (
        <>
          <label>
            Descrição do bloco
            <textarea
              aria-label="Descrição do bloco"
              maxLength={6000}
              onChange={event => onChange(node.id, { text: event.target.value })}
              rows={6}
              value={node.text}
            />
          </label>
          {node.kind === 'task' && (
            <label>
              Função solicitada
              <select
                aria-label="Função solicitada no fluxo"
                onChange={event => onChange(node.id, { role: event.target.value })}
                value={node.role ?? ''}
              >
                <option value="">Hermes decide</option>
                {node.role && !roles.includes(node.role) && (
                  <option disabled value={node.role}>
                    {node.role} (indisponível)
                  </option>
                )}
                {roles.map(role => (
                  <option key={role} value={role}>
                    {role}
                  </option>
                ))}
              </select>
            </label>
          )}
          {node.kind !== 'intent' && (
            <Button onClick={onRemove} size="sm" type="button" variant="outline">
              Remover bloco
            </Button>
          )}
        </>
      ) : link ? (
        <>
          <p>
            {link.source} → {link.target}
          </p>
          <Button onClick={onRemove} size="sm" type="button" variant="outline">
            Remover ligação
          </Button>
        </>
      ) : (
        <p>Selecione um bloco para editar o pedido, ou uma ligação para removê-la.</p>
      )}
      {problems.length > 0 && (
        <div className="cr-flow-problems" role="status">
          <strong>Para preparar no Hermes:</strong>
          <ul>
            {problems.map(problem => (
              <li key={problem}>{problem}</li>
            ))}
          </ul>
        </div>
      )}
      <small>
        A seleção de uma função é um pedido. Ela não habilita ferramentas nem altera a identidade de um agente.
      </small>
    </aside>
  )
}
