import { render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import { pulseKeyPoints } from './CaixaDoHarness'
import type { HermesWork, OrganogramRole } from './NativeOrganogramFlow'
import { projectNativeFlow, PULSE_VISUAL_BUDGET_MS, pulseOutcome } from './NativeOrganogramFlow'
import { PainelDaCaixa } from './PainelDaCaixa'
import { PaletaDoFluxo } from './PaletaDoFluxo'

const roles: OrganogramRole[] = [
  { name: 'SOL', role: 'Coordenação', team: 'TEST/STORY', model: '—', status: 'Papel organizacional', task: '' },
  {
    name: 'Hermes',
    role: 'Executor autorizado',
    team: 'TEST/STORY',
    model: '—',
    status: 'Sem fonte comprovada',
    task: ''
  },
  { name: 'Codex', role: 'Implementação', team: 'TEST/STORY', model: '—', status: 'Papel organizacional', task: '' }
]

function fixture(overrides: Partial<HermesWork> = {}): HermesWork {
  return {
    available: true,
    tasks: [],
    activeCount: null,
    completed: null,
    progress: null,
    activity: 'TEST/STORY',
    active: false,
    goal: undefined,
    model: undefined,
    source: 'unknown',
    transport: 'idle',
    owner: null,
    scopeKey: 'TEST/STORY',
    pulses: {},
    finishPulse: () => {},
    ...overrides
  }
}

describe('organograma nativo', () => {
  it('mantém a chave nativa do estado separada do rótulo traduzido', () => {
    const graph = projectNativeFlow(
      fixture({ tasks: [{ id: 'story-task', goal: 'TEST/STORY', status: 'completed', startedAt: 1 }] }),
      roles,
      'Hermes',
      'TEST/STORY'
    )
    const task = graph.nodes.find(node => node.data.nativeTask)
    expect(task?.data.statusKey).toBe('completed')
    expect(task?.data.status).toBe('Concluído')
  })

  it('usa retorno verde só para sucesso e vermelho para falha; estados incertos ficam neutros', () => {
    expect(pulseKeyPoints('out')).toBe('0;1')
    expect(pulseKeyPoints('back')).toBe('1;0')
    expect(pulseKeyPoints('error')).toBe('1;0')
    expect(pulseOutcome('back', 'completed')).toBe('success')
    expect(pulseOutcome('error', 'failed')).toBe('failure')
    expect(pulseOutcome('back', 'interrupted')).toBe('failure')
    expect(pulseOutcome('back', 'cancelled')).toBe('neutral')
    expect(pulseOutcome('back', undefined)).toBe('neutral')
  })

  it('mantém uma rota real de quatro arestas dentro do orçamento em out/back/error', () => {
    for (const direction of ['out', 'back', 'error'] as const) {
      const status = direction === 'back' ? 'completed' : direction === 'error' ? 'failed' : 'running'
      const graph = projectNativeFlow(
        fixture({
          tasks: [
            { id: 'parent', goal: 'TEST/STORY', status: 'running', startedAt: 1 },
            { id: 'child', parentId: 'parent', goal: 'TEST/STORY', status, startedAt: 2 }
          ],
          pulses: { child: { id: 'child', key: `TEST/STORY-${direction}`, cycleKey: 'TEST/STORY', direction } }
        }),
        roles,
        'Hermes',
        'TEST/STORY'
      )
      const pulses = graph.edges.flatMap(edge => edge.data?.pulses ?? []).filter(pulse => pulse.id === 'child')
      const route = pulses.sort((a, b) => a.delayMs - b.delayMs)
      expect(pulseKeyPoints(direction)).toBe(direction === 'out' ? '0;1' : '1;0')
      expect(route).toHaveLength(4)
      expect(route.map(pulse => pulse.delayMs)).toEqual([0, 200, 400, 600])
      expect(route.every(pulse => pulse.delayMs + pulse.durationMs <= PULSE_VISUAL_BUDGET_MS)).toBe(true)
      expect(route.at(-1)!.delayMs + route.at(-1)!.durationMs).toBe(PULSE_VISUAL_BUDGET_MS)
    }
  })

  it('limita a projeção a 32 pulsos observados sem fabricar estado adicional', () => {
    const tasks = Array.from({ length: 40 }, (_, index) => ({
      id: `task-${index}`,
      goal: 'TEST/STORY',
      status: 'running' as const,
      startedAt: index
    }))
    const pulses = Object.fromEntries(
      tasks.map(task => [
        task.id,
        {
          id: task.id,
          key: `cycle-current-${task.id}`,
          cycleKey: 'TEST/STORY',
          direction: 'out' as const
        }
      ])
    )
    const graph = projectNativeFlow(fixture({ tasks, pulses }), roles, 'Hermes', 'TEST/STORY')
    const projected = graph.edges.flatMap(edge => edge.data?.pulses ?? [])
    expect(new Set(projected.map(pulse => pulse.id)).size).toBe(32)
    expect(projected.every(pulse => pulses[pulse.id]?.key === pulse.key)).toBe(true)
  })

  it('mantém a rota real máxima de 64 arestas dentro do mesmo orçamento em out/back/error', () => {
    for (const direction of ['out', 'back', 'error'] as const) {
      const tasks = Array.from({ length: 62 }, (_, index) => ({
        id: `task-${index}`,
        ...(index > 0 ? { parentId: `task-${index - 1}` } : {}),
        goal: 'TEST/STORY',
        status:
          index === 61 && direction === 'back'
            ? ('completed' as const)
            : index === 61 && direction === 'error'
              ? ('failed' as const)
              : ('running' as const),
        startedAt: index
      }))
      const taskId = 'task-61'
      const graph = projectNativeFlow(
        fixture({
          tasks,
          pulses: {
            [taskId]: { id: taskId, key: `TEST/STORY-${direction}`, cycleKey: 'TEST/STORY', direction }
          }
        }),
        roles,
        'Hermes',
        'TEST/STORY'
      )
      const pulses = graph.edges.flatMap(edge => edge.data?.pulses ?? []).filter(pulse => pulse.id === taskId)
      const route = pulses.sort((a, b) => a.delayMs - b.delayMs)
      expect(pulseKeyPoints(direction)).toBe(direction === 'out' ? '0;1' : '1;0')
      expect(route).toHaveLength(64)
      expect(route.every(pulse => pulse.delayMs + pulse.durationMs <= PULSE_VISUAL_BUDGET_MS)).toBe(true)
      expect(route.at(-1)!.delayMs + route.at(-1)!.durationMs).toBe(PULSE_VISUAL_BUDGET_MS)
    }
  })

  it('deixa todas as rotas estáticas quando não há pulso nativo observado', () => {
    const graph = projectNativeFlow(
      fixture({ tasks: [{ id: 'story-task', goal: 'TEST/STORY', status: 'running', startedAt: 1 }] }),
      roles,
      'Hermes',
      'TEST/STORY'
    )
    expect(graph.edges.every(edge => edge.data?.pulses?.length === 0)).toBe(true)
  })

  it('roteia só o pulso observado por CHEFE, SOL, Hermes e a delegação correspondente', () => {
    const graph = projectNativeFlow(
      fixture({
        tasks: [
          { id: 'story-parent', goal: 'TEST/STORY', status: 'running', startedAt: 1 },
          { id: 'story-child', parentId: 'story-parent', goal: 'TEST/STORY', status: 'running', startedAt: 2 },
          { id: 'other-task', goal: 'TEST/STORY', status: 'running', startedAt: 3 }
        ],
        pulses: {
          'story-child': { id: 'story-child', key: 'TEST/STORY-out', cycleKey: 'TEST/STORY', direction: 'out' }
        }
      }),
      roles,
      'Hermes',
      'TEST/STORY'
    )
    const route = graph.edges.filter(edge => edge.data?.pulses?.some(pulse => pulse.id === 'story-child'))
    expect(route.map(edge => edge.data?.pulses?.[0]?.delayMs)).toEqual([0, 200, 400, 600])
    expect(
      route.every(edge => {
        const pulse = edge.data?.pulses?.[0]
        return pulse !== undefined && pulse.delayMs + pulse.durationMs <= PULSE_VISUAL_BUDGET_MS
      })
    ).toBe(true)
    expect(route.every(edge => edge.data?.pulses?.length === 1)).toBe(true)
    expect(graph.edges.find(edge => edge.id.includes('other-task'))?.data?.pulses).toEqual([])
    expect(graph.nodes.find(node => node.data.roleName === 'Codex')?.data.nativeTask).toBeUndefined()
  })

  it('mantém o estado dos papéis separado da atividade runtime observada', () => {
    const graph = projectNativeFlow(fixture({ active: true }), roles, 'Hermes', 'TEST/STORY')
    const sol = graph.nodes.find(node => node.data.roleName === 'SOL')
    const hermes = graph.nodes.find(node => node.data.roleName === 'Hermes')
    expect(sol?.data.status).toBe('Papel organizacional')
    expect(sol?.data.active).toBe(false)
    expect(hermes?.data.status).toBe('Sem fonte comprovada')
    expect(hermes?.data.active).toBe(true)
  })
})

describe('editor local do fluxo', () => {
  it('mantém Remover bloco como botão nativo alcançável pelo teclado', () => {
    const onRemove = vi.fn()
    render(
      <PainelDaCaixa
        node={{ id: 'draft-1', kind: 'task', position: { x: 0, y: 0 }, text: 'TEST/STORY' }}
        onChange={vi.fn()}
        onRemove={onRemove}
        problems={[]}
        roles={[]}
      />
    )
    const remove = screen.getByRole('button', { name: 'Remover bloco' })
    remove.focus()
    expect(remove.tagName).toBe('BUTTON')
    expect(document.activeElement).toBe(remove)
    expect(remove.hasAttribute('disabled')).toBe(false)
    expect(onRemove).not.toHaveBeenCalled()
  })

  it('retira do foco e desabilita a paleta no limite pelo teclado', () => {
    const onAdd = vi.fn()
    render(<PaletaDoFluxo atLimit onAdd={onAdd} />)
    const task = screen.getByRole('button', { name: 'Tarefa solicitada' })
    expect(task.tagName).toBe('BUTTON')
    expect(task.matches(':disabled')).toBe(true)
    expect(task.getAttribute('title')).toBeNull()
    expect(task.getAttribute('aria-label')).toBe('Tarefa solicitada')
    expect(task.getAttribute('aria-describedby')).toBe('cr-flow-palette-limit')
    expect(screen.getByRole('status').textContent).toContain('Remova um bloco para adicionar outro.')
    expect(onAdd).not.toHaveBeenCalled()
  })
})
