import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { useEffect } from 'react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { hermesApi } from '@/api/client'
import type * as ApiClient from '@/api/client'

import { LocalStatsRoute } from './local-stats-route'

vi.mock('@/api/client', async importOriginal => ({
  ...(await importOriginal<typeof ApiClient>()),
  hermesApi: vi.fn().mockResolvedValue({ cpu_percent: 0 })
}))

describe('local stats route ownership', () => {
  beforeEach(() => vi.clearAllMocks())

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
    const props = {
      routeKey: 'plugin:centraldark-visual:centraldark-visual:page',
      path: '/sala-de-controle',
      render: contribution
    }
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

  it('does not inject into another owner at the same path', () => {
    const contribution = () => <ProbeOwner />
    function ProbeOwner({ readStats }: { readStats?: () => Promise<unknown> }) {
      return <button type="button">{readStats ? 'bound' : 'plain'}</button>
    }
    render(<LocalStatsRoute path="/sala-de-controle" render={contribution} routeKey="plugin:other:page" />)
    expect(screen.getByText('plain')).toBeTruthy()
    expect(hermesApi).not.toHaveBeenCalled()
  })
})
