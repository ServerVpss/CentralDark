import { isTauri } from '@tauri-apps/api/core'
import { getCurrentWindow } from '@tauri-apps/api/window'
import { Copy, Minus, Square, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { BrandMark } from './components/brand-mark'
import { RemoteSetup } from './remote-setup'

const native = isTauri()
type ResizeDirection = 'East' | 'North' | 'NorthEast' | 'NorthWest' | 'South' | 'SouthEast' | 'SouthWest' | 'West'

const resizeEdges: { direction: ResizeDirection; className: string }[] = [
  { direction: 'North', className: 'north' },
  { direction: 'South', className: 'south' },
  { direction: 'East', className: 'east' },
  { direction: 'West', className: 'west' },
  { direction: 'NorthEast', className: 'north-east' },
  { direction: 'NorthWest', className: 'north-west' },
  { direction: 'SouthEast', className: 'south-east' },
  { direction: 'SouthWest', className: 'south-west' },
]


export default function SegredoSetupApp() {
  const [maximized, setMaximized] = useState(false)
  const [windowError, setWindowError] = useState('')
  const [remoteInstalling, setRemoteInstalling] = useState(false)
  useEffect(() => {
    if (!native) {return}
    const current = getCurrentWindow()
    let active = true
    let unlisten: (() => void) | undefined

    const sync = () => {
      void current.isMaximized().then(value => {
        if (active) {setMaximized(value)}
      }).catch(() => {})
    }

    sync()
    void current.onResized(sync).then(dispose => {
      if (active) {unlisten = dispose}
      else {dispose()}
    }).catch(() => {})

    return () => {
      active = false
      unlisten?.()
    }
  }, [])

  const control = (action: () => Promise<void>) => {
    if (!native) {return}
    setWindowError('')
    void action().catch(() => setWindowError('Não foi possível controlar a janela.'))
  }

  return (
    <div className="centraldark-native-shell">
      <header className="centraldark-native-titlebar">
        <div className="centraldark-titlebar-drag" data-tauri-drag-region
          onDoubleClick={() => control(() => getCurrentWindow().toggleMaximize())}
          title="Arraste para mover; dois cliques para maximizar">
          <BrandMark className="centraldark-titlebar-icon" data-tauri-drag-region />
          <span className="centraldark-titlebar-wordmark" data-tauri-drag-region>
            <span className="centraldark-titlebar-eyebrow" data-tauri-drag-region>CENTRALDARK</span>
            <strong data-tauri-drag-region>Segredo Agente Remoto</strong>
          </span>
        </div>
        {windowError && <span className="centraldark-titlebar-error" role="alert">{windowError}</span>}
        <div aria-label="Controles da janela" className="centraldark-titlebar-controls">
          <button aria-label="Minimizar janela" className="centraldark-chrome-button" disabled={!native}
            onClick={() => control(() => getCurrentWindow().minimize())} title="Minimizar"
            type="button"><Minus size={17} /></button>
          <button aria-label={maximized ? 'Restaurar janela' : 'Maximizar janela'} className="centraldark-chrome-button"
            disabled={!native} onClick={() => control(() => getCurrentWindow().toggleMaximize())}
            title={maximized ? 'Restaurar' : 'Maximizar'} type="button">
            {maximized ? <Copy size={15} /> : <Square size={14} />}
          </button>
          <button aria-label="Fechar instalador" className="centraldark-chrome-button centraldark-chrome-close"
            disabled={!native || remoteInstalling} onClick={() => control(() => getCurrentWindow().close())} title="Fechar instalador"
            type="button"><X size={18} /></button>
        </div>
      </header>
      <main className="centraldark-native-body">
        <RemoteSetup onInstalling={setRemoteInstalling} />
      </main>
      {native && !maximized && resizeEdges.map(edge => (
        <div className={`centraldark-resize-handle ${edge.className}`} key={edge.direction}
          onMouseDown={event => {
            if (event.button !== 0) {return}
            event.preventDefault()
            control(() => getCurrentWindow().startResizeDragging(edge.direction))
          }} role="presentation" />
      ))}
    </div>
  )
}
