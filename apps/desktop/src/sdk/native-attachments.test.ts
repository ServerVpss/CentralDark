/* #OBSERVACOES#
 * @owner: centraldark-jarvis
 * @doc_ref: apps/desktop/src/plugins/centraldark-visual/README.md
 * @last_updated: 2027-01-02T10:01:46.213Z
 * @escopo: Chat, histórico, anexos e controles nativos
 * @implementado: Sessão exata, resposta, anexo e imagem comprovados; projeção pública única.
 * @pendente: Mudança real de modelo e decisão de aprovação ainda não homologadas.
 * @estado: revisão do recorte comprovado; candidato local, sem publicação.
 * @next_cursor: concluir regressão e conferir checkpoint HERMES-CORE.
 */
import { beforeEach, expect, it, vi } from 'vitest'
const m=vi.hoisted(()=>({pick:vi.fn(),file:vi.fn(),image:vi.fn(),capture:vi.fn(),authority:'a',owner:undefined as any}))
vi.mock('@/app/session/hooks/use-prompt-actions',()=>({uploadComposerAttachment:m.file}))
vi.mock('@/app/session/hooks/use-prompt-actions/upload-server-image',()=>({uploadServerOwnedImage:m.image}))
vi.mock('@/app/session/hooks/use-prompt-actions/submission-destination',()=>({captureSubmissionDestination:m.capture,connectionAuthorityKey:()=>m.authority}))
vi.mock('@/lib/desktop-fs',()=>({selectDesktopPaths:m.pick}))
vi.mock('@/store/session-states',()=>({knownOwnerForSession:()=>m.owner}))
import { buildNativeAttachmentPrompt, pickNativeAttachments, prepareNativeAttachment } from './native-attachments'
const target={route:{connectionId:'casa',profile:'default',targetProfile:'default',mode:'local' as const},stored:'stored',runtime:'runtime'}
beforeEach(()=>{vi.resetAllMocks();m.authority='a';m.owner=undefined;m.capture.mockReturnValue({requestGateway:vi.fn(),owner:target.route});m.pick.mockResolvedValue(['C:/x/report.txt','C:/x/pic.png','C:/x/pic.png']);m.file.mockResolvedValue({attachedSessionId:'runtime',refText:'@file:report.txt'});m.image.mockResolvedValue({attachedSessionId:'runtime',path:'staged/pic.png',mime:'image/png'})})
it('select only, dedupe paths, upload once with actual native staging, and build exact canonical prompt',async()=>{
  const items=await pickNativeAttachments(target)
  expect(items.map(x=>x.kind)).toEqual(['file','image'])
  expect(m.file).not.toHaveBeenCalled();expect(m.image).not.toHaveBeenCalled()
  const first=await prepareNativeAttachment(target,items[0])
  const image=await prepareNativeAttachment(target,items[1])
  await prepareNativeAttachment(target,items[1])
  expect(m.image).toHaveBeenCalledTimes(1);expect(m.file).toHaveBeenCalledTimes(1)
  expect(m.capture).toHaveBeenCalledWith('stored',expect.any(Function),{owner:target.route})
  expect(buildNativeAttachmentPrompt('analise',[first,image])).toEqual({text:'@file:report.txt\n\nanalise',attachments:[{path:'staged/pic.png',mime:'image/png'}]})
})
it('fails closed on different target or unpicked occurrence',async()=>{
  const items=await pickNativeAttachments(target)
  await expect(prepareNativeAttachment({...target,runtime:'different'},items[0])).rejects.toThrow()
  await expect(prepareNativeAttachment(target,{...items[0]})).rejects.toThrow()
  expect(m.file).not.toHaveBeenCalled()
})
it('ambiguous upload failure never retries automatically',async()=>{
  const items=await pickNativeAttachments(target)
  m.file.mockRejectedValue(Error('lost reply'))
  await expect(prepareNativeAttachment(target,items[0])).rejects.toThrow('lost reply')
  await expect(prepareNativeAttachment(target,items[0])).rejects.toThrow('lost reply')
  expect(m.file).toHaveBeenCalledTimes(1)
})