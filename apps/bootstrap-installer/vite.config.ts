import path from 'node:path'
import { execFile } from 'node:child_process'
import { readFile } from 'node:fs/promises'

import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { RELEASE_SOURCES, parseReleases } from '../../CentralDark-Core/apps/instinto-superior/src/lib/release-catalog'

// Hermes Setup — Tauri-targeted Vite config.
//
// Port 5175 keeps us out of the way of:
//   web       (vite default 5173)
//   apps/desktop dev     (5174 per its package.json)
//
// `clearScreen: false` is the Tauri convention — they spawn vite as a child
// process and want our errors to stay visible.

const host = process.env.TAURI_DEV_HOST

// The same five public release sources, through the authorized local GitHub CLI.
// DEV only: fixed reads, projected public metadata, never browser credentials.
function publicReleaseFeed() {
  return {
    name: 'centraldark-release-feed-dev',
    apply: 'serve' as const,
    configureServer(server: import('vite').ViteDevServer) {
      if (server.config.base !== '/install/') return
      // Only project the last explicitly measured optional-component state.
      // No HTTP-triggered process, shell, credential or arbitrary file access.
      server.middlewares.use(async (req, res, next) => {
        if (req.url !== '/install/__forja-observation') return next()
        res.setHeader('Content-Type', 'application/json; charset=utf-8')
        res.setHeader('Cache-Control', 'no-store')
        if (req.method !== 'GET') { res.statusCode = 405; res.end('{}'); return }
        if (!['127.0.0.1', '::1', '::ffff:127.0.0.1'].includes(req.socket.remoteAddress ?? '')) {
          res.statusCode = 404; res.end('{}'); return
        }
        try {
          const data = JSON.parse(await readFile(path.join(server.config.root, '.centraldark-forja-observation.json'), 'utf8'))
          const validReason = ['servico parado', 'CLI nao instalada ou ausente do PATH']
          if (data?.component !== 'KylinBot' || data?.target !== 'Forja' || data?.status !== 'OFFLINE'
            || !validReason.includes(data.reason) || typeof data.observedAt !== 'string'
            || !Number.isFinite(Date.parse(data.observedAt)) || Date.parse(data.observedAt) > Date.now() + 60000) {
            throw new Error('Invalid observation')
          }
          res.end(JSON.stringify({ component: 'KylinBot', target: 'Forja', status: 'OFFLINE',
            reason: data.reason, observedAt: data.observedAt }))
        } catch { res.statusCode = 503; res.end('{}') }
      })
      const cache = new Map<string, { expires: number; pending: Promise<string> }>()
      const gh = (args: string[]) => new Promise<string>((resolve, reject) => {
        execFile('gh', args, { windowsHide: true, timeout: 6500, maxBuffer: 512 * 1024 },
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
        const prefix = '/install/__release-feed/'
        if (!req.url?.startsWith(prefix)) return next()
        res.setHeader('Content-Type', 'application/json; charset=utf-8')
        res.setHeader('Cache-Control', 'no-store')
        if (req.method !== 'GET') { res.statusCode = 405; res.end('{}'); return }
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

export default defineConfig({
  plugins: [react(), tailwindcss(), publicReleaseFeed(), {
    name: 'centraldark-local-cursor-dev',
    apply: 'serve',
    configureServer(server) {
      // Local-only; never copy the game sheet into public/ or dist/.
      server.middlewares.use('/centraldark-local/ragnarok-cursor/cursors-runtime-sheet.png', async (req, res) => {
        if (req.method !== 'GET' || !['127.0.0.1', '::1', '::ffff:127.0.0.1'].includes(req.socket.remoteAddress ?? '') || !process.env.APPDATA) {
          res.statusCode = 404; res.end(); return
        }
        try {
          const bytes = await readFile(path.join(process.env.APPDATA, 'CentralDark', 'assets', 'ragnarok-cursor', 'cursors-runtime-sheet.png'))
          if (bytes.length !== 15882) {throw new Error('unexpected sheet')}
          res.setHeader('Content-Type', 'image/png')
          res.setHeader('Cache-Control', 'no-store')
          res.end(bytes)
        } catch {
          res.statusCode = 404; res.end()
        }
      })
    }
  }],
  resolve: {
    alias: {
      '@': path.resolve(import.meta.dirname, './src')
    }
  },
  clearScreen: false,
  server: {
    port: 5175,
    strictPort: true,
    host: host || '127.0.0.1',
    hmr: host
      ? {
          protocol: 'ws',
          host,
          port: 5176
        }
      : undefined,
    watch: {
      // Don't watch the Rust side — tauri-cli handles it.
      ignored: ['**/src-tauri/**']
    }
  },
  build: {
    target: 'esnext',
    outDir: 'dist',
    emptyOutDir: true
  }
})
