/* #OBSERVACOES#
 * @owner: hermes-native-voice
 * @doc_ref: apps/desktop/src/plugins/centraldark-visual/README.md
 * @last_updated: 2027-01-02T11:26:09.615Z
 * @escopo: Conversa, legendas e leitura falada no chat
 * @implementado: Leitura de mensagem pública exata usa histórico nativo quando disponível; fallback autenticado. Extração de leitura/resposta mantida por sessão, sem ampliar autorização.
 * @pendente: CI oficial do candidato final.
 * @estado: CC27/32→12/19, 12/12 testes.
 * @next_cursor: concluir regressão e conferir checkpoint HERMES-CORE.
 */
/** A plugin's manual read-aloud uses the Desktop's one existing, owner-scoped
 * voice player rather than a new player, direct TTS endpoint or conversation. */
import { useStore } from '@nanostores/react'
import { useEffect, useRef, useState } from 'react'

import { hasCredentialShape, redactBrowserLogText } from '@/lib/browser-client-log-redaction'
import { markAssistantIdSpoken } from '@/lib/spoken-reply'
import { playSpeechText, readNativeSpeechOutputLevel, stopVoicePlayback } from '@/lib/voice-playback'
import { $activeConnectionId } from '@/store/connections'
import { $focusedAgentOwner } from '@/store/focused-agent'
import { activeGatewayConnectionId } from '@/store/gateway'
import { $activeGatewayProfile } from '@/store/profile'
import { $focusedStoredSessionId } from '@/store/session-focus'
import { $sessionStates, knownOwnerForSession } from '@/store/session-states'
import { $voicePlayback } from '@/store/voice-playback'

import { type PluginProfileRoute, pluginProfileRoutes, requestPluginProfile } from './profile-request'
import { projectTranscriptActivity, type TranscriptActivityRow } from './transcript-activity'

export interface NativeTranscriptSpeechScope {
  route: PluginProfileRoute
  stored: string
  runtime: string
  bindingKey: string
}
type SpeechAttempt={scopeKey:string;messageId:string;playId:string;cancelled:boolean;started:boolean}
let nextClaim=0

const scopeKey=(scope:NativeTranscriptSpeechScope) => JSON.stringify([scope.route.connectionId,scope.route.profile,scope.route.targetProfile,scope.route.mode,scope.stored,scope.runtime,scope.bindingKey])
function validScope(scope:NativeTranscriptSpeechScope | null | undefined): scope is NativeTranscriptSpeechScope {
  return Boolean(scope?.route && [scope.route.connectionId,scope.route.profile,scope.route.targetProfile,scope.stored,scope.runtime,scope.bindingKey]
    .every(value=>typeof value==='string' && value.length>0) && (scope.route.mode==='local' || scope.route.mode==='remote'))
}
function sameRoute(left:PluginProfileRoute,right:PluginProfileRoute) {
  return left.connectionId===right.connectionId && left.profile===right.profile && left.targetProfile===right.targetProfile && left.mode===right.mode
}
function sameKnownOwner(scope:NativeTranscriptSpeechScope) {
  for(const id of [scope.stored,scope.runtime]){
    const owner=knownOwnerForSession(id)
    if(typeof owner==='string' && owner!==scope.route.profile) {return false}
    if(owner && typeof owner==='object' && (owner.connectionId!==scope.route.connectionId || owner.profile!==scope.route.profile ||
      (owner.targetProfile!==undefined && owner.targetProfile!==scope.route.targetProfile) || (owner.mode!==undefined && owner.mode!==scope.route.mode))) {return false}
  }
  return true
}
function scopeHeld(scope:NativeTranscriptSpeechScope) {
  const {route}=scope
  const connection=$activeConnectionId.get() ?? activeGatewayConnectionId()
  const profile=$activeGatewayProfile.get() || 'default'
  const focusedOwner=$focusedAgentOwner.get()
  const focused=focusedOwner?.connectionId===route.connectionId && focusedOwner?.profile===route.profile ? $focusedStoredSessionId.get() : null
  return connection===route.connectionId && profile===route.profile && (!focused || focused===scope.stored) && sameKnownOwner(scope)
}

/** Native public text only: never reasoning, tool output, hidden rows or
 * credential-shaped material. This same filter is used in both read paths. */
function safeSpeechText(parts:readonly {type:string;text?:unknown}[]):string|null {
  const text=parts.flatMap(part=>part.type==='text' && typeof part.text==='string' && part.text.trim()?[part.text.trim()]:[]).join('\n\n')
  return text && !hasCredentialShape(text) && redactBrowserLogText(text)===text ? text : null
}
export function publicNativeReplyForSpeech(rows:readonly TranscriptActivityRow[],messageId:string): string | null {
  const matches=projectTranscriptActivity(rows).filter(row=>row.role==='assistant' && row.id===messageId)
  return matches.length===1?safeSpeechText(matches[0].parts):null
}

type NativeReplyRead={kind:'read';text:string}|{kind:'missing'|'blocked'}

function contradictorySpeechOwner(owner:NonNullable<ReturnType<typeof $sessionStates.get>[string]>['owner'],route:PluginProfileRoute){
  if(typeof owner==='string' && owner!==route.profile){return true}
  if(owner && typeof owner==='object' && (owner.connectionId!==route.connectionId||owner.profile!==route.profile||
    (owner.targetProfile!==undefined&&owner.targetProfile!==route.targetProfile)||(owner.mode!==undefined&&owner.mode!==route.mode))){return true}
  return false
}
function exactSpeechOwner(owner:NonNullable<ReturnType<typeof $sessionStates.get>[string]>['owner'],route:PluginProfileRoute){
  return typeof owner==='string'
    ? route.connectionId==='local'&&route.mode==='local'&&owner===route.profile&&owner===route.targetProfile
    : Boolean(owner&&(owner.targetProfile??owner.profile)===route.targetProfile)
}

/** A currently held, exact-owner native transcript is already the same source
 * the native chat displays. Reuse only a unique settled public reply; never
 * let an older RPC snapshot override a hidden, pending or ambiguous match. */
function readHeldNativeReply(scope:NativeTranscriptSpeechScope,messageId:string):NativeReplyRead {
  const native=$sessionStates.get()[scope.runtime]
  if(!native){return {kind:'missing'}}
  if(native.storedSessionId!==scope.stored){return {kind:'blocked'}}
  const owner=native.owner
  const {route}=scope
  if(contradictorySpeechOwner(owner,route)){return {kind:'blocked'}}
  const matches=(native.messages??[]).filter(message=>message.id===messageId)
  if(!matches.length){return {kind:'missing'}}
  if(matches.length!==1){return {kind:'blocked'}}
  const message=matches[0]
  if(message.role!=='assistant'||message.hidden||message.pending){return {kind:'blocked'}}
  // Partial/legacy owner metadata is not evidence to use local text. Keep the
  // exact routed RPC fallback for a public match, without treating uncertainty
  // as an owner contradiction.
  const exact=exactSpeechOwner(owner,route)
  if(!exact){return {kind:'missing'}}
  const text=safeSpeechText(message.parts)
  return text?{kind:'read',text}:{kind:'blocked'}
}

function markNativeReplySpoken(snapshot:NativeTranscriptSpeechScope,messageId:string){
  // Only mark native autospeak state from the actual same runtime view,
  // never from a clipped/projected transcript ordinal.
  const native=$sessionStates.get()[snapshot.runtime]
  const owner=native?.owner
  if(owner && typeof owner==='object' && owner.connectionId===snapshot.route.connectionId &&
    owner.profile===snapshot.route.profile && native.storedSessionId===snapshot.stored &&
    native.messages.some(message=>message.id===messageId && message.role==='assistant' && !message.hidden)) {
    markAssistantIdSpoken(snapshot.runtime,native.messages,messageId)
  }
}

function isSpeechStartAvailable(messageId:string,active:SpeechAttempt|null){
  return Boolean(messageId) && !active && $voicePlayback.get().status==='idle'
}
function matchesSpeechRoute(routes:PluginProfileRoute[],snapshot:NativeTranscriptSpeechScope){
  const matches=routes.filter(route=>route.connectionId===snapshot.route.connectionId && route.profile===snapshot.route.profile)
  return matches.length===1 && sameRoute(matches[0],snapshot.route)
}
function exactSpeechReceipt(result:{session_id?:string;rows?:TranscriptActivityRow[]},snapshot:NativeTranscriptSpeechScope):result is {session_id?:string;rows:TranscriptActivityRow[]}{
  return Array.isArray(result.rows) && (result.session_id===snapshot.stored || result.session_id===snapshot.runtime)
}

function speechForReceipt(currentReply:NativeReplyRead,rows:TranscriptActivityRow[],messageId:string){
  return currentReply.kind==='read'?currentReply.text:currentReply.kind==='missing'?publicNativeReplyForSpeech(rows,messageId):null
}

function ownsPlayback(attempt:SpeechAttempt) {
  const state=$voicePlayback.get()
  return attempt.started && state.source==='read-aloud' && state.messageId===attempt.playId && state.status!=='idle'
}
function retire(attempt:SpeechAttempt) {
  attempt.cancelled=true
  if(ownsPlayback(attempt)) {stopVoicePlayback()}
}

/** Exact manually chosen message: confirm route and read the native transcript
 * once, then route through the same TTS ladder as Desktop's Read Aloud button.
 * Existing native playback is never displaced. No capture or autoplay. */
export function useNativeTranscriptReadAloud(scope:NativeTranscriptSpeechScope | null, enabled=true) {
  const playback=useStore($voicePlayback)
  const current=useRef({scope,enabled})
  current.current={scope,enabled}
  const active=useRef<SpeechAttempt|null>(null)
  const [pending,setPending]=useState<string|null>(null)
  const [error,setError]=useState('')
  const binding=validScope(scope) ? scopeKey(scope) : null

  const stop=()=>{
    const attempt=active.current
    if(attempt){retire(attempt);active.current=null;setPending(null)}
  }
  // eslint-disable-next-line hermes-desktop/no-atom-mirrored-ref -- retire the exact imperative playback attempt, not an atom mirror
  useEffect(()=>{
    const attempt=active.current
    if(attempt && (!enabled || binding!==attempt.scopeKey)){retire(attempt);active.current=null;setPending(null)}
  },[binding,enabled])
  useEffect(()=>()=>{if(active.current){retire(active.current);active.current=null}},[])

  const read=async(messageId:string):Promise<boolean>=>{
    const initial=current.current
    const snapshot=initial.scope
    if(!initial.enabled || !validScope(snapshot) || !scopeHeld(snapshot) || !isSpeechStartAvailable(messageId,active.current)) {return false}
    // Per-gesture ID prevents a stop from retiring another session's/instance's playback.
    const attempt:SpeechAttempt={scopeKey:scopeKey(snapshot),messageId,playId:'native-transcript:'+String(++nextClaim),cancelled:false,started:false}
    active.current=attempt
    setPending(messageId)
    setError('')
    const held=()=>active.current===attempt && !attempt.cancelled && current.current.enabled &&
      validScope(current.current.scope) && scopeKey(current.current.scope)===attempt.scopeKey && scopeHeld(snapshot)
    try{
      const routes=await pluginProfileRoutes(snapshot.route.connectionId)
      if(!held()) {return false}
      if(!matchesSpeechRoute(routes,snapshot)) {setError('Conexão da resposta não confirmada.');return false}
      const nativeReply=readHeldNativeReply(snapshot,messageId)
      let text:string|null=null
      if(nativeReply.kind==='read'){
        text=nativeReply.text
      }else if(nativeReply.kind==='missing'){
        const result=await requestPluginProfile<{session_id?:string;rows?:TranscriptActivityRow[]}>(snapshot.route,'session.transcript',
          {session_id:snapshot.stored,profile:snapshot.route.targetProfile,order:'latest',limit:48},undefined,{spawnPriority:'background'})
        if(!held()) {return false}
        if(!exactSpeechReceipt(result,snapshot)) {setError('Sessão da resposta não confirmada.');return false}
        // A native row may have appeared during the RPC; respect its newer identity.
        const currentReply=readHeldNativeReply(snapshot,messageId)
        text=speechForReceipt(currentReply,result.rows,messageId)
      }
      if(!text) {setError('Resposta indisponível para leitura em áudio.');return false}
      if($voicePlayback.get().status!=='idle') {setError('Já existe áudio em execução.');return false}
      attempt.started=true
      const played=await playSpeechText(text,{connectionId:snapshot.route.connectionId,profile:snapshot.route.profile,messageId:attempt.playId,source:'read-aloud'})
      if(held() && played){
        markNativeReplySpoken(snapshot,messageId)
      }
      return Boolean(played && held())
    }catch{
      if(held()){setError('Não foi possível ler a resposta em áudio.')}
      return false
    }finally{
      if(active.current===attempt){active.current=null;setPending(null)}
    }
  }

  // Read only the owned native player's measured level. No amplitude is
  // fabricated for a fallback player without a measured native output.
  const readAudioLevel=():number|null=>{
    const attempt=active.current
    const {scope:snapshot,enabled}=current.current
    if(!attempt || attempt.cancelled || !enabled || !validScope(snapshot) || scopeKey(snapshot)!==attempt.scopeKey ||
      !scopeHeld(snapshot) || !ownsPlayback(attempt)) {return null}
    const state=$voicePlayback.get()
    if(state.source!=='read-aloud' || state.messageId!==attempt.playId) {return null}
    const level=readNativeSpeechOutputLevel(state)
    return typeof level==='number' && Number.isFinite(level) ? Math.max(0,Math.min(1,level)) : null
  }
  const attempt=active.current
  const own=attempt && playback.source==='read-aloud' && playback.messageId===attempt.playId
  return {read,stop,error,readAudioLevel,activeMessageId:attempt?.messageId ?? pending,
    status:own && playback.status!=='idle' ? playback.status : pending ? 'preparing' as const : 'idle' as const,
    available:enabled && validScope(scope) && scopeHeld(scope),busy:Boolean(pending || playback.status!=='idle')}
}
