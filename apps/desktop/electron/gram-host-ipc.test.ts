import path from 'node:path'
import { describe, expect, it, vi } from 'vitest'

vi.mock('electron', () => ({ app: {}, BrowserWindow: {}, ipcMain: {} }))
import { resolveGramBridgePath } from './gram-host-ipc'

describe('GramHost bridge resource resolution', () => {
  const dev = { packaged: false, resourcesPath: 'resources', appPath: 'desktop', bundleDir: 'dist' }
  const source = path.join('desktop', 'electron', 'gram-host-bridge.ps1')
  const sibling = path.join('dist', 'gram-host-bridge.ps1')
  const resource = path.join('resources', 'gram-host-bridge.ps1')
  it('uses the source owner in DEV even if a bundle sibling exists', () => {
    expect(resolveGramBridgePath(dev, () => true)).toBe(source)
  })
  it('keeps the DEV bundle-sibling fallback', () => {
    expect(resolveGramBridgePath(dev, p => p === sibling)).toBe(sibling)
  })
  it('uses the physical extraResource when packaged', () => {
    expect(resolveGramBridgePath({ ...dev, packaged: true }, () => true)).toBe(resource)
  })
  it('does not fall back to a source or ASAR path in a packaged build', () => {
    expect(() => resolveGramBridgePath({ ...dev, packaged: true }, p => p === source || p === sibling)).toThrow('packaged resource')
  })
  it('reports a missing DEV script before spawning PowerShell', () => {
    expect(() => resolveGramBridgePath(dev, () => false)).toThrow('DEV source')
  })
})
