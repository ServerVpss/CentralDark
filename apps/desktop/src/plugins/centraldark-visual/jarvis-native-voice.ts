/* #OBSERVACOES#
 * @owner: hermes-desktop
 * @doc_ref: apps/desktop/src/plugins/centraldark-visual/README.md
 * @last_updated: 2027-01-02T10:38:55.464Z
 * @escopo: Gate integral sem regressão.
 * @implementado: Teste nativo do cron: isolar cache de módulo para que o mock RPC real do teste seja aplicado; assertivas preservadas.
 * @pendente: Contraprova no gate completo.
 * @estado: Correção focal local.
 * @next_cursor: Retestar apenas suites afetadas.
 */
import { host, useSurfaceDictation } from '@hermes/plugin-sdk'
import { useEffect, useRef } from 'react'

export type JarvisVoiceTarget = { connectionId: string; profile: string; stored: string; runtime: string; sessionKey: string }

/** The verified native transcript, not the window's ambient or a stale draft. */
export function jarvisVoiceTarget(draftOwner: string, sessionKey: string | null): JarvisVoiceTarget | null {
  if (!sessionKey) {return null}
  try {
    const draft = JSON.parse(draftOwner) as unknown
    const session = JSON.parse(sessionKey) as unknown
    if (!Array.isArray(draft) || draft.length !== 2 || !Array.isArray(session) || session.length !== 5) {return null}
    const [connectionId, profile, stored, runtime, epoch] = session
    if (![connectionId,profile,stored,runtime].every(value=>typeof value==='string' && value.length>0) ||
        !(epoch===null || typeof epoch==='string') || draft[0]!==connectionId || draft[1]!==profile) {return null}
    return {connectionId,profile,stored,runtime,sessionKey}
  } catch {return null}
}

function sameOwnerNow(target: JarvisVoiceTarget) {
  const currentConnection=host.state.connectionId.get() ?? host.activeConnectionId()
  const currentProfile=host.state.gatewayProfile.get() || 'default'
  const focusedOwner=host.state.focusedSessionOwner.get()
  const focused=focusedOwner?.connectionId===target.connectionId && focusedOwner?.profile===target.profile
    ? host.state.focusedStoredSessionId.get() : null
  return currentConnection===target.connectionId && currentProfile===target.profile && (!focused || focused===target.stored)
}

interface JarvisNativeVoiceOptions {
  draftOwner: string
  sessionKey: string | null
  connected: boolean
  disabled: boolean
  focusInput: () => void
  onTranscript: (text: string) => void
  /** Explicit native strip send; the caller reuses its admitted submit and draft transaction. */
  onTranscriptAndSend: (text: string) => void
}

/** One mic owner: reuse the SDK's native recorder, STT and cancel handshake.
 * No permission or transcription runs before the user's explicit dictation button.
 * A late transcript cannot enter a different session after a reconnect/change. */
export function useJarvisNativeVoice(options: JarvisNativeVoiceOptions) {
  const current = useRef(options)
  current.current = options
  const target = jarvisVoiceTarget(options.draftOwner,options.sessionKey)
  const take = useRef<JarvisVoiceTarget | null>(null)
  const allowed = () => {
    const currentTarget=jarvisVoiceTarget(current.current.draftOwner,current.current.sessionKey)
    return current.current.connected && currentTarget && take.current?.sessionKey===currentTarget.sessionKey &&
      sameOwnerNow(currentTarget)
  }
  const native = useSurfaceDictation({
    owner: {connectionId:target?.connectionId ?? null,profile:target?.profile ?? null},
    focusInput: () => {if (allowed()) {current.current.focusInput()}},
    onTranscript: text => {if (allowed() && text.trim()) {current.current.onTranscript(text)}},
    onTranscriptAndSend: text => {
      if (!allowed()) {return}
      if (current.current.disabled) {
        if (text.trim()) {current.current.onTranscript(text)}
        return
      }
      current.current.onTranscriptAndSend(text)
    }
  })

  const nativeRef=useRef(native)
  nativeRef.current=native
  const targetKey=target?.sessionKey
  // eslint-disable-next-line hermes-desktop/no-atom-mirrored-ref -- revoke an owned recorder take, not an atom mirror
  useEffect(()=>{
    const capture=take.current
    if (capture && (targetKey!==capture.sessionKey || !options.connected)) {
      take.current=null
      nativeRef.current.cancel()
    }
  },[targetKey,options.connected])

  // The orb samples the recorder's existing normalized atom without subscribing
  // the chat page at audio-frame frequency. Re-check the take and owner on every
  // read, including the interval before React's reconnect cleanup runs.
  useEffect(()=>()=>{take.current=null},[])
  const readAudioLevel = (): number => {
    const recorder=nativeRef.current
    if (recorder.status!=='recording' || !allowed()) {return 0}
    const value=recorder.activity.levelStore.get()
    return Number.isFinite(value) ? Math.max(0,Math.min(1,value)) : 0
  }

  const toggle = () => {
    if (native.status==='recording') {if (allowed()) {native.dictate()} else {take.current=null; native.cancel()} ;return}
    if (native.status!=='idle' || options.disabled || !options.connected || !target || !sameOwnerNow(target)) {return}
    take.current=target
    native.dictate()
  }
  const cancel = () => {take.current=null; native.cancel()}
  const stopAndSend = () => {
    if (native.status==='recording' && allowed() && !current.current.disabled) {native.stopAndSend()}
  }
  const openVoiceSettings = () => {
    if (!target || !options.connected || !sameOwnerNow(target) || native.status!=='idle') {return}
    const params=new URLSearchParams({panel:'settings',tab:'config:voice',agentProfile:target.profile,full:'1',connection:target.connectionId})
    host.navigate('/settings?'+params.toString())
  }

  return {
    ...native, toggle, cancel, stopAndSend, openVoiceSettings, readAudioLevel,
    available:Boolean(target && options.connected), status:native.status,
    orbMode:native.status==='recording' ? 'listening' as const : native.status==='transcribing' ? 'processing' as const : 'idle' as const
  }
}