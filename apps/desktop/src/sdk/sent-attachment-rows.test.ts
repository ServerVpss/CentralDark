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
import { expect,it } from 'vitest'

import { nativeAttachmentScopeMatches, sentAttachmentLabel } from './sent-attachment-rows'
const owner={connectionId:'casa',profile:'default',targetProfile:'default',mode:'local' as const,stored:'stored',runtime:'runtime'}
const view={connectionId:'casa',mode:'local',profile:'default',focusedConnection:'casa',focusedProfile:'default',stored:'stored',runtime:'runtime'}
it('permits native media only with matching owner, session and runtime',()=>{
  expect(nativeAttachmentScopeMatches(owner,view)).toBe(true)
  for(const change of [{connectionId:'vps'},{mode:'remote'},{profile:'other'}]){
    expect(nativeAttachmentScopeMatches(owner,{...view,...change})).toBe(false)
  }
  expect(nativeAttachmentScopeMatches(null,view)).toBe(false)
  expect(nativeAttachmentScopeMatches({...owner,runtime:''},view)).toBe(false)
  expect(nativeAttachmentScopeMatches({...owner,stored:''},view)).toBe(false)
})
it('fallback labels are basenames; blocked URLs never auto-open',()=>{
  expect(sentAttachmentLabel('@file:C:/Users/local/report.txt')).toMatchObject({label:'report.txt',kind:'file',native:true})
  expect(sentAttachmentLabel('@image:C:/capture.png')).toMatchObject({label:'capture.png',kind:'image',native:true})
  expect(sentAttachmentLabel('@image:https://example.com/')).toMatchObject({label:'Anexo',native:false})
  expect(sentAttachmentLabel('@file:password=supersecret')).toMatchObject({label:'Anexo protegido',native:false})
})