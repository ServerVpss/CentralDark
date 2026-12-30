import { defineConfig } from 'vite'
import nativeConfig from './vite.config'
import path from 'node:path'
export default defineConfig((env) => {
  const native = nativeConfig(env) as any
  const root = path.resolve(import.meta.dirname, '../..')
  return {
    ...native,
    base: '/',
    server: {
      ...native.server,
      host: '127.0.0.1', port: 5174, strictPort: true,
      allowedHosts: ['admin.centralldark.com'],
      ws: { protocol: 'wss', host: 'admin.centralldark.com', clientPort: 443, path: '/__centraldark_hmr' },
      fs: { strict: true, allow: [
        path.join(root, 'apps/desktop/src'), path.join(root, 'apps/desktop/public'),
        path.join(root, 'apps/desktop/index.html'), path.join(root, 'apps/shared/src'),
        path.join(root, '.build/webapp-workspace/node_modules'),
        path.join(root, '.build/webapp-workspace/apps/desktop/node_modules'),
        path.join(root, 'node_modules'), path.join(root, 'apps/shared/node_modules'),
      ] },
    },
    cacheDir: path.join(root, '.build/webapp-workspace/apps/desktop/node_modules/.vite-admin'),
  }
})
