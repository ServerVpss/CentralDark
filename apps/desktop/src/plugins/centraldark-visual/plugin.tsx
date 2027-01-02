/* #OBSERVACOES#
 * @owner: desktop-plugin-sdk
 * @doc_ref: apps/desktop/src/plugins/centraldark-visual/README.md
 * @last_updated: 2027-01-02T09:38:14.425Z
 * @escopo: Isolamento da casca e contratos genéricos do host
 * @implementado: Retira 7.645 traduções duplicadas; conserva 7 termos, marca e preferência de perfil não conflitante.
 * @pendente: Título/bandeja, release e gates integrais não homologados.
 * @estado: revisão do recorte comprovado; candidato local, sem publicação.
 * @next_cursor: concluir regressão e conferir checkpoint HERMES-CORE.
 */

import {
  APP_OVERLAY_AREAS,
  APPEARANCE_DEFAULTS_AREA,

  type HermesPlugin,
  host,
  type RouteContribution,
  ROUTES_AREA,
  SIDEBAR_NAV_AREA,
  SIDEBAR_NAV_LAYOUT_AREA,
  type SidebarNavContribution,
  VISUAL_ICON_AREA,
  type VisualIconContribution
} from '@hermes/plugin-sdk'

import { BridgePage } from './bridge-page'
import { HistoricalRecordsPage } from './control-room-records'
import { SupportPage } from './control-room-support'
import { RagnarokCursor } from './cursor/components/RagnarokCursor'
import { FollowupReferencePage } from './followup-reference'
import { ImpactAlertIcon } from './impact-alert'
import { JarvisPage } from './jarvis-page'
import localeBrandOverrides from './locale-brand-overrides.json'
import { ReferenceSectorPage, sectorDestinations } from './reference-sectors/ReferenceSectorPage'
import { rovLibraryContribution } from './rov-library'
import { centralDarkSidebarLayout } from './sidebar-layout'
import { mountVisualStyles } from './styles-lifecycle'

const plugin: HermesPlugin = {
  id: 'centraldark-visual',
  name: 'CentralDark · Sala de Controle',
  description: 'Casca visual da Sala de Controle, sem telemetria simulada.',
  defaultEnabled: true,
  capabilities: ['system.localStats'],
  register(ctx) {
    mountVisualStyles(ctx)
    ctx.i18n.registerAppLocale('pt-br', {
      endonym: 'Português (Brasil)',
      englishName: 'Brazilian Portuguese',
      translations: {
        // Base PT-BR belongs to Hermes; retain only intentional brand wording.
        // Do not re-register the whole catalog: that shadows earlier profile language packs.
        'common.bots': 'Bots',
        'settings.nav.gateway': 'Gateways',
        'shell.gatewayMenu.gateway': 'Gateway',
        'shell.gatewayMenu.machineSettings': 'Gateways',
        'shell.statusbar.gateway': 'Gateway',
        'shell.statusbar.gatewayTitle': 'Gateway',
        'shell.statusbar.cron': 'Cron',
        ...localeBrandOverrides,
        'simplifiedAgents.chats': 'Conversas',
        'simplifiedAgents.library': 'Biblioteca',
        'profiles.title': 'Agentes',
        'cron.title': 'Rotinas',
        'sidebar.nav.inbox': 'Notificações',
        'sidebar.projects.home': 'Início',
        'commandCenter.settings': 'Configurações',
        'sidebar.nav.new-session': 'Nova conversa',
        'sidebar.row.untitledPlaceholder': 'Nova conversa',
        'redesign.connections.page.title': 'Conexões',
        'redesign.discovery.tray.title': 'Notificações',
        'titlebar.search': 'Pesquisar',
        'titlebar.searchTitle': 'Pesquisar sessões, exibições e ações',
        'titlebar.openSettings': 'Abrir configurações',
        'titlebar.hideSidebar': 'Recolher menu',
        'titlebar.showSidebar': 'Expandir menu'
      }
    })
    ctx.registerMany([
      rovLibraryContribution,
      { id: 'impact-alert', area: VISUAL_ICON_AREA, data: { glyphs: ['square-alert', 'warning-diamond'], component: ImpactAlertIcon } satisfies VisualIconContribution },
      { id: 'sidebar-layout', area: SIDEBAR_NAV_LAYOUT_AREA, data: centralDarkSidebarLayout },
      { id: 'appearance-defaults', area: APPEARANCE_DEFAULTS_AREA, data: { skin: 'noir', mode: 'dark', locale: 'pt-br', title: 'CENTRAL DARK', trayOpenLabel: 'Abrir CENTRAL DARK', trayQuitLabel: 'Sair do CENTRAL DARK' } },
      { id: 'app-cursor', area: APP_OVERLAY_AREAS.all, render: () => <RagnarokCursor scope="body" /> },
      { id: 'jarvis-page', area: ROUTES_AREA, title: 'SEGREDO AGENTE/JARVIS', data: { path: '/centraldark-jarvis' } satisfies RouteContribution, render: () => <JarvisPage /> },
      { id: 'jarvis-nav', area: SIDEBAR_NAV_AREA, order: 19, data: { codicon: 'comment-discussion', label: 'SEGREDO AGENTE/JARVIS', path: '/centraldark-jarvis' } satisfies SidebarNavContribution },
      ...sectorDestinations.flatMap(({id,title},index)=>{
        const path='/centraldark-preview/'+id
        return [
          { id:'sector-'+id, area:ROUTES_AREA, title, data:{path} satisfies RouteContribution,render:()=> <ReferenceSectorPage id={id}/> },
          { id:'sector-nav-'+id, area:SIDEBAR_NAV_AREA, order:100+index, data:{codicon:"eye",label:title,path} satisfies SidebarNavContribution }
        ]
      }),
      ...([
        ['overview','Visão geral','/centraldark-visao-geral'],
        ['compare','Comparar','/centraldark-comparar'],
        ['register','Registros','/centraldark-historico'],
        ['queue','O que falta','/centraldark-o-que-falta']
      ] as const).flatMap(([page,title,path], index) => [
        { id: 'followup-' + page, area: ROUTES_AREA, title, data: { path, chrome: { nativeCaption: true } } satisfies RouteContribution, render: () => <FollowupReferencePage page={page} /> },
        { id: 'followup-nav-' + page, area: SIDEBAR_NAV_AREA, order: 22 + index, data: { codicon: "history", label: title, path } satisfies SidebarNavContribution }
      ]),
      { id: 'page', area: ROUTES_AREA, title: 'Sala de Controle', data: { path: '/sala-de-controle', localStats: true, chrome: { nativeCaption: true, ownsCaptionClearance: true } } satisfies RouteContribution, render: () => <BridgePage onOpenLibrary={() => host.navigate('/artifacts?tab=rov')} onOpenOs={() => host.navigate('/')} onOpenRecords={() => host.navigate('/centraldark-registros')} onOpenSupport={() => host.navigate('/centraldark-atendimento')} /> },
      { id: 'support', area: ROUTES_AREA, title: 'Dispositivos e atendimento', data: { path: '/centraldark-atendimento' } satisfies RouteContribution, render: () => <SupportPage /> },
      { id: 'records', area: ROUTES_AREA, title: 'Missões e registros', data: { path: '/centraldark-registros' } satisfies RouteContribution, render: () => <HistoricalRecordsPage /> },
      { id: 'nav', area: SIDEBAR_NAV_AREA, order: 20, data: { codicon: 'eye', label: 'CENTRALDARK AGENTE', path: '/sala-de-controle' } satisfies SidebarNavContribution },
      { id: 'records-nav', area: SIDEBAR_NAV_AREA, order: 21, data: { codicon: 'history', label: 'Registros', path: '/centraldark-registros' } satisfies SidebarNavContribution }
    ])
  }
}

export default plugin
