
import {
  Activity, ArrowLeft, Bot, Brain, ClipboardList, Cpu, Database, GitBranch,
  HardDrive, MessageSquare, Monitor, Network, RefreshCw, ShieldCheck, Terminal
} from 'lucide-react'
import { useEffect, useState } from 'react'
import { parseForjaObservations, type Observation } from '../lib/forja-observation'

const sections = [
  { id: 1, title: 'Sistema', description: 'Linux e montagem', icon: Terminal },
  { id: 2, title: 'SSH', description: 'Conectividade local', icon: Network },
  { id: 3, title: 'IA nativa', description: 'Pacotes instalados', icon: Brain },
  { id: 4, title: 'Motores', description: 'Processos observados', icon: Cpu },
  { id: 5, title: 'KyTensor', description: 'API e modelos', icon: Database },
  { id: 6, title: 'KylinBot', description: 'Estado do agente', icon: Bot },
  { id: 7, title: 'Conversa', description: 'Envio explícito ao agente', icon: MessageSquare },
  { id: 8, title: 'Diagnóstico', description: 'Checagens existentes', icon: Activity },
  { id: 9, title: 'Recibos', description: 'Evidências do Core', icon: ClipboardList },
  { id: 10, title: 'Fonte / Git', description: 'Checkout da Forja', icon: GitBranch },
  { id: 11, title: 'Monitor', description: 'CPU, RAM e serviços', icon: Monitor },
  { id: 12, title: 'Xiao K / KART', description: 'IA gráfica', icon: HardDrive },
  { id: 13, title: 'MCP / canais', description: 'Multimodal e integrações', icon: Network },
  { id: 14, title: 'Semáforo', description: 'Conferência de conformidade', icon: ShieldCheck },
  { id: 15, title: 'Reconciliar', description: 'Aplicar com cópia de segurança', icon: RefreshCw },
  { id: 16, title: 'Dependências gráficas', description: 'Inventário incremental da toolchain', icon: Cpu }
]

export interface Result {
  exit_code: number | null
  output: string
}

function observationSummary(observation: Observation) {
  if (observation.id === 6 && observation.summary === 'Servico parado') return 'Serviço parado'
  return observation.summary
}

export default function Forja({ onBack, api, readOnly = false, unavailableReason, webDiscovery }: { onBack: () => void; api: { info: () => Promise<string>; run: (section: number, confirmed: boolean, question: string | null) => Promise<Result> }; readOnly?: boolean; unavailableReason?: string; webDiscovery?: () => Promise<string> }) {
  const [root, setRoot] = useState<string | null>(null)
  const [error, setError] = useState('')
  const [active, setActive] = useState<number | null>(null)
  const [pending, setPending] = useState<number | null>(null)
  const [question, setQuestion] = useState('')
  const [result, setResult] = useState<Result | null>(null)
  const [busy, setBusy] = useState(false)
  const [discovery, setDiscovery] = useState<string | null>(null)
  const discoveryOnly = Boolean(unavailableReason && webDiscovery)
  const [observations, setObservations] = useState<Observation[]>([])
  const [observationOwner, setObservationOwner] = useState('')
  const activeObservation = observations.find(row => row.id === active)

  useEffect(() => {
    if (!discoveryOnly || !import.meta.env.DEV || import.meta.env.BASE_URL !== '/install/') return
    const controller = new AbortController()
    void fetch(import.meta.env.BASE_URL + '__forja-observation', {
      credentials: 'same-origin', redirect: 'error', cache: 'no-store',
      signal: AbortSignal.any([controller.signal, AbortSignal.timeout(8000)])
    }).then(async response => {
      if (!response.ok || !response.headers.get('content-type')?.includes('application/json')) return
      const data = await response.json()
      const snapshot = parseForjaObservations(data)
      if (!controller.signal.aborted) {
        setObservations(snapshot.sections)
        setObservationOwner(snapshot.ownerBlob)
      }
    }).catch(() => { /* No observation is not proof of offline. */ })
    return () => controller.abort()
  }, [discoveryOnly])

  useEffect(() => {
    if (unavailableReason) {return}
    let mounted = true
    void api.info().then(value => {
      if (mounted) {setRoot(value)}
    }).catch(err => {
      if (mounted) {setError(String(err))}
    })

    return () => { mounted = false }
  }, [api, unavailableReason])

  const run = async (id: number, confirmed = false, text: string | null = null) => {
    if (!root || busy) {return}
    setActive(id)
    setPending(null)
    setError('')
    setResult(null)
    setDiscovery(null)
    setBusy(true)

    try {
      setResult(await api.run(id, confirmed, text))
    } catch (err) {
      setError(String(err))
    } finally {
      setBusy(false)
    }
  }

  const select = (id: number) => {
    if (discoveryOnly && observations.some(row => row.id === id)) {
      setActive(id)
      setError('')
      setResult(null)
      setDiscovery(null)
      return
    }
    if (discoveryOnly && id === 13 && webDiscovery) {
      if (busy) return
      setActive(id)
      setError('')
      setResult(null)
      setDiscovery(null)
      setBusy(true)
      void webDiscovery().then(setDiscovery).catch(err => setError(String(err))).finally(() => setBusy(false))
      return
    }
    if (id === 7 || id === 15) {
      setPending(id)
      setActive(id)
      setResult(null)
      setError('')
      setQuestion('')

      return
    }

    void run(id)
  }

  return (
    <section className="flex h-full min-h-0 flex-col overflow-y-auto px-6 py-4">
      <div className="mb-4 flex items-center justify-between gap-3">
        <div>
          <p className="text-xs tracking-widest text-primary">CENTRALDARK · CORE</p>
          <h1 className="text-2xl font-semibold">Inventário / Forja</h1>
          <p className="text-xs text-muted-foreground">{discoveryOnly ? 'Últimos inventários do Core · descoberta HTTPS' : readOnly ? "Mesmo Core · Linux local · consultas e planejamento" : "Mesmo Core · Linux local · comandos reais"}</p>
        </div>
        <button className="flex items-center gap-2 rounded-md border border-border px-3 py-2 text-sm disabled:opacity-50" disabled={busy} onClick={onBack} type="button">
          <ArrowLeft size={16} /> Voltar
        </button>
      </div>
      <p className="mb-3 break-all text-xs text-muted-foreground">{unavailableReason ?? root ?? (error ? 'Checkout indisponível' : 'Verificando checkout local...')}</p>
      {discoveryOnly && observations.length > 0 && (
        <p className="mb-3 text-xs text-muted-foreground">{observations.length} cartões com registros do Linux. As consultas locais exibem a última medição; execução remota ainda não vinculada.</p>
      )}
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {sections.map(({ id, title, description, icon: Icon }) => {
          const observation = discoveryOnly ? observations.find(row => row.id === id) : undefined
          return (
          <button aria-pressed={active === id} className={'flex min-h-16 items-center gap-3 rounded-lg border px-3 py-2 text-left transition-colors disabled:opacity-50 ' + (active === id ? 'border-primary bg-primary/10' : 'border-border bg-background hover:border-primary')} disabled={busy || (discoveryOnly ? (id !== 13 && !observations.some(row => row.id === id)) : Boolean(unavailableReason) || !root || (readOnly && (id === 7 || id === 15)))} key={id}
            onClick={() => select(id)}
            type="button">
            <Icon className="shrink-0 text-primary" size={20} />
            <span className="min-w-0">
              <span className="block text-sm font-medium">{title}</span>
              <span className="block text-xs text-muted-foreground">{observation ? observation.status + ' · ' + observationSummary(observation) : discoveryOnly && id === 13 ? 'Descoberta HTTPS e pareamento' : description}</span>
            </span>
          </button>
          )
        })}
      </div>
      {pending !== null && (
        <div className="mt-4 rounded-lg border border-primary p-3">
          <p className="mb-2 text-sm">{pending === 7 ? 'A pergunta poderá ser enviada ao provedor configurado no KylinBot.' : 'Esta ação pode alterar o checkout local. O semáforo existente controla candidatos e backups.'}</p>
          {pending === 7 && <textarea aria-label="Pergunta" className="mb-2 w-full rounded border border-border bg-background p-2" maxLength={8192} onChange={event => setQuestion(event.target.value)}
            rows={2} value={question} />}
          <div className="flex flex-wrap gap-2">
            <button className="rounded bg-primary px-3 py-2 text-sm text-primary-foreground disabled:opacity-50" disabled={pending === 7 && (!question.trim() || /[\r\n]/.test(question))}
              onClick={() => void run(pending, true, pending === 7 ? question : null)}
              type="button">
              {pending === 7 ? 'Enviar pergunta' : 'Confirmar reconciliação'}
            </button>
            <button className="rounded border border-border px-3 py-2 text-sm" onClick={() => setPending(null)} type="button">Cancelar</button>
          </div>
        </div>
      )}
      <div aria-live="polite" className="mt-4">
        {busy && <p className="animate-pulse text-sm text-primary">{discoveryOnly ? 'Consultando servidor MCP...' : 'Executando o Core · progresso indeterminado'}</p>}
        {error && <p className="text-sm text-red-500" role="alert">{error}</p>}
        {discoveryOnly && activeObservation && (
          <div className="rounded-lg border border-border p-3">
            <p className="text-sm font-medium">{sections.find(row => row.id === activeObservation.id)?.title} · {activeObservation.status}</p>
            <p className="mt-1 text-sm text-muted-foreground">{activeObservation.id === 6 ? 'Motivo: ' : ''}{observationSummary(activeObservation)}</p>
            <pre className="mt-2 max-h-80 overflow-auto whitespace-pre-wrap break-words text-xs">{activeObservation.details}</pre>
            <p className="mt-1 text-xs text-muted-foreground">Forja · Última medição/registro: {new Date(activeObservation.observedAt).toLocaleString('pt-BR', { timeZone: 'America/Bahia' })} (Bahia)</p>
            <p className="mt-1 text-xs text-muted-foreground">Core: {observationOwner.slice(0, 12)} · {activeObservation.exitCode === null ? 'Resumo ou recibo; sem nova execução' : 'Código de saída: ' + activeObservation.exitCode}. Registro, não execução ao vivo pelo navegador.</p>
          </div>
        )}
        {discovery !== null && (
          <div className="rounded-lg border border-border p-3">
            <p className="mb-2 text-xs text-muted-foreground">Resultado da descoberta HTTPS · não é execução remota</p>
            <pre className="max-h-80 overflow-auto whitespace-pre-wrap break-words text-xs">{discovery}</pre>
            <div className="mt-3 border-t border-border pt-3">
              <p className="text-xs text-muted-foreground">A descoberta pública não valida a sessão deste navegador. Use a conta CentralDark existente e vincule o dispositivo pelo Agente Remoto; pareamento não concede execução ao vivo.</p>
              <a className="mt-2 inline-flex rounded-md border border-border px-3 py-2 text-sm hover:border-primary" href="https://mcp.centralldark.com/conta#dispositivos" target="_blank" rel="noopener noreferrer">Abrir conta / dispositivos</a>
            </div>
          </div>
        )}
        {result && (
          <div className="rounded-lg border border-border p-3">
            <p className="mb-2 text-xs text-muted-foreground">Código de saída: {result.exit_code ?? 'interrompido'} · leia o resultado do owner</p>
            <pre className="max-h-80 overflow-auto whitespace-pre-wrap break-words text-xs">{result.output || 'Sem saída; efeito não comprovado.'}</pre>
          </div>
        )}
      </div>
    </section>
  )
}
