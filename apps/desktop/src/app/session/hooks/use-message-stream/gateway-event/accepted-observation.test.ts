// @vitest-environment jsdom
/* #OBSERVACOES#
 * @owner: native-execution-observer
 * @doc_ref: apps/desktop/src/plugins/centraldark-visual/README.md
 * @last_updated: 2027-01-02T11:26:36.965Z
 * @escopo: Organizacao de imports no teste de observacao aceita.
 * @implementado: Cinco erros de ordenacao corrigidos; zero restantes no lint focal.
 * @pendente: Validacao integral do novo HEAD no CI.
 * @estado: Lint focal comprovado; cinco testes passaram antes deste comentario.
 * @next_cursor: Conferir PR #2356 no CI.
 */
import type { GatewayEvent } from '@hermes/shared'
import { QueryClient } from '@tanstack/react-query'
import { afterEach, describe, expect, it, vi } from 'vitest'

import {
  publishAcceptedExecutionObservation,
  subscribeAcceptedExecutionObservation
} from '@/store/accepted-execution-observer'

import type { GatewayEventDeps } from './types'

import { admitExecutionEvent } from './index'

const event = (patch: Partial<GatewayEvent> = {}): GatewayEvent => ({
  type: 'message.start',
  session_id: 'r',
  connectionId: 'c',
  profile: 'p',
  authority_epoch: 4,
  execution_generation: 2,
  admission_id: 'a',
  seq: 8,
  payload: {},
  ...patch
})
const deps = (onAcceptedExecutionObservation: GatewayEventDeps['onAcceptedExecutionObservation']): GatewayEventDeps => ({
  onAcceptedExecutionObservation,
  activeGatewayProfile: 'p',
  activeSessionIdRef: { current: 'r' },
  compactedTurnRef: { current: new Set<string>() },
  lastCwdInfoSessionRef: { current: null },
  nativeSubagentSessionsRef: { current: new Set<string>() },
  appendAssistantDelta: () => undefined,
  appendReasoningDelta: () => undefined,
  completeAssistantMessage: () => undefined,
  failAssistantMessage: () => undefined,
  flushQueuedDeltas: () => undefined,
  dropQueuedDeltas: () => undefined,
  finalizeInterimAssistantMessage: () => undefined,
  hydrateFromStoredSession: async () => undefined,
  queryClient: new QueryClient(),
  refreshHermesConfig: async () => undefined,
  scheduleSessionsRefresh: () => undefined,
  sessionInterrupted: () => false,
  sessionStateByRuntimeIdRef: { current: new Map() },
  updateSessionState: () => {
    throw new Error('empty focused session state cannot be updated')
  },
  upsertToolCall: () => undefined
})

describe('native accepted observation producer', () => {
  afterEach(() => vi.restoreAllMocks())
  it('emits a versioned native live frame with omitted replay tag after native admission', () => {
    const got = vi.fn(),
      off = subscribeAcceptedExecutionObservation(got)
    expect(admitExecutionEvent(new Map(), event(), 'r', deps(publishAcceptedExecutionObservation))).toBe(true)
    expect(got).toHaveBeenCalledTimes(1)
    expect(got.mock.calls[0]?.[0]).toMatchObject({
      runtimeId: 'r',
      connectionId: 'c',
      profile: 'p',
      scopeKey: 'conn:c::p',
      epoch: '4',
      generation: 2,
      admissionId: 'a',
      seq: 8
    })
    off()
  })
  it('also emits the canonical live frame when transport explicitly tags replayed false', () => {
    const got = vi.fn(),
      off = subscribeAcceptedExecutionObservation(got)
    expect(admitExecutionEvent(new Map(), event({ replayed: false }), 'r', deps(publishAcceptedExecutionObservation))).toBe(true)
    expect(got).toHaveBeenCalledTimes(1)
    off()
  })
  it('does not emit rejected stale, replayed or unknown frames', () => {
    const got = vi.fn(),
      off = subscribeAcceptedExecutionObservation(got),
      send = deps(publishAcceptedExecutionObservation),
      map = new Map()
    expect(admitExecutionEvent(map, event(), 'r', send)).toBe(true)
    expect(admitExecutionEvent(map, event({ execution_generation: 1 }), 'r', send)).toBe(false)
    expect(admitExecutionEvent(map, event({ replayed: true, seq: 9 }), 'r', send)).toBe(true)
    expect(admitExecutionEvent(new Map(), event({ authority_epoch: undefined }), 'r', send)).toBe(true)
    expect(got).toHaveBeenCalledTimes(1)
    off()
  })
  it('disposes listeners and isolates failures', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined),
      bad = vi.fn(() => {
        throw Error('x')
      }),
      good = vi.fn()
    const a = subscribeAcceptedExecutionObservation(bad),
      b = subscribeAcceptedExecutionObservation(good)
    expect(admitExecutionEvent(new Map(), event(), 'r', deps(publishAcceptedExecutionObservation))).toBe(true)
    expect(good).toHaveBeenCalledTimes(1)
    expect(warn).toHaveBeenCalledWith('[accepted-execution-observer] listener failed')
    a()
    a()
    b()
    expect(admitExecutionEvent(new Map(), event(), 'r', deps(publishAcceptedExecutionObservation))).toBe(true)
    expect(good).toHaveBeenCalledTimes(1)
  })
  it('isolates a throwing callback from native admission', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined)
    expect(
      admitExecutionEvent(
        new Map(),
        event(),
        'r',
        deps(() => {
          throw Error('x')
        })
      )
    ).toBe(true)
    expect(warn).toHaveBeenCalledWith('[gateway-event] accepted UI observer failed')
  })
})
