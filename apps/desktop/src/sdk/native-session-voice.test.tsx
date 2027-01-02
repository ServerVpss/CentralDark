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
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { atom } from 'nanostores'
import { useState } from 'react'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'

import { $activeConnectionId } from '@/store/connections'
import { $sessionStates } from '@/store/session-states'
import { $voiceOwner } from '@/store/voice-owner'

import { hydrateNativeVoiceTarget, NativeSessionVoice, type NativeSessionVoiceActivity, nativeVoiceTargetHeld } from './native-session-voice'
const m=vi.hoisted(()=>({route:vi.fn(),resume:vi.fn(),start:vi.fn(),end:vi.fn(),submit:vi.fn(),owner:null as any,lease:true,mic:0.35,phase:"listening",liveOutput:null as number|null,liveMode:false}))
vi.mock('@/store/connections',async()=>({$activeConnectionId:(await import('nanostores')).atom('casa')}))
vi.mock('@/store/profile',async()=>({$activeGatewayProfile:(await import('nanostores')).atom('default')}))
vi.mock('@/store/focused-agent',()=>({$focusedAgentOwner:{get:()=>m.owner}}))
vi.mock('@/store/session-focus',async()=>({$focusedStoredSessionId:(await import('nanostores')).atom('stored')}))
vi.mock('@/store/gateway',()=>({activeGatewayConnectionId:()=> 'casa',requestGatewayForAgent:vi.fn()}))
vi.mock('@/store/session-states',async()=>({$sessionStates:(await import('nanostores')).atom({}),knownOwnerForSession:()=>m.owner,sessionTileDelegate:()=>({resumeTile:m.resume})}))
vi.mock('@/store/read-only-transcript',()=>({isReadOnlyRuntimeId:()=>false}))

vi.mock('@/store/prompts',async()=>{const {atom}=await import('nanostores');return {sessionAwaitingInput:()=>atom(false)}})
vi.mock('@/store/composer',()=>({createComposerAttachmentScope:()=>({})}))
vi.mock('@/store/voice-owner',async()=>({$voiceOwner:(await import('nanostores')).atom(null)}))
vi.mock('@/store/voice-playback',()=>({$voicePlayback:{get:()=>({status:'idle'})}}))
vi.mock('@/lib/voice-playback',()=>({readNativeSpeechOutputLevel:vi.fn(()=>0.4)}))
vi.mock('@/app/chat/session-view',async()=>({SessionViewProvider:({children}:any)=>children,reasoningEffortPending:()=>false}))
vi.mock('@/app/chat/composer/scope',()=>({ComposerScopeProvider:({children}:any)=>children}))
vi.mock('@/app/chat/composer/transcribe-voice-clip',()=>({transcribeVoiceClip:vi.fn()}))
vi.mock('@/app/chat/session-tile-actions',()=>({useSessionTileActions:()=>({submitText:m.submit,cancelRun:vi.fn(),steerPrompt:vi.fn(),injectHiddenPrompt:vi.fn()})}))
vi.mock('@/app/chat/composer/portal/portal-voice-strip',()=>({PortalVoiceStrip:({conversation}:any)=><button aria-label="end" onClick={conversation.onEnd}>native strip</button>}))
vi.mock('@/app/chat/composer/portal/portal-mic-waveform',()=>({PortalLiveWords:()=>null}))
vi.mock('@/app/chat/composer/hooks/use-composer-voice',()=>({useComposerVoice:()=>{
  const [active,setActive]=useState(false)
  return {voiceConversationActive:active,ownsCurrentVoice:()=>m.lease,startConversation:()=>{m.start();setActive(true)},endConversation:()=>{m.end();setActive(false)},conversation:{status:m.phase,muted:false,...(m.liveMode?{outputLevelStore:{get:()=>m.liveOutput}}:{}),stopTurn:vi.fn(),toggleMute:vi.fn(),wordsStore:atom(''),levelStore:atom(0),micLevelStore:{get:()=>m.mic}}}
}}))
vi.mock('./profile-request',()=>({pluginRouteStillRegistered:m.route}))
const route={connectionId:'casa',profile:'default',targetProfile:'default',mode:'local' as const}
const target={route,stored:'stored',runtime:'runtime',bindingKey:'key'}
const seed=()=>($sessionStates as any).set({runtime:{storedSessionId:'stored',owner:route,messages:[]}})
beforeEach(()=>{vi.clearAllMocks();m.owner=route;m.lease=true;m.phase="listening";m.mic=0.35;m.liveMode=false;m.liveOutput=null;m.route.mockResolvedValue(true);($activeConnectionId as any).set('casa');($voiceOwner as any).set(null);($sessionStates as any).set({});m.resume.mockImplementation(async()=>{seed();return 'runtime'})})
afterEach(()=>cleanup())
it('does not mount the voice engine or hydrate until explicit click; uses native strip only after exact hydration',async()=>{
  render(<NativeSessionVoice onParkText={vi.fn()} target={target}/>)
  expect(m.start).not.toHaveBeenCalled();expect(m.resume).not.toHaveBeenCalled()
  fireEvent.click(screen.getByRole('button',{name:'Iniciar conversa por voz'}))
  await waitFor(()=>expect(screen.getByRole('button',{name:'end'})).toBeTruthy())
  expect(m.resume).toHaveBeenCalledExactlyOnceWith('stored',{refreshTranscript:true,requireTranscript:true})
  expect(m.start).toHaveBeenCalledTimes(1)
  fireEvent.click(screen.getByRole('button',{name:'end'}))
  expect(m.end).toHaveBeenCalled()
})
it('never hydrates or starts for another connection owner',async()=>{
  m.owner={...route,connectionId:'foreign'}
  expect(nativeVoiceTargetHeld(target)).toBe(false)
  expect(await hydrateNativeVoiceTarget(target,()=>true)).toBe(false)
  expect(m.resume).not.toHaveBeenCalled();expect(m.start).not.toHaveBeenCalled()
})
it('rejects mismatching runtime rebind before starting',async()=>{
  m.resume.mockResolvedValue('other')
  render(<NativeSessionVoice onParkText={vi.fn()} target={target}/>)
  fireEvent.click(screen.getByRole('button',{name:'Iniciar conversa por voz'}))
  await waitFor(()=>expect(screen.getByRole('status')).toBeTruthy())
  expect(m.start).not.toHaveBeenCalled()
})
it('showTrigger false hides only idle button and preserves active conversation',async()=>{
  seed()
  const x=render(<NativeSessionVoice onParkText={vi.fn()} target={target}/>)
  fireEvent.click(screen.getByRole('button',{name:'Iniciar conversa por voz'}))
  await waitFor(()=>expect(screen.getByRole('button',{name:'end'})).toBeTruthy())
  x.rerender(<NativeSessionVoice onParkText={vi.fn()} showTrigger={false} target={target}/>)
  expect(screen.getByRole('button',{name:'end'})).toBeTruthy()
  expect(m.start).toHaveBeenCalledTimes(1)
})
it('cancels pending hydration and ignores its late completion',async()=>{
  let finish:(id:string)=>void=()=>{}
  m.resume.mockImplementation(()=>new Promise(resolve=>{finish=resolve}))
  render(<NativeSessionVoice onParkText={vi.fn()} target={target}/>)
  fireEvent.click(screen.getByRole('button',{name:'Iniciar conversa por voz'}))
  await waitFor(()=>expect(m.resume).toHaveBeenCalled())
  fireEvent.click(screen.getByRole('button',{name:'Cancelar conexão de voz'}))
  await act(async()=>{seed();finish('runtime')})
  expect(m.start).not.toHaveBeenCalled()
})
it('blocks when another native voice owner already holds the mic',async()=>{
  ;($voiceOwner as any).set({token:'different',conversation:true})
  render(<NativeSessionVoice onParkText={vi.fn()} target={target}/>)
  fireEvent.click(screen.getByRole('button',{name:'Iniciar conversa por voz'}))
  expect(m.route).not.toHaveBeenCalled(); expect(m.start).not.toHaveBeenCalled()
})
it('ends the active native voice on route switch',async()=>{
  seed()
  render(<NativeSessionVoice onParkText={vi.fn()} target={target}/>)
  fireEvent.click(screen.getByRole('button',{name:'Iniciar conversa por voz'}))
  await waitFor(()=>expect(screen.getByRole('button',{name:'end'})).toBeTruthy())
  await act(()=>($activeConnectionId as any).set('foreign'))
  await waitFor(()=>expect(m.end).toHaveBeenCalled())
})


it('never exposes user microphone to the assistant orb and invalidates getter on owner/close',async()=>{
  seed()
  let latest:NativeSessionVoiceActivity|undefined
  render(<NativeSessionVoice onActivityChange={v=>{latest=v}} onParkText={vi.fn()} target={target}/>)
  fireEvent.click(screen.getByRole('button',{name:'Iniciar conversa por voz'}))
  await waitFor(()=>expect(latest?.readOutputLevel?.()).toBe(0))
  const read=latest!.readOutputLevel!
  m.mic=0.72
  expect(read()).toBe(0)
  m.lease=false
  expect(read()).toBeNull()
  m.lease=true
  fireEvent.click(screen.getByRole('button',{name:'end'}))
  expect(read()).toBeNull()
})
it('live speaking returns real native meter or null, never the synthetic levelStore',async()=>{
  seed();m.phase='speaking';m.liveMode=true
  let latest:NativeSessionVoiceActivity|undefined
  render(<NativeSessionVoice onActivityChange={v=>{latest=v}} onParkText={vi.fn()} target={target}/>)
  fireEvent.click(screen.getByRole('button',{name:'Iniciar conversa por voz'}))
  await waitFor(()=>expect(latest?.readOutputLevel).toBeTruthy())
  expect(latest!.readOutputLevel!()).toBeNull()
  m.liveOutput=0.53
  expect(latest!.readOutputLevel!()).toBe(0.53)
})
