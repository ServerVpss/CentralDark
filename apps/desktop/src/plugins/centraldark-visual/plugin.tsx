import './visual.css'
import './AgentBridgeView.css'
import './native-sidebar.css'

import {
  bundledPtBrMessages,
  type HermesPlugin,
  host,
  type RouteContribution,
  ROUTES_AREA,
  SIDEBAR_NAV_AREA,
  type SidebarNavContribution
} from '@hermes/plugin-sdk'

import { BridgePage } from './bridge-page'
import { HistoricalRecordsPage } from './control-room-records'
import { SupportPage } from './control-room-support'
import { FollowupReferencePage } from './followup-reference'
import { JarvisPage } from './jarvis-page'
import { ReferenceSectorPage, sectorDestinations } from './reference-sectors/ReferenceSectorPage'

const plugin: HermesPlugin = {
  id: 'centraldark-visual',
  name: 'CentralDark · Sala de Controle',
  description: 'Casca visual da Sala de Controle, sem telemetria simulada.',
  defaultEnabled: true,
  register(ctx) {
    ctx.i18n.registerAppLocale('pt-br', {
      endonym: 'Português (Brasil)',
      englishName: 'Brazilian Portuguese',
      translations: {
        ...bundledPtBrMessages,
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
      {
        id: 'jarvis-page',
        area: ROUTES_AREA,
        title: 'SEGREDO AGENTE/JARVIS',
        data: { path: '/centraldark-jarvis' } satisfies RouteContribution,
        render: () => <JarvisPage />
      },
      {
        id: 'jarvis-nav',
        area: SIDEBAR_NAV_AREA,
        order: 19,
        data: {
          codicon: 'comment-discussion',
          label: 'SEGREDO AGENTE/JARVIS',
          path: '/centraldark-jarvis'
        } satisfies SidebarNavContribution
      },
      ...sectorDestinations.flatMap(({ id, title }, index) => {
        const path = '/centraldark-preview/' + id
        return [
          {
            id: 'sector-' + id,
            area: ROUTES_AREA,
            title,
            data: { path } satisfies RouteContribution,
            render: () => <ReferenceSectorPage id={id} />
          },
          {
            id: 'sector-nav-' + id,
            area: SIDEBAR_NAV_AREA,
            order: 100 + index,
            data: { codicon: 'eye', label: title, path } satisfies SidebarNavContribution
          }
        ]
      }),
      ...(
        [
          ['overview', 'Visão geral', '/centraldark-visao-geral'],
          ['compare', 'Comparar', '/centraldark-comparar'],
          ['register', 'Registros', '/centraldark-historico'],
          ['queue', 'O que falta', '/centraldark-o-que-falta']
        ] as const
      ).flatMap(([page, title, path], index) => [
        {
          id: 'followup-' + page,
          area: ROUTES_AREA,
          title,
          data: { path } satisfies RouteContribution,
          render: () => <FollowupReferencePage page={page} />
        },
        {
          id: 'followup-nav-' + page,
          area: SIDEBAR_NAV_AREA,
          order: 22 + index,
          data: { codicon: 'history', label: title, path } satisfies SidebarNavContribution
        }
      ]),
      {
        id: 'page',
        area: ROUTES_AREA,
        title: 'Sala de Controle',
        data: { path: '/sala-de-controle' } satisfies RouteContribution,
        render: () => (
          <BridgePage
            onOpenLibrary={() => host.navigate('/artifacts?tab=rov')}
            onOpenOs={() => host.navigate('/')}
            onOpenRecords={() => host.navigate('/centraldark-registros')}
            onOpenSupport={() => host.navigate('/centraldark-atendimento')}
          />
        )
      },
      {
        id: 'support',
        area: ROUTES_AREA,
        title: 'Dispositivos e atendimento',
        data: { path: '/centraldark-atendimento' } satisfies RouteContribution,
        render: () => <SupportPage />
      },
      {
        id: 'records',
        area: ROUTES_AREA,
        title: 'Missões e registros',
        data: { path: '/centraldark-registros' } satisfies RouteContribution,
        render: () => <HistoricalRecordsPage />
      },
      {
        id: 'nav',
        area: SIDEBAR_NAV_AREA,
        order: 20,
        data: {
          codicon: 'eye',
          label: 'CENTRALDARK AGENTE',
          path: '/sala-de-controle'
        } satisfies SidebarNavContribution
      },
      {
        id: 'records-nav',
        area: SIDEBAR_NAV_AREA,
        order: 21,
        data: {
          codicon: 'history',
          label: 'Registros',
          path: '/centraldark-registros'
        } satisfies SidebarNavContribution
      }
    ])
  }
}

export default plugin
