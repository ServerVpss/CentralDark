import './visual.css'
import './AgentBridgeView.css'
import './native-sidebar.css'
import './portal-casca.css'

import {
  type HermesPlugin,
  host,

  type RouteContribution,
  ROUTES_AREA,
  PALETTE_AREA,
  type PaletteContribution,
  SIDEBAR_NAV_AREA,
  SIDEBAR_NAV_PREFS_AREA,
  type SidebarNavPrefsContribution,
  type SidebarNavContribution
} from '@hermes/plugin-sdk'

import brandPtBr from './brand-pt-br.json'
import { RovGallery } from './rov-gallery'
import { ControlGroup, controlGroups } from './group-navigation'
import { GroupFlyout } from './group-flyout'
import { SidebarSearch } from './sidebar-search'
import { createVisualPreferences, VisualSettings, VisualCursor } from './visual-settings'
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
    const openSearch = () => { ctx.runAction('nav.commandPalette') }
    const preferences = createVisualPreferences(ctx.storage)
    const readStats = () => {
      const connection = host.activeConnectionId() ?? host.state.connectionId.get()
      if (connection && connection !== 'local') {
        return Promise.reject(new Error('Destino local não confirmado'))
      }
      return ctx.rest('/system/stats', { method: 'GET' })
    }

    ctx.registerSettingsPage({ id: 'visual', title: 'CentralDark · Sala de Controle', icon: 'eye', render: () => <VisualSettings preferences={preferences} /> })
    ctx.i18n.registerAppLocale('pt-br', {
      endonym: 'Português (Brasil)',
      englishName: 'Brazilian Portuguese',
      translations: {
        ...brandPtBr
      }
    })
    // One native palette: contributions expose the same routes as the sidebar.
    const searchRoutes = [
      { label: 'SEGREDO AGENTE/JARVIS', path: '/centraldark-jarvis', keywords: ['Jarvis', 'conversa'] },
      { label: 'CentralDark Agente', path: '/sala-de-controle', keywords: ['Sala de Controle'] },
      ...[['Visão geral', '/centraldark-visao-geral'], ['Comparar', '/centraldark-comparar'], ['Registros', '/centraldark-historico'], ['O que falta', '/centraldark-o-que-falta'], ['ROV Livraria', '/centraldark-rov'], ['Dispositivos e atendimento', '/centraldark-atendimento'], ['Missões e registros', '/centraldark-registros']].map(([label,path]) => ({ label, path, keywords: ['CentralDark'] })),
      ...controlGroups.map(g => ({ label: g.label, path: '/centraldark-group/' + g.id, keywords: ['CentralDark', 'menu'] })),
      ...sectorDestinations.map(({id,title}) => ({ label: title, path: '/centraldark-preview/' + id, keywords: [id, 'CentralDark', ...controlGroups.filter(g => g.items.some(([key]) => key === id)).map(g => g.label)] }))
    ]
    ctx.registerMany([...new Map(searchRoutes.map(route => [route.path, route])).values()].map(({label,path,keywords}) => ({
      id: 'search-' + path.slice(1).replaceAll('/', '-'), area: PALETTE_AREA,
      data: { id: 'centraldark.search.' + path.slice(1).replaceAll('/', '.'), label, keywords, run: () => host.navigate(path) } satisfies PaletteContribution
    })))
    ctx.registerMany([
      { id: 'sidebar-order', area: SIDEBAR_NAV_PREFS_AREA, data: {
        order: [
          'centraldark-visual:jarvis-nav', 'centraldark-visual:nav',
          'connections', 'capabilities', 'cron', 'inbox',
          'centraldark-visual:followup-nav-overview', 'centraldark-visual:followup-nav-compare',
          'centraldark-visual:followup-nav-register', 'centraldark-visual:followup-nav-queue',
          'artifacts', 'centraldark-visual:rov-nav', 'kanban:nav',
          ...controlGroups.map(group => 'centraldark-visual:group-nav-' + group.id)
        ]
      } satisfies SidebarNavPrefsContribution },
      { id: 'ragnarok-cursor', area: 'titleBar.left', render: () => <VisualCursor preferences={preferences} /> },
      { id: 'group-flyout', area: 'titleBar.left', render: () => <GroupFlyout /> },
      { id: 'sidebar-search', area: 'titleBar.left', render: () => <SidebarSearch onSearch={openSearch} /> },
      { id: 'jarvis-page', area: ROUTES_AREA, title: 'SEGREDO AGENTE/JARVIS', data: { path: '/centraldark-jarvis' } satisfies RouteContribution, render: () => <JarvisPage onSearch={openSearch} storage={ctx.storage} /> },
      { id: 'jarvis-nav', area: SIDEBAR_NAV_AREA, order: 19, data: { codicon: 'comment-discussion', label: 'SEGREDO AGENTE/JARVIS', path: '/centraldark-jarvis' } satisfies SidebarNavContribution },
      ...sectorDestinations.flatMap(({id,title})=>{
        const path='/centraldark-preview/'+id
        return [
          { id:'sector-'+id, area:ROUTES_AREA, title, data:{path} satisfies RouteContribution,render:()=> <ReferenceSectorPage id={id} onSearch={openSearch}/> }
        ]
      }),
      ...controlGroups.flatMap((group,index) => {
        const path = '/centraldark-group/' + group.id
        return [
          { id: 'group-page-' + group.id, area: ROUTES_AREA, title: group.label, data: { path } satisfies RouteContribution, render: () => <ControlGroup index={index} /> },
          { id: 'group-nav-' + group.id, area: SIDEBAR_NAV_AREA, order: 100 + index, data: { codicon: group.codicon, label: group.label, path } satisfies SidebarNavContribution }
        ]
      }),
      ...([
        ['overview','Visão geral','/centraldark-visao-geral'],
        ['compare','Comparar','/centraldark-comparar'],
        ['register','Registros','/centraldark-historico'],
        ['queue','O que falta','/centraldark-o-que-falta']
      ] as const).flatMap(([page,title,path], index) => [
        { id: 'followup-' + page, area: ROUTES_AREA, title, data: { path } satisfies RouteContribution, render: () => <FollowupReferencePage page={page} onSearch={openSearch} /> },
        { id: 'followup-nav-' + page, area: SIDEBAR_NAV_AREA, order: 22 + index, data: { codicon: "history", label: title, path } satisfies SidebarNavContribution }
      ]),
      { id: 'page', area: ROUTES_AREA, title: 'Sala de Controle', data: { path: '/sala-de-controle' } satisfies RouteContribution, render: () => <BridgePage readStats={readStats} onOpenLibrary={() => host.navigate('/centraldark-rov')} onOpenOs={() => host.navigate('/')} onOpenRecords={() => host.navigate('/centraldark-registros')} onOpenSupport={() => host.navigate('/centraldark-atendimento')} /> },
      { id: 'rov-page', area: ROUTES_AREA, title: 'ROV Livraria', data: { path: '/centraldark-rov' } satisfies RouteContribution, render: () => <div className="h-full overflow-y-auto p-4"><RovGallery /></div> },
      { id: 'rov-nav', area: SIDEBAR_NAV_AREA, order: 26, data: { codicon: 'book', label: 'ROV Livraria', path: '/centraldark-rov' } satisfies SidebarNavContribution },
      { id: 'support', area: ROUTES_AREA, title: 'Dispositivos e atendimento', data: { path: '/centraldark-atendimento' } satisfies RouteContribution, render: () => <SupportPage onSearch={openSearch} /> },
      { id: 'records', area: ROUTES_AREA, title: 'Missões e registros', data: { path: '/centraldark-registros' } satisfies RouteContribution, render: () => <HistoricalRecordsPage /> },
      { id: 'nav', area: SIDEBAR_NAV_AREA, order: 20, data: { codicon: 'eye', label: 'CENTRALDARK AGENTE', path: '/sala-de-controle' } satisfies SidebarNavContribution }
    ])
  }
}

export default plugin
