/* #OBSERVACOES#
 * @owner: centraldark-jarvis
 * @doc_ref: apps/desktop/src/plugins/centraldark-visual/README.md
 * @last_updated: 2027-01-02T10:13:03.746Z
 * @escopo: Chat, histórico, anexos e controles nativos
 * @implementado: Contraprova de anexo somente e ausência de diretiva bruta.
 * @pendente: Mudança real de modelo e decisão de aprovação ainda não homologadas.
 * @estado: revisão do recorte comprovado; candidato local, sem publicação.
 * @next_cursor: concluir regressão e conferir checkpoint HERMES-CORE.
 */
import { useStore } from '@nanostores/react'
import { act, cleanup, renderHook, waitFor } from '@testing-library/react'
import { atom } from 'nanostores'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
const mocks = vi.hoisted(() => ({ pick:vi.fn(), prepare:vi.fn(), build:vi.fn(), request: vi.fn(), routes: vi.fn(), retain: vi.fn(), release: vi.fn(), onEvent: vi.fn(), dispose: vi.fn(), open: vi.fn(), newChat: vi.fn(), current: null as any, selected: null as any, focusedOwner: null as any, focusedId: null as any }))
vi.mock('@hermes/plugin-sdk', async () => ({ randomUuid: (await import('@hermes/shared')).randomUuid, host: { requestProfile: mocks.request, profileRoutes: mocks.routes, retainProfile: mocks.retain, onEvent: mocks.onEvent, openSession: mocks.open, newChat: mocks.newChat, state: { get connectionId() { return mocks.current }, get gatewayProfile() { return mocks.selected }, get focusedSessionOwner() { return mocks.focusedOwner }, get focusedStoredSessionId() { return mocks.focusedId } }, activeConnectionId: () => mocks.current.get() }, useValue: useStore, pickNativeAttachments:mocks.pick, prepareNativeAttachment:mocks.prepare, buildNativeAttachmentPrompt:(text:string,items:any[])=>({text:[...items.flatMap(i=>i.refText?[i.refText]:[]),text.trim()].filter(Boolean).join('\n\n'), ...(items.some(i=>i.path)?{attachments:items.filter(i=>i.path).map(i=>({path:i.path,mime:i.mime}))}:{})}),
  projectNativeToolActivities: (part: any, live: boolean) => {
    const labels=part.args?.hermes_tool_labels
    if(Array.isArray(labels)&&labels.length){return labels.map((label,index)=>({id:labels.length>1?part.toolCallId+':'+index:part.toolCallId,sourceCallId:part.toolCallId,name:label.name,title:label.name,status:part.result!==undefined?'success':live?'running':'unavailable'}))}
    return [{id:part.toolCallId,sourceCallId:part.toolCallId,name:part.toolName,title:part.toolName,command:part.args?.command,status:part.isError?'error':part.result!==undefined?'success':live?'running':'unavailable',duration:part.toolResultMetadata?.duration_s,output:part.result?.output}]
  },
  projectTranscriptActivity: await (async()=>{const actual=(await import('@/sdk/transcript-activity')).projectTranscriptActivity; return (rows:any[])=>rows.some(row=>row.role==='tool' && !row.content && !row.text) ? rows.map((r,i)=>({id:String(i),role:r.role,attachmentRefs:[],withheldAttachmentCount:0,parts:r.role==='tool'?[{id:r.tool_call_id,type:'tool',status:'success'}]:[]})) : actual(rows)})()
}))
import { selectJarvisRoute, selectJarvisSession, useJarvisChat, validReceipt, visibleRows } from './jarvis-chat-connection'
const route = {connectionId:'casa',profile:'default',targetProfile:'default',mode:'local' as const}
const other={...route,connectionId:'vps',mode:'remote' as const}
const target={route,stored:'stored',runtime:'runtime'}
const calls=()=>mocks.request.mock.calls.filter(c=>c[1]==='prompt.submit')
beforeEach(()=>{vi.resetAllMocks();mocks.current=atom<string|null>('casa');mocks.selected=atom('default');mocks.focusedOwner=atom(null);mocks.focusedId=atom(null);mocks.routes.mockResolvedValue([route,other]);mocks.retain.mockResolvedValue(mocks.release);mocks.onEvent.mockReturnValue(mocks.dispose);mocks.request.mockImplementation(async (_r,method)=>{switch(method){case 'session.list':return {sessions:[{title:'Bot Chat',id:'stored'}]};case 'session.resume':return {session_id:'runtime',info:{profile_name:'default'}};case 'session.transcript':return {session_id:'stored', rows:[{role:'assistant',text:'Resposta real do fixture'}]};case 'prompt.submit':return {admission_id:'a',status:'queued',ref:{session_id:'runtime'}};default:throw Error(method)}})})
afterEach(()=>cleanup())
it('requires unambiguous exact owner and existing exact session',()=>{expect(selectJarvisRoute([route,other],'casa','default')).toEqual(route);expect(()=>selectJarvisRoute([route,other],null,'default')).toThrow();expect(()=>selectJarvisSession([{id:'x',title:'Other'}])).toThrow();expect(()=>selectJarvisSession([{id:'x',title:'Bot Chat'},{id:'y',title:'Bot Chat'}])).toThrow()})
it('filters hidden transcript rows and rejects incorrect admission identity',()=>{expect(visibleRows([{role:'assistant',text:'visible'},{role:'assistant',text:'hidden',display_kind:'hidden'},{role:'tool',text:'tool'}])).toEqual([{role:'JARVIS',content:'visible'}]);expect(validReceipt({admission_id:'a',status:'queued',ref:{session_id:'runtime'}},target)).toBe(true);expect(validReceipt({admission_id:'a',status:'queued',ref:{session_id:'wrong'}},target)).toBe(false);expect(validReceipt({status:'queued'},target)).toBe(false);expect(validReceipt({admission_id:'a',status:'queued'},target)).toBe(false)})
it('binds existing Bot Chat, reads history and submits one UUID under exact route, then disposes',async()=>{const {result,unmount}=renderHook(()=>useJarvisChat());await waitFor(()=>expect(result.current.connected).toBe(true));expect(result.current.messages[0].content).toBe('Resposta real do fixture');expect(mocks.request.mock.calls.map(c=>c[1])).toEqual(['session.list','session.resume','session.transcript']);await act(async()=>{expect(await result.current.send('  pedido  ')).toBe(true)});expect(calls()).toHaveLength(1);expect(calls()[0][0]).toEqual(route);expect(calls()[0][2]).toMatchObject({session_id:'runtime',profile:'default',text:'pedido',submission_id:expect.any(String)});unmount();expect(mocks.release).toHaveBeenCalledTimes(1);expect(mocks.dispose).toHaveBeenCalledTimes(1)})
it('refuses unknown receipt without retrying',async()=>{const {result}=renderHook(()=>useJarvisChat());await waitFor(()=>expect(result.current.connected).toBe(true));mocks.request.mockImplementationOnce(async()=>{throw Error('network disconnected')});await act(async()=>{expect(await result.current.send('pedido')).toBe(false)});expect(result.current.connected).toBe(false);await act(async()=>{expect(await result.current.send('pedido')).toBe(false)});expect(calls()).toHaveLength(1)})
it('blocks submission on switched connection while retaining owner checks',async()=>{const {result}=renderHook(()=>useJarvisChat());await waitFor(()=>expect(result.current.connected).toBe(true));await act(async()=>{mocks.current.set('vps');expect(await result.current.send('pedido')).toBe(false)});expect(calls()).toHaveLength(0)})
it('does not submit while no connection or when exact Jarvis session absent',async()=>{mocks.current.set(null);const {result}=renderHook(()=>useJarvisChat());await waitFor(()=>expect(result.current.state).toMatch(/Selecione/));expect(result.current.connected).toBe(false);expect(await result.current.send('pedido')).toBe(false);expect(calls()).toHaveLength(0)})

it('rejects cross-owner events with colliding session id, accepts exact owner and refreshes on gap',async()=>{const {result}=renderHook(()=>useJarvisChat());await waitFor(()=>expect(result.current.connected).toBe(true));const emit=mocks.onEvent.mock.calls[0][1];act(()=>{void emit({type:'message.delta',connectionId:'vps',profile:'default',session_id:'runtime',seq:1,payload:{text:'wrong'}})});expect(result.current.stream).toBe('');act(()=>{void emit({type:'message.delta',connectionId:'casa',profile:'another',session_id:'runtime',seq:2,payload:{text:'wrong'}})});expect(result.current.stream).toBe('');act(()=>{void emit({type:'message.delta',connectionId:'casa',profile:'default',session_id:'runtime',seq:3,replay_epoch:'a',payload:{text:'correto'}})});expect(result.current.stream).toBe('correto');await act(async()=>emit({type:'session.replay_gap',connectionId:'casa',profile:'default',session_id:'runtime',seq:4,replay_epoch:'b'}));expect(result.current.stream).toBe('');await waitFor(()=>expect(result.current.connected).toBe(true));expect(mocks.request.mock.calls.filter(c=>c[1]==='session.resume').length).toBe(2);expect(mocks.request.mock.calls.filter(c=>c[1]==='session.transcript').length).toBeGreaterThan(1)})
it('single-flight guard refuses a second simultaneous submission',async()=>{const {result}=renderHook(()=>useJarvisChat());await waitFor(()=>expect(result.current.connected).toBe(true));await act(async()=>{const a=result.current.send('first');const b=result.current.send('second');expect(await b).toBe(false);expect(await a).toBe(true)});expect(calls()).toHaveLength(1)})
it('fails closed when the transcript lacks its mandatory session identity',async()=>{mocks.request.mockImplementation(async (_r,method)=>{if(method==='session.list'){return {sessions:[{title:'Bot Chat',id:'stored'}]};}if(method==='session.resume'){return {session_id:'runtime',info:{profile_name:'default'}};}if(method==='session.transcript'){return {rows:[]};}throw Error(method)});const {result}=renderHook(()=>useJarvisChat());await waitFor(()=>expect(result.current.state).toMatch(/interrompida/));expect(result.current.connected).toBe(false);expect(await result.current.send('pedido')).toBe(false);expect(calls()).toHaveLength(0)})
it('blocks a send during scoped reconnect, then rebinds the same Bot Chat before enabling',async()=>{const {result}=renderHook(()=>useJarvisChat());await waitFor(()=>expect(result.current.connected).toBe(true));const emit=mocks.onEvent.mock.calls[0][1];await act(async()=>emit({type:'gateway.reconnecting',connectionId:'casa',profile:'default'}));expect(result.current.connected).toBe(false);expect(await result.current.send('blocked')).toBe(false);await act(async()=>emit({type:'gateway.ready',connectionId:'casa',profile:'default'}));await waitFor(()=>expect(result.current.connected).toBe(true));expect(mocks.request.mock.calls.filter(c=>c[1]==='session.resume').map(c=>c[2].session_id)).toEqual(['stored','stored']);expect(calls()).toHaveLength(0)})
it('refuses admission when reconnect interrupts an asynchronous route discovery',async()=>{
  const {result}=renderHook(()=>useJarvisChat()); await waitFor(()=>expect(result.current.connected).toBe(true));
  const emit=mocks.onEvent.mock.calls[0][1]; let resolveLookup: (()=>void) | undefined;
  mocks.routes.mockImplementationOnce(()=>new Promise(resolve=>{resolveLookup=()=>resolve([route])}));
  await act(async()=>{const submission=result.current.send('never sent'); emit({type:'gateway.reconnecting',connectionId:'casa',profile:'default'}); resolveLookup?.(); expect(await submission).toBe(false)});
  expect(calls()).toHaveLength(0); expect(result.current.connected).toBe(false)
})
it('uses the selected different native profile even with a default route in the same connection',async()=>{
  const engineer={...route,profile:'engineer',targetProfile:'engineer'}; mocks.selected.set('engineer'); mocks.routes.mockResolvedValue([route,engineer,other]);
  mocks.request.mockImplementation(async (_r,method)=>{if(method==='session.list'){return {sessions:[{title:'Bot Chat',id:'stored'}]}};if(method==='session.resume'){return {session_id:'runtime',info:{profile_name:'engineer'}}};if(method==='session.transcript'){return {session_id:'stored',rows:[]}};if(method==='prompt.submit'){return {admission_id:'a',status:'queued',ref:{session_id:'runtime'}}};throw Error(method)});
  const {result}=renderHook(()=>useJarvisChat());await waitFor(()=>expect(result.current.connected).toBe(true));await act(async()=>{expect(await result.current.send('pedido')).toBe(true)});expect(calls()[0][0]).toEqual(engineer);expect(calls()[0][2].profile).toBe('engineer')
})
it('does not create any session automatically; explicit native new chat only for the confirmed selected route',async()=>{
  mocks.request.mockResolvedValue({sessions:[]});const {result}=renderHook(()=>useJarvisChat());await waitFor(()=>expect(result.current.canOpenNew).toBe(true));expect(mocks.newChat).not.toHaveBeenCalled();expect(await result.current.send('not sent')).toBe(false);await act(async()=>result.current.openNewNative());expect(mocks.newChat).toHaveBeenCalledExactlyOnceWith(route);expect(calls()).toHaveLength(0)
})
it('never falls back to another selected profile or other connection',async()=>{
  mocks.selected.set('missing'); mocks.routes.mockResolvedValue([route,other]);const {result}=renderHook(()=>useJarvisChat());await waitFor(()=>expect(result.current.state).toMatch(/perfil selecionado/));expect(result.current.connected).toBe(false);expect(result.current.canOpenNew).toBe(false);expect(mocks.request).not.toHaveBeenCalled();expect(mocks.newChat).not.toHaveBeenCalled();expect(calls()).toHaveLength(0)
})
it('honors the explicitly focused session only when the native owner is exact',async()=>{
  mocks.focusedOwner.set({connectionId:'casa',profile:'default'});mocks.focusedId.set('chosen');mocks.request.mockImplementation(async (_r,method)=>{if(method==='session.list'){return {sessions:[{title:'Conv atual',id:'chosen'},{title:'Bot Chat',id:'stored'}]}};if(method==='session.resume'){return {session_id:'runtime',stored_session_id:'chosen',info:{profile_name:'default'}}};if(method==='session.transcript'){return {session_id:'chosen',rows:[]}};throw Error(method)}); const {result}=renderHook(()=>useJarvisChat());await waitFor(()=>expect(result.current.connected).toBe(true));expect(mocks.request.mock.calls.find(c=>c[1]==='session.resume')?.[2].session_id).toBe('chosen')
})
it('does not submit to an earlier session when focused id changes during route discovery',async()=>{
  const {result}=renderHook(()=>useJarvisChat());await waitFor(()=>expect(result.current.connected).toBe(true));let releaseLookup:(()=>void)|undefined;
  mocks.routes.mockImplementationOnce(()=>new Promise(resolve=>{releaseLookup=()=>resolve([route])}));
  await act(async()=>{const admission=result.current.send('never sent');mocks.focusedOwner.set({connectionId:'casa',profile:'default'});mocks.focusedId.set('new-focus');releaseLookup?.();expect(await admission).toBe(false)});expect(calls()).toHaveLength(0)
})
it('does not offer a fallback new chat when an exact focused session is missing from the bounded listing',async()=>{
  mocks.focusedOwner.set({connectionId:'casa',profile:'default'});mocks.focusedId.set('not-in-list');mocks.request.mockResolvedValue({sessions:[]});const {result}=renderHook(()=>useJarvisChat());await waitFor(()=>expect(result.current.state).toMatch(/Nenhuma conversa/));expect(result.current.canOpenNew).toBe(false);await expect(result.current.openNewNative()).rejects.toThrow();expect(mocks.newChat).not.toHaveBeenCalled();expect(calls()).toHaveLength(0)
})
function frame(type:string, seq:number, payload:Record<string,unknown>={}, overrides:Record<string,unknown>={}) {
  return {type,seq,payload,connectionId:'casa',profile:'default',session_id:'runtime',replay_epoch:'epoch-a',...overrides}
}
it('waits only from scoped fresh events, shows known model, hides reasoning body and clears at completion',async()=>{
  const {result}=renderHook(()=>useJarvisChat()); await waitFor(()=>expect(result.current.connected).toBe(true))
  expect(result.current.waiting).toBe(false)
  const emit=mocks.onEvent.mock.calls[0][1]
  await act(async()=>emit(frame('session.info',1,{model:'GPT-6.1-terra-900k'})))
  await act(async()=>emit(frame('message.start',2,{}, {connectionId:'vps'})))
  expect(result.current.waiting).toBe(false)
  await act(async()=>emit(frame('message.start',2)))
  expect(result.current.waiting).toBe(true)
  expect(result.current.waitModel).toBe('GPT-6.1-terra-900k')
  expect(result.current.waitSince).toEqual(expect.any(Number))
  await act(async()=>emit(frame('reasoning.delta',3,{text:'PRIVATE_THOUGHT'})))
  expect(result.current.thinking).toBe(true)
  expect(result.current.waiting).toBe(false)
  expect(JSON.stringify(result.current)).not.toContain('PRIVATE_THOUGHT')
  await act(async()=>emit(frame('message.complete',4)))
  expect(result.current.thinking).toBe(false)
  expect(result.current.waiting).toBe(false)
})

it('deduplicates live tool lifecycle, ignores replay and retires live card only when persisted', async()=>{
  const {result}=renderHook(()=>useJarvisChat()); await waitFor(()=>expect(result.current.connected).toBe(true))
  const emit=mocks.onEvent.mock.calls[0][1], tool={tool_id:'a',name:'terminal',args:{command:'df -h /c'}}
  await act(async()=>emit(frame('tool.start',1,tool,{replayed:true})))
  expect(result.current.liveTools).toHaveLength(0)
  await act(async()=>emit(frame('tool.start',2,tool)))
  expect(result.current.liveTools).toMatchObject([{id:'a',status:'running',startedAt:expect.any(Number)}])
  await act(async()=>emit(frame('tool.start',3,tool)))
  expect(result.current.liveTools).toHaveLength(1)
  await act(async()=>emit(frame('tool.complete',4,{...tool,result:{output:'42G'},duration_s:2.3})))
  expect(result.current.liveTools).toMatchObject([{id:'a',status:'success',duration:2.3,output:'42G',completedAt:expect.any(Number)}])
  await act(async()=>emit(frame('tool.start',5,tool)))
  expect(result.current.liveTools[0].status).toBe('success')
  mocks.request.mockResolvedValueOnce({session_id:'stored',rows:[{role:'tool',tool_call_id:'a',content:'42G'}]})
  await act(async()=>emit(frame('message.complete',6)))
  await waitFor(()=>expect(result.current.liveTools).toHaveLength(0))
  expect(result.current.timeline.flatMap(m=>m.parts)).toMatchObject([{id:'a',type:'tool',status:'success'}])
})

it('no false running on reload or reconnect and no cross-epoch stale event',async()=>{
  const {result}=renderHook(()=>useJarvisChat()); await waitFor(()=>expect(result.current.connected).toBe(true))
  const emit=mocks.onEvent.mock.calls[0][1]
  await act(async()=>emit(frame('tool.start',1,{tool_id:'old',name:'terminal'})))
  expect(result.current.liveTools).toHaveLength(1)
  await act(async()=>emit(frame('gateway.reconnecting',2)))
  expect(result.current.liveTools).toHaveLength(0)
  expect(result.current.waiting).toBe(false)
  expect(result.current.sessionKey).toBeNull()
})
it('picker and remove do not submit; image and file go through the same one prompt',async()=>{
  const {result}=renderHook(()=>useJarvisChat()); await waitFor(()=>expect(result.current.connected).toBe(true))
  const file={id:'f',label:'report.txt',kind:'file'}, image={id:'i',label:'pic.png',kind:'image'}
  mocks.pick.mockResolvedValue([file,image,{id:'r',label:'remove.txt',kind:'file'}])
  await act(async()=>result.current.pickAttachments())
  expect(mocks.prepare).not.toHaveBeenCalled()
  expect(calls()).toHaveLength(0)
  act(()=>result.current.removeAttachment('r'))
  expect(result.current.attachments).toHaveLength(2)
  mocks.prepare.mockImplementation(async (_target,selection)=>selection.id==='f'?{refText:'@file:report.txt'}:{path:'staged/pic.png',mime:'image/png'})
  await act(async()=>expect(await result.current.send('analise')).toBe(true))
  expect(mocks.prepare).toHaveBeenCalledTimes(2)
  expect(calls()).toHaveLength(1)
  expect(calls()[0][2]).toMatchObject({session_id:'runtime',text:'@file:report.txt\n\nanalise',attachments:[{path:'staged/pic.png',mime:'image/png'}]})
  expect(result.current.attachments).toHaveLength(0)
})
it('an attachment error blocks prompt and preserves selection for review',async()=>{
  const {result}=renderHook(()=>useJarvisChat()); await waitFor(()=>expect(result.current.connected).toBe(true))
  mocks.pick.mockResolvedValue([{id:'i',label:'pic.png',kind:'image'}]); await act(async()=>result.current.pickAttachments())
  mocks.prepare.mockRejectedValue(Error('Arquivo recusado'))
  await act(async()=>expect(await result.current.send('analise')).toBe(false))
  expect(calls()).toHaveLength(0)
  expect(result.current.attachments).toMatchObject([{id:'i',state:'error'}])
  expect(result.current.attachmentError).toBe('Arquivo recusado')
})
it('preserves exact native bridge labels from start through unlabeled completion and never displays private label preview',async()=>{
  const {result}=renderHook(()=>useJarvisChat());await waitFor(()=>expect(result.current.connected).toBe(true));const emit=mocks.onEvent.mock.calls[0][1];
  await act(async()=>emit(frame('tool.start',1,{tool_id:'batch',name:'tool_call',labels:[{name:'computer_use',app:'native',text:'Step',preview:'PRIVATE_PREVIEW'},{name:'list_processes',app:'native',text:'Processes'}]})))
  expect(result.current.liveTools).toMatchObject([{id:'batch:0',sourceCallId:'batch',name:'computer_use',status:'running'},{id:'batch:1',sourceCallId:'batch',name:'list_processes',status:'running'}])
  expect(JSON.stringify(result.current.liveTools)).not.toContain('PRIVATE_PREVIEW')
  await act(async()=>emit(frame('tool.complete',2,{tool_id:'batch',name:'tool_call',result:{results:[{},{}]}})))
  expect(result.current.liveTools).toMatchObject([{id:'batch:0',name:'computer_use',status:'success'},{id:'batch:1',name:'list_processes',status:'success'}])
  await act(async()=>emit(frame('tool.complete',3,{tool_id:'batch',name:'tool_call',result:{results:[{},{}]}})))
  expect(result.current.liveTools).toHaveLength(2)
})

it('exposes only the transcript receipt bound to the accepted owner, stored session and runtime',async()=>{
  const {result}=renderHook(()=>useJarvisChat());await waitFor(()=>expect(result.current.connected).toBe(true))
  expect(result.current.nativeTranscriptReceipt).toMatchObject({route,stored:'stored',runtime:'runtime',sessionId:'stored',rows:[{role:'assistant'}]})
  await act(async()=>mocks.current.set('unknown'))
  await waitFor(()=>expect(result.current.nativeTranscriptReceipt).toBeNull())
})
it('legacy visible message never repeats a historical attachment directive as chat text',()=>{
  const rows=[{role:'user',row_id:11,content:'@file:/private/report.txt\n\nAnalise'},
    {role:'user',row_id:12,content:'@image:C:/capture.png\n[screenshot]'}];
  expect(visibleRows(rows)).toEqual([{role:'Você',content:'Analise'},{role:'Você',content:''}]);
})