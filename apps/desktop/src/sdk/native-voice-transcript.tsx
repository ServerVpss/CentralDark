/* #OBSERVACOES#
 * @owner: hermes-native-voice
 * @doc_ref: apps/desktop/src/plugins/centraldark-visual/README.md
 * @last_updated: 2027-01-02T10:01:46.213Z
 * @escopo: Conversa, legendas e leitura falada no chat
 * @implementado: Reutiliza áudio, voz e player nativos por sessão autorizada.
 * @pendente: Amplitude do orbe e ditado, sem mudança funcional neste lote.
 * @estado: revisão do recorte comprovado; candidato local, sem publicação.
 * @next_cursor: concluir regressão e conferir checkpoint HERMES-CORE.
 */
/** Read-only, exact-owner bridge to the native public chat and spoken captions.
 * No microphone, playback, new session, persistence or new event transport. */
import { useStore } from '@nanostores/react'

import { VoiceSpokenLines } from '@/components/assistant-ui/thread/voice-spoken-lines'
import type { ChatMessage } from '@/lib/chat-messages'
import { $activeConnectionId } from '@/store/connections'
import { $focusedAgentOwner } from '@/store/focused-agent'
import { $activeGatewayProfile } from '@/store/profile'
import {$cronSessions,$messagingSessions,$sessions,$unlistedSessionOwnerRows, ownerLookupSessionRows,sessionMatchesStoredId} from '@/store/session'
import { $focusedStoredSessionId } from '@/store/session-focus'
import { $sessionStates, knownOwnerForSession } from '@/store/session-states'
import { VOICE_CALL_TURN,voiceTurnId,voiceTurnKey } from '@/store/voice-spoken-lines'

import { type NativeSessionVoiceTarget,nativeVoiceTargetHeld } from './native-session-voice'


function sameOwner(target:NativeSessionVoiceTarget,owner:ReturnType<typeof knownOwnerForSession>){
  if(typeof owner==='string'){return target.route.mode==='local'&&target.route.connectionId==='local'&&owner===target.route.profile&&owner===target.route.targetProfile}
  return Boolean(owner&&owner.connectionId===target.route.connectionId&&owner.profile===target.route.profile&&
    (!owner.targetProfile||owner.targetProfile===target.route.targetProfile)&&(!owner.mode||owner.mode===target.route.mode))
}
/** The native caption ledger keys by stored id, not by connection. Never
 * display a key if two runtime/route owners or unscoped foreign rows claim it. */
export function nativeVoiceTranscriptHeld(target:NativeSessionVoiceTarget){
  if(!nativeVoiceTargetHeld(target,false)){return false}
  const states=$sessionStates.get()
  const own=states[target.runtime]
  if(own&&(own.storedSessionId!==target.stored||!sameOwner(target,own.owner??knownOwnerForSession(target.runtime)))){return false}
  for(const [runtime,state] of Object.entries(states)){
    if(runtime!==target.runtime&&state?.storedSessionId===target.stored&&!sameOwner(target,state.owner)){return false}
  }
  for(const row of ownerLookupSessionRows()){
    if(!sessionMatchesStoredId(row,target.stored)){continue}
    const profile=row.profile||'default'
    if(row.connection_id){
      if(row.connection_id!==target.route.connectionId||profile!==target.route.profile){return false}
    }else if(target.route.connectionId!=='local'||target.route.mode!=='local'||profile!==target.route.profile){
      return false
    }
  }
  return true
}
function useBoundNativeMessages(target:NativeSessionVoiceTarget|null){
  const states=useStore($sessionStates)
  // Re-evaluate the exact owner fence when routes, row ownership or focus update.
  useStore($activeConnectionId);useStore($activeGatewayProfile);useStore($focusedAgentOwner);useStore($focusedStoredSessionId)
  useStore($sessions);useStore($cronSessions);useStore($messagingSessions);useStore($unlistedSessionOwnerRows)
  return target&&nativeVoiceTranscriptHeld(target)?(states[target.runtime]?.messages??[]):null
}

export type NativeVoiceCaptionMessage = Pick<ChatMessage,'id'|'role'|'hidden'|'submissionId'> & {voiceAside?:boolean}
export function nativeVoiceCaptionSlot(messages:readonly NativeVoiceCaptionMessage[],messageId:string,submissionId?:string){
  const candidates=messages.map((message,index)=>({message,index})).filter(({message})=>
    message.role==='user'&&!message.hidden&&(message.id===messageId||Boolean(submissionId&&message.submissionId===submissionId)))
  if(candidates.length!==1){return null}
  const {message,index}=candidates[0]
  if(!message.voiceAside){return {turnId:voiceTurnId(message.id,message.submissionId),asides:0}}
  let asides=0
  for(let i=index;i>=0;i--){
    const row=messages[i]
    if(row.role!=='user'||row.hidden){continue}
    if(!row.voiceAside){return {turnId:voiceTurnId(row.id,row.submissionId),asides}}
    asides++
  }
  return null
}
interface CaptionProps {
  target:NativeSessionVoiceTarget|null
  messageId?:string
  submissionId?:string
  placement:'opening'|'work'|'after'
  className?:string
  /** Already-qualified public RPC projection from the exact current bound transcript. */
  fallbackMessages?:readonly NativeVoiceCaptionMessage[]
}
/** The existing renderer shows only lines actually spoken/heard by the native
 * voice (display-only captions; never new Hermes messages). */
export function NativeVoiceCaptionLines({target,messageId,submissionId,placement,className,fallbackMessages}:CaptionProps){
  const messages=useBoundNativeMessages(target)
  if(!target||!messages){return null}
  if(placement==='opening'){
    return <VoiceSpokenLines className={className} placement="work" turnId={voiceTurnKey(target.stored,VOICE_CALL_TURN)}/>
  }
  // Settled off-view runtimes intentionally release their native message array.
  // The exact authenticated persisted page is still available to the caller;
  // use only its public identity metadata, never infer or reconstruct a caption.
  const nativeHasIdentity=messages.some(message=>message.id===messageId||Boolean(submissionId&&message.submissionId===submissionId))
  const slot=messageId ? nativeVoiceCaptionSlot(nativeHasIdentity?messages:(fallbackMessages??messages),messageId,submissionId) : null
  if(!slot){return null}
  return <VoiceSpokenLines asides={slot.asides} className={className} placement={placement} turnId={voiceTurnKey(target.stored,slot.turnId)}/>
}
