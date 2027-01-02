import { lazy, Suspense } from 'react'

// The app tray consumes its registered contributions. Load it only when a
// view renders so SDK initialization does not re-enter the plugin registry.
const AppNotificationBell = lazy(async () => ({
  default: (await import('@/app/discovery/notification-tray')).NotificationBell
}))

export function NotificationBell() {
  return (
    <Suspense fallback={null}>
      <AppNotificationBell />
    </Suspense>
  )
}
