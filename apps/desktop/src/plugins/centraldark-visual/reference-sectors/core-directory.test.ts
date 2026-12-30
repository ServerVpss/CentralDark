import { describe, expect, it } from 'vitest'

import { coreDirectory } from './core-directory'
describe('CentralDark repository directories', () => {
  it('uses the current Windows install, including spaces', () => {
    expect(coreDirectory('F:\\Central Dark\\', 'docs/BRAIN')).toBe('F:/Central Dark/CentralDark-Core/docs/BRAIN')
  })
  it('uses the current Linux install', () => {
    expect(coreDirectory('/opt/centraldark', 'apps/modulos/graph-panel')).toBe(
      '/opt/centraldark/CentralDark-Core/apps/modulos/graph-panel'
    )
  })
  it('does not guess a machine or accept a relative install', () => {
    expect(coreDirectory('', 'docs/BRAIN')).toBe('')
    expect(coreDirectory('../repo', 'docs/BRAIN')).toBe('')
    expect(coreDirectory('F:', 'docs/BRAIN')).toBe('')
    expect(coreDirectory('F:/repo/../other', 'docs/BRAIN')).toBe('')
  })
})
