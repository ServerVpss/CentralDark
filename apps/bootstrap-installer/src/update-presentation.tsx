import { invoke } from '@tauri-apps/api/core'
import { useEffect, useRef } from 'react'

type Snapshot = {
  status: 'running' | 'done' | 'manual' | 'error'
  message: string
  elapsed_seconds: number
  receipt: string | null
}

export default function UpdatePresentation() {
  const frame = useRef<HTMLIFrameElement>(null)

  useEffect(() => {
    let active = true
    let timer: number | undefined
    let expectedReceipt: string | null = null
    let acknowledging = false
    let failures = 0
    let loaded = false
    let disconnected = false
    let latest: Snapshot | null = null
    let readySent = false

    const publish = () => {
      if (!loaded) {
        return
      }

      if (disconnected) {
        frame.current?.contentWindow?.postMessage({ type: 'centraldark-update-disconnected' }, window.location.origin)
      } else if (latest) {
        frame.current?.contentWindow?.postMessage({ type: 'centraldark-update-state', state: latest }, window.location.origin)
      }
    }

    const frameElement = frame.current

    const onLoad = () => {
      if (!frameElement?.contentWindow?.location.pathname.endsWith('/update.html')) {
        return
      }

      loaded = true
      publish()

      if (!readySent) {
        readySent = true
        void invoke('presentation_ready').catch(() => { readySent = false })
      }
    }

    frameElement?.addEventListener('load', onLoad)

    const applied = (event: MessageEvent) => {
      if (event.origin !== window.location.origin || event.source !== frame.current?.contentWindow) {
        return
      }

      if (event.data?.type === 'centraldark-update-frame-ready') {
        onLoad()

        return
      }

      if (event.data?.type !== 'centraldark-update-applied' || event.data.receipt !== expectedReceipt) {
        return
      }

      if (!expectedReceipt || acknowledging) {
        return
      }

      acknowledging = true
      void invoke('presentation_ack', { receipt: expectedReceipt }).then(() => {
        active = false

        if (timer !== undefined) {
          window.clearTimeout(timer)
        }
      }).catch(() => {
        acknowledging = false
      })
    }

    window.addEventListener('message', applied)

    const poll = async () => {
      if (!active) {
        return
      }

      try {
        const state = await invoke<Snapshot>('presentation_snapshot')

        if (!active) {
          return
        }

        failures = 0
        expectedReceipt = state.receipt
        latest = state
        publish()
      } catch {
        if (!active) {
          return
        }

        if (++failures >= 3) {
          disconnected = true
          publish()

          return
        }
      }

      if (active) {
        timer = window.setTimeout(poll, 400)
      }
    }

    void poll()

    return () => {
      active = false

      if (timer !== undefined) {
        window.clearTimeout(timer)
      }

      window.removeEventListener('message', applied)
      frameElement?.removeEventListener('load', onLoad)
    }
  }, [])

  return <div className="update-preview"><iframe ref={frame} src="/update.html?embedded=1" title="Estado da atualização" /></div>
}
