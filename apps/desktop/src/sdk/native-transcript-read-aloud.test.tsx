// @vitest-environment jsdom
/* #OBSERVACOES#
 * @owner: hermes-native-voice
 * @doc_ref: apps/desktop/src/plugins/centraldark-visual/README.md
 * @last_updated: 2027-01-02T10:01:46.213Z
 * @escopo: Conversa, legendas e leitura falada no chat
 * @implementado: Casos de histórico antigo, oculto, pendente e owner divergente.
 * @pendente: Amplitude do orbe e ditado, sem mudança funcional neste lote.
 * @estado: revisão do recorte comprovado; candidato local, sem publicação.
 * @next_cursor: concluir regressão e conferir checkpoint HERMES-CORE.
 */
import { act, cleanup, renderHook, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'

import { $voicePlayback } from '@/store/voice-playback'

import { publicNativeReplyForSpeech, useNativeTranscriptReadAloud } from './native-transcript-read-aloud'
import { projectTranscriptActivity } from './transcript-activity'

const m=vi.hoisted(()=>({
  connection:'casa',profile:'default',focused:'stored',routes:vi.fn(),request:vi.fn(),play:vi.fn(),stop:vi.fn(),mark:vi.fn(),
  owner:null as any,states:{} as any,level:vi.fn()
}))
vi.mock('@/store/connections',()=>({$activeConnectionId:{get:()=>m.connection}}))
vi.mock('@/store/gateway',()=>({activeGatewayConnectionId:()=>m.connection}))
vi.mock('@/store/profile',()=>({$activeGatewayProfile:{get:()=>m.profile}}))
vi.mock('@/store/focused-agent',()=>({$focusedAgentOwner:{get:()=>({connectionId:m.connection,profile:m.profile})}}))
vi.mock('@/store/session-focus',()=>({$focusedStoredSessionId:{get:()=>m.focused}}))
vi.mock('@/store/session-states',()=>({$sessionStates:{get:()=>m.states},knownOwnerForSession:()=>m.owner}))
vi.mock('./profile-request',()=>({pluginProfileRoutes:m.routes,requestPluginProfile:m.request}))
vi.mock('@/lib/voice-playback',()=>({playSpeechText:m.play,stopVoicePlayback:m.stop,readNativeSpeechOutputLevel:m.level}))
vi.mock('@/lib/spoken-reply',()=>({markAssistantIdSpoken:m.mark}))

const route={connectionId:'casa',profile:'default',targetProfile:'default',mode:'local' as const}
const scope={route,stored:'stored',runtime:'runtime',bindingKey:'verified'}
const rows=[
  {role:'user',row_id:1,content:'disk'},
  {role:'assistant',row_id:2,content:'',reasoning:'PRIVATE REASONING',tool_calls:[{id:'call',type:'function',function:{name:'terminal',arguments:'{"command":"cat .env"}'}}]},
  {role:'tool',row_id:3,tool_call_id:'call',name:'terminal',content:JSON.stringify({output:'UNLABELLED SECRET',exit_code:0})},
  {role:'assistant',row_id:4,content:'Resposta pública.'}
]
const replyId=()=>projectTranscriptActivity(rows).find(row=>row.role==='assistant' && row.parts.some(part=>part.type==='text'))!.id
const idle=()=>$voicePlayback.set({audioElement:null,messageId:null,sequence:0,source:null,status:'idle'})

beforeEach(()=>{
  vi.clearAllMocks();m.connection='casa';m.profile='default';m.focused='stored';m.owner=null;m.states={};m.level.mockReturnValue(null)
  m.routes.mockResolvedValue([route]);m.request.mockResolvedValue({session_id:'stored',rows});m.play.mockResolvedValue(true);idle()
})
afterEach(()=>{cleanup();idle()})

it('selects only actual public assistant text and rejects credential-shaped text or user rows',()=>{
  expect(publicNativeReplyForSpeech(rows,replyId())).toBe('Resposta pública.')
  expect(publicNativeReplyForSpeech(rows,projectTranscriptActivity(rows)[0].id)).toBeNull()
  const bad=[{role:'user',row_id:1,content:'key'},{role:'assistant',row_id:2,content:'sk-ThisIsOnlyASyntheticTest123'}]
  const badId=projectTranscriptActivity(bad).find(row=>row.role==='assistant')!.id
  expect(publicNativeReplyForSpeech(bad,badId)).toBeNull()
  expect(publicNativeReplyForSpeech(rows,'unknown')).toBeNull()
})

it('explicit click reads exact route transcript and reuses native TTS with its exact owner',async()=>{
  const {result}=renderHook(()=>useNativeTranscriptReadAloud(scope))
  expect(m.routes).not.toHaveBeenCalled();expect(m.play).not.toHaveBeenCalled()
  await act(async()=>expect(await result.current.read(replyId())).toBe(true))
  expect(m.request).toHaveBeenCalledTimes(1)
  expect(m.request.mock.calls[0].slice(0,3)).toEqual([route,'session.transcript',{session_id:'stored',profile:'default',order:'latest',limit:48}])
  expect(m.play).toHaveBeenCalledTimes(1)
  expect(m.play.mock.calls[0][0]).toBe('Resposta pública.')
  expect(m.play.mock.calls[0][1]).toMatchObject({connectionId:'casa',profile:'default',source:'read-aloud'})
  expect(m.mark).not.toHaveBeenCalled() // no actual native full-runtime view in fixture
})

it('never reads when disabled, wrong focused session or known different owner',async()=>{
  const {result,rerender}=renderHook(({enabled})=>useNativeTranscriptReadAloud(scope,enabled),{initialProps:{enabled:false}})
  await act(async()=>expect(await result.current.read(replyId())).toBe(false))
  m.focused='other';rerender({enabled:true})
  await act(async()=>expect(await result.current.read(replyId())).toBe(false))
  m.focused='stored';m.owner={connectionId:'vps',profile:'default'};rerender({enabled:true})
  await act(async()=>expect(await result.current.read(replyId())).toBe(false))
  expect(m.request).not.toHaveBeenCalled();expect(m.play).not.toHaveBeenCalled()
})

it('refuses conflicting route and wrong returned transcript, never speaks',async()=>{
  const {result}=renderHook(()=>useNativeTranscriptReadAloud(scope))
  m.routes.mockResolvedValue([route,{...route,targetProfile:'other'}])
  await act(async()=>expect(await result.current.read(replyId())).toBe(false))
  expect(m.request).not.toHaveBeenCalled()
  m.routes.mockResolvedValue([route]);m.request.mockResolvedValue({session_id:'other',rows})
  await act(async()=>expect(await result.current.read(replyId())).toBe(false))
  expect(m.play).not.toHaveBeenCalled()
})

it('owner switch during async transcript discards the result',async()=>{
  let finish:(v:any)=>void=()=>{}
  m.request.mockImplementation(()=>new Promise(resolve=>{finish=resolve}))
  const {result,rerender}=renderHook(({binding}:{binding:typeof scope|null})=>useNativeTranscriptReadAloud(binding),{initialProps:{binding:scope as typeof scope|null}})
  let task:Promise<boolean>
  act(()=>{task=result.current.read(replyId())})
  await waitFor(()=>expect(m.request).toHaveBeenCalledTimes(1))
  m.connection='vps';rerender({binding:null})
  await act(async()=>{finish({session_id:'stored',rows});expect(await task).toBe(false)})
  expect(m.play).not.toHaveBeenCalled()
})

it('does not replace another real playback or stop it',async()=>{
  const {result}=renderHook(()=>useNativeTranscriptReadAloud(scope))
  act(()=>$voicePlayback.set({audioElement:null,messageId:'other-native',sequence:4,source:'read-aloud',status:'speaking'}))
  await act(async()=>expect(await result.current.read(replyId())).toBe(false))
  act(()=>result.current.stop())
  expect(m.play).not.toHaveBeenCalled();expect(m.stop).not.toHaveBeenCalled()
})

it('tracks the clicked reply, refuses duplicate start, and stops only its own audio',async()=>{
  let finish:(v:boolean)=>void=()=>{}
  m.play.mockImplementation((_text,options)=>{
    $voicePlayback.set({audioElement:null,messageId:options.messageId,sequence:5,source:options.source,status:'speaking'})
    return new Promise<boolean>(resolve=>{finish=resolve})
  })
  m.stop.mockImplementation(idle)
  const {result}=renderHook(()=>useNativeTranscriptReadAloud(scope))
  let task:Promise<boolean>
  act(()=>{task=result.current.read(replyId())})
  await waitFor(()=>expect(result.current.status).toBe('speaking'))
  expect(result.current.activeMessageId).toBe(replyId())
  await act(async()=>expect(await result.current.read(replyId())).toBe(false))
  expect(m.play).toHaveBeenCalledTimes(1)
  act(()=>result.current.stop())
  await act(async()=>{finish(false);expect(await task).toBe(false)})
  expect(m.stop).toHaveBeenCalledTimes(1)
})
it('samples measured audio only from its own currently bound player, no new playback or meter',async()=>{
  let finish:(v:boolean)=>void=()=>{}
  m.play.mockImplementation((_text,options)=>{
    $voicePlayback.set({audioElement:null,messageId:options.messageId,sequence:7,source:options.source,status:'speaking'})
    return new Promise<boolean>(resolve=>{finish=resolve})
  })
  m.stop.mockImplementation(idle)
  const {result}=renderHook(()=>useNativeTranscriptReadAloud(scope))
  expect(result.current.readAudioLevel()).toBeNull()
  expect(m.level).not.toHaveBeenCalled()
  expect(m.play).not.toHaveBeenCalled()
  let task:Promise<boolean>
  act(()=>{task=result.current.read(replyId())})
  await waitFor(()=>expect(result.current.status).toBe('speaking'))
  const read=result.current.readAudioLevel
  m.level.mockReturnValue(0.63)
  expect(read()).toBe(0.63)
  expect(m.level).toHaveBeenLastCalledWith(expect.objectContaining({sequence:7,source:'read-aloud',messageId:m.play.mock.calls[0][1].messageId}))
  m.level.mockReturnValue(null);expect(read()).toBeNull()
  m.level.mockReturnValue(0.4);m.focused='other';expect(read()).toBeNull()
  m.focused='stored'
  const own=$voicePlayback.get()
  act(()=>$voicePlayback.set({...own,messageId:'another-native-reply'}))
  expect(read()).toBeNull()
  act(()=>$voicePlayback.set(own))
  act(()=>result.current.stop())
  expect(read()).toBeNull()
  await act(async()=>{finish(false);expect(await task).toBe(false)})
  expect(m.play).toHaveBeenCalledTimes(1)
})
it('reuses an exact settled native reply older than the latest RPC page without refetching history',async()=>{
  m.states={runtime:{owner:route,storedSessionId:'stored',messages:[
    {role:'assistant',id:'old-native-reply',parts:[{type:'reasoning',text:'PRIVATE'},{type:'text',text:'Resposta antiga confirmada.'}]}
  ]}}
  const {result}=renderHook(()=>useNativeTranscriptReadAloud(scope))
  await act(async()=>expect(await result.current.read('old-native-reply')).toBe(true))
  expect(m.request).not.toHaveBeenCalled()
  expect(m.play).toHaveBeenCalledExactlyOnceWith('Resposta antiga confirmada.',expect.objectContaining({source:'read-aloud',connectionId:'casa',profile:'default'}))
  expect(m.mark).toHaveBeenCalledTimes(1)
})
it('native hidden, pending or ambiguous matching reply never falls through to an audible older copy',async()=>{
  const id=replyId()
  for(const messages of [
    [{role:'assistant',id,hidden:true,parts:[{type:'text',text:'Hidden'}]}],
    [{role:'assistant',id,pending:true,parts:[{type:'text',text:'Pending'}]}],
    [{role:'assistant',id,parts:[{type:'text',text:'First'}]},{role:'assistant',id,parts:[{type:'text',text:'Second'}]}]
  ]){
    m.states={runtime:{owner:route,storedSessionId:'stored',messages}}
    const {result,unmount}=renderHook(()=>useNativeTranscriptReadAloud(scope))
    await act(async()=>expect(await result.current.read(id)).toBe(false))
    unmount()
  }
  expect(m.request).not.toHaveBeenCalled();expect(m.play).not.toHaveBeenCalled()
})
it('foreign native runtime proof blocks both local text and older RPC',async()=>{
  m.states={runtime:{owner:{...route,connectionId:'foreign'},storedSessionId:'stored',messages:[
    {role:'assistant',id:replyId(),parts:[{type:'text',text:'Foreign'}]}
  ]}}
  const {result}=renderHook(()=>useNativeTranscriptReadAloud(scope))
  await act(async()=>expect(await result.current.read(replyId())).toBe(false))
  expect(m.request).not.toHaveBeenCalled();expect(m.play).not.toHaveBeenCalled()
})

it('incomplete legacy owner metadata keeps authenticated RPC fallback, never uses unproved local text',async()=>{
  const id=replyId()
  m.states={runtime:{owner:undefined,storedSessionId:'stored',messages:[{role:'assistant',id,parts:[{type:'text',text:'Unproven local'}]}]}}
  const {result}=renderHook(()=>useNativeTranscriptReadAloud(scope))
  await act(async()=>expect(await result.current.read(id)).toBe(true))
  expect(m.request).toHaveBeenCalledTimes(1)
  expect(m.play).toHaveBeenCalledWith('Resposta pública.',expect.anything())
})
