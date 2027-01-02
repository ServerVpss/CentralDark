/* #OBSERVACOES#
 * @owner: centraldark-jarvis
 * @doc_ref: apps/desktop/src/plugins/centraldark-visual/README.md
 * @last_updated: 2027-01-02T10:13:03.746Z
 * @escopo: Chat, histórico, anexos e controles nativos
 * @implementado: Sessão exata, resposta, anexo e imagem comprovados; projeção pública única.
 * @pendente: Mudança real de modelo e decisão de aprovação ainda não homologadas.
 * @estado: revisão do recorte comprovado; candidato local, sem publicação.
 * @next_cursor: concluir regressão e conferir checkpoint HERMES-CORE.
 */
/** Native composer model/effort and approval controls for a plugin with an
 * already-proven live session. No mount-time writes, resume, or global picker. */
import { useStore } from '@nanostores/react'
import { useQueryClient } from '@tanstack/react-query'
import { atom, computed } from 'nanostores'
import { useCallback, useEffect, useMemo, useRef } from 'react'

import { ModelPill } from '@/app/chat/composer/model-pill'
import { ReasoningPill } from '@/app/chat/composer/reasoning-pill'
import { type ComposerScope, ComposerScopeProvider } from '@/app/chat/composer/scope'
import type { ChatBarState } from '@/app/chat/composer/types'
import { ComposerApprovalPill } from '@/app/chat/composer/workspace-controls'
import { reasoningEffortPending, type SessionView, SessionViewProvider } from '@/app/chat/session-view'
import { useModelControls } from '@/app/session/hooks/use-model-controls'
import { useApprovalOwnerSync } from '@/app/shell/approval-owner'
import { ModelCatalogMenu } from '@/app/shell/model-catalog-menu'
import { ReasoningMenuPanel } from '@/app/shell/reasoning-menu-panel'
import { type ModelSelection, useModelMenuController } from '@/app/shell/use-model-menu-controller'
import { type ClientSessionState } from '@/app/types'
import { currentModelCapabilities } from '@/lib/model-options'
import { createComposerAttachmentScope } from '@/store/composer'
import { activeGatewayConnectionId } from '@/store/gateway'
import { $activeGatewayProfile } from '@/store/profile'
import { $activeSessionId, $connection, $selectedStoredSessionId } from '@/store/session'
import { $sessionStates, knownOwnerForSession } from '@/store/session-states'

import { type PluginProfileRoute, pluginProfileRoutes, requestPluginProfile } from './profile-request'

export interface NativeSessionControlsTarget {
  route: PluginProfileRoute
  stored: string
  runtime: string
}

export const nativeControlsKey = ({route,stored,runtime}: NativeSessionControlsTarget) =>
  JSON.stringify([route.connectionId,route.profile,route.targetProfile,route.mode,stored,runtime])

export function scopeNativeModelParams(target:NativeSessionControlsTarget, method:string, params:Record<string,unknown> = {}) {
  if (params.session_id !== undefined && params.session_id !== target.runtime) {
    throw Error('A sessão de modelo mudou.')
  }
  if (params.profile !== undefined && params.profile !== target.route.targetProfile) {
    throw Error('O perfil de modelo mudou.')
  }
  if(method === 'model.options') {return {...params,session_id:target.runtime,profile:target.route.targetProfile}}
  if(method === 'config.get' && params.key === 'daybreak') {return {...params,profile:target.route.targetProfile}}
  if(method !== 'config.set' || !['model','reasoning','fast'].includes(String(params.key)) || params.session_id !== target.runtime) {
    throw Error('Operação não pertence ao seletor desta sessão.')
  }
  if(params.key === 'model') {
    if(typeof params.value !== 'string' || !/^[^\s-][^\s]* --provider [^\s-][^\s]*(?: --session)?$/.test(params.value)) {throw Error('Modelo inválido.')}
    // Core can omit this flag for the primary chat; a plugin switch must never
    // rewrite the profile default, even if this runtime is also the primary.
    return {...params, profile:target.route.targetProfile, value: params.value.endsWith(' --session') ? params.value : `${params.value} --session`}
  }
  return {...params,profile:target.route.targetProfile}
}

function activeRouteMatches(target:NativeSessionControlsTarget) {
  const connection=$connection.get()
  const id=connection?.connectionId || (connection?.mode==='local' ? 'local' : activeGatewayConnectionId())
  return id===target.route.connectionId && $activeGatewayProfile.get()===target.route.profile
}

function sameOwner(target:NativeSessionControlsTarget,state:ClientSessionState) {
  const owner = state.owner ?? knownOwnerForSession(target.runtime)
  if(state.storedSessionId !== target.stored) {return false}
  if(typeof owner === 'string') {return target.route.mode==='local' && target.route.connectionId==='local' && owner===target.route.profile && owner===target.route.targetProfile}
  return typeof owner === 'object' && owner !== null &&
    owner.connectionId === target.route.connectionId && owner.profile === target.route.profile &&
    (!owner.targetProfile || owner.targetProfile === target.route.targetProfile) && (!owner.mode || owner.mode === target.route.mode)
}

function makeView(target:NativeSessionControlsTarget):SessionView {
  const $state = computed($sessionStates, states => {
    const state = states[target.runtime]
    return state && sameOwner(target,state) ? state : undefined
  })
  const $messages = computed($state, state => state?.messages ?? [])
  return {
    kind:'tile', $runtimeId:atom(target.runtime), $storedId:atom(target.stored),
    $transcriptStoredId:atom(target.stored), $messages,
    $messagesEmpty:computed($messages, rows => rows.length===0),
    $lastVisibleIsUser:computed($messages, rows => rows.at(-1)?.role==='user'),
    $busy:computed($state,state=>Boolean(state?.busy)),
    $awaitingResponse:computed($state,state=>Boolean(state?.awaitingResponse)),
    $turnStartedAt:computed($state,state=>state?.turnStartedAt??null),
    $cwd:computed($state,state=>state?.cwd??''),
    $model:computed($state,state=>state?.model??''),
    $provider:computed($state,state=>state?.provider??''),
    $fast:computed($state,state=>Boolean(state?.fast)),
    $serviceTier:computed($state,state=>state?.serviceTier??''),
    $reasoningEffort:computed($state,state=>state?.reasoningEffort??''),
    $reasoningEffortPending:computed($state,state=>state?reasoningEffortPending(state):true),
    $reasoningEffortWire:computed($state,state=>state?.reasoningEffortWire??'')
  }
}

function NativeApproval({target,disabled}:{target:NativeSessionControlsTarget;disabled:boolean}) {
  const {route} = target
  // The core pill's scope does not carry a remote backend alias separately;
  // do not let it issue a profile write to an alias it cannot represent.
  const exact = route.targetProfile===route.profile
  const open = useApprovalOwnerSync({connectionId:route.connectionId,profile:route.profile,targetProfile:route.targetProfile}, exact && !disabled, nativeControlsKey(target))
  return exact ? <ComposerApprovalPill disabled={disabled || !open} profile={route.profile} /> : null
}

function ModelControls({target,disabled,requestGateway}:{target:NativeSessionControlsTarget;disabled:boolean;requestGateway:<T>(method:string,params?:Record<string,unknown>)=>Promise<T>}) {
  const queryClient=useQueryClient()
  const {route}=target
  const {selectModel}=useModelControls({cacheOwnerConnectionId:route.connectionId,cacheProfile:route.targetProfile,setupProfile:route.profile,queryClient,requestGateway})
  const onSelectModel=useCallback((choice:ModelSelection)=>choice.sessionId===target.runtime && !disabled && activeRouteMatches(target) ? selectModel(choice):Promise.resolve(false),[disabled,selectModel,target])
  const host = {ownerConnectionId:route.connectionId,profile:route.targetProfile,requestGateway,onSelectModel}
  const {controller,modelOptions}=useModelMenuController(host)
  const caps=currentModelCapabilities(modelOptions.data,controller.current.provider,controller.current.model)
  // The session controls include no profile-wide Daybreak toggle. Catalog rows and
  // their effort/fast choices are the original renderer/controller.
  const sessionController={...controller,daybreak:undefined}
  const model:ChatBarState['model']={
    model:controller.current.model,provider:controller.current.provider,canSwitch:!disabled,
    loading:modelOptions.isPending,
    modelMenuContent:<ModelCatalogMenu controller={sessionController} includeMoa ownerConnectionId={route.connectionId} profile={route.targetProfile} request={requestGateway} sessionId={target.runtime} setupProfile={route.profile} />,
    reasoningMenuContent:<ReasoningMenuPanel {...host}/>,
    supportsReasoning:caps?.reasoning??undefined,supportsFast:caps?.fast??undefined,supportsUltrafast:caps?.ultrafast??undefined,
    contextWindow:caps?.context_window??undefined
  }
  return <><ModelPill disabled={disabled} model={model}/><ReasoningPill disabled={disabled} model={model}/></>
}

function BoundNativeSessionControls({target,disabled}:{target:NativeSessionControlsTarget;disabled:boolean}) {
  // The explicit route owns the controls; primary is registry metadata, not RPC authority.
  const {stored,runtime,route:{connectionId,mode,profile,targetProfile}}=target
  const snapshot = useMemo<NativeSessionControlsTarget>(()=>({route:{connectionId,mode,profile,targetProfile},stored,runtime}),[connectionId,mode,profile,targetProfile,stored,runtime])
  const latest = useRef({snapshot,disabled})
  latest.current={snapshot,disabled}
  const mounted=useRef(true)
  // eslint-disable-next-line hermes-desktop/no-atom-mirrored-ref -- mounted lifecycle ownership flag, not an atom mirror
  useEffect(()=>{mounted.current=true;return()=>{mounted.current=false}},[])
  const view=useMemo(()=>makeView(snapshot),[snapshot])
  const $foreign=useMemo(()=>computed($sessionStates,states=>{
    const state=states[snapshot.runtime]
    return Boolean(state&&!sameOwner(snapshot,state))
  }),[snapshot])
  const foreign=useStore($foreign)
  const scope=useMemo<ComposerScope>(()=>({
    $messages:view.$messages,$awaitingInput:atom(false),attachments:createComposerAttachmentScope(),
    connectionId:snapshot.route.connectionId,profile:snapshot.route.profile,sessionKey:snapshot.stored,
    target:`native-controls:${nativeControlsKey(snapshot)}`
  }),[snapshot,view])
  const requestGateway=useCallback(async <T,>(method:string,params:Record<string,unknown>={})=>{
    const assertCurrent=()=>{
      if(!mounted.current||nativeControlsKey(latest.current.snapshot)!==nativeControlsKey(snapshot)||
        !activeRouteMatches(snapshot)||
        $foreign.get()) {throw Error('A sessão do seletor não está mais vinculada.')}
      const selected=$selectedStoredSessionId.get()
      const primary=$activeSessionId.get()
      if(primary===snapshot.runtime && selected && selected!==snapshot.stored) {throw Error('A sessão ativa mudou.')}
      if(method==='config.set' && latest.current.disabled) {throw Error('O seletor está indisponível.')}
    }
    assertCurrent()
    const scoped=scopeNativeModelParams(snapshot,method,params)
    if(method==='config.set') {
      const routes=await pluginProfileRoutes(snapshot.route.connectionId)
      assertCurrent()
      if(!routes.some(route=>route.connectionId===snapshot.route.connectionId&&route.profile===snapshot.route.profile&&route.targetProfile===snapshot.route.targetProfile&&route.mode===snapshot.route.mode)) {throw Error('O perfil do seletor não está mais disponível.')}
    }
    return requestPluginProfile<T>(snapshot.route,method,scoped)
  },[$foreign,snapshot])
  return <SessionViewProvider value={view}><ComposerScopeProvider value={scope}>
    <div className="native-session-controls flex min-w-0 items-center gap-1 [--composer-control-size:34px]" data-slot="native-session-controls">
      <NativeApproval disabled={disabled||foreign} target={snapshot}/>
      {!foreign&&<ModelControls disabled={disabled} requestGateway={requestGateway} target={snapshot}/>}
    </div>
  </ComposerScopeProvider></SessionViewProvider>
}

/** Public plug-in boundary: mounts only when the caller has a bound session. */
export function NativeSessionControls({target,disabled=false}:{target:NativeSessionControlsTarget|null;disabled?:boolean}) {
  if(!target||!target.runtime||!target.stored||!target.route.connectionId||!target.route.profile||!target.route.targetProfile) {return null}
  return <BoundNativeSessionControls disabled={disabled} key={nativeControlsKey(target)} target={target}/>
}
