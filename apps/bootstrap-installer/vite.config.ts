import path from 'node:path'
import { readFile } from 'node:fs/promises'

import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// Hermes Setup — Tauri-targeted Vite config.
//
// Port 5175 keeps us out of the way of:
//   web       (vite default 5173)
//   apps/desktop dev     (5174 per its package.json)
//
// `clearScreen: false` is the Tauri convention — they spawn vite as a child
// process and want our errors to stay visible.

const host = process.env.TAURI_DEV_HOST

export default defineConfig({
  plugins: [react(), tailwindcss(), {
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
