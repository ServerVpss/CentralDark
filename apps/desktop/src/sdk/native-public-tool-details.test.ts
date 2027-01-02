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
import { describe,expect,it } from 'vitest'

import { projectPublicToolDetails, safeNativeToolDetail } from './native-public-tool-details'
import { projectNativeToolActivities } from './transcript-activity'

describe('native public details',()=>{
  it('retains actual computer action and coordinates, never typed text, clipboard, password or image',()=>{
    const result=projectPublicToolDetails('computer_use',
      {action:'click',x:120,y:40,button:'left',text:'UNKNOWN SECRET',password:'SECRET',clipboard:'PRIVATE'},
      {ok:true,duration_s:1.2,content:[{type:'text',text:JSON.stringify({width:1024,height:768,token:'SECRET',stdout:'PRIVATE'})},{type:'image',data:'IMAGE_BYTES'}]})
    expect(result).toEqual({input:{action:'click',x:120,y:40,button:'left'},output:{ok:true,duration_s:1.2,width:1024,height:768,text_blocks:1,image_blocks:1}})
    expect(JSON.stringify(result)).not.toMatch(/UNKNOWN SECRET|PRIVATE|IMAGE_BYTES/)
  })
  it('retains only exact known native CUA method, not arbitrary command strings',()=>{
    expect(projectPublicToolDetails('computer_use',{command:'cua-driver call click --text PRIVATE'},undefined)).toEqual({input:{method:'click'}})
    expect(projectPublicToolDetails('terminal',{command:'echo PRIVATE'},'RAW_SECRET')).toBeUndefined()
    expect(projectPublicToolDetails('computer_use',{command:'cua-driver call CUSTOM_SECRET'},undefined)).toBeUndefined()
  })
  it('scope-safe filter rejects free-form strings, nested payloads and prototype-like keys',()=>{
    expect(safeNativeToolDetail(JSON.parse('{"__proto__":{"bad":true},"constructor":"PRIVATE","toString":"PRIVATE","action":"PRIVATE","url":"PRIVATE","command":"PRIVATE","text":"PRIVATE","x":9,"ok":true}'))).toEqual({x:9,ok:true})
  })
  it('matches bridge inner args and indexed output, absent or conflicting args stay withheld',()=>{
    const label=(name:string)=>({name,app:'Hermes',text:'Tool',kind:'tool'})
    const part={type:'tool-call' as const,toolName:'tool_call',toolCallId:'batch',args:{calls:[{name:'computer_use',arguments:{action:'click',x:10,y:20}},{name:'different',arguments:{action:'type',text:'PRIVATE'}}],hermes_tool_labels:[label('computer_use'),label('computer_use')]},result:{results:[{ok:true,x:10},{ok:false,error:'PRIVATE'}]}}
    const items=projectNativeToolActivities(part)
    expect(items[0].publicDetails).toEqual({input:{action:'click',x:10,y:20},output:{ok:true,x:10}})
    expect(items[1].publicDetails).toEqual({output:{ok:false}})
    expect(JSON.stringify(items)).not.toContain('PRIVATE')
    const single=projectNativeToolActivities({...part,args:{calls:[part.args.calls[0]],hermes_tool_labels:[label('computer_use')]},result:{results:[{ok:true,width:800}]}})
    expect(single[0].publicDetails).toEqual({input:{action:'click',x:10,y:20},output:{ok:true,width:800}})
  })
  it('never treats unstructured text content as actual details',()=>{
    expect(safeNativeToolDetail('{'+(' '.repeat(65536))+'}')).toBeUndefined()
    expect(projectPublicToolDetails('computer_use',{}, {content:[{type:'text',text:'PRIVATE'}]})).toEqual({output:{text_blocks:1}})
    expect(projectPublicToolDetails('computer_use',{}, 'PRIVATE')).toBeUndefined()
  })
})
