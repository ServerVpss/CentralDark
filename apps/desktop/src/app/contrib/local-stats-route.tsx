/* #OBSERVACOES#
 * @owner: desktop-local-stats
 * @doc_ref: apps/desktop/src/plugins/centraldark-visual/README.md
 * @last_updated: 2027-01-02T09:38:14.425Z
 * @escopo: Leitura local passiva da Sala de Controle
 * @implementado: CPU, RAM e disco do alvo local; sem inferir telemetria remota.
 * @pendente: Forja/Contabo e controles não ligados ao Gateway.
 * @estado: revisão do recorte comprovado; candidato local, sem publicação.
 * @next_cursor: concluir regressão e conferir checkpoint HERMES-CORE.
 */
import { useStore } from '@nanostores/react'
import { cloneElement, isValidElement, type ReactNode, useMemo } from 'react'

import { hermesApi } from '@/api/client'
import { $pluginRecords, type PluginRecord } from '@/contrib/plugins-store'
import { ContribRender } from '@/contrib/react/boundary'

const LOCAL_STATS_CAPABILITY = 'system.localStats'

/** Route metadata alone cannot grant access. Only a loaded bundled plugin that
 *  declared this fixed read-only capability can receive the native reader. */
function canReadLocalStats(source: string | undefined, records: Record<string, PluginRecord>): boolean {
  if (!source?.startsWith('plugin:')) {
    return false
  }

  const id = source.slice('plugin:'.length)
  const record = records[id]

  return (
    record?.id === id &&
    record.kind === 'bundled' &&
    record.status === 'loaded' &&
    record.capabilities?.includes(LOCAL_STATS_CAPABILITY) === true
  )
}

/** Preserve the contributed render component's identity while injecting only the
 *  fixed local, passive HTTP read explicitly requested by its bundled owner. */
export function LocalStatsRoute({
  localStats,
  source,
  render
}: {
  localStats?: true
  source?: string
  render: () => ReactNode
}) {
  const records = useStore($pluginRecords)
  const allowed = localStats === true && canReadLocalStats(source, records)
  const injectedRender = useMemo(() => {
    const readStats = (): Promise<unknown> => {
      // A captured callback must not retain authority after disable/unload.
      if (!canReadLocalStats(source, $pluginRecords.get())) {
        return Promise.reject(new Error('Local system stats capability unavailable'))
      }

      return hermesApi<unknown>({ path: '/api/system/stats', method: 'GET', connectionId: 'local', passive: true })
    }

    return () => {
      const node = render()
      return isValidElement<{ readStats?: () => Promise<unknown> }>(node) ? cloneElement(node, { readStats }) : node
    }
  }, [render, source])

  return <ContribRender render={allowed ? injectedRender : render} />
}
