import type { IpcMain, IpcMainInvokeEvent } from 'electron'
import { describe, expect, it } from 'vitest'

import { registerForjaIpc } from './forja-local-ipc'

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
