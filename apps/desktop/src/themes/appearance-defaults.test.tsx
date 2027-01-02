/* #OBSERVACOES#
 * @owner: desktop-appearance-i18n
 * @doc_ref: apps/desktop/src/plugins/centraldark-visual/README.md
 * @last_updated: 2027-01-02T09:38:14.425Z
 * @escopo: Aparência e idioma por contribuição nativa
 * @implementado: Defaults reversíveis e escolhas explícitas preservadas.
 * @pendente: Título/bandeja e regressão integral do produto.
 * @estado: revisão do recorte comprovado; candidato local, sem publicação.
 * @next_cursor: concluir regressão e conferir checkpoint HERMES-CORE.
 */
import { act, cleanup, render } from '@testing-library/react'
import { afterEach, beforeEach, expect, it } from 'vitest'

import { registry } from '@/contrib/registry'
import { $shellChoice } from '@/store/shell-variant'

import { APPEARANCE_DEFAULTS_AREA } from './appearance-defaults'
import { $backendProfileSkins, __resetBackendSkinSync } from './backend-sync'
import { type ThemeContextValue, ThemeProvider, useTheme } from './context'

let current: ThemeContextValue | null = null
let dispose: (() => void) | undefined

function Probe() {
  current = useTheme()
  return null
}

function mount() {
  render(
    <ThemeProvider>
      <Probe />
    </ThemeProvider>
  )
}

function enable() {
  dispose = registry.register({
    id: 'test-default',
    area: APPEARANCE_DEFAULTS_AREA,
    data: { skin: 'noir', mode: 'dark' }
  })
}

beforeEach(() => {
  window.localStorage.clear()
  $shellChoice.set(false)
  __resetBackendSkinSync()
})

afterEach(() => {
  cleanup()
  dispose?.()
  dispose = undefined
  __resetBackendSkinSync()
  $shellChoice.set(null)
  current = null
})

it('uses defaults while enabled and restores native appearance, without saving either', () => {
  mount()
  expect(current?.themeName).toBe('nous')
  expect(current?.mode).toBe('system')
  act(enable)
  expect(current?.themeName).toBe('noir')
  expect(current?.mode).toBe('dark')
  act(() => dispose?.())
  expect(current?.themeName).toBe('nous')
  expect(current?.mode).toBe('system')
  act(enable)
  expect(current?.themeName).toBe('noir')
  expect(window.localStorage.getItem('hermes-desktop-theme-v2')).toBeNull()
  expect(window.localStorage.getItem('hermes-desktop-mode-v1')).toBeNull()
})

it('preserves saved picks across a plugin lifecycle', () => {
  window.localStorage.setItem('hermes-desktop-theme-v2', 'everforest')
  window.localStorage.setItem('hermes-desktop-mode-v1', 'light')
  enable()
  mount()
  expect(current?.themeName).toBe('everforest')
  expect(current?.mode).toBe('light')
  act(() => dispose?.())
  expect(current?.themeName).toBe('everforest')
  expect(current?.mode).toBe('light')
})

it('does not replace a backend skin with a contributed fallback', () => {
  $backendProfileSkins.set({ default: 'mono' })
  enable()
  mount()
  expect(current?.themeName).toBe('mono')
})
