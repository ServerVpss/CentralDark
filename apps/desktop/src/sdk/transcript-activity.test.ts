/* #OBSERVACOES#
 * @owner: hermes-transcript-tools
 * @doc_ref: apps/desktop/src/plugins/centraldark-visual/README.md
 * @last_updated: 2027-01-02T10:01:46.213Z
 * @escopo: Atividade e detalhes públicos das ferramentas
 * @implementado: Contraprova de erro, interrupção, ausência e execução ativa.
 * @pendente: Saída bruta ausente no recibo computer_use; motor não alterado.
 * @estado: revisão do recorte comprovado; candidato local, sem publicação.
 * @next_cursor: concluir regressão e conferir checkpoint HERMES-CORE.
 */
import { expect, test } from 'vitest'

import { projectNativeToolActivities, projectNativeToolActivity, projectTranscriptActivity } from './transcript-activity'

test('native hydration pairs tool results with assistant call, strips reasoning text and keeps real result', () => {
  const rows = projectTranscriptActivity([
    { role:'user', row_id:1, content:'disk' },
    { role:'assistant', row_id:2, content:'', reasoning:'PRIVATE REASONING', tool_calls:[{id:'call-1',type:'function',function:{name:'terminal',arguments:'{"command":"df -h /c"}'}}] },
    { role:'tool', row_id:3, tool_call_id:'call-1', name:'terminal', content:JSON.stringify({exit_code:0,output:'Filesystem  Available\n/c  42G',duration_s:2.3}) },
    { role:'assistant', row_id:4, content:'42G available' }
  ])
  const tool = rows.flatMap(row=>row.parts).find(part=>part.type==='tool')
  expect(tool).toMatchObject({ command:'df -h /c', exitCode:0, status:'success' })
  expect(JSON.stringify(rows)).toContain('42G')
  expect(JSON.stringify(rows)).not.toContain('PRIVATE REASONING')
  expect(rows.flatMap(row=>row.parts).filter(part=>part.type==='tool')).toHaveLength(1)
})

test('unclassified output is not exposed and a stored missing result remains unavailable', () => {
  const call = {type:'tool-call' as const,toolName:'terminal',toolCallId:'secret',args:{command:'cat .env'}}
  expect(projectNativeToolActivity({...call,result:{output:'UNLABELLED_SECRET',exit_code:0}})).toMatchObject({detailsInNativeChat:true})
  expect(JSON.stringify(projectNativeToolActivity({...call,result:{output:'UNLABELLED_SECRET',exit_code:0}}))).not.toContain('UNLABELLED_SECRET')
  expect(projectNativeToolActivity(call).status).toBe('unavailable')
  expect(projectNativeToolActivity(call,true).status).toBe('running')
})
test('missing native result preserves explicit failure and interruption evidence',()=>{
  const call={type:'tool-call' as const,toolName:'terminal',toolCallId:'status',args:{command:'hostname'}}
  expect(projectNativeToolActivity({...call,isError:true,completedAt:42}).status).toBe('error')
  expect(projectNativeToolActivity({...call,isError:true}).status).toBe('error')
  expect(projectNativeToolActivity({...call,interrupted:true,completedAt:42}).status).toBe('notice')
  expect(projectNativeToolActivity({...call,interrupted:true}).status).toBe('notice')
  expect(projectNativeToolActivity(call).status).toBe('unavailable')
  expect(projectNativeToolActivity(call,true).status).toBe('running')
})
test('sent attachments use native hydration and survive attachment-only turns',()=>{
  const result=projectTranscriptActivity([
    {role:'user',row_id:11,content:'@file:report.txt\n\nAnalise'},
    {role:'user',row_id:12,content:'@image:C:/capture.png\n[screenshot]'}
  ])
  expect(result[0].attachmentRefs).toEqual(['@file:report.txt'])
  expect(result[0].parts).toMatchObject([{type:'text',text:'Analise'}])
  expect(result[1].attachmentRefs).toEqual(['@image:C:/capture.png'])
  expect(result[1].parts).toHaveLength(0)
})
const label=(name:string)=>({kind:'tool',app:'Hermes',name,action:'run',text:'Action title',preview:'UNLABELLED_SECRET',emoji:''})

test('native stored bridge labels restore exact names and preserve source identity without previews',()=>{
  const rows=projectTranscriptActivity([
    {role:'user',row_id:100,content:'run'},
    {role:'assistant',row_id:101,content:'',tool_calls:[{id:'bridge',type:'function',function:{name:'tool_call',arguments:JSON.stringify({calls:[{name:'read_file',arguments:{path:'UNLABELLED_SECRET'}}]})}}],tool_call_labels:{bridge:[label('read_file')]}},
    {role:'tool',row_id:102,tool_call_id:'bridge',tool_name:'read_file',content:JSON.stringify({ok:true,output:'UNLABELLED_SECRET',duration_s:1.2})},
    {role:'assistant',row_id:103,content:'Done'}
  ])
  const tools=rows.flatMap(row=>row.parts).filter(part=>part.type==='tool')
  expect(tools).toHaveLength(1)
  expect(tools[0]).toMatchObject({id:'bridge',sourceCallId:'bridge',name:'read_file',title:'read_file',status:'success',icon:expect.any(String),duration:expect.any(String)})
  expect(JSON.stringify(rows)).not.toContain('UNLABELLED_SECRET')
  expect(rows[0].rowId).toBe(100)
})

test('batch correlates results by original index; absent, failed and malformed labels are not fabricated',()=>{
  const p={type:'tool-call' as const,toolName:'tool_call',toolCallId:'multi',args:{hermes_tool_labels:[label('read_file'),{bad:'shape'},label('terminal'),label('web_search')]},
    result:{results:[{ok:true,duration_s:1},{error:'UNLABELLED_SECRET'},{ok:false,error:'UNLABELLED_SECRET'}]}}
  const tools=projectNativeToolActivities(p)
  expect(tools.map(t=>t.id)).toEqual(['multi:0','multi:1','multi:2','multi:3'])
  expect(tools.map(t=>t.name)).toEqual(['read_file','tool_call','terminal','web_search'])
  expect(tools.map(t=>t.status)).toEqual(['success','error','error','unavailable'])
  expect(tools.every(t=>t.sourceCallId==='multi')).toBe(true)
  expect(JSON.stringify(tools)).not.toContain('UNLABELLED_SECRET')
})

test('missing labels use only native structured single-call or matching stored result name, not free text',()=>{
  const bridge={type:'tool-call' as const,toolName:'tool_call',toolCallId:'legacy'}
  expect(projectNativeToolActivity({...bridge,args:{calls:[{name:'search_files',arguments:{query:'secret'}}]},result:{ok:true}})).toMatchObject({name:'search_files',title:'search_files'})
  expect(projectNativeToolActivity({...bridge,storedResultToolName:'list_files',result:{ok:true}})).toMatchObject({name:'list_files'})
  expect(projectNativeToolActivity({...bridge,args:{preview:'read_file'},result:'executed read_file'})).toMatchObject({name:'tool_call',title:'Ferramenta nao identificada'})
  expect(projectNativeToolActivity({...bridge,args:{hermes_tool_labels:[label('terminal')] }},true)).toMatchObject({name:'terminal',status:'running'})
})