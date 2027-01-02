/* #OBSERVACOES#
 * @owner: centraldark-jarvis
 * @doc_ref: apps/desktop/src/plugins/centraldark-visual/README.md
 * @last_updated: 2027-01-02T10:01:46.213Z
 * @escopo: Chat, histórico, anexos e controles nativos
 * @implementado: Sessão exata, anexos e IDs pelo gerador UUID nativo; projeção pública única.
 * @pendente: Mudança real de modelo e decisão de aprovação ainda não homologadas.
 * @estado: revisão do recorte comprovado; candidato local, sem publicação.
 * @next_cursor: concluir regressão e conferir checkpoint HERMES-CORE.
 */
import { randomUuid } from '@hermes/shared'

import { uploadComposerAttachment } from '@/app/session/hooks/use-prompt-actions'
import { captureSubmissionDestination, connectionAuthorityKey } from '@/app/session/hooks/use-prompt-actions/submission-destination'
import { uploadServerOwnedImage } from '@/app/session/hooks/use-prompt-actions/upload-server-image'
import { pathLabel } from '@/lib/chat-runtime'
import { selectDesktopPaths } from '@/lib/desktop-fs'
import { mediaAttachmentKind } from '@/lib/media-attachments'
import type { ComposerAttachment } from '@/store/composer'
import { knownOwnerForSession } from '@/store/session-states'

import { type PluginProfileRoute, requestPluginProfile } from './profile-request'

export interface AttachmentTarget { route: PluginProfileRoute; stored: string; runtime: string }
export interface NativeAttachmentSelection { readonly id: string; readonly label: string; readonly kind: 'file' | 'image' | 'audio' | 'video' }
export interface NativePreparedAttachment { readonly refText?: string; readonly path?: string; readonly mime?: string }
type Source = { targetKey: string; authority: string | null; path: string; attachment: ComposerAttachment; prepared?: Promise<NativePreparedAttachment> }
const selections = new WeakMap<NativeAttachmentSelection, Source>()
const key = ({route, stored, runtime}: AttachmentTarget) => JSON.stringify([route.connectionId, route.profile, route.targetProfile, route.mode, stored, runtime])

function assertTarget(target: AttachmentTarget) {
  const { route, stored, runtime } = target
  if (!route.connectionId || !route.profile || !route.targetProfile || !stored || !runtime) {throw Error('Sessão de anexo não confirmada.')}
  for (const id of [stored,runtime]) {
    const owner = knownOwnerForSession(id)
    if (owner && typeof owner === 'object' && (owner.connectionId !== route.connectionId || owner.profile !== route.profile ||
        (owner.targetProfile && owner.targetProfile !== route.targetProfile) || (owner.mode && owner.mode !== route.mode))) {
      throw Error('O anexo pertence a outra sessão.')
    }
    if (typeof owner === 'string' && owner !== route.profile) {throw Error('Perfil do anexo não confirmado.')}
  }
}

/** Native combined files/photos picker. No upload or prompt admission here. */
export async function pickNativeAttachments(target: AttachmentTarget, existing: readonly NativeAttachmentSelection[] = []): Promise<NativeAttachmentSelection[]> {
  assertTarget(target)
  const authority = connectionAuthorityKey()
  const targetKey = key(target)
  const paths = await selectDesktopPaths({ title:'Adicionar fotos e arquivos', multiple:true, directories:false })
  assertTarget(target)
  if (authority !== connectionAuthorityKey()) {throw Error('A conexão mudou durante a seleção.')}
  const seen = new Set(existing.flatMap(item => { const source=selections.get(item); return source?.targetKey===targetKey ? [source.path] : [] }))
  return paths.flatMap(path => {
    if (!path || seen.has(path)) {return []}
    seen.add(path)
    const kind = mediaAttachmentKind(path) || (/\.(png|jpe?g|gif|webp|bmp)$/i.test(path) ? 'image' : 'file')
    const item: NativeAttachmentSelection = Object.freeze({id:randomUuid(), label:pathLabel(path), kind})
    selections.set(item, { targetKey, authority, path, attachment:{...item,path} })
    return [item]
  })
}

/** Stages only a user-picked occurrence into the explicitly validated owner.
 * Keep a single promise per occurrence (including ambiguous failures). A
 * second send never uploads that occurrence again. Re-select after failure.
 * No implicit prompt, new session or runtime recovery. */
export function prepareNativeAttachment(target: AttachmentTarget, selection: NativeAttachmentSelection): Promise<NativePreparedAttachment> {
  assertTarget(target)
  const source = selections.get(selection)
  if (!source || source.targetKey !== key(target) || source.authority !== connectionAuthorityKey()) {
    return Promise.reject(Error('Selecione o arquivo novamente na sessão atual.'))
  }
  if (!source.prepared) {
    const route = target.route
    const destination = captureSubmissionDestination(target.stored, (method, params, timeoutMs) =>
      requestPluginProfile(route, method, params ?? {}, timeoutMs), { owner:route })
    source.prepared = (async () => {
      const { attachment, path } = source
      const staged = attachment.kind === 'file'
        ? await uploadComposerAttachment(attachment, {remote:route.mode==='remote',requestGateway:destination.requestGateway,sessionId:target.runtime})
        : await uploadServerOwnedImage(attachment,destination,path,attachment.label,target.runtime,attachment.kind==='audio'||attachment.kind==='video')
      assertTarget(target)
      if (source.authority !== connectionAuthorityKey() || staged.attachedSessionId !== target.runtime) {throw Error('A sessão mudou durante o envio do anexo.')}
      if (attachment.kind === 'file' && typeof staged.refText==='string' && staged.refText.startsWith('@file:')) {
        return Object.freeze({ refText:staged.refText })
      }
      if (attachment.kind !== 'file' && staged.path && staged.mime) {
        return Object.freeze({ path:staged.path,mime:staged.mime })
      }
      throw Error('O Hermes não confirmou o anexo.')
    })()
  }
  return source.prepared
}

/** Exact native submission shape: file refs in text, image/media by path+MIME. */
export function buildNativeAttachmentPrompt(text:string, items: readonly NativePreparedAttachment[]) {
  const refs = items.flatMap(item => item.refText ? [item.refText] : [])
  const attachments = items.flatMap(item => item.path && item.mime ? [{path:item.path,mime:item.mime}] : [])
  const prompt = [refs.join('\n'),text.trim()].filter(Boolean).join('\n\n') || (attachments.length ? 'O que há neste anexo?' : '')
  return {text:prompt, ...(attachments.length ? {attachments} : {})}
}