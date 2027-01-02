import { Button, Streamdown, cn, createBudgetedLoop, host } from '@hermes/plugin-sdk'
import { Bell } from 'lucide-react'
import { type ComponentProps, type ReactNode, type RefObject, useEffect, useRef, useState, useSyncExternalStore } from 'react'
const pauseAttr = 'data-renderer-animations-paused'
const resting = () => document.hidden || document.documentElement.hasAttribute(pauseAttr)
function subscribe(notify: () => void) {
  const observer = new MutationObserver(notify)
  observer.observe(document.documentElement, { attributes: true, attributeFilter: [pauseAttr] })
  document.addEventListener('visibilitychange', notify)
  return () => { observer.disconnect(); document.removeEventListener('visibilitychange', notify) }
}
export function useNativeVisualRest(surface?: RefObject<Element | null>) {
  const windowRest = useSyncExternalStore(subscribe, resting, () => false)
  const [outside, setOutside] = useState(false)
  useEffect(() => {
    if (!surface?.current || typeof IntersectionObserver === 'undefined') { return }
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) { if (entry.target === surface.current) setOutside(!entry.isIntersecting) }
    }, {threshold: 0})
    observer.observe(surface.current)
    return () => observer.disconnect()
  }, [surface])
  return windowRest || outside
}
export function useViewedInterval(callback: () => void, intervalMs: number, enabled = true) {
  const latest = useRef(callback); latest.current = callback
  useEffect(() => {
    if (!enabled) { return }
    const clock = createBudgetedLoop(() => latest.current(), { fps: 1000 / intervalMs, pauseWhenUnfocused: true })
    return () => clock.dispose()
  }, [enabled, intervalMs])
}
export function PageHeader({ title, description }: { title: ReactNode, description?: ReactNode }) {
  return <header className="portal-page-header"><div className="portal-page-header-block"><div className="portal-page-header-title"><h1>{title}</h1>{description && <p>{description}</p>}</div></div></header>
}
export function PageCard({ className, ...props }: ComponentProps<'div'>) { return <div className={cn('rounded-lg border bg-card', className)} {...props} /> }
export function CompactMarkdown({ text }: { text: string }) { return <Streamdown>{text}</Streamdown> }
export function NotificationBell() { return <Button aria-label="Notificações" size="icon" variant="ghost" onClick={() => host.navigate('/inbox')}><Bell size={18} /></Button> }
