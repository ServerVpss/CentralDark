// @vitest-environment jsdom
/* #OBSERVACOES#
 * @owner: hermes-native-voice
 * @doc_ref: apps/desktop/src/plugins/centraldark-visual/README.md
 * @last_updated: 2027-01-02T10:01:46.213Z
 * @escopo: Conversa, legendas e leitura falada no chat
 * @implementado: Reutiliza áudio, voz e player nativos por sessão autorizada.
 * @pendente: Amplitude do orbe e ditado, sem mudança funcional neste lote.
 * @estado: revisão do recorte comprovado; candidato local, sem publicação.
 * @next_cursor: concluir regressão e conferir checkpoint HERMES-CORE.
 */
import { act, cleanup, render, screen } from '@testing-library/react'
import { afterEach,beforeEach,expect,it,vi } from 'vitest'

import { $sessions } from '@/store/session'
import { $sessionStates } from '@/store/session-states'

import { NativeVoiceCaptionLines,nativeVoiceCaptionSlot,nativeVoiceTranscriptHeld } from './native-voice-transcript'
const m=vi.hoisted(()=>({held:true,owner:null as any}))
vi.mock('./native-session-voice',()=>({nativeVoiceTargetHeld:()=>m.held}))
vi.mock('@/store/session-states',async()=>{const {atom}=await import('nanostores');return {$sessionStates:atom({}),knownOwnerForSession:()=>m.owner}})
vi.mock('@/store/session',async()=>{const {atom}=await import('nanostores');const sessions=atom<any[]>([]);return {
  $sessions:sessions,$cronSessions:atom([]),$messagingSessions:atom([]),$unlistedSessionOwnerRows:atom([]),sessionMatchesStoredId:(row:any,id:string)=>row.id===id,ownerLookupSessionRows:()=>sessions.get()
}})
vi.mock('@/store/connections',async()=>({$activeConnectionId:(await import('nanostores')).atom('local')}))
vi.mock('@/store/profile',async()=>({$activeGatewayProfile:(await import('nanostores')).atom('default')}))
vi.mock('@/store/focused-agent',async()=>({$focusedAgentOwner:(await import('nanostores')).atom(null)}))
vi.mock('@/store/session-focus',async()=>({$focusedStoredSessionId:(await import('nanostores')).atom('stored')}))
vi.mock('@/components/assistant-ui/thread/voice-spoken-lines',()=>({VoiceSpokenLines:({turnId,placement,asides}:any)=><span data-testid="native-caption">{turnId}:{placement}:{asides??0}</span>}))
const route={connectionId:'local',profile:'default',targetProfile:'default',mode:'local' as const}
const target={route,stored:'stored',runtime:'runtime',bindingKey:'binding'}
const messages=[
  {id:'u1',role:'user',submissionId:'s1',parts:[]},
  {id:'a1',role:'assistant',parts:[]},
  {id:'u2',role:'user',voiceAside:true,submissionId:'s2',parts:[]},
  {id:'hidden',role:'user',hidden:true,parts:[]},
  {id:'u3',role:'user',voiceAside:true,parts:[]},
] as any[]
const setState=(value:any)=>($sessionStates as any).set(value)
beforeEach(()=>{m.held=true;m.owner=route;setState({runtime:{storedSessionId:'stored',owner:route,messages}});($sessions as any).set([{id:'stored',connection_id:'local',profile:'default'}])})
afterEach(cleanup)
it('renders current opening speech via exact native VOICE_CALL_TURN, not a gateway prompt',()=>{
  render(<NativeVoiceCaptionLines placement="opening" target={target}/>)
  expect(screen.getByTestId('native-caption').textContent).toBe('stored::voice-call:work:0')
})
it('uses stable submission identity across optimistic and hydrated prompt IDs',()=>{
  render(<NativeVoiceCaptionLines messageId="different-id" placement="work" submissionId="s1" target={target}/>)
  expect(screen.getByTestId('native-caption').textContent).toBe('stored::s1:work:0')
})
it('places native after and aside captions in original turn, ignores hidden rows',()=>{
  render(<NativeVoiceCaptionLines messageId="u3" placement="after" target={target}/>)
  expect(screen.getByTestId('native-caption').textContent).toBe('stored::s1:after:2')
  expect(nativeVoiceCaptionSlot(messages,'hidden')).toBeNull()
  expect(nativeVoiceCaptionSlot(messages,'a1')).toBeNull()
})
it('hides captions when exact route or runtime owner is lost',async()=>{
  render(<NativeVoiceCaptionLines placement="opening" target={target}/>)
  expect(screen.queryByTestId('native-caption')).toBeTruthy()
  await act(()=>setState({runtime:{storedSessionId:'stored',owner:{...route,connectionId:'other'},messages}}))
  expect(screen.queryByTestId('native-caption')).toBeNull()
})
it('fails closed with colliding runtime or foreign session listing',()=>{
  expect(nativeVoiceTranscriptHeld(target)).toBe(true)
  setState({runtime:{storedSessionId:'stored',owner:route,messages},foreign:{storedSessionId:'stored',owner:{...route,connectionId:'other'},messages}})
  expect(nativeVoiceTranscriptHeld(target)).toBe(false)
  setState({runtime:{storedSessionId:'stored',owner:route,messages}})
  ;($sessions as any).set([{id:'stored',connection_id:'local',profile:'default'},{id:'stored',connection_id:'other',profile:'default'}])
  expect(nativeVoiceTranscriptHeld(target)).toBe(false)
})
it('drops ambiguous prompt identity and never displays hidden user/assistant caption target',()=>{
  expect(nativeVoiceCaptionSlot([...messages,{...messages[0],id:'collision'}],'u1','s1')).toBeNull()
  render(<NativeVoiceCaptionLines messageId="hidden" placement="after" target={target}/>)
  expect(screen.queryByTestId('native-caption')).toBeNull()
})

it('uses exact authenticated fallback row metadata after idle native slice releases messages',()=>{
  setState({runtime:{storedSessionId:'stored',owner:route,messages:[]}})
  render(<NativeVoiceCaptionLines fallbackMessages={messages} messageId="hydrated-u1" placement="after" submissionId="s1" target={target}/>)
  expect(screen.getByTestId('native-caption').textContent).toBe('stored::s1:after:0')
})
it('uses fallback only for exact known owner when state is absent; old same-owner runtime is not foreign',async()=>{
  setState({old:{storedSessionId:'stored',owner:route,messages:[]}})
  expect(nativeVoiceTranscriptHeld(target)).toBe(true)
  render(<NativeVoiceCaptionLines fallbackMessages={messages} messageId="u3" placement="work" target={target}/>)
  expect(screen.getByTestId('native-caption').textContent).toBe('stored::s1:work:2')
  await act(()=>setState({old:{storedSessionId:'stored',owner:{...route,connectionId:'foreign'},messages:[]}}))
  expect(screen.queryByTestId('native-caption')).toBeNull()
})
it('never exposes fallback if route is no longer held or a foreign listing claims the stored id',async()=>{
  setState({})
  m.held=false
  const view=render(<NativeVoiceCaptionLines fallbackMessages={messages} placement="opening" target={target}/>)
  expect(screen.queryByTestId('native-caption')).toBeNull()
  m.held=true
  await act(()=>($sessions as any).set([{id:'stored',connection_id:'foreign',profile:'default'}]))
  view.rerender(<NativeVoiceCaptionLines fallbackMessages={messages} messageId="u1" placement="work" target={target}/>)
  expect(screen.queryByTestId('native-caption')).toBeNull()
})

it('cannot rescue an ambiguous or hidden native identity using a fallback row',()=>{
  setState({runtime:{storedSessionId:'stored',owner:route,messages:[...messages,{...messages[0],id:'collision'}]}})
  const view=render(<NativeVoiceCaptionLines fallbackMessages={messages} messageId="u1" placement="work" submissionId="s1" target={target}/>)
  expect(screen.queryByTestId('native-caption')).toBeNull()
  view.rerender(<NativeVoiceCaptionLines fallbackMessages={[{id:'hidden',role:'user'}]} messageId="hidden" placement="work" target={target}/>)
  expect(screen.queryByTestId('native-caption')).toBeNull()
})

it('stale runtime without explicit owner cannot inherit current durable owner for captions',()=>{
  setState({runtime:{storedSessionId:'stored',owner:route,messages:[]},stale:{storedSessionId:'stored',messages:[]}})
  expect(nativeVoiceTranscriptHeld(target)).toBe(false)
})
