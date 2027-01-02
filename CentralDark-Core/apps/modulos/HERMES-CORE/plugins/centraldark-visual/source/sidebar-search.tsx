import { Bell, BookOpen, Bot, Boxes, Cable, ChevronRight, Circle, Clock3, Columns2, Compass, Grid2X2, Hash, LayoutGrid, ListChecks, MessageCircle, PanelLeftClose, PanelLeftOpen, PenSquare, ScrollText, Search, Settings, Target, Wrench, type LucideIcon } from 'lucide-react'
import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { CentralDarkEye } from './eye'

// Casa's actual SimplifiedGlobalNav glyph map, not hand-drawn approximations.
const glyphs: Record<string, [LucideIcon, number]> = {
  'SEGREDO AGENTE/JARVIS': [PenSquare, 1.75], Conversas: [MessageCircle, 1.75], Agentes: [Bot, 1.75],
  'Conexões': [Cable, 1.75], 'Hermes Market': [Boxes, 1.75], Rotinas: [Clock3, 1.75],
  'Visão geral': [LayoutGrid, 1.75], Comparar: [Columns2, 1.75], Registros: [ScrollText, 1.75],
  'O que falta': [ListChecks, 1.75], Biblioteca: [BookOpen, 2], 'ROV Livraria': [BookOpen, 2],
  'Começar aqui': [Compass, 2], Acompanhar: [Target, 2], 'Criar e montar': [Grid2X2, 2],
  'Forja (ferramentas)': [Wrench, 2], 'Assistentes e ideias': [Bot, 2], 'Mensagens e arquivos': [MessageCircle, 2],
}
type RailMount = { key: number; kind: string; node: HTMLSpanElement }

/** Decorations only: native buttons, handlers, counts, alert dots, focus and destinations stay intact. */
export function SidebarSearch({ onSearch }: { onSearch: () => void }) {
  const [mount, setMount] = useState<HTMLDivElement | null>(null)
  const [decorations, setDecorations] = useState<RailMount[]>([])
  const [version, setVersion] = useState('')
  useEffect(() => {
    // Hermes Webapp bridge resolves the serving host version through /api/health,
    // using its own passive request. Never guess the release or check/apply updates.
    let active = true
    const bridge = (window as Window & { hermesDesktop?: { getVersion?: () => Promise<{ appVersion?: string }> } }).hermesDesktop
    void bridge?.getVersion?.().then(info => { if (active && info.appVersion && info.appVersion !== 'unknown') setVersion(info.appVersion) }).catch(() => {})
    return () => { active = false }
  }, [])
  useEffect(() => {
    const nav = document.querySelector("[data-slot='global-nav']")
    if (!nav) return
    const node = document.createElement('div')
    node.dataset.cdosSearchOwner = 'centraldark-visual'
    const installed = new Map<Element, RailMount>()
    let nextKey = 0
    const reconcile = () => {
      const group = nav.querySelector("[data-slot='rail-plugins']") ?? nav.querySelector("[data-slot='rail-core']")
      if (group && node.parentElement !== group) group.appendChild(node)
      if (node.isConnected) setMount(node)
      const wanted = new Map<Element, string>()
      const header = nav.querySelector('.portal-nav-header')
      if (header) wanted.set(header, 'top')
      const disclosure = header?.querySelector('.portal-nav-wing-badge')
      if (disclosure) wanted.set(disclosure, 'disclosure')
      const foot = nav.querySelector('.portal-rail-foot')
      if (foot) { wanted.set(foot, 'footer'); wanted.set(nav, 'version') }
      for (const row of nav.querySelectorAll('.portal-nav-row')) {
        const label = row.getAttribute('aria-label') ?? ''
        const icon = row.querySelector('.portal-nav-row-icon')
        if (!icon) continue
        const kind = row.matches(".portal-rail-foot [data-nav-spot='notifications']") ? 'bell' : row.matches(".portal-rail-foot [data-slot='global-nav-settings']") ? 'settings' : label === 'CENTRALDARK AGENTE' ? 'eye' : Object.hasOwn(glyphs, label) ? label : ''
        if (kind) wanted.set(icon, kind)
        if (label === 'Biblioteca') wanted.set(row, 'library-detail')
      }
      let changed = false
      for (const [target, entry] of installed) {
        if (wanted.get(target) !== entry.kind || !entry.node.isConnected) { entry.node.remove(); installed.delete(target); changed = true }
      }
      for (const [target, kind] of wanted) {
        if (installed.has(target)) continue
        const mark = document.createElement('span')
        mark.className = kind === 'top' ? 'cdos-plugin-top-brand' : kind === 'footer' ? 'cdos-plugin-footer-brand' : kind === 'version' ? 'cdos-plugin-footer-version' : kind === 'disclosure' ? 'cdos-plugin-disclosure' : kind === 'library-detail' ? 'cdos-plugin-library-detail' : 'cdos-plugin-rail-glyph'
        if (kind !== 'version') mark.setAttribute('aria-hidden','true')
        mark.dataset.cdosRailDecoration = kind
        target.appendChild(mark)
        installed.set(target, { key: nextKey++, kind, node: mark })
        changed = true
      }
      if (changed) setDecorations([...installed.values()])
    }
    reconcile()
    const observer = new MutationObserver(reconcile)
    observer.observe(nav, { childList: true, subtree: true, attributes: true, attributeFilter: ['aria-label'] })
    return () => { observer.disconnect(); node.remove(); for (const entry of installed.values()) entry.node.remove() }
  }, [])
  return <>
    {decorations.map(({key,kind,node}) => {
      const item = glyphs[kind]
      const Icon = item?.[0]
      const body = kind === 'version' ? <><Hash size={12} aria-hidden/><span>{version ? `v${version}` : 'Versão indisponível'}</span></> : kind === 'top' ? <CentralDarkEye animated centerDot size={25}/> : kind === 'footer' ? <><span className="cdos-plugin-footer-eye"><CentralDarkEye size={25}/></span><span className="cdos-plugin-footer-text"><strong>CentralDark</strong><small>HARNES · OS</small></span></> : kind === 'disclosure' ? <><PanelLeftClose size={19} className="cdos-panel-close"/><PanelLeftOpen size={19} className="cdos-panel-open"/></> : kind === 'eye' ? <CentralDarkEye animated size={19}/> : kind === 'bell' ? <Bell size={19} strokeWidth={1.75}/> : kind === 'settings' ? <Settings size={19} strokeWidth={1.75}/> : kind === 'library-detail' ? <><Circle size={6} fill="currentColor" strokeWidth={0}/><ChevronRight size={17}/></> : Icon ? <Icon size={19} strokeWidth={item[1]}/> : null
      return createPortal(body, node, String(key))
    })}
    {mount && createPortal(
      <button type="button" aria-label="Buscar" title="Buscar" className="portal-nav-row cdos-plugin-search" onClick={onSearch}>
        <span aria-hidden className="portal-nav-row-icon"><Search size={19} strokeWidth={1.75}/></span>
        <span className="portal-nav-row-label">Buscar</span>
      </button>, mount
    )}
  </>
}
