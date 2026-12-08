import { execFile } from 'node:child_process'
import type { IpcMain, IpcMainInvokeEvent } from 'electron'
import { collectInfrastructureTelemetry } from './infrastructure-telemetry'

// The renderer supplies only section numbers. The existing Core owns every operation.
const sections = new Set([1, 2, 3, 4, 5, 6, 8, 9, 10, 11, 12, 13, 14, 16])
const distro = process.env.CENTRALDARK_FORJA_DISTRO || 'openKylin'
const configuredRoot = process.env.CENTRALDARK_FORJA_CHECKOUT
const expectedHead = process.env.CENTRALDARK_FORJA_EXPECTED_HEAD
const scope = [
  'scripts/install.sh', 'CentralDark-Core/install.sh',
  'CentralDark-Core/scripts/centraldark-inventory-reconcile.sh',
  'CentralDark-Core/scripts/installer/centraldark-installer-deterministic-beta1.sh',
  'CentralDark-Core/scripts/installer/centraldark-semaforo-linux.sh',
  'CentralDark-Core/scripts/installer/full-package.manifest.json'
]
let busy = false
type Result = { exit_code: number | null; output: string }

function execute(args: string[]): Promise<Result> {
  if (process.platform !== 'win32' && process.platform !== 'linux') {
    return Promise.reject(new Error('Forja local requer Linux ou WSL.'))
  }
  const windows = process.platform === 'win32'
  return new Promise(resolve => {
    execFile(windows ? 'wsl.exe' : args[0]!,
      windows ? ['-d', distro, '--exec', ...args] : args.slice(1),
      { windowsHide: true, encoding: 'utf8', timeout: 120000, maxBuffer: 1024 * 1024 },
      (err, stdout, stderr) => resolve({
        exit_code: err ? (typeof err.code === 'number' ? err.code : null) : 0,
        output: (stdout || '') + (stderr || '') || (err ? 'Falha de execução do Core.' : '')
      }))
  })
}
async function verifyCandidate(candidate: string, execute: (args: string[]) => Promise<Result>, expectedHead?: string) {
  if (!candidate.startsWith('/') || /[\r\n\0]/.test(candidate)) throw new Error('Configure o checkout Linux da Forja.')
  const rootResult = await execute(['git', '-C', candidate, 'rev-parse', '--show-toplevel'])
  const root = rootResult.output.trim()
  if (rootResult.exit_code !== 0 || root !== candidate) throw new Error('Checkout Forja indisponível ou divergente.')
  const remote = await execute(['git', '-C', root, 'remote', 'get-url', 'origin'])
  if (remote.exit_code !== 0 || !/^(?:https:\/\/github\.com\/|git@github\.com:|ssh:\/\/git@github\.com\/)ServerVpss\/CentralDark(?:\.git)?$/i.test(remote.output.trim())) {
    throw new Error('Origem do Core não confirmada.')
  }
  const git = await execute(['git', '-C', root, 'rev-parse', 'HEAD'])
  const head = git.output.trim()
  if (git.exit_code !== 0 || !/^[0-9a-f]{40}$/.test(head) || (expectedHead && expectedHead !== head)) throw new Error('Revisão Forja divergente.')
  const clean = await execute(['git', '-C', root, 'diff', '--quiet', 'HEAD', '--', ...scope])
  if (clean.exit_code !== 0) throw new Error('Arquivos do instalador divergentes do checkout.')
  for (const path of scope) {
    if ((await execute(['test', '-f', root + '/' + path])).exit_code !== 0) throw new Error('Owner Forja indisponível.')
  }
  return { root, head }
}


export async function resolveForjaCheckout(execute: (args: string[]) => Promise<Result>, configuredRoot?: string, expectedHead?: string) {
  if (configuredRoot !== undefined) return verifyCandidate(configuredRoot, execute, expectedHead)
  const home = await execute(['sh', '-c', 'printf "%s" "$HOME"'])
  const base = home.output.trim()
  if (home.exit_code !== 0 || !base.startsWith('/') || /[\r\n\0]/.test(base)) throw new Error('HOME Linux indisponivel.')
  const roots = [base + '/.hermes/hermes-agent', base + '/CentralDark-DEV', base + '/CentralDark']
  const valid: {root:string;head:string}[] = []
  const reasons: string[] = []
  for (const root of roots) {
    try { valid.push(await verifyCandidate(root, execute, expectedHead)) }
    catch (error) { reasons.push(root + ': ' + (error instanceof Error ? error.message : 'indisponivel')) }
  }
  if (valid.length === 1) return valid[0]!
  if (valid.length > 1) throw new Error('Mais de um checkout Forja valido; configure CENTRALDARK_FORJA_CHECKOUT.')
  throw new Error('Nenhum checkout Forja verificado. ' + reasons.join(' | '))
}
async function verify() { return resolveForjaCheckout(execute, configuredRoot, expectedHead) }

async function owner(args: string[]) {
  if (busy) throw new Error('Outra consulta Forja em curso.')
  busy = true
  try {
    const { root, head } = await verify()
    const result = await execute(['env', 'CENTRALDARK_REPO=' + root, 'CD_FORCE_COLOR=0', 'bash', root + '/scripts/install.sh', '--centraldark', ...args])
    console.info('[centraldark-forja] owner=' + head + ' route=' + args.join(' ') + ' exit=' + result.exit_code)
    return result
  } finally { busy = false }
}
export function registerForjaIpc(ipcMain: IpcMain, trusted: (event: IpcMainInvokeEvent) => boolean) {
  const check = (event: IpcMainInvokeEvent) => {
    if (!trusted(event)) throw new Error('Renderer não autorizado.')
  }
  ipcMain.handle('centraldark:infra:telemetry', async event => { check(event); return collectInfrastructureTelemetry() })
  ipcMain.handle('centraldark:forja:info', async event => { check(event); return (await verify()).root })
  ipcMain.handle('centraldark:forja:section', async (event, section: unknown) => {
    check(event)
    if (typeof section !== 'number' || !Number.isInteger(section) || !sections.has(section)) throw new Error('Seção inválida ou não disponível em modo de consulta.')
    return owner(['--inventory-section', String(section)])
  })
  ipcMain.handle('centraldark:forja:plan', async event => { check(event); return owner(['--forja-deps-plan']) })
}
