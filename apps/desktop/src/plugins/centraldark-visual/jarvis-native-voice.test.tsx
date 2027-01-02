/* #OBSERVACOES#
 * @owner: hermes-desktop
 * @doc_ref: apps/desktop/src/plugins/centraldark-visual/README.md
 * @last_updated: 2027-01-02T10:38:55.464Z
 * @escopo: Gate integral sem regressão.
 * @implementado: Teste nativo do cron: isolar cache de módulo para que o mock RPC real do teste seja aplicado; assertivas preservadas.
 * @pendente: Contraprova no gate completo.
 * @estado: Correção focal local.
 * @next_cursor: Retestar apenas suites afetadas.
 */
// @vitest-environment jsdom
import { act, cleanup, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'

import { jarvisVoiceTarget, useJarvisNativeVoice } from './jarvis-native-voice'

const rig=vi.hoisted(()=>({
  connection:'casa',profile:'default',focused:'stored',level:0,status:'idle' as 'idle'|'recording'|'transcribing',
  dictate:vi.fn(),cancel:vi.fn(),send:vi.fn(),navigate:vi.fn(), options:null as any
}))
vi.mock('@hermes/plugin-sdk',()=>({
  host:{
    state:{connectionId:{get:()=>rig.connection},gatewayProfile:{get:()=>rig.profile},
      focusedSessionOwner:{get:()=>({connectionId:rig.connection,profile:rig.profile})},
      focusedStoredSessionId:{get:()=>rig.focused}},
    activeConnectionId:()=>rig.connection,navigate:rig.navigate
  },
  useSurfaceDictation:(options:any)=>{
    rig.options=options
    return {status:rig.status,activity:{status:rig.status,levelStore:{get:()=>rig.level}},dictate:rig.dictate,cancel:rig.cancel,stopAndSend:rig.send}
  }
}))

const draftOwner=JSON.stringify(['casa','default'])
const key=JSON.stringify(['casa','default','stored','runtime',null])
const prefs=()=>({draftOwner,sessionKey:key as string|null,connected:true,disabled:false,focusInput:vi.fn(),onTranscript:vi.fn(),onTranscriptAndSend:vi.fn()})
afterEach(cleanup)
beforeEach(()=>{vi.clearAllMocks();rig.connection='casa';rig.profile='default';rig.focused='stored';rig.status='idle';rig.level=0;rig.options=null})

it('pins a start to the verified session and only on a gesture',async()=>{
  const p=prefs(),{result}=renderHook(()=>useJarvisNativeVoice(p))
  expect(rig.dictate).not.toHaveBeenCalled()
  expect(rig.options.owner).toEqual({connectionId:'casa',profile:'default'})
  expect(result.current.available).toBe(true)
  await act(async()=>result.current.toggle())
  expect(rig.dictate).toHaveBeenCalledTimes(1)
  await act(async()=>rig.options.onTranscript('one'))
  expect(p.onTranscript).toHaveBeenCalledWith('one')
  expect(p.onTranscriptAndSend).not.toHaveBeenCalled()
})

it('rejects missing, malformed or cross-owner session identity',async()=>{
  expect(jarvisVoiceTarget(draftOwner,null)).toBeNull()
  expect(jarvisVoiceTarget(draftOwner,'bad')).toBeNull()
  expect(jarvisVoiceTarget(draftOwner,JSON.stringify(['vps','default','s','r',null]))).toBeNull()
  expect(jarvisVoiceTarget(draftOwner,JSON.stringify(['casa','default','s','',null]))).toBeNull()
  const p={...prefs(),sessionKey:null}
  const {result}=renderHook(()=>useJarvisNativeVoice(p))
  await act(async()=>result.current.toggle())
  expect(rig.dictate).not.toHaveBeenCalled()
})

it('does not cross to a new chat and discards a late transcript',async()=>{
  const p=prefs()
  const {result,rerender}=renderHook(o=>useJarvisNativeVoice(o),{initialProps:p})
  await act(async()=>result.current.toggle())
  const prior=rig.options
  rig.focused='other'
  rerender({...p,sessionKey:JSON.stringify(['casa','default','other','new-runtime',null])})
  expect(rig.cancel).toHaveBeenCalledTimes(1)
  await act(async()=>{prior.onTranscript('late');prior.onTranscriptAndSend('late send');prior.focusInput()})
  expect(p.onTranscript).not.toHaveBeenCalled()
  expect(p.onTranscriptAndSend).not.toHaveBeenCalled()
  expect(p.focusInput).not.toHaveBeenCalled()
})

it('native stop-and-send only through the bound explicit action; disabled parks text',async()=>{
  const p=prefs(),{result,rerender}=renderHook(o=>useJarvisNativeVoice(o),{initialProps:p})
  await act(async()=>result.current.toggle())
  rig.status='recording'
  rerender(p)
  expect(result.current.orbMode).toBe('listening')
  await act(async()=>result.current.stopAndSend())
  expect(rig.send).toHaveBeenCalledTimes(1)
  await act(async()=>rig.options.onTranscriptAndSend('spoken'))
  expect(p.onTranscriptAndSend).toHaveBeenCalledWith('spoken')
  rerender({...p,disabled:true})
  await act(async()=>result.current.stopAndSend())
  expect(rig.send).toHaveBeenCalledTimes(1)
  await act(async()=>rig.options.onTranscriptAndSend('parked'))
  expect(p.onTranscript).toHaveBeenCalledWith('parked')
  expect(p.onTranscriptAndSend).toHaveBeenCalledTimes(1)
})

it('reflects real native states and cancels on disconnect without restarting',async()=>{
  const p=prefs(),{result,rerender}=renderHook(o=>useJarvisNativeVoice(o),{initialProps:p})
  await act(async()=>result.current.toggle())
  const previous=rig.options
  rig.status='transcribing';rerender(p)
  expect(result.current.orbMode).toBe('processing')
  rerender({...p,connected:false})
  expect(rig.cancel).toHaveBeenCalledTimes(1)
  await act(async()=>previous.onTranscript('stale'))
  expect(p.onTranscript).not.toHaveBeenCalled()
  expect(rig.dictate).toHaveBeenCalledTimes(1)
})

it('opens native voice settings only for exact current route and idle',async()=>{
  const p=prefs(),{result,rerender}=renderHook(o=>useJarvisNativeVoice(o),{initialProps:p})
  await act(async()=>result.current.openVoiceSettings())
  expect(rig.navigate).toHaveBeenCalledWith('/settings?panel=settings&tab=config%3Avoice&agentProfile=default&full=1&connection=casa')
  rig.status='recording';rerender(p)
  await act(async()=>result.current.openVoiceSettings());expect(rig.navigate).toHaveBeenCalledTimes(1)
  rig.status='idle';rig.connection='vps';rerender(p)
  await act(async()=>result.current.openVoiceSettings());expect(rig.navigate).toHaveBeenCalledTimes(1)
})
it('reads only the owned live recorder meter, no additional capture or subscription',async()=>{
  const p=prefs(),{result,rerender,unmount}=renderHook(o=>useJarvisNativeVoice(o),{initialProps:p})
  rig.level=0.81
  expect(result.current.readAudioLevel()).toBe(0)
  expect(rig.dictate).not.toHaveBeenCalled()
  await act(async()=>result.current.toggle())
  rig.status='recording';rerender(p)
  const read=result.current.readAudioLevel
  expect(read()).toBe(0.81)
  rig.level=1.9;expect(read()).toBe(1)
  rig.level=Number.NaN;expect(read()).toBe(0)
  rig.level=0.7;rig.focused='other';expect(read()).toBe(0)
  rig.focused='stored';expect(read()).toBe(0.7)
  unmount()
  expect(read()).toBe(0)
  expect(rig.dictate).toHaveBeenCalledTimes(1)
})
