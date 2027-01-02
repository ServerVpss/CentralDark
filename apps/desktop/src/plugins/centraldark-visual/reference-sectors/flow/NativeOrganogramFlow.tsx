import '@xyflow/react/dist/style.css'
import './flow.css'

import { useI18n } from '@hermes/plugin-sdk'
import type { useHermesOrganogram } from '@hermes/plugin-sdk'
import { Background, Controls, MarkerType, ReactFlow, ReactFlowProvider } from '@xyflow/react'
import { useMemo } from 'react'

import { edgeTypes, type LigacaoDoHarness, nodeTypes, type NoDoHarness, type RoutedPulse } from './CaixaDoHarness'
export type HermesWork = ReturnType<typeof useHermesOrganogram>
export interface OrganogramRole {
  name: string
  role: string
  team: string
  model: string
  status: string
  task: string
}
const MAX_VISIBLE_PULSES = 32
const MAX_PULSE_ROUTE_EDGES = 64
export const PULSE_VISUAL_BUDGET_MS = 800

export function pulseTiming(segmentCount: number, index: number) {
  const durationMs = PULSE_VISUAL_BUDGET_MS / segmentCount
  return { delayMs: index * durationMs, durationMs }
}

export function pulseOutcome(direction: string, status?: string): RoutedPulse['outcome'] {
  if (direction === 'error' || (direction === 'back' && (status === 'failed' || status === 'interrupted'))) {
    return 'failure'
  }
  if (direction === 'back' && status === 'completed') {
    return 'success'
  }
  return 'neutral'
}

function routedPulse(
  pulse: { id: string; key: string; direction: string } | undefined,
  status?: string
): RoutedPulse | undefined {
  if (!pulse || (pulse.direction !== 'out' && pulse.direction !== 'back' && pulse.direction !== 'error')) {
    return undefined
  }
  return { ...pulse, direction: pulse.direction, outcome: pulseOutcome(pulse.direction, status), ...pulseTiming(1, 0) }
}

export const FLOW_ARIA = {
  'controls.zoomIn': 'Aproximar',
  'controls.zoomOut': 'Afastar',
  'controls.fitView': 'Enquadrar',
  'controls.interactive': 'Alternar interação',
  'node.a11yDescription.default': 'Use Enter para selecionar o bloco.',
  'node.a11yDescription.keyboardDisabled': 'Use Enter para selecionar o bloco.',
  'edge.a11yDescription.default': 'Use Enter para selecionar a ligação.',
  'edge.a11yDescription.keyboardDisabled': 'Ligação entre blocos.'
}

const statusLabels: Record<string, string> = {
  queued: 'Fila',
  running: 'Executando',
  completed: 'Concluído',
  failed: 'Falhou',
  interrupted: 'Interrompido'
}

// This is a view of the existing observer. Role links never claim a runtime identity.
export function projectNativeFlow(
  work: HermesWork,
  roles: readonly OrganogramRole[],
  selected: string,
  scopeKey: string
) {
  const scope = JSON.stringify([scopeKey, work.owner?.connectionId ?? null, work.owner?.profile ?? null, work.source])
  const safeId = (parts: readonly string[]) => `flow-${encodeURIComponent(JSON.stringify(parts))}`
  const roleId = (name: string) => safeId([scope, 'role', name])
  const taskId = (id: string) => safeId([scope, 'task', id])
  const tasks = work.available ? work.tasks : []
  const taskById = new Map(tasks.map(task => [task.id, task]))
  const knownTasks = new Set(tasks.map(task => task.id))
  const parents = new Set(tasks.map(task => task.parentId).filter((id): id is string => Boolean(id)))
  const visiblePulses = tasks
    .flatMap(task => {
      const pulse = routedPulse(work.pulses[task.id], task.status)
      return pulse ? [pulse] : []
    })
    .slice(-MAX_VISIBLE_PULSES)
  const pulseRoutes = new Map<string, RoutedPulse[]>()
  const roleRouteAvailable = roles.some(role => role.name === 'SOL') && roles.some(role => role.name === 'Hermes')
  for (const pulse of visiblePulses) {
    if (!roleRouteAvailable) {
      continue
    }
    const ancestry: string[] = []
    const seen = new Set<string>()
    let current = taskById.get(pulse.id)
    while (current && !seen.has(current.id) && ancestry.length < MAX_PULSE_ROUTE_EDGES - 2) {
      ancestry.unshift(current.id)
      seen.add(current.id)
      current = current.parentId ? taskById.get(current.parentId) : undefined
    }
    if (current && (seen.has(current.id) || ancestry.length === MAX_PULSE_ROUTE_EDGES - 2)) {
      continue
    }
    const segments = [
      JSON.stringify(['role-link', 'CHEFE', 'SOL']),
      JSON.stringify(['role-link', 'SOL', 'Hermes']),
      ...ancestry.map(id => JSON.stringify(['native-link', scope, id]))
    ]
    const ordered = pulse.direction === 'out' ? segments : segments.reverse()
    const segmentCount = ordered.length
    ordered.forEach((edgeId, index) => {
      const routed = { ...pulse, ...pulseTiming(segmentCount, index) }
      pulseRoutes.set(edgeId, [...(pulseRoutes.get(edgeId) ?? []), routed])
    })
  }
  const nodes: NoDoHarness[] = [
    {
      id: roleId('CHEFE'),
      type: 'harness',
      position: { x: 280, y: 0 },
      selectable: false,
      data: {
        kind: 'intent',
        title: 'Intenção do CHEFE',
        subtitle: work.goal?.title ?? 'Objetivo e critérios',
        status: 'Papel organizacional',
        active: false,
        entrada: false,
        saida: true,
        roleName: 'CHEFE'
      }
    }
  ]
  let branch = 0
  for (const role of roles) {
    const coordinate =
      role.name === 'SOL' ? { x: 280, y: 180 } : { x: (branch % 3) * 280, y: 380 + Math.floor(branch++ / 3) * 190 }
    nodes.push({
      id: roleId(role.name),
      type: 'harness',
      position: coordinate,
      selected: selected === role.name,
      ariaLabel: role.name + ': ' + role.status,
      data: {
        kind: 'role',
        roleName: role.name,
        title: role.name,
        subtitle: role.role,
        status: role.status,
        active: role.name === 'Hermes' && work.active,
        entrada: true,
        saida: true,
        model: role.name === 'Hermes' ? work.model : undefined
      }
    })
  }
  const edges: LigacaoDoHarness[] = []
  const structural = (source: string, target: string) =>
    edges.push({
      id: JSON.stringify(['role-link', source, target]),
      source: roleId(source),
      target: roleId(target),
      type: 'harness',
      data: { structural: true, pulses: pulseRoutes.get(JSON.stringify(['role-link', source, target])) ?? [] },
      markerEnd: { type: MarkerType.ArrowClosed },
      selectable: false
    })
  structural('CHEFE', 'SOL')
  for (const role of roles) {
    if (role.name !== 'SOL') {
      structural('SOL', role.name)
    }
  }
  tasks.forEach((task, index) => {
    const id = taskId(task.id)
    nodes.push({
      id,
      type: 'harness',
      position: { x: (index % 3) * 280, y: 810 + Math.floor(index / 3) * 180 },
      ariaLabel: 'Delegação: ' + task.goal,
      data: {
        kind: 'task',
        title: task.goal,
        subtitle: 'Delegação observada no Hermes',
        status: statusLabels[task.status] ?? 'Desconhecido',
        statusKey: task.status,
        active: task.status === 'running',
        entrada: true,
        saida: parents.has(task.id),
        model: task.model,
        nativeTask: true
      }
    })
    const source =
      task.parentId && task.parentId !== task.id && knownTasks.has(task.parentId)
        ? taskId(task.parentId)
        : roleId('Hermes')
    edges.push({
      id: JSON.stringify(['native-link', scope, task.id]),
      source,
      target: id,
      type: 'harness',
      data: { pulses: pulseRoutes.get(JSON.stringify(['native-link', scope, task.id])) ?? [] },
      markerEnd: { type: MarkerType.ArrowClosed },
      selectable: false
    })
  })
  return { nodes, edges }
}

interface Props {
  work: HermesWork
  roles: readonly OrganogramRole[]
  selected: string
  scopeKey: string
  onSelect: (name: string) => void
}

export function NativeOrganogramFlow({ work, roles, selected, scopeKey, onSelect }: Props) {
  const { t } = useI18n()
  const graph = useMemo(() => projectNativeFlow(work, roles, selected, scopeKey), [work, roles, selected, scopeKey])
  const ariaLabels = useMemo(
    () => ({
      ...FLOW_ARIA,
      'controls.zoomIn': t?.desktop?.zoomIn || FLOW_ARIA['controls.zoomIn'],
      'controls.zoomOut': t?.desktop?.zoomOut || FLOW_ARIA['controls.zoomOut'],
      'controls.fitView': t?.desktop?.resetZoom || FLOW_ARIA['controls.fitView']
    }),
    [t?.desktop?.zoomIn, t?.desktop?.zoomOut, t?.desktop?.resetZoom]
  )
  const visibleTasks = work.available ? work.tasks : []
  return (
    <div className="cr-flow-native" data-source={work.source}>
      <div aria-label="Organograma dos agentes" className="cr-flow-canvas" role="region">
        <ReactFlowProvider>
          <ReactFlow<NoDoHarness, LigacaoDoHarness>
            ariaLabelConfig={ariaLabels}
            deleteKeyCode={null}
            edges={graph.edges}
            edgesReconnectable={false}
            edgeTypes={edgeTypes}
            fitView
            fitViewOptions={{ padding: 0.12, maxZoom: 1 }}
            maxZoom={1.7}
            minZoom={0.2}
            nodes={graph.nodes}
            nodesConnectable={false}
            nodesDraggable={false}
            nodeTypes={nodeTypes}
            onNodeClick={(_, node) => {
              if (node.data.roleName && node.data.roleName !== 'CHEFE') {
                onSelect(node.data.roleName)
              }
            }}
          >
            <Background />
            <Controls showInteractive={false} />
          </ReactFlow>
        </ReactFlowProvider>
      </div>
      <p className="cr-flow-caption">
        As funções mantêm a organização da equipe. Brilho e pulsos de delegação usam os estados e eventos recebidos pelo
        Hermes.
      </p>
      {visibleTasks.length === 0 && (
        <p className="cr-empty">
          {work.available ? 'Nenhuma delegação identificada nesta fonte.' : 'Sem fonte de atividade comprovada.'}
        </p>
      )}
    </div>
  )
}
