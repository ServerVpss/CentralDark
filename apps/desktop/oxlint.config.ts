/* #OBSERVACOES#
 * @owner: desktop-plugin-sdk
 * @doc_ref: apps/desktop/src/plugins/centraldark-visual/README.md
 * @last_updated: 2027-01-02T09:38:14.425Z
 * @escopo: Isolamento da casca e contratos genéricos do host
 * @implementado: Ciclo e navegação por contribuições nativas; sem dependência privada.
 * @pendente: Título/bandeja, release e gates integrais não homologados.
 * @estado: revisão do recorte comprovado; candidato local, sem publicação.
 * @next_cursor: concluir regressão e conferir checkpoint HERMES-CORE.
 */
import { defineConfig } from 'oxlint'

import { createSharedConfig } from '../../oxlint.config.shared.mts'

export default defineConfig(
  createSharedConfig({
    env: { browser: true, node: true },
    jsPlugins: ['./oxlint-plugins/desktop-rules.mjs'],
    overrides: [
      {
        // Inverse fence: the host may consume only generic registry contracts
        // for isolated plugins, not their internal files. Do not change upstream
        // bundled feature imports as part of a product-specific migration.
        files: ['src/**/*.{ts,tsx,js,jsx}'],
        rules: {
          'hermes-desktop/no-host-plugin-import': ['error', { protectedPlugins: ['centraldark-visual'] }]
        }
      },
      {
        // Integration tests may deliberately import a plugin fixture.
        files: ['src/**/*.test.{ts,tsx,js,jsx}', 'src/**/*test-utils*.{ts,tsx}', 'src/test/**/*'],
        rules: { 'hermes-desktop/no-host-plugin-import': 'off' }
      },
      {
        // THE PLUGIN FENCE: plugins speak @hermes/plugin-sdk (+ react), never `@/…`
        // internals — enforced on bundled plugins so the SDK surface stays sufficient.
        files: ['src/plugins/**/*.{ts,tsx}'],
        rules: {
          'hermes-desktop/no-plugin-relative-escape': 'error',
          'no-restricted-imports': [
            'error',
            {
              patterns: [
                {
                  group: ['@/**', '@hermes/shared', '@hermes/shared/**'],
                  message: 'Plugins import only @hermes/plugin-sdk (and react). Missing something? Add it to the SDK.'
                }
              ]
            }
          ]
        }
      },
      {
        // Plugin tests wire real host stores into their @hermes/plugin-sdk mocks.
        files: ['src/plugins/**/*.test.{ts,tsx}', 'src/plugins/**/*test-utils*.{ts,tsx}'],
        rules: {
          'hermes-desktop/no-plugin-relative-escape': 'off',
          'no-restricted-imports': 'off'
        }
      },
      {
        // Redesign-only markup (mixed files with a classic branch are not judged yet).
        files: [
          'src/app/redesign/**/*.tsx',
          'src/app/chat/sidebar/portal/**/*.tsx',
          'src/app/agent-settings/**/*.tsx',
          'src/components/portal/**/*.tsx',
          'src/app/routines/**/*.tsx',
          'src/app/library/**/*.tsx',
          'src/app/discovery/**/*.tsx',
          'src/app/chat/items/**/*.tsx',
          'src/app/chat/sidebar/simplified-*.tsx',
          'src/**/portal-*.tsx',
          'src/app/settings/settings-card.tsx',
          'src/app/settings/appearance-overview.tsx'
        ],
        rules: { 'hermes-desktop/no-portal-arbitrary': 'error' }
      },
      {
        files: ['src/**/*.test.tsx', 'src/app/agent-settings/classic-settings.tsx'],
        rules: { 'hermes-desktop/no-portal-arbitrary': 'off' }
      },
      {
        files: ['**/*.test.tsx'],
        rules: {
          'no-restricted-globals': ['warn', 'document']
        }
      },
      {
        // crypto.randomUUID is secure-context-only; plain HTTP Webapp origins throw on it.
        files: ['src/**/*.{ts,tsx}'],
        rules: {
          'no-restricted-properties': [
            'error',
            {
              property: 'randomUUID',
              message: 'Use randomUuid from @hermes/shared (plugins: @hermes/plugin-sdk); it works on insecure origins.'
            }
          ],
          'hermes-desktop/no-atom-mirrored-ref': 'error',
          'hermes-desktop/no-bare-target-blank': 'error',
          'hermes-desktop/no-inline-render': 'error'
        }
      },
      {
        files: ['src/**/*.test.{ts,tsx}'],
        rules: {
          'no-restricted-properties': 'off'
        }
      },
      {
        // Playwright test fixtures destructure `{}` and call `use(...)`, which are not React hooks.
        files: ['e2e/**/*.{ts,tsx}'],
        rules: {
          'no-empty-pattern': 'off',
          'react-hooks/rules-of-hooks': 'off'
        }
      }
    ]
  })
)
