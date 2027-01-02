import './followup-reference.css'

import { host, openExternalLink } from '@hermes/plugin-sdk'
import {
  ArrowRight,
  Bell,
  Clock3,
  Columns2,
  ExternalLink,
  FileText,
  Filter,
  Image,
  Info,
  ListChecks,
  Palette,
  Search
} from 'lucide-react'
import { Check } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import type { CSSProperties, ReactNode } from 'react'

import data from './followup-reference.json'
import { Button as CockpitButton } from './reference-sectors/button'

// Visual pages recovered from the read-only Monitor 1 NativePages owner.
// All records describe their historical source date, not current infrastructure.
type EvidenceRecord = (typeof data.records)[number]
type Navigate = (target: string) => void
type NativeStyle = CSSProperties & Record<string, string | number>
type FilterKey = 'window' | 'monitor' | 'env' | 'status' | 'type'
const records = data.records
const labels: Record<string, string> = data.statuses
const images: Partial<Record<string, (typeof data.images)[keyof typeof data.images]>> = data.images
const byId = (id: string | undefined) => records.find(item => item.id === id)
const statusLabel = (status: string) => labels[status] || status
const pickImage = (record: EvidenceRecord) => (record.image ? images[record.image] : null)
const picturePath = (src: string) => (src.startsWith('/') ? '.' + src : src)
function Status({ status }: { status: string }) {
  return (
    <span className={'cdos-status cdos-status-' + (status || 'missing')}>
      <span aria-hidden="true" />
      {statusLabel(status)}
    </span>
  )
}
function Panel({
  title,
  icon: Icon = Info,
  children,
  className = ''
}: {
  title: ReactNode
  icon?: LucideIcon
  children: ReactNode
  className?: string
}) {
  return (
    <section className={'cdos-panel ' + className}>
      <header className="cdos-panel-heading">
        <Icon aria-hidden="true" size={18} />
        <h2>{title}</h2>
      </header>
      <div className="cdos-panel-body">{children}</div>
    </section>
  )
}
function Evidence({ record }: { record: EvidenceRecord | undefined }) {
  if (!record) {
    return <p className="cdos-muted">Escolha um registro no histórico para ver os detalhes.</p>
  }
  const image = pickImage(record)
  return (
    <article className="cdos-evidence">
      <span className="cdos-eyebrow">{record.basis || record.type}</span>
      <h3>{record.title}</h3>
      <Status status={record.status} />
      {image && (
        <a
          href={image.url || picturePath(image.src)}
          onClick={event => {
            event.preventDefault()
            openExternalLink(event.currentTarget.href)
          }}
          rel="noreferrer"
          target="_blank"
        >
          <img alt={image.alt} src={picturePath(image.src)} />
          <span className="cdos-image-caption">
            <Image size={14} /> {image.caption}
          </span>
        </a>
      )}
      <p>{record.body}</p>
      {record.missing && <p className="cdos-muted">{record.missing}</p>}
      <small className="cdos-muted">{[record.env, record.monitor, record.file].filter(Boolean).join(' · ')}</small>
      {!!record.links?.length && (
        <div className="cdos-source-links">
          {record.links.map(([label, url], i) => (
            <a
              href={url}
              key={i}
              onClick={event => {
                event.preventDefault()
                openExternalLink(event.currentTarget.href)
              }}
              rel="noreferrer"
              target="_blank"
            >
              {label} <ExternalLink size={12} />
            </a>
          ))}
        </div>
      )}
    </article>
  )
}
function Steps({ full = false, onNavigate }: { full?: boolean; onNavigate: Navigate }) {
  return (
    <div className="cdos-steps">
      {data.nextSteps.slice(0, full ? undefined : 3).map(([title, detail], index) => (
        <div className="cdos-step" key={title}>
          <span className="cdos-step-number">{String(index + 1).padStart(2, '0')}</span>
          <div>
            <strong>{title}</strong>
            <p>{detail}</p>
          </div>
        </div>
      ))}
      {!full && (
        <button className="cdos-text-button" onClick={() => onNavigate('queue')}>
          Ver todos os passos <ArrowRight size={15} />
        </button>
      )}
    </div>
  )
}

const OVERVIEW_FILTER_FIELDS: ReadonlyArray<readonly [FilterKey, string]> = [
  ['window', 'Janela'],
  ['monitor', 'Monitor'],
  ['env', 'Onde'],
  ['status', 'Situação'],
  ['type', 'Tipo']
]

function Overview({ onNavigate }: { onNavigate: Navigate }) {
  const [filters, setFilters] = useState<Partial<Record<FilterKey, string>>>({})
  const [selected, setSelected] = useState('current')
  const filtered = useMemo(
    () =>
      records.filter(record => OVERVIEW_FILTER_FIELDS.every(([key]) => !filters[key] || record[key] === filters[key])),
    [filters]
  )
  const active = filtered.some(r => r.id === selected) ? selected : filtered[0]?.id
  return (
    <>
      <div className="cdos-intro">
        <div>
          <span className="cdos-eyebrow">Casa · Visual Studio Code / Code-OSS</span>
          <h1>Instalação e telas</h1>
          <p>Acompanhe a instalação e veja o que apareceu em cada monitor.</p>
        </div>
        <div className="cdos-snapshot">
          <small>REGISTROS ATÉ</small>
          <strong>08 NOV 2026 · BRT</strong>
        </div>
      </div>
      <div className="cdos-overview-grid">
        <div className="cdos-stack">
          <section className="cdos-panel cdos-mission">
            <div className="cdos-mission-head">
              <span className="cdos-eyebrow">TAREFA ATUAL</span>
              <Status status="missing" />
            </div>
            <h2>Conferir o Code-OSS na Casa</h2>
            <p>Falta confirmar quais janelas estão abertas e em que etapa está a instalação.</p>
            <div className="cdos-info-grid">
              <div>
                <small>Instalador</small>
                <strong>Registro anterior a conferir</strong>
              </div>
              <div>
                <small>Ambiente</small>
                <strong>Casa · Windows</strong>
              </div>
            </div>
          </section>
          <Panel icon={Filter} title="Filtros">
            <div className="cdos-filter-grid">
              {OVERVIEW_FILTER_FIELDS.map(([key, label]) => (
                <label key={key}>
                  {label}
                  <select
                    onChange={e => setFilters(previous => ({ ...previous, [key]: e.target.value }))}
                    value={filters[key] || ''}
                  >
                    <option value="">Todos</option>
                    {[
                      ...new Set(
                        records
                          .map(r => r[key])
                          .filter((value): value is string => typeof value === 'string' && value.length > 0)
                      )
                    ]
                      .sort((a, b) => a.localeCompare(b, 'pt-BR'))
                      .map(value => (
                        <option key={value} value={value}>
                          {key === 'status' ? statusLabel(value) : value}
                        </option>
                      ))}
                  </select>
                </label>
              ))}
            </div>
            <button className="cdos-text-button" onClick={() => setFilters({})}>
              Limpar filtros
            </button>
          </Panel>
          <Panel icon={Clock3} title={'Histórico · ' + filtered.length + ' registros'}>
            <div className="cdos-timeline">
              {filtered.map((record, index) => (
                <button
                  aria-pressed={active === record.id}
                  className={'cdos-event ' + (active === record.id ? 'cdos-selected' : '')}
                  key={record.id}
                  onClick={() => setSelected(record.id)}
                >
                  <span>
                    {record.date}
                    <small>{record.time}</small>
                  </span>
                  <span
                    aria-hidden="true"
                    className={'cdos-timeline-dot cdos-signal-' + (record.status || 'missing')}
                    style={{ '--cdos-pulse-delay': String(-(index % 6) * 0.7) + 's' } as NativeStyle}
                  />
                  <span className="cdos-event-text">
                    <strong>{record.title}</strong>
                    <small>{record.detail}</small>
                  </span>
                  <Status status={record.status} />
                </button>
              ))}
              {!filtered.length && <p>Nenhum registro corresponde aos filtros.</p>}
            </div>
          </Panel>
        </div>
        <div className="cdos-stack">
          <Panel icon={FileText} title="Detalhes do registro">
            <Evidence record={byId(active)} />
          </Panel>
          <Panel icon={Columns2} title="Onde verificar">
            <div className="cdos-place-grid">
              {['Casa · Windows', 'VM · openKylin', 'GitHub · main'].map(place => (
                <button key={place} onClick={() => setFilters(prev => ({ ...prev, env: place }))}>
                  <strong>{place.split(' · ')[0]}</strong>
                  <small>{place.split(' · ')[1]}</small>
                </button>
              ))}
            </div>
          </Panel>
          <Panel icon={ListChecks} title="O que falta">
            <Steps onNavigate={onNavigate} />
          </Panel>
        </div>
      </div>
    </>
  )
}

function RecordCard({ record, subtitle }: { record: EvidenceRecord | undefined; subtitle: ReactNode }) {
  return (
    <div className="cdos-compare-card">
      <span className="cdos-eyebrow">{subtitle}</span>
      <Evidence record={record} />
    </div>
  )
}
function Compare() {
  const [first, setFirst] = useState('launch')
  const [second, setSecond] = useState('current')
  const before = byId(first),
    after = byId(second)
  const delta =
    first === second
      ? 'As duas colunas exibem o mesmo registro.'
      : first === 'launch' && second === 'current'
        ? 'A imagem anterior mostra a tela inicial do Electron. Falta uma imagem recente do mesmo monitor para comparar.'
        : 'Os registros mostram coisas diferentes. Confira o que aparece em cada um e quando foi registrado.'
  const options = records.map(r => (
    <option key={r.id} value={r.id}>
      {r.title}
    </option>
  ))
  return (
    <div className="cdos-stack">
      <Panel icon={Columns2} title="Antes e agora">
        <div className="cdos-two-selects">
          <label>
            Antes
            <select onChange={e => setFirst(e.target.value)} value={first}>
              {options}
            </select>
          </label>
          <label>
            Agora ou outro registro
            <select onChange={e => setSecond(e.target.value)} value={second}>
              {options}
            </select>
          </label>
        </div>
        <div className="cdos-pair">
          <RecordCard record={before} subtitle="Primeiro registro" />
          <RecordCard record={after} subtitle="Segundo registro" />
        </div>
        <p className="cdos-note">{delta}</p>
      </Panel>
      <Panel icon={Columns2} title="Monitores da Casa">
        <div className="cdos-pair">
          <RecordCard record={byId('monitor')} subtitle="Direita · monitor 1 · registro anterior" />
          <RecordCard record={byId('upper')} subtitle="Monitor de cima · a verificar" />
        </div>
        <p className="cdos-note">
          Faltam imagens recentes dos dois monitores. Ainda não sabemos em qual deles o instalador apareceu.
        </p>
      </Panel>
      <Panel icon={Columns2} title="Casa, openKylin e GitHub">
        <div className="cdos-table-wrap">
          <table>
            <thead>
              <tr>
                <th>Onde</th>
                <th>O que sabemos</th>
                <th>O que falta conferir</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Casa · Windows</td>
                <td>Imagens anteriores do Electron.</td>
                <td>Janelas abertas e versão atual.</td>
              </tr>
              <tr>
                <td>VM · openKylin</td>
                <td>Sem imagem recente confirmada.</td>
                <td>Versão do projeto.</td>
              </tr>
              <tr>
                <td>GitHub · main</td>
                <td>Arquivos e histórico registrados.</td>
                <td>Comparação com a Casa.</td>
              </tr>
            </tbody>
          </table>
        </div>
      </Panel>
    </div>
  )
}

function Registers() {
  const types = ['Todos', 'Descoberta', 'Correção', 'Pendência', 'Hipótese']
  const [kind, setKind] = useState('Todos')
  return (
    <Panel icon={FileText} title="Descobertas, correções e pendências">
      <label className="cdos-register-filter">
        Tipo de registro
        <select onChange={e => setKind(e.target.value)} value={kind}>
          {types.map(type => (
            <option key={type}>{type}</option>
          ))}
        </select>
      </label>
      <div className="cdos-record-list">
        {records
          .filter(record => kind === 'Todos' || record.type === kind)
          .map(record => (
            <article key={record.id}>
              <span className="cdos-eyebrow">
                {record.type} · {record.basis}
              </span>
              <h3>{record.title}</h3>
              <p>{record.body}</p>
              <Status status={record.status} />
            </article>
          ))}
      </div>
    </Panel>
  )
}
const paths: Record<string, string> = {
  overview: '/centraldark-visao-geral',
  compare: '/centraldark-comparar',
  register: '/centraldark-historico',
  queue: '/centraldark-o-que-falta'
}
const labelsByPage: Record<string, string> = {
  overview: 'VISÃO GERAL',
  compare: 'COMPARAR',
  register: 'REGISTROS',
  queue: 'O QUE FALTA'
}
function referenceNavigate(target: string) {
  const id = target.replace(/^cd:/, '')
  if (paths[id]) {
    host.navigate(paths[id])
  } else if (id === 'hermes' || id === 'os') {
    host.navigate('/')
  } else if (id === 'agent') {
    host.navigate('/sala-de-controle')
  } else if (data.sections.some(g => g.items.some(([key]) => key === id)) || id === 'evidencias') {
    host.navigate('/centraldark-preview/' + id)
  }
}
export function ReferenceTopTools({
  onNavigate = referenceNavigate,
  accent = 'default',
  onAccent = () => {},
  request = 0
}: { onNavigate?: Navigate; accent?: string; onAccent?: (skin: string) => void; request?: number } = {}) {
  const [open, setOpen] = useState<'search' | 'notifications' | 'palette' | 'account' | null>(null)
  const [query, setQuery] = useState('')
  const rootRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (request > 0) {
      setQuery('')
      setOpen('search')
    }
  }, [request])
  useEffect(() => {
    const shortcut = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && String(event.key).toLowerCase() === 'k') {
        event.preventDefault()
        setQuery('')
        setOpen('search')
      } else if (event.key === 'Escape') {
        setOpen(null)
      }
    }
    window.addEventListener('keydown', shortcut, true)
    return () => window.removeEventListener('keydown', shortcut, true)
  }, [])
  useEffect(() => {
    if (!open) {
      return undefined
    }
    const outside = (event: PointerEvent) => {
      if (!(event.target instanceof Node && rootRef.current?.contains(event.target))) {
        setOpen(null)
      }
    }
    document.addEventListener('pointerdown', outside)
    return () => document.removeEventListener('pointerdown', outside)
  }, [open])
  const toggle = (name: NonNullable<typeof open>) => {
    setQuery('')
    setOpen(current => (current === name ? null : name))
  }
  const routes = [...Object.entries(labelsByPage), ...data.sections.flatMap(group => group.items || [])]
    .filter(([id, label], i, all) => all.findIndex(item => item[0] === id) === i)
    .filter(([id, label]) => (id + ' ' + label).toLocaleLowerCase('pt-BR').includes(query.toLocaleLowerCase('pt-BR')))
    .slice(0, 9)
  const navigateTo = (id: string) => {
    setOpen(null)
    onNavigate(id === 'hermes' ? 'hermes' : id in paths ? id : 'cd:' + id)
  }
  return (
    <div className="cdos-top-tools" ref={rootRef}>
      <CockpitButton
        aria-expanded={open === 'search'}
        aria-keyshortcuts="Control+K"
        aria-label="Buscar páginas"
        className="cdos-top-search command-trigger"
        onClick={() => toggle('search')}
        size="sm"
        type="button"
        variant="ghost"
      >
        <Search /> <span>Buscar</span> <kbd>Ctrl K</kbd>
      </CockpitButton>
      <CockpitButton
        aria-expanded={open === 'notifications'}
        aria-label="Notificações locais"
        className="cdos-top-icon"
        onClick={() => toggle('notifications')}
        size="icon"
        title="Notificações"
        type="button"
        variant="ghost"
      >
        <Bell />
      </CockpitButton>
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
          aria-label={
            open === 'search'
              ? 'Buscar páginas'
              : open === 'notifications'
                ? 'Notificações locais'
                : open === 'palette'
                  ? 'Escolher cores'
                  : 'Conta CentralDark'
          }
          className="cdos-top-flyout"
          role="dialog"
        >
          {open === 'search' && (
            <>
              <label className="cdos-top-searchbox">
                <Search size={15} />
                <input
                  aria-label="Buscar páginas"
                  autoFocus
                  onChange={event => setQuery(event.target.value)}
                  placeholder="Buscar páginas do Harness..."
                  value={query}
                />
              </label>
              <div className="cdos-top-results">
                {routes.map(([id, label]) => (
                  <button key={id} onClick={() => navigateTo(id)} type="button">
                    <span>{label}</span>
                    <ArrowRight size={14} />
                  </button>
                ))}
                {!routes.length && <p>Nenhuma página encontrada.</p>}
              </div>
            </>
          )}
          {open === 'notifications' && <p>Sem notificações locais disponíveis nesta prévia.</p>}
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

export function FollowupReferencePage({ page }: { page: 'overview' | 'compare' | 'register' | 'queue' }) {
  const onNavigate: Navigate = referenceNavigate
  const [accent, setAccent] = useState('default')
  return (
    <section aria-label={labelsByPage[page]} className="cdos-followup-preview" data-page-surface="">
      <main className="cdos-page" data-pele-cockpit={accent}>
        <header className="cdos-breadcrumb">
          <span>CENTRALDARK</span>
          <b>/</b>
          <strong>{labelsByPage[page]}</strong>
          <ReferenceTopTools accent={accent} onAccent={setAccent} onNavigate={onNavigate} />
        </header>
        <div className="cdos-page-body">
          {page === 'overview' ? (
            <Overview onNavigate={onNavigate} />
          ) : page === 'compare' ? (
            <Compare />
          ) : page === 'register' ? (
            <Registers />
          ) : (
            <div className="cdos-stack">
              <Panel icon={ListChecks} title="Próximos passos">
                <Steps full onNavigate={onNavigate} />
              </Panel>
              <Panel icon={Info} title="O que significa cada situação?">
                <p>Cada situação vale para o que o registro descreve naquela data.</p>
                <div className="cdos-status-row">
                  <Status status="proven" />
                  <Status status="broken" />
                  <Status status="missing" />
                </div>
              </Panel>
            </div>
          )}
        </div>
      </main>
    </section>
  )
}
