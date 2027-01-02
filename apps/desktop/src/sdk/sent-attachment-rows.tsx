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
import { useStore } from '@nanostores/react'
import { useMemo, useState } from 'react'

import { DirectiveContent, type DirectiveFileScope } from '@/components/assistant-ui/directive-content'
import { DirectiveChip } from '@/components/assistant-ui/directive-text'
import { unwrapReferenceValue } from '@/components/assistant-ui/reference-kinds'
import { OpenMediaFailedNote } from '@/components/chat/media-attachment'
import { hasCredentialShape } from '@/lib/browser-client-log-redaction'
import { isBlockedRemoteFileMediaPath, mediaName } from '@/lib/media'
import { $activeGatewayProfile } from '@/store/profile'
import { $connection } from '@/store/session'

import type { PluginProfileRoute } from './profile-request'

export interface SentAttachmentOwner extends PluginProfileRoute { stored: string; runtime: string; cwd?: string }

export function nativeAttachmentScopeMatches(
  owner: SentAttachmentOwner | null, current: { connectionId: string | null; mode: string | undefined; profile: string | null }
): boolean {
  return Boolean(owner && owner.connectionId === current.connectionId && owner.mode === current.mode &&
    owner.targetProfile === current.profile && owner.stored && owner.runtime)
}
export function sentAttachmentLabel(ref: string): { label: string; kind: 'file' | 'image'; native: boolean } {
  const match = /^@(file|image):([^\r\n]+)$/i.exec(ref)
  if (!match || hasCredentialShape(ref)) {return { label:'Anexo protegido',kind:'file',native:false }}
  const path = unwrapReferenceValue(match[2])
  // A transcript directive cannot trigger a new network request. Native
  // media may open a local path only when the exact session view owns it.
  const native = Boolean(path && !isBlockedRemoteFileMediaPath(path) &&
    !/^(?:https?|data|blob|file|smb|ftp):/i.test(path))
  return { label:/^(?:https?|data|blob|file|smb|ftp):/i.test(path) ? 'Anexo' : mediaName(path) || 'Anexo', kind:match[1].toLowerCase()==='image'?'image':'file', native }
}

/** Same sent-message chips, thumbnail, zoom and download as native Hermes.
 * Off-screen sessions use the explicit, previously verified owner/session.
 * Until that scope is known, a labelled chip may open the original chat. */
export function SentAttachmentRows({ refs, owner, withheldCount=0, onOpenNative }: {
  refs: readonly string[]; owner: SentAttachmentOwner | null; withheldCount?: number; onOpenNative?: () => Promise<unknown>
}) {
  const connection=useStore($connection), activeProfile=useStore($activeGatewayProfile)
  const currentConnection=connection?.connectionId || (connection?.mode==='local'?'local':null)
  const currentProfile=connection?.profile || (connection?.mode==='local'?activeProfile:null)
  const exact = nativeAttachmentScopeMatches(owner,{connectionId:currentConnection,mode:connection?.mode,profile:currentProfile})
  const mode=owner?.mode, connectionId=owner?.connectionId, profile=owner?.targetProfile, stored=owner?.stored, runtime=owner?.runtime, cwd=owner?.cwd
  const scope = useMemo<DirectiveFileScope | undefined>(()=>exact && mode && connectionId && profile && stored && runtime ? {
    mode,owner:{connectionId,profile},sessionId:stored,cwd:cwd || ''
  }:undefined,[exact,mode,connectionId,profile,stored,runtime,cwd])
  const [failed,setFailed] = useState(false)
  if (!refs.length && !withheldCount) {return null}
  return <div className="mb-2 flex flex-wrap gap-1" data-slot="aui_user-message-attachments">
    {refs.map((ref,index)=>{
      const item=sentAttachmentLabel(ref)
      const path=unwrapReferenceValue(ref.replace(/^@(file|image):/i,''))
      const absolute=/^(?:\/|[a-z]:[\\/])/i.test(path)
      if (scope && item.native && (absolute || scope.cwd)) {
        return <DirectiveContent key={index} scope={scope} text={ref}/>
      }
      return onOpenNative && owner ?
        <DirectiveChip id={item.label} key={index} label={item.label} onClick={()=>{setFailed(false);void onOpenNative().catch(()=>setFailed(true))}} type={item.kind}/> :
        <span data-slot="aui_directive-chip" key={index} title="Abra a conversa original para consultar o anexo.">{item.label}</span>
    })}
    {withheldCount>0 && <span>{withheldCount===1?'Anexo protegido':`${withheldCount} anexos protegidos`}</span>}
    {failed && <OpenMediaFailedNote name="Anexo"/>}
  </div>
}