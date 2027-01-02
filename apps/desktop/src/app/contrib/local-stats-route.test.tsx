/* #OBSERVACOES#
 * @owner: desktop-local-stats
 * @doc_ref: apps/desktop/src/plugins/centraldark-visual/README.md
 * @last_updated: 2027-01-02T09:38:14.425Z
 * @escopo: Leitura local passiva da Sala de Controle
 * @implementado: CPU, RAM e disco do alvo local; sem inferir telemetria remota.
 * @pendente: Forja/Contabo e controles não ligados ao Gateway.
 * @estado: revisão do recorte comprovado; candidato local, sem publicação.
 * @next_cursor: concluir regressão e conferir checkpoint HERMES-CORE.
 */
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { useEffect } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { hermesApi } from '@/api/client'
import type * as ApiClient from '@/api/client'
import { $pluginRecords, type PluginRecord } from '@/contrib/plugins-store'

import { LocalStatsRoute } from './local-stats-route'

vi.mock('@/api/client', async importOriginal => ({
  ...(await importOriginal<typeof ApiClient>()),
  hermesApi: vi.fn().mockResolvedValue({ cpu_percent: 0 })
}))

const bundled: PluginRecord = {
  id: 'metrics',
  name: 'Metrics',
  kind: 'bundled',
  status: 'loaded',
  capabilities: ['system.localStats']
}
const source = 'plugin:metrics'

function ProbeOwner({ readStats }: { readStats?: () => Promise<unknown> }) {
  return <button type="button">{readStats ? 'bound' : 'plain'}</button>
}

describe('local stats route ownership', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    $pluginRecords.set({ metrics: bundled })
  })
  afterEach(() => {
    cleanup()
    $pluginRecords.set({})
  })

  it('keeps the contributed component mounted across host rerenders', async () => {
    let mounts = 0
    function Probe({ readStats }: { readStats?: () => Promise<unknown> }) {
      useEffect(() => {
        mounts += 1
      }, [])
      return (
        <button
          onClick={() => {
            void readStats?.()
          }}
          type="button"
        >
          {readStats ? 'bound' : 'plain'}
        </button>
      )
    }
    const contribution = () => <Probe />
    const props = { localStats: true as const, source, render: contribution }
    const page = render(<LocalStatsRoute {...props} />)
    fireEvent.click(screen.getByText('bound'))
    await waitFor(() =>
      expect(hermesApi).toHaveBeenCalledWith({
        path: '/api/system/stats',
        method: 'GET',
        connectionId: 'local',
        passive: true
      })
    )
    page.rerender(<LocalStatsRoute {...props} />)
    expect(mounts).toBe(1)
    expect(hermesApi).toHaveBeenCalledTimes(1)
  })

  it.each([
    { owner: 'plugin:other', request: true as const, record: bundled },
    { owner: source, request: undefined, record: bundled },
    { owner: source, request: true as const, record: { ...bundled, kind: 'disk' as const } },
    { owner: source, request: true as const, record: { ...bundled, capabilities: [] } },
    { owner: source, request: true as const, record: { ...bundled, status: 'disabled' as const } }
  ])('refuses unentitled routes: %o', ({ owner, request, record }) => {
    $pluginRecords.set({ metrics: record })
    render(<LocalStatsRoute localStats={request} render={() => <ProbeOwner />} source={owner} />)
    expect(screen.getByText('plain')).toBeTruthy()
    expect(hermesApi).not.toHaveBeenCalled()
  })

  it('revokes captured read callbacks on disable, and restores the binding on reactivation', async () => {
    let captured: (() => Promise<unknown>) | undefined
    function Probe({ readStats }: { readStats?: () => Promise<unknown> }) {
      useEffect(() => {
        if (readStats) {
          captured = readStats
        }
      }, [readStats])
      return <ProbeOwner readStats={readStats} />
    }
    render(<LocalStatsRoute localStats render={() => <Probe />} source={source} />)
    expect(screen.getByText('bound')).toBeTruthy()
    expect(captured).toBeTypeOf('function')
    await act(async () => $pluginRecords.set({ metrics: { ...bundled, status: 'disabled' } }))
    expect(screen.getByText('plain')).toBeTruthy()
    await expect(captured!()).rejects.toThrow('capability unavailable')
    expect(hermesApi).not.toHaveBeenCalled()
    await act(async () => $pluginRecords.set({ metrics: bundled }))
    expect(screen.getByText('bound')).toBeTruthy()
    await expect(captured!()).resolves.toEqual({ cpu_percent: 0 })
  })
})
