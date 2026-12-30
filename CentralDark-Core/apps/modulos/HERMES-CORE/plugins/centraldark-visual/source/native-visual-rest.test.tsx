// @vitest-environment jsdom
import { act, cleanup, renderHook } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { useNativeVisualRest } from './official-visual-adapters'

import { useRestingFrame } from './native-visual-rest'

const attr='data-renderer-animations-paused'
afterEach(()=>{cleanup();document.documentElement.removeAttribute(attr);vi.restoreAllMocks()})
describe('CentralDark native rest adapter',()=>{
  it('follows the native window pause marker even when document.hidden is false',async()=>{
    vi.spyOn(document,'hidden','get').mockReturnValue(false)
    const {result}=renderHook(()=>useNativeVisualRest())
    expect(result.current).toBe(false)
    await act(async()=>{document.documentElement.setAttribute(attr,'');await Promise.resolve()})
    expect(result.current).toBe(true)
    await act(async()=>{document.documentElement.removeAttribute(attr);await Promise.resolve()})
    expect(result.current).toBe(false)
  })
  it('rests an actually hidden document', async () => {
    vi.spyOn(document,'hidden','get').mockReturnValue(true)
    const {result}=renderHook(()=>useNativeVisualRest())
    expect(result.current).toBe(true)
  })
  it('rests a plugin surface when it is outside the visible pane', async()=>{
    vi.spyOn(document,'hidden','get').mockReturnValue(false)
    let observeEntry: ((entries: IntersectionObserverEntry[])=>void)|undefined
    const element=document.createElement('div')
    const ref={current:element}
    const disconnect=vi.fn()
    vi.stubGlobal('IntersectionObserver',class {
      constructor(callback: (entries: IntersectionObserverEntry[])=>void){observeEntry=callback}
      observe(){} disconnect(){disconnect()}
    })
    try{
      const {result,unmount}=renderHook(()=>useNativeVisualRest(ref))
      await act(async()=>observeEntry?.([{target:element,isIntersecting:false} as IntersectionObserverEntry]))
      expect(result.current).toBe(true)
      await act(async()=>observeEntry?.([{target:element,isIntersecting:true} as IntersectionObserverEntry]))
      expect(result.current).toBe(false)
      unmount()
      expect(disconnect).toHaveBeenCalledOnce()
    }finally{vi.unstubAllGlobals()}
  })
  it('relays only the native boolean to the already owned opaque frame',async()=>{
    vi.spyOn(document,'hidden','get').mockReturnValue(false)
    const postMessage=vi.fn()
    const frame={current:{contentWindow:{postMessage}} as unknown as HTMLIFrameElement}
    const {result}=renderHook(()=>useRestingFrame(frame))
    expect(postMessage).toHaveBeenLastCalledWith({type:'centraldark:visual-rest',paused:false},'*')
    await act(async()=>{document.documentElement.setAttribute(attr,'');await Promise.resolve()})
    expect(postMessage).toHaveBeenLastCalledWith({type:'centraldark:visual-rest',paused:true},'*')
    await act(async()=>{document.documentElement.removeAttribute(attr);await Promise.resolve()})
    expect(postMessage).toHaveBeenLastCalledWith({type:'centraldark:visual-rest',paused:false},'*')
    result.current()
    expect(postMessage).toHaveBeenLastCalledWith({type:'centraldark:visual-rest',paused:false},'*')
  })
})
