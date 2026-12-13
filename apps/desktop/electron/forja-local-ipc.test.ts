import type { IpcMain, IpcMainInvokeEvent } from 'electron'
import { describe, expect, it } from 'vitest'

import { registerForjaIpc, resolveForjaCheckout } from './forja-local-ipc'

function fixture(trusted: boolean) {
  const handlers = new Map<string, (event: IpcMainInvokeEvent, ...args: unknown[]) => Promise<unknown>>()
  const ipc = { handle: (channel: string, handler: (event: IpcMainInvokeEvent, ...args: unknown[]) => Promise<unknown>) => {
    handlers.set(channel, handler)
  } } as unknown as IpcMain
  registerForjaIpc(ipc, () => trusted)
  return (channel: string, ...args: unknown[]) => handlers.get(channel)!({} as IpcMainInvokeEvent, ...args)
}

describe('Forja embedded IPC boundary', () => {
  it('does not expose local checkout or command execution to an untrusted renderer', async () => {
    const invoke = fixture(false)
    await expect(invoke('centraldark:forja:info')).rejects.toThrow('não autorizado')
    await expect(invoke('centraldark:forja:plan')).rejects.toThrow('não autorizado')
    await expect(invoke('centraldark:forja:section', 1)).rejects.toThrow('não autorizado')
  })

  it('rejects invalid section identifiers and actions requiring confirmation', async () => {
    const invoke = fixture(true)
    for (const section of [0, 7, 15, 17, 999, -1, 1.5, '1', '1; echo nope', null, {}]) {
      await expect(invoke('centraldark:forja:section', section)).rejects.toThrow('Seção inválida')
    }
  })
})

describe('Forja checkout discovery', () => {
  const home='/home/forja', dev=home+'/CentralDark-DEV', legacy=home+'/.hermes/hermes-agent', sha='a'.repeat(40)
  function runner(roots:string[], dirty=false, wrongOrigin=false, missing=false) {
    return async (args:string[]) => {
      const pass=(output='')=>({exit_code:0,output})
      const fail=()=>({exit_code:1,output:''})
      if(args[0]==='sh')return pass(home)
      if(args[0]==='test')return missing?fail():pass()
      if(args[0]!=='git'||!roots.includes(args[2]!))return fail()
      if(args[3]==='remote')return pass(wrongOrigin?'https://github.com/other/project':'https://github.com/ServerVpss/CentralDark.git')
      if(args[3]==='diff')return dirty?fail():pass()
      if(args[4]==='--show-toplevel')return pass(args[2])
      if(args[4]==='HEAD')return pass(sha)
      return fail()
    }
  }
  it('reuses the existing native DEV checkout when the legacy path is absent',async()=>{
    await expect(resolveForjaCheckout(runner([dev]))).resolves.toEqual({root:dev,head:sha})
  })
  it('preserves a configured root and does not silently substitute it',async()=>{
    await expect(resolveForjaCheckout(runner([dev]),legacy)).rejects.toThrow()
  })
  it('requires explicit selection when two verified checkouts exist',async()=>{
    await expect(resolveForjaCheckout(runner([dev,legacy]))).rejects.toThrow('Mais de um checkout')
  })
  it('never accepts dirty owners, wrong origin, missing files or unexpected HEAD',async()=>{
    await expect(resolveForjaCheckout(runner([dev],true))).rejects.toThrow()
    await expect(resolveForjaCheckout(runner([dev],false,true))).rejects.toThrow()
    await expect(resolveForjaCheckout(runner([dev],false,false,true))).rejects.toThrow()
    await expect(resolveForjaCheckout(runner([dev]),undefined,'b'.repeat(40))).rejects.toThrow()
  })
})
