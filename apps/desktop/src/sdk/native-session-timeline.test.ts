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
import {describe,expect,it} from 'vitest'

import type {ClientSessionState} from '@/app/types'

import {isExactTimelineOwner,projectNativeSessionTimeline} from './native-session-timeline'

const target={route:{connectionId:'casa',profile:'default',targetProfile:'default',mode:'local' as const},stored:'stored',runtime:'running'}
const base={storedSessionId:'stored',owner:{connectionId:'casa',profile:'default'},busy:true,awaitingResponse:false,streamId:'a',messages:[
  {id:'u',role:'user',rowId:5,submissionId:'voice1',voiceAside:true,parts:[{type:'text',text:'public voice prompt'}]},
  {id:'a',role:'assistant',pending:true,parts:[{type:'reasoning',text:'PRIVATE REASONING'},{type:'text',text:'public delta'},{type:'tool-call',toolCallId:'t',toolName:'terminal',args:{command:'echo secret'}}]},
  {id:'h',role:'assistant',hidden:true,parts:[{type:'text',text:'HIDDEN'}]},
  {id:'t',role:'tool',parts:[{type:'text',text:'INTERNAL'}]}
]} as ClientSessionState

describe('native session timeline read-only exact projection',()=>{
  it('uses only exact owner and stored session; never accepts collisions or unknown owner',()=>{
    expect(isExactTimelineOwner(target,base)).toBe(true)
    expect(isExactTimelineOwner(target,{...base,storedSessionId:'wrong'})).toBe(false)
    expect(isExactTimelineOwner(target,{...base,owner:{connectionId:'vps',profile:'default'}})).toBe(false)
    expect(isExactTimelineOwner(target,{...base,owner:{connectionId:'casa',profile:'other'}})).toBe(false)
    expect(isExactTimelineOwner(target,{...base,owner:undefined})).toBe(false)
    expect(isExactTimelineOwner({...target,route:{...target.route,targetProfile:'alias'}},base)).toBe(false)
  })
  it('retains live public user and assistant IDs, voice metadata and pending state, not private reasoning or raw tool args',()=>{
    const projected=projectNativeSessionTimeline(target,base)
    expect(projected?.messages.map(m=>m.id)).toEqual(['u','a'])
    expect(projected?.messages[0]).toMatchObject({rowId:5,submissionId:'voice1',voiceAside:true})
    expect(projected?.messages[1]).toMatchObject({pending:true,parts:[{type:'reasoning',id:'a:0'},{type:'text',text:'public delta'},{type:'tool',id:'t',status:'running'}]})
    expect(projected?.streaming).toBe(true)
    expect(projected?.hydratedLatestPage).toBe(false)
    expect(JSON.stringify(projected)).not.toMatch(/PRIVATE REASONING|echo secret|HIDDEN|INTERNAL/)
  })
  it('marks exact hydrated page, but not another owner or binding',()=>{
    const provenance={source:'persisted-display' as const,coverage:'latest-page' as const,connectionId:'casa',profile:'default',storedSessionId:'stored',lineageRootId:null}
    expect(projectNativeSessionTimeline(target,{...base,transcriptProvenance:provenance})?.hydratedLatestPage).toBe(true)
    expect(projectNativeSessionTimeline(target,{...base,transcriptProvenance:{...provenance,storedSessionId:'wrong'}})?.hydratedLatestPage).toBe(false)
  })
  it('does not mark inactive, interrupted or absent state as live',()=>{
    expect(projectNativeSessionTimeline(target,undefined)).toBeNull()
    const result=projectNativeSessionTimeline(target,{...base,busy:false,awaitingResponse:false})
    expect(result?.streaming).toBe(false)
    expect(result?.messages[1].parts[2]).toMatchObject({status:'unavailable'})
  })
})
