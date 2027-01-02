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
import type { PluginContext } from '@hermes/plugin-sdk'
import reactFlowCss from '@xyflow/react/dist/style.css?inline'

import bridgeCss from './AgentBridgeView.css?inline'
import supportCss from './control-room-support.css?inline'
import cursorCss from './cursor/components/RagnarokCursor.css?inline'
import followupCss from './followup-reference.css?inline'
import impactAlertCss from './impact-alert.css?inline'
import jarvisCss from './jarvis-page.css?inline'
import sidebarCss from './native-sidebar.css?inline'
import cockpitBridgeCss from './reference-sectors/cockpit-bridge.css?inline'
import connectionsCss from './reference-sectors/cockpit-connections.css?inline'
import controlRoomCss from './reference-sectors/cockpit-control-room.css?inline'
import workspacesCss from './reference-sectors/cockpit-workspaces.css?inline'
import constructorCss from './reference-sectors/constructor-page.css?inline'
import flowCss from './reference-sectors/flow/flow.css?inline'
import referenceFlowCss from './reference-sectors/reference-flow-visual.css?inline'
import forjaCss from './reference-sectors/reference-forja.css?inline'
import rovCss from './rov-library.css?inline'
import visualCss from './visual.css?inline'

const sheets = [
  visualCss, bridgeCss, sidebarCss, cursorCss, rovCss, supportCss, followupCss, jarvisCss, impactAlertCss,
  cockpitBridgeCss, connectionsCss, controlRoomCss, reactFlowCss, flowCss, referenceFlowCss,
  workspacesCss, constructorCss, forjaCss
]

/** Vite discovers bundled entries eagerly. Inline CSS has no import-time
 * side effect; install it only for the lifetime of this plugin registration. */
export function mountVisualStyles(ctx: Pick<PluginContext, 'onDispose'>): void {
  if (typeof document === 'undefined') {
    return
  }

  const nodes = sheets.map(css => {
    const style = document.createElement('style')
    style.dataset.centraldarkVisualStyle = ''
    style.textContent = css
    return style
  })

  document.head.append(...nodes)
  ctx.onDispose(() => nodes.forEach(node => node.remove()))
}
