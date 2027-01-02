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
import { act, cleanup, render } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'

import { JarvisParticleOrb, readOrbNativeAudioLevel } from './JarvisParticleOrb'
vi.mock('@hermes/plugin-sdk',()=>({openExternalLink:vi.fn(),useNativeVisualRest:()=>false}))
afterEach(()=>{cleanup();vi.restoreAllMocks();vi.unstubAllGlobals()})
it('clamps native amplitude and never reads outside a real audio phase',()=>{
  const read=vi.fn(()=>0.6)
  expect(readOrbNativeAudioLevel('idle',read)).toBe(0)
  expect(readOrbNativeAudioLevel('processing',read)).toBe(0)
  expect(read).not.toHaveBeenCalled()
  expect(readOrbNativeAudioLevel('listening',read)).toBe(0)
  expect(read).not.toHaveBeenCalled()
  expect(readOrbNativeAudioLevel('speaking',read)).toBe(0.6)
  expect(readOrbNativeAudioLevel('speaking',()=>2)).toBe(1)
  expect(readOrbNativeAudioLevel('speaking',()=>-0.5)).toBe(0)
  expect(readOrbNativeAudioLevel('speaking',()=>NaN)).toBe(0)
  expect(readOrbNativeAudioLevel('speaking',()=>{throw Error('closed')})).toBe(0)
  expect(readOrbNativeAudioLevel('speaking')).toBe(0)
})
it('user microphone cannot drive the orb; assistant output enlarges particles and silence returns to rest',()=>{
  const arcs:number[]=[];const frames:FrameRequestCallback[]=[];let meter=0
  const gradient={addColorStop:vi.fn()}
  const ctx={arc:vi.fn((x:number,y:number,r:number)=>{arcs.push(r)}),setTransform:vi.fn(),clearRect:vi.fn(),createRadialGradient:()=>gradient,fillRect:vi.fn(),save:vi.fn(),beginPath:vi.fn(),clip:vi.fn(),translate:vi.fn(),rotate:vi.fn(),scale:vi.fn(),restore:vi.fn(),fill:vi.fn(),globalCompositeOperation:'source-over',fillStyle:''}
  vi.spyOn(HTMLCanvasElement.prototype,'getContext').mockReturnValue(ctx as any)
  vi.spyOn(HTMLElement.prototype,'getBoundingClientRect').mockReturnValue({width:175,height:175,x:0,y:0,top:0,right:175,bottom:175,left:0,toJSON:()=>({})})
  vi.stubGlobal('ResizeObserver',class{observe(){}disconnect(){}})
  vi.stubGlobal('requestAnimationFrame',(fn:FrameRequestCallback)=>{frames.push(fn);return frames.length})
  vi.stubGlobal('cancelAnimationFrame',vi.fn())
  vi.stubGlobal('matchMedia',()=>({matches:false}))
  const getUserMedia=vi.fn();const AudioContext=vi.fn()
  vi.stubGlobal('AudioContext',AudioContext)
  Object.defineProperty(navigator,'mediaDevices',{configurable:true,value:{getUserMedia,enumerateDevices:vi.fn(),addEventListener:vi.fn(),removeEventListener:vi.fn()}})
  vi.spyOn(window.document,'hidden','get').mockReturnValue(false)
  const read=vi.fn(()=>meter)
  const view=render(<JarvisParticleOrb interactive nativeActivity="listening" nativeAudioLevel={read} nativeVoiceOnly size={175}/>)
  const frame=(time:number)=>{arcs.length=0;act(()=>frames.shift()!(time));return arcs.slice(1).reduce((a,b)=>a+b,0)/Math.max(1,arcs.length-1)}
  meter=0.9;const quiet=frame(1000);expect(read).not.toHaveBeenCalled()
  view.rerender(<JarvisParticleOrb interactive nativeActivity="speaking" nativeAudioLevel={read} nativeVoiceOnly size={175}/>)
  meter=0.25;
  let loud=quiet;for(let i=1;i<=8;i++){loud=frame(1000+32*i)}
  expect(loud).toBeGreaterThan(quiet*1.12)
  meter=0;let reset=loud;for(let i=9;i<=24;i++){reset=frame(1000+32*i)}
  expect(reset).toBeLessThan(loud);expect(reset).toBeLessThan(quiet*1.05)
  view.rerender(<JarvisParticleOrb interactive nativeActivity="listening" nativeAudioLevel={read} nativeVoiceOnly size={175}/>)
  meter=1;read.mockClear();frame(1000+32*25);expect(read).not.toHaveBeenCalled()
  expect(getUserMedia).not.toHaveBeenCalled();expect(AudioContext).not.toHaveBeenCalled()
})
