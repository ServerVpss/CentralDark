import { cn } from '@hermes/plugin-sdk'
import {
  BaseEdge,
  type Edge,
  type EdgeProps,
  getSmoothStepPath,
  Handle,
  type Node,
  type NodeProps,
  Position
} from '@xyflow/react'
// Card/Handle structure adapted from CaixaDaAutomacao.tsx. See ./NOTICE.md.
import { memo } from 'react'

import { visualDoBloco } from './visual'

export type FlowPulseDirection = 'out' | 'back' | 'error'
export interface RoutedPulse {
  id: string
  key: string
  direction: FlowPulseDirection
  outcome: 'neutral' | 'success' | 'failure'
  delayMs: number
  durationMs: number
}
export function pulseKeyPoints(direction: FlowPulseDirection): '0;1' | '1;0' {
  return direction === 'out' ? '0;1' : '1;0'
}

export interface DadosNaTela extends Record<string, unknown> {
  kind: string
  title: string
  subtitle: string
  status: string
  statusKey?: string
  active: boolean
  entrada: boolean
  saida: boolean
  model?: string
  roleName?: string
  stage?: string
  problemas?: string[]
  nativeTask?: boolean
}

export type NoDoHarness = Node<DadosNaTela, 'harness'>
export interface DadosDaLigacao extends Record<string, unknown> {
  pulses?: readonly RoutedPulse[]
  structural?: boolean
}
export type LigacaoDoHarness = Edge<DadosDaLigacao, 'harness'>

export const CaixaDoHarness = memo(function CaixaDoHarness({
  id,
  data,
  selected,
  isConnectable
}: NodeProps<NoDoHarness>) {
  const problemas = data.problemas ?? []
  const visual = visualDoBloco(data.roleName ?? data.kind)
  const Icone = visual.icon
  return (
    <div
      className={cn(
        'cr-flow-node',
        visual.borderClassName,
        data.roleName && data.roleName !== 'CHEFE' && 'cr-org-node',
        data.nativeTask && 'cr-org-live-task',
        selected && 'selected',
        problemas.length > 0 && 'has-error'
      )}
      data-active={data.active}
      data-kind={data.kind}
      data-status={data.statusKey ?? 'unknown'}
      data-status-label={data.status}
      data-testid={`caixa-${id}`}
    >
      {data.entrada && <Handle isConnectable={isConnectable} position={Position.Top} type="target" />}
      <div className="cr-flow-node-heading">
        <span className={visual.chipClassName}>
          <Icone aria-hidden size={18} />
        </span>
        <div>
          {data.stage && <small className="cr-flow-stage">{data.stage}</small>}
          <strong>{data.title}</strong>
          <p>{data.subtitle}</p>
        </div>
      </div>
      <span className="cr-flow-state" data-active={data.active}>
        {data.status}
      </span>
      {data.model && <small className="cr-flow-model">{data.model}</small>}
      {problemas.length > 0 && (
        <p className="cr-flow-error" role="alert">
          {problemas[0]}
        </p>
      )}
      {data.saida && <Handle isConnectable={isConnectable} position={Position.Bottom} type="source" />}
    </div>
  )
})

export const LigacaoDoHarnessView = memo(function LigacaoDoHarnessView(props: EdgeProps<LigacaoDoHarness>) {
  const [path] = getSmoothStepPath(props)
  const pulses = props.data?.pulses ?? []
  return (
    <g className="cr-flow-wire" data-structural={props.data?.structural || undefined}>
      <BaseEdge id={props.id} markerEnd={props.markerEnd} path={path} style={props.style} />
      {pulses.map(pulse => (
        <circle
          aria-hidden="true"
          className="cr-flow-pulse"
          data-direction={pulse.direction}
          data-outcome={pulse.outcome}
          key={`${pulse.id}:${pulse.key}`}
          r="4"
        >
          <animateMotion
            begin={`${pulse.delayMs}ms`}
            calcMode="linear"
            dur={`${pulse.durationMs}ms`}
            keyPoints={pulseKeyPoints(pulse.direction)}
            keyTimes="0;1"
            path={path}
            repeatCount="1"
          />
        </circle>
      ))}
    </g>
  )
})

// Reused CRM invariant: stable registries prevent node remounts while dragging.
export const nodeTypes = { harness: CaixaDoHarness }
export const edgeTypes = { harness: LigacaoDoHarnessView }
