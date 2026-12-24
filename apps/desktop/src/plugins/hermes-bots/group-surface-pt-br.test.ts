import { isRecord } from '@hermes/shared/i18n'
import { describe, expect, it } from 'vitest'

import { registerPluginLocales, translatePlugin } from '@/i18n/plugin-i18n'

import { GROUP_SURFACE_PT_BR } from './group-surface-pt-br'
import { BOTS_LOCALES } from './i18n'
import { BOTS_REDESIGN_WORDING } from './redesign-wording'

describe('Portuguese group-chat copy', () => {
  it('covers every English group key with the same value kind', () => {
    const english = BOTS_LOCALES.en

    if (!isRecord(english) || !isRecord(english.group)) {
      throw new Error('The plugin English group catalog is required')
    }

    expect(Object.keys(GROUP_SURFACE_PT_BR.group).sort()).toEqual(Object.keys(english.group).sort())

    for (const [key, value] of Object.entries(GROUP_SURFACE_PT_BR.group)) {
      expect(typeof value, key).toBe(typeof english.group[key])
    }
  })

  it('resolves Portuguese group copy in both shells and English for other plugin surfaces', () => {
    const id = 'hermes-bots-pt-br-test'
    const dispose = registerPluginLocales(id, BOTS_LOCALES, { redesign: BOTS_REDESIGN_WORDING })
    const shells: Array<'classic' | 'redesign'> = ['classic', 'redesign']

    try {
      for (const shell of shells) {
        expect(translatePlugin(id, 'pt-br', 'group.newTitle', [], shell)).toBe('Novo grupo de conversa')
        expect(translatePlugin(id, 'pt-br', 'editor.name', [], shell)).toBe(
          translatePlugin(id, 'en', 'editor.name', [], shell)
        )
        expect(translatePlugin(id, 'pt-br', 'editor.name', [], shell)).not.toBe('editor.name')
        expect(translatePlugin(id, 'pt-br', 'missing.path', [], shell)).toBe('missing.path')
      }
    } finally {
      dispose()
    }
  })

  it('keeps user names, counts, optional detail and command syntax intact', () => {
    const group = GROUP_SURFACE_PT_BR.group

    expect(group.replyCount(1)).toBe('1 resposta')
    expect(group.replyCount(2)).toBe('2 respostas')
    expect(group.compressDone('My Bot', 1, '')).toBe('1 sessão de conversa em grupo compactada para My Bot')
    expect(group.compressDone('My Bot', 2, '42 → 7')).toContain('My Bot — 42 → 7')
    expect(group.nameTaken('Research English')).toContain('“Research English”')
    expect(group.holdReleaseHint).toContain('@all resume')
    expect(group.newThreadPlaceholder('Research English')).toContain('(@name')
    expect(group.newThreadPlaceholder('Research English')).toContain('@everyone')
  })
})
