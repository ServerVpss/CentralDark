import { execFile } from 'node:child_process'
import { existsSync } from 'node:fs'
import { homedir } from 'node:os'
import { join } from 'node:path'
import type { Plugin } from 'vite'
import { RELEASE_SOURCES, parseReleases } from '../../../CentralDark-Core/apps/instinto-superior/src/lib/release-catalog'

// Reuse the existing public catalog transport in both local DEV surfaces.
// Only the five allowlisted public sources; no token, arbitrary URL, or mutation.
export function publicReleaseFeed(): Plugin {
  return {
    name: 'centraldark-release-feed-dev',
    apply: 'serve',
    configureServer(server) {
      const cache = new Map<string, { expires: number; pending: Promise<string> }>()
      const installedGh = process.platform === 'win32'
        ? join(process.env.ProgramFiles ?? 'C:\\Program Files', 'GitHub CLI', 'gh.exe')
        : join(homedir(), '.local', 'bin', 'gh')
      const ghExecutable = existsSync(installedGh) ? installedGh : 'gh'
      const gh = (args: string[]) => new Promise<string>((resolve, reject) => {
        execFile(ghExecutable, args, { windowsHide: true, timeout: 6500, maxBuffer: 512 * 1024 },
          (error, stdout) => error ? reject(new Error('Release source unavailable')) : resolve(stdout))
      })
      const load = (repo: string) => {
        const cached = cache.get(repo)
        if (cached && cached.expires > Date.now()) return cached.pending
        const pending = (async () => {
          // Preserve the original anonymous public-catalog boundary.
          const visibility = await gh(['api', 'repos/' + repo, '--cache', '5m', '--jq', '.visibility'])
          if (visibility.trim() !== 'public') throw new Error('Non-public release source')
          const output = await gh(['api', 'repos/' + repo + '/releases?per_page=5', '--cache', '1m',
            '--jq', '[.[] | select(.draft == false) | {draft, tag_name, prerelease, published_at, assets: [.assets[] | null]}]'])
          parseReleases(JSON.parse(output))
          return output
        })()
        cache.set(repo, { expires: Date.now() + 60000, pending })
        return pending
      }
      server.middlewares.use(async (req, res, next) => {
        const prefix = (server.config.base === '/install/' ? '/install/' : '/') + '__release-feed/'
        if (!req.url?.startsWith(prefix)) return next()
        res.setHeader('Content-Type', 'application/json; charset=utf-8')
        res.setHeader('Cache-Control', 'no-store')
        if (req.method !== 'GET') { res.statusCode = 405; res.end('{}'); return }
        // Root-base DEV is local only; keep the existing protected /install/ route.
        if (server.config.base !== '/install/' && !/^(?:127\.0\.0\.1|localhost|\[::1\]):517[45]$/.test(req.headers.host ?? '')) {
          res.statusCode = 404; res.end('{}'); return
        }
        const index = req.url.slice(prefix.length)
        const source = /^[0-4]$/.test(index) ? RELEASE_SOURCES[Number(index)] : undefined
        if (!source || !['127.0.0.1', '::1', '::ffff:127.0.0.1'].includes(req.socket.remoteAddress ?? '')) {
          res.statusCode = 404; res.end('{}'); return
        }
        try { res.end(await load(source.repo)) }
        catch { res.statusCode = 503; res.end('{}') }
      })
    }
  }
}
