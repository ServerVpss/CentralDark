/* #OBSERVACOES#
 * @owner: hermes-transcript-tools
 * @doc_ref: apps/desktop/src/plugins/centraldark-visual/README.md
 * @last_updated: 2027-01-02T10:01:46.213Z
 * @escopo: Atividade e detalhes públicos das ferramentas
 * @implementado: Identidade, status, expansão nativa por owner e proteção de conteúdo.
 * @pendente: Saída bruta ausente no recibo computer_use; motor não alterado.
 * @estado: revisão do recorte comprovado; candidato local, sem publicação.
 * @next_cursor: concluir regressão e conferir checkpoint HERMES-CORE.
 */
/** Read-only SDK projection of the existing native timeline. No new runtime, RPC or event listener. */
import { useStore } from '@nanostores/react'
import { useMemo } from 'react'

import type { ClientSessionState } from '@/app/types'
import { hasCredentialShape } from '@/lib/browser-client-log-redaction'
import { activeGatewayConnectionId } from '@/store/gateway'
import { $activeGatewayProfile } from '@/store/profile'
import { $connection } from '@/store/session'
import type { SessionOwnerScope } from '@/store/session-request-router'
import { $sessionStates, knownOwnerForSession } from '@/store/session-states'

import type { NativeSessionControlsTarget } from './native-session-controls'
import { projectNativeToolActivities, type TranscriptActivityPart } from './transcript-activity'

export interface NativeTimelineMessage {
  id:string
  role:'user'|'assistant'
  attachmentRefs:string[]
  withheldAttachmentCount:number
  parts:TranscriptActivityPart[]
  pending?:boolean
  rowId?:number
  voiceAside?:true
  submissionId?:string
  submissionIds?:string[]
}
export interface NativeSessionTimeline {
  messages: NativeTimelineMessage[]
  busy:boolean
  awaitingResponse:boolean
  streaming:boolean
  hydratedLatestPage:boolean
}

export function isExactTimelineOwner(target:NativeSessionControlsTarget, state:Pick<ClientSessionState,'storedSessionId'|'owner'>, knownOwner?: SessionOwnerScope):boolean {
  if (!target.runtime || !target.stored || state.storedSessionId !== target.stored) {return false}
  const owner = state.owner ?? knownOwner
  const route = target.route
  // Profile-only identity is intrinsically unambiguous only for the canonical local route.
  if (typeof owner === 'string') {return route.mode==='local' && route.connectionId==='local' && owner===route.profile && owner===route.targetProfile}
  return Boolean(owner && owner.connectionId===route.connectionId && owner.profile===route.profile &&
    (owner.targetProfile ?? owner.profile)===route.targetProfile && (!owner.mode || owner.mode===route.mode))
}

/** No raw reasoning, media source, arguments, hidden rows, secrets or untrusted structured payloads.
 * Project exactly the native message IDs and boundaries; do not concatenate deltas or replay tools. */
export function projectNativeSessionTimeline(target:NativeSessionControlsTarget, state:ClientSessionState|undefined, knownOwner?:SessionOwnerScope):NativeSessionTimeline|null {
  if (!state || !isExactTimelineOwner(target,state,knownOwner)) {return null}
  return {
    busy:state.busy, awaitingResponse:state.awaitingResponse,
    streaming: Boolean((state.busy || state.awaitingResponse) && state.streamId && state.messages.some(m=>m.id===state.streamId && m.role==='assistant' && !m.hidden)),
    hydratedLatestPage: Boolean(state.transcriptProvenance?.source==='persisted-display' && state.transcriptProvenance.coverage==='latest-page' && state.transcriptProvenance.connectionId===target.route.connectionId && state.transcriptProvenance.profile===target.route.targetProfile && state.transcriptProvenance.storedSessionId===target.stored),
    messages:state.messages.flatMap<NativeTimelineMessage>(message=>{
      if (message.hidden || (message.role!=='user' && message.role!=='assistant')) {return []}
      const refs=(message.attachmentRefs ?? []).filter(ref=>/^@(file|image):[^\r\n]+$/i.test(ref) && !hasCredentialShape(ref))
      const parts=message.parts.flatMap<TranscriptActivityPart>((part,index)=>{
        const id=`${message.id}:${index}`
        if (part.type==='text' && typeof part.text==='string' && part.text.trim()) {return [{id,type:'text',text:part.text}]}
        if (part.type==='reasoning' && typeof part.text==='string' && part.text.trim()) {return [{id,type:'reasoning'}]}
        if (part.type==='tool-call') {
          const live=Boolean(message.pending && state.busy && !message.interrupted && !part.interrupted)
          return projectNativeToolActivities(part,live).map((tool,offset)=>({...tool,id:tool.id || id+':'+offset,type:'tool'}))
        }
        return []
      })
      return [{id:message.id,role:message.role,parts,attachmentRefs:refs,withheldAttachmentCount:(message.attachmentRefs?.length ?? 0)-refs.length,
        ...(message.rowId !== undefined ? {rowId:message.rowId} : {}), ...(message.pending ? {pending:true} : {}), ...(message.voiceAside ? {voiceAside:true as const} : {}),
        ...(message.submissionId ? {submissionId:message.submissionId} : {}), ...(message.submissionIds ? {submissionIds:[...message.submissionIds]} : {})}]
    })
  }
}

/** Caller supplies its already verified, current binding. A missing native state is not an empty transcript. */
export function useNativeSessionTimeline(target:NativeSessionControlsTarget|null):NativeSessionTimeline|null {
  const states = useStore($sessionStates)
  const connection=useStore($connection)
  const profile=useStore($activeGatewayProfile)
  const connectionId=connection?.connectionId || (connection?.mode==='local' ? 'local' : activeGatewayConnectionId())
  const state=target ? states[target.runtime] : undefined
  const owner=target && state ? (state.owner ?? knownOwnerForSession(target.runtime)) : undefined
  return useMemo(()=>{
    if (!target || connectionId!==target.route.connectionId || profile!==target.route.profile) {return null}
    return projectNativeSessionTimeline(target,state,owner)
  },[target,state,owner,connectionId,profile])
}
