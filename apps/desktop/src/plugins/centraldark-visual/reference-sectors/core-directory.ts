export type CoreDirectory = 'docs/BRAIN' | 'apps/modulos/graph-panel'
export function coreDirectory(hermesRoot: unknown, relative: CoreDirectory): string {
  if (typeof hermesRoot !== 'string' || !hermesRoot.trim()) {
    return ''
  }
  const absolute = hermesRoot.replace(/\\/g, '/')
  if (!/^(?:[A-Za-z]:\/|\/)/.test(absolute)) {
    return ''
  }
  const root = absolute.replace(/\/+$/, '')
  if (!/^(?:[A-Za-z]:\/|\/)/.test(root + '/') || root.split('/').some(part => part === '..' || part === '.')) {
    return ''
  }
  return root + '/CentralDark-Core/' + relative
}
