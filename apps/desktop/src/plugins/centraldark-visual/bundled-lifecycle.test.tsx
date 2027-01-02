/* #OBSERVACOES#
 * @owner: desktop-plugin-sdk
 * @doc_ref: apps/desktop/src/plugins/centraldark-visual/README.md
 * @last_updated: 2027-01-02T10:10:00.493Z
 * @escopo: Isolamento da casca e contratos genéricos do host
 * @implementado: ON/OFF/ON exige zero preview de mascote retirado.
 * @pendente: Título/bandeja, release e gates integrais não homologados.
 * @estado: revisão do recorte comprovado; candidato local, sem publicação.
 * @next_cursor: concluir regressão e conferir checkpoint HERMES-CORE.
 */
import { act, cleanup } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { discoverBundledPlugins } from '@/contrib/plugins'
import { $pluginDecisions, $pluginRecords, setPluginEnabled } from '@/contrib/plugins-store'
import { registry } from '@/contrib/registry'
import { registeredLocaleMeta } from '@/i18n/registry'

import plugin from './plugin'

vi.mock('@/contrib/runtime-loader', () => ({ watchRuntimePlugins: vi.fn() }))

const source = 'plugin:centraldark-visual'
const areas = ['app.overlays', 'app.mainOverlays', 'sidebarNav.layout', 'library.tabs',
  'appearance.defaults', 'visual.icons', 'routes', 'sidebar.nav']
const owned = (area: string) => registry.getArea(area).filter(entry => entry.source === source).map(entry => entry.id)
// Bundled plugin styles are installed globally, not inside a rendered component.
const stylePayload = () => Array.from(window.document.querySelectorAll('style[data-centraldark-visual-style]'), node => node.textContent)

afterEach(async () => {
  await setPluginEnabled(plugin.id, false)
  cleanup()
})

describe('the shipped visual plugin uses the native bundled loader', () => {
  it('registers by default, removes every visual contribution on off and restores on again', async () => {
    $pluginDecisions.set({})
    expect(plugin.defaultEnabled).toBe(true)
    discoverBundledPlugins()
    expect($pluginRecords.get()[plugin.id]?.status).toBe('loaded')

    const baseline = Object.fromEntries(areas.map(area => [area, owned(area)]))
    expect(baseline['app.overlays']).toHaveLength(1)
    expect(baseline['app.mainOverlays']).toHaveLength(0)
    expect(baseline['sidebarNav.layout']).toHaveLength(1)
    expect(baseline['library.tabs']).toHaveLength(1)
    expect(baseline['appearance.defaults']).toHaveLength(1)
    expect(baseline['visual.icons']).toHaveLength(1)
    expect(baseline.routes.length).toBeGreaterThan(5)
    const cssBefore = stylePayload()
    expect(cssBefore.length).toBeGreaterThan(10)
    expect(registeredLocaleMeta('pt-br').some(meta => meta.source === source)).toBe(true)

    await act(async () => { await setPluginEnabled(plugin.id, false) })
    expect($pluginRecords.get()[plugin.id]?.status).toBe('disabled')
    for (const area of areas) {expect(owned(area)).toEqual([])}
    expect(stylePayload()).toEqual([])
    expect(registeredLocaleMeta('pt-br').some(meta => meta.source === source)).toBe(false)

    await act(async () => { await setPluginEnabled(plugin.id, true) })
    expect($pluginRecords.get()[plugin.id]?.status).toBe('loaded')
    expect(Object.fromEntries(areas.map(area => [area, owned(area)]))).toEqual(baseline)
    expect(stylePayload()).toEqual(cssBefore)
    expect(registeredLocaleMeta('pt-br').some(meta => meta.source === source)).toBe(true)
  })
})
