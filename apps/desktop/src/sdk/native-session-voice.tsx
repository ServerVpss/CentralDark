/* #OBSERVACOES#
 * @owner: hermes-native-voice
 * @doc_ref: apps/desktop/src/plugins/centraldark-visual/README.md
 * @last_updated: 2027-01-02T11:03:08.060Z
 * @escopo: Conversa, legendas e leitura falada no chat
 * @implementado: Voz nativa por sessão autorizada; strip carregado sob demanda para eliminar ciclo SDK/Bots e preservar i18n.
 * @pendente: Contraprova integral do cone Bots e aceite visual da transição.
 * @estado: Caso de tradução antes falho 1/1, voz nativa 9/9, lint 0/0; CI global pendente.
 * @next_cursor: concluir regressão e conferir checkpoint HERMES-CORE.
 */
/** Same native Composer Voice engine in a plugin-owned presentation. A call
 * is armed only by a user gesture; it never opens or changes the main chat. */
import { useStore } from '@nanostores/react'
import { atom, computed } from 'nanostores'
import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react'

import { useComposerVoice } from '@/app/chat/composer/hooks/use-composer-voice'
import { type ConversationStatus } from '@/app/chat/composer/hooks/use-voice-conversation'
import { PortalLiveWords } from '@/app/chat/composer/portal/portal-mic-waveform'
import { type ComposerScope, ComposerScopeProvider } from '@/app/chat/composer/scope'
import { transcribeVoiceClip } from '@/app/chat/composer/transcribe-voice-clip'
import { useSessionTileActions } from '@/app/chat/session-tile-actions'
import { reasoningEffortPending, type SessionView, SessionViewProvider } from '@/app/chat/session-view'
import { AudioLines, iconSize, Square } from '@/lib/icons'
import { readNativeSpeechOutputLevel } from '@/lib/voice-playback'
import { createComposerAttachmentScope } from '@/store/composer'
import { $activeConnectionId } from '@/store/connections'
import { $focusedAgentOwner } from '@/store/focused-agent'
import { activeGatewayConnectionId, requestGatewayForAgent } from '@/store/gateway'
import { $activeGatewayProfile } from '@/store/profile'
import { sessionAwaitingInput } from '@/store/prompts'
import { isReadOnlyRuntimeId } from '@/store/read-only-transcript'
import { $focusedStoredSessionId } from '@/store/session-focus'
import { $sessionStates, knownOwnerForSession, sessionTileDelegate } from '@/store/session-states'
import { $voiceOwner } from '@/store/voice-owner'
import { $voicePlayback } from '@/store/voice-playback'

import { type PluginProfileRoute, pluginRouteStillRegistered } from './profile-request'

// The native strip reads Bot Mode metadata. Load its view only during a call,
// not during SDK initialization, so bundled Bot Mode can bind its own i18n.
const PortalVoiceStrip = lazy(async()=>({default:(await import('@/app/chat/composer/portal/portal-voice-strip')).PortalVoiceStrip}))

export interface NativeSessionVoiceTarget { route:PluginProfileRoute; stored:string; runtime:string; bindingKey:string }
export interface NativeSessionVoiceActivity { active:boolean; status:ConversationStatus | 'connecting'; readOutputLevel?:()=>number|null }
interface Props {
  target:NativeSessionVoiceTarget|null
  disabled?:boolean
  onParkText:(text:string)=>void
  focusInput?:()=>void
  onActivityChange?:(activity:NativeSessionVoiceActivity)=>void
  className?:string
  showTrigger?:boolean
}

const targetKey=(t:NativeSessionVoiceTarget)=>JSON.stringify([t.route.connectionId,t.route.profile,t.route.targetProfile,t.route.mode,t.stored,t.runtime,t.bindingKey])
const validTarget=(t:NativeSessionVoiceTarget|null):t is NativeSessionVoiceTarget=>Boolean(t?.route&&[t.route.connectionId,t.route.profile,t.route.targetProfile,t.stored,t.runtime,t.bindingKey].every(v=>typeof v==='string'&&v.length>0))
function exactOwner(t:NativeSessionVoiceTarget,owner:ReturnType<typeof knownOwnerForSession>){
  if(typeof owner==='string') {return t.route.mode==='local'&&t.route.connectionId==='local'&&owner===t.route.profile&&owner===t.route.targetProfile}
  return !!owner && owner.connectionId===t.route.connectionId && owner.profile===t.route.profile &&
    (!owner.targetProfile||owner.targetProfile===t.route.targetProfile) && (!owner.mode||owner.mode===t.route.mode)
}
export function nativeVoiceTargetHeld(t:NativeSessionVoiceTarget,requireState=false){
  const owner=$focusedAgentOwner.get(), focus=$focusedStoredSessionId.get()
  const state=$sessionStates.get()[t.runtime]
  return ($activeConnectionId.get()??activeGatewayConnectionId())===t.route.connectionId &&
    ($activeGatewayProfile.get()||'default')===t.route.profile &&
    (!focus||owner?.connectionId!==t.route.connectionId||owner.profile!==t.route.profile||focus===t.stored) &&
    t.route.targetProfile===t.route.profile && !isReadOnlyRuntimeId(t.runtime) &&
    exactOwner(t,knownOwnerForSession(t.stored)) &&
    (!state ? !requireState : state.storedSessionId===t.stored&&exactOwner(t,state.owner??knownOwnerForSession(t.runtime)))
}
function nativeView(t:NativeSessionVoiceTarget):SessionView {
  const $state=computed($sessionStates,states=>{
    const s=states[t.runtime]
    return s&&s.storedSessionId===t.stored&&exactOwner(t,s.owner??knownOwnerForSession(t.runtime)) ? s : undefined
  })
  const $messages=computed($state,s=>s?.messages??[])
  return {
    kind:'tile',$runtimeId:atom(t.runtime),$storedId:atom(t.stored),$transcriptStoredId:atom(t.stored),
    $messages,$messagesEmpty:computed($messages,m=>m.length===0),$lastVisibleIsUser:computed($messages,m=>m.at(-1)?.role==='user'),
    $busy:computed($state,s=>Boolean(s?.busy)),$awaitingResponse:computed($state,s=>Boolean(s?.awaitingResponse)),
    $turnStartedAt:computed($state,s=>s?.turnStartedAt??null),$cwd:computed($state,s=>s?.cwd??''),
    $model:computed($state,s=>s?.model??''),$provider:computed($state,s=>s?.provider??''),
    $fast:computed($state,s=>Boolean(s?.fast)),$serviceTier:computed($state,s=>s?.serviceTier??''),
    $reasoningEffort:computed($state,s=>s?.reasoningEffort??''),$reasoningEffortPending:computed($state,s=>s?reasoningEffortPending(s):true),
    $reasoningEffortWire:computed($state,s=>s?.reasoningEffortWire??'')
  }
}
export async function hydrateNativeVoiceTarget(t:NativeSessionVoiceTarget,held:()=>boolean) {
  if(!held()||!nativeVoiceTargetHeld(t)||!await pluginRouteStillRegistered(t.route)||!held()||!nativeVoiceTargetHeld(t)){return false}
  const delegate=sessionTileDelegate()
  if(!delegate){return false}
  if(!nativeVoiceTargetHeld(t,true)){
    const runtime=await delegate.resumeTile(t.stored,{refreshTranscript:true,requireTranscript:true})
    if(runtime!==t.runtime){return false}
  }
  return held()&&nativeVoiceTargetHeld(t,true)
}
type CallProps=Props&{target:NativeSessionVoiceTarget;view:SessionView;scope:ComposerScope;onEnd:()=>void}
function BoundCall({target,view,scope,onParkText,focusInput,onActivityChange,onEnd,className}:CallProps){
  const busy=useStore(view.$busy)
  const $state=useMemo(()=>computed($sessionStates,states=>states[target.runtime]),[target.runtime])
  useStore($state)
  const active=useStore($activeConnectionId), profile=useStore($activeGatewayProfile), focus=useStore($focusedStoredSessionId)
  const live=nativeVoiceTargetHeld(target,true)
  const closing=useRef(false)
  const held=()=>!closing.current&&nativeVoiceTargetHeld(target,true)
  const request=useMemo(()=>async<T,>(method:string,params:Record<string,unknown>={},timeout?:number,signal?:AbortSignal)=>{
    if(!nativeVoiceTargetHeld(target,true)||!(await pluginRouteStillRegistered(target.route))||!nativeVoiceTargetHeld(target,true)) {throw Error('Sessão de voz não confirmada.')}
    const id=params.session_id
    if(id!==undefined&&id!==target.runtime&&id!==target.stored){throw Error('Sessão de voz divergente.')}
    if(params.profile!==undefined&&params.profile!==target.route.targetProfile){throw Error('Perfil de voz divergente.')}
    return requestGatewayForAgent<T>(target.route.connectionId,target.route.profile,method,params,timeout,signal)
  },[target])
  const actions=useSessionTileActions({requestGateway:request,runtimeId:target.runtime,storedSessionId:target.stored,scope})
  const voice=useComposerVoice({
    busy, requestGateway:request, disabled:!live, clearDraft:()=>undefined,
    focusInput:()=>focusInput?.(), insertText:onParkText,
    onSubmit:async(text,options)=>{if(!held()){return false} const result=await actions.submitText(text,options);if(result===false&&held()){onParkText(text)}return result},
    onInterrupt:async()=>{if(held()){await actions.cancelRun()}},
    onSteer:(text,mode,aside)=>held()?actions.steerPrompt(text,mode,aside):false,
    onSteerHidden:(text,aside)=>held()?actions.injectHiddenPrompt(text,aside):false,
    onTranscribeAudio:transcribeVoiceClip,sessionId:target.runtime,sessionKey:target.bindingKey,target:scope.target
  })
  const wasActive=useRef(false)
  const activityRef=useRef(onActivityChange);activityRef.current=onActivityChange
  const voiceRef=useRef(voice);voiceRef.current=voice
  const onEndRef=useRef(onEnd);onEndRef.current=onEnd
  // Stable read-only getter, never a per-frame React update. The native lease,
  // not the existence of another global playback, proves which call is active.
  const readOutputLevel=useMemo(()=>()=>{
    const current=voiceRef.current
    if(closing.current||!current.voiceConversationActive||!current.ownsCurrentVoice()||!nativeVoiceTargetHeld(target,true)){return null}
    const conversation=current.conversation
    // The assistant sphere must never consume the user microphone.
    if(conversation.status==='speaking'){
      if('outputLevelStore' in conversation){return conversation.outputLevelStore.get()}
      const source=$voicePlayback.get()
      return source.source==='voice-conversation'?readNativeSpeechOutputLevel(source):null
    }
    return 0
  },[target])
  // The explicitly armed target owns this native conversation.
  // eslint-disable-next-line hermes-desktop/no-atom-mirrored-ref -- lifecycle ownership flag, not an atom mirror
  useEffect(()=>{
    closing.current=false
    if(nativeVoiceTargetHeld(target,true)){voiceRef.current.startConversation()}
    return ()=>{closing.current=true;voiceRef.current.endConversation()}
  },[target])
  // eslint-disable-next-line hermes-desktop/no-atom-mirrored-ref -- invalidate the owned call, not a reactive mirror
  useEffect(()=>{
    if(!live){closing.current=true;voiceRef.current.endConversation();onEndRef.current()}
  },[live,active,profile,focus])
  // eslint-disable-next-line hermes-desktop/no-atom-mirrored-ref -- sticky call-started lifecycle flag, not an active-state mirror
  useEffect(()=>{
    if(voice.voiceConversationActive){wasActive.current=true}
    if(wasActive.current&&!voice.voiceConversationActive){onEndRef.current()}
    activityRef.current?.({active:true,status:voice.voiceConversationActive?voice.conversation.status:'connecting',...(voice.voiceConversationActive?{readOutputLevel}: {})})
  },[voice.voiceConversationActive,voice.conversation.status,readOutputLevel])
  const close=()=>{closing.current=true;voice.endConversation();onEnd()}
  if(!voice.voiceConversationActive){
    return <button aria-label="Cancelar conexão de voz" className={className} onClick={close} type="button"><Square className={iconSize.sm}/></button>
  }
  const conversation={...voice.conversation,active:true,onEnd:close,onStart:voice.startConversation,onStopTurn:voice.conversation.stopTurn,onToggleMute:voice.conversation.toggleMute}
  return <div className="portal-composer-body" data-slot="native-session-voice" data-voice-active style={{width:'100%'}}>
    <PortalLiveWords wordsStore={conversation.wordsStore}/>
    <Suspense fallback={<button aria-label="Encerrar conversa de voz" className={className} onClick={close} type="button"><Square className={iconSize.sm}/></button>}>
      <PortalVoiceStrip connectionId={target.route.connectionId} conversation={conversation} disabled={false} profile={target.route.profile}/>
    </Suspense>
  </div>
}
function CallHost(props:Props&{target:NativeSessionVoiceTarget;onEnd:()=>void}){
  const view=useMemo(()=>nativeView(props.target),[props.target])
  const scope=useMemo<ComposerScope>(()=>({$messages:view.$messages,$awaitingInput:sessionAwaitingInput(props.target.runtime),
    attachments:createComposerAttachmentScope(),connectionId:props.target.route.connectionId,profile:props.target.route.profile,
    sessionKey:props.target.bindingKey,target:'native-voice:'+targetKey(props.target)}),[props.target,view])
  return <SessionViewProvider value={view}><ComposerScopeProvider value={scope}><BoundCall {...props} scope={scope} view={view}/></ComposerScopeProvider></SessionViewProvider>
}
export function NativeSessionVoice(props:Props){
  const {target,disabled,onActivityChange,className}=props
  const [pending,setPending]=useState(false),[call,setCall]=useState<NativeSessionVoiceTarget|null>(null),[error,setError]=useState('')
  const token=useRef(0), current=useRef(props);current.current=props
  const key=validTarget(target)?targetKey(target):null
  const callback=useRef(onActivityChange);callback.current=onActivityChange
  const close=()=>{token.current++;setPending(false);setCall(null);callback.current?.({active:false,status:'idle'})}
  const closeRef=useRef(close);closeRef.current=close
  useEffect(()=>{closeRef.current();setError('')},[key])
  useEffect(()=>()=>{token.current++;callback.current?.({active:false,status:'idle'})},[])
  const open=async()=>{
    if(!validTarget(target)||disabled||pending||!nativeVoiceTargetHeld(target)||$voiceOwner.get()||$voicePlayback.get().status!=='idle'){setError('A voz aguarda o dispositivo ou outro áudio ativo.');return}
    const generation=++token.current;setPending(true);setError('');callback.current?.({active:true,status:'connecting'})
    const held=()=>generation===token.current&&!current.current.disabled&&validTarget(current.current.target)&&targetKey(current.current.target)===targetKey(target)
    try{
      if(!await hydrateNativeVoiceTarget(target,held)||!held()||$voiceOwner.get()||$voicePlayback.get().status!=='idle'){if(held()){setError('A sessão nativa de voz não foi confirmada.')}return}
      setCall(target)
    }catch{if(held()){setError('Não foi possível preparar a sessão nativa de voz.')}}
    finally{if(generation===token.current){setPending(false)}}
  }
  useEffect(()=>{if(!call&&!pending){callback.current?.({active:false,status:'idle'})}},[call,pending])
  useEffect(()=>{if(call&&(!validTarget(target)||targetKey(call)!==key)){closeRef.current()}},[call,key,target])
  if(call&&key===targetKey(call)){return <CallHost key={key} {...props} onEnd={close} target={call}/>}
  if(props.showTrigger===false&&!pending){return null}
  return <><button aria-label={pending?'Cancelar conexão de voz':'Iniciar conversa por voz'} className={className??'portal-composer-talk rounded-full'} disabled={!pending&&(disabled||!key)} onClick={pending?close:()=>void open()} type="button">{pending?<Square className={iconSize.sm}/>:<AudioLines className={iconSize.sm}/>}</button>{error&&<span role="status">{error}</span>}</>
}
