import { describe, expect, it } from 'vitest'

import { createFlowDraft } from './draft-model'
import { COCKPIT_WORKSPACE_STORAGE_KEY, readWorkspaceFlowDraft, writeWorkspaceFlowDraft } from './workspace-flow-draft'

describe('rascunho do fluxo no workspace existente', () => {
  it('preserva campos antigos e outras entradas ao salvar o fluxo', () => {
    const storage = new Map<string, string>([
      [
        COCKPIT_WORKSPACE_STORAGE_KEY,
        JSON.stringify({ notes: { geral: 'nota' }, haloOn: true, flowDrafts: { outro: { version: 1 } } })
      ]
    ])
    const adapter = {
      getItem: (key: string) => storage.get(key) ?? null,
      setItem: (key: string, value: string) => storage.set(key, value)
    }
    const draft = createFlowDraft()
    writeWorkspaceFlowDraft(adapter, draft)
    const saved = JSON.parse(storage.get(COCKPIT_WORKSPACE_STORAGE_KEY) || '{}') as Record<string, unknown>
    expect(saved.notes).toEqual({ geral: 'nota' })
    expect(saved.haloOn).toBe(true)
    expect(saved.flowDrafts).toEqual({ outro: { version: 1 }, 'agent-mode': draft })
    expect(readWorkspaceFlowDraft(adapter)).toEqual(draft)
  })
})
