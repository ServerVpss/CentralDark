import { openExternalLink } from '@hermes/plugin-sdk'
import {
  Activity,
  ArrowLeft,
  Bot,
  Brain,
  ClipboardList,
  Cpu,
  Database,
  GitBranch,
  HardDrive,
  MessageSquare,
  Monitor,
  Network,
  RefreshCw,
  ShieldCheck,
  Terminal
} from 'lucide-react'
import { useState } from 'react'

import { forjaViews, projectForjaOutput } from './forja-menu'
import { type Observation } from './forja-observation'

// #OBSERVACOES# @owner apps/bootstrap-installer · @doc_ref apps/desktop/DESIGN.md
// @last_updated 2026-12-06 · group navigation reuses the existing Core section IPC.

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
  { id: 10, title: 'Fonte / Git', description: 'Checkout da DEV CASA', icon: GitBranch },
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
  if (observation.id === 6 && observation.summary === 'Servico parado') {
    return 'Serviço parado'
  }
  return observation.summary
}

export default function Forja({
  onBack,
  api,
  readOnly = false,
  unavailableReason,
  webDiscovery
}: {
  onBack: () => void
  api: {
    info: () => Promise<string>
    run: (section: number, confirmed: boolean, question: string | null) => Promise<Result>
  }
  readOnly?: boolean
  unavailableReason?: string
  webDiscovery?: () => Promise<string>
}) {
  const [root, setRoot] = useState<string | null>(null)
  const [error, setError] = useState('')
  const [group, setGroup] = useState<number | null>(null)
  const [viewId, setViewId] = useState('complete')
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
  const selectedGroup = sections.find(row => row.id === group)
  const GroupIcon = selectedGroup?.icon
  const groupViews = group === null ? [] : forjaViews(group, discoveryOnly)
  const selectedView = groupViews.find(row => row.id === viewId)
  const canQuery = (id: number) =>
    !busy &&
    (discoveryOnly
      ? (id === 13 && Boolean(webDiscovery)) || observations.some(row => row.id === id)
      : !unavailableReason && Boolean(root) && !(readOnly && (id === 7 || id === 15)))
  const outputForView = (output: string) =>
    group === null ? output : projectForjaOutput(output, group, viewId, discoveryOnly)

  // Visual-only mounting: no Core calls, no discovery or command execution.
  const run = async (..._args: unknown[]) => {}
  const openGroup = (id: number | null) => {
    if (busy) {
      return
    }
    setGroup(id)
    setActive(null)
    setViewId('complete')
    setPending(null)
    setQuestion('')
    setResult(null)
    setDiscovery(null)
    setError('')
  }

  const selectView = (id: string, _refresh = false) => {
    if (group === null) {
      return
    }
    setViewId(id)
    setActive(group)
  }

  return (
    <section className="flex h-full min-h-0 flex-col overflow-y-auto px-6 py-4">
      <div className="mb-4 flex items-center justify-between gap-3">
        <div>
          <p className="text-xs tracking-widest text-primary">CENTRALDARK · CORE</p>
          <h1 className="text-2xl font-semibold">{selectedGroup?.title ?? 'Inventário / DEV CASA'}</h1>
          <p className="text-xs text-muted-foreground">
            {selectedGroup
              ? 'Inventário / DEV CASA · ' + selectedGroup.description
              : discoveryOnly
                ? 'Últimos inventários do Core · descoberta HTTPS'
                : readOnly
                  ? 'Mesmo Core · Linux local · consultas e planejamento'
                  : 'Mesmo Core · Linux local · comandos reais'}
          </p>
        </div>
        <button
          className="flex items-center gap-2 rounded-md border border-border px-3 py-2 text-sm disabled:opacity-50"
          disabled={busy}
          onClick={group === null ? onBack : () => openGroup(null)}
          type="button"
        >
          <ArrowLeft size={16} /> {group === null ? 'Voltar' : 'Todos os grupos'}
        </button>
      </div>
      <p className="mb-3 break-all text-xs text-muted-foreground">
        {unavailableReason ?? root ?? (error ? 'Checkout indisponível' : 'Verificando checkout local...')}
      </p>
      {discoveryOnly && observations.length > 0 && (
        <p className="mb-3 text-xs text-muted-foreground">
          {observations.length} cartões com registros do Linux. As consultas locais exibem a última medição; execução
          remota ainda não vinculada.
        </p>
      )}
      {group === null && (
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {sections.map(({ id, title, description, icon: Icon }) => {
            const observation = discoveryOnly ? observations.find(row => row.id === id) : undefined
            return (
              <button
                aria-label={title + ' · abrir submenu'}
                className="flex min-h-16 items-center gap-3 rounded-lg border border-border bg-background px-3 py-2 text-left transition-colors hover:border-primary focus-visible:ring-2 focus-visible:ring-primary disabled:opacity-50"
                disabled={busy}
                key={id}
                onClick={() => openGroup(id)}
                type="button"
              >
                <Icon className="shrink-0 text-primary" size={20} />
                <span className="min-w-0">
                  <span className="block text-sm font-medium">{title}</span>
                  <span className="block text-xs text-muted-foreground">
                    {observation
                      ? observation.status + ' · ' + observationSummary(observation)
                      : discoveryOnly && id === 13
                        ? 'Descoberta HTTPS e pareamento'
                        : description}
                  </span>
                  <span className="block text-xs text-muted-foreground">
                    {forjaViews(id, discoveryOnly).length} opção(ões) ·{' '}
                    {canQuery(id)
                      ? id === 7 || id === 15
                        ? 'Requer confirmação'
                        : 'Consulta habilitada'
                      : 'Indisponível neste ambiente'}
                  </span>
                </span>
              </button>
            )
          })}
        </div>
      )}
      {selectedGroup && group !== null && (
        <>
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3">
            <div className="flex items-center gap-2">
              {GroupIcon && <GroupIcon className="text-primary" size={22} />}
              <div>
                <h2 className="text-sm font-medium">Ferramentas do grupo</h2>
                <p className="text-xs text-muted-foreground">
                  {discoveryOnly
                    ? 'Registros e descoberta; sem execução local'
                    : 'Uma consulta do Core, com detalhes organizados por função'}
                </p>
              </div>
            </div>
            {active === group && group !== 7 && group !== 15 && !discoveryOnly && (
              <button
                className="flex items-center gap-2 rounded-md border border-border px-3 py-2 text-sm hover:border-primary disabled:opacity-50"
                disabled={!canQuery(group)}
                onClick={() => selectView(viewId, true)}
                type="button"
              >
                <RefreshCw size={16} /> Atualizar consulta
              </button>
            )}
          </div>
          {!canQuery(group) && !busy && (
            <p className="mb-3 text-sm text-muted-foreground" role="status">
              Consulta indisponível neste ambiente.{' '}
              {readOnly && (group === 7 || group === 15)
                ? 'Ação exige aplicativo nativo autorizado.'
                : 'Aguardando conexão ou registro do Core.'}
            </p>
          )}
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {groupViews.map(item => (
              <button
                aria-pressed={viewId === item.id && active === group}
                className={
                  'flex min-h-16 items-center gap-3 rounded-lg border px-3 py-2 text-left transition-colors focus-visible:ring-2 focus-visible:ring-primary disabled:opacity-50 ' +
                  (viewId === item.id && active === group
                    ? 'border-primary bg-primary/10'
                    : 'border-border bg-background hover:border-primary')
                }
                disabled={busy}
                key={item.id}
                onClick={() => selectView(item.id)}
                type="button"
              >
                <ClipboardList className="shrink-0 text-primary" size={18} />
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-medium">{item.title}</span>
                  <span className="block text-xs text-muted-foreground">{item.description}</span>
                </span>
                <span aria-hidden="true" className="text-primary">
                  ›
                </span>
              </button>
            ))}
          </div>
          {active === null && (
            <p className="mt-3 text-xs text-muted-foreground">
              Selecione uma opção. Abrir o submenu não executa comandos.
            </p>
          )}
          {(group === 7 || group === 15) && (
            <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-border pt-3">
              <span className="text-xs text-muted-foreground">Grupos relacionados:</span>
              {(group === 7 ? [6, 5] : [14, 9]).map(id => (
                <button
                  className="rounded-md border border-border px-3 py-2 text-sm hover:border-primary disabled:opacity-50"
                  disabled={busy}
                  key={id}
                  onClick={() => openGroup(id)}
                  type="button"
                >
                  {sections.find(row => row.id === id)?.title} ›
                </button>
              ))}
            </div>
          )}
        </>
      )}
      {group !== null && pending !== null && (
        <div className="mt-4 rounded-lg border border-primary p-3">
          <p className="mb-2 text-sm">
            {pending === 7
              ? 'A pergunta poderá ser enviada ao provedor configurado no KylinBot.'
              : 'Esta ação pode alterar o checkout local. O semáforo existente controla candidatos e backups.'}
          </p>
          {pending === 7 && (
            <textarea
              aria-label="Pergunta"
              className="mb-2 w-full rounded border border-border bg-background p-2"
              maxLength={8192}
              onChange={event => setQuestion(event.target.value)}
              rows={2}
              value={question}
            />
          )}
          <div className="flex flex-wrap gap-2">
            <button
              className="rounded bg-primary px-3 py-2 text-sm text-primary-foreground disabled:opacity-50"
              disabled={pending === 7 && (!question.trim() || /[\r\n]/.test(question))}
              onClick={() => void run(pending, true, pending === 7 ? question : null)}
              type="button"
            >
              {pending === 7 ? 'Enviar pergunta' : 'Confirmar reconciliação'}
            </button>
            <button
              className="rounded border border-border px-3 py-2 text-sm"
              onClick={() => setPending(null)}
              type="button"
            >
              Cancelar
            </button>
          </div>
        </div>
      )}
      <div aria-busy={busy} aria-live="polite" className="mt-4">
        {selectedGroup && active === group && (
          <p className="mb-2 text-xs text-primary">
            {selectedGroup.title} / {selectedView?.title ?? 'Visão completa'}
          </p>
        )}
        {busy && (
          <p className="animate-pulse text-sm text-primary">
            {discoveryOnly ? 'Consultando servidor MCP...' : 'Executando o Core · progresso indeterminado'}
          </p>
        )}
        {error && (
          <p className="text-sm text-ds-danger" role="alert">
            {error}
          </p>
        )}
        {discoveryOnly && activeObservation && (
          <div className="rounded-lg border border-border p-3">
            <p className="text-sm font-medium">
              {sections.find(row => row.id === activeObservation.id)?.title} · {activeObservation.status}
            </p>
            <p className="mt-1 text-sm text-muted-foreground">
              {activeObservation.id === 6 ? 'Motivo: ' : ''}
              {observationSummary(activeObservation)}
            </p>
            <pre className="mt-2 max-h-80 overflow-auto whitespace-pre-wrap break-words text-xs">
              {activeObservation.exitCode === null || activeObservation.exitCode === 0
                ? outputForView(activeObservation.details)
                : activeObservation.details}
            </pre>
            <p className="mt-1 text-xs text-muted-foreground">
              DEV CASA · Última medição/registro:{' '}
              {new Date(activeObservation.observedAt).toLocaleString('pt-BR', { timeZone: 'America/Bahia' })} (Bahia)
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              Core: {observationOwner.slice(0, 12)} ·{' '}
              {activeObservation.exitCode === null
                ? 'Resumo ou recibo; sem nova execução'
                : 'Código de saída: ' + activeObservation.exitCode}
              . Registro, não execução ao vivo pelo navegador.
            </p>
          </div>
        )}
        {discovery !== null && (
          <div className="rounded-lg border border-border p-3">
            <p className="mb-2 text-xs text-muted-foreground">Resultado da descoberta HTTPS · não é execução remota</p>
            <pre className="max-h-80 overflow-auto whitespace-pre-wrap break-words text-xs">
              {outputForView(discovery)}
            </pre>
            <div className="mt-3 border-t border-border pt-3">
              <p className="text-xs text-muted-foreground">
                A descoberta pública não valida a sessão deste navegador. Use a conta CentralDark existente e vincule o
                dispositivo pelo Agente Remoto; pareamento não concede execução ao vivo.
              </p>
              <a
                className="mt-2 inline-flex rounded-md border border-border px-3 py-2 text-sm hover:border-primary"
                href="https://mcp.centralldark.com/conta#dispositivos"
                onClick={event => {
                  event.preventDefault()
                  openExternalLink(event.currentTarget.href)
                }}
                rel="noopener noreferrer"
                target="_blank"
              >
                Abrir conta / dispositivos
              </a>
            </div>
          </div>
        )}
        {result && (
          <div className="rounded-lg border border-border p-3">
            <p className="mb-2 text-xs text-muted-foreground">
              Código de saída: {result.exit_code ?? 'interrompido'} · consulta do owner, não comprova saúde
            </p>
            <pre className="max-h-80 overflow-auto whitespace-pre-wrap break-words text-xs">
              {result.exit_code === 0
                ? outputForView(result.output || 'Sem saída; efeito não comprovado.')
                : result.output || 'Sem saída; efeito não comprovado.'}
            </pre>
          </div>
        )}
      </div>
    </section>
  )
}
