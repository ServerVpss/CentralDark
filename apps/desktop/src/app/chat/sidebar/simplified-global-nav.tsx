import { useStore } from '@nanostores/react'
import {
  Activity,
  BookOpen,
  BookText,
  Bot,
  Boxes,
  Cable,
  ChevronRight,
  Circle,
  ClipboardList,
  Clock3,
  Code2,
  Columns2,
  Compass,
  FileText,
  FolderKanban,
  Grid2X2,
  Layers3,
  LayoutGrid,
  ListChecks,
  MessageCircle,
  Monitor,
  PanelLeftClose,
  PanelLeftOpen,
  PenSquare,
  Radar,
  ScrollText,
  Search,
  Settings,
  ShieldCheck,
  Sparkles,
  Target,
  Wrench
} from 'lucide-react'
import {
  type CSSProperties,
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactNode,
  type PointerEvent as ReactPointerEvent,
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState
} from 'react'
import { createPortal } from 'react-dom'
import { useLocation } from 'react-router'

import figmaRobot from '@/assets/figma-rail-robot.svg'
import { BrandMark as CentralDarkTopBrand } from '@/components/centraldark-brand-mark'
import { CentralDarkEye } from '@/components/centraldark-eye'
import { Codicon } from '@/components/ui/codicon'
import { Tip, TipKeybindLabel } from '@/components/ui/tooltip'
import { useContributions } from '@/contrib/react/use-contributions'
import { $appLocaleVersion, isRegisteredLocale, useI18n, useI18nConfigStatus } from '@/i18n'
import { $requestedLocale } from '@/i18n/runtime'
import { browserUiScale } from '@/lib/browser-zoom'
import { lastInputModality } from '@/lib/input-modality'
import { isEditableTarget } from '@/lib/keybinds/combo'
import { cn } from '@/lib/utils'
import { openCommandPalette } from '@/store/command-palette'
import { $cronJobs } from '@/store/cron'
import {
  $globalNavCollapsed,
  $globalNavDragWidth,
  $globalNavEffectiveWidth,
  $globalNavWidth,
  clampGlobalNavDragWidth,
  clampGlobalNavWidth,
  GLOBAL_NAV_COLLAPSE_SNAP_PX,
  GLOBAL_NAV_COLLAPSED_WIDTH,
  GLOBAL_NAV_EXPAND_SNAP_PX,
  GLOBAL_NAV_MAX_WIDTH,
  GLOBAL_NAV_MIN_WIDTH,
  globalNavProgress,
  setGlobalNavCollapsed,
  setGlobalNavWidth
} from '@/store/global-nav'
import { recordIaAction } from '@/store/ia-metrics'
import type { IaAction } from '@/store/ia-metrics-contract'
import { $inboxAvailable, $inboxUnreadCount } from '@/store/inbox'
import { $sidebarOpen, toggleSidebarOpen } from '@/store/layout'
import { $selectedStoredSessionId } from '@/store/session'
import { $focusedSessionIsTile } from '@/store/session-focus'
import { applySidebarNavPrefs, SIDEBAR_NAV_PREFS_AREA } from '@/store/sidebar-nav'
import { $desktopVersion } from '@/store/updates'
import { useTheme } from '@/themes/context'

import { useConnectionsCopy } from '../../capabilities/connectors/redesign/connections-copy'
import { $pageHasSidebar, togglePageSidebar } from '../../overlays/page-sidebar'
import { preloadRailPage } from '../../page-views'
import { $widthClass } from '../../redesign/breakpoints'
import { PortalSettingsMenu } from '../../redesign/portal-settings-menu'
import { PortalUpdateRow } from '../../redesign/portal-update-row'
import {
  appViewForPath,
  ARTIFACTS_ROUTE,
  CAPABILITIES_ROUTE,
  CONNECTIONS_ROUTE,
  CRON_ROUTE,
  isOverlayView,
  NEW_CHAT_ROUTE,
  PROFILES_ROUTE,
  sessionRoute,
  SETTINGS_ROUTE
} from '../../routes'
import { routineNeedsAttention } from '../../routines/routine-model'
import { useRoutinesCopy } from '../../routines/routines-copy'
import { selectRoutine } from '../../routines/routines-store'
import { $openSheet } from '../../shell/shell-sheet'
import type { SidebarNavItem } from '../../types'

import centraldarkData from './centraldark-sections.json'
import { INBOX_NAV_ITEM, inboxNavShown } from './inbox-nav-badge'
import { useIaNavigationMetrics } from './use-ia-navigation-metrics'
import { useSimplifiedPluginPages } from './use-simplified-plugin-pages'

interface SimplifiedGlobalNavProps {
  onNavigate: (item: SidebarNavItem) => void
  footer?: ReactNode
  footerBell?: ReactNode
}

// Original NativeShell visual glyph map. Destinations stay with the Hermes router.
const CDOS_ICONS = {
  overview: LayoutGrid,
  compare: Columns2,
  register: ScrollText,
  queue: ListChecks,
  geral: Grid2X2,
  visao: LayoutGrid,
  jornada: Compass,
  portal: Monitor,
  sistema: Activity,
  admin: Settings,
  sync: Layers3,
  recibos: ClipboardList,
  raioxvivo: Radar,
  'builder-bolt': Boxes,
  centraldarkbot: Bot,
  design: Sparkles,
  arquitetura: FolderKanban,
  'agent-mode': Bot,
  'html-consolidation': FileText,
  forja: Wrench,
  'forja-regras': ShieldCheck,
  'forja-inventario': ClipboardList,
  'gram-permissions': ShieldCheck,
  hermes: CentralDarkEye,
  goals: Target,
  'dream-reviewer': Clock3,
  genesis: Sparkles,
  obsidian: BookText,
  pr1873: Code2,
  gram: MessageCircle,
  unigram: MessageCircle,
  downloads: FileText,
  'centraldark-halo': CentralDarkEye,
  evidencias: ClipboardList
} as const
const CDOS_GROUP_ICONS = {
  'Começar aqui': Compass,
  Acompanhar: Target,
  'Criar e montar': Grid2X2,
  'Forja (ferramentas)': Wrench,
  'Assistentes e ideias': Bot,
  'Mensagens e arquivos': MessageCircle
} as const
const HOSTED_NAV_ICONS = {
  chat: MessageCircle,
  profiles: Bot,
  connections: Cable,
  capabilities: Boxes,
  cron: Clock3
} as const

/** Only Chats keeps a list panel beside the stage (HADESK-265 §6). */
const PANEL_AREAS = new Set(['chat'])
/** Picking one of these in the rail lands on its top level, even when it is already on screen:
 *  Routines shows its list, not the routine opened last. */
const RAIL_LANDINGS: Partial<Record<string, () => void>> = { cron: () => selectRoutine(null) }
interface PanelToggle {
  shown: boolean
  toggle: () => void
  label: string
}

/** The open destination's own panel, which its rail button folds and brings back (Figma 1054:20985,
 *  1054:21668), so the way to collapse never moves: Chats toggles the chat sidebar, a page with a
 *  panel toggles that panel. Docked on a wide window, a sheet below it. Null when the destination is
 *  not open or has no panel. */
function usePanelToggle(): (area: string, active: boolean) => null | PanelToggle {
  const { t } = useI18n()
  const sidebarOpen = useStore($sidebarOpen)
  const wide = useStore($widthClass) === 'wide'
  const sheet = useStore($openSheet)
  const pageHasSidebar = useStore($pageHasSidebar)
  const copy = t.simplifiedAgents

  return (area, active) => {
    if (!active) {
      return null
    }

    if (area === 'chat') {
      const shown = wide ? sidebarOpen : sheet === 'sessions'

      return { shown, toggle: toggleSidebarOpen, label: shown ? copy.hideChats : copy.showChats }
    }

    if (!PANEL_AREAS.has(area) || !pageHasSidebar) {
      return null
    }

    const shown = wide ? sidebarOpen : sheet === 'page'

    return { shown, toggle: togglePageSidebar, label: shown ? copy.hidePanel : copy.showPanel }
  }
}

interface RailButtonProps {
  active: boolean
  area: string
  children: ReactNode
  collapsed: boolean
  /** Something here needs the user (Routines: a failed or overdue routine), as a dot or count. */
  alert?: string
  unreadCount?: number
  label: string
  metric?: IaAction
  onNavigate: () => void
  panel: null | PanelToggle
  /** Where the splash points; unset falls back to `area`, null keeps this button off the map. */
  spot?: null | string
}

/** One global nav destination. The same row tree paints at every width (HADESK-326): the icon pill
 *  and its label interpolate from CSS custom properties, so crossing a threshold never remounts or
 *  recentres the glyph. The row's tooltip stays mounted but dormant above p = 0. */
function RailButton({
  active,
  alert,
  area,
  children,
  collapsed,
  unreadCount = 0,
  label,
  metric,
  onNavigate,
  panel,
  spot
}: RailButtonProps) {
  const { t } = useI18n()
  const NativeIcon = HOSTED_NAV_ICONS[area as keyof typeof HOSTED_NAV_ICONS]
  const hostedLibrary = area === 'artifacts'
  const description = unreadCount > 0 ? t.inbox.unreadCount(unreadCount) : alert
  const tipLabel = description ? `${label} · ${description}` : label
  const handleClick = () => {
    if (metric) {
      recordIaAction(metric)
    }

    if (panel) {
      panel.toggle()

      return
    }

    // Arriving never reopens a panel the user folded away: hiding the chat list is this window's
    // choice and survives a trip through any other page; only the open destination's button folds it.
    onNavigate()
  }

  const row = (
    <button
      aria-current={active ? 'page' : undefined}
      aria-description={description}
      aria-expanded={panel ? panel.shown : undefined}
      aria-label={label}
      className={cn('cdos-nav-entry', active && 'cdos-active', area === 'plugin' && 'cdos-prominent')}
      // Rail destinations have no right-click menu: skip the app-wide fallback
      // menu, and keep the browser's own menu off in the Webapp too.
      data-context-menu-skip=""
      data-nav-spot={spot === null ? undefined : (spot ?? area)}
      onClick={handleClick}
      onContextMenu={event => event.preventDefault()}
      onFocus={() => preloadRailPage(area)}
      onPointerEnter={() => preloadRailPage(area)}
      type="button"
    >
      <span aria-hidden className="cdos-native-nav-glyph">
        {hostedLibrary ? (
          <BookOpen aria-hidden size={19} />
        ) : NativeIcon ? (
          <NativeIcon aria-hidden size={19} strokeWidth={1.75} />
        ) : area === 'plugin' && label === 'CENTRALDARK AGENTE' ? (
          <CentralDarkEye animated size={19} />
        ) : (
          children
        )}
        {alert && <span aria-hidden className="portal-nav-row-dot" data-slot="rail-alert" />}
        {unreadCount > 0 && <span aria-hidden data-slot="rail-alert" data-tone="news" />}
      </span>
      <span className="cdos-nav-label">{label}</span>
      {hostedLibrary && (
        <>
          <Circle aria-hidden className="cdos-library-pulse" fill="currentColor" size={6} strokeWidth={0} />
          <ChevronRight aria-hidden className="cdos-chevron" size={17} />
        </>
      )}
      {unreadCount > 0 && (
        <span aria-hidden className="portal-nav-row-count">
          {unreadCount}
        </span>
      )}
    </button>
  )

  return (
    <Tip
      disabled={!collapsed}
      label={panel ? <TipKeybindLabel actionId="view.toggleSidebar" text={panel.label} /> : tipLabel}
      placement="left-rail"
    >
      {row}
    </Tip>
  )
}

/** Blue Hermes wing badge (HADESK-265 §2: 16×28 vertical badge centred on the 16px icon column).
 *  It doubles as the rail's collapse/expand control — except in compact, where the rail is always
 *  the icon strip and the badge is decoration, not a control. */
function GlobalNavWingBadge({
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
  const glyph = <CentralDarkTopBrand className="cdos-top-mark" />

  if (compact) {
    return (
      <span aria-hidden className="portal-nav-wing-badge" data-slot="global-nav-badge">
        {glyph}
      </span>
    )
  }

  return (
    <Tip label={collapsed ? t.titlebar.showSidebar : t.titlebar.hideSidebar} placement="left-rail">
      <button
        aria-controls={navId}
        aria-expanded={!collapsed}
        aria-label={collapsed ? t.titlebar.showSidebar : t.titlebar.hideSidebar}
        className="portal-nav-wing-badge"
        data-slot="global-nav-badge"
        onClick={onToggle}
        type="button"
      >
        {glyph}
      </button>
    </Tip>
  )
}

/** The Routines destination's dot (proposal point 3): how many routines need attention, from the
 *  snapshot the sidebar sync keeps for every agent. Nothing when all is well. */
function useRoutinesAlert(): string | undefined {
  const jobs = useStore($cronJobs)
  const copy = useRoutinesCopy()
  const count = jobs.filter(job => routineNeedsAttention(job)).length

  return count ? copy.railAttention(count) : undefined
}

/** Width at which a collapsing label finishes fading; higher than the expanding start so text is
 *  gone before the edge sweeps across it. */
const COLLAPSING_LABEL_START = 0.45

const clamp01 = (value: number) => Math.min(1, Math.max(0, value))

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

function describeNavWidth(collapsed: boolean, width: number, ptBr: boolean): string {
  return ptBr
    ? collapsed
      ? 'Recolhido'
      : `Expandido, ${Math.round(width)} pixels de largura`
    : collapsed
      ? 'Collapsed'
      : `Expanded, ${Math.round(width)} pixels wide`
}

type NavDirection = 'collapsing' | 'expanding'

/** The CSS custom properties every painted dimension interpolates from: one progress value, so the
 *  icon pill, glyph, radii and label all travel together and nothing recentres mid-drag. */
function navProgressStyle(width: number, direction: NavDirection): CSSProperties {
  const progress = globalNavProgress(width)
  const start = direction === 'collapsing' ? COLLAPSING_LABEL_START : 0.3
  const span = direction === 'collapsing' ? 0.55 : 0.6
  const reveal = clamp01((progress - start) / span)
  const eased = 1 - Math.pow(1 - reveal, 3)

  return {
    '--nav-count-opacity': clamp01((progress - 0.7) / 0.3),
    '--nav-glyph-size': `${20 - 4 * progress}px`,
    '--nav-label-opacity': progress === 0 ? 0 : reveal,
    '--nav-label-x': `${(1 - eased) * -8}px`,
    '--nav-p': progress,
    '--nav-row-radius': `${8 - 2 * progress}px`,
    '--nav-search-opacity': clamp01((progress - 0.75) / 0.25),
    '--nav-unread-opacity': 1 - clamp01((progress - 0.6) / 0.3)
  } as CSSProperties
}

/** Hover-open delay for the resize handle, matching `Tip`'s default: a cursor crossing the
 *  six-pixel strip with no intent must not flash the hint. */
const RESIZE_TIP_DELAY_MS = 200

/** Minimum vertical clearance from the rail's top and bottom edges to the drag pill's centre, so
 *  the ~26px release hint stays inside the rail and clear of top/bottom chrome at drag extremes. */
const DRAG_PILL_EDGE_INSET_PX = 24

function clampDragPillY(localY: number, railHeight: number): number {
  const safeY = Number.isFinite(localY) ? localY : DRAG_PILL_EDGE_INSET_PX

  if (railHeight <= 0) {
    return Math.max(DRAG_PILL_EDGE_INSET_PX, Math.round(safeY))
  }

  const inset = Math.min(DRAG_PILL_EDGE_INSET_PX, railHeight / 2)

  return Math.round(Math.min(railHeight - inset, Math.max(inset, safeY)))
}

/** True only when keyboard input drove the focus — the one focus state allowed to keep the
 *  separator's tip open. Radix opens a tip on ANY trigger focus, so a pointer click or drag must
 *  never latch it; the device behind the last interaction (not `:focus-visible`, which Chromium
 *  reports after mouse-driven focus restores) is `suppressNonKeyboardFocusOpen`'s own gate. */
function hasKeyboardFocus(): boolean {
  return lastInputModality() === 'keyboard'
}

/** Manages global nav sidebar width CSS var sync, `[` keyboard toggle, edge drag-resize/collapse and
 *  the splitter's keyboard/resize contract (HADESK-326). */
function useGlobalNavResize() {
  const { locale } = useI18n()
  const ptBr = locale === 'pt-br'
  const widthClass = useStore($widthClass)
  const compact = widthClass === 'compact'
  const storedCollapsed = useStore($globalNavCollapsed)
  const collapsed = compact || storedCollapsed
  const dragWidth = useStore($globalNavDragWidth)
  const storedEffectiveWidth = useStore($globalNavEffectiveWidth)
  const effectiveWidth = compact ? GLOBAL_NAV_COLLAPSED_WIDTH : storedEffectiveWidth
  const progress = globalNavProgress(effectiveWidth)
  const [dragging, setDragging] = useState(false)
  const [direction, setDirection] = useState<NavDirection>('expanding')
  const [suppressHover, setSuppressHover] = useState(false)
  const [announcement, setAnnouncement] = useState('')
  const [ariaValueText, setAriaValueText] = useState(() => describeNavWidth(collapsed, effectiveWidth, ptBr))
  useEffect(() => {
    setAriaValueText(describeNavWidth(collapsed, effectiveWidth, ptBr))
  }, [collapsed, effectiveWidth, ptBr])
  const dragRef = useRef<{ moved: boolean; startX: number; startWidth: number } | null>(null)
  const navRef = useRef<HTMLElement | null>(null)
  const cleanupDragRef = useRef<(() => void) | null>(null)
  const crossedCollapseSnap = useRef(false)
  const navId = useId()

  // HADESK-326 tooltip lifecycle: a 6px strip has no room for a linger. The hint is hover-only
  // (opened by our timer, closed the instant the pointer leaves) or keyboard-focus-only; Radix's
  // own hover/focus transitions are gated so a click/drag can never latch it open.
  const [tipOpen, setTipOpen] = useState(false)
  const tipTimerRef = useRef<number | null>(null)
  const pointerInsideRef = useRef(false)
  const suppressHoverRef = useRef(false)
  const keyboardFocusRef = useRef(false)

  const cancelTipTimer = useCallback(() => {
    if (tipTimerRef.current !== null) {
      window.clearTimeout(tipTimerRef.current)
      tipTimerRef.current = null
    }
  }, [])

  const closeResizeTip = useCallback(() => {
    cancelTipTimer()
    setTipOpen(false)
  }, [cancelTipTimer])

  /** Hover may open the hint only while the pointer is on the strip, no drag owns the pointer,
   *  and a release has not muted the edge. */
  const canHoverOpenTip = useCallback(
    () => pointerInsideRef.current && !dragRef.current && !suppressHoverRef.current,
    []
  )

  const scheduleResizeTip = useCallback(() => {
    if (tipTimerRef.current !== null) {
      return
    }

    tipTimerRef.current = window.setTimeout(() => {
      tipTimerRef.current = null

      if (canHoverOpenTip()) {
        setTipOpen(true)
      }
    }, RESIZE_TIP_DELAY_MS)
  }, [canHoverOpenTip])

  const onResizeTipOpenChange = useCallback(
    (open: boolean) => {
      if (open) {
        // Radix also requests an open on its own hover/focus timers. Accept only when the
        // pointer is deliberately on the strip or the separator holds keyboard focus.
        if (keyboardFocusRef.current || canHoverOpenTip()) {
          cancelTipTimer()
          setTipOpen(true)
        }

        return
      }

      // Radix's pointerleave close must not dismiss a tip that Tab focus still owns.
      if (!keyboardFocusRef.current) {
        closeResizeTip()
      }
    },
    [cancelTipTimer, canHoverOpenTip, closeResizeTip]
  )

  /** Fold or unfold the rail in ONE layout pass. The click path never animates the painted
   *  width: a per-frame width change relaid out the workspace, the transcript and the terminal
   *  (with every ResizeObserver they own) 15–30 times for a motion the user reads in two. The
   *  rail's own label/count fades ride the compositor (portal-shell.css) instead. */
  const settle = useCallback(
    (nextCollapsed: boolean, width: number) => {
      const start = $globalNavEffectiveWidth.get()
      const target = nextCollapsed ? GLOBAL_NAV_COLLAPSED_WIDTH : clampGlobalNavWidth(width)

      setDirection(target < start ? 'collapsing' : 'expanding')
      setAriaValueText(describeNavWidth(nextCollapsed, target, ptBr))

      if (nextCollapsed !== $globalNavCollapsed.get()) {
        setAnnouncement(
          ptBr
            ? nextCollapsed
              ? 'Menu recolhido'
              : 'Menu expandido'
            : nextCollapsed
              ? 'Sidebar collapsed'
              : 'Sidebar expanded'
        )
      }

      setGlobalNavCollapsed(nextCollapsed)

      if (!nextCollapsed) {
        setGlobalNavWidth(width)
      }

      // Clear LAST: while it is set the painted width is already the target, so neither the old
      // expanded width nor the collapsed strip can flash between the store writes.
      $globalNavDragWidth.set(null)
    },
    [ptBr]
  )

  const toggleNav = useCallback(() => {
    // Compact lays the rail out at its icon width; there is no remembered width to open here, and
    // toggling would only rewrite the stored preference a wide window should keep.
    if (compact) {
      return
    }

    if (globalNavProgress($globalNavEffectiveWidth.get()) === 0) {
      settle(false, $globalNavWidth.get())
    } else {
      settle(true, GLOBAL_NAV_COLLAPSED_WIDTH)
    }
  }, [compact, settle])

  useEffect(() => {
    return () => {
      cancelTipTimer()
      cleanupDragRef.current?.()
      $globalNavDragWidth.set(null)
    }
  }, [cancelTipTimer])

  // Mirror live sidebar width onto :root so workspace frames, overlays, and status bar stay aligned.
  useLayoutEffect(() => {
    const root = document.documentElement
    root.style.setProperty('--portal-rail-width', `${effectiveWidth}px`)
    root.dataset.globalNavCollapsed = collapsed ? 'true' : 'false'

    return () => {
      root.style.removeProperty('--portal-rail-width')
      delete root.dataset.globalNavCollapsed
    }
  }, [collapsed, effectiveWidth])

  // `[` toggles the global nav sidebar between collapsed (80px) and remembered expanded width (§4).
  // Capture phase runs ahead of chat type-to-focus in use-keybinds.ts so `[` works on Chat too.
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (
        event.key !== '[' ||
        event.repeat ||
        event.isComposing ||
        event.metaKey ||
        event.ctrlKey ||
        event.altKey ||
        event.defaultPrevented
      ) {
        return
      }

      if (dragRef.current || isEditableTarget(event.target)) {
        return
      }

      if (
        document.querySelector(
          '[role="menu"], [role="dialog"], [role="alertdialog"], [role="listbox"], [aria-modal="true"]'
        ) !== null
      ) {
        return
      }

      event.preventDefault()
      event.stopPropagation()
      toggleNav()
    }

    window.addEventListener('keydown', onKeyDown, true)

    return () => window.removeEventListener('keydown', onKeyDown, true)
  }, [toggleNav])

  const onResizePointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.button !== 0 || compact) {
      return
    }

    const handle = event.currentTarget
    // Focus that Tab granted survives a click on the strip; focus a pointer granted does not.
    const keyboardOwnedFocus = keyboardFocusRef.current

    // A pointer never owns the hint: cancel a pending hover open, and drop pointer-granted focus
    // so Radix's focus-open cannot outlive the cursor.
    keyboardFocusRef.current = false
    closeResizeTip()
    pointerInsideRef.current = true
    suppressHoverRef.current = false

    if (document.activeElement === handle && !keyboardOwnedFocus) {
      handle.blur()
    }

    // No mouse focus on the separator: Radix opens a tip on ANY trigger focus, so a click or drag
    // would latch the hint to the strip after the pointer left.
    event.preventDefault()
    cleanupDragRef.current?.()

    const pointerId = event.pointerId
    const nav = navRef.current
    const navRect = nav?.getBoundingClientRect()
    const scale = browserUiScale(nav, navRect)
    const navTop = navRect?.top ?? 0
    const navHeight = navRect && navRect.height > 0 ? navRect.height / scale : 0
    const isRtl = getComputedStyle(document.documentElement).direction === 'rtl'
    const startWidth = $globalNavEffectiveWidth.get()
    const wasCollapsed = startWidth <= GLOBAL_NAV_COLLAPSED_WIDTH
    let lastPillY: null | number = null

    const updateDragPillY = (clientY: number) => {
      if (wasCollapsed || !nav) {
        return
      }

      const nextY = clampDragPillY((clientY - navTop) / scale, navHeight)

      if (nextY !== lastPillY) {
        lastPillY = nextY
        nav.style.setProperty('--nav-drag-pill-y', `${nextY}px`)
      }
    }

    dragRef.current = { moved: false, startX: event.clientX, startWidth }
    $globalNavDragWidth.set(startWidth)
    updateDragPillY(event.clientY)
    setDragging(true)
    setSuppressHover(false)
    crossedCollapseSnap.current = false
    handle.setPointerCapture?.(pointerId)

    const onMove = (moveEvent: PointerEvent) => {
      const drag = dragRef.current

      if (!drag) {
        return
      }

      // The pointer went up somewhere the window missed (e.g. another app stole it): end the drag.
      if (moveEvent.buttons === 0) {
        finish()

        return
      }

      updateDragPillY(moveEvent.clientY)

      const rawDelta = moveEvent.clientX - drag.startX
      const delta = isRtl ? -rawDelta : rawDelta

      if (Math.abs(delta) > 3) {
        drag.moved = true
      }

      const previous = $globalNavDragWidth.get() ?? drag.startWidth
      const next = clampGlobalNavDragWidth(drag.startWidth + delta)

      if (next !== previous) {
        setDirection(next < previous ? 'collapsing' : 'expanding')
      }

      $globalNavDragWidth.set(next)

      if (!wasCollapsed && next < GLOBAL_NAV_COLLAPSE_SNAP_PX && !crossedCollapseSnap.current) {
        crossedCollapseSnap.current = true
        setAnnouncement(ptBr ? 'Solte para recolher' : 'Release to collapse')
      }
    }

    const detach = () => {
      dragRef.current = null
      cleanupDragRef.current = null
      nav?.style.removeProperty('--nav-drag-pill-y')
      setDragging(false)
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', finish)
      window.removeEventListener('pointercancel', finish)
      window.removeEventListener('blur', finish)
      handle.removeEventListener('lostpointercapture', finish)

      if (handle.hasPointerCapture?.(pointerId)) {
        handle.releasePointerCapture(pointerId)
      }
    }

    const finish = () => {
      const drag = dragRef.current

      if (!drag) {
        return
      }

      // Already rubber-banded once in onMove: releasing hands the painted width straight to the snap.
      const finalWidth = $globalNavDragWidth.get() ?? drag.startWidth
      detach()
      // Hide the blue line and its hint until the pointer leaves and comes back.
      suppressHoverRef.current = true
      setSuppressHover(true)
      closeResizeTip()

      if (!drag.moved) {
        if (wasCollapsed) {
          settle(false, $globalNavWidth.get())
        } else {
          settle(true, GLOBAL_NAV_COLLAPSED_WIDTH)
        }

        return
      }

      if (wasCollapsed) {
        if (finalWidth > GLOBAL_NAV_EXPAND_SNAP_PX) {
          settle(false, Math.max(GLOBAL_NAV_MIN_WIDTH, finalWidth))
        } else {
          settle(true, GLOBAL_NAV_COLLAPSED_WIDTH)
        }

        return
      }

      if (finalWidth < GLOBAL_NAV_COLLAPSE_SNAP_PX) {
        settle(true, GLOBAL_NAV_COLLAPSED_WIDTH)
      } else {
        settle(false, finalWidth)
      }
    }

    cleanupDragRef.current = detach
    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerup', finish)
    window.addEventListener('pointercancel', finish)
    window.addEventListener('blur', finish)
    handle.addEventListener('lostpointercapture', finish)
  }

  const onResizeKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    const current = $globalNavEffectiveWidth.get()
    const isCollapsed = globalNavProgress(current) === 0

    if (event.key === 'Escape') {
      keyboardFocusRef.current = false
      closeResizeTip()

      return
    }

    if (event.key === 'Enter' || event.key === ' ' || event.key === 'Spacebar') {
      event.preventDefault()
      event.stopPropagation()
      toggleNav()
    } else if (event.key === 'ArrowRight') {
      event.preventDefault()
      event.stopPropagation()
      settle(false, isCollapsed ? $globalNavWidth.get() : clampGlobalNavWidth(current + 8))
    } else if (event.key === 'ArrowLeft' && !isCollapsed) {
      event.preventDefault()
      event.stopPropagation()

      if (current <= GLOBAL_NAV_MIN_WIDTH) {
        settle(true, GLOBAL_NAV_COLLAPSED_WIDTH)
      } else {
        settle(false, clampGlobalNavWidth(current - 8))
      }
    }
  }

  const onResizeFocus = () => {
    const width = $globalNavEffectiveWidth.get()
    setAriaValueText(describeNavWidth(globalNavProgress(width) === 0, width, ptBr))

    if (hasKeyboardFocus()) {
      keyboardFocusRef.current = true
      cancelTipTimer()
      setTipOpen(true)
    }
  }

  const onResizePointerEnter = () => {
    pointerInsideRef.current = true
    suppressHoverRef.current = false
    setSuppressHover(false)

    if (!dragging && !keyboardFocusRef.current) {
      scheduleResizeTip()
    }
  }

  const onResizePointerLeave = () => {
    pointerInsideRef.current = false
    suppressHoverRef.current = false
    setSuppressHover(false)

    if (!keyboardFocusRef.current) {
      closeResizeTip()
    }
  }

  const onResizeBlur = () => {
    keyboardFocusRef.current = false
    closeResizeTip()
  }

  const collapsingPreview = !collapsed && dragging && dragWidth !== null && dragWidth < GLOBAL_NAV_COLLAPSE_SNAP_PX
  const resizeHint = ptBr
    ? collapsed
      ? 'Arraste para redimensionar · clique para expandir'
      : 'Arraste para redimensionar · clique para recolher'
    : collapsed
      ? 'Drag to resize · click to expand'
      : 'Drag to resize · click to collapse'

  return {
    announcement,
    ariaValueText,
    collapsed: progress === 0,
    collapsingPreview,
    compact,
    direction,
    dragging,
    effectiveWidth,
    navId,
    navRef,
    onResizeBlur,
    onResizeFocus,
    onResizeKeyDown,
    onResizePointerDown,
    onResizePointerEnter,
    onResizePointerLeave,
    onResizeTipOpenChange,
    progress,
    resizeHint,
    suppressHover,
    tipOpen,
    toggleNav
  }
}

/** The redesign's global nav sidebar (HADESK-265 / Figma 2660:22050, HADESK-326): a 218px default
 *  labelled sidebar that resizes 160–420px and collapses to a 56px icon strip, one row tree at
 *  every width so the glyphs and their labels interpolate instead of swapping. */
export function SimplifiedGlobalNav({ onNavigate, footer, footerBell }: SimplifiedGlobalNavProps) {
  const [flyout, setFlyout] = useState<{ key: string; pinned: boolean } | null>(null)
  const [flyoutPosition, setFlyoutPosition] = useState<{ key: string; left: number; top: number } | null>(null)
  const flyoutRef = useRef<HTMLDivElement>(null)
  const triggerRefs = useRef(new Map<string, HTMLButtonElement>())
  const closeTimer = useRef<number | null>(null)
  const { t, locale, setLocale } = useI18n()
  const { isLoadingConfig, configLoadError } = useI18nConfigStatus()
  const localeVersion = useStore($appLocaleVersion)
  const requestedLocale = useStore($requestedLocale)
  const desktopVersion = useStore($desktopVersion)
  const { setMode, setTheme } = useTheme()
  useEffect(() => {
    const key = 'centraldark-visual-initial-appearance-v1'
    if (window.localStorage.getItem(key)) {
      return
    }
    setTheme('noir')
    setMode('dark')
    window.localStorage.setItem(key, '1')
  }, [setMode, setTheme])
  useEffect(() => {
    // The offline visual host has no config persistence; default this mount only.
    if (typeof window.hermesDesktop?.api === 'function' || isLoadingConfig || configLoadError) {
      return
    }
    if (locale !== 'en' || requestedLocale !== null || !isRegisteredLocale('pt-br')) {
      return
    }
    void setLocale('pt-br').catch(() => undefined)
  }, [configLoadError, isLoadingConfig, locale, localeVersion, requestedLocale, setLocale])
  const { pathname, search } = useLocation()
  const focusedSessionIsTile = useStore($focusedSessionIsTile)
  // Chats goes to the main chat's route, never a tile's: the route names the main chat, so a focused
  // tile returns to the layout it sits in instead of being pulled into the main pane.
  const sessionId = useStore($selectedStoredSessionId)
  const panelFor = usePanelToggle()
  const connCopy = useConnectionsCopy()
  const {
    announcement,
    ariaValueText,
    collapsed,
    collapsingPreview,
    compact,
    direction,
    dragging,
    effectiveWidth,
    navId,
    navRef,
    onResizeBlur,
    onResizeFocus,
    onResizeKeyDown,
    onResizePointerDown,
    onResizePointerEnter,
    onResizePointerLeave,
    onResizeTipOpenChange,
    progress,
    resizeHint,
    suppressHover,
    tipOpen,
    toggleNav
  } = useGlobalNavResize()
  const routeView =
    pathname === SETTINGS_ROUTE && new URLSearchParams(search).get('agentProfile')
      ? 'profiles'
      : appViewForPath(pathname)
  // A focused tile makes the rail follow the chat, except under an overlay (Settings): that covers
  // the whole tree, so Chats must navigate back instead of folding a sidebar nobody can see.
  const view = focusedSessionIsTile && !isOverlayView(routeView) ? 'chat' : routeView
  const pluginPages = useSimplifiedPluginPages()
  const navPrefs = useContributions(SIDEBAR_NAV_PREFS_AREA)
  const inboxAvailable = useStore($inboxAvailable)
  const inboxUnreadCount = useStore($inboxUnreadCount)
  const routinesAlert = useRoutinesAlert()
  useIaNavigationMetrics(view)
  // (the session list, the profile switcher), so a nav preference never moves or hides them, just as
  // Settings stays at the foot. The rest are classic's nav rows by the same ids, and plugin pages.
  const anchored = [
    {
      id: 'chat',
      label: t.simplifiedAgents.chats,
      icon: 'comment-discussion',
      area: 'chat',
      route: sessionId ? sessionRoute(sessionId) : NEW_CHAT_ROUTE,
      active: view === 'chat',
      metric: 'ia.rail.chat',
      spot: undefined
    },
    {
      id: 'profiles',
      label: t.profiles.title,
      icon: 'robot',
      area: 'profiles',
      route: PROFILES_ROUTE,
      active: view === 'profiles',
      metric: 'ia.rail.profiles',
      spot: undefined
    }
  ] as const

  const movable = [
    {
      // The redesign's Connections keeps the splash's capability spotlight: its "connections" row
      // points at the apps surface this rail button opens.
      id: 'connections',
      label: locale === 'pt-br' ? 'Conexões' : connCopy.page.title,
      icon: 'symbol-misc',
      area: 'connections',
      route: CONNECTIONS_ROUTE,
      active: view === 'connections',
      metric: 'ia.rail.capabilities',
      spot: 'capabilities'
    },
    {
      id: 'capabilities',
      label: 'Hermes Market',
      icon: 'plug',
      area: 'capabilities',
      route: CAPABILITIES_ROUTE,
      active: view === 'capabilities',
      // One counter covers both halves of the split, so the telemetry schema stays put.
      metric: 'ia.rail.capabilities',
      spot: null
    },
    {
      id: 'artifacts',
      label: t.simplifiedAgents.library,
      icon: 'files',
      area: 'artifacts',
      route: ARTIFACTS_ROUTE,
      active: view === 'artifacts',
      metric: 'ia.rail.artifacts',
      spot: undefined
    },
    // Figma's Routines glyph is a clock (16292:15264).
    {
      id: 'cron',
      label: t.cron.title,
      icon: 'clock',
      area: 'cron',
      route: CRON_ROUTE,
      active: view === 'cron',
      metric: 'ia.rail.cron',
      spot: undefined
    }
  ] as const

  const coreItem = ({ icon, ...item }: (typeof anchored)[number] | (typeof movable)[number]) => ({
    ...item,
    // Figma's rail robot (906:19430) fills the glyph box on the other glyphs' pixel grid; the agent
    // tile's robot is the same drawing at three quarters, so the rail keeps its own asset.
    icon: (props: { className?: string }) =>
      icon === 'robot' ? (
        <span
          aria-hidden
          className={cn('portal-rail-robot bg-current', props.className)}
          style={{ mask: `url("${figmaRobot}") center / contain no-repeat` }}
        />
      ) : (
        <Codicon name={icon} {...props} />
      )
  })

  const items = [
    ...anchored.map(coreItem),
    ...applySidebarNavPrefs(
      [
        ...movable.map(coreItem),
        {
          ...INBOX_NAV_ITEM,
          label: t.sidebar.nav.inbox,
          area: 'inbox',
          active: view === 'inbox',
          metric: undefined,
          spot: undefined
        },
        ...pluginPages.map(page => ({
          ...page,
          area: 'plugin' as const,
          metric: 'ia.rail.plugin' as const,
          spot: undefined,
          // A plugin page owns its route's subtree (`/board/settings` is still the board).
          active: !focusedSessionIsTile && (pathname === page.route || pathname.startsWith(`${page.route}/`))
        }))
      ].filter(inboxNavShown(inboxAvailable)),
      navPrefs
    )
  ]

  let pluginSplit = items.length

  while (pluginSplit > 0 && items[pluginSplit - 1].area === 'plugin') {
    pluginSplit -= 1
  }

  const primaryItems = items.slice(0, pluginSplit)
  const pluginItems = items.slice(pluginSplit)
  const jarvisItem = items.find(item => item.area === 'plugin' && item.route === '/centraldark-jarvis')
  const visualItem = pluginItems.find(item => item.route === '/sala-de-controle')
  const recordItem = pluginItems.find(item => item.route === '/centraldark-registros')
  const followupRoutes = {
    overview: '/centraldark-visao-geral',
    compare: '/centraldark-comparar',
    register: '/centraldark-historico',
    queue: '/centraldark-o-que-falta'
  } as const
  const followupPaths: readonly string[] = Object.values(followupRoutes)
  const remainingPluginItems = pluginItems.filter(
    item =>
      item !== jarvisItem &&
      item !== visualItem &&
      item !== recordItem &&
      (!item.route || (!followupPaths.includes(item.route) && !item.route.startsWith('/centraldark-preview/')))
  )
  const libraryItem = primaryItems.find(item => item.id === 'artifacts')
  const mainItems = primaryItems.filter(item => item.id !== 'artifacts' && item !== jarvisItem)

  const renderRailItem = (item: (typeof items)[number]) => (
    <RailButton
      active={item.active}
      alert={item.area === 'cron' ? routinesAlert : undefined}
      area={item.area}
      collapsed={collapsed}
      key={item.id}
      label={item.label}
      metric={item.metric}
      onNavigate={() => {
        RAIL_LANDINGS[item.area]?.()
        onNavigate(item)
      }}
      panel={panelFor(item.area, item.active)}
      spot={item.spot}
      unreadCount={item.area === 'inbox' ? inboxUnreadCount : undefined}
    >
      <item.icon />
    </RailButton>
  )

  const cancelFlyoutClose = () => {
    if (closeTimer.current !== null) {
      window.clearTimeout(closeTimer.current)
      closeTimer.current = null
    }
  }
  const dismissFlyout = () => {
    cancelFlyoutClose()
    setFlyout(null)
  }
  const hoverGroup = (key: string, event: ReactPointerEvent) => {
    if (event.pointerType !== 'mouse') {
      return
    }
    cancelFlyoutClose()
    setFlyout(previous => (previous?.key === key ? previous : { key, pinned: false }))
  }
  const leaveGroup = (event: ReactPointerEvent) => {
    if (event.pointerType !== 'mouse' || flyout?.pinned) {
      return
    }
    cancelFlyoutClose()
    closeTimer.current = window.setTimeout(() => {
      setFlyout(previous => (previous?.pinned ? previous : null))
      closeTimer.current = null
    }, 240)
  }
  const clickGroup = (key: string) => {
    cancelFlyoutClose()
    setFlyout(previous => (previous?.key === key && previous.pinned ? null : { key, pinned: true }))
  }
  const flyoutItems = flyout
    ? (centraldarkData.sections
        .find(section => section.label === flyout.key)
        ?.items.filter(([id]) => id !== 'biblioteca' && id !== 'pendencias') ?? [])
    : []
  if (flyout?.key === 'Acompanhar') {
    flyoutItems.push(['evidencias', 'Evidências'])
  }
  const flyoutKey = flyout?.key
  useLayoutEffect(() => {
    if (!flyoutKey) {
      return
    }
    const panel = flyoutRef.current
    const sidebar = navRef.current
    if (!panel || !sidebar) {
      return
    }
    const reposition = () => {
      const trigger = triggerRefs.current.get(flyoutKey)
      if (!trigger) {
        return
      }
      const triggerRect = trigger.getBoundingClientRect()
      const rightEdge = sidebar.getBoundingClientRect().right + 6
      const fitsRight = rightEdge + panel.offsetWidth <= window.innerWidth - 8
      const left = Math.max(
        8,
        fitsRight ? rightEdge : Math.min(triggerRect.left, window.innerWidth - panel.offsetWidth - 8)
      )
      const top = Math.max(
        8,
        Math.min(fitsRight ? triggerRect.top : triggerRect.bottom + 6, window.innerHeight - panel.offsetHeight - 8)
      )
      setFlyoutPosition(previous =>
        previous?.key === flyoutKey && previous.left === left && previous.top === top
          ? previous
          : { key: flyoutKey, left, top }
      )
    }
    const raf = window.requestAnimationFrame(reposition)
    const observer = new ResizeObserver(reposition)
    observer.observe(sidebar)
    observer.observe(panel)
    window.addEventListener('resize', reposition)
    window.addEventListener('scroll', reposition, true)
    return () => {
      window.cancelAnimationFrame(raf)
      observer.disconnect()
      window.removeEventListener('resize', reposition)
      window.removeEventListener('scroll', reposition, true)
    }
  }, [flyoutKey, effectiveWidth, collapsed])
  useEffect(() => {
    if (!flyout) {
      return
    }
    const closeOutside = (event: PointerEvent) => {
      if (
        !flyoutRef.current?.contains(event.target as Node) &&
        !(event.target as Element).closest?.('[data-cdos-flyout-trigger]')
      ) {
        dismissFlyout()
      }
    }
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        dismissFlyout()
        triggerRefs.current.get(flyout.key)?.focus()
      }
    }
    document.addEventListener('pointerdown', closeOutside)
    document.addEventListener('keydown', handleEscape)
    return () => {
      document.removeEventListener('pointerdown', closeOutside)
      document.removeEventListener('keydown', handleEscape)
    }
  }, [flyout])

  return (
    <nav
      aria-label={t.updates.appName}
      className={cn('portal-rail portal-global-nav cdos-sidebar shrink-0', collapsed && 'cdos-collapsed')}
      data-collapsed={collapsed ? 'true' : 'false'}
      data-dragging={dragging ? 'true' : undefined}
      data-expanded={progress === 1 ? 'true' : undefined}
      data-nav-direction={direction}
      data-slot="global-nav"
      data-suppress-hover={suppressHover ? 'true' : undefined}
      id={navId}
      ref={navRef}
      style={{ ...navProgressStyle(effectiveWidth, direction), width: `${effectiveWidth}px` }}
    >
      <div className="cdos-sidebar-header" data-slot="global-nav-header" data-window-drag="">
        <div className="cdos-brand">
          <CentralDarkTopBrand className="cdos-brand-box" />
          <span className="cdos-brand-text">
            <strong>CentralDark</strong>
            <small>HARNES · OS</small>
          </span>
        </div>
        <RailCollapseToggle collapsed={collapsed} compact={compact} navId={navId} onToggle={toggleNav} />
      </div>
      <div
        className={cn(
          'cdos-sidebar-scroll',
          remainingPluginItems.length > 0 ? 'shrink-0' : 'min-h-0 flex-1 overflow-y-auto'
        )}
        data-slot="rail-core"
      >
        <button
          aria-current={jarvisItem?.active ? 'page' : undefined}
          className={cn('cdos-nav-entry cdos-prominent', jarvisItem?.active && 'cdos-active')}
          disabled={!jarvisItem}
          onClick={jarvisItem ? () => onNavigate(jarvisItem) : undefined}
          type="button"
        >
          <PenSquare aria-hidden="true" size={19} strokeWidth={1.75} />
          <span className="cdos-nav-label">SEGREDO AGENTE/JARVIS</span>
        </button>
        {visualItem && renderRailItem(visualItem)}
        <div className="cdos-hermes-navigation">{mainItems.map(renderRailItem)}</div>
        <div className="cdos-heading">ACOMPANHAMENTO</div>
        <div className="cdos-navigation">
          {(
            [
              ['overview', 'Visão geral'],
              ['compare', 'Comparar'],
              ['register', 'Registros'],
              ['queue', 'O que falta']
            ] as const
          ).map(([id, label]) => {
            const Icon = CDOS_ICONS[id]
            const destination =
              items.find(item => item.route === followupRoutes[id]) ?? (id === 'register' ? recordItem : undefined)
            return (
              <button
                aria-current={destination?.active ? 'page' : undefined}
                aria-label={destination ? label : label + ' · integração pendente'}
                className={cn('cdos-nav-entry', destination?.active && 'cdos-active')}
                disabled={!destination}
                key={id}
                onClick={destination ? () => onNavigate(destination) : undefined}
                type="button"
              >
                <Icon aria-hidden="true" size={19} strokeWidth={1.75} />
                <span className="cdos-nav-label">{label}</span>
              </button>
            )
          })}
        </div>
        {libraryItem && <div className="cdos-section">{renderRailItem(libraryItem)}</div>}
        <div className="cdos-sidebar-divider" />
        {centraldarkData.sections.map(section => {
          const Icon = CDOS_GROUP_ICONS[section.label as keyof typeof CDOS_GROUP_ICONS] ?? Compass
          const entries = section.items.filter(([id]) => id !== 'biblioteca' && id !== 'pendencias')
          if (section.label === 'Acompanhar') {
            entries.push(['evidencias', 'Evidências'])
          }
          if (!entries.length) {
            return null
          }
          const displayLabel = section.label
          return (
            <div
              className="cdos-section cdos-flyout-anchor"
              key={section.label}
              onPointerEnter={event => hoverGroup(section.label, event)}
              onPointerLeave={leaveGroup}
            >
              <button
                aria-controls="cdos-flyout-menu"
                aria-expanded={flyout?.key === section.label}
                aria-haspopup="menu"
                aria-label={displayLabel}
                className="cdos-section-trigger"
                data-cdos-flyout-trigger={section.label}
                onClick={() => clickGroup(section.label)}
                ref={node => {
                  if (node) {
                    triggerRefs.current.set(section.label, node)
                  } else {
                    triggerRefs.current.delete(section.label)
                  }
                }}
                type="button"
              >
                <Icon aria-hidden="true" size={19} />
                <span className="cdos-nav-label">{displayLabel}</span>
                <ChevronRight aria-hidden="true" className="cdos-chevron" size={17} />
              </button>
            </div>
          )
        })}
        <div className="cdos-hermes-tools">
          <button
            aria-label={t.titlebar.search}
            className="cdos-nav-entry"
            onClick={() => openCommandPalette()}
            type="button"
          >
            <Search aria-hidden="true" size={19} strokeWidth={1.75} />
            <span className="cdos-nav-label">{t.titlebar.search}</span>
          </button>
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
        <div className="cdos-sidebar-settings cdos-native-chrome">
          <span className="cdos-brand-box">
            <CentralDarkEye size={25} />
          </span>
          <span className="cdos-brand-text">
            <strong>CentralDark</strong>
            <small>HARNES · OS</small>
          </span>
          <div className="cdos-native-chrome-actions">
            {footerBell}
            <PortalSettingsMenu active={view === 'settings'} />
          </div>
        </div>
        {footer}
        <PortalUpdateRow />
        <div className="cdos-sidebar-footer" data-slot="cdos-sidebar-version">
          <span aria-hidden="true">#</span>
          <span>
            {desktopVersion?.appVersion && desktopVersion.appVersion !== 'unknown'
              ? `v${desktopVersion.appVersion}`
              : 'Versão indisponível'}
          </span>
        </div>
      </div>
      {collapsingPreview && (
        <>
          <div aria-hidden className="portal-nav-collapse-outline" data-slot="global-nav-collapse-outline" />
          <span aria-hidden className="portal-nav-drag-pill" data-slot="global-nav-drag-pill">
            {locale === 'pt-br' ? 'Solte para recolher' : 'Release to collapse'}
          </span>
        </>
      )}
      <Tip label={resizeHint} onOpenChange={onResizeTipOpenChange} open={tipOpen} placement="left-rail">
        <div
          aria-controls={navId}
          aria-label={collapsed ? t.titlebar.showSidebar : t.titlebar.hideSidebar}
          aria-orientation="vertical"
          aria-valuemax={GLOBAL_NAV_MAX_WIDTH}
          aria-valuemin={GLOBAL_NAV_COLLAPSED_WIDTH}
          aria-valuenow={Math.min(
            GLOBAL_NAV_MAX_WIDTH,
            Math.max(GLOBAL_NAV_COLLAPSED_WIDTH, Math.round(effectiveWidth))
          )}
          aria-valuetext={ariaValueText}
          className="portal-nav-resize-handle"
          data-slot="global-nav-resize-handle"
          onBlur={onResizeBlur}
          onFocus={onResizeFocus}
          onKeyDown={onResizeKeyDown}
          onPointerDown={onResizePointerDown}
          onPointerEnter={onResizePointerEnter}
          onPointerLeave={onResizePointerLeave}
          role="separator"
          tabIndex={0}
        />
      </Tip>
      <span aria-live="polite" className="sr-only" data-slot="global-nav-live">
        {announcement}
      </span>
      {flyout &&
        createPortal(
          <div
            aria-label={flyout.key}
            className="cdos-flyout"
            id="cdos-flyout-menu"
            onPointerEnter={event => {
              if (event.pointerType === 'mouse') {
                cancelFlyoutClose()
              }
            }}
            onPointerLeave={leaveGroup}
            ref={flyoutRef}
            role="menu"
            style={{
              left: flyoutPosition?.key === flyout.key ? flyoutPosition.left : -9999,
              top: flyoutPosition?.key === flyout.key ? flyoutPosition.top : 0,
              visibility: flyoutPosition?.key === flyout.key ? 'visible' : 'hidden'
            }}
          >
            {flyoutItems.map(([id, label]) => {
              const Icon = CDOS_ICONS[id as keyof typeof CDOS_ICONS] ?? Grid2X2
              const destination =
                id === 'hermes'
                  ? coreItem(anchored[0])
                  : items.find(item => item.route === '/centraldark-preview/' + id)
              return (
                <button
                  aria-label={destination ? label : label + ' · integração pendente'}
                  disabled={!destination}
                  key={id}
                  onClick={
                    destination
                      ? () => {
                          dismissFlyout()
                          onNavigate(destination)
                        }
                      : undefined
                  }
                  role="menuitem"
                  type="button"
                >
                  {Icon === CentralDarkEye ? (
                    <CentralDarkEye size={18} />
                  ) : (
                    <Icon aria-hidden="true" size={18} strokeWidth={1.75} />
                  )}
                  <span>{label}</span>
                </button>
              )
            })}
          </div>,
          document.body
        )}
    </nav>
  )
}
