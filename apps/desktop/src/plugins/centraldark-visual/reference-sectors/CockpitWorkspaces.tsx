// @ts-nocheck
// #OBSERVACOES# | @owner: Cockpit CentralDark / interface local
// @doc_ref: MAPA-E-REFERENCIAS.md | @estado: VISUAL_ONLY
import './cockpit-workspaces.css'

import {
  Activity,
  ArrowRight,
  ArrowUpRight,
  Bell,
  BookOpen,
  Bot,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Cloud,
  Code,
  Compass,
  Copy,
  Cpu,
  Database,
  Download,
  Eye,
  FileText,
  FolderOpen,
  Gem,
  GitBranch,
  Globe,
  Grid2X2,
  Hammer,
  History,
  KeyRound,
  Layers,
  LayoutDashboard,
  Lightbulb,
  Link2,
  Lock,
  MemoryStick,
  MessagesSquare,
  Monitor,
  Moon,
  MousePointer2,
  Network,
  Palette,
  PanelsTopLeft,
  Plus,
  Search,
  Server,
  Settings,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Star,
  Table2,
  Target,
  Terminal,
  Users,
  Wallet,
  Wrench,
  X
} from 'lucide-react'
import React, { useEffect, useMemo, useState } from 'react'

// Preview only: no subscription or backend measurement.
import { Button } from './button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './card'
import { PROFILES, TAB_PROFILES } from './cockpit-workspace-data'

const icons = {
  activity: Activity,
  git: GitBranch,
  bot: Bot,
  terminal: Terminal,
  hammer: Hammer,
  monitor: Monitor,
  network: Network,
  hub: Network,
  server: Server,
  database: Database,
  cloud: Cloud,
  globe: Globe,
  dashboard: LayoutDashboard,
  key: KeyRound,
  lock: Lock,
  shield: ShieldCheck,
  users: Users,
  message: MessagesSquare,
  folder: FolderOpen,
  file: FileText,
  book: BookOpen,
  code: Code,
  compass: Compass,
  search: Search,
  check: Check,
  favorite: Star,
  clock: Clock,
  target: Target,
  sparkles: Sparkles,
  palette: Palette,
  eye: Eye,
  mouse: MousePointer2,
  table: Table2,
  panels: PanelsTopLeft,
  link: Link2,
  bell: Bell,
  wallet: Wallet,
  wrench: Wrench,
  gem: Gem,
  moon: Moon,
  download: Download,
  settings: Settings,
  cpu: Cpu,
  memory: MemoryStick,
  lightbulb: Lightbulb,
  layers: Layers
}
const fallback = title => ({ title, desc: 'Recurso do setor.', icon: 'layers', tag: 'Recurso', target: '', url: '' })
const norm = s =>
  String(s || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
function Icon({ name = 'layers', size = 19, ...props }) {
  const C = icons[name] || Layers
  return <C size={size} strokeWidth={1.7} {...props} />
}
function Frame({ name, size = 'normal' }) {
  return (
    <span className={'ws-icon ' + size}>
      <Icon name={name} size={size === 'large' ? 26 : 19} />
    </span>
  )
}
function useLocal(_key, f) {
  return useState(f)
}
function Section({ title, desc, action, children, cls = '' }) {
  return (
    <Card className={'ws-panel ' + cls}>
      <CardHeader className="ws-head">
        <div>
          <CardTitle className="ws-title">{title}</CardTitle>
          {desc && <CardDescription className="ws-subtitle">{desc}</CardDescription>}
        </div>
        {action}
      </CardHeader>
      <CardContent className="ws-body">{children}</CardContent>
    </Card>
  )
}
function Stat({ label, value, foot, icon }) {
  return (
    <Card className="ws-stat">
      <CardContent>
        <div className="ws-stat-top">
          <span>{label}</span>
          <Frame name={icon} />
        </div>
        <strong>{value}</strong>
        <small>{foot}</small>
      </CardContent>
    </Card>
  )
}
function Status({ done = false, label }) {
  return (
    <span className={'ws-status ' + (done ? 'good' : '')}>
      <i />
      {label || (done ? 'Revisado' : 'A revisar')}
    </span>
  )
}
function Progress({ value = 0 }) {
  const n = Math.min(100, Math.max(0, value))
  return (
    <div aria-valuemax={100} aria-valuemin={0} aria-valuenow={n} className="ws-progress" role="progressbar">
      <span style={{ width: n + '%' }} />
    </div>
  )
}
function External({ url, children = 'Abrir fonte', variant = 'outline' }) {
  return url ? (
    <Button aria-label={children + ' · fonte externa indisponível nesta prévia'} disabled size="sm" variant={variant}>
      {children}
      <ArrowUpRight size={14} />
    </Button>
  ) : null
}
function SearchBar({ query, setQuery, mode, setMode, category, setCategory, categories, count, ordered, setOrdered }) {
  return (
    <div className="ws-searchbar">
      <div className="ws-search">
        <Search size={16} />
        <input
          aria-label="Buscar no setor"
          onChange={e => setQuery(e.target.value)}
          placeholder="Buscar neste setor..."
          value={query}
        />
        {query && (
          <button aria-label="Limpar busca" onClick={() => setQuery('')}>
            <X size={15} />
          </button>
        )}
      </div>
      {categories.length > 1 && (
        <select aria-label="Categoria" onChange={e => setCategory(e.target.value)} value={category}>
          <option value="">Todas as categorias</option>
          {categories.map(x => (
            <option key={x}>{x}</option>
          ))}
        </select>
      )}
      <Button onClick={() => setOrdered(x => !x)} size="sm" variant="outline">
        <SlidersHorizontal size={15} />
        {ordered ? 'A–Z' : 'Ordenar'}
      </Button>
      {setMode && (
        <div className="ws-view-toggle">
          <button aria-label="Ver cartões" aria-pressed={mode === 'cards'} onClick={() => setMode('cards')}>
            <Grid2X2 size={17} />
          </button>
          <button aria-label="Ver tabela" aria-pressed={mode === 'table'} onClick={() => setMode('table')}>
            <Table2 size={17} />
          </button>
        </div>
      )}
      <span className="ws-muted ws-count">{count} itens</span>
    </div>
  )
}
function ResourceCard({ item, done, onOpen, onTarget, onReview }) {
  return (
    <Card className="ws-resource">
      <CardContent>
        <div className="ws-resource-top">
          <Frame name={item.icon} size="large" />
          <span className="ws-tag">{item.tag || 'Recurso'}</span>
        </div>
        <div>
          <h3>{item.title}</h3>
          <p>{item.desc}</p>
        </div>
        <div className="ws-resource-end">
          <button
            aria-label={(done ? 'Desmarcar revisão de ' : 'Revisar ') + item.title}
            className="ws-review"
            onClick={() => onReview(item)}
          >
            <Status done={done} />
          </button>
          <Button onClick={() => onOpen(item)} size="sm" variant="outline">
            Detalhes
            <ChevronRight size={14} />
          </Button>
        </div>
        {item.target && (
          <Button className="ws-resource-link" onClick={() => onTarget(item.target)} size="sm" variant="ghost">
            Abrir setor
            <ArrowRight size={14} />
          </Button>
        )}
      </CardContent>
    </Card>
  )
}
function ResourceTable({ rows, checked, onOpen, onReview, onTarget }) {
  return (
    <div className="ws-table-wrap">
      <table className="ws-table">
        <thead>
          <tr>
            <th>Recurso</th>
            <th>Categoria</th>
            <th>Organização</th>
            <th>Ações</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((x, i) => (
            <tr key={x.title + i}>
              <td>
                <button className="ws-table-name" onClick={() => onOpen(x)}>
                  <Frame name={x.icon} />
                  <span>
                    <strong>{x.title}</strong>
                    <small>{x.desc}</small>
                  </span>
                </button>
              </td>
              <td>
                <span className="ws-tag">{x.tag || 'Recurso'}</span>
              </td>
              <td>
                <button className="ws-review" onClick={() => onReview(x)}>
                  <Status done={checked(x)} />
                </button>
              </td>
              <td>
                <div className="ws-inline-actions">
                  {x.url && <External url={x.url}>Fonte</External>}
                  {x.target && (
                    <Button
                      aria-label={'Abrir ' + x.title}
                      onClick={() => onTarget(x.target)}
                      size="sm"
                      variant="ghost"
                    >
                      <ArrowUpRight size={15} />
                    </Button>
                  )}
                  <Button aria-label={'Detalhes de ' + x.title} onClick={() => onOpen(x)} size="sm" variant="ghost">
                    <ChevronRight size={16} />
                  </Button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {!rows.length && (
        <div className="ws-empty">
          <Search size={25} />
          Nenhum recurso corresponde à busca.
        </div>
      )}
    </div>
  )
}
function Timeline({ logs = [] }) {
  return (
    <div className="ws-timeline">
      {logs.length ? (
        logs.slice(0, 7).map((l, i) => (
          <div key={i}>
            <span className="ws-timeline-dot" />
            <div>
              <strong>{l.action}</strong>
              <small>
                {new Date(l.time).toLocaleString('pt-BR', {
                  day: '2-digit',
                  month: '2-digit',
                  hour: '2-digit',
                  minute: '2-digit'
                })}
              </small>
            </div>
          </div>
        ))
      ) : (
        <div className="ws-empty">
          <History size={26} />
          <strong>Histórico de atividade</strong>
          <span>As ações neste painel ficam registradas aqui.</span>
        </div>
      )}
    </div>
  )
}
function Topology({ nodes = [] as string[], items = [], onOpen }) {
  return (
    <div className="ws-topology">
      {nodes.map((n, i) => {
        const it =
          items.find(x => norm(x.title) === norm(n)) || items.find(x => norm(x.title).includes(norm(n))) || fallback(n)
        return (
          <React.Fragment key={n + i}>
            <button
              className={'ws-node ' + (i === Math.floor(nodes.length / 2) ? 'central' : '')}
              onClick={() => onOpen(it)}
            >
              <Frame name={it.icon} />
              <strong>{n}</strong>
              <small>{it.tag || 'Camada'}</small>
            </button>
            {i < nodes.length - 1 && (
              <span className="ws-node-arrow">
                <ArrowRight size={16} />
              </span>
            )}
          </React.Fragment>
        )
      })}
    </div>
  )
}
function GroupChart({ groups = [], onTarget }) {
  const total = groups.reduce((n, g) => n + g.ids.length, 0) || 1
  return (
    <div className="ws-group-chart">
      {groups.map((g, i) => (
        <button key={g.name} onClick={() => onTarget(g.ids[0])}>
          <div>
            <span>{g.name}</span>
            <strong>{g.ids.length}</strong>
          </div>
          <Progress value={(g.ids.length / total) * 100} />
        </button>
      ))}
    </div>
  )
}
function Board({ profile, items, checked, onReview, onOpen, taskBoard }) {
  const lanes = profile.lanes || Array.from(new Set(items.map(x => x.tag || 'Planejamento')))
  return (
    <>
      <Section desc="Etapas e recursos organizados por responsabilidade." title="Quadro de trabalho">
        <div
          className="ws-kanban"
          style={{ gridTemplateColumns: 'repeat(' + Math.max(1, lanes.length) + ', minmax(190px,1fr))' }}
        >
          {lanes.map((lane, idx) => (
            <div className="ws-lane" key={lane}>
              <header>
                <span className="ws-lane-number">{String(idx + 1).padStart(2, '0')}</span>
                <strong>{lane}</strong>
                <span>{items.filter(x => (x.tag || 'Planejamento') === lane).length}</span>
              </header>
              {items
                .filter(x => (x.tag || 'Planejamento') === lane)
                .map(x => (
                  <div className="ws-kanban-card" key={x.title}>
                    <div className="ws-inline">
                      <Frame name={x.icon} />
                      <span className="ws-tag">{x.tag}</span>
                    </div>
                    <button className="ws-kanban-name" onClick={() => onOpen(x)}>
                      {x.title}
                    </button>
                    <p>{x.desc}</p>
                    <button className="ws-review" onClick={() => onReview(x)}>
                      <Status done={checked(x)} />
                    </button>
                  </div>
                ))}
              {!items.some(x => (x.tag || 'Planejamento') === lane) && (
                <div className="ws-muted">Nenhum item nesta etapa.</div>
              )}
            </div>
          ))}
        </div>
      </Section>
      <Section desc="Adicione e organize as tarefas deste setor." title="Minhas tarefas">
        {taskBoard?.()}
      </Section>
    </>
  )
}
function Flow({ profile, items, checked, onReview, onOpen }) {
  const initial = Math.max(
    0,
    items.findIndex(x => x.title === profile.focus)
  )
  const [at, setAt] = useState(initial)
  const x = items[Math.min(at, items.length - 1)]
  const done = items.filter(checked).length
  return (
    <>
      <Section
        action={<span className="ws-percent">{Math.round((done / Math.max(1, items.length)) * 100)}%</span>}
        desc={done + ' de ' + items.length + ' etapas revisadas'}
        title="Etapas da jornada"
      >
        <Progress value={(done / Math.max(1, items.length)) * 100} />
        <div className="ws-steprail">
          {items.map((s, i) => (
            <button
              className={'ws-step-pill ' + (i === at ? 'active' : '') + (checked(s) ? ' done' : '')}
              key={s.title}
              onClick={() => setAt(i)}
            >
              <span>{checked(s) ? <Check size={16} /> : String(i + 1).padStart(2, '0')}</span>
              <strong>{s.title}</strong>
            </button>
          ))}
        </div>
      </Section>
      {x && (
        <div className="ws-two">
          <Section desc={'Etapa ' + (at + 1) + ' de ' + items.length} title={x.title}>
            <div className="ws-stage-art">
              <Frame name={x.icon} size="large" />
              <div>
                <span className="eyebrow">FLUXO OPERACIONAL</span>
                <h2>{x.title}</h2>
                <p>{x.desc}</p>
              </div>
            </div>
            <div className="ws-inline-actions">
              <Button disabled={!at} onClick={() => setAt(i => Math.max(0, i - 1))} variant="outline">
                <ChevronLeft size={16} />
                Anterior
              </Button>
              <Button onClick={() => onReview(x)}>
                <Check size={16} />
                {checked(x) ? 'Desmarcar revisão' : 'Marcar revisado'}
              </Button>
              <Button
                disabled={at === items.length - 1}
                onClick={() => setAt(i => Math.min(items.length - 1, i + 1))}
                variant="outline"
              >
                Próximo
                <ChevronRight size={16} />
              </Button>
            </div>
          </Section>
          <Section title="Critérios de acompanhamento">
            <div className="ws-checklist">
              {items.map(s => (
                <button key={s.title} onClick={() => onOpen(s)}>
                  <Frame name={s.icon} />
                  <span>
                    <strong>{s.title}</strong>
                    <small>{s.desc}</small>
                  </span>
                  <Status done={checked(s)} />
                </button>
              ))}
            </div>
          </Section>
        </div>
      )}
    </>
  )
}
function Conversation({ profile, items, onTarget, onOpen, route, record, setToast }) {
  const [selected, setSelected] = useState(items[0]?.title || '')
  const current = items.find(x => x.title === selected) || items[0]
  const [query, setQuery] = useState('')
  const [text, setText] = useState('')
  const [messages, setMessages] = useLocal('messages-' + route, {})
  const key = current?.title || 'Geral'
  const rows = messages[key] || []
  const save = e => {
    e.preventDefault()
    if (!text.trim()) {
      return
    }
    setMessages(v => ({
      ...v,
      [key]: [...(v[key] || []), { id: Date.now(), text: text.trim(), time: new Date().toISOString() }]
    }))
    setText('')
    record?.('Salvou mensagem em ' + key)
    setToast?.('Mensagem salva no rascunho')
  }
  return (
    <div className="ws-conversation">
      <Section desc={items.length + ' áreas'} title="Conversas e canais">
        <div className="ws-search">
          <Search size={16} />
          <input
            aria-label="Buscar conversa"
            onChange={e => setQuery(e.target.value)}
            placeholder="Buscar conversa"
            value={query}
          />
        </div>
        <div className="ws-threads">
          {items
            .filter(x => norm(x.title + ' ' + x.desc).includes(norm(query)))
            .map(x => (
              <button
                className={x.title === key ? 'selected' : ''}
                key={x.title}
                onClick={() => {
                  setSelected(x.title)
                  setText('')
                }}
              >
                <Frame name={x.icon} />
                <span>
                  <strong>{x.title}</strong>
                  <small>{x.tag || 'Canal'}</small>
                </span>
                <ChevronRight size={14} />
              </button>
            ))}
        </div>
      </Section>
      <Section
        action={
          <Button onClick={() => onOpen(current || fallback(key))} size="sm" variant="ghost">
            <Settings size={16} />
          </Button>
        }
        cls="ws-chat-main"
        desc={current?.tag || 'Área de trabalho'}
        title={current?.title || profile.heading}
      >
        <div className="ws-chat-header">
          <Frame name={current?.icon || 'message'} size="large" />
          <div>
            <strong>{current?.title}</strong>
            <small>{current?.desc}</small>
          </div>
          {current?.target && (
            <Button onClick={() => onTarget(current.target)} size="sm" variant="outline">
              Abrir área
              <ArrowRight size={15} />
            </Button>
          )}
        </div>
        <div className="ws-chat-scroll">
          <div className="ws-chat-context">
            <span className="eyebrow">CONTEXTO DA ÁREA</span>
            <h3>{current?.title}</h3>
            <p>{current?.desc}</p>
            <div className="ws-inline-actions">
              {['Preparar intenção', 'Consultar referências', 'Conferir critérios'].map(v => (
                <Button key={v} onClick={() => setText(v + ': ' + key + '. ')} size="sm" variant="outline">
                  {v}
                </Button>
              ))}
            </div>
          </div>
          {rows.map(m => (
            <div className="ws-message" key={m.id}>
              <span>Minha mensagem</span>
              <p>{m.text}</p>
              <small>
                {new Date(m.time).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })} · Rascunho salvo
              </small>
            </div>
          ))}
        </div>
        <form className="ws-composer" onSubmit={save}>
          <textarea
            aria-label="Escreva uma mensagem"
            onChange={e => setText(e.target.value)}
            placeholder="Escreva uma intenção ou mensagem..."
            value={text}
          />
          <div>
            <span className="ws-muted">CentralDark · Conversa</span>
            <Button disabled={!text.trim()} type="submit">
              <FileText size={16} />
              Salvar mensagem
            </Button>
          </div>
        </form>
      </Section>
    </div>
  )
}
function Builder({ profile, items, active, onTarget, record, setToast }) {
  const [project, setProject] = useState(items[0]?.title || 'CentralDark OS')
  const [files, setFiles] = useLocal('builder-files', {})
  const [file, setFile] = useState('index.html')
  const [viewport, setViewport] = useState('desktop')
  const current = items.find(x => x.title === project) || items[0]
  const value = files[project] || {
    title: project,
    description: current?.desc || 'Uma identidade. Um ecossistema.',
    button: 'Explorar recursos'
  }
  function update(k, v) {
    setFiles(o => ({ ...o, [project]: { ...value, [k]: v } }))
  }
  const html =
    '<section class="hero">\n  <h1>' +
    value.title +
    '</h1>\n  <p>' +
    value.description +
    '</p>\n  <button>' +
    value.button +
    '</button>\n</section>'
  const content =
    file === 'index.html'
      ? html
      : file === 'styles.css'
        ? '.hero {\n  background: var(--card);\n  color: var(--foreground);\n  border: 1px solid var(--border);\n  border-radius: var(--radius);\n}\n.button { background: var(--primary); }'
        : 'export const page = ' + JSON.stringify(value, null, 2) + ';'
  return (
    <>
      <Section desc="Selecione a aplicação que deseja organizar." title="Projetos">
        <div className="ws-project-strip">
          {items.map(x => (
            <button className={project === x.title ? 'selected' : ''} key={x.title} onClick={() => setProject(x.title)}>
              <Frame name={x.icon} />
              <span>
                <strong>{x.title}</strong>
                <small>{x.tag}</small>
              </span>
            </button>
          ))}
        </div>
      </Section>
      <div className={'ws-builder ' + (active === 'Preview' ? 'ws-builder-preview' : '')}>
        <Section cls="ws-builder-files" desc={project} title="Explorador">
          <div className="ws-file-tree">
            <div>
              <FolderOpen size={16} />
              src
            </div>
            {['index.html', 'styles.css', 'App.jsx'].map(f => (
              <button className={file === f ? 'selected' : ''} key={f} onClick={() => setFile(f)}>
                <Icon name={f.endsWith('.css') ? 'palette' : 'code'} size={15} />
                {f}
              </button>
            ))}
          </div>
          <div className="ws-builder-fields">
            <label>
              Título
              <input onChange={e => update('title', e.target.value)} value={value.title} />
            </label>
            <label>
              Descrição
              <textarea onChange={e => update('description', e.target.value)} value={value.description} />
            </label>
            <label>
              Ação principal
              <input onChange={e => update('button', e.target.value)} value={value.button} />
            </label>
            <Button
              onClick={() => {
                record?.('Salvou interface ' + project)
                setToast?.('Configuração salva')
              }}
            >
              <Check size={16} />
              Salvar configuração
            </Button>
          </div>
        </Section>
        <Section
          action={
            <Button
              onClick={() => {
                navigator.clipboard
                  ?.writeText(content)
                  .then(() => setToast?.('Código copiado'))
                  .catch(() => setToast?.('Cópia indisponível'))
              }}
              size="sm"
              variant="ghost"
            >
              <Copy size={15} />
              Copiar
            </Button>
          }
          cls="ws-code-panel"
          desc="Estrutura do componente"
          title={file}
        >
          <pre className="ws-code">
            {content.split('\n').map((l, i) => (
              <div key={i}>
                <span>{String(i + 1).padStart(2, ' ')}</span>
                <code>{l || ' '}</code>
              </div>
            ))}
          </pre>
          <div className="ws-code-bottom">
            <span>
              <i /> Componente
            </span>
            <span>{content.split('\n').length} linhas</span>
          </div>
        </Section>
        <Section
          action={
            <div className="ws-view-toggle">
              <button aria-label="Desktop" aria-pressed={viewport === 'desktop'} onClick={() => setViewport('desktop')}>
                <Monitor size={16} />
              </button>
              <button
                aria-label="Compacto"
                aria-pressed={viewport === 'compact'}
                onClick={() => setViewport('compact')}
              >
                <PanelsTopLeft size={16} />
              </button>
            </div>
          }
          cls="ws-builder-live"
          desc={project}
          title="Preview"
        >
          <div className={'ws-mock-browser ' + viewport}>
            <div className="ws-window-bar">
              <i />
              <i />
              <i />
              <span>CentralDark · {project}</span>
            </div>
            <div className="ws-page-preview">
              <span className="eyebrow">CENTRALDARK OS</span>
              <Frame name={current?.icon || 'dashboard'} size="large" />
              <h2>{value.title}</h2>
              <p>{value.description}</p>
              <Button
                onClick={() =>
                  current?.target ? onTarget(current.target) : setToast?.('Configuração da ação selecionada')
                }
              >
                {value.button}
                <ArrowRight size={16} />
              </Button>
              <div className="ws-preview-tiles">
                {['Recursos', 'Integrações', 'Atividade'].map((v, i) => (
                  <div key={v}>
                    <Icon name={['layers', 'network', 'activity'][i]} />
                    <strong>{v}</strong>
                    <span>CentralDark</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </Section>
      </div>
    </>
  )
}
function Docs({ profile, items, onOpen, onTarget, route, record, setToast }) {
  const [selected, setSelected] = useState(items[0]?.title || '')
  const x = items.find(y => y.title === selected) || items[0]
  const [notes, setNotes] = useLocal('docs-' + route, {})
  return (
    <div className="ws-docs">
      <Section desc={items.length + ' referências'} title="Biblioteca">
        <div className="ws-file-tree">
          {items.map(it => (
            <button
              className={it.title === x?.title ? 'selected' : ''}
              key={it.title}
              onClick={() => setSelected(it.title)}
            >
              <Icon name={it.icon} />
              <span>{it.title}</span>
              <ChevronRight size={14} />
            </button>
          ))}
        </div>
      </Section>
      <Section
        action={<External url={x?.url}>Fonte canônica</External>}
        desc={x?.tag || 'Referência'}
        title={x?.title || profile.heading}
      >
        <article className="ws-reader">
          <div className="ws-stage-art">
            <Frame name={x?.icon || 'book'} size="large" />
            <div>
              <span className="eyebrow">BIBLIOTECA CENTRALDARK</span>
              <h2>{x?.title}</h2>
              <p>{x?.desc}</p>
            </div>
          </div>
          <div className="ws-reader-meta">
            <div>
              <span>Área</span>
              <strong>{profile.heading}</strong>
            </div>
            <div>
              <span>Origem</span>
              <strong>{x?.url ? 'Repositório canônico' : 'Inventário de referências'}</strong>
            </div>
            <div>
              <span>Categoria</span>
              <strong>{x?.tag || 'Documento'}</strong>
            </div>
          </div>
          <div className="ws-inline-actions">
            {x?.target && (
              <Button onClick={() => onTarget(x.target)} variant="outline">
                Abrir setor
                <ArrowRight size={15} />
              </Button>
            )}
            <Button onClick={() => onOpen(x || fallback(profile.heading))} variant="outline">
              Ver referência
            </Button>
          </div>
          <h3>Anotações</h3>
          <textarea
            className="ws-note"
            onChange={e => setNotes(v => ({ ...v, [x?.title]: e.target.value }))}
            placeholder="Registre uma observação, decisão ou referência..."
            value={notes[x?.title] || ''}
          />
          <Button
            onClick={() => {
              record?.('Salvou anotação em ' + (x?.title || profile.heading))
              setToast?.('Anotação salva')
            }}
          >
            <Check size={15} />
            Salvar anotação
          </Button>
        </article>
      </Section>
    </div>
  )
}
function Security({ profile, items, checked, onOpen, onReview, onTarget, active }) {
  const vault = active === 'Cofre / Credenciais'
  return (
    <>
      <div className="ws-role-grid">
        {(vault
          ? [
              ['Identidade', 'key', 'Referências de acesso'],
              ['Cofre', 'lock', 'Gestão de credenciais'],
              ['Auditoria', 'shield', 'Rastreabilidade']
            ]
          : [
              ['Administrador', 'shield', 'Gestão e governança'],
              ['Moderador', 'users', 'Operação supervisionada'],
              ['Usuário', 'key', 'Recursos vinculados']
            ]
        ).map(([name, icon, desc]) => (
          <Card className="ws-role" key={name}>
            <CardContent>
              <Frame name={icon} size="large" />
              <div>
                <h3>{name}</h3>
                <p>{desc}</p>
              </div>
              <span className="ws-tag">{vault ? 'Camada' : 'Perfil'}</span>
            </CardContent>
          </Card>
        ))}
      </div>
      <Section
        action={
          <Button onClick={() => onTarget('admin/contas')} size="sm" variant="outline">
            <KeyRound size={15} />
            Contas / Conexões
          </Button>
        }
        desc={
          vault
            ? 'Organização por provedor e mecanismo de autenticação.'
            : 'Recursos vinculados aos mecanismos de identidade e autorização.'
        }
        title={vault ? 'Referências de credenciais' : 'Matriz de recursos e acesso'}
      >
        <ResourceTable checked={checked} onOpen={onOpen} onReview={onReview} onTarget={onTarget} rows={items} />
      </Section>
      <Section title="Camadas de proteção">
        <Topology items={items} nodes={['Conta', 'Sessão', 'Dispositivo', 'Escopo', 'Auditoria']} onOpen={onOpen} />
      </Section>
    </>
  )
}
function Alerts({ items, record }) {
  const [prefs, setPrefs] = useLocal('notification-prefs', {})
  return (
    <Section desc="Organize as preferências por origem." title="Canais de notificação">
      <div className="ws-alert-list">
        {items.map(x => (
          <div key={x.title}>
            <Frame name={x.icon} size="large" />
            <div>
              <strong>{x.title}</strong>
              <p>{x.desc}</p>
            </div>
            <button
              aria-checked={!!prefs[x.title]}
              aria-label={'Preferência ' + x.title}
              className={'ws-switch ' + (prefs[x.title] ? 'on' : '')}
              onClick={() => {
                setPrefs(p => ({ ...p, [x.title]: !p[x.title] }))
                record?.('Alterou preferência ' + x.title)
              }}
              role="switch"
            >
              <span />
            </button>
          </div>
        ))}
      </div>
    </Section>
  )
}
function Style({ items, skin, setSkin, record, onOpen, setToast }) {
  const [checked, setChecked] = useState(false)
  const [range, setRange] = useState(65)
  return (
    <>
      <Section desc="A identidade visual compartilhada em todas as superfícies." title="Peles oficiais">
        <div className="ws-skins">
          {[
            ['default', 'Cockpit original'],
            ['ouro', 'Breu & Ouro'],
            ['ops', 'Ops · Ciano'],
            ['esmeralda', 'Esmeralda']
          ].map(([v, n]) => (
            <button
              className={'ws-skin cockpit-pele ' + (skin === v ? 'selected' : '')}
              data-pele-cockpit={v}
              key={v}
              onClick={() => {
                setSkin(v)
                record?.('Alterou pele para ' + n)
              }}
            >
              <div className="ws-skin-preview">
                <span />
                <div>
                  <i />
                  <i />
                  <i />
                </div>
                <b />
              </div>
              <strong>{n}</strong>
              {skin === v ? <Check size={16} /> : <Palette size={16} />}
            </button>
          ))}
        </div>
      </Section>
      <div className="ws-two">
        <Section desc="Cores e superfícies da pele selecionada." title="Tokens ativos">
          <div className="ws-token-grid">
            {[
              'background',
              'surface',
              'surface-2',
              'card',
              'primary',
              'gold',
              'neon-green',
              'neon-blue',
              'border',
              'foreground'
            ].map(v => (
              <div key={v}>
                <span style={{ background: 'var(--' + v + ')' }} />
                <small>--{v}</small>
              </div>
            ))}
          </div>
        </Section>
        <Section desc="Botões, entrada, seleção e estado." title="Componentes interativos">
          <div className="ws-components">
            <div className="ws-inline-actions">
              <Button onClick={() => setToast?.('Ação selecionada')}>Primário</Button>
              <Button onClick={() => setToast?.('Ação secundária')} variant="outline">
                Secundário
              </Button>
              <Button onClick={() => setToast?.('Ação discreta')} variant="ghost">
                Discreto
              </Button>
            </div>
            <div className="ws-search">
              <Search size={16} />
              <input aria-label="Campo de pesquisa" placeholder="Campo de pesquisa" />
            </div>
            <div className="ws-inline">
              <Status label="Aguardando" />
              <Status done label="Revisado" />
              <span className="ws-tag">Componente</span>
            </div>
            <label className="ws-inline">
              <input checked={checked} onChange={e => setChecked(e.target.checked)} type="checkbox" /> Seleção ativa
            </label>
            <input
              aria-label="Intensidade visual"
              max="100"
              min="0"
              onChange={e => setRange(+e.target.value)}
              type="range"
              value={range}
            />
            <Progress value={range} />
          </div>
        </Section>
      </div>
      <Section title="Catálogo de componentes">
        <div className="ws-grid">
          {items.map(x => (
            <button className="ws-compact-resource" key={x.title} onClick={() => onOpen(x)}>
              <Frame name={x.icon} />
              <span>
                <strong>{x.title}</strong>
                <small>{x.desc}</small>
              </span>
              <ChevronRight size={16} />
            </button>
          ))}
        </div>
      </Section>
    </>
  )
}
function Halo({ items, ROV, haloOn, setHaloOn, haloMode, setHaloMode, haloMotion, setHaloMotion, onOpen }) {
  const [monitor, setMonitor] = useLocal('halo-target', 1)
  return (
    <>
      <div className="ws-two">
        <Section desc="Controles da presença visual." title="Overlay ROV">
          <div className={'halo-screen ' + (haloOn ? 'on' : 'off') + (haloMotion ? ' moving' : '')}>
            <div className="halo-orbit" />
            <ROV large />
            <span>{haloOn ? haloMode : 'Oculto'}</span>
          </div>
          <div className="ws-inline-actions">
            <Button onClick={() => setHaloOn(v => !v)}>{haloOn ? 'Ocultar' : 'Mostrar'} olho</Button>
            <Button onClick={() => setHaloMotion(v => !v)} variant="outline">
              {haloMotion ? 'Pausar' : 'Animar'}
            </Button>
          </div>
          <div className="ws-inline-actions">
            {['Atenção', 'Trabalhando', 'Concluído'].map(v => (
              <Button key={v} onClick={() => setHaloMode(v)} variant={haloMode === v ? 'default' : 'outline'}>
                {v}
              </Button>
            ))}
          </div>
        </Section>
        <Section desc="Selecione o destino visual da configuração." title="Monitores">
          <div className="ws-monitors">
            {[1, 2, 3, 4].map(n => (
              <button className={monitor === n ? 'selected' : ''} key={n} onClick={() => setMonitor(n)}>
                <Monitor size={47} />
                <strong>Monitor {n}</strong>
                <span>{monitor === n ? 'Selecionado' : 'Selecionar'}</span>
              </button>
            ))}
          </div>
          <div className="ws-inline">
            <Frame name="mouse" />
            <div>
              <strong>Cursor virtual</strong>
              <p className="ws-muted">Destino configurado: Monitor {monitor}</p>
            </div>
          </div>
        </Section>
      </div>
      <Section title="Controles e superfícies">
        <div className="ws-grid">
          {items.map(x => (
            <button className="ws-compact-resource" key={x.title} onClick={() => onOpen(x)}>
              <Frame name={x.icon} />
              <span>
                <strong>{x.title}</strong>
                <small>{x.desc}</small>
              </span>
              <ChevronRight size={16} />
            </button>
          ))}
        </div>
      </Section>
    </>
  )
}
function Finance({ record }) {
  const [entries, setEntries] = useLocal('finance-entries', [])
  const [name, setName] = useState('')
  const [amount, setAmount] = useState('')
  const [kind, setKind] = useState('Receita')
  const inValue = entries.filter(x => x.kind === 'Receita').reduce((n, x) => n + x.amount, 0),
    out = entries.filter(x => x.kind === 'Despesa').reduce((n, x) => n + x.amount, 0)
  const br = n => n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
  function add(e) {
    e.preventDefault()
    const a = Number(amount.replace(',', '.'))
    if (!name.trim() || !Number.isFinite(a) || a <= 0) {
      return
    }
    setEntries(v => [...v, { id: Date.now(), name: name.trim(), amount: a, kind }])
    setName('')
    setAmount('')
    record?.('Registrou lançamento financeiro local')
  }
  return (
    <>
      <div className="ws-stats">
        <Stat foot="Lançamentos registrados" icon="wallet" label="Receitas" value={br(inValue)} />
        <Stat foot="Lançamentos registrados" icon="file" label="Despesas" value={br(out)} />
        <Stat foot="Receitas menos despesas" icon="activity" label="Saldo" value={br(inValue - out)} />
      </div>
      <div className="ws-two">
        <Section desc="Distribuição dos valores registrados." title="Movimentação">
          <div className="ws-fin-bars">
            <div>
              <span>Receitas</span>
              <strong>{br(inValue)}</strong>
              <Progress value={(inValue / Math.max(1, inValue + out)) * 100} />
            </div>
            <div>
              <span>Despesas</span>
              <strong>{br(out)}</strong>
              <Progress value={(out / Math.max(1, inValue + out)) * 100} />
            </div>
          </div>
        </Section>
        <Section title="Novo lançamento">
          <form className="ws-fin-form" onSubmit={add}>
            <label>
              Descrição
              <input onChange={e => setName(e.target.value)} placeholder="Serviço ou despesa" required value={name} />
            </label>
            <label>
              Valor (R$)
              <input
                inputMode="decimal"
                onChange={e => setAmount(e.target.value)}
                placeholder="0,00"
                required
                value={amount}
              />
            </label>
            <label>
              Tipo
              <select onChange={e => setKind(e.target.value)} value={kind}>
                <option>Receita</option>
                <option>Despesa</option>
              </select>
            </label>
            <Button type="submit">
              <Plus size={16} />
              Adicionar
            </Button>
          </form>
        </Section>
      </div>
      <Section title="Lançamentos">
        <div className="ws-table-wrap">
          <table className="ws-table">
            <thead>
              <tr>
                <th>Descrição</th>
                <th>Tipo</th>
                <th>Valor</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {entries.map(x => (
                <tr key={x.id}>
                  <td>{x.name}</td>
                  <td>{x.kind}</td>
                  <td>{br(x.amount)}</td>
                  <td>
                    <Button
                      aria-label="Remover lançamento"
                      onClick={() => setEntries(v => v.filter(y => y.id !== x.id))}
                      size="sm"
                      variant="ghost"
                    >
                      <X size={15} />
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!entries.length && (
            <div className="ws-empty">
              <Wallet size={24} />
              Nenhum lançamento registrado.
            </div>
          )}
        </div>
      </Section>
    </>
  )
}
export default function Workspaces({
  route,
  active,
  inventory,
  checks = {},
  logs = [] as { action: string; time: string }[],
  stars = [] as string[],
  goTarget,
  toggleCheck,
  record,
  setToast,
  taskBoard,
  notesEditor,
  skin,
  setSkin,
  ROV,
  haloOn,
  setHaloOn,
  haloMode,
  setHaloMode,
  haloMotion,
  setHaloMotion
}) {
  const profile = TAB_PROFILES[route + '|' + active] || PROFILES[route] || PROFILES.geral
  // No live telemetry in a visual preview.
  const infrastructure = {
    current: 0,
    signals: [
      ['CPU', 'cpu'],
      ['Memória', 'memory'],
      ['Latência', 'activity'],
      ['Disponibilidade', 'network']
    ].map(([title, icon]) => ({
      title,
      icon,
      value: '—',
      foot: 'Casa · Forja · Contabo',
      detail: 'Sem medição nesta prévia visual'
    }))
  }
  const items = useMemo(() => profile.items || [], [profile.items])
  const [query, setQuery] = useState(''),
    [category, setCategory] = useState(''),
    [ordered, setOrdered] = useState(false),
    [view, setView] = useState('cards'),
    [selected, setSelected] = useState(null)
  const checked = x => !!checks[route + ':' + x.title]
  const review = x => {
    toggleCheck(route + ':' + x.title)
    record?.((checked(x) ? 'Desmarcou revisão: ' : 'Revisou recurso: ') + x.title)
  }
  const onOpen = x => {
    setSelected(x)
    record?.('Consultou ' + x.title)
  }
  const onTarget = t => {
    if (t) {
      setSelected(null)
      goTarget(t)
    }
  }
  const categories = Array.from(new Set(items.map(x => x.tag).filter(Boolean)))
  const visible = useMemo(() => {
    let a = items.filter(
      x => (!category || category === x.tag) && norm(x.title + ' ' + x.desc + ' ' + x.tag).includes(norm(query))
    )
    if (ordered) {
      a = [...a].sort((a, b) => a.title.localeCompare(b.title, 'pt-BR'))
    }
    return a
  }, [items, category, query, ordered])
  const reviewed = items.filter(checked).length,
    pct = Math.round((reviewed / Math.max(1, items.length)) * 100)
  useEffect(() => {
    if (!selected) {
      return
    }
    const h = e => {
      if (e.key === 'Escape') {
        setSelected(null)
      }
    }
    window.addEventListener('keydown', h)
    const i = requestAnimationFrame(() => document.getElementById('ws-detail-close')?.focus())
    return () => {
      window.removeEventListener('keydown', h)
      cancelAnimationFrame(i)
    }
  }, [selected])
  const grid = (rows = visible) => (
    <div className="ws-grid">
      {rows.map(x => (
        <ResourceCard done={checked(x)} item={x} key={x.title} onOpen={onOpen} onReview={review} onTarget={onTarget} />
      ))}
    </div>
  )
  const table = (rows = visible) => (
    <ResourceTable checked={checked} onOpen={onOpen} onReview={review} onTarget={onTarget} rows={rows} />
  )
  const searchbar = (toggle = true) => (
    <SearchBar
      categories={categories}
      category={category}
      count={visible.length}
      mode={view}
      ordered={ordered}
      query={query}
      setCategory={setCategory}
      setMode={toggle ? setView : null}
      setOrdered={setOrdered}
      setQuery={setQuery}
    />
  )
  const stats = (
    <div className="ws-stats">
      <Stat foot="Inventário do setor" icon="layers" label="Recursos mapeados" value={items.length} />
      <Stat foot="Organização por função" icon="dashboard" label="Categorias" value={categories.length} />
      <Stat foot="Revisão do setor" icon="check" label="Revisados" value={reviewed + ' / ' + items.length} />
      <Stat foot="Revisão do inventário" icon="activity" label="Cobertura" value={pct + '%'} />
    </div>
  )
  const catalog = (
    <Section desc={profile.subtitle} title={profile.heading}>
      {searchbar()}
      {visible.length ? (
        view === 'cards' ? (
          grid()
        ) : (
          table()
        )
      ) : (
        <div className="ws-empty">
          <Search size={24} />
          Nenhum item encontrado.
          <Button
            onClick={() => {
              setQuery('')
              setCategory('')
            }}
            size="sm"
            variant="outline"
          >
            Limpar filtros
          </Button>
        </div>
      )}
    </Section>
  )
  let body
  switch (profile.mode) {
    case 'dashboard':
      if (route === 'geral') {
        body = (
          <Section desc="Acesso direto às missões e superfícies do organismo." title="Áreas prioritárias">
            {grid(items)}
          </Section>
        )
        break
      }
      body = (
        <>
          <div className="ws-stats">
            <Stat
              foot="Superfícies catalogadas"
              icon="dashboard"
              label="Destinos do Cockpit"
              value={inventory.items.length}
            />
            <Stat foot="Organização do menu" icon="layers" label="Grupos" value={inventory.groups.length} />
            <Stat foot="Áreas favoritas" icon="favorite" label="Acessos fixados" value={stars.length} />
            <Stat foot="Atividade neste painel" icon="activity" label="Interações" value={logs.length} />
          </div>
          <div className="ws-two">
            <Section title="Distribuição de setores">
              <GroupChart groups={inventory.groups} onTarget={onTarget} />
            </Section>
            <Section title="Atividade recente">
              <Timeline logs={logs} />
            </Section>
          </div>
          <Section desc="Acesso às missões e superfícies do organismo." title="Áreas prioritárias">
            {grid(items)}
          </Section>
        </>
      )
      break
    case 'ops':
      body = (
        <>
          <div className="ws-stats">
            <Stat foot="Serviços catalogados" icon="server" label="Recursos" value={items.length} />
            <Stat foot="Camadas operacionais" icon="network" label="Categorias" value={categories.length} />
            <Stat
              foot="Hosts com leitura atual"
              icon="activity"
              label="Medições"
              value={infrastructure.current + '/3'}
            />
            <Stat foot="Inventário conferido" icon="check" label="Revisões" value={reviewed} />
          </div>
          <Section desc="Selecione uma camada para inspecionar o recurso." title="Cadeia operacional">
            <Topology items={items} nodes={profile.nodes || items.slice(0, 5).map(x => x.title)} onOpen={onOpen} />
          </Section>
          <div className="ws-two">
            <Section action={<strong className="ws-percent">{pct}%</strong>} title="Cobertura do inventário">
              <div className="ws-gauge">
                <svg aria-label={pct + ' por cento revisado'} role="img" viewBox="0 0 100 100">
                  <circle className="ws-gauge-track" cx="50" cy="50" r="40" />
                  <circle
                    className="ws-gauge-value"
                    cx="50"
                    cy="50"
                    r="40"
                    strokeDasharray={pct * 2.513 + ' 251.3'}
                    transform="rotate(-90 50 50)"
                  />
                </svg>
                <strong>
                  {reviewed}/{items.length}
                </strong>
              </div>
              <Progress value={pct} />
              <p className="ws-muted">Revisão dos recursos catalogados.</p>
            </Section>
            <Section desc="Indicadores vinculados à origem de cada ambiente." title="Sinais de infraestrutura">
              <div className="ws-signal-grid">
                {infrastructure.signals.map(s => (
                  <button
                    aria-label={s.title + ': ' + s.detail}
                    key={s.title}
                    onClick={() =>
                      onOpen({
                        title: s.title,
                        desc: s.detail,
                        icon: s.icon,
                        tag: 'Métrica',
                        target: 'sistema:Runtime / Capabilities',
                        url: ''
                      })
                    }
                  >
                    <Frame name={s.icon} />
                    <span>{s.title}</span>
                    <strong
                      style={{
                        fontSize: s.title === 'Disponibilidade' ? 22 : 'clamp(12px, 1.1vw, 17px)',
                        overflowWrap: 'anywhere'
                      }}
                    >
                      {s.value}
                    </strong>
                    <small>{s.foot}</small>
                  </button>
                ))}
              </div>
            </Section>
          </div>
          {catalog}
        </>
      )
      break
    case 'admin':
      body = (
        <>
          {stats}
          <Section title="Mapa de administração">
            <Topology
              items={items}
              nodes={['Conta CentralDark', 'HUB', 'Conexões', 'Recursos', 'Auditoria']}
              onOpen={onOpen}
            />
          </Section>
          {catalog}
        </>
      )
      break
    case 'catalog':
      body = (
        <>
          {stats}
          {catalog}
        </>
      )
      break
    case 'records':
      body = (
        <>
          {stats}
          <Section desc="Evidências, fontes e recursos por categoria." title={profile.heading}>
            {searchbar(false)}
            {table()}
          </Section>
          <Section title="Atividade e consultas">
            <Timeline logs={logs} />
          </Section>
        </>
      )
      break
    case 'board':
      body = (
        <>
          {stats}
          <Board
            checked={checked}
            items={items}
            onOpen={onOpen}
            onReview={review}
            profile={profile}
            taskBoard={taskBoard}
          />
        </>
      )
      break
    case 'flow':
      body = <Flow checked={checked} items={items} onOpen={onOpen} onReview={review} profile={profile} />
      break
    case 'conversation':
      body = (
        <Conversation
          items={items}
          onOpen={onOpen}
          onTarget={onTarget}
          profile={profile}
          record={record}
          route={route}
          setToast={setToast}
        />
      )
      break
    case 'builder':
      body = (
        <Builder
          active={active}
          items={items}
          onTarget={onTarget}
          profile={profile}
          record={record}
          setToast={setToast}
        />
      )
      break
    case 'docs':
      body = (
        <Docs
          items={items}
          onOpen={onOpen}
          onTarget={onTarget}
          profile={profile}
          record={record}
          route={route}
          setToast={setToast}
        />
      )
      break
    case 'security':
      body = (
        <Security
          active={active}
          checked={checked}
          items={items}
          onOpen={onOpen}
          onReview={review}
          onTarget={onTarget}
          profile={profile}
        />
      )
      break
    case 'alerts':
      body = <Alerts items={items} record={record} />
      break
    case 'topology':
      body = (
        <>
          {stats}
          <Section desc="Conexões entre as camadas do organismo." title={profile.heading}>
            <Topology items={items} nodes={profile.nodes || items.map(x => x.title)} onOpen={onOpen} />
          </Section>
          {catalog}
        </>
      )
      break
    case 'style':
      body = <Style items={items} onOpen={onOpen} record={record} setSkin={setSkin} setToast={setToast} skin={skin} />
      break
    case 'halo':
      body = (
        <Halo
          haloMode={haloMode}
          haloMotion={haloMotion}
          haloOn={haloOn}
          items={items}
          onOpen={onOpen}
          ROV={ROV}
          setHaloMode={setHaloMode}
          setHaloMotion={setHaloMotion}
          setHaloOn={setHaloOn}
        />
      )
      break
    case 'finance':
      body = <Finance record={record} />
      break
    case 'packages':
      body = (
        <>
          {stats}
          <Section desc="Distribuição das aplicações e dos componentes." title={profile.heading}>
            {searchbar(false)}
            <div className="ws-grid">
              {visible.map(x => (
                <Card className="ws-package" key={x.title}>
                  <CardContent>
                    <Frame name={x.icon} size="large" />
                    <span className="ws-tag">{x.tag}</span>
                    <h3>{x.title}</h3>
                    <p>{x.desc}</p>
                    <div className="ws-inline">
                      <span className="ws-muted">Canal de distribuição</span>
                      <strong>Releases</strong>
                    </div>
                    <div className="ws-inline-actions">
                      {x.url ? (
                        <External url={x.url}>Ver versões</External>
                      ) : (
                        <Button onClick={() => onOpen(x)} size="sm" variant="outline">
                          Detalhes
                        </Button>
                      )}
                      {x.target && (
                        <Button onClick={() => onTarget(x.target)} size="sm" variant="ghost">
                          Abrir
                          <ArrowRight size={14} />
                        </Button>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </Section>
        </>
      )
      break
    default:
      body = catalog
  }
  return (
    <section className="ws-root" data-mode={profile.mode} data-workspace={route}>
      {route !== 'geral' && (
        <div className="ws-context">
          <div>
            <span className="eyebrow">CENTRALDARK · {profile.heading.toUpperCase()}</span>
            <h2>{profile.heading}</h2>
            <p>{profile.subtitle}</p>
          </div>
          <div className="ws-context-end">
            <span className="ws-tag">
              <Icon name="layers" size={13} />
              {items.length} recursos
            </span>
            <span className="ws-tag">
              <Icon name="check" size={13} />
              {reviewed} revisados
            </span>
          </div>
        </div>
      )}
      {body}
      {selected && (
        <div className="overlay drawer-overlay" onClick={() => setSelected(null)}>
          <Card
            aria-label={'Detalhes de ' + selected.title}
            aria-modal="true"
            className="detail-drawer ws-detail"
            onClick={e => e.stopPropagation()}
            role="dialog"
          >
            <CardHeader>
              <div className="drawer-top">
                <Frame name={selected.icon} size="large" />
                <Button
                  aria-label="Fechar detalhes"
                  id="ws-detail-close"
                  onClick={() => setSelected(null)}
                  size="icon"
                  variant="ghost"
                >
                  <X />
                </Button>
              </div>
              <CardTitle>{selected.title}</CardTitle>
              <CardDescription>{selected.desc}</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="ws-detail-meta">
                <div>
                  <span>Categoria</span>
                  <strong>{selected.tag || 'Recurso'}</strong>
                </div>
                <div>
                  <span>Setor</span>
                  <strong>{profile.heading}</strong>
                </div>
                <div>
                  <span>Revisão</span>
                  <Status done={checked(selected)} />
                </div>
                <div>
                  <span>Origem</span>
                  <strong>{selected.url ? 'Fonte externa' : 'Inventário CentralDark'}</strong>
                </div>
              </div>
              <div className="ws-detail-actions">
                <Button onClick={() => review(selected)}>
                  <Check size={16} />
                  {checked(selected) ? 'Desmarcar revisão' : 'Marcar revisado'}
                </Button>
                {selected.target && (
                  <Button onClick={() => onTarget(selected.target)} variant="outline">
                    Abrir setor
                    <ArrowRight size={16} />
                  </Button>
                )}
                {selected.url && <External url={selected.url}>Consultar origem</External>}
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </section>
  )
}
