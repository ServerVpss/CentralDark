import { CompactMarkdown } from '@hermes/plugin-sdk'
import { RefreshCw } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'

import { FRAME_REST_HEAD, useRestingFrame } from '../native-visual-rest'

import { Button } from './button'
import { useCoreBinding } from './core-location'
import {
  buildGraphDocument,
  GRAPH_BINDING,
  GRAPH_LIBRARIES,
  graphPath,
  graphReadComplete,
  isGraphMode,
  readGraphMode
} from './graph-native-document'
import { type LensView, recoverLensDocument } from './graph-recovered-lens'
// Read the two existing vault artifacts through Hermes Desktop's native file preview.
// The device-specific binding is a UI preference, never a second copy of the memory.
const VAULT_BINDING = 'centraldark-harness-obsidian-vault'
const VAULT_ARTIFACTS = {
  station: '.obsidian/plugins/centraldark-grafo-vivo/index.html',
  checklist: '00-MAPA-SISTEMA/CHECK-LIST-DIARIO.md'
} as const
type VaultView = keyof typeof VAULT_ARTIFACTS
function vaultArtifact(root: string, view: VaultView) {
  return root.replace(/[\\/]+$/, '') + '/' + VAULT_ARTIFACTS[view]
}
function offlineDocument(html: string) {
  // Opaque-origin frame: no Electron bridge, parent access, network or forms.
  // Retain the original page and its inline offline controls.
  const policy =
    "<meta http-equiv=\"Content-Security-Policy\" content=\"default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data: blob:; font-src data:; connect-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none'\">"
  if (!/<head(?:\s[^>]*)?>/i.test(html)) {
    throw new Error('Página offline inválida')
  }
  return html.replace(/<head(?:\s[^>]*)?>/i, head => head + policy + FRAME_REST_HEAD)
}
function VaultArtifactView({ view }: { view: VaultView }) {
  const [root, setRoot] = useCoreBinding(VAULT_BINDING, 'docs/BRAIN')
  const [revision, setRevision] = useState(0)
  const [record, setRecord] = useState<{ text: string; bytes: number; sha: string; readAt: string } | null>(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const station = view === 'station'
  const frame = useRef<HTMLIFrameElement>(null)
  const syncFrameRest = useRestingFrame(frame)
  useEffect(() => {
    let current = true
    setRecord(null)
    setError('')
    setLoading(false)
    if (!root) {
      return () => {
        current = false
      }
    }
    setLoading(true)
    void (async () => {
      try {
        const response = await window.hermesDesktop.readFileText(vaultArtifact(root, view))
        if (
          !('text' in response) ||
          typeof response.text !== 'string' ||
          !response.text ||
          response.binary ||
          response.truncated
        ) {
          throw new Error('Arquivo ausente ou leitura incompleta')
        }
        if (station) {
          offlineDocument(response.text)
        }
        const bytes = new TextEncoder().encode(response.text)
        if (response.byteSize !== undefined && response.byteSize !== bytes.byteLength) {
          throw new Error('Leitura não corresponde ao tamanho do arquivo')
        }
        const hash = await crypto.subtle.digest('SHA-256', bytes)
        const sha = Array.from(new Uint8Array(hash), n => n.toString(16).padStart(2, '0')).join('')
        if (current) {
          setRecord({ text: response.text, bytes: bytes.byteLength, sha, readAt: new Date().toLocaleString('pt-BR') })
        }
      } catch {
        if (current) {
          setError('Não foi possível ler o arquivo completo do cofre. Confira a pasta BRAIN e tente novamente.')
        }
      } finally {
        if (current) {
          setLoading(false)
        }
      }
    })()
    return () => {
      current = false
    }
  }, [root, view, revision, station])
  const chooseVault = async () => {
    try {
      const [selected] = await window.hermesDesktop.selectPaths({
        title: 'Selecionar cofre BRAIN do Obsidian',
        directories: true,
        multiple: false,
        ...(root ? { defaultPath: root } : {})
      })
      if (!selected) {
        return
      }
      const proof = await window.hermesDesktop.readFileText(vaultArtifact(selected, 'checklist'))
      if (!('text' in proof) || !proof.text || proof.binary || proof.truncated) {
        throw new Error('Cofre inválido')
      }
      localStorage.setItem(VAULT_BINDING, selected)
      setRoot(selected)
      setRevision(v => v + 1)
    } catch {
      setError('Selecione o cofre BRAIN que contém a nota canônica.')
    }
  }
  return (
    <section className="ws-root" data-vault-view={view}>
      <div className="ws-context">
        <div>
          <span className="eyebrow">CENTRALDARK · {station ? 'GUARDIÃO DA MEMÓRIA' : 'CONTINUIDADE OPERACIONAL'}</span>
          <h2>{station ? 'Estação Dot' : 'Checklist Diário'}</h2>
          <p>
            {station
              ? 'Página original do cofre · leitura offline, sem telemetria ao vivo.'
              : 'Nota canônica do vault BRAIN · somente leitura.'}
          </p>
        </div>
        <div className="ws-inline-actions">
          <Button onClick={() => void chooseVault()} size="sm" variant="outline">
            Selecionar cofre
          </Button>
          <Button disabled={!root || loading} onClick={() => setRevision(v => v + 1)} size="sm" variant="outline">
            <RefreshCw size={15} />
            Atualizar leitura
          </Button>
        </div>
      </div>
      {!root && <p className="ws-muted">Selecione a pasta do cofre BRAIN existente.</p>}
      {loading && (
        <p className="ws-muted" role="status">
          Lendo o arquivo real do cofre...
        </p>
      )}
      {error && (
        <p className="ws-muted" role="alert">
          {error}
        </p>
      )}
      {record && (
        <>
          {station ? (
            <iframe
              onLoad={syncFrameRest}
              ref={frame}
              referrerPolicy="no-referrer"
              sandbox="allow-scripts"
              srcDoc={offlineDocument(record.text)}
              style={{
                width: '100%',
                height: 'clamp(560px, 78vh, 1100px)',
                border: 0,
                borderRadius: 'var(--radius-xl)',
                background: 'var(--background)'
              }}
              title="Estação Dot — Guardião da Memória"
            />
          ) : (
            <article className="ws-panel" style={{ padding: 20, minWidth: 0 }}>
              <CompactMarkdown text={record.text} />
            </article>
          )}
          <p className="ws-muted" data-vault-sha={record.sha}>
            Origem: arquivo original do cofre (leitura local) · {record.bytes.toLocaleString('pt-BR')} bytes · Leitura:{' '}
            {record.readAt} · SHA-256 {record.sha.slice(0, 12)} · Sincronização com a MAIN não verificada nesta leitura.
          </p>
        </>
      )}
    </section>
  )
}

// The original graph-panel renderer is loaded inside the native Harness, not a DEV port.
function GrafoVivoView() {
  const [root, setRoot] = useCoreBinding(GRAPH_BINDING, 'apps/modulos/graph-panel')
  const [revision, setRevision] = useState(0)
  const [html, setHtml] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [source, setSource] = useState<{
    mode: string
    nodes: number
    edges: number
    at: string | null
    partial: boolean
    historical?: boolean
  } | null>(null)
  const frame = useRef<HTMLIFrameElement>(null)
  const syncFrameRest = useRestingFrame(frame)
  const read = (path: string) =>
    window.hermesDesktop.readPluginSource?.(path) ?? window.hermesDesktop.readFileText(path)
  useEffect(() => {
    let current = true
    setHtml('')
    setSource(null)
    setError('')
    setLoading(false)
    if (!root) {
      return () => {
        current = false
      }
    }
    let latestRequest = 0
    const onMessage = async (event: MessageEvent) => {
      const guest = frame.current?.contentWindow
      const request = event.data
      if (
        !guest ||
        event.source !== guest ||
        event.origin !== 'null' ||
        request?.type !== 'centraldark:graph:read' ||
        !Number.isSafeInteger(request.id) ||
        request.id < 1 ||
        !isGraphMode(request.mode)
      ) {
        return
      }
      latestRequest = Math.max(latestRequest, request.id)
      try {
        const { data, partial, historical } = await readGraphMode(read, root, request.mode)
        if (!current || frame.current?.contentWindow !== guest) {
          return
        }
        if (request.id === latestRequest) {
          setSource({
            mode: request.mode,
            nodes: data.nodes.length,
            edges: data.edges.length,
            at: data.servedAt,
            partial,
            historical
          })
          setError('')
        }
        guest.postMessage({ type: 'centraldark:graph:result', id: request.id, ok: true, graph: data }, '*')
      } catch {
        if (!current || frame.current?.contentWindow !== guest) {
          return
        }
        if (request.id === latestRequest) {
          setSource(null)
          setError('Fonte do modo selecionado indisponível. Confira os dados originais do Grafo Vivo.')
        }
        guest.postMessage(
          { type: 'centraldark:graph:result', id: request.id, ok: false, error: 'Fonte original indisponível' },
          '*'
        )
      }
    }
    window.addEventListener('message', onMessage)
    setLoading(true)
    void (async () => {
      try {
        graphPath(root, 'vivo')
        const base = root.replace(/[\\/]+$/, '') + '/'
        const [page, ...libs] = await Promise.all([
          graphReadComplete(read, base + 'public/index.html'),
          ...GRAPH_LIBRARIES.map(([, path]) => graphReadComplete(read, base + path))
        ])
        const document = offlineDocument(buildGraphDocument(page, libs))
        if (current) {
          setHtml(document)
        }
      } catch {
        if (current) {
          setError('Não foi possível carregar o renderer original do Grafo Vivo.')
        }
      } finally {
        if (current) {
          setLoading(false)
        }
      }
    })()
    return () => {
      current = false
      window.removeEventListener('message', onMessage)
    }
  }, [root, revision])
  const chooseGraph = async () => {
    try {
      const [selected] = await window.hermesDesktop.selectPaths({
        title: 'Selecionar módulo graph-panel',
        directories: true,
        multiple: false,
        ...(root ? { defaultPath: root } : {})
      })
      if (!selected) {
        return
      }
      graphPath(selected, 'vivo')
      await graphReadComplete(read, selected.replace(/[\\/]+$/, '') + '/public/index.html')
      localStorage.setItem(GRAPH_BINDING, selected)
      setRoot(selected)
      setRevision(v => v + 1)
    } catch {
      setError('Selecione a pasta original graph-panel.')
    }
  }
  return (
    <section className="ws-root" data-vault-view="graph">
      <div className="ws-context">
        <div>
          <span className="eyebrow">CENTRALDARK — CONHECIMENTO VIVO</span>
          <h2>Grafo Vivo</h2>
          <p>Celestial 3D e investigação 2D — mesma fonte de conhecimento.</p>
        </div>
        <div className="ws-inline-actions">
          <Button onClick={() => void chooseGraph()} size="sm" variant="outline">
            Selecionar fonte
          </Button>
          <Button disabled={!root || loading} onClick={() => setRevision(v => v + 1)} size="sm" variant="outline">
            <RefreshCw size={15} />
            Atualizar visualização
          </Button>
        </div>
      </div>
      {!root && (
        <p className="ws-muted" role="status">
          Selecione a pasta original graph-panel.
        </p>
      )}
      {loading && (
        <p className="ws-muted" role="status">
          Carregando o Grafo Vivo original...
        </p>
      )}
      {error && (
        <p className="ws-muted" role="alert">
          {error}
        </p>
      )}
      {source && (
        <p
          className="ws-muted"
          data-graph-edges={source.edges}
          data-graph-mode={source.mode}
          data-graph-nodes={source.nodes}
          data-graph-partial={String(source.partial)}
          role="status"
        >
          {source.partial
            ? 'Mapa estrutural parcial (BRAIN, arquitetura, HUD e módulos; Graphify completo indisponível)'
            : source.historical
              ? 'Última fonte local datada (feed Vivo indisponível)'
              : 'Fonte local original'}{' '}
          · {source.nodes} nós · {source.edges} conexões · Dados de{' '}
          {source.at ? new Date(source.at).toLocaleString('pt-BR') : 'data não informada'}.
        </p>
      )}
      {html && (
        <iframe
          key={revision}
          onLoad={syncFrameRest}
          ref={frame}
          referrerPolicy="no-referrer"
          sandbox="allow-scripts"
          srcDoc={html}
          style={{
            width: '100%',
            height: 'clamp(560px, 78vh, 1100px)',
            border: 0,
            borderRadius: 'var(--radius-xl)',
            background: 'var(--background)'
          }}
          title="Grafo Vivo — Celestial 3D e 2D"
        />
      )}
    </section>
  )
}

/** Recover the exact approved Celestial/Investigation surfaces alongside the live graph. */
function RecoveredGraphLens({ view, onView }: { view: LensView; onView: (view: LensView) => void }) {
  const [root] = useCoreBinding(GRAPH_BINDING, 'apps/modulos/graph-panel')
  const [html, setHtml] = useState('')
  const [error, setError] = useState('')
  const frame = useRef<HTMLIFrameElement>(null)
  const syncFrameRest = useRestingFrame(frame)
  useEffect(() => {
    let active = true
    setHtml('')
    setError('')
    const listener = (event: MessageEvent) => {
      if (
        event.source !== frame.current?.contentWindow ||
        event.origin !== 'null' ||
        event.data?.type !== 'centraldark:lens:view'
      ) {
        return
      }
      if (event.data.view === 'celestial' || event.data.view === 'investigation') {
        onView(event.data.view)
      }
    }
    window.addEventListener('message', listener)
    void (async () => {
      try {
        if (view === 'celestial' && !root) {
          return
        }
        const base = root.replace(/[\\/]+$/, '')
        const read = (path: string) =>
          window.hermesDesktop.readPluginSource?.(path) ?? window.hermesDesktop.readFileText(path)
        const libs =
          view === 'celestial'
            ? await Promise.all(GRAPH_LIBRARIES.map(([, f]) => graphReadComplete(read, base + '/' + f)))
            : []
        if (active) {
          setHtml(offlineDocument(recoverLensDocument(view, libs)))
        }
      } catch {
        if (active) {
          setError('Não foi possível abrir a lente original. Confira a fonte do Grafo Vivo.')
        }
      }
    })()
    return () => {
      active = false
      window.removeEventListener('message', listener)
    }
  }, [view, onView, root])
  return (
    <section data-recovered-lens={view}>
      <p className="ws-muted" role="status">
        Visualização original recuperada — amostra de demonstração de 260 nós; sem telemetria ao vivo.
      </p>
      {error ? (
        <p className="ws-muted" role="alert">
          {error}
        </p>
      ) : !html ? (
        <p className="ws-muted" role="status">
          Carregando a lente original...
        </p>
      ) : (
        <iframe
          onLoad={syncFrameRest}
          ref={frame}
          referrerPolicy="no-referrer"
          sandbox="allow-scripts"
          srcDoc={html}
          style={{
            width: '100%',
            height: 'clamp(560px, 78vh, 1100px)',
            border: 0,
            borderRadius: 'var(--radius-xl)',
            background: 'var(--background)'
          }}
          title={view === 'celestial' ? 'Celestial 3D original' : 'Investigação 2D original'}
        />
      )}
    </section>
  )
}
function GrafoWorkspace() {
  const [view, setView] = useState<LensView | 'vivo'>('celestial')
  return (
    <section className="ws-root" data-graph-workspace="">
      <div aria-label="Visualizações do Grafo" className="ws-inline-actions">
        <Button onClick={() => setView('celestial')} size="sm" variant={view === 'celestial' ? 'default' : 'outline'}>
          Celestial 3D
        </Button>
        <Button
          onClick={() => setView('investigation')}
          size="sm"
          variant={view === 'investigation' ? 'default' : 'outline'}
        >
          Investigação 2D
        </Button>
        <Button onClick={() => setView('vivo')} size="sm" variant={view === 'vivo' ? 'default' : 'outline'}>
          Grafo Vivo
        </Button>
      </div>
      {view === 'vivo' ? <GrafoVivoView /> : <RecoveredGraphLens key={view} onView={setView} view={view} />}
    </section>
  )
}

export { GrafoWorkspace, VaultArtifactView }
