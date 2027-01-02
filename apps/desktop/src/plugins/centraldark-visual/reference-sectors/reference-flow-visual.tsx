import './reference-flow-visual.css'

import { Bot, Clock, Code, Hammer, Maximize, Minus, Plus, ShieldCheck, Sparkles, Target } from 'lucide-react'
// Structural roles and positions from the reference. No runtime observation or execution.
const roles = [
  { name: 'SOL', role: 'Coordenação central', Icon: Sparkles, x: 280, y: 180 },
  { name: 'Hermes', role: 'Executor principal', Icon: Bot, x: 0, y: 380 },
  { name: 'Codex', role: 'Engenharia', Icon: Code, x: 280, y: 380 },
  { name: 'Dot', role: 'Orquestrador', Icon: Clock, x: 560, y: 380 },
  { name: 'Forja', role: 'Compilação', Icon: Hammer, x: 0, y: 570 },
  { name: 'Revisor', role: 'Qualidade', Icon: ShieldCheck, x: 280, y: 570 }
]
function Node({ name, role, Icon, x, y }: { name: string; role: string; Icon: typeof Target; x: number; y: number }) {
  return (
    <foreignObject height={142} width={224} x={x} y={y}>
      <div className="cr-flow-node">
        <div className="cr-flow-node-heading">
          <span className="cr-flow-chip">
            <Icon size={18} />
          </span>
          <div>
            <strong>{name}</strong>
            <p>{role}</p>
          </div>
        </div>
        <span className="cr-flow-state">Papel organizacional</span>
      </div>
    </foreignObject>
  )
}
export function ReferenceOrganogram(_props: Record<string, unknown>) {
  return (
    <div className="cr-flow-native">
      <div aria-label="Organograma de referência" className="cr-flow-canvas cdos-static-flow">
        <svg aria-label="Organização estrutural do Hermes" role="img" viewBox="-16 -20 840 760">
          <g fill="none" opacity=".65" stroke="var(--gold)" strokeWidth="1.5">
            <path d="M392 122 V180" />
            {roles.slice(1).map(r => (
              <path d={'M392 302 V340 H' + (r.x + 112) + ' V' + r.y} key={r.name} />
            ))}
          </g>
          <Node Icon={Target} name="Intenção do CHEFE" role="Objetivo e critérios" x={280} y={0} />
          {roles.map(r => (
            <Node key={r.name} {...r} />
          ))}
        </svg>
        <div className="cdos-flow-controls">
          <button type="button">
            <Plus size={15} />
          </button>
          <button type="button">
            <Minus size={15} />
          </button>
          <button type="button">
            <Maximize size={15} />
          </button>
        </div>
      </div>
      <p className="cr-flow-caption">
        Organização de referência. Sem fonte de atividade comprovada; editor nativo pendente.
      </p>
    </div>
  )
}
export function ReferenceFlowEditor() {
  return (
    <div className="cr-flow-editor">
      <div className="cr-flow-toolbar">
        <div>
          <strong>Fluxos de coordenação</strong>
          <small>Rascunho visual · execução pelo Hermes</small>
        </div>
        <button type="button">Organizar</button>
        <button disabled type="button">
          Preparar no Hermes
        </button>
      </div>
      <p className="cr-flow-caption">Editor nativo não integrado nesta prévia.</p>
      <div className="cr-flow-editor-body">
        <aside className="cr-flow-palette">
          <strong>Blocos</strong>
          <button type="button">
            <Target size={16} /> Intenção
          </button>
          <button type="button">
            <Bot size={16} /> Tarefa
          </button>
          <button type="button">
            <ShieldCheck size={16} /> Critério
          </button>
        </aside>
        <div className="cr-flow-canvas cdos-static-flow">
          <svg viewBox="0 0 560 600">
            <Node Icon={Target} name="Intenção" role="Descreva este bloco" x={168} y={70} />
          </svg>
        </div>
        <aside className="cr-flow-inspector">
          <strong>Detalhes do bloco</strong>
          <label>
            Intenção
            <textarea placeholder="Descreva a intenção" />
          </label>
          <label>
            Função solicitada
            <select>
              <option>Hermes</option>
            </select>
          </label>
        </aside>
      </div>
    </div>
  )
}
