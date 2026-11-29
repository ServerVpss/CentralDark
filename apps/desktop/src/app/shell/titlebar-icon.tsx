import { ArrowLeftRight, LayoutGrid, MessagesSquare, PanelLeft, PanelRight, RefreshCw, Settings } from 'lucide-react'
import { Codicon } from '@/components/ui/codicon'
import { cn } from '@/lib/utils'

import { titlebarIconSizeCss } from './titlebar'

// Sala de Controle uses the installed Lucide kit; other Hermes views retain Codicon.
const salaIcons = {
  'settings-gear': Settings,
  layout: LayoutGrid,
  'comment-discussion': MessagesSquare,
  'arrow-swap': ArrowLeftRight,
  'layout-sidebar-right': PanelRight,
  'layout-sidebar-left': PanelLeft,
  refresh: RefreshCw
} as const

/** Titlebar-cluster glyph — 13.9px inline (see titlebarIconSizeCss). */
export function TitlebarIcon({
  className,
  name,
  size = titlebarIconSizeCss(),
  spinning
}: {
  className?: string
  name: string
  size?: number | string
  spinning?: boolean
}) {
  const Icon = salaIcons[name as keyof typeof salaIcons]
  if (!Icon) return <Codicon className={cn('leading-none', className)} name={name} size={size} spinning={spinning} />
  return <>
    <Codicon className={cn('leading-none cdos-titlebar-legacy', className)} name={name} size={size} spinning={spinning} />
    <Icon className={cn('cdos-titlebar-svg', spinning && 'codicon-modifier-spin', className)} size={size} strokeWidth={1.75} aria-hidden="true" />
  </>
}
