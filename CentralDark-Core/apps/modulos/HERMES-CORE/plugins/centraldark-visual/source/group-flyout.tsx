import { host } from '@hermes/plugin-sdk'
import { Activity, BookText, Bot, Boxes, ClipboardList, Clock3, Code2, Compass, FileText, FolderKanban, Grid2X2, Layers3, LayoutGrid, MessageCircle, Monitor, Radar, Settings, ShieldCheck, Sparkles, Target, Wrench, type LucideIcon } from 'lucide-react'
import { useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react'
import { createPortal } from 'react-dom'
import { CentralDarkEye } from './eye'
import { controlGroups } from './group-navigation'

const icons: Record<string, LucideIcon> = {
  geral: Grid2X2, visao: LayoutGrid, jornada: Compass, portal: Monitor, sistema: Activity,
  admin: Settings, sync: Layers3, recibos: ClipboardList, raioxvivo: Radar,
  'builder-bolt': Boxes, centraldarkbot: Bot, design: Sparkles, arquitetura: FolderKanban,
  'agent-mode': Bot, 'html-consolidation': FileText, forja: Wrench,
  'forja-regras': ShieldCheck, 'forja-inventario': ClipboardList, 'gram-permissions': ShieldCheck,
  goals: Target, 'dream-reviewer': Clock3, genesis: Sparkles, obsidian: BookText,
  pr1873: Code2, gram: MessageCircle, unigram: MessageCircle, downloads: FileText, evidencias: ClipboardList
}
const selector = "[data-slot='global-nav'] button.portal-nav-row"
const menuId = 'centraldark-group-flyout'
type Anchor = { button: HTMLButtonElement; index: number; left: number; top: number; focus: boolean }

function groupButton(target: EventTarget | null): HTMLButtonElement | null {
  if (window.innerWidth < 640) return null
  const button = target instanceof Element ? target.closest<HTMLButtonElement>(selector) : null
  return button && controlGroups.some(group => group.label === button.getAttribute('aria-label')) ? button : null
}

/** Only our six contributed route buttons receive the flyout. Native navigation remains the
 *  fallback on mobile layouts and when the plugin is disposed. No native nodes move. */
export function GroupFlyout() {
  const [anchor, setAnchor] = useState<Anchor | null>(null)
  const current = useRef<Anchor | null>(null)
  const menu = useRef<HTMLDivElement>(null)
  const hoverTimer = useRef<number | undefined>(undefined)

  function cancelClose() { window.clearTimeout(hoverTimer.current) }
  function close(restoreFocus = false) {
    cancelClose()
    const old = current.current
    current.current = null
    setAnchor(null)
    if (old) {
      old.button.setAttribute('aria-expanded', 'false')
      old.button.removeAttribute('aria-controls')
      if (restoreFocus && old.button.isConnected) old.button.focus()
    }
  }

  useEffect(() => {
    const saved = new Map<HTMLButtonElement, [string | null, string | null, string | null]>()
    const mark = (button: HTMLButtonElement) => {
      if (!saved.has(button)) saved.set(button, [button.getAttribute('aria-haspopup'), button.getAttribute('aria-expanded'), button.getAttribute('aria-controls')])
      button.setAttribute('data-cdos-group-trigger', '')
      button.setAttribute('aria-haspopup', 'menu')
      button.setAttribute('aria-expanded', current.current?.button === button ? 'true' : 'false')
    }
    const restore = (button: HTMLButtonElement, attrs: [string | null, string | null, string | null]) => {
      button.removeAttribute('data-cdos-group-trigger')
      for (const [i, name] of ['aria-haspopup', 'aria-expanded', 'aria-controls'].entries()) {
        if (attrs[i] == null) button.removeAttribute(name)
        else button.setAttribute(name, attrs[i]!)
      }
    }
    const scan = () => {
      if (current.current && !groupButton(current.current.button)) close()
      for (const [button, attrs] of saved) {
        if (!button.isConnected || !groupButton(button)) { restore(button, attrs); saved.delete(button) }
      }
      document.querySelectorAll<HTMLButtonElement>(selector).forEach(button => {
        if (groupButton(button)) mark(button)
      })
    }
    scan()
    const nav = document.querySelector('[data-slot="global-nav"]')
    const observer = new MutationObserver(scan)
    if (nav) observer.observe(nav, { childList: true, subtree: true, attributes: true, attributeFilter: ['data-collapsed'] })
    const open = (button: HTMLButtonElement, focus: boolean) => {
      if (window.innerWidth < 640) return
      cancelClose()
      const index = controlGroups.findIndex(group => group.label === button.getAttribute('aria-label'))
      if (index < 0 || !controlGroups[index].items.length) return
      if (current.current?.button !== button) close()
      mark(button)
      const rect = button.getBoundingClientRect()
      const height = Math.min(window.innerHeight - 16, controlGroups[index].items.length * 43 + 16)
      const next = { button, index, left: Math.max(8, Math.min(rect.right + 8, window.innerWidth - 248)), top: Math.max(8, Math.min(rect.top, window.innerHeight - height - 8)), focus }
      current.current = next
      button.setAttribute('aria-expanded', 'true')
      button.setAttribute('aria-controls', menuId)
      setAnchor(next)
    }
    const over = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return
      const button = groupButton(event.target)
      if (button) {
        cancelClose()
        if (current.current?.button !== button) open(button, false)
      } else if (menu.current?.contains(event.target as Node)) cancelClose()
    }
    const out = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse' || !current.current) return
      const from = event.target as Node
      const to = event.relatedTarget as Node | null
      if (current.current.button.contains(from) || menu.current?.contains(from)) {
        if (to && (current.current.button.contains(to) || menu.current?.contains(to))) return
        cancelClose()
        hoverTimer.current = window.setTimeout(() => close(), 220)
      }
    }
    const click = (event: MouseEvent) => {
      const button = groupButton(event.target)
      if (!button || window.innerWidth < 640) return
      event.preventDefault()
      event.stopPropagation()
      open(button, true)
    }
    const outside = (event: PointerEvent) => {
      if (current.current && !groupButton(event.target) && !menu.current?.contains(event.target as Node)) close()
    }
    const scrolled = (event: Event) => {
      if (current.current && nav?.contains(event.target as Node)) close()
    }
    const resized = () => { if (current.current) close(); scan() }
    const signal = new AbortController()
    const opts = { signal: signal.signal, capture: true }
    document.addEventListener('pointerover', over, opts)
    document.addEventListener('pointerout', out, opts)
    document.addEventListener('click', click, opts)
    document.addEventListener('pointerdown', outside, opts)
    document.addEventListener('scroll', scrolled, opts)
    window.addEventListener('resize', resized, { signal: signal.signal })
    return () => {
      signal.abort()
      observer.disconnect()
      cancelClose()
      current.current = null
      for (const [button, attrs] of saved) restore(button, attrs)
    }
  }, [])

  useLayoutEffect(() => {
    if (anchor?.focus) menu.current?.querySelector<HTMLButtonElement>('button')?.focus()
  }, [anchor])

  if (!anchor) return null
  const group = controlGroups[anchor.index]
  const keyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Escape') { event.preventDefault(); close(true); return }
    if (event.key === 'Tab') { close(true); return }
    const buttons = Array.from(menu.current?.querySelectorAll<HTMLButtonElement>('button') ?? [])
    const i = buttons.indexOf(document.activeElement as HTMLButtonElement)
    const next = event.key === 'ArrowDown' ? (i + 1) % buttons.length : event.key === 'ArrowUp' ? (i + buttons.length - 1) % buttons.length : event.key === 'Home' ? 0 : event.key === 'End' ? buttons.length - 1 : null
    if (next != null) { event.preventDefault(); buttons[next]?.focus() }
  }
  return createPortal(<div id={menuId} ref={menu} aria-label={group.label} role="menu" className="cdos-flyout cdos-plugin-flyout" style={{left: anchor.left, top: anchor.top}} onKeyDown={keyDown} onPointerEnter={cancelClose}>
    {group.items.map(([id,label]) => {
      const Icon = icons[id] ?? Grid2X2
      return <button key={id} role="menuitem" type="button" onClick={() => { close(); host.navigate(id === 'hermes' ? '/' : '/centraldark-preview/' + id) }}>
        {id === 'hermes' || id === 'centraldark-halo' ? <CentralDarkEye size={18}/> : <Icon aria-hidden size={18} strokeWidth={1.75}/>}<span>{label}</span>
      </button>
    })}
  </div>, document.body)
}
