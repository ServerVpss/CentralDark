import { useStore } from '@nanostores/react'
import { invoke, isTauri } from '@tauri-apps/api/core'
import { getCurrentWindow } from '@tauri-apps/api/window'
import { openUrl } from '@tauri-apps/plugin-opener'
import { Copy, Minus, Square, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'

import { BrandMark } from './components/brand-mark'
import { GameCursor } from './components/game-cursor'
import type { InstalledComponent } from './lib/release-catalog'
import Failure from './routes/failure'
import Forja, { type Result } from './routes/forja'
import Progress from './routes/progress'
import ReleaseCatalog from './routes/release-catalog'
import Success from './routes/success'
import Welcome from './routes/welcome'
import { $bootstrap, $route, initialize, startInstall } from './store'
import UpdatePresentation from './update-presentation'

const native = isTauri()
const loadReleaseInventory = native ? () => invoke<InstalledComponent[]>('get_release_inventory') : undefined

// Public discovery is a real, read-only HTTPS request. It cannot pair a device
// or execute a local command. Keep it separate from the native Core API.
async function discoverMcp() {
  const response = await fetch('https://mcp.centralldark.com/api/mcp-info', {
    credentials: 'omit', redirect: 'error', cache: 'no-store',
    signal: AbortSignal.timeout(8000), headers: { Accept: 'application/json' }
  })

  if (!response.ok || !response.headers.get('content-type')?.includes('application/json')) {
    throw new Error('Descoberta MCP indisponível (HTTP ' + response.status + ').')
  }

  const info = await response.json()

  if (info.protocol !== 'centraldark-device-v1' || info.supabaseUrl?.replace(/\/$/, '') !== 'https://lyoigsqluyktoclwdaft.supabase.co') {
    throw new Error('Identidade do servidor MCP não confirmada.')
  }

  return [
    'Servidor: https://mcp.centralldark.com',
    'Descoberta HTTPS: HTTP ' + response.status,
    'Protocolo: ' + info.protocol,
    'Projeto Supabase CentralDark: confirmado',
    'Modo exclusivo de pareamento: ' + (info.pairingOnly === true ? 'sim' : 'não confirmado'),
    'Sessão autenticada do dispositivo: não verificada',
    'Execução remota e Core local: não verificados'
  ].join('\n')
}

const forjaApi = {
  info: () => invoke<string>('forja_info'),
  run: (section: number, confirmed: boolean, question: string | null) => invoke<Result>('run_forja_section', { section, confirmed, question })
}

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

/*
 * A mesma arquitetura de moldura do Segredo Agente Remoto: uma janela Tauri,
 * barra própria, ícone do olho e controles Windows. A instalação não muda.
 */
export default function App() {
  const cursorSurface = useRef<HTMLElement>(null)
  const route = useStore($route)
  const bootstrap = useStore($bootstrap)
  const [maximized, setMaximized] = useState(false)
  const [showForja, setShowForja] = useState(false)
  const [showCatalog, setShowCatalog] = useState(false)
  const [windowError, setWindowError] = useState('')
  const [presentation, setPresentation] = useState(false)
  const [modeReady, setModeReady] = useState(!native)

  useEffect(() => {
    if (!native) { void initialize();

 return }

    void invoke<'install' | 'update' | 'presentation'>('get_mode').then(mode => {
      if (mode === 'presentation') { document.title = 'Atualização do CentralDark · OS'; setPresentation(true) }
      else { void initialize() }

      setModeReady(true)
    }).catch(() => { void initialize(); setModeReady(true) })
  }, [])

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
            <strong data-tauri-drag-region>{presentation ? 'Atualização' : 'CentralDark · OS — Instalador Unificado'}</strong>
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
          <button aria-label={presentation ? 'Fechar janela da atualização' : 'Fechar instalador'} className="centraldark-chrome-button centraldark-chrome-close"
            disabled={!native} onClick={() => control(() => getCurrentWindow().close())} title={presentation ? 'Fechar janela da atualização' : 'Fechar instalador'}
            type="button"><X size={18} /></button>
        </div>
      </header>
      <main className="centraldark-native-body" ref={cursorSurface}>
        {modeReady && presentation ? <UpdatePresentation /> : modeReady && <>
        {route === 'welcome' && (showCatalog ? <ReleaseCatalog loadInventory={loadReleaseInventory} onBack={() => setShowCatalog(false)} openExternal={native ? openUrl : undefined} /> : showForja ? <Forja api={forjaApi} onBack={() => setShowForja(false)} readOnly={!native} unavailableReason={native ? undefined : 'Navegador DEV: consultas locais exigem o dispositivo autenticado. MCP / canais permite consultar o servidor HTTPS.'} webDiscovery={native ? undefined : discoverMcp} /> : <Welcome onCatalog={() => setShowCatalog(true)} onForja={() => setShowForja(true)} onInstall={() => void startInstall()} />)}
        {route === 'progress' && <Progress bootstrap={bootstrap} />}
        {route === 'success' && <Success />}
        {route === 'failure' && <Failure bootstrap={bootstrap} />}
        <GameCursor surface={cursorSurface} viewKey={route + ':' + showForja + ':' + showCatalog} />
        </>}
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
