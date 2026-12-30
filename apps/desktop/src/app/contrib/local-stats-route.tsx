import { cloneElement, isValidElement, type ReactNode, useMemo } from 'react'

import { hermesApi } from '@/api/client'
import { ContribRender } from '@/contrib/react/boundary'

const readLocalSystemStats = (): Promise<unknown> =>
  hermesApi<unknown>({ path: '/api/system/stats', method: 'GET', connectionId: 'local', passive: true })
const VISUAL_ROUTE_KEY = 'plugin:centraldark-visual:centraldark-visual:page'

/** Preserve the contributed render component's identity while injecting only this route's HTTP read. */
export function LocalStatsRoute({
  routeKey,
  path,
  render
}: {
  routeKey: string
  path: string
  render: () => ReactNode
}) {
  const isVisualRoute = routeKey === VISUAL_ROUTE_KEY && path === '/sala-de-controle'
  const injectedRender = useMemo(
    () => () => {
      const node = render()
      return isValidElement<{ readStats?: () => Promise<unknown> }>(node)
        ? cloneElement(node, { readStats: readLocalSystemStats })
        : node
    },
    [render]
  )
  return <ContribRender render={isVisualRoute ? injectedRender : render} />
}
