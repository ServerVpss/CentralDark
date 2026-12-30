import { beforeEach, expect, it, vi } from 'vitest'

import { openOrganogramDraft } from './organogram-draft'

const state = vi.hoisted(() => ({
  request: 0,
  readDraft: vi.fn<() => Promise<{ text: string }>>(),
  writeDraft: vi.fn<(scopes: string[], text: string) => Promise<boolean>>()
}))

vi.mock('@/app/chat/composer/focus', () => ({
  getVisibleComposerSurfaceId: () => 'fresh-composer',
  requestComposerGetDraft: state.readDraft,
  requestComposerSetDraft: state.writeDraft
}))
vi.mock('@/app/chat/sidebar/simplified-new-session-model', () => ({
  startSimplifiedAgentSession: () => {
    state.request += 1
  }
}))
vi.mock('@/store/composer', () => ({ freshDraftScope: () => 'fresh-draft' }))
vi.mock('@/store/notifications', () => ({ notify: vi.fn() }))
vi.mock('@/store/profile', () => ({
  $freshSessionRequest: { get: () => state.request },
  freshSessionServed: async () => {}
}))
vi.mock('@/store/session', () => ({
  $activeSessionId: { get: () => null },
  $selectedStoredSessionId: { get: () => null }
}))

const owner = { connectionId: 'local', profile: 'default' }

beforeEach(() => {
  state.request = 0
  state.readDraft.mockReset()
  state.writeDraft.mockReset()
})

it('writes and verifies only the new session draft', async () => {
  state.readDraft.mockResolvedValueOnce({ text: '' }).mockResolvedValueOnce({ text: 'Revisar missão' })
  state.writeDraft.mockResolvedValueOnce(true)
  const opened = vi.fn()

  await expect(openOrganogramDraft(owner, 'Revisar missão', opened)).resolves.toBe(true)
  expect(opened).toHaveBeenCalledOnce()
  expect(state.writeDraft).toHaveBeenCalledExactlyOnceWith(['fresh-draft'], 'Revisar missão')
})

it('leaves a nonempty draft intact', async () => {
  state.readDraft.mockResolvedValueOnce({ text: 'Texto do usuário' })

  await expect(openOrganogramDraft(owner, 'Revisar missão', vi.fn())).resolves.toBe(false)
  expect(state.writeDraft).not.toHaveBeenCalled()
})

it('drops a stale response when the active draft changes', async () => {
  state.readDraft.mockImplementationOnce(async () => {
    state.request += 1

    return { text: '' }
  })

  await expect(openOrganogramDraft(owner, 'Revisar missão', vi.fn())).resolves.toBe(false)
  expect(state.writeDraft).not.toHaveBeenCalled()
})
