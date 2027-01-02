// @vitest-environment jsdom
/* #OBSERVACOES#
 * @owner: hermes-transcript-tools
 * @doc_ref: apps/desktop/src/plugins/centraldark-visual/README.md
 * @last_updated: 2027-01-02T10:01:46.213Z
 * @escopo: Atividade e detalhes públicos das ferramentas
 * @implementado: Contraprova de chave credencial, codificada e excessivamente grande.
 * @pendente: Saída bruta ausente no recibo computer_use; motor não alterado.
 * @estado: revisão do recorte comprovado; candidato local, sem publicação.
 * @next_cursor: concluir regressão e conferir checkpoint HERMES-CORE.
 */
import { describe,expect,it } from 'vitest'

import type {ClientSessionState} from '@/app/types'

import {findNativeFullToolPayload, findNativeReceiptResultRow, findNativeReceiptToolPayload, redactNativeFullPayload, verifyNativeResultRow} from './native-tool-full-details'
import {projectTranscriptActivity} from './transcript-activity'
const target={route:{connectionId:'casa',profile:'default',targetProfile:'default',mode:'local' as const},stored:'stored',runtime:'runtime'}
const owner={connectionId:'casa',profile:'default'}
const tool={type:'tool-call',toolName:'execute_code',toolCallId:'call',args:{code:'const answer = 42;'},result:{output:'42',password:'SECRET'}}
const state={storedSessionId:'stored',owner,messages:[{role:'assistant',id:'message',parts:[tool]}]} as unknown as ClientSessionState
const query={messageId:'message',sourceCallId:'call',toolId:'call'}

describe('native full details exact binding and on-demand redaction',()=>{
  it('preserves entire ordinary code and output, masks credentials and private reasoning',()=>{
    const data=redactNativeFullPayload('execute_code',{code:'const answer = 42;\nconsole.log(answer);',api_key:'SECRET'},{output:'42',reasoning:'PRIVATE',content:[{type:'image',data:'IMAGE'},{type:'text',text:'plain result'}]})
    expect(data.args).toMatchObject({code:'const answer = 42;\nconsole.log(answer);'})
    expect(data.result).toMatchObject({output:'42'})
    expect(JSON.stringify(data)).not.toMatch(/SECRET|PRIVATE|IMAGE/)
  })
  it('redacts dynamic credential keys and applies the display budget to property names',()=>{
    const token='ghp_synthetic0123456789'
    const encoded='A'.repeat(144)
    const data=redactNativeFullPayload('execute_code',{[token]:42,[encoded]:1,ordinary:'preserved'},{[token]:true})
    expect(data.args).toEqual({ordinary:'preserved'})
    expect(JSON.stringify(data)).not.toContain(token)
    expect(JSON.stringify(data)).not.toContain(encoded)
    expect(data.redactions).toBe(3)
    const oversized=redactNativeFullPayload('execute_code',{}, {['long key '.repeat(40000)]:true})
    expect(oversized.limited).toBe(true)
    expect(JSON.stringify(oversized)).not.toContain('long key')
  })
  it('masks visual typing input and unlabelled echo, preserving real status and coordinates',()=>{
    const data=redactNativeFullPayload('computer_use',{action:'type',text:'unknown-secret',x:1,y:2},{ok:true,text:'unknown-secret',output:'unknown-secret',x:1})
    expect(JSON.stringify(data)).not.toContain('unknown-secret')
    expect(data.result).toMatchObject({ok:true,x:1})
  })
  it('accepts only exact owner/store/message/call, never hidden or ambiguous rows',()=>{
    expect(findNativeFullToolPayload(target,state,query,owner,owner)?.args).toMatchObject({code:'const answer = 42;'})
    expect(findNativeFullToolPayload(target,{...state,storedSessionId:'wrong'},query,owner,owner)).toBeNull()
    expect(findNativeFullToolPayload(target,state,query,{connectionId:'vps',profile:'default'},owner)).toBeNull()
    expect(findNativeFullToolPayload(target,state,query,owner,{connectionId:'vps',profile:'default'})).toBeNull()
    expect(findNativeFullToolPayload(target,state,{...query,messageId:'other'},owner,owner)).toBeNull()
    expect(findNativeFullToolPayload(target,{...state,messages:[{...state.messages[0],hidden:true}]},query,owner,owner)).toBeNull()
    expect(findNativeFullToolPayload(target,{...state,messages:[...state.messages,{...state.messages[0],id:'other'}]},{sourceCallId:'call',toolId:'call'},owner,owner)).toBeNull()
  })
  it('selects exact native bridge child and not sibling, rejects wrong child index',()=>{
    const label=(name:string)=>({name,app:'Hermes',text:'Action',kind:'tool'})
    const batch={type:'tool-call',toolName:'tool_call',toolCallId:'batch',args:{calls:[{name:'execute_code',arguments:{code:'first'}},{name:'execute_code',arguments:{code:'second'}}],hermes_tool_labels:[label('execute_code'),label('execute_code')]},result:{results:[{output:'first result'},{output:'second result'}]}}
    const s={...state,messages:[{id:'message',role:'assistant',parts:[batch]}]} as unknown as ClientSessionState
    const got=findNativeFullToolPayload(target,s,{messageId:'message',sourceCallId:'batch',toolId:'batch:1'},owner,owner)
    expect(got?.args).toEqual({code:'second'})
    expect(got?.result).toEqual({output:'second result'})
    expect(findNativeFullToolPayload(target,s,{messageId:'message',sourceCallId:'batch',toolId:'batch:2'},owner,owner)).toBeNull()
    expect(findNativeFullToolPayload(target,s,{messageId:'message',sourceCallId:'batch',toolId:'batch'},owner,owner)).toBeNull()
  })
  it('declares native truncation and hard visual cap, never claims missing state',()=>{
    expect(findNativeFullToolPayload(target,undefined,query,owner,owner)).toBeNull()
    const s={...state,messages:[{id:'message',role:'assistant',parts:[{...tool,resultTruncated:true}]}]} as unknown as ClientSessionState
    expect(findNativeFullToolPayload(target,s,query,owner,owner)?.truncated).toBe(true)
    expect(redactNativeFullPayload('execute_code',{code:'x\n'.repeat(150000)},undefined).limited).toBe(true)
  })
})

describe('authenticated native transcript receipt fallback',()=>{
  const receipt={...target,sessionId:'stored',rows:[
    {role:'user',row_id:31,content:'List windows'},
    {role:'assistant',row_id:32,content:'',tool_calls:[{id:'window-call',type:'function',function:{name:'list_windows',arguments:JSON.stringify({monitor_index:1})}}]},
    {role:'tool',row_id:33,tool_call_id:'window-call',tool_name:'list_windows',content:JSON.stringify({windows:[{id:3,title:'Notepad'}],ok:true})},
    {role:'assistant',row_id:34,content:'Window found'}
  ]}
  const projected=projectTranscriptActivity(receipt.rows).find(message=>message.parts.some(part=>part.type==='tool'))!
  const query={messageId:projected.id,sourceCallId:'window-call',toolId:'window-call'}
  it('recovers the exact same durable row without requiring native state or another request',()=>{
    const result=findNativeReceiptToolPayload(target,undefined,receipt,query)
    expect(result?.args).toEqual({monitor_index:1})
    expect(result?.result).toEqual({windows:[{id:3,title:'Notepad'}],ok:true})
  })
  it('rejects mismatched receipt id, route, alias, runtime, message and owner conflict',()=>{
    expect(findNativeReceiptToolPayload(target,undefined,{...receipt,sessionId:'wrong'},query)).toBeNull()
    expect(findNativeReceiptToolPayload(target,undefined,{...receipt,route:{...receipt.route,connectionId:'other'}},query)).toBeNull()
    expect(findNativeReceiptToolPayload(target,undefined,{...receipt,route:{...receipt.route,targetProfile:'alias'}},query)).toBeNull()
    expect(findNativeReceiptToolPayload(target,undefined,{...receipt,runtime:'wrong'},query)).toBeNull()
    expect(findNativeReceiptToolPayload(target,undefined,receipt,{...query,messageId:'wrong'})).toBeNull()
    expect(findNativeReceiptToolPayload(target,undefined,receipt,query,{connectionId:'vps',profile:'default'})).toBeNull()
    expect(findNativeReceiptToolPayload(target,{...state,storedSessionId:'wrong'},receipt,query)).toBeNull()
    expect(findNativeReceiptToolPayload(target,{...state,messages:[{id:projected.id,role:'assistant',parts:[],hidden:true}]},receipt,query)).toBeNull()
  })
})
describe('native exact full-result row retrieval',()=>{
 const receipt={...target,sessionId:'stored',rows:[
   {role:'user',row_id:51,content:'windows'},
   {role:'assistant',row_id:52,content:'',tool_calls:[{id:'win',type:'function',function:{name:'list_windows',arguments:JSON.stringify({monitor_index:1})}}]},
   {role:'tool',row_id:53,tool_call_id:'win',tool_name:'list_windows',content:''},
   {role:'assistant',row_id:54,content:'13 windows'}
 ]}
 const rowMessage=projectTranscriptActivity(receipt.rows).find(message=>message.parts.some(part=>part.type==='tool'))!
 const q={messageId:rowMessage.id,sourceCallId:'win',toolId:'win'}
 it('pins exact result row 53 even without content_truncated, never assistant row 52',()=>{
   const row=findNativeReceiptResultRow(target,undefined,receipt,q)
   expect(row).toMatchObject({rowId:53,sourceCallId:'win',name:'list_windows',args:{monitor_index:1}})
   expect(receipt.rows[2]).not.toHaveProperty('content_truncated')
 })
 it('validates full native row response and never substitutes the assistant answer',()=>{
   const row=findNativeReceiptResultRow(target,undefined,receipt,q)!
   const response={session_id:'stored',profile:'default',message:{role:'tool' as const,row_id:53,tool_call_id:'win',content:JSON.stringify({windows:[{id:1,title:'Notepad'}],token:'SECRET'})}}
   const got=verifyNativeResultRow(target,row,response)
   expect(got?.result).toMatchObject({windows:[{id:1,title:'Notepad'}]})
   expect(JSON.stringify(got)).not.toContain('SECRET')
   expect(verifyNativeResultRow(target,row,{...response,session_id:'wrong'})).toBeNull()
   expect(verifyNativeResultRow(target,row,{...response,profile:'wrong'})).toBeNull()
   expect(verifyNativeResultRow(target,row,{...response,message:{...response.message,row_id:54}})).toBeNull()
   expect(verifyNativeResultRow(target,row,{...response,message:{...response.message,role:'assistant'}})).toBeNull()
   expect(verifyNativeResultRow(target,row,{...response,message:{...response.message,tool_call_id:'other'}})).toBeNull()
   expect(verifyNativeResultRow(target,row,{...response,message:{...response.message,display_kind:'hidden'}})).toBeNull()
   expect(verifyNativeResultRow(target,row,{...response,message:{...response.message,content:''}})?.result).toBe('')
 })
 it('same source id reused in another turn requires exact message identity',()=>{
   const repeated={...receipt,rows:[...receipt.rows,{role:'user',row_id:55,content:'again'},{role:'assistant',row_id:56,content:'',tool_calls:[{id:'win',type:'function',function:{name:'list_windows',arguments:'{}'}}]},{role:'tool',row_id:57,tool_call_id:'win',tool_name:'list_windows',content:''}]}
   expect(findNativeReceiptResultRow(target,undefined,repeated,{sourceCallId:'win',toolId:'win'})).toBeNull()
   expect(findNativeReceiptResultRow(target,undefined,repeated,q)?.rowId).toBe(53)
 })
})