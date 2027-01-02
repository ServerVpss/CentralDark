import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { beforeAll, describe, expect, it, vi } from 'vitest'

import { BridgePage } from './bridge-page'
import { parseSystemStats, systemStatsRows } from './system-stats'

beforeAll(() => {
  Object.defineProperty(window, 'matchMedia', {
    configurable: true,
    value: () => ({ matches: true, addEventListener: vi.fn(), removeEventListener: vi.fn() })
  })
})

describe('local system stats presentation', () => {
  it('keeps zero and partial fields without inventing disks or GPU', () => {
    expect(systemStatsRows(parseSystemStats({ cpu_percent: 0, memory: { percent: 0 }, uptime_seconds: 0 }))).toEqual([
      ['CPU', '0%', 0],
      ['Memória RAM', '0%', 0],
      ['Sistema · tempo ligado', '0 h']
    ])
    expect(systemStatsRows(parseSystemStats({}))).toEqual([])
    expect(() => parseSystemStats(null)).toThrow()
    expect(
      systemStatsRows(parseSystemStats({ memory: { used: 2 ** 30 }, disk: { total: 2 ** 30, percent: 300 } }))
    ).toEqual([
      ['Memória RAM', '1 GiB usados', undefined],
      ['Disco HERMES_HOME', '1 GiB total', undefined]
    ])
    expect(systemStatsRows(parseSystemStats({ memory: { used: 1.5 * 2 ** 30 } }))).toEqual([
      ['Memória RAM', '1,5 GiB usados', undefined]
    ])
    expect(parseSystemStats({ hostname: { fake: true }, platform: ['fake'], os: 7, os_release: false })).toMatchObject({
      hostname: undefined,
      platform: undefined,
      os: undefined,
      os_release: undefined
    })
  })

  it('renders invalid identity fields without crashing the card', async () => {
    render(
      <BridgePage readStats={() => Promise.resolve({ hostname: { fake: true }, platform: ['fake'], cpu_percent: 0 })} />
    )
    expect(await screen.findByText('0%')).toBeTruthy()
    expect(screen.getByText('Identidade não verificada')).toBeTruthy()
  })

  it('clears a previous measurement when refresh fails', async () => {
    const readStats = vi.fn().mockResolvedValueOnce({ cpu_percent: 23 }).mockRejectedValueOnce(new Error('offline'))
    render(<BridgePage readStats={readStats} />)
    expect(await screen.findByText('23%')).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: 'Atualizar' }))
    await waitFor(() => expect(screen.getAllByText('Leitura local indisponível').length).toBeGreaterThan(0))
    expect(screen.queryByText('23%')).toBeNull()
  })

  it('ignores a response from an unmounted page', async () => {
    let resolve!: (value: unknown) => void
    const readStats = vi.fn(
      () =>
        new Promise<unknown>(done => {
          resolve = done
        })
    )
    const first = render(<BridgePage readStats={readStats} />)
    await waitFor(() => expect(readStats).toHaveBeenCalledTimes(1))
    first.unmount()
    const second = render(<BridgePage readStats={() => Promise.resolve({ cpu_percent: 0 })} />)
    resolve({ cpu_percent: 99 })
    expect(await screen.findByText('0%')).toBeTruthy()
    expect(screen.queryByText('99%')).toBeNull()
    second.unmount()
  })

  it('opens only explicitly bound native destinations and preserves authorization gates', () => {
    const onOpenOs = vi.fn(),
      onOpenLibrary = vi.fn(),
      onOpenRecords = vi.fn()
    render(<BridgePage onOpenLibrary={onOpenLibrary} onOpenOs={onOpenOs} onOpenRecords={onOpenRecords} />)
    fireEvent.click(screen.getByRole('button', { name: /Abrir CENTRALDARK/ }))
    fireEvent.click(screen.getByRole('button', { name: /Catálogo e receitas/ }))
    fireEvent.click(screen.getByRole('button', { name: /Missões e registros/ }))
    expect(onOpenOs).toHaveBeenCalledTimes(1)
    expect(onOpenLibrary).toHaveBeenCalledTimes(1)
    expect(onOpenRecords).toHaveBeenCalledTimes(1)
    expect(screen.getByRole('button', { name: /Dispositivos e atendimento/ }).hasAttribute('disabled')).toBe(true)
    expect(screen.getByRole('button', { name: /Vincular dispositivo/ }).hasAttribute('disabled')).toBe(true)
  })

  it('keeps 14 reference metric menus and reports unavailable data without fabricating values', () => {
    render(<BridgePage />)
    const groups = screen.getAllByRole('group', { name: /Detalhes de/ })
    expect(groups.map(group => group.querySelectorAll('button').length)).toEqual([4, 5, 5])
    const gpu = screen.getByRole('button', { name: 'GPU' })
    fireEvent.click(gpu)
    expect(gpu.getAttribute('aria-expanded')).toBe('true')
    expect(screen.getByText('Sem medição disponível para GPU neste destino.')).toBeTruthy()
    fireEvent.click(gpu)
    expect(gpu.getAttribute('aria-expanded')).toBe('false')
  })
})
