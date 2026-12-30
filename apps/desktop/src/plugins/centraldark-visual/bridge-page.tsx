import { Button } from '@hermes/plugin-sdk'
import { BrandMark } from '@hermes/plugin-sdk'
import type { LucideIcon } from 'lucide-react'
import {
  Activity,
  BookOpen,
  Cable,
  ChevronRight,
  Circle,
  Clock3,
  Cloud,
  Database,
  ExternalLink,
  Flame,
  KeyRound,
  ListChecks,
  LogOut,
  Monitor,
  Play,
  RefreshCw,
  Router,
  Users
} from 'lucide-react'
import { useCallback, useEffect, useId, useRef, useState } from 'react'

import { CentralDarkEye } from './eye'
import { parseSystemStats, type SystemStats, systemStatsRows } from './system-stats'

type Level = 'pass' | 'pending' | 'fail'
type MetricRow = readonly [string, string, number?]
const absent = 'Indisponível'
const metricGroups = ['Hardware', 'GPU', 'Rede', 'Serviços', 'Contêineres', 'Sistema'] as const
type MetricGroup = (typeof metricGroups)[number]
const localMenus: readonly MetricGroup[] = ['Hardware', 'GPU', 'Rede', 'Sistema']
const serverMenus: readonly MetricGroup[] = ['Hardware', 'Rede', 'Serviços', 'Contêineres', 'Sistema']

function StateDot({ level, className = 'bridge-state-dot' }: { level: Level; className?: string }) {
  return <Circle aria-hidden="true" className={className + ' ' + level} fill="currentColor" size={7} strokeWidth={0} />
}
function StatusPill({ level, children }: { level: Level; children: React.ReactNode }) {
  return (
    <span className={'bridge-pill ' + level}>
      {level === 'pass' && <StateDot level={level} />} {children}
    </span>
  )
}
function metricGroup(label: string): MetricGroup {
  if (/^(Interfaces|TCP |UDP )/.test(label)) {
    return 'Rede'
  }
  if (/^Contêiner|^Hermes · contêiner/.test(label)) {
    return 'Contêineres'
  }
  if (/^Serviço/.test(label)) {
    return 'Serviços'
  }
  if (/GPU|VRAM|ASIC|Ventoinha|Clock|Adaptador/.test(label)) {
    return 'GPU'
  }
  if (/^(Sistema|Kernel|Git |Tempo ligado)/.test(label)) {
    return 'Sistema'
  }
  return 'Hardware'
}
function isPrimaryMetric([label, , pct]: MetricRow) {
  return (
    pct !== undefined ||
    (/^(CPU|Memória RAM|GPU|GPU \| .+|VRAM.*|Disco(?: .*)?)$/.test(label) && label !== 'Discos físicos') ||
    label === 'Réplicas Swarm' ||
    label === 'Hermes · Swarm'
  )
}
function MetricRows({ rows, className }: { rows: ReadonlyArray<MetricRow>; className?: string }) {
  return (
    <dl className={className}>
      {rows.map(([label, value, pct], index) => (
        <div className="bridge-metric-row" key={label + ':' + index}>
          <dt>{label}</dt>
          <dd>{value}</dd>
          {pct !== undefined && (
            <progress
              aria-label={label + ' percentual utilizado'}
              className="bridge-metric-bar"
              data-level={pct >= 95 ? 'critical' : pct >= 80 ? 'attention' : 'normal'}
              max={100}
              value={pct}
            />
          )}
        </div>
      ))}
    </dl>
  )
}
function MetricCard({
  icon: Icon,
  title,
  subtitle,
  rows,
  detail,
  menus,
  level = 'pending'
}: {
  icon: LucideIcon
  title: string
  subtitle: string
  rows: ReadonlyArray<MetricRow>
  detail: string
  menus: readonly MetricGroup[]
  level?: Level
}) {
  const [expanded, setExpanded] = useState<MetricGroup | null>(null)
  const panelId = useId()
  const primary: MetricRow[] = []
  const groups = Object.fromEntries<MetricRow[]>(metricGroups.map(group => [group, []])) as Record<
    MetricGroup,
    MetricRow[]
  >
  for (const row of rows) {
    if (isPrimaryMetric(row)) {
      primary.push(row)
    } else {
      groups[metricGroup(row[0])].push(row)
    }
  }
  const active = expanded && menus.includes(expanded) ? expanded : null
  return (
    <article className="bridge-metric-card">
      <div className="bridge-metric-summary" data-expanded={!!active}>
        <header>
          <span className="bridge-card-icon">
            <Icon aria-hidden="true" size={20} strokeWidth={1.8} />
          </span>
          <div>
            <h3>{title}</h3>
            <small>{subtitle}</small>
          </div>
        </header>
        <MetricRows className="bridge-metric-primary" rows={primary} />
        <p className={'bridge-metric-detail ' + level}>
          <StateDot level={level} />
          {detail}
        </p>
        <div aria-label={'Detalhes de ' + title} className="bridge-metric-sections" role="group">
          {menus.map(group => (
            <Button
              aria-controls={panelId}
              aria-expanded={active === group}
              key={group}
              onClick={() => setExpanded(current => (current === group ? null : group))}
              size="xs"
              type="button"
              variant={active === group ? 'secondary' : 'chip'}
            >
              {group}{' '}
              <ChevronRight
                aria-hidden="true"
                className={active === group ? 'bridge-metric-chevron-open' : undefined}
              />
            </Button>
          ))}
        </div>
      </div>
      <div aria-label={active || undefined} className="bridge-metric-expanded" hidden={!active} id={panelId}>
        {active &&
          (groups[active].length ? (
            <MetricRows rows={groups[active]} />
          ) : (
            <p role="status">Sem medição disponível para {active} neste destino.</p>
          ))}
      </div>
    </article>
  )
}
function ServiceRow({ icon: Icon, title, detail }: { icon: LucideIcon; title: string; detail: string }) {
  return (
    <div className="bridge-service-row pending">
      <span className="bridge-card-icon">
        <Icon aria-hidden="true" size={20} strokeWidth={1.8} />
      </span>
      <div>
        <strong>{title}</strong>
        <small>{detail}</small>
      </div>
      <StateDot level="pending" />
    </div>
  )
}
function AdminShortcut({
  icon: Icon,
  title,
  detail,
  onClick
}: {
  icon: LucideIcon
  title: string
  detail: string
  onClick?: () => void
}) {
  return (
    <button
      aria-label={onClick ? undefined : title + ' · integração pendente'}
      className="bridge-admin-shortcut"
      disabled={!onClick}
      onClick={onClick}
      type="button"
    >
      <span className="bridge-card-icon">
        <Icon aria-hidden="true" size={20} strokeWidth={1.8} />
      </span>
      <span>
        <strong>{title}</strong>
        <small>{detail}</small>
      </span>
      <ChevronRight aria-hidden="true" size={16} />
    </button>
  )
}

const server: MetricRow[] = ['CPU', 'Memória RAM', 'Disco', 'Réplicas Swarm', 'Hermes · Swarm'].map(
  (label): MetricRow => [label, absent]
)

/** The native route injects a passive, explicitly local HTTP read; no transport lives in the plugin. */
export function BridgePage({
  readStats,
  onOpenOs,
  onOpenLibrary,
  onOpenRecords,
  onOpenSupport
}: {
  readStats?: () => Promise<unknown>
  onOpenOs?: () => void
  onOpenLibrary?: () => void
  onOpenRecords?: () => void
  onOpenSupport?: () => void
}) {
  const [reading, setReading] = useState<'idle' | 'loading' | 'ready' | 'error'>('idle')
  const [stats, setStats] = useState<SystemStats | null>(null)
  const [checkedAt, setCheckedAt] = useState<number | null>(null)
  const pendingRead = useRef<AbortController | null>(null)
  const refresh = useCallback(() => {
    pendingRead.current?.abort()
    const current = new AbortController()
    pendingRead.current = current
    setStats(null)
    if (!readStats) {
      setReading('error')
      return
    }
    setReading('loading')
    void Promise.resolve()
      .then(readStats)
      .then(value => {
        const parsed = parseSystemStats(value)
        if (!current.signal.aborted) {
          setStats(parsed)
          setReading('ready')
          setCheckedAt(Date.now())
        }
      })
      .catch(() => {
        if (!current.signal.aborted) {
          setStats(null)
          setReading('error')
        }
      })
  }, [readStats])
  useEffect(() => {
    refresh()
    return () => {
      pendingRead.current?.abort()
    }
  }, [refresh])
  const casa = stats ? systemStatsRows(stats) : []
  const detail =
    reading === 'loading'
      ? 'Aguardando leitura'
      : reading === 'error'
        ? 'Leitura local indisponível'
        : reading === 'ready'
          ? casa.length
            ? 'Resposta recebida do destino local'
            : 'Resposta sem métricas disponíveis'
          : 'Destino local não medido'
  const verificationLevel: Level =
    reading === 'error' ? 'fail' : reading === 'ready' && casa.length ? 'pass' : 'pending'
  const identity = stats?.hostname ? `Host informado: ${stats.hostname}` : 'Identidade não verificada'
  return (
    <main aria-label="CENTRALDARK AGENTE" className="cdos-agent-bridge" translate="no">
      <div className="bridge-dashboard">
        <header className="bridge-topbar">
          <div className="bridge-brand">
            <BrandMark className="bridge-brand-mark" />
            <div>
              <span>CENTRALDARK-OS</span>
              <strong>Centraldark Agent</strong>
            </div>
          </div>
          <div className="bridge-top-actions">
            <button disabled type="button">
              <LogOut aria-hidden="true" size={16} /> Sair da conta
            </button>
            <button disabled={!readStats || reading === 'loading'} onClick={refresh} type="button">
              <RefreshCw aria-hidden="true" className={reading === 'loading' ? 'bridge-spin' : undefined} size={16} />{' '}
              Atualizar
            </button>
          </div>
        </header>
        <section className="bridge-hero bridge-control-hero">
          <div className="bridge-control-heading">
            <span className="bridge-eyebrow">ADMINISTRAÇÃO</span>
            <h1>Sala de Controle</h1>
            <p>Infraestrutura, clientes e operações em um só lugar.</p>
          </div>
          <div className="bridge-hero-controls">
            <StatusPill level="pending">VÍNCULO A CONFIRMAR</StatusPill>
            <button
              className="bridge-os-entry-button bridge-action-primary"
              disabled={!onOpenOs}
              onClick={onOpenOs}
              type="button"
            >
              <CentralDarkEye size={19} /> Abrir CENTRALDARK · OS
            </button>
          </div>
          <div aria-hidden="true" className="bridge-orbit bridge-control-eye">
            <span className="bridge-orbit-ring bridge-orbit-one" />
            <span className="bridge-orbit-ring bridge-orbit-two" />
            <CentralDarkEye animated centerDot className="cdos-brand-mark" size={116} />
          </div>
        </section>
        <section aria-label="Controles do Bridge" className="bridge-actions">
          <button className="bridge-action bridge-action-primary" disabled type="button">
            <span className="bridge-card-icon">
              <KeyRound aria-hidden="true" size={20} strokeWidth={1.8} />
            </span>
            <span>
              <strong>Vincular dispositivo</strong>
              <small>Conecte este computador à sua conta</small>
            </span>
          </button>
          <button className="bridge-action" disabled type="button">
            <span className="bridge-card-icon">
              <Play aria-hidden="true" size={20} strokeWidth={1.8} />
            </span>
            <span>
              <strong>Iniciar Bridge</strong>
              <small>Ativar serviço neste computador</small>
            </span>
          </button>
          <button className="bridge-action" disabled type="button">
            <span className="bridge-card-icon">
              <ExternalLink aria-hidden="true" size={20} strokeWidth={1.8} />
            </span>
            <span>
              <strong>Abrir Cockpit</strong>
              <small>Acesso à administração existente</small>
            </span>
          </button>
        </section>
        <section aria-label="Infraestrutura" className="bridge-infrastructure">
          <header className="bridge-section-heading">
            <h2>Infraestrutura</h2>
            <small>{detail}</small>
          </header>
          <div className="bridge-grid bridge-metrics-grid">
            <MetricCard
              detail={detail}
              icon={Monitor}
              level={verificationLevel}
              menus={localMenus}
              rows={casa}
              subtitle={identity}
              title="Este computador"
            />
            <MetricCard
              detail="Aguardando medição real"
              icon={Flame}
              menus={serverMenus}
              rows={server}
              subtitle="Ambiente de desenvolvimento"
              title="Forja"
            />
            <MetricCard
              detail="Aguardando medição real"
              icon={Cloud}
              menus={serverMenus}
              rows={server}
              subtitle="VPS externa"
              title="Contabo"
            />
          </div>
        </section>
        <div className="bridge-control-grid">
          <section aria-label="Administração" className="bridge-control-panel">
            <header className="bridge-section-heading">
              <h2>Administração</h2>
              <small>Acesso por perfil</small>
            </header>
            <div className="bridge-admin-grid">
              <AdminShortcut detail="Acesso administrativo a confirmar" icon={Users} title="Clientes e planos" />
              <AdminShortcut
                detail="Vínculo e autorização a confirmar"
                icon={Monitor}
                onClick={onOpenSupport}
                title="Dispositivos e atendimento"
              />
              <AdminShortcut
                detail="Biblioteca de receitas ROV"
                icon={BookOpen}
                onClick={onOpenLibrary}
                title="Catálogo e receitas"
              />
              <AdminShortcut
                detail="Registros históricos existentes"
                icon={ListChecks}
                onClick={onOpenRecords}
                title="Missões e registros"
              />
            </div>
          </section>
          <section aria-label="Conexões e serviços" className="bridge-control-panel">
            <header className="bridge-section-heading">
              <h2>Conexões e serviços</h2>
            </header>
            <ServiceRow detail="Aguardando leitura" icon={Cable} title="Bridge local" />
            <ServiceRow detail="Aguardando conexão" icon={Router} title="Conexão central" />
            <ServiceRow detail="Aguardando verificação" icon={Cloud} title="Rede privada" />
            <ServiceRow detail="Vínculo administrativo a confirmar" icon={Database} title="Supabase" />
          </section>
        </div>
        <div className="bridge-contract-notice" role="status">
          Atualizar consulta as métricas do destino local. Os menus sem medição mostram indisponibilidade; conta,
          vínculo, Bridge, Cockpit e atendimento dependem de integração e autorização.
        </div>
        <footer className="bridge-footer">
          <span>
            <Activity size={15} /> Última verificação:{' '}
            <strong>{checkedAt === null ? '-' : new Date(checkedAt).toLocaleTimeString('pt-BR')}</strong>
          </span>
          <span>
            <Clock3 size={15} /> Tempo da sessão: <strong>—</strong>
          </span>
          <span>
            <StateDot className="bridge-live-dot" level={verificationLevel} /> {detail}
          </span>
        </footer>
      </div>
    </main>
  )
}
