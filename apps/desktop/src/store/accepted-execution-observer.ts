import type { GatewayEvent } from '@hermes/shared'

export interface AcceptedExecutionObservation {
  readonly event: GatewayEvent
  readonly runtimeId: string
  readonly connectionId: string | null
  readonly profile: string
  readonly scopeKey: string
  readonly epoch: string
  readonly generation: number
  readonly admissionId: string
  readonly seq: number
}
type Listener = (value: AcceptedExecutionObservation) => void
const listeners = new Set<Listener>()

export function publishAcceptedExecutionObservation(value: AcceptedExecutionObservation): void {
  for (const listener of listeners) {
    try {
      listener(value)
    } catch {
      console.warn('[accepted-execution-observer] listener failed')
    }
  }
}
export function subscribeAcceptedExecutionObservation(listener: Listener): () => void {
  listeners.add(listener)
  let live = true
  return () => {
    if (live) {
      live = false
      listeners.delete(listener)
    }
  }
}
