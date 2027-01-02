import { describe, expect, it } from 'vitest'

import {
  clearOrganogramCyclePulses,
  expireOrganogramPulse,
  organogramPulseForObservation,
  projectHermesOrganogram,
  projectOrganogramRoster,
  projectOrganogramRosterTaskId
} from '@/sdk/live-work-organogram'
import type { AcceptedExecutionObservation } from '@/store/accepted-execution-observer'
import type { SubagentProgress } from '@/store/subagents'

const task = (id: string, status: SubagentProgress['status']): SubagentProgress => ({
  id,
  goal: 'Tarefa observada',
  status,
  parentId: null,
  taskCount: 1,
  taskIndex: 0,
  startedAt: 100,
  updatedAt: 200,
  filesRead: [],
  filesWritten: [],
  stream: []
})

describe('organograma: somente evidência nativa do Hermes', () => {
  it('não projeta cache após desconexão ou vínculo desconhecido', () => {
    const work = projectHermesOrganogram({
      available: false,
      turnLive: true,
      children: [task('one', 'running')],
      summary: { activeCount: 1, tasks: [task('one', 'running')] }
    })
    expect(work.active).toBe(false)
    expect(work.activeCount).toBeNull()
    expect(work.tasks).toEqual([])
    expect(work.progress).toBeNull()
  })
  it('não inventa progresso ou atividade sem evidência', () => {
    const work = projectHermesOrganogram({ available: true })
    expect(work.active).toBe(false)
    expect(work.activeCount).toBeNull()
    expect(work.completed).toBeNull()
    expect(work.progress).toBeNull()
  })
  it('usa o roster reconciliado, sem ressuscitar atividade velha', () => {
    const work = projectHermesOrganogram({
      available: true,
      summary: { activeCount: 1, tasks: [task('current', 'running')] },
      children: [task('old', 'running'), task('current', 'running'), task('finished', 'completed')]
    })
    expect(work.tasks.map(t => t.id)).toEqual(['current', 'finished'])
    expect(work.activeCount).toBe(1)
    expect(work.completed).toBe(1)
    expect(work.active).toBe(true)
  })
  it('calcula somente itens concluídos informados e ignora cancelados', () => {
    const work = projectHermesOrganogram({
      available: true,
      todos: [
        { id: 'a', content: 'A', status: 'completed' },
        { id: 'b', content: 'B', status: 'in_progress' },
        { id: 'c', content: 'C', status: 'cancelled' }
      ]
    })
    expect(work.progress).toEqual({ done: 1, total: 2, percent: 50 })
  })
  it('não trata espera por intervenção como execução ativa', () => {
    expect(projectHermesOrganogram({ available: true, turnLive: true, needsInput: true }).active).toBe(false)
  })
  const accepted = (overrides: Partial<AcceptedExecutionObservation> = {}): AcceptedExecutionObservation => ({
    event: {
      type: 'subagent.start',
      session_id: 's',
      connectionId: 'c',
      profile: 'p',
      authority_epoch: 2,
      execution_generation: 4,
      admission_id: 'admit-a',
      seq: 10,
      payload: { subagent_id: 'a', status: 'running' }
    },
    runtimeId: 's',
    connectionId: 'c',
    profile: 'p',
    scopeKey: 'conn:c::p',
    epoch: '2',
    generation: 4,
    admissionId: 'admit-a',
    seq: 10,
    ...overrides
  })
  const fullScope = JSON.stringify(['conn:c::p', 's'])
  it('pulsos seguem admissão nativa, rejeitam replay e aceitam replay omitido ou false', () => {
    const seen = new Map<string, { seq: number; direction: 'out' | 'back' | 'error' }>()
    expect(
      organogramPulseForObservation(accepted({ event: { ...accepted().event, replayed: true } }), fullScope, seen)
    ).toBeNull()
    expect(organogramPulseForObservation(accepted({ runtimeId: 'other' }), fullScope, seen)).toBeNull()
    expect(organogramPulseForObservation(accepted(), fullScope, seen)?.direction).toBe('out')
    expect(organogramPulseForObservation(accepted(), fullScope, seen)).toBeNull()
    expect(
      organogramPulseForObservation(accepted({ seq: 9, event: { ...accepted().event, seq: 9 } }), fullScope, seen)
    ).toBeNull()
    expect(
      organogramPulseForObservation(accepted({ seq: 11, event: { ...accepted().event, seq: 11 } }), fullScope, seen)
    ).toBeNull()
    expect(
      organogramPulseForObservation(
        accepted({
          admissionId: 'admit-b',
          seq: 1,
          event: { ...accepted().event, admission_id: 'admit-b', seq: 1, replayed: false }
        }),
        fullScope,
        seen
      )?.direction
    ).toBe('out')
  })
  it('GREEN retorna somente em completed; falha retorna erro e cancelado/desconhecido não retornam', () => {
    const seen = new Map<string, { seq: number; direction: 'out' | 'back' | 'error' }>()
    expect(organogramPulseForObservation(accepted(), fullScope, seen)?.direction).toBe('out')
    expect(
      organogramPulseForObservation(
        accepted({
          seq: 11,
          event: {
            ...accepted().event,
            type: 'subagent.complete',
            seq: 11,
            payload: { subagent_id: 'a', status: 'completed' }
          }
        }),
        fullScope,
        seen
      )?.direction
    ).toBe('back')
    const failed = new Map<string, { seq: number; direction: 'out' | 'back' | 'error' }>()
    organogramPulseForObservation(accepted(), fullScope, failed)
    expect(
      organogramPulseForObservation(
        accepted({
          seq: 11,
          event: {
            ...accepted().event,
            type: 'subagent.complete',
            seq: 11,
            payload: { subagent_id: 'a', status: 'failed' }
          }
        }),
        fullScope,
        failed
      )?.direction
    ).toBe('error')
    expect(
      organogramPulseForObservation(
        accepted({
          event: {
            ...accepted().event,
            type: 'subagent.complete',
            payload: { subagent_id: 'a', status: 'interrupted' }
          }
        }),
        fullScope,
        new Map()
      )
    ).toBeNull()
    const work = projectHermesOrganogram({ available: true, children: [task('a', 'failed')] })
    expect(work.completed).toBe(0)
    expect(work.active).toBe(false)
  })
})

// The expiry is also used when CSS motion is disabled or animationend is absent.
it('expires the exact pulse without clearing a newer return', () => {
  const out = { id: 'task', key: 'task:out', cycleKey: 'test-cycle', direction: 'out' as const }
  const back = { id: 'task', key: 'task:back', cycleKey: 'test-cycle', direction: 'back' as const }
  const state = { task: back }
  expect(expireOrganogramPulse(state, out)).toBe(state)
  expect(expireOrganogramPulse(state, back)).toEqual({})
})

it('clears all transient pulses from a retired cycle while retaining parallel tasks', () => {
  const old = 'owner-cycle-old'
  const pulses = {
    first: { id: 'first', direction: 'out' as const, key: 'old-1', cycleKey: old },
    second: { id: 'second', direction: 'back' as const, key: 'old-2', cycleKey: old },
    parallel: { id: 'parallel', direction: 'out' as const, key: 'parallel', cycleKey: 'other-owner' }
  }
  expect(clearOrganogramCyclePulses(pulses, old)).toEqual({ parallel: pulses.parallel })
})

describe('organogram without a focused chat', () => {
  const task = { id: 'child', goal: 'fixture', startedAt: 10, status: 'running' as const }
  const roster = {
    'primary:default': {
      at: 10,
      covers: new Set(['s']),
      sessions: { s: { subagents: 1, background: 0, tasks: [task] } }
    }
  }
  const routes = { 'primary:default': new Set(['s']) }
  it('observes the native roster even when the chat view is closed', () => {
    const summary = projectOrganogramRoster(roster, routes, [], 'primary:default')
    expect(summary?.activeCount).toBe(1)
    expect(summary?.tasks[0]?.goal).toBe('fixture')
    expect(projectHermesOrganogram({ available: true, summary }).active).toBe(true)
  })
  it('maps accepted pulses only to the matching current roster owner row', () => {
    expect(projectOrganogramRosterTaskId('s', 'child', roster, routes, [], 'primary:default')).toBe(
      JSON.stringify(['s', 'child'])
    )
    expect(projectOrganogramRosterTaskId('other', 'child', roster, routes, [], 'primary:default')).toBeNull()
    expect(projectOrganogramRosterTaskId('s', 'missing', roster, routes, [], 'primary:default')).toBeNull()
    expect(
      projectOrganogramRosterTaskId('s', 'child', roster, { ...routes, other: new Set(['s']) }, [], 'primary:default')
    ).toBeNull()
  })
  it('distinguishes a verified empty roster from missing or ambiguous ownership', () => {
    expect(projectOrganogramRoster({}, routes, [], 'primary:default')).toBeUndefined()
    expect(projectOrganogramRoster(roster, { ...routes, other: new Set(['s']) }, [], 'primary:default')).toBeUndefined()
    expect(
      projectOrganogramRoster(
        { 'primary:default': { at: 11, covers: new Set(), sessions: {} } },
        routes,
        [],
        'primary:default'
      )?.activeCount
    ).toBe(0)
  })
})
