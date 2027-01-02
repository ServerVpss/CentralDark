/* #OBSERVACOES#
 * @owner: centraldark-visual
 * @doc_ref: apps/desktop/src/plugins/centraldark-visual/README.md
 * @last_updated: 2027-01-02T09:38:14.425Z
 * @escopo: Identidade, sidebar, ROV, cursor e mascote
 * @implementado: Marca, menus, 20 receitas e cursor preservados; preview fixo retirado.
 * @pendente: Aceite visual integral do pacote não concluído.
 * @estado: revisão do recorte comprovado; candidato local, sem publicação.
 * @next_cursor: concluir regressão e conferir checkpoint HERMES-CORE.
 */
import { cn, type SidebarNavLayoutContribution, type SidebarNavLayoutItem, type SidebarNavLayoutProps, Tip, useI18n } from '@hermes/plugin-sdk'
import { Activity, BookOpen, BookText, Bot, Boxes, Cable, ChevronRight, Circle, ClipboardList, Clock3, Code2, Columns2, Compass, FileText, FolderKanban, Grid2X2, Layers3, LayoutGrid, ListChecks, MessageCircle, Monitor, PanelLeftClose, PanelLeftOpen, PenSquare, Radar, ScrollText, Search, Settings, ShieldCheck, Sparkles, Target, Wrench } from 'lucide-react'
import { type PointerEvent as ReactPointerEvent, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'

import { BrandMark as CentralDarkTopBrand } from './brand-mark'
import centraldarkData from './centraldark-sections.json'
import { CentralDarkEye } from './eye'

// Original NativeShell visual glyph map. Destinations stay with the Hermes router.
const CDOS_ICONS = {
  overview: LayoutGrid, compare: Columns2, register: ScrollText, queue: ListChecks,
  geral: Grid2X2, visao: LayoutGrid, jornada: Compass, portal: Monitor,
  sistema: Activity, admin: Settings, sync: Layers3, recibos: ClipboardList, raioxvivo: Radar,
  'builder-bolt': Boxes, centraldarkbot: Bot, design: Sparkles, arquitetura: FolderKanban,
  'agent-mode': Bot, 'html-consolidation': FileText, forja: Wrench,
  'forja-regras': ShieldCheck, 'forja-inventario': ClipboardList, 'gram-permissions': ShieldCheck,
  hermes: CentralDarkEye, goals: Target, 'dream-reviewer': Clock3, genesis: Sparkles, obsidian: BookText,
  pr1873: Code2, gram: MessageCircle, unigram: MessageCircle, downloads: FileText,
  'centraldark-halo': CentralDarkEye, evidencias: ClipboardList
} as const
const CDOS_GROUP_ICONS = {
  'Começar aqui': Compass, Acompanhar: Target, 'Criar e montar': Grid2X2,
  'Forja (ferramentas)': Wrench, 'Assistentes e ideias': Bot, 'Mensagens e arquivos': MessageCircle
} as const
const HOSTED_NAV_ICONS = { chat: MessageCircle, profiles: Bot, connections: Cable, capabilities: Boxes, cron: Clock3 } as const

function RailCollapseToggle({
  collapsed,
  compact,
  navId,
  onToggle
}: {
  collapsed: boolean
  compact: boolean
  navId: string
  onToggle: () => void
}) {
  const { t } = useI18n()
  const label = collapsed ? t.titlebar.showSidebar : t.titlebar.hideSidebar

  if (compact) {
    return (
      <span aria-hidden className="cdos-toggle" data-slot="global-nav-badge">
        <PanelLeftOpen size={19} />
      </span>
    )
  }

  return (
    <Tip label={label} placement="left-rail">
      <button
        aria-controls={navId}
        aria-expanded={!collapsed}
        aria-label={label}
        className="cdos-toggle"
        data-slot="global-nav-badge"
        onClick={onToggle}
        type="button"
      >
        {collapsed ? <PanelLeftOpen size={19} /> : <PanelLeftClose size={19} />}
      </button>
    </Tip>
  )
}

function CentralDarkSidebarLayout({
  items, primaryItems, pluginItems, collapsed, compact, effectiveWidth,
  navId, navRef, toggleNav, navigateTo, renderRow, footer, footerBell,
  settings, update, appVersion, search
}: SidebarNavLayoutProps) {
  const [flyout, setFlyout] = useState<{ key: string; pinned: boolean } | null>(null)
  const [flyoutPosition, setFlyoutPosition] = useState<{ key: string; left: number; top: number } | null>(null)
  const flyoutRef = useRef<HTMLDivElement>(null)
  const triggerRefs = useRef(new Map<string, HTMLButtonElement>())
  const closeTimer = useRef<number | null>(null)
  const { t } = useI18n()
  const jarvisItem = items.find(item => item.area === 'plugin' && item.route === '/centraldark-jarvis')
  const visualItem = pluginItems.find(item => item.route === '/sala-de-controle')
  const recordItem = pluginItems.find(item => item.route === '/centraldark-registros')
  const followupRoutes = { overview: '/centraldark-visao-geral', compare: '/centraldark-comparar', register: '/centraldark-historico', queue: '/centraldark-o-que-falta' } as const
  const followupPaths: readonly string[] = Object.values(followupRoutes)
  const remainingPluginItems = pluginItems.filter(item => item !== jarvisItem && item !== visualItem && item !== recordItem && (!item.route || (!followupPaths.includes(item.route) && !item.route.startsWith('/centraldark-preview/'))))
  const libraryItem = primaryItems.find(item => item.id === 'artifacts')
  const mainItems = primaryItems.filter(item => item.id !== 'artifacts' && item !== jarvisItem)
  const renderRailItem = (item: SidebarNavLayoutItem) => {
    const NativeIcon = HOSTED_NAV_ICONS[item.area as keyof typeof HOSTED_NAV_ICONS]
    const hostedLibrary = item.area === 'artifacts'
    return renderRow(item.id, {
      buttonClassName: cn('cdos-nav-entry', item.active && 'cdos-active', item.area === 'plugin' && 'cdos-prominent'),
      iconClassName: 'cdos-native-nav-glyph',
      labelClassName: 'cdos-nav-label',
      icon: hostedLibrary ? <BookOpen aria-hidden size={19} /> : NativeIcon ? <NativeIcon aria-hidden size={19} strokeWidth={1.75} /> : item.area === 'plugin' && item.label === 'CENTRALDARK AGENTE' ? <CentralDarkEye animated size={19} /> : undefined,
      trailing: hostedLibrary ? <><Circle aria-hidden className="cdos-library-pulse" fill="currentColor" size={6} strokeWidth={0} /><ChevronRight aria-hidden className="cdos-chevron" size={17} /></> : undefined
    })
  }

  const cancelFlyoutClose = () => { if (closeTimer.current !== null) { window.clearTimeout(closeTimer.current); closeTimer.current = null } }
  const dismissFlyout = () => { cancelFlyoutClose(); setFlyout(null) }
  const hoverGroup = (key: string, event: ReactPointerEvent) => {
    if (event.pointerType !== 'mouse') {return}
    cancelFlyoutClose()
    setFlyout(previous => previous?.key === key ? previous : { key, pinned: false })
  }
  const leaveGroup = (event: ReactPointerEvent) => {
    if (event.pointerType !== 'mouse' || flyout?.pinned) {return}
    cancelFlyoutClose()
    closeTimer.current = window.setTimeout(() => { setFlyout(previous => previous?.pinned ? previous : null); closeTimer.current = null }, 240)
  }
  const clickGroup = (key: string) => {
    cancelFlyoutClose()
    setFlyout(previous => previous?.key === key && previous.pinned ? null : { key, pinned: true })
  }
  const flyoutItems = flyout ? centraldarkData.sections.find(section => section.label === flyout.key)?.items.filter(([id]) => id !== 'biblioteca' && id !== 'pendencias') ?? [] : []
  if (flyout?.key === 'Acompanhar') {flyoutItems.push(['evidencias', 'Evidências'])}
  const flyoutKey = flyout?.key
  useLayoutEffect(() => {
    if (!flyoutKey) {return}
    const panel = flyoutRef.current
    const sidebar = navRef.current
    if (!panel || !sidebar) {return}
    const reposition = () => {
      const trigger = triggerRefs.current.get(flyoutKey)
      if (!trigger) {return}
      const triggerRect = trigger.getBoundingClientRect()
      const rightEdge = sidebar.getBoundingClientRect().right + 6
      const fitsRight = rightEdge + panel.offsetWidth <= window.innerWidth - 8
      const left = Math.max(8, fitsRight ? rightEdge : Math.min(triggerRect.left, window.innerWidth - panel.offsetWidth - 8))
      const top = Math.max(8, Math.min(fitsRight ? triggerRect.top : triggerRect.bottom + 6, window.innerHeight - panel.offsetHeight - 8))
      setFlyoutPosition(previous => previous?.key === flyoutKey && previous.left === left && previous.top === top ? previous : { key: flyoutKey, left, top })
    }
    const raf = window.requestAnimationFrame(reposition)
    const observer = new ResizeObserver(reposition)
    observer.observe(sidebar)
    observer.observe(panel)
    window.addEventListener('resize', reposition)
    window.addEventListener('scroll', reposition, true)
    return () => { window.cancelAnimationFrame(raf); observer.disconnect(); window.removeEventListener('resize', reposition); window.removeEventListener('scroll', reposition, true) }
  }, [flyoutKey, effectiveWidth, collapsed, navRef])
  useEffect(() => {
    if (!flyout) {return}
    const closeOutside = (event: PointerEvent) => { if (!flyoutRef.current?.contains(event.target as Node) && !(event.target as Element).closest?.('[data-cdos-flyout-trigger]')) {dismissFlyout()} }
    const handleEscape = (event: KeyboardEvent) => { if (event.key === 'Escape') { event.preventDefault(); dismissFlyout(); triggerRefs.current.get(flyout.key)?.focus() } }
    document.addEventListener('pointerdown', closeOutside)
    document.addEventListener('keydown', handleEscape)
    return () => { document.removeEventListener('pointerdown', closeOutside); document.removeEventListener('keydown', handleEscape) }
  }, [flyout])
  useEffect(() => () => {
    if (closeTimer.current !== null) {
      window.clearTimeout(closeTimer.current)
      closeTimer.current = null
    }
  }, [])

  return (
    <>
      <div className="cdos-sidebar-header" data-slot="global-nav-header" data-window-drag="">
        <div className="cdos-brand"><CentralDarkTopBrand className="cdos-brand-box" /><span className="cdos-brand-text"><strong>CentralDark</strong><small>HARNES · OS</small></span></div>
        <RailCollapseToggle collapsed={collapsed} compact={compact} navId={navId} onToggle={toggleNav} />
      </div>
      <div
        className={cn(
          'cdos-sidebar-scroll',
          remainingPluginItems.length > 0 ? 'shrink-0' : 'min-h-0 flex-1 overflow-y-auto'
        )}
        data-slot="rail-core"
      >
        <button aria-current={jarvisItem?.active ? 'page' : undefined} className={cn('cdos-nav-entry cdos-prominent', jarvisItem?.active && 'cdos-active')} disabled={!jarvisItem} onClick={jarvisItem ? () => navigateTo(jarvisItem.id) : undefined} type="button"><PenSquare aria-hidden="true" size={19} strokeWidth={1.75} /><span className="cdos-nav-label">SEGREDO AGENTE/JARVIS</span></button>
        {visualItem && renderRailItem(visualItem)}
        <div className="cdos-hermes-navigation">{mainItems.map(renderRailItem)}</div>
        <div className="cdos-heading">ACOMPANHAMENTO</div>
        <div className="cdos-navigation">
          {([['overview', 'Visão geral'], ['compare', 'Comparar'], ['register', 'Registros'], ['queue', 'O que falta']] as const).map(([id, label]) => {
            const Icon = CDOS_ICONS[id]
            const destination = items.find(item => item.route === followupRoutes[id]) ?? (id === 'register' ? recordItem : undefined)
            return <button aria-current={destination?.active ? 'page' : undefined}
              aria-label={destination ? label : label + ' · integração pendente'}
              className={cn('cdos-nav-entry', destination?.active && 'cdos-active')}
              disabled={!destination} key={id}
              onClick={destination ? () => navigateTo(destination.id) : undefined}
              type="button">
              <Icon aria-hidden="true" size={19} strokeWidth={1.75} /><span className="cdos-nav-label">{label}</span>
            </button>
          })}
        </div>
        {libraryItem && <div className="cdos-section">{renderRailItem(libraryItem)}</div>}
        <div className="cdos-sidebar-divider" />
        {centraldarkData.sections.map(section => {
            const Icon = CDOS_GROUP_ICONS[section.label as keyof typeof CDOS_GROUP_ICONS] ?? Compass
            const entries = section.items.filter(([id]) => id !== 'biblioteca' && id !== 'pendencias')
            if (section.label === 'Acompanhar') {entries.push(['evidencias', 'Evidências'])}
            if (!entries.length) {return null}
            const displayLabel = section.label
            return <div className="cdos-section cdos-flyout-anchor" key={section.label} onPointerEnter={event => hoverGroup(section.label, event)} onPointerLeave={leaveGroup}><button aria-controls="cdos-flyout-menu" aria-expanded={flyout?.key === section.label} aria-haspopup="menu" aria-label={displayLabel} className="cdos-section-trigger" data-cdos-flyout-trigger={section.label} onClick={() => clickGroup(section.label)} ref={node => { if (node) {triggerRefs.current.set(section.label, node);} else {triggerRefs.current.delete(section.label)} }} type="button"><Icon aria-hidden="true" size={19} /><span className="cdos-nav-label">{displayLabel}</span><ChevronRight aria-hidden="true" className="cdos-chevron" size={17} /></button></div>
        })}
        <div className="cdos-hermes-tools">
          <button aria-label={t.titlebar.search} className="cdos-nav-entry" onClick={() => search()} type="button"><Search aria-hidden="true" size={19} strokeWidth={1.75} /><span className="cdos-nav-label">{t.titlebar.search}</span></button>
        </div>
      </div>
      {remainingPluginItems.length > 0 && (
        <>
          <div className="portal-rail-divider" data-slot="rail-divider" role="separator" />
          <div className="portal-rail-group portal-rail-plugins scroll-fade-y" data-slot="rail-plugins">
            {remainingPluginItems.map(renderRailItem)}
          </div>
        </>
      )}
      <div className="portal-rail-group portal-rail-foot">
        <div className="cdos-sidebar-settings cdos-native-chrome"><span className="cdos-brand-box"><CentralDarkEye size={25} /></span><span className="cdos-brand-text"><strong>CentralDark</strong><small>HARNES · OS</small></span><div className="cdos-native-chrome-actions">{footerBell}{settings}</div></div>
        {footer}
        {update}
        <div className="cdos-sidebar-footer" data-slot="cdos-sidebar-version"><span aria-hidden="true">#</span><span>{appVersion && appVersion !== 'unknown' ? `v${appVersion}` : 'Versão indisponível'}</span></div>
      </div>
      {flyout && createPortal(<div aria-label={flyout.key} className="cdos-flyout" id="cdos-flyout-menu" onPointerEnter={event => { if (event.pointerType === 'mouse') {cancelFlyoutClose()} }} onPointerLeave={leaveGroup} ref={flyoutRef} role="menu" style={{ left: flyoutPosition?.key === flyout.key ? flyoutPosition.left : -9999, top: flyoutPosition?.key === flyout.key ? flyoutPosition.top : 0, visibility: flyoutPosition?.key === flyout.key ? 'visible' : 'hidden' }}>{flyoutItems.map(([id, label]) => { const Icon = CDOS_ICONS[id as keyof typeof CDOS_ICONS] ?? Grid2X2; const destination = id === 'hermes' ? items.find(item => item.id === 'chat') : items.find(item => item.route === '/centraldark-preview/' + id); return <button aria-label={destination ? label : label + ' · integração pendente'} disabled={!destination} key={id} onClick={destination ? () => { dismissFlyout(); navigateTo(destination.id) } : undefined} role="menuitem" type="button">{Icon === CentralDarkEye ? <CentralDarkEye size={18} /> : <Icon aria-hidden="true" size={18} strokeWidth={1.75} />}<span>{label}</span></button> })}</div>, document.body)}
    </>
  )
}

export const centralDarkSidebarLayout = {
  rootClassName: 'cdos-sidebar',
  collapsedClassName: 'cdos-collapsed',
  Layout: CentralDarkSidebarLayout
} satisfies SidebarNavLayoutContribution
