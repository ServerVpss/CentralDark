import '@xyflow/react/dist/style.css'
import './flow.css'

import { useI18n } from '@hermes/plugin-sdk'
import {
  Background,
  type Connection,
  ConnectionLineType,
  Controls,
  type EdgeChange,
  MarkerType,
  type NodeChange,
  ReactFlow,
  ReactFlowProvider,
  useReactFlow
} from '@xyflow/react'
// Canvas, selection, drop, fit and keyboard guards adapted from DeskcommCRM. See ./NOTICE.md.
import { useCallback, useMemo, useState } from 'react'

import { Button } from '../button'

import { edgeTypes, type LigacaoDoHarness, nodeTypes, type NoDoHarness } from './CaixaDoHarness'
import {
  addDraftBlock,
  connectDraft,
  type FlowDraft,
  flowDraftProblems,
  organizeDraft,
  removeDraftBlock,
  serializeFlowDraft,
  updateDraftBlock
} from './draft-model'
import { FLOW_ARIA } from './NativeOrganogramFlow'
import { PainelDaCaixa } from './PainelDaCaixa'
import { DND_DO_FLUXO, type ItemDaPaleta, PaletaDoFluxo } from './PaletaDoFluxo'
import { visualDoBloco } from './visual'

interface Props {
  draft: FlowDraft
  onChange: (draft: FlowDraft) => void
  onPrepare: (text: string) => Promise<boolean>
  canPrepare: boolean
  roles: readonly string[]
}

function CanvasDoHarness({ draft, onChange, onPrepare, canPrepare, roles }: Props) {
  const { t } = useI18n()
  const { fitView, screenToFlowPosition } = useReactFlow()
  const ariaLabels = useMemo(
    () => ({
      ...FLOW_ARIA,
      'controls.zoomIn': t?.desktop?.zoomIn || FLOW_ARIA['controls.zoomIn'],
      'controls.zoomOut': t?.desktop?.zoomOut || FLOW_ARIA['controls.zoomOut'],
      'controls.fitView': t?.desktop?.resetZoom || FLOW_ARIA['controls.fitView']
    }),
    [t?.desktop?.zoomIn, t?.desktop?.zoomOut, t?.desktop?.resetZoom]
  )
  const [selectedNode, setSelectedNode] = useState<string | null>(
    draft.nodes.find(node => node.kind === 'intent')?.id ?? null
  )
  const [selectedLink, setSelectedLink] = useState<string | null>(null)
  const [notice, setNotice] = useState('')
  const [preparing, setPreparing] = useState(false)
  const problems = useMemo(() => flowDraftProblems(draft), [draft])
  const nodes = useMemo<NoDoHarness[]>(
    () =>
      draft.nodes.map(node => ({
        id: node.id,
        type: 'harness',
        position: node.position,
        selected: node.id === selectedNode,
        ariaLabel: visualDoBloco(node.kind).paleta,
        data: {
          kind: node.kind,
          title: visualDoBloco(node.kind).paleta,
          subtitle: node.text || 'Descreva este bloco',
          status: 'Rascunho',
          active: false,
          entrada: node.kind !== 'intent',
          saida: true,
          stage: node.role ? 'Função solicitada: ' + node.role : undefined
        }
      })),
    [draft.nodes, selectedNode]
  )
  const edges = useMemo<LigacaoDoHarness[]>(
    () =>
      draft.links.map(link => ({
        ...link,
        type: 'harness',
        selected: link.id === selectedLink,
        markerEnd: { type: MarkerType.ArrowClosed }
      })),
    [draft.links, selectedLink]
  )

  const add = useCallback(
    (kind: ItemDaPaleta, position?: { x: number; y: number }) => {
      const result = addDraftBlock(draft, kind, position ? null : selectedNode, position)
      if (!result.id) {
        setNotice(result.error ?? 'Limite de 64 blocos neste rascunho.')
        return
      }
      onChange(position ? result.draft : organizeDraft(result.draft))
      setSelectedNode(result.id)
      setSelectedLink(null)
      setNotice('Bloco adicionado ao rascunho.')
    },
    [draft, selectedNode, onChange]
  )
  const onConnect = useCallback(
    (connection: Connection) => {
      const result = connectDraft(draft, connection.source, connection.target)
      if (result.error) {
        setNotice(result.error)
        return
      }
      onChange(result.draft)
      setNotice('Ligação adicionada ao rascunho.')
    },
    [draft, onChange]
  )
  const onDrop = useCallback(
    (event: React.DragEvent) => {
      event.preventDefault()
      const kind = event.dataTransfer.getData(DND_DO_FLUXO)
      if (kind !== 'task' && kind !== 'criterion') {
        return
      }
      const point = screenToFlowPosition({ x: event.clientX, y: event.clientY })
      add(kind, { x: Math.round(point.x - 112), y: Math.round(point.y - 24) })
    },
    [screenToFlowPosition, add]
  )
  const onNodesChange = useCallback(
    (changes: NodeChange<NoDoHarness>[]) => {
      const positions = new Map(
        changes.flatMap(change =>
          change.type === 'position' && change.position ? [[change.id, change.position] as const] : []
        )
      )
      const selected = changes.find(change => change.type === 'select' && change.selected)
      const deselected = changes.find(change => change.type === 'select' && !change.selected)
      if (positions.size) {
        onChange({
          ...draft,
          nodes: draft.nodes.map(node =>
            positions.has(node.id) ? { ...node, position: positions.get(node.id)! } : node
          )
        })
      }
      if (selected?.type === 'select') {
        setSelectedNode(selected.id)
        setSelectedLink(null)
      } else if (deselected?.type === 'select' && deselected.id === selectedNode) {
        setSelectedNode(null)
      }
    },
    [draft, onChange, selectedNode]
  )
  const onEdgesChange = useCallback(
    (changes: EdgeChange<LigacaoDoHarness>[]) => {
      const selected = changes.find(change => change.type === 'select' && change.selected)
      const deselected = changes.find(change => change.type === 'select' && !change.selected)
      if (selected?.type === 'select') {
        setSelectedLink(selected.id)
        setSelectedNode(null)
      } else if (deselected?.type === 'select' && deselected.id === selectedLink) {
        setSelectedLink(null)
      }
    },
    [selectedLink]
  )
  const remove = useCallback(() => {
    if (selectedNode) {
      const next = removeDraftBlock(draft, selectedNode)
      if (next === draft) {
        setNotice('A intenção principal permanece no fluxo.')
        return
      }
      onChange(next)
      setSelectedNode(null)
    } else if (selectedLink) {
      onChange({ ...draft, links: draft.links.filter(link => link.id !== selectedLink) })
      setSelectedLink(null)
    }
  }, [draft, selectedNode, selectedLink, onChange])
  const clearSelection = useCallback(() => {
    setSelectedNode(null)
    setSelectedLink(null)
  }, [])
  const prepare = async () => {
    if (!canPrepare || preparing || problems.length > 0) {
      return
    }
    setPreparing(true)
    try {
      const confirmed = await onPrepare(serializeFlowDraft(draft))
      setNotice(
        confirmed ? 'Pedido preparado no compositor Hermes.' : 'Não foi possível confirmar o rascunho no compositor.'
      )
    } catch {
      setNotice('Não foi possível preparar o pedido. O rascunho visual foi preservado.')
    } finally {
      setPreparing(false)
    }
  }
  return (
    <div
      className="cr-flow-editor"
      onKeyDown={event => {
        const target = event.target as HTMLElement
        const typing = /INPUT|TEXTAREA|SELECT/.test(target.tagName) || target.isContentEditable
        if ((event.key === 'Delete' || event.key === 'Backspace') && !typing && (selectedNode || selectedLink)) {
          event.preventDefault()
          remove()
        }
      }}
    >
      <div className="cr-flow-toolbar">
        <div>
          <strong>Fluxos de coordenação</strong>
          <small>Rascunho visual · execução pelo Hermes</small>
        </div>
        <Button
          onClick={() => {
            onChange(organizeDraft(draft))
            requestAnimationFrame(() => {
              void fitView({ padding: 0.2, duration: 0 })
            })
          }}
          size="sm"
          type="button"
          variant="outline"
        >
          Organizar
        </Button>
        <Button
          disabled={!canPrepare || preparing || problems.length > 0}
          onClick={() => {
            void prepare()
          }}
          size="sm"
          type="button"
        >
          {preparing ? 'Preparando…' : 'Preparar no Hermes'}
        </Button>
      </div>
      {!canPrepare && (
        <p className="cr-flow-caption" role="note">
          Conecte uma fonte Hermes para preparar este pedido no chat.
        </p>
      )}
      {notice && (
        <p className="cr-flow-caption" role={notice.startsWith('Não foi possível') ? 'alert' : 'status'}>
          {notice}
        </p>
      )}
      <div className="cr-flow-editor-body">
        <PaletaDoFluxo atLimit={draft.nodes.length >= 64} onAdd={kind => add(kind)} />
        <div
          aria-label="Editor visual de fluxos"
          className="cr-flow-canvas"
          data-testid="designer-canvas"
          onDragOver={event => {
            event.preventDefault()
            event.dataTransfer.dropEffect = 'move'
          }}
          onDrop={onDrop}
          role="region"
        >
          <ReactFlow<NoDoHarness, LigacaoDoHarness>
            ariaLabelConfig={ariaLabels}
            connectionLineType={ConnectionLineType.SmoothStep}
            deleteKeyCode={null}
            edges={edges}
            edgesReconnectable={false}
            edgeTypes={edgeTypes}
            fitView
            fitViewOptions={{ padding: 0.2, maxZoom: 1 }}
            maxZoom={1.7}
            minZoom={0.2}
            nodes={nodes}
            nodeTypes={nodeTypes}
            onConnect={onConnect}
            onEdgeClick={(_, edge) => {
              setSelectedLink(edge.id)
              setSelectedNode(null)
            }}
            onEdgesChange={onEdgesChange}
            onNodeClick={(_, node) => {
              setSelectedNode(node.id)
              setSelectedLink(null)
            }}
            onNodesChange={onNodesChange}
            onPaneClick={clearSelection}
          >
            <Background />
            <Controls />
          </ReactFlow>
        </div>
        <PainelDaCaixa
          link={draft.links.find(link => link.id === selectedLink)}
          node={draft.nodes.find(node => node.id === selectedNode)}
          onChange={(id, patch) => onChange(updateDraftBlock(draft, id, patch))}
          onRemove={remove}
          problems={problems}
          roles={roles}
        />
      </div>
    </div>
  )
}

// Provider boundary reused from DesignerDeAutomacao.tsx; no CRM request or backend.
export function HarnessFlowEditor(props: Props) {
  return (
    <ReactFlowProvider>
      <CanvasDoHarness {...props} />
    </ReactFlowProvider>
  )
}
