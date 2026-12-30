import { registryBackendScopeKey } from '@hermes/shared'
import { useStore } from '@nanostores/react'
import { useEffect, useRef, useState } from 'react'

import type { TodoItem } from '@/lib/todos'
import { useStoreSelector } from '@/lib/use-session-slice'
import type { AcceptedExecutionObservation } from '@/store/accepted-execution-observer'
import { subscribeAcceptedExecutionObservation } from '@/store/accepted-execution-observer'
import {
  $activeGatewayRoute,
  $gateway,
  activeGatewayConnectionId,
  gatewayRouteState,
  isActivePrimary
} from '@/store/gateway'
import { $primaryGatewayRoute } from '@/store/gateway-primary-route'
import { $goalsBySession, type SessionGoal } from '@/store/goals'
import {
  $liveWorkRoster,
  $liveWorkRosterRoutes,
  hasAmbiguousRosterRoute,
  type LiveWorkRoster,
  type LiveWorkRosterRoutes,
  rosterLiveEntries,
  sessionsWithHydratedProjects
} from '@/store/live-work-roster'
import { $portalProjectSessions } from '@/store/portal-projects'
import { $gatewayState, $sessions, lineageAliases } from '@/store/session'
import { $focusedStoredSessionId } from '@/store/session-focus'
import { isSessionOwnerRoute } from '@/store/session-request-router'
import { $focusedRuntimeId, $focusedSessionState, knownOwnerForSession } from '@/store/session-states'
import { $sessionSubagentSummaryById, type SessionSubagentSummary } from '@/store/session-subagent-summary'
import { $subagentsBySession, type SubagentProgress, type SubagentStatus } from '@/store/subagents'
import { $todosBySession } from '@/store/todos'

import { useNativeVisualRest } from './native-view-rest'

// Presentation-only projection: reuse Hermes' reconciled roster and native
// event store. Organizational roles are not authenticated runtime identities.
export interface OrganogramTask {
  id: string
  goal: string
  status: SubagentStatus
  startedAt: number
  updatedAt?: number
  durationSeconds?: number
  model?: string
  parentId?: null | string
}

export interface OrganogramInput {
  available: boolean
  summary?: SessionSubagentSummary
  children?: readonly SubagentProgress[]
  todos?: readonly TodoItem[]
  goal?: SessionGoal
  turnLive?: boolean
  needsInput?: boolean
  model?: string
}

const terminal = (status: SubagentStatus) => status === 'completed' || status === 'failed' || status === 'interrupted'

export function projectHermesOrganogram(input: OrganogramInput) {
  if (!input.available) {
    return {
      available: false,
      tasks: [] as OrganogramTask[],
      activeCount: null,
      completed: null,
      progress: null,
      activity: 'Desconhecido',
      active: false,
      goal: undefined,
      model: undefined
    }
  }

  // The summary has already arbitrated live events against newer snapshots,
  // lineage aliases and ambiguous owners. Never reintroduce its retired live
  // entries from the event cache; keep only genuinely terminal history.
  const tasks = new Map<string, OrganogramTask>()
  for (const item of input.summary?.tasks ?? []) {
    tasks.set(item.id, item)
  }
  for (const item of input.children ?? []) {
    if (terminal(item.status) || tasks.get(item.id)?.status === item.status) {
      tasks.set(item.id, {
        id: item.id,
        goal: item.goal,
        status: item.status,
        startedAt: item.startedAt,
        updatedAt: item.updatedAt,
        durationSeconds: item.durationSeconds,
        model: item.model,
        parentId: item.parentId
      })
    }
  }
  const rows = [...tasks.values()].sort((a, b) => a.startedAt - b.startedAt || a.id.localeCompare(b.id))
  const todos = [
    ...new Map((input.todos ?? []).filter(item => item.status !== 'cancelled').map(item => [item.id, item])).values()
  ]
  const done = todos.filter(item => item.status === 'completed').length
  const activeCount = input.summary?.activeCount ?? null
  const active = !input.needsInput && (Boolean(input.turnLive) || (activeCount ?? 0) > 0)
  return {
    available: true,
    tasks: rows,
    activeCount,
    completed: rows.length ? rows.filter(item => item.status === 'completed').length : null,
    progress: todos.length ? { done, total: todos.length, percent: (done / todos.length) * 100 } : null,
    activity: input.needsInput ? 'Aguardando resposta' : active ? 'Executando' : 'Sem execução comprovada',
    active,
    goal: input.goal,
    model: input.model
  }
}

export type OrganogramPulse = { id: string; direction: 'out' | 'back' | 'error'; key: string; cycleKey: string }

export const ORGANOGRAM_PULSE_MS = 1000
export function expireOrganogramPulse(
  previous: Readonly<Record<string, OrganogramPulse>>,
  pulse: OrganogramPulse
): Readonly<Record<string, OrganogramPulse>> {
  if (previous[pulse.id]?.key !== pulse.key) {
    return previous
  }
  const { [pulse.id]: _finished, ...rest } = previous
  return rest
}

export function clearOrganogramCyclePulses(
  previous: Readonly<Record<string, OrganogramPulse>>,
  cycleKey: string
): Readonly<Record<string, OrganogramPulse>> {
  return Object.fromEntries(Object.entries(previous).filter(([, pulse]) => pulse.cycleKey !== cycleKey))
}

// One bounded presentation animation per native start / terminal event.
// No events are emitted, persisted, polled or turned into execution requests.
export function organogramPulseForObservation(
  observation: AcceptedExecutionObservation,
  fullScopeKey: string,
  seen: Map<string, { seq: number; direction: OrganogramPulse['direction'] }>,
  rowId = ''
): OrganogramPulse | null {
  const { event, runtimeId, scopeKey, epoch, generation, admissionId, seq } = observation
  if (
    !fullScopeKey ||
    !runtimeId ||
    scopeKey !== registryBackendScopeKey(observation.connectionId, observation.profile) ||
    fullScopeKey !== JSON.stringify([scopeKey, runtimeId]) ||
    event.session_id !== runtimeId ||
    event.replayed === true ||
    !Number.isSafeInteger(seq) ||
    seq < 0 ||
    !epoch ||
    !Number.isSafeInteger(generation) ||
    generation < 0 ||
    !admissionId ||
    !event.payload ||
    typeof event.payload !== 'object'
  ) {
    return null
  }
  const payload = event.payload as Record<string, unknown>
  const id = typeof payload.subagent_id === 'string' ? payload.subagent_id : ''
  if (!id) {
    return null
  }
  const direction: OrganogramPulse['direction'] | null =
    event.type === 'subagent.start'
      ? 'out'
      : event.type === 'subagent.complete' && payload.status === 'completed'
        ? 'back'
        : event.type === 'subagent.complete' && ['failed', 'error', 'timeout'].includes(String(payload.status))
          ? 'error'
          : null
  if (!direction) {
    return null
  }
  const cycle = JSON.stringify([scopeKey, runtimeId, epoch, generation, admissionId, id])
  const previous = seen.get(cycle)
  if (
    (previous && (seq <= previous.seq || previous.direction !== 'out' || direction === 'out')) ||
    (direction !== 'out' && previous?.direction !== 'out')
  ) {
    return null
  }
  seen.set(cycle, { seq, direction })
  if (seen.size > 256) {
    seen.delete(seen.keys().next().value!)
  }
  return { id: rowId || id, direction, key: JSON.stringify([cycle, direction, seq]), cycleKey: cycle }
}

// Use the same app-level roster that the native sidebar already consumes.
// A successful empty roster is evidence of zero reported delegations, not
// proof that all other agents or tools are idle. Never attribute a twin ID.
export function projectOrganogramRoster(
  roster: LiveWorkRoster,
  routes: LiveWorkRosterRoutes,
  sessions: Parameters<typeof lineageAliases>[1],
  sourceKey: string | null
): SessionSubagentSummary | undefined {
  if (!sourceKey || !Object.hasOwn(roster, sourceKey)) {
    return undefined
  }
  const bucket = roster[sourceKey]!
  const sourceCount = new Set([...Object.keys(roster), ...Object.keys(routes)]).size
  for (const [id, count] of Object.entries(bucket.sessions)) {
    if (count.subagents <= 0) {
      continue
    }
    const aliases = lineageAliases(id, sessions)
    const owners = Object.entries(routes).filter(([, covers]) => aliases.some(alias => covers.has(alias)))
    if (
      owners.length > 1 ||
      (owners.length === 1 && owners[0]![0] !== sourceKey) ||
      (owners.length === 0 && sourceCount > 1)
    ) {
      return undefined
    }
  }
  const entries = rosterLiveEntries({ [sourceKey]: bucket }, 'subagents', new Map(), sessions, routes)
  const tasks = entries.flatMap(entry =>
    entry.tasks.map(task => ({
      ...task,
      id: JSON.stringify([entry.aliases.slice().sort()[0], task.id])
    }))
  )
  return {
    activeCount: entries.reduce((total, entry) => total + entry.count, 0),
    tasks
  }
}

/** Resolve the projection's composite row address only when its native owner is current and unique. */
export function projectOrganogramRosterTaskId(
  runtimeId: string,
  taskId: string,
  roster: LiveWorkRoster,
  routes: LiveWorkRosterRoutes,
  sessions: Parameters<typeof lineageAliases>[1],
  sourceKey: string | null
): string | null {
  const summary = projectOrganogramRoster(roster, routes, sessions, sourceKey)
  const bucket = sourceKey ? roster[sourceKey] : undefined
  if (!summary || !bucket) {
    return null
  }
  const matches: string[] = []
  for (const sessionId of Object.keys(bucket.sessions)) {
    const aliases = lineageAliases(sessionId, sessions)
    if (!aliases.includes(runtimeId)) {
      continue
    }
    const alias = aliases.slice().sort()[0]
    if (!alias) {
      continue
    }
    const rowId = JSON.stringify([alias, taskId])
    if (summary.tasks.some(task => task.id === rowId)) {
      matches.push(rowId)
    }
  }
  return matches.length === 1 ? matches[0]! : null
}

export function useHermesOrganogram() {
  const resting = useNativeVisualRest()
  const gateway = useStore($gateway)
  const transport = useStore($gatewayState)
  const runtimeId = useStore($focusedRuntimeId)
  const storedId = useStore($focusedStoredSessionId)
  const boundId = useStoreSelector($focusedSessionState, state => state?.storedSessionId)
  const stateOwner = useStoreSelector($focusedSessionState, state => state?.owner)
  const turnLive = useStoreSelector($focusedSessionState, state => state?.turnLive)
  const needsInput = useStoreSelector($focusedSessionState, state => state?.needsInput)
  const model = useStoreSelector($focusedSessionState, state => state?.model)
  const sessions = useStore($sessions)
  const projects = useStore($portalProjectSessions)
  const routes = useStore($liveWorkRosterRoutes)
  const roster = useStore($liveWorkRoster)
  const activeProfile = useStore($activeGatewayRoute)
  const primaryRoute = useStore($primaryGatewayRoute)
  const owner = stateOwner ?? (runtimeId ? knownOwnerForSession(runtimeId) : undefined)
  const aliases = storedId ? lineageAliases(storedId, sessions) : []
  const sessionAvailable = Boolean(
    gateway &&
    transport === 'open' &&
    runtimeId &&
    boundId &&
    aliases.includes(boundId) &&
    !hasAmbiguousRosterRoute(aliases, routes) &&
    isSessionOwnerRoute(owner) &&
    gatewayRouteState(owner.connectionId, owner.profile).gateway === gateway
  )
  const summary = useStoreSelector($sessionSubagentSummaryById, map => (storedId ? map[storedId] : undefined))
  const primarySocket = gatewayRouteState(null, activeProfile)
  // The native poller uses primary:<profile> for this exact socket. Do not
  // borrow the ambient bucket when a secondary is selected or a route changes.
  const sourceKey =
    gateway && transport === 'open' && isActivePrimary() && primarySocket.gateway === gateway ? primarySocket.key : null
  const rosterSummary = projectOrganogramRoster(
    roster,
    routes,
    sessionsWithHydratedProjects(sessions, projects),
    sourceKey
  )
  const sourceConnection = primaryRoute.connectionId ?? activeGatewayConnectionId()
  const draftOwner =
    sourceKey && gatewayRouteState(sourceConnection, activeProfile).gateway === gateway
      ? { connectionId: sourceConnection, profile: activeProfile }
      : null
  const available = sessionAvailable || rosterSummary !== undefined
  const children = useStoreSelector($subagentsBySession, map => (runtimeId ? map[runtimeId] : undefined))
  const todos = useStoreSelector($todosBySession, map => (runtimeId ? map[runtimeId] : undefined))
  const goal = useStoreSelector($goalsBySession, map => (runtimeId ? map[runtimeId] : undefined))
  const rosterProjectionRef = useRef({
    roster,
    routes,
    sessions: sessionsWithHydratedProjects(sessions, projects),
    sourceKey
  })
  rosterProjectionRef.current = {
    roster,
    routes,
    sessions: sessionsWithHydratedProjects(sessions, projects),
    sourceKey
  }
  const [pulses, setPulses] = useState<Readonly<Record<string, OrganogramPulse>>>({})
  const observedOwner =
    sessionAvailable && isSessionOwnerRoute(owner) ? owner : rosterSummary && draftOwner ? draftOwner : null
  const backendScope = observedOwner ? registryBackendScopeKey(observedOwner.connectionId, observedOwner.profile) : ''
  const scopeKey = backendScope
    ? sessionAvailable && runtimeId
      ? JSON.stringify([backendScope, runtimeId])
      : JSON.stringify([backendScope, 'roster'])
    : ''
  const [pulseScope, setPulseScope] = useState('')
  useEffect(() => {
    setPulses({})
    setPulseScope(scopeKey)
    if (resting || !gateway || transport !== 'open' || !scopeKey || !backendScope) {
      return
    }
    const seen = new Map<string, { seq: number; direction: OrganogramPulse['direction'] }>()
    const expirations = new Map<string, ReturnType<typeof setTimeout>>()
    const pulseCycles = new Map<string, string>()
    const latestCycleByRuntime = new Map<string, string>()
    // Same socket already consumed by the native session controller.
    const unsubscribe = subscribeAcceptedExecutionObservation(observation => {
      if (observation.scopeKey !== backendScope) {
        return
      }
      let rowId = ''
      let expectedScope = ''
      if (sessionAvailable) {
        if (!runtimeId || observation.runtimeId !== runtimeId) {
          return
        }
        expectedScope = JSON.stringify([backendScope, runtimeId])
      } else {
        const projection = rosterProjectionRef.current
        const payload = observation.event.payload
        const taskId =
          payload && typeof payload === 'object' && 'subagent_id' in payload && typeof payload.subagent_id === 'string'
            ? payload.subagent_id
            : ''
        rowId =
          projectOrganogramRosterTaskId(
            observation.runtimeId,
            taskId,
            projection.roster,
            projection.routes,
            projection.sessions,
            projection.sourceKey
          ) ?? ''
        if (!rowId) {
          return
        }
        expectedScope = JSON.stringify([observation.scopeKey, observation.runtimeId])
      }
      const cycleKey = JSON.stringify([
        observation.scopeKey,
        observation.runtimeId,
        observation.epoch,
        observation.generation,
        observation.admissionId
      ])
      const ownerKey = JSON.stringify([observation.scopeKey, observation.runtimeId])
      const previousCycle = latestCycleByRuntime.get(ownerKey)
      if (previousCycle && previousCycle !== cycleKey) {
        for (const [id, cycle] of pulseCycles) {
          if (cycle === previousCycle) {
            const timer = expirations.get(id)
            if (timer !== undefined) {
              clearTimeout(timer)
            }
            expirations.delete(id)
            pulseCycles.delete(id)
          }
        }
        setPulses(previous => clearOrganogramCyclePulses(previous, previousCycle))
      }
      latestCycleByRuntime.set(ownerKey, cycleKey)
      if (latestCycleByRuntime.size > 256) {
        const oldest = latestCycleByRuntime.keys().next().value
        if (oldest !== undefined) {
          latestCycleByRuntime.delete(oldest)
        }
      }
      const pulse = organogramPulseForObservation(observation, expectedScope, seen, rowId)
      if (!pulse) {
        return
      }
      setPulses(previous => {
        const entries = Object.entries(previous)
          .filter(([id]) => id !== pulse.id)
          .slice(-31)
        return Object.fromEntries([...entries, [pulse.id, pulse]])
      })
      pulseCycles.set(pulse.id, pulse.cycleKey)
      const oldTimer = expirations.get(pulse.id)
      if (oldTimer !== undefined) {
        clearTimeout(oldTimer)
      }
      expirations.delete(pulse.id)
      expirations.set(
        pulse.id,
        setTimeout(() => {
          expirations.delete(pulse.id)
          pulseCycles.delete(pulse.id)
          setPulses(previous => expireOrganogramPulse(previous, pulse))
        }, ORGANOGRAM_PULSE_MS)
      )
      // Bound the observer's transient state even during large bursts.
      if (expirations.size > 32) {
        const oldest = expirations.keys().next().value!
        clearTimeout(expirations.get(oldest))
        expirations.delete(oldest)
        pulseCycles.delete(oldest)
      }
    })
    return () => {
      unsubscribe()
      for (const timer of expirations.values()) {
        clearTimeout(timer)
      }
    }
  }, [backendScope, gateway, resting, runtimeId, scopeKey, sessionAvailable, transport])
  const work = projectHermesOrganogram(
    sessionAvailable
      ? { available, summary, children, todos, goal, turnLive, needsInput, model }
      : { available, summary: rosterSummary }
  )
  return {
    ...work,
    transport,
    source: sessionAvailable ? 'session' : rosterSummary !== undefined ? 'roster' : 'unknown',
    owner: sessionAvailable && isSessionOwnerRoute(owner) ? owner : draftOwner,
    pulses: available && pulseScope === scopeKey ? pulses : {},
    scopeKey,
    finishPulse: (pulse: OrganogramPulse) => setPulses(previous => expireOrganogramPulse(previous, pulse))
  }
}
