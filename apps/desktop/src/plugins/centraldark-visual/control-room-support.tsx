import './control-room-support.css'

import { host } from '@hermes/plugin-sdk'
import { cn } from '@hermes/plugin-sdk'
import { NotificationBell } from '@hermes/plugin-sdk'
import { openCommandPalette } from '@hermes/plugin-sdk'
import { cva, type VariantProps } from 'class-variance-authority'
import type { LucideIcon } from 'lucide-react'
import {
  Activity,
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Copy,
  CreditCard,
  FileText,
  Headphones,
  Info,
  Monitor,
  Palette,
  Pencil,
  Play,
  Plus,
  Search,
  Settings2,
  ShieldCheck,
  Star,
  Ticket,
  UserPlus,
  Users,
  X,
  Zap
} from 'lucide-react'
import { Slot } from 'radix-ui'
import * as React from 'react'
import { type CSSProperties, useEffect, useRef, useState } from 'react'

type NativeStyle = CSSProperties & Record<`--${string}`, string | number>
type Navigate = (target: string) => void

// Original Cockpit presentation primitives, local to this existing support owner.
const CockpitCard = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div className={cn('rounded-xl border bg-card text-card-foreground shadow', className)} ref={ref} {...props} />
  )
)
CockpitCard.displayName = 'CockpitCard'

const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 disabled:cursor-not-allowed [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0',
  {
    variants: {
      variant: {
        default: 'bg-primary text-primary-foreground shadow hover:bg-primary/90',
        destructive: 'bg-destructive text-destructive-foreground shadow-sm hover:bg-destructive/90',
        outline: 'border border-input bg-background shadow-sm hover:bg-accent hover:text-accent-foreground',
        secondary: 'bg-secondary text-secondary-foreground shadow-sm hover:bg-secondary/80',
        ghost: 'hover:bg-accent hover:text-accent-foreground',
        link: 'text-primary underline-offset-4 hover:underline'
      },
      size: {
        default: 'h-9 px-4 py-2',
        sm: 'h-8 rounded-md px-3 text-xs',
        lg: 'h-10 rounded-md px-8',
        icon: 'h-9 w-9'
      }
    },
    defaultVariants: {
      variant: 'default',
      size: 'default'
    }
  }
)

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement>, VariantProps<typeof buttonVariants> {
  asChild?: boolean
}

const CockpitButton = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot.Root : 'button'
    return <Comp className={cn(buttonVariants({ variant, size, className }))} ref={ref} {...props} />
  }
)
CockpitButton.displayName = 'CockpitButton'

export function SupportWorkspace({ onNavigate }: { onNavigate: Navigate }) {
  // Vite DEV fixtures only: no persistence, network, account creation or remote operations.
  const preview = import.meta.env.DEV
  const clients = preview
    ? [
        {
          id: 'usr-test-001',
          name: 'João Teste',
          email: 'joao@example.test',
          group: 'Empresas',
          plan: 'Profissional',
          since: 'mar/2025',
          devices: [
            { id: 'cd-test-001', name: 'PC-ESCRITÓRIO', os: 'Windows 11 Pro', online: true, last: 'agora' },
            { id: 'cd-test-002', name: 'NOTE-CLIENTE', os: 'Windows 11 Home', online: false, last: 'há 2 h' }
          ]
        },
        {
          id: 'usr-test-002',
          name: 'Maria Campos',
          email: 'maria@example.test',
          group: 'Empresas',
          plan: 'Profissional',
          since: 'abr/2025',
          devices: [
            { id: 'cd-test-003', name: 'PC-FINANCEIRO', os: 'Windows 11 Pro', online: true, last: 'agora' },
            { id: 'cd-test-004', name: 'NOTE-MARIA', os: 'Windows 11 Home', online: true, last: 'agora' },
            { id: 'cd-test-005', name: 'PC-RECEPÇÃO', os: 'Windows 10 Pro', online: false, last: 'há 1 h' }
          ]
        },
        {
          id: 'usr-test-003',
          name: 'Rafael Silva',
          email: 'rafael@example.test',
          group: 'Particulares',
          plan: 'Essencial',
          since: 'jun/2025',
          devices: [{ id: 'cd-test-006', name: 'NOTE-RAFAEL', os: 'Windows 11 Home', online: false, last: 'ontem' }]
        },
        {
          id: 'usr-test-004',
          name: 'Ana Lima',
          email: 'ana@example.test',
          group: 'Particulares',
          plan: 'Essencial',
          since: 'ago/2025',
          devices: [
            { id: 'cd-test-007', name: 'NOTE-ANA', os: 'Windows 11 Home', online: true, last: 'agora' },
            { id: 'cd-test-008', name: 'PC-CASA', os: 'Windows 10 Pro', online: false, last: 'há 3 h' }
          ]
        },
        {
          id: 'usr-test-005',
          name: 'Pedro Fernandes',
          email: 'pedro@example.test',
          group: 'Empresas',
          plan: 'Profissional',
          since: 'set/2025',
          devices: [
            { id: 'cd-test-009', name: 'PC-LOJA', os: 'Windows 11 Pro', online: true, last: 'agora' },
            { id: 'cd-test-010', name: 'PC-ESTOQUE', os: 'Windows 10 Pro', online: true, last: 'agora' }
          ]
        },
        {
          id: 'usr-test-006',
          name: 'Carla Souza',
          email: 'carla@example.test',
          group: 'Particulares',
          plan: 'Essencial',
          since: 'out/2025',
          devices: [{ id: 'cd-test-011', name: 'NOTE-CARLA', os: 'Windows 11 Home', online: true, last: 'agora' }]
        }
      ]
    : []
  const tickets = preview
    ? [
        { id: 'CH-4582', client: 'usr-test-001', title: 'Impressora não responde', status: 'Em análise' },
        { id: 'CH-4583', client: 'usr-test-002', title: 'Atualização do computador', status: 'Aberto' },
        { id: 'CH-4584', client: 'usr-test-005', title: 'Verificar conexão da loja', status: 'Aberto' }
      ]
    : []
  const sessions = preview
    ? [
        { id: 'SE-001', client: 'usr-test-001', device: 'PC-ESCRITÓRIO', duration: '00:12:34' },
        { id: 'SE-002', client: 'usr-test-002', device: 'PC-FINANCEIRO', duration: '00:05:18' }
      ]
    : []
  const events = preview
    ? [
        {
          client: 'usr-test-001',
          icon: CheckCircle2,
          tone: 'green',
          title: 'Atendimento encerrado',
          detail: 'PC-ESCRITÓRIO · João Teste',
          time: 'Hoje, 10:24'
        },
        {
          client: 'usr-test-002',
          icon: Monitor,
          tone: 'blue',
          title: 'Dispositivo conectado',
          detail: 'PC-FINANCEIRO · Maria Campos',
          time: 'Hoje, 09:57'
        },
        {
          client: 'usr-test-001',
          icon: FileText,
          tone: 'gold',
          title: 'Chamado atualizado',
          detail: 'CH-4582 · Impressora não responde',
          time: 'Hoje, 09:31'
        },
        {
          client: 'usr-test-004',
          icon: CheckCircle2,
          tone: 'green',
          title: 'Novo dispositivo vinculado',
          detail: 'NOTE-ANA · Ana Lima',
          time: 'Ontem, 18:42'
        }
      ]
    : []
  const [directoryTab, setDirectoryTab] = useState('clients'),
    [detailTab, setDetailTab] = useState('devices')
  const [query, setQuery] = useState(''),
    [filter, setFilter] = useState('all'),
    [group, setGroup] = useState('')
  const [page, setPage] = useState(0),
    [selected, setSelected] = useState('usr-test-001'),
    [selectedDevice, setSelectedDevice] = useState('')
  const [favorites, setFavorites] = useState(['usr-test-001']),
    [copied, setCopied] = useState(''),
    [copyError, setCopyError] = useState(false)
  const online = (c: (typeof clients)[number]) => c.devices.some(d => d.online),
    countOnline = clients.filter(online).length
  const filtered = clients.filter(
    c =>
      (!group || c.group === group) &&
      (filter === 'all' || (filter === 'online' ? online(c) : !online(c))) &&
      [c.name, c.email, c.id].some(v => v.toLocaleLowerCase('pt-BR').includes(query.toLocaleLowerCase('pt-BR').trim()))
  )
  const size = 5,
    currentPage = Math.min(page, Math.max(0, Math.ceil(filtered.length / size) - 1)),
    visible = filtered.slice(currentPage * size, (currentPage + 1) * size)
  const client = visible.find(c => c.id === selected) || visible[0] || null,
    device = client?.devices.find(d => d.id === selectedDevice) || client?.devices[0] || null
  const initials = (name: string) =>
    name
      .split(' ')
      .slice(0, 2)
      .map(s => s[0])
      .join('')
  const selectClient = (c: (typeof clients)[number]) => {
    setSelected(c.id)
    setSelectedDevice('')
    setDetailTab('devices')
    setCopied('')
  }
  const resetView = () => {
    setPage(0)
    setSelectedDevice('')
    setDetailTab('devices')
    setCopied('')
  }
  const toggleFavorite = (id: string) => setFavorites(xs => (xs.includes(id) ? xs.filter(x => x !== id) : [...xs, id]))
  const copyId = async (id: string) => {
    try {
      await navigator.clipboard.writeText(id)
      setCopied(id)
      setCopyError(false)
    } catch {
      setCopyError(true)
    }
  }
  const metrics = [
    {
      icon: Users,
      label: 'Clientes ativos',
      value: clients.length,
      detail: 'Contas com acesso ao serviço',
      tone: 'gold'
    },
    {
      icon: Monitor,
      label: 'Dispositivos conectados',
      value: clients.flatMap(c => c.devices).filter(d => d.online).length,
      detail: 'Computadores disponíveis',
      tone: 'green'
    },
    {
      icon: Headphones,
      label: 'Atendimentos em andamento',
      value: sessions.length,
      detail: 'Sessões de suporte remoto',
      tone: 'purple'
    },
    { icon: Ticket, label: 'Chamados abertos', value: tickets.length, detail: 'Solicitações de suporte', tone: 'red' }
  ]
  const tabs: Array<[string, string, LucideIcon]> = [
    ['devices', 'Dispositivos', Monitor],
    ['sessions', 'Atendimentos', Headphones],
    ['tickets', 'Chamados', Ticket],
    ['history', 'Histórico', Clock3],
    ['plan', 'Plano', CreditCard]
  ]
  const actions = [
    { icon: Play, title: 'Iniciar atendimento remoto', desc: 'Acessar um computador autorizado', primary: true },
    { icon: Ticket, title: 'Abrir chamado', desc: 'Registrar uma solicitação de suporte' },
    { icon: Zap, title: 'Ferramentas de suporte', desc: 'Diagnósticos e manutenção do dispositivo' },
    { icon: ShieldCheck, title: 'Solicitar acesso', desc: 'Pedir autorização ao cliente' }
  ]
  const status = (on: boolean) => (
    <span className={'cr-state ' + (on ? 'good cdos-support-online' : 'cdos-support-offline')}>
      <i aria-hidden="true" />
      {on ? 'Online' : 'Offline'}
    </span>
  )
  const empty = (Icon: LucideIcon, title: string, desc: string) => (
    <div className="cdos-support-empty">
      <span className="cr-icon lg">
        <Icon size={22} />
      </span>
      <strong>{title}</strong>
      <p>{desc}</p>
    </div>
  )
  const eventRow = (e: (typeof events)[number], i: number) => (
    <div className="cdos-support-event" data-tone={e.tone} key={i}>
      <e.icon aria-hidden="true" size={16} />
      <div>
        <strong>{e.title}</strong>
        <small>{e.detail}</small>
      </div>
      <time>{e.time}</time>
    </div>
  )
  return (
    <section aria-label="Dispositivos e atendimento" className="cdos-cockpit-bridge cdos-support">
      <header className="cdos-support-head">
        <div>
          <h1>Dispositivos e atendimento</h1>
          <p>Gerencie seus clientes, acompanhe os computadores e organize o suporte remoto em um só lugar.</p>
        </div>
        <div className="cdos-support-head-actions">
          <span className="cr-state warn cdos-support-state" role="status">
            <i aria-hidden="true" />
            {preview ? 'Dados reais após a integração' : 'Dados indisponíveis'}
          </span>
          <div className="cdos-support-head-buttons">
            <CockpitButton className="cdos-support-primary" disabled size="sm" type="button">
              <UserPlus size={15} /> Novo cliente
            </CockpitButton>
            <CockpitButton disabled size="sm" type="button" variant="outline">
              <Ticket size={15} /> Novo chamado
            </CockpitButton>
            <CockpitButton
              aria-label="Conferir conexão"
              onClick={() => onNavigate('agent')}
              size="sm"
              title="Conferir conexão"
              type="button"
              variant="outline"
            >
              <Settings2 size={16} />
            </CockpitButton>
          </div>
        </div>
      </header>
      <div aria-label="Resumo do atendimento" className="cdos-support-metrics">
        {metrics.map(({ icon: Icon, label, value, detail, tone }, i) => (
          <CockpitCard
            className="cdos-support-metric cr-metric"
            data-tone={tone}
            key={label}
            style={{ '--support-delay': i * 45 + 'ms' } as NativeStyle}
          >
            <span className="cr-icon lg">
              <Icon aria-hidden="true" size={24} strokeWidth={1.8} />
            </span>
            <div className="cdos-support-metric-copy">
              <span className="cdos-support-metric-name">{label}</span>
              <div className="cdos-support-metric-value">
                <strong>{preview ? value : '—'}</strong>
              </div>
              <p>{detail}</p>
            </div>
          </CockpitCard>
        ))}
      </div>
      <div className="cdos-support-layout">
        <section
          aria-label="Clientes e grupos"
          className="cdos-support-panel cr-panel cdos-support-directory"
          data-tone="gold"
        >
          <div aria-label="Tipo de cadastro" className="cdos-support-tabs cdos-support-directory-tabs" role="group">
            {[
              ['clients', 'Clientes'],
              ['groups', 'Grupos']
            ].map(([key, label]) => (
              <CockpitButton
                aria-pressed={directoryTab === key}
                key={key}
                onClick={() => {
                  setDirectoryTab(key)
                  setQuery('')
                  resetView()
                  if (key === 'clients') {
                    setGroup('')
                  }
                }}
                size="sm"
                type="button"
                variant={directoryTab === key ? 'default' : 'ghost'}
              >
                {label}
              </CockpitButton>
            ))}
          </div>
          {directoryTab === 'clients' ? (
            <>
              <div className="cdos-support-directory-tools">
                <label className="cdos-support-search">
                  <Search size={15} />
                  <input
                    aria-label="Buscar cliente"
                    disabled={!preview}
                    onChange={e => {
                      setQuery(e.target.value)
                      resetView()
                    }}
                    placeholder="Buscar por nome, e-mail ou ID..."
                    value={query}
                  />
                </label>
                {group && (
                  <button
                    className="cdos-support-group-filter"
                    onClick={() => {
                      setGroup('')
                      resetView()
                    }}
                    type="button"
                  >
                    {group} <X size={13} />
                  </button>
                )}
                <div aria-label="Filtrar clientes" className="cdos-support-filters" role="group">
                  {(
                    [
                      ['all', 'Todos', clients.length],
                      ['online', 'Online', countOnline],
                      ['offline', 'Offline', clients.length - countOnline]
                    ] as const
                  ).map(([key, label, count]) => (
                    <button
                      aria-pressed={filter === key}
                      disabled={!preview}
                      key={key}
                      onClick={() => {
                        setFilter(key)
                        resetView()
                      }}
                      type="button"
                    >
                      <i data-status={key} />
                      {label} {preview ? '(' + count + ')' : ''}
                    </button>
                  ))}
                </div>
              </div>
              <div className="cdos-support-client-list">
                {visible.length
                  ? visible.map(c => (
                      <div className={'cdos-support-client-row ' + (client?.id === c.id ? 'selected' : '')} key={c.id}>
                        <button
                          aria-pressed={client?.id === c.id}
                          className="cdos-support-client-select"
                          onClick={() => selectClient(c)}
                          type="button"
                        >
                          <span className="cdos-support-avatar">{initials(c.name)}</span>
                          <span className="cdos-support-client-copy">
                            <strong>{c.name}</strong>
                            <small>
                              <i className={online(c) ? 'good' : ''} />
                              {online(c) ? 'Online' : 'Offline'} · {c.devices.length}{' '}
                              {c.devices.length === 1 ? 'dispositivo' : 'dispositivos'}
                            </small>
                          </span>
                        </button>
                        <button
                          aria-label={(favorites.includes(c.id) ? 'Remover favorito: ' : 'Favoritar: ') + c.name}
                          aria-pressed={favorites.includes(c.id)}
                          className="cdos-support-favorite"
                          onClick={() => toggleFavorite(c.id)}
                          type="button"
                        >
                          <Star fill={favorites.includes(c.id) ? 'currentColor' : 'none'} size={16} />
                        </button>
                      </div>
                    ))
                  : empty(
                      Users,
                      preview ? 'Nenhum cliente encontrado' : 'Seus clientes aparecerão aqui',
                      preview ? 'Altere a busca ou os filtros.' : 'Conecte sua conta para consultar os clientes.'
                    )}
              </div>
              <footer className="cdos-support-directory-footer">
                <span>
                  {filtered.length ? currentPage * size + 1 : 0}–{Math.min((currentPage + 1) * size, filtered.length)}{' '}
                  de {preview ? filtered.length : '—'} clientes
                </span>
                <div>
                  <CockpitButton
                    aria-label="Página anterior"
                    disabled={currentPage === 0}
                    onClick={() => {
                      setPage(currentPage - 1)
                      setSelectedDevice('')
                    }}
                    size="icon"
                    type="button"
                    variant="outline"
                  >
                    <ChevronLeft size={14} />
                  </CockpitButton>
                  <CockpitButton
                    aria-label="Próxima página"
                    disabled={(currentPage + 1) * size >= filtered.length}
                    onClick={() => {
                      setPage(currentPage + 1)
                      setSelectedDevice('')
                    }}
                    size="icon"
                    type="button"
                    variant="outline"
                  >
                    <ChevronRight size={14} />
                  </CockpitButton>
                </div>
              </footer>
            </>
          ) : (
            <div className="cdos-support-groups">
              {[...new Set(clients.map(c => c.group))].map(g => (
                <button
                  key={g}
                  onClick={() => {
                    setGroup(g)
                    setDirectoryTab('clients')
                    setFilter('all')
                    resetView()
                  }}
                  type="button"
                >
                  <Users size={18} />
                  <span>
                    <strong>{g}</strong>
                    <small>{clients.filter(c => c.group === g).length} clientes</small>
                  </span>
                  <ChevronRight size={15} />
                </button>
              ))}
              {!clients.length && empty(Users, 'Grupos indisponíveis', 'A lista será exibida após a conexão.')}
            </div>
          )}
        </section>
        <section
          aria-label="Perfil do cliente"
          className="cdos-support-panel cr-panel cdos-support-detail"
          data-tone="gold"
        >
          <div className="cdos-support-profile">
            <span className="cdos-support-avatar large">{client ? initials(client.name) : <Users size={22} />}</span>
            <div className="cdos-support-profile-copy">
              <h2>{client?.name || 'Perfil do cliente'}</h2>
              <p>
                {client
                  ? 'Cliente desde ' + client.since + ' · Plano ' + client.plan
                  : 'Selecione um cliente para começar'}
              </p>
            </div>
            {client && <span className="cr-state good">Conta ativa</span>}
            <CockpitButton disabled size="sm" type="button" variant="outline">
              <Pencil size={14} /> Editar cliente
            </CockpitButton>
          </div>
          <div aria-label="Detalhes do cliente" className="cdos-support-tabs cdos-support-detail-tabs" role="group">
            {tabs.map(([key, label, Icon]) => (
              <button aria-pressed={detailTab === key} key={key} onClick={() => setDetailTab(key)} type="button">
                <Icon size={15} />
                {label}
              </button>
            ))}
          </div>
          <div className="cdos-support-detail-body" key={(client?.id || 'none') + '-' + detailTab}>
            {detailTab === 'devices' ? (
              <>
                <div className="cdos-support-section-title">
                  <h3>Dispositivos deste cliente {client ? '(' + client.devices.length + ')' : ''}</h3>
                  <CockpitButton disabled size="sm" type="button" variant="outline">
                    <Plus size={15} /> Vincular dispositivo
                  </CockpitButton>
                </div>
                {client?.devices.length
                  ? client.devices.map(d => (
                      <button
                        aria-pressed={device?.id === d.id}
                        className={'cdos-support-device ' + (device?.id === d.id ? 'selected' : '')}
                        key={d.id}
                        onClick={() => {
                          setSelectedDevice(d.id)
                          setCopied('')
                        }}
                        type="button"
                      >
                        <span className="cdos-support-device-icon">
                          <Monitor size={25} />
                        </span>
                        <span className="cdos-support-device-copy">
                          <strong>{d.name}</strong>
                          <small>{d.os}</small>
                        </span>
                        <span className="cdos-support-device-state">
                          {status(d.online)}
                          <small>Última conexão: {d.last}</small>
                        </span>
                        <Info size={16} />
                      </button>
                    ))
                  : empty(
                      Monitor,
                      'Nenhum dispositivo selecionado',
                      'Escolha um cliente para consultar os computadores vinculados.'
                    )}
                <div className="cdos-support-identifiers">
                  <div>
                    <small>Dispositivo selecionado</small>
                    <strong>{device?.name || '—'}</strong>
                  </div>
                  <div>
                    <small>ID do dispositivo</small>
                    <span className="cdos-support-id">
                      <code>{device?.id || '—'}</code>
                      <button
                        aria-label="Copiar ID do dispositivo"
                        disabled={!device}
                        onClick={() => copyId(device.id)}
                        type="button"
                      >
                        {copied === device?.id ? <Check size={13} /> : <Copy size={13} />}
                      </button>
                    </span>
                  </div>
                  <div>
                    <small>ID do cliente</small>
                    <span className="cdos-support-id">
                      <code>{client?.id || '—'}</code>
                      <button
                        aria-label="Copiar ID do cliente"
                        disabled={!client}
                        onClick={() => copyId(client.id)}
                        type="button"
                      >
                        {copied === client?.id ? <Check size={13} /> : <Copy size={13} />}
                      </button>
                    </span>
                  </div>
                </div>
                <span className="cdos-support-copy-status" role="status">
                  {copyError ? 'Não foi possível copiar.' : copied ? 'ID copiado.' : ''}
                </span>
              </>
            ) : detailTab === 'sessions' ? (
              <>
                <h3>Atendimentos deste cliente</h3>
                {sessions
                  .filter(s => s.client === client?.id)
                  .map(s => (
                    <div className="cdos-support-data-row" key={s.id}>
                      <Headphones size={18} />
                      <div>
                        <strong>{s.device}</strong>
                        <small>
                          {s.id} · {s.duration}
                        </small>
                      </div>
                      <span className="cr-state good">Em andamento</span>
                    </div>
                  ))}
                {!sessions.some(s => s.client === client?.id) &&
                  empty(Headphones, 'Nenhum atendimento para exibir', 'Os registros de suporte ficam reunidos aqui.')}
              </>
            ) : detailTab === 'tickets' ? (
              <>
                <h3>Chamados deste cliente</h3>
                {tickets
                  .filter(t => t.client === client?.id)
                  .map(t => (
                    <div className="cdos-support-data-row" key={t.id}>
                      <Ticket size={18} />
                      <div>
                        <strong>{t.title}</strong>
                        <small>{t.id}</small>
                      </div>
                      <span className="cr-state warn">{t.status}</span>
                    </div>
                  ))}
                {!tickets.some(t => t.client === client?.id) &&
                  empty(Ticket, 'Nenhum chamado para exibir', 'As solicitações de suporte serão exibidas aqui.')}
              </>
            ) : detailTab === 'history' ? (
              <>
                <h3>Histórico do cliente</h3>
                {events.filter(e => e.client === client?.id).map(eventRow)}
                {!events.some(e => e.client === client?.id) &&
                  empty(Clock3, 'Nenhum registro para exibir', 'As atividades deste cliente aparecerão aqui.')}
              </>
            ) : client ? (
              <>
                <h3>Plano atual</h3>
                <div className="cdos-support-data-row">
                  <CreditCard size={22} />
                  <div>
                    <strong>{client.plan}</strong>
                    <small>Cliente desde {client.since}</small>
                  </div>
                  <span className="cr-state good">Conta ativa</span>
                </div>
              </>
            ) : (
              empty(CreditCard, 'Plano indisponível', 'Escolha um cliente para consultar a conta.')
            )}
          </div>
        </section>
        <section
          aria-label="Atendimento rápido"
          className="cdos-support-panel cr-panel cdos-support-quick"
          data-tone="purple"
        >
          <header>
            <Headphones size={22} />
            <div>
              <h2>Atendimento rápido</h2>
              <p>Cuide do computador do seu cliente.</p>
            </div>
          </header>
          <div className="cdos-support-quick-actions">
            {actions.map(({ icon: Icon, title, desc, primary }) => (
              <button
                aria-label={`${title}. Ações reais após a integração`}
                className={'cdos-support-action ' + (primary ? 'primary' : '')}
                disabled
                key={title}
                type="button"
              >
                <Icon size={22} strokeWidth={1.65} />
                <span>
                  <strong>{title}</strong>
                  <small>{desc}</small>
                </span>
              </button>
            ))}
          </div>
          <div className="cdos-support-quick-note">
            <ShieldCheck size={15} />
            <span>Ações reais após a integração.</span>
          </div>
        </section>
      </div>
      <div className="cdos-support-lower">
        <section
          aria-label="Atividade recente"
          className="cdos-support-panel cr-panel cdos-support-activity"
          data-tone="gold"
        >
          <header>
            <Activity size={20} />
            <h2>Atividade recente</h2>
          </header>
          <div className="cdos-support-activity-body">
            {events.length
              ? events.map(eventRow)
              : empty(Activity, 'Nenhuma atividade disponível', 'Os registros reais aparecerão após a integração.')}
          </div>
        </section>
        <section
          aria-label="Sessões em andamento"
          className="cdos-support-panel cr-panel cdos-support-sessions"
          data-tone="gold"
        >
          <header>
            <Activity size={20} />
            <h2>Sessões em andamento {preview ? '(' + sessions.length + ')' : ''}</h2>
          </header>
          <div className="cdos-support-sessions-body">
            {sessions.length
              ? sessions.map(s => (
                  <div className="cdos-support-session" key={s.id}>
                    <span className="cdos-support-session-thumb">
                      <Monitor size={25} />
                    </span>
                    <div>
                      <strong>
                        {clients.find(c => c.id === s.client)?.name} — {s.device}
                      </strong>
                      <small>
                        <span className="cr-state good cdos-support-online">
                          <i />
                          Em atendimento
                        </span>{' '}
                        {s.duration}
                      </small>
                    </div>
                    <CockpitButton aria-label="Abrir sessão" disabled size="icon" type="button" variant="outline">
                      <Monitor size={16} />
                    </CockpitButton>
                  </div>
                ))
              : empty(
                  Headphones,
                  'Nenhuma sessão disponível',
                  'Acompanhe o suporte remoto quando a conexão estiver pronta.'
                )}
          </div>
        </section>
      </div>
    </section>
  )
}

function SupportTopTools({
  onNavigate,
  accent,
  onAccent
}: {
  onNavigate: Navigate
  accent: string
  onAccent: (skin: string) => void
}) {
  const [open, setOpen] = useState<'palette' | 'account' | null>(null)
  const rootRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!open) {
      return undefined
    }
    const outside = (event: PointerEvent) => {
      if (!(event.target instanceof Node && rootRef.current?.contains(event.target))) {
        setOpen(null)
      }
    }
    const escape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(null)
      }
    }
    document.addEventListener('pointerdown', outside)
    window.addEventListener('keydown', escape)
    return () => {
      document.removeEventListener('pointerdown', outside)
      window.removeEventListener('keydown', escape)
    }
  }, [open])
  const toggle = (name: NonNullable<typeof open>) => setOpen(current => (current === name ? null : name))
  return (
    <div className="cdos-top-tools" ref={rootRef}>
      <CockpitButton
        aria-keyshortcuts="Control+K"
        aria-label="Buscar páginas"
        className="cdos-top-search command-trigger"
        onClick={() => {
          setOpen(null)
          openCommandPalette()
        }}
        size="sm"
        type="button"
        variant="ghost"
      >
        <Search /> <span>Buscar</span> <kbd>Ctrl K</kbd>
      </CockpitButton>
      <div className="cdos-support-top-bell">
        <NotificationBell />
      </div>
      <CockpitButton
        aria-expanded={open === 'palette'}
        aria-label="Escolher cores do Cockpit"
        className="cdos-top-icon"
        onClick={() => toggle('palette')}
        size="icon"
        title="Cores e aparência"
        type="button"
        variant="ghost"
      >
        <Palette />
      </CockpitButton>
      <button
        aria-expanded={open === 'account'}
        aria-label="Conta CentralDark"
        className="cdos-top-avatar"
        onClick={() => toggle('account')}
        type="button"
      >
        CD
      </button>
      {open && (
        <div
          aria-label={open === 'palette' ? 'Escolher cores' : 'Conta CentralDark'}
          className="cdos-top-flyout"
          role="dialog"
        >
          {open === 'palette' && (
            <>
              <strong>Peles oficiais</strong>
              <div className="cdos-top-colors">
                {[
                  ['default', 'Cockpit original'],
                  ['ouro', 'Breu & Ouro'],
                  ['ops', 'Ops · Ciano'],
                  ['esmeralda', 'Esmeralda']
                ].map(([id, label]) => (
                  <button
                    aria-pressed={accent === id}
                    className={'cdos-color-' + id}
                    data-pele-cockpit={id}
                    key={id}
                    onClick={() => {
                      onAccent(id)
                      setOpen(null)
                    }}
                    type="button"
                  >
                    <span className="cdos-color-dot" />
                    {label}
                    {accent === id && <Check size={13} />}
                  </button>
                ))}
              </div>
            </>
          )}
          {open === 'account' && (
            <>
              <strong>CentralDark HARNES · OS</strong>
              <p>Área de trabalho local</p>
              <button
                className="cdos-top-account-link"
                onClick={() => {
                  setOpen(null)
                  onNavigate('agent')
                }}
                type="button"
              >
                CentralDark Agente <ArrowRight size={14} />
              </button>
            </>
          )}
        </div>
      )}
    </div>
  )
}

export function SupportPage() {
  const [accent, setAccent] = useState(() => {
    try {
      const saved = localStorage.getItem('centraldark.cockpit.pele')
      return saved && ['default', 'ouro', 'ops', 'esmeralda'].includes(saved) ? saved : 'default'
    } catch {
      return 'default'
    }
  })
  useEffect(() => {
    try {
      localStorage.setItem('centraldark.cockpit.pele', accent)
    } catch {
      /* retain in-memory state */
    }
  }, [accent])
  const returnToControl = () => host.navigate('/sala-de-controle')
  return (
    <section
      aria-label="Atendimento"
      className="cdos-support-host cdos-support-page cdos-page"
      data-pele-cockpit={accent}
    >
      <header className="cdos-breadcrumb">
        <button
          aria-label="Voltar à Sala de Controle"
          className="cdos-support-return"
          onClick={returnToControl}
          type="button"
        >
          CENTRALDARK
        </button>
        <b>/</b>
        <strong>DISPOSITIVOS E ATENDIMENTO</strong>
        <SupportTopTools accent={accent} onAccent={setAccent} onNavigate={returnToControl} />
      </header>
      <div className="cdos-page-body" data-scrolls="">
        <SupportWorkspace onNavigate={returnToControl} />
      </div>
    </section>
  )
}
