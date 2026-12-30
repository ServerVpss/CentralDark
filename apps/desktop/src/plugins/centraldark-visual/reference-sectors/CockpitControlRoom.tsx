// @ts-nocheck
import './cockpit-control-room.css'

import { openOrganogramDraft, useHermesOrganogram, useNativeVisualRest } from '@hermes/plugin-sdk'
import {
  Activity,
  ArrowRight,
  ArrowUpRight,
  Bell,
  Bot,
  Check,
  ChevronRight,
  Clock,
  Cloud,
  Code,
  Cpu,
  Database,
  FileText,
  GitBranch,
  Hammer,
  KeyRound,
  Layers,
  LayoutDashboard,
  Link2,
  Lock,
  MemoryStick,
  Monitor,
  Network,
  Pause,
  Play,
  Plus,
  Search,
  Server,
  ShieldCheck,
  Sparkles,
  Target,
  Terminal,
  Users,
  Wallet,
  X
} from 'lucide-react'
import React, { useEffect, useState } from 'react'

import { Button } from './button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './card'
import { HarnessFlowEditor } from './flow/CanvasDoHarness'
import { NativeOrganogramFlow } from './flow/NativeOrganogramFlow'
import { readWorkspaceFlowDraft, writeWorkspaceFlowDraft } from './flow/workspace-flow-draft'

// Isolated visual scenario; never written to the operational ledger or sent to a service.
const AGENTS = [
  {
    name: 'SOL',
    abbr: 'SO',
    role: 'Coordenação',
    team: 'Núcleo',
    model: 'Raciocínio',
    status: 'Coordenando',
    load: 72,
    task: 'Operação Ômega',
    icon: Sparkles
  },
  {
    name: 'Hermes',
    abbr: 'HE',
    role: 'Executor principal',
    team: 'Execução',
    model: 'Executor',
    status: 'Executando',
    load: 84,
    task: 'Integração MCP / Casa',
    icon: Bot
  },
  {
    name: 'Codex',
    abbr: 'CX',
    role: 'Engenharia',
    team: 'Construção',
    model: 'Código',
    status: 'Construindo',
    load: 65,
    task: 'Build e testes do módulo',
    icon: Code
  },
  {
    name: 'Dot',
    abbr: 'DO',
    role: 'Orquestrador',
    team: 'Continuidade',
    model: 'Orquestração',
    status: 'Monitorando',
    load: 38,
    task: 'COSTURA e contraprova',
    icon: Clock
  },
  {
    name: 'Forja',
    abbr: 'FO',
    role: 'Compilação',
    team: 'Construção',
    model: 'Ferramentas',
    status: 'Disponível',
    load: 18,
    task: 'Artefatos de engenharia',
    icon: Hammer
  },
  {
    name: 'Revisor',
    abbr: 'RV',
    role: 'Qualidade',
    team: 'Contraprova',
    model: 'Revisão',
    status: 'Revisando',
    load: 52,
    task: 'Testes de regressão',
    icon: ShieldCheck
  }
]
const SERVICES = [
  {
    name: 'Gateway Hermes',
    host: 'Contabo',
    kind: 'Gateway',
    cpu: 32,
    ram: 1.8,
    lat: 42,
    state: 'Operacional',
    icon: Bot,
    target: 'hermes'
  },
  {
    name: 'MCP CentralDark',
    host: 'Contabo',
    kind: 'Protocolo',
    cpu: 21,
    ram: 0.9,
    lat: 28,
    state: 'Operacional',
    icon: Network,
    target: 'admin:Catálogo MCP'
  },
  {
    name: 'Agente Remoto',
    host: 'Casa · SEGREDO',
    kind: 'Dispositivo',
    cpu: 14,
    ram: 0.4,
    lat: 37,
    state: 'Operacional',
    icon: Monitor,
    target: 'centraldark-halo'
  },
  {
    name: 'Forja openKylin',
    host: 'Casa · WSL',
    kind: 'Build',
    cpu: 48,
    ram: 3.2,
    lat: 12,
    state: 'Em atividade',
    icon: Terminal,
    target: 'forja'
  },
  {
    name: 'Supabase',
    host: 'São Paulo',
    kind: 'Banco',
    cpu: 19,
    ram: 0.6,
    lat: 54,
    state: 'Operacional',
    icon: Database,
    target: 'admin/contas'
  },
  {
    name: 'Cloudflare',
    host: 'Edge',
    kind: 'Rede',
    cpu: 9,
    ram: 0.2,
    lat: 18,
    state: 'Operacional',
    icon: Cloud,
    target: 'admin/contas'
  },
  {
    name: 'COSTURA',
    host: 'GitHub Actions',
    kind: 'Workflow',
    cpu: 27,
    ram: 0.8,
    lat: 86,
    state: 'Em revisão',
    icon: GitBranch,
    target: 'sync'
  },
  {
    name: 'Cockpit Web',
    host: 'Contabo',
    kind: 'Interface',
    cpu: 11,
    ram: 0.3,
    lat: 34,
    state: 'Operacional',
    icon: LayoutDashboard,
    target: 'admin'
  }
]
const TASKS = [
  {
    id: 'CD-041',
    title: 'Integrar motor ao dispositivo pareado',
    agent: 'Hermes',
    state: 'Executando',
    prio: 'Alta',
    progress: 72
  },
  {
    id: 'CD-042',
    title: 'Conferir build e dependências',
    agent: 'Codex',
    state: 'Executando',
    prio: 'Alta',
    progress: 86
  },
  { id: 'CD-043', title: 'Reconciliar fila COSTURA', agent: 'Dot', state: 'Revisão', prio: 'Normal', progress: 64 },
  {
    id: 'CD-044',
    title: 'Validar interface e navegação',
    agent: 'Revisor',
    state: 'Revisão',
    prio: 'Normal',
    progress: 92
  },
  { id: 'CD-045', title: 'Consolidar recibos da missão', agent: 'SOL', state: 'Fila', prio: 'Normal', progress: 25 },
  {
    id: 'CD-040',
    title: 'Organizar catálogo de conexões',
    agent: 'Forja',
    state: 'Concluído',
    prio: 'Normal',
    progress: 100
  }
]
const EVENTS = [
  ['Hermes', 'tool.call', 'Leitura de inventário do dispositivo', 'OK', 42],
  ['Codex', 'build.check', 'Compilação do módulo de integração', 'OK', 128],
  ['Dot', 'workflow.scan', 'Inspeção da fila COSTURA', 'OK', 86],
  ['MCP', 'device.heartbeat', 'Heartbeat do SEGREDO', 'OK', 31],
  ['Forja', 'test.run', 'Validação do artefato local', 'OK', 94],
  ['SOL', 'task.assign', 'Delegação por escopo', 'OK', 18],
  ['Gateway', 'transport.retry', 'Reconexão do transporte', 'Atenção', 142],
  ['Supabase', 'session.validate', 'Sessão e vínculo verificados', 'OK', 54],
  ['Cloudflare', 'route.check', 'Consulta de rota HTTPS', 'OK', 26],
  ['Revisor', 'receipt.verify', 'Conferência do resultado', 'OK', 73]
]
const BASE = [22, 36, 31, 44, 38, 55, 49, 63, 54, 74, 65, 80, 69, 85, 79, 94, 81, 89, 76, 93, 85, 100, 88, 96]
const money = n => Number(n).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
const number = n => Number(n).toLocaleString('pt-BR')
const stamp = n => new Date(n).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit', second: '2-digit' })
const labelDate = n => new Date(n).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })
const mapIcon = {}
function Box({ title, desc, action, children, cls = '' }) {
  return (
    <Card className={'cr-panel ' + cls}>
      <CardHeader className="cr-head">
        <div>
          <CardTitle>{title}</CardTitle>
          {desc && <CardDescription>{desc}</CardDescription>}
        </div>
        {action}
      </CardHeader>
      <CardContent className="cr-body">{children}</CardContent>
    </Card>
  )
}
function Ico({ C = Layers, large = false }) {
  return (
    <span className={'cr-icon ' + (large ? 'lg' : '')}>
      <C size={large ? 24 : 18} strokeWidth={1.75} />
    </span>
  )
}
function State({ label, kind }) {
  const k =
    kind ||
    (/Concluído|Operacional|OK|Disponível/.test(label)
      ? 'good'
      : /Atenção|Revisão|Fila|revisão/.test(label)
        ? 'warn'
        : 'run')
  return (
    <span className={'cr-state ' + k}>
      <i />
      {label}
    </span>
  )
}
function Bar({ value }) {
  return (
    <span className="cr-progress">
      <i style={{ width: Math.min(100, Math.max(0, value)) + '%' }} />
    </span>
  )
}
function Range({ value, onChange, options = ['24h', '7d', '30d'] }) {
  return (
    <div className="cr-segment">
      {options.map(x => (
        <button aria-pressed={value === x} key={x} onClick={() => onChange(x)}>
          {x}
        </button>
      ))}
    </div>
  )
}
function Spark({ values = BASE, tone = 'gold', height = 44 }) {
  let min = Math.min(...values) * 0.85,
    max = Math.max(...values) * 1.1,
    points = values.map((v, i) => [
      (i * 120) / Math.max(1, values.length - 1),
      height - 3 - ((v - min) / Math.max(1, max - min)) * (height - 7)
    ])
  return (
    <svg aria-hidden="true" className={'cr-spark ' + tone} preserveAspectRatio="none" viewBox={'0 0 120 ' + height}>
      <path
        d={'M0 ' + height + ' L' + points.map(p => p.join(' ')).join(' L') + ' L120 ' + height + 'Z'}
        fill="currentColor"
        opacity=".09"
      />
      <polyline
        fill="none"
        points={points.map(p => p.join(',')).join(' ')}
        stroke="currentColor"
        strokeLinejoin="round"
        strokeWidth="1.6"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  )
}
function Metric({ label, value, foot, delta, C = Activity, values = BASE, tone = 'gold', onClick }) {
  return (
    <Card className="cr-metric">
      <CardContent>
        <div className="cr-metric-label">
          <span>{label}</span>
          <Ico C={C} />
        </div>
        <strong>{value}</strong>
        <div className="cr-metric-bottom">
          <span>
            {delta && <b className="cr-change">{delta}</b>}
            <small>{foot}</small>
          </span>
          {values.length > 0 && <Spark tone={tone} values={values} />}
        </div>
        {onClick && (
          <button className="cr-metric-link" onClick={onClick}>
            Abrir <ArrowRight size={13} />
          </button>
        )}
      </CardContent>
    </Card>
  )
}
function Chart({ series, labels = [], format = n => number(Math.round(n)), height = 230 }) {
  const [hover, setHover] = useState(null)
  const width = 640,
    left = 55,
    right = 16,
    top = 16,
    bottom = 35
  const max = Math.max(1, ...series.flatMap(s => s.values)) * 1.12
  const len = series[0]?.values.length || 1
  const x = i => left + (i * (width - left - right)) / Math.max(1, len - 1),
    y = v => height - bottom - (v / max) * (height - top - bottom)
  const palette = ['var(--gold)', 'var(--neon-green, var(--primary))', 'var(--neon-blue, var(--primary))']
  const pts = s => s.values.map((v, i) => [x(i), y(v)])
  return (
    <div className="cr-chart">
      <svg
        aria-label="Gráfico de séries por período"
        onMouseLeave={() => setHover(null)}
        role="img"
        viewBox={'0 0 ' + width + ' ' + height}
      >
        {[0, 0.25, 0.5, 0.75, 1].map((q, i) => (
          <g key={i}>
            <line
              stroke="var(--border)"
              strokeDasharray="3 5"
              x1={left}
              x2={width - right}
              y1={y(max * q)}
              y2={y(max * q)}
            />
            <text textAnchor="end" x={left - 8} y={y(max * q) + 4}>
              {format(max * q)}
            </text>
          </g>
        ))}
        {series.map((s, i) => {
          let p = pts(s)
          let color = palette[i % palette.length]
          return (
            <g key={s.name}>
              <path
                d={
                  'M' +
                  p[0][0] +
                  ' ' +
                  (height - bottom) +
                  ' L' +
                  p.map(v => v.join(' ')).join(' L') +
                  ' L' +
                  p[p.length - 1][0] +
                  ' ' +
                  (height - bottom) +
                  ' Z'
                }
                fill={color}
                opacity={i === 0 ? 0.1 : 0.045}
              />
              <polyline
                fill="none"
                points={p.map(v => v.join(',')).join(' ')}
                stroke={color}
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2.1}
                vectorEffect="non-scaling-stroke"
              />
            </g>
          )
        })}
        {labels.map(
          (v, i) =>
            i % Math.max(1, Math.ceil(labels.length / 6)) === 0 && (
              <text key={i} textAnchor="middle" x={x(i)} y={height - 12}>
                {v}
              </text>
            )
        )}
        {hover !== null && (
          <g>
            <line
              stroke="var(--muted-foreground)"
              strokeDasharray="4 4"
              x1={x(hover)}
              x2={x(hover)}
              y1={top}
              y2={height - bottom}
            />
            {series.map((s, i) => (
              <circle
                cx={x(hover)}
                cy={y(s.values[hover] || 0)}
                fill={palette[i % palette.length]}
                key={s.name}
                r="4"
                stroke="var(--background)"
                strokeWidth="2"
              />
            ))}
          </g>
        )}
        {Array.from({ length: len }, (_, i) => (
          <rect
            fill="transparent"
            height={height - top - bottom}
            key={i}
            onMouseEnter={() => setHover(i)}
            width={(width - left - right) / Math.max(1, len - 1)}
            x={x(i) - (width - left - right) / Math.max(1, len - 1) / 2}
            y={top}
          />
        ))}
      </svg>
      <div className="cr-chart-legend">
        {series.map((s, i) => (
          <span key={s.name}>
            <i style={{ background: palette[i % palette.length] }} />
            {s.name}
            {hover !== null && <b>{format(s.values[hover] || 0)}</b>}
          </span>
        ))}
      </div>
    </div>
  )
}
function Donut({ segments, total, label }) {
  const sum = segments.reduce((n, s) => n + s.value, 0) || 1
  let offset = 0
  const colors = [
    'var(--gold)',
    'var(--neon-green, var(--primary))',
    'var(--neon-blue, var(--primary))',
    'var(--muted-foreground)'
  ]
  return (
    <div className="cr-donut-wrap">
      <div className="cr-donut">
        <svg aria-hidden="true" viewBox="0 0 120 120">
          <circle cx="60" cy="60" fill="none" r="47" stroke="var(--surface-2)" strokeWidth="12" />
          {segments.map((s, i) => {
            const length = (s.value / sum) * 295.31,
              off = offset
            offset += length
            return (
              <circle
                cx="60"
                cy="60"
                fill="none"
                key={s.name}
                r="47"
                stroke={colors[i % colors.length]}
                strokeDasharray={Math.max(0, length - 3) + ' ' + (295.31 - Math.max(0, length - 3))}
                strokeDashoffset={-off}
                strokeWidth="12"
                transform="rotate(-90 60 60)"
              />
            )
          })}
        </svg>
        <div>
          <strong>{total ?? number(sum)}</strong>
          <small>{label}</small>
        </div>
      </div>
      <div className="cr-donut-legend">
        {segments.map((s, i) => (
          <div key={s.name}>
            <span>
              <i style={{ background: colors[i % colors.length] }} />
              {s.name}
            </span>
            <b>{number(s.value)}</b>
          </div>
        ))}
      </div>
    </div>
  )
}
function useScenario() {
  const resting = useNativeVisualRest()
  const [run, setRun] = useState(() => !matchMedia('(prefers-reduced-motion: reduce)').matches),
    [tick, setTick] = useState(0)
  useEffect(() => {
    if (!run || resting) {
      return
    }
    const id = setInterval(() => setTick(x => x + 1), 2600)
    return () => clearInterval(id)
  }, [run, resting])
  return { run, setRun, tick }
}
function VisualBar({ run, setRun }) {
  return (
    <div className="cr-visualbar">
      <span className="cr-visual-label">
        <i /> Prévia visual
      </span>
      <span>Dados ilustrativos da referência</span>
      {setRun && (
        <Button
          aria-label={run ? 'Pausar animação da prévia' : 'Retomar animação da prévia'}
          onClick={() => setRun(!run)}
          size="sm"
          variant="ghost"
        >
          {run ? <Pause size={14} /> : <Play size={14} />} {run ? 'Pausar' : 'Retomar'}
        </Button>
      )}
    </div>
  )
}
function AgentRow({ a, onClick }) {
  return (
    <button className="cr-agent-row" onClick={onClick}>
      <Ico C={a.icon} />
      <div>
        <strong>{a.name}</strong>
        <small>
          {a.role} · {a.task}
        </small>
      </div>
      <State label={a.status} />
      <ChevronRight size={15} />
    </button>
  )
}
function EventTable({ tick = 0, limit = 10, query = '', only = '', onInspect, liveRows }) {
  let list = Array.from({ length: Math.min(limit, EVENTS.length) }, (_, i) => ({
    row: EVENTS[(i + EVENTS.length - (tick % EVENTS.length)) % EVENTS.length],
    time: stamp(Date.UTC(2026, 10, 8, 12, 0, 0) - (i + 1) * 7300)
  })).filter(x => (!only || x.row[3] === only) && x.row.join(' ').toLowerCase().includes(query.toLowerCase()))
  if (liveRows !== undefined) {
    return (
      <div className="cr-table-scroll">
        <table className="cr-table">
          <thead>
            <tr>
              <th>Hora</th>
              <th>Origem / evento</th>
              <th>Opera??o</th>
              <th>Estado</th>
              <th>Dura??o</th>
            </tr>
          </thead>
          <tbody>
            {liveRows.map(r => (
              <tr key={r.id}>
                <td className="cr-mono">{r.time ? stamp(r.time) : '?'}</td>
                <td>
                  <strong>{r.origin}</strong>
                  <small>{r.event}</small>
                </td>
                <td>{r.operation}</td>
                <td>
                  <State
                    kind={r.state === 'Conclu?do' ? 'good' : r.state === 'Executando' ? 'run' : 'warn'}
                    label={r.state}
                  />
                </td>
                <td>{r.duration === undefined ? '?' : r.duration + ' s'}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {!liveRows.length && <div className="cr-empty">Nenhum estado de delega??o comprovado.</div>}
      </div>
    )
  }
  return (
    <div className="cr-table-scroll">
      <table className="cr-table">
        <thead>
          <tr>
            <th>Hora</th>
            <th>Origem / evento</th>
            <th>Operação</th>
            <th>Estado</th>
            <th>Duração</th>
          </tr>
        </thead>
        <tbody>
          {list.map(({ row: r, time }, i) => (
            <tr
              key={i}
              onClick={() =>
                onInspect?.({
                  title: r[1],
                  desc: r[2],
                  rows: [
                    ['Origem', r[0]],
                    ['Estado', r[3]],
                    ['Duração', r[4] + ' ms'],
                    ['Horário', time]
                  ]
                })
              }
              onKeyDown={e => {
                if (e.key === 'Enter') {
                  onInspect?.({
                    title: r[1],
                    desc: r[2],
                    rows: [
                      ['Origem', r[0]],
                      ['Estado', r[3]],
                      ['Duração', r[4] + ' ms']
                    ]
                  })
                }
              }}
              tabIndex={onInspect ? 0 : undefined}
            >
              <td className="cr-mono">{time}</td>
              <td>
                <strong>{r[0]}</strong>
                <small className="cr-mono">{r[1]}</small>
              </td>
              <td>{r[2]}</td>
              <td>
                <State label={r[3]} />
              </td>
              <td className="cr-mono">{r[4]} ms</td>
            </tr>
          ))}
        </tbody>
      </table>
      {!list.length && <div className="cr-empty">Nenhum evento corresponde ao filtro.</div>}
    </div>
  )
}
function Inspect({ data, onClose }) {
  useEffect(() => {
    if (!data) {
      return
    }
    const fn = e => {
      if (e.key === 'Escape') {
        onClose()
      }
    }
    window.addEventListener('keydown', fn)
    return () => window.removeEventListener('keydown', fn)
  }, [data, onClose])
  if (!data) {
    return null
  }
  return (
    <div className="overlay drawer-overlay" onClick={onClose}>
      <Card
        aria-label={data.title}
        aria-modal="true"
        className="detail-drawer cr-drawer"
        onClick={e => e.stopPropagation()}
        role="dialog"
      >
        <CardHeader>
          <div className="cr-detail-top">
            <Ico C={Activity} large />
            <Button aria-label="Fechar detalhes" onClick={onClose} size="icon" variant="ghost">
              <X size={18} />
            </Button>
          </div>
          <CardTitle>{data.title}</CardTitle>
          <CardDescription>{data.desc}</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="cr-detail-list">
            {data.rows?.map(([k, v]) => (
              <div key={k}>
                <span>{k}</span>
                <strong>{v}</strong>
              </div>
            ))}
          </div>
          {data.target && (
            <Button
              onClick={() => {
                data.go(data.target)
                onClose()
              }}
            >
              Abrir setor <ArrowRight size={15} />
            </Button>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
function agentDetail(a, go) {
  return {
    title: a.name,
    desc: a.role,
    rows: [
      ['Equipe', a.team],
      ['Modelo / perfil', a.model],
      ['Estado', a.status],
      ['Carga', a.load + '%'],
      ['Atividade', a.task]
    ],
    target: a.name === 'Hermes' ? 'hermes' : a.name === 'Dot' ? 'sync' : 'agent-mode:Agentes',
    go
  }
}
function Overview({ inventory, stars, logs, goTarget, setPalette, ROV, route }) {
  const { run, setRun, tick } = useScenario(),
    [period, setPeriod] = useState('24h'),
    [detail, setDetail] = useState(null)
  const seq = BASE.map((v, i) =>
    Math.round(v * (period === '24h' ? 1 : period === '7d' ? 2.4 : 6.4) + Math.sin(i + tick) * 4)
  )
  const labels = seq.map((_, i) => (period === '24h' ? String(i).padStart(2, '0') + 'h' : String(i + 1)))
  return (
    <>
      <div className="cr-command-hero">
        <div>
          <span className="eyebrow">CENTRALDARK · INSTINTO SUPERIOR</span>
          <h1>{route === 'geral' ? 'Sala de Controle' : 'Visão executiva'}</h1>
          <p>Agentes, missões, ferramentas e infraestrutura. Tudo no mesmo organismo.</p>
          <div className="cr-actions">
            <Button onClick={() => goTarget('goals')}>
              <Target size={16} /> Missões
            </Button>
            <Button onClick={() => goTarget('agent-mode:Agentes')} variant="outline">
              <Users size={16} /> Equipe de agentes
            </Button>
            <Button onClick={() => setPalette?.(true)} variant="ghost">
              <Search size={16} /> Localizar
            </Button>
          </div>
        </div>
        <div className="cr-radar">
          <div className="cr-radar-ring r1" />
          <div className="cr-radar-ring r2" />
          <div className="cr-radar-ring r3" />
          <ROV large />
          <span>ROV · CENTRALDARK</span>
        </div>
      </div>
      <VisualBar run={run} setRun={setRun} />
      <div className="cr-metrics">
        <Metric
          C={Bot}
          delta="+2"
          foot="Equipe operacional"
          label="Agentes em atividade"
          onClick={() => goTarget('agent-mode:Agentes')}
          value="5 / 6"
        />
        <Metric
          C={Target}
          foot="2 em revisão"
          label="Missões em execução"
          onClick={() => goTarget('goals')}
          value="4"
          values={BASE.slice().reverse()}
        />
        <Metric
          C={Network}
          delta="+12,4%"
          foot="no período"
          label="Chamadas MCP"
          tone="green"
          value={number(1284 + tick * 3)}
        />
        <Metric
          C={Server}
          foot="Disponibilidade"
          label="Infraestrutura"
          tone="blue"
          value="99,8%"
          values={[99, 99.7, 99.4, 99.9, 99.5, 99.8, 99.9]}
        />
      </div>
      <div className="cr-main-grid">
        <Box
          action={<Range onChange={setPeriod} value={period} />}
          desc="Chamadas de ferramentas e tarefas concluídas"
          title="Fluxo de execução"
        >
          <div className="cr-chart-summary">
            <strong>{number(seq.reduce((n, v) => n + v, 0))}</strong>
            <span>operações no período</span>
            <span className="cr-change">+12,4%</span>
          </div>
          <Chart
            labels={labels}
            series={[
              { name: 'Chamadas MCP', values: seq },
              { name: 'Tarefas concluídas', values: seq.map((v, i) => Math.round(v * 0.38 + (i % 4) * 3)) }
            ]}
          />
        </Box>
        <Box
          action={
            <Button onClick={() => goTarget('agent-mode:Agentes')} size="sm" variant="ghost">
              Ver equipe <ArrowRight size={14} />
            </Button>
          }
          desc="Responsabilidade e atividade"
          title="Equipe de agentes"
        >
          <div className="cr-agent-list">
            {AGENTS.slice(0, 5).map(a => (
              <AgentRow a={a} key={a.name} onClick={() => setDetail(agentDetail(a, goTarget))} />
            ))}
          </div>
        </Box>
      </div>
      <div className="cr-main-grid">
        <Box
          action={
            <Button onClick={() => goTarget('goals')} size="sm" variant="ghost">
              Todas <ArrowRight size={14} />
            </Button>
          }
          desc="Acompanhe responsáveis, etapa e progresso"
          title="Missões prioritárias"
        >
          <div className="cr-task-list">
            {TASKS.slice(0, 4).map(t => (
              <button
                className="cr-task-row"
                key={t.id}
                onClick={() =>
                  setDetail({
                    title: t.title,
                    desc: t.id,
                    rows: [
                      ['Responsável', t.agent],
                      ['Etapa', t.state],
                      ['Prioridade', t.prio],
                      ['Progresso', t.progress + '%']
                    ],
                    target: 'goals',
                    go: goTarget
                  })
                }
              >
                <div>
                  <span className="cr-mono">{t.id}</span>
                  <strong>{t.title}</strong>
                  <small>{t.agent}</small>
                </div>
                <div>
                  <State label={t.state} />
                  <Bar value={t.progress} />
                  <small>{t.progress}%</small>
                </div>
              </button>
            ))}
          </div>
        </Box>
        <Box desc="Trabalho por setor" title="Distribuição das operações">
          <Donut
            label="atividades"
            segments={[
              { name: 'Execução', value: 46 },
              { name: 'Construção', value: 28 },
              { name: 'Coordenação', value: 16 },
              { name: 'Contraprova', value: 10 }
            ]}
            total="100%"
          />
          <div className="cr-quick">
            {[
              ['Forja', 'forja', Hammer],
              ['Raio-X', 'raioxvivo', Activity],
              ['Contas / Conexões', 'admin/contas', KeyRound],
              ['COSTURA', 'sync', GitBranch]
            ].map(([n, t, C]) => (
              <button key={t} onClick={() => goTarget(t)}>
                <Ico C={C} />
                {n}
                <ChevronRight size={14} />
              </button>
            ))}
          </div>
        </Box>
      </div>
      <Box
        action={
          <Button onClick={() => goTarget('raioxvivo')} size="sm" variant="outline">
            Abrir Raio-X <ArrowUpRight size={14} />
          </Button>
        }
        desc="Rastro correlacionado de atividades do cenário"
        title="Execução ao vivo · prévia"
      >
        <EventTable limit={6} onInspect={setDetail} tick={tick} />
      </Box>
      <Box
        desc={inventory.items.length + ' setores · ' + inventory.groups.length + ' grupos'}
        title="Destinos do Cockpit"
      >
        <div className="cr-nav-catalog">
          {inventory.groups.map(g => (
            <div key={g.name}>
              <h4>{g.name}</h4>
              {g.ids.map(id => {
                let x = inventory.items.find(x => x.id === id)
                return (
                  x && (
                    <button key={id} onClick={() => goTarget(id)}>
                      {x.name}
                      <ChevronRight size={13} />
                    </button>
                  )
                )
              })}
            </div>
          ))}
        </div>
      </Box>
      <Inspect data={detail} onClose={() => setDetail(null)} />
    </>
  )
}
function AgentTeam({ goTarget, fallback, active }) {
  const [flowDraft, setFlowDraft] = useState(() => readWorkspaceFlowDraft(window.localStorage))
  const [selected, setSelected] = useState('Hermes'),
    [tab, setTab] = useState('Organograma'),
    [title, setTitle] = useState(''),
    [agent, setAgent] = useState('Hermes'),
    [detail, setDetail] = useState(null)
  const work = useHermesOrganogram()
  const unknown = 'Desconhecido'
  const updateFlowDraft = draft => {
    setFlowDraft(draft)
    try {
      writeWorkspaceFlowDraft(window.localStorage, draft)
    } catch {
      /* A sessão continua com o rascunho em memória. */
    }
  }
  const agents = AGENTS.map(({ name, role, team, icon, abbr }) => ({
    name,
    role,
    team,
    icon,
    abbr,
    model: name === 'Hermes' ? work.model || unknown : unknown,
    status: name === 'Hermes' ? work.activity : unknown,
    task: name === 'Hermes' ? work.goal?.title || (work.available ? 'Sessão observada' : unknown) : unknown,
    load: null
  }))
  const a = agents.find(x => x.name === selected)
  const lanes = [
    ['Fila', 'queued'],
    ['Executando', 'running'],
    ['Revisão', null],
    ['Concluído', 'completed']
  ]
  const statusLabel = {
    queued: 'Fila',
    running: 'Executando',
    completed: 'Concluído',
    failed: 'Falhou',
    interrupted: 'Interrompido'
  }
  const statusTone = { queued: 'warn', running: 'run', completed: 'good', failed: 'warn', interrupted: 'warn' }
  const progress = work.progress
  const liveRows = work.tasks.map(t => ({
    id: t.id,
    time: t.updatedAt || t.startedAt,
    origin: 'Hermes',
    event: 'Estado da delegação',
    operation: t.goal,
    state: statusLabel[t.status],
    duration: t.durationSeconds
  }))
  const flowRoles = AGENTS.map(item => ({
    name: item.name,
    role: item.role,
    team: item.team,
    model: item.name === 'Hermes' ? work.model || unknown : unknown,
    status: item.name === 'Hermes' ? work.activity : 'Papel organizacional',
    task: item.name === 'Hermes' ? work.goal?.title || unknown : ''
  }))
  async function prepareFlow(text) {
    if (!work.owner) {
      return false
    }
    return openOrganogramDraft(work.owner, text, () => goTarget('os'))
  }
  function nodeState(item) {
    return (
      <State
        kind={
          item.name === 'Hermes' && work.active ? 'run' : item.status === 'Aguardando resposta' ? 'warn' : 'unknown'
        }
        label={item.status}
      />
    )
  }
  if (active === 'Fluxos') {
    return (
      <div className="cr-agent-live" data-testid="cockpit-flow-workspace">
        <HarnessFlowEditor
          canPrepare={Boolean(work.owner)}
          draft={flowDraft}
          onChange={updateFlowDraft}
          onPrepare={prepareFlow}
          roles={AGENTS.map(item => item.name)}
        />
      </div>
    )
  }
  function startDraft(e) {
    e.preventDefault()
    const intent = title.trim()
    if (!intent || !work.owner) {
      return
    }
    // User gesture only; the native composer still owns review and submission.
    // The selected name is a requested role, not a claimed runtime identity.
    const text =
      'Intenção: ' +
      intent +
      '\nFunção solicitada: ' +
      agent +
      '\nDelegue pelo Hermes somente se houver capacidade e autorização comprovadas.'
    void openOrganogramDraft(work.owner, text, () => goTarget('os'), { notifyOnFailure: true })
  }
  const openDelegation = () => {
    setTab('Delegações')
    setTimeout(() => document.getElementById('cr-delegate-title')?.focus(), 60)
  }
  return (
    <div className="cr-agent-live">
      <div className="cr-visualbar">
        <span className="cr-visual-label" data-verified={work.available}>
          <i /> Observador Hermes
        </span>
        <span>
          {work.available
            ? work.source === 'roster'
              ? 'Hermes conectado · sessões observadas'
              : 'Sessão vinculada'
            : work.transport === 'open'
              ? 'Aguardando registro nativo do Hermes'
              : 'Gateway desconectado'}
        </span>
      </div>
      <div className="cr-metrics">
        <Metric C={Users} foot="Funções organizacionais" label="Equipe" value={agents.length} values={[]} />
        <Metric
          C={Target}
          foot={work.source === 'roster' ? 'Delegações do Gateway atual' : 'Delegações identificadas nesta sessão'}
          label="Trabalho atribuído"
          value={work.available ? work.tasks.length || (work.activeCount === 0 ? 0 : '—') : '—'}
          values={[]}
        />
        <Metric
          C={Bot}
          foot="Subagentes informados pelo motor"
          label="Em andamento"
          value={work.activeCount ?? '—'}
          values={[]}
        />
        <Metric
          C={Check}
          foot="Conclusões observadas, não contraprovas"
          label="Concluídas"
          tone="green"
          value={work.completed ?? '—'}
          values={[]}
        />
      </div>
      <div className="cr-section-nav">
        <Range onChange={setTab} options={['Organograma', 'Delegações', 'Agentes', 'Tarefas locais']} value={tab} />
        <Button onClick={openDelegation} size="sm">
          <Plus size={16} /> Nova delegação
        </Button>
      </div>
      {tab === 'Organograma' && (
        <>
          <div className="cr-org-layout">
            <Box desc="Funções estáticas e delegações admitidas pela fonte nativa" title="Organograma observado">
              <NativeOrganogramFlow
                onSelect={setSelected}
                roles={flowRoles}
                scopeKey={JSON.stringify([work.owner?.connectionId ?? null, work.owner?.profile ?? null, work.source])}
                selected={selected}
                work={work}
              />
            </Box>
            <Box desc="Intenção, coordenação, execução e revisão" title="Organização dos agentes">
              <div className="cr-org" data-source={work.source || 'unknown'}>
                <div className="cr-org-owner">
                  <Ico C={Target} />
                  <strong>Intenção do CHEFE</strong>
                  <small>{work.goal?.title || 'Objetivo e critérios'}</small>
                </div>
                <div aria-hidden="true" className="cr-org-stem" />
                <button
                  aria-pressed={selected === 'SOL'}
                  className={'cr-org-node coordinator ' + (selected === 'SOL' ? 'selected' : '')}
                  onClick={() => setSelected('SOL')}
                  type="button"
                >
                  <Ico C={Sparkles} large />
                  <strong>SOL</strong>
                  <small>Coordenação central</small>
                  {nodeState(agents[0])}
                </button>
                <div aria-hidden="true" className="cr-org-stem" />
                <div className="cr-org-branches">
                  {agents
                    .filter(x => x.name !== 'SOL')
                    .map(item => (
                      <button
                        aria-pressed={selected === item.name}
                        className={'cr-org-node ' + (item.name === selected ? 'selected' : '')}
                        data-active={item.name === 'Hermes' && work.active}
                        key={item.name}
                        onClick={() => setSelected(item.name)}
                        type="button"
                      >
                        <Ico C={item.icon} />
                        <strong>{item.name}</strong>
                        <small>{item.role}</small>
                        {nodeState(item)}
                      </button>
                    ))}
                </div>
                <div className="cr-org-live-children">
                  <small>
                    {work.source === 'roster'
                      ? 'Subagentes do Gateway atual · conexões observadas'
                      : 'Subagentes da sessão Hermes · conexões observadas'}
                  </small>
                  {work.tasks.length > 0 ? (
                    <div className="cr-org-live-branches">
                      {work.tasks.map(t => {
                        const pulse = work.pulses[t.id]
                        return (
                          <div className="cr-org-live-branch" key={t.id}>
                            <span
                              aria-hidden="true"
                              className="cr-org-live-wire"
                              data-running={t.status === 'running' && !pulse}
                            >
                              {pulse && (
                                <i
                                  data-direction={pulse.direction}
                                  key={pulse.key}
                                  onAnimationEnd={() => work.finishPulse(pulse)}
                                />
                              )}
                            </span>
                            <div className="cr-org-live-task" data-active={t.status === 'running'}>
                              <strong>{t.goal}</strong>
                              <State kind={statusTone[t.status]} label={statusLabel[t.status]} />
                              {t.model && <small>{t.model}</small>}
                            </div>
                          </div>
                        )
                      })}
                    </div>
                  ) : (
                    <p className="cr-empty">
                      {work.available
                        ? work.source === 'roster'
                          ? 'Nenhuma delegação em andamento informada pelo Gateway.'
                          : 'Nenhuma delegação identificada nesta sessão.'
                        : 'Sem fonte de atividade comprovada.'}
                    </p>
                  )}
                </div>
              </div>
            </Box>
            <Box desc="Função e atribuições" title="Perfil do agente">
              <div className="cr-agent-profile">
                <Ico C={a.icon} large />
                <h3>{a.name}</h3>
                <span>{a.role}</span>
                {nodeState(a)}
              </div>
              <div className="cr-detail-list">
                <div>
                  <span>Equipe</span>
                  <strong>{a.team}</strong>
                </div>
                <div>
                  <span>Perfil</span>
                  <strong>{a.name === 'Hermes' ? work.owner?.profile || unknown : unknown}</strong>
                </div>
                <div>
                  <span>Modelo</span>
                  <strong>{a.model}</strong>
                </div>
                <div>
                  <span>Atividade atual</span>
                  <strong>{a.task}</strong>
                </div>
              </div>
              <div className="cr-load">
                <span>Carga de trabalho</span>
                <b>Não medida</b>
              </div>
              {a.name === 'Hermes' && (
                <div className="cr-load">
                  <span>Itens concluídos (lista Hermes)</span>
                  <b>{progress ? progress.done + '/' + progress.total : 'Não informado'}</b>
                  {progress && (
                    <span
                      aria-label="Itens concluídos"
                      aria-valuemax={progress.total}
                      aria-valuemin={0}
                      aria-valuenow={progress.done}
                      className="cr-progress"
                      role="progressbar"
                    >
                      <i style={{ width: progress.percent + '%' }} />
                    </span>
                  )}
                </div>
              )}
              <Button
                onClick={() => {
                  setAgent(a.name)
                  openDelegation()
                }}
                variant="outline"
              >
                Atribuir tarefa <ArrowRight size={15} />
              </Button>
              <Button onClick={() => goTarget('os')} variant="ghost">
                Abrir chat Hermes <ArrowRight size={15} />
              </Button>
            </Box>
          </div>
          <Box
            desc="Estados recebidos pelo motor; conclusão não equivale a teste ou contraprova."
            title="Fluxo operacional"
          >
            <div className="cr-live-phases">
              {[
                ['Intenção', work.goal?.title ? 'GOAL observado' : unknown],
                ['Coordenação', unknown],
                ['Delegação', work.activeCount !== null ? 'Subagentes: ' + work.activeCount : unknown],
                ['Execução', work.activity],
                ['Teste', unknown],
                ['Contraprova', unknown],
                ['Retorno', work.tasks.some(t => t.status === 'completed') ? 'Conclusão observada' : unknown],
                ['Registro', liveRows.length ? 'Estado nativo disponível' : unknown]
              ].map(([phase, state]) => (
                <div key={phase}>
                  <strong>{phase}</strong>
                  <small>{state}</small>
                </div>
              ))}
            </div>
          </Box>
        </>
      )}
      {tab === 'Agentes' && (
        <Box desc="Responsabilidades, capacidade e atividade" title="Catálogo de agentes">
          <div className="cr-agent-grid">
            {agents.map(item => (
              <button
                className="cr-agent-tile"
                key={item.name}
                onClick={() =>
                  setDetail({
                    title: item.name,
                    desc: item.role,
                    rows: [
                      ['Equipe', item.team],
                      ['Modelo / perfil', item.model],
                      ['Estado', item.status],
                      ['Carga', 'Não medida'],
                      ['Atividade', item.task]
                    ]
                  })
                }
                type="button"
              >
                <Ico C={item.icon} large />
                <div>
                  <strong>{item.name}</strong>
                  <small>{item.role}</small>
                </div>
                {nodeState(item)}
                <p>{item.task}</p>
                <small>Carga não medida</small>
              </button>
            ))}
          </div>
        </Box>
      )}
      {tab === 'Delegações' && (
        <>
          <Box
            desc="Prepare uma intenção para revisão e envio no chat nativo. Nenhuma tarefa é criada por este painel."
            title="Delegar trabalho"
          >
            <form className="cr-form" onSubmit={startDraft}>
              <label>
                Intenção
                <input
                  id="cr-delegate-title"
                  onChange={e => setTitle(e.target.value)}
                  placeholder="Descreva a tarefa"
                  required
                  value={title}
                />
              </label>
              <label>
                Função solicitada
                <select onChange={e => setAgent(e.target.value)} value={agent}>
                  {agents.map(item => (
                    <option key={item.name}>{item.name}</option>
                  ))}
                </select>
              </label>
              <Button disabled={!work.owner || !title.trim()} type="submit">
                <Plus size={16} /> Preparar no Hermes
              </Button>
            </form>
            {!work.owner && <small>Abra uma sessão Hermes vinculada para preparar a delegação.</small>}
          </Box>
          <Box desc="Estado nativo das delegações da sessão; revisão exige prova própria." title="Quadro de delegações">
            <div className="cr-kanban">
              {lanes.map(([label, state]) => (
                <div className="cr-lane" key={label}>
                  <header>
                    <strong>{label}</strong>
                    <span>{state && work.available ? work.tasks.filter(t => t.status === state).length : '—'}</span>
                  </header>
                  {work.tasks
                    .filter(t => t.status === state)
                    .map(t => (
                      <div className="cr-kanban-card" key={t.id}>
                        <div>
                          <small className="cr-mono">{t.id}</small>
                          <State kind={statusTone[t.status]} label={statusLabel[t.status]} />
                        </div>
                        <h4>{t.goal}</h4>
                        <small>{t.model || 'Modelo não informado'}</small>
                        <small>Progresso não informado</small>
                      </div>
                    ))}
                  {!state && <small>Sem contrato de revisão comprovado</small>}
                </div>
              ))}
            </div>
            {work.tasks.some(t => t.status === 'failed' || t.status === 'interrupted') && (
              <div className="cr-agent-list">
                {work.tasks
                  .filter(t => t.status === 'failed' || t.status === 'interrupted')
                  .map(t => (
                    <div className="cr-kanban-card" key={t.id}>
                      <strong>{t.goal}</strong>
                      <State kind="warn" label={statusLabel[t.status]} />
                    </div>
                  ))}
              </div>
            )}
          </Box>
        </>
      )}
      {tab === 'Tarefas locais' && fallback}
      {tab !== 'Tarefas locais' && (
        <Box desc="Leitura do estado nativo, sem gravar outro histórico." title="Registros da sessão">
          <EventTable liveRows={liveRows} onInspect={setDetail} />
        </Box>
      )}
      <Inspect data={detail} onClose={() => setDetail(null)} />
    </div>
  )
}
function MonitorRoom({ goTarget, route }) {
  const { run, setRun, tick } = useScenario(),
    [period, setPeriod] = useState('1h'),
    [query, setQuery] = useState(''),
    [only, setOnly] = useState(''),
    [detail, setDetail] = useState(null),
    [host, setHost] = useState('')
  let scale = period === '1h' ? 1 : period === '6h' ? 1.09 : 1.15
  let cpu = BASE.map((v, i) => Math.round((v * 0.43 + 8 + Math.sin(tick + i) * 6) * scale)),
    ram = BASE.map((v, i) => Math.round(38 + v * 0.25 + Math.sin(i * 0.7 + tick) * 3))
  let services = SERVICES.filter(s => !host || s.host.includes(host))
  const vals = services.map((s, i) => ({
    ...s,
    cpu: Math.max(2, Math.min(96, s.cpu + Math.round(Math.sin(tick + i) * 8))),
    lat: Math.max(3, s.lat + Math.round(Math.sin(tick + i) * 5))
  }))
  return (
    <>
      <VisualBar run={run} setRun={setRun} />
      <div className="cr-metrics">
        <Metric C={Server} foot="Casa, Contabo e Edge" label="Serviços observados" value={SERVICES.length} />
        <Metric C={Cpu} foot="Carga de processamento" label="CPU" value={cpu.at(-1) + '%'} values={cpu} />
        <Metric
          C={MemoryStick}
          foot="Consumo agregado"
          label="Memória"
          tone="green"
          value={ram.at(-1) + '%'}
          values={ram}
        />
        <Metric
          C={Activity}
          foot="Tempo de resposta"
          label="Latência MCP"
          tone="blue"
          value={28 + Math.round(Math.sin(tick) * 4) + ' ms'}
          values={BASE.map((v, i) => 45 - v * 0.22 + Math.sin(i) * 3)}
        />
      </div>
      <Box desc="Superfícies, transporte e persistência" title="Topologia operacional">
        <div className="cr-service-map">
          {[
            ['Casa / SEGREDO', Monitor, 'centraldark-halo'],
            ['Forja', Terminal, 'forja'],
            ['MCP CentralDark', Network, 'admin:Catálogo MCP'],
            ['Gateway / Contabo', Server, 'hermes'],
            ['Supabase', Database, 'admin/contas']
          ].map(([name, C, target], i) => (
            <React.Fragment key={name}>
              <button onClick={() => goTarget(target)}>
                <Ico C={C} large />
                <strong>{name}</strong>
                <State label="Operacional" />
              </button>
              {i < 4 && (
                <span>
                  <ArrowRight size={17} />
                </span>
              )}
            </React.Fragment>
          ))}
        </div>
      </Box>
      <div className="cr-main-grid">
        <Box
          action={<Range onChange={setPeriod} options={['1h', '6h', '24h']} value={period} />}
          desc="CPU e memória ao longo do período"
          title="Uso de recursos"
        >
          <Chart
            format={n => Math.round(n) + '%'}
            labels={cpu.map((_, i) => (i % 4 === 0 ? String(i).padStart(2, '0') : ''))}
            series={[
              { name: 'CPU', values: cpu },
              { name: 'Memória', values: ram }
            ]}
          />
        </Box>
        <Box desc="Distribuição de atividade" title="Chamadas por camada">
          <Donut
            label="eventos"
            segments={[
              { name: 'MCP', value: 486 },
              { name: 'Gateway', value: 318 },
              { name: 'Casa', value: 205 },
              { name: 'Outros', value: 96 }
            ]}
          />
        </Box>
      </div>
      <Box
        action={
          <select
            aria-label="Filtrar ambiente"
            className="cr-select"
            onChange={e => setHost(e.target.value)}
            value={host}
          >
            <option value="">Todos os ambientes</option>
            <option>Casa</option>
            <option>Contabo</option>
            <option>Edge</option>
            <option>GitHub</option>
          </select>
        }
        desc="Estado, utilização e latência por recurso"
        title="Serviços e processos"
      >
        <div className="cr-table-scroll">
          <table className="cr-table">
            <thead>
              <tr>
                <th>Serviço</th>
                <th>Ambiente</th>
                <th>Estado</th>
                <th>CPU</th>
                <th>RAM</th>
                <th>Latência</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {vals.map(s => (
                <tr key={s.name}>
                  <td>
                    <div className="cr-service-name">
                      <Ico C={s.icon} />
                      <span>
                        <strong>{s.name}</strong>
                        <small>{s.kind}</small>
                      </span>
                    </div>
                  </td>
                  <td>{s.host}</td>
                  <td>
                    <State label={s.state} />
                  </td>
                  <td>
                    <div className="cr-mini-load">
                      <Bar value={s.cpu} />
                      <span>{s.cpu}%</span>
                    </div>
                  </td>
                  <td className="cr-mono">{s.ram.toFixed(1)} GB</td>
                  <td className="cr-mono">{s.lat} ms</td>
                  <td>
                    <Button
                      aria-label={'Detalhes de ' + s.name}
                      onClick={() =>
                        setDetail({
                          title: s.name,
                          desc: s.host,
                          rows: [
                            ['Estado', s.state],
                            ['CPU', s.cpu + '%'],
                            ['Memória', s.ram + ' GB'],
                            ['Latência', s.lat + ' ms']
                          ],
                          target: s.target,
                          go: goTarget
                        })
                      }
                      size="sm"
                      variant="ghost"
                    >
                      <ChevronRight size={15} />
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Box>
      <Box
        action={
          <span className="cr-visual-label">
            <i />
            {run ? 'Atualizando' : 'Pausado'}
          </span>
        }
        desc="Inspecione eventos, ferramentas e resultados"
        title="Execução ao vivo · prévia"
      >
        <div className="cr-filter-row">
          <div className="cr-search">
            <Search size={16} />
            <input
              aria-label="Buscar eventos"
              onChange={e => setQuery(e.target.value)}
              placeholder="Buscar serviço, ferramenta ou evento..."
              value={query}
            />
          </div>
          <select className="cr-select" onChange={e => setOnly(e.target.value)} value={only}>
            <option value="">Todos os estados</option>
            <option>OK</option>
            <option>Atenção</option>
          </select>
        </div>
        <EventTable onInspect={setDetail} only={only} query={query} tick={tick} />
      </Box>
      <Inspect data={detail} onClose={() => setDetail(null)} />
    </>
  )
}
const ADMIN_LINKS = [
  ['Contas / Conexões', 'OAuth, provedores e APIs', KeyRound, 'admin/contas'],
  ['Usuários', 'Identidades e perfis', Users, 'admin:Usuários'],
  ['Catálogo MCP', 'Ferramentas e dispositivos', Network, 'admin:Catálogo MCP'],
  ['Cofre / Credenciais', 'Segredos e referências', Lock, 'admin:Cofre / Credenciais'],
  ['Integração HUB', 'Gateway e conectores', Link2, 'admin:Integração HUB'],
  ['Observabilidade', 'Logs e receipts', Activity, 'admin:Observabilidade'],
  ['Notificações', 'Canais de acompanhamento', Bell, 'admin:Notificações'],
  ['Segurança / Permissões', 'Políticas e acesso', ShieldCheck, 'admin:Segurança / Permissões']
]
function AdminDesk({ goTarget }) {
  const [period, setPeriod] = useState('7d'),
    [detail, setDetail] = useState(null)
  const v = BASE.map(n => n * (period === '24h' ? 0.3 : period === '7d' ? 1 : 3.7))
  return (
    <>
      <VisualBar />
      <div className="cr-metrics">
        <Metric
          C={Link2}
          foot="Catálogo de conexões"
          label="Provedores"
          onClick={() => goTarget('admin/contas')}
          value="9"
        />
        <Metric C={Monitor} foot="Identidades vinculadas" label="Dispositivos" value="4" />
        <Metric C={Network} foot="Catálogo central" label="Ferramentas MCP" value="164" />
        <Metric C={ShieldCheck} foot="Eventos concluídos" label="Auditoria" tone="green" value="98,6%" />
      </div>
      <div className="cr-main-grid">
        <Box
          action={<Range onChange={setPeriod} value={period} />}
          desc="Atividade por período"
          title="Operações administrativas"
        >
          <Chart
            labels={v.map((_, i) => String(i + 1))}
            series={[
              { name: 'Consultas', values: v },
              { name: 'Integrações', values: v.map(n => n * 0.32) }
            ]}
          />
        </Box>
        <Box desc="Distribuição de funções no cenário" title="Perfis e acessos">
          <Donut
            label="identidades"
            segments={[
              { name: 'Administradores', value: 2 },
              { name: 'Moderadores', value: 3 },
              { name: 'Usuários', value: 12 },
              { name: 'Agentes', value: 6 }
            ]}
          />
          <Button onClick={() => goTarget('admin:Usuários')} variant="outline">
            Gerenciar usuários <ArrowRight size={15} />
          </Button>
        </Box>
      </div>
      <Box desc="Acesse cada área do HUB Credential Control Plane" title="Recursos administrativos">
        <div className="cr-admin-grid">
          {ADMIN_LINKS.map(([n, d, C, target]) => (
            <button key={target} onClick={() => goTarget(target)}>
              <Ico C={C} large />
              <div>
                <strong>{n}</strong>
                <small>{d}</small>
              </div>
              <ChevronRight size={16} />
            </button>
          ))}
        </div>
      </Box>
      <Box desc="Inventário administrativo" title="Dispositivos e ambientes">
        <div className="cr-table-scroll">
          <table className="cr-table">
            <thead>
              <tr>
                <th>Identidade</th>
                <th>Tipo</th>
                <th>Ambiente</th>
                <th>Estado</th>
                <th>Ação</th>
              </tr>
            </thead>
            <tbody>
              {[
                ['SEGREDO', 'Windows', 'Casa', 'Pareado'],
                ['Forja', 'Linux', 'Casa / WSL', 'Operacional'],
                ['Contabo', 'Servidor', 'VPS', 'Operacional'],
                ['Cockpit', 'Web', 'CentralDark', 'Operacional']
              ].map((r, i) => (
                <tr key={r[0]}>
                  <td>
                    <div className="cr-service-name">
                      <Ico C={i === 2 ? Server : Monitor} />
                      <strong>{r[0]}</strong>
                    </div>
                  </td>
                  <td>{r[1]}</td>
                  <td>{r[2]}</td>
                  <td>
                    <State kind="good" label={r[3]} />
                  </td>
                  <td>
                    <Button
                      onClick={() =>
                        setDetail({
                          title: r[0],
                          desc: r[1],
                          rows: [
                            ['Ambiente', r[2]],
                            ['Estado', r[3]]
                          ],
                          target: 'admin:Catálogo MCP',
                          go: goTarget
                        })
                      }
                      size="sm"
                      variant="ghost"
                    >
                      Detalhes <ChevronRight size={14} />
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Box>
      <Inspect data={detail} onClose={() => setDetail(null)} />
    </>
  )
}
const LEDGER = [
  ['Atendimento GSM', 'Serviços', 'Receita', 3200],
  ['Planos Agente Remoto', 'Assinaturas', 'Receita', 4800],
  ['Recargas e serviços', 'Serviços', 'Receita', 2450],
  ['VPS Contabo', 'Infraestrutura', 'Despesa', 189],
  ['Ferramentas de IA', 'Software', 'Despesa', 649],
  ['Serviços administrativos', 'Operação', 'Despesa', 380],
  ['Licenças e ferramentas', 'Software', 'Despesa', 210],
  ['Serviços técnicos', 'Serviços', 'Receita', 1250]
]
function FinanceDesk({ fallback }) {
  const [period, setPeriod] = useState('30d'),
    [view, setView] = useState('Painel'),
    [filter, setFilter] = useState('Todos'),
    [rows, setRows] = useState(
      LEDGER.map((r, i) => ({
        id: i + 1,
        name: r[0],
        cat: r[1],
        type: r[2],
        amount: r[3],
        date: Date.UTC(2026, 10, 8, 12, 0, 0) - i * 86400000
      }))
    ),
    [name, setName] = useState(''),
    [amount, setAmount] = useState(''),
    [type, setType] = useState('Receita')
  const revenue = rows.filter(x => x.type === 'Receita').reduce((s, x) => s + x.amount, 0),
    expense = rows.filter(x => x.type === 'Despesa').reduce((s, x) => s + x.amount, 0),
    balance = revenue - expense
  let scale = period === '7d' ? 0.24 : period === '30d' ? 1 : 2.9
  const seq = BASE.map((n, i) => Math.round(((n * revenue) / BASE.reduce((s, x) => s + x, 0)) * scale))
  function add(e) {
    e.preventDefault()
    const v = Number(amount.replace(',', '.'))
    if (!name.trim() || !Number.isFinite(v) || v <= 0) {
      return
    }
    setRows(r => [
      {
        id: Date.UTC(2026, 10, 8, 12, 0, 0),
        name: name.trim(),
        cat: 'Operação',
        type,
        amount: v,
        date: Date.UTC(2026, 10, 8, 12, 0, 0)
      },
      ...r
    ])
    setName('')
    setAmount('')
  }
  return (
    <>
      <VisualBar />
      <div className="cr-section-nav">
        <Range onChange={setView} options={['Painel', 'Registros locais']} value={view} />
        <Range onChange={setPeriod} options={['7d', '30d', '90d']} value={period} />
      </div>
      {view === 'Registros locais' ? (
        fallback
      ) : (
        <>
          <div className="cr-metrics">
            <Metric C={Wallet} foot="Entradas" label="Receitas" tone="green" value={money(revenue)} />
            <Metric
              C={FileText}
              foot="Custos operacionais"
              label="Despesas"
              value={money(expense)}
              values={BASE.slice().reverse()}
            />
            <Metric C={Activity} foot="Resultado líquido" label="Saldo" tone="green" value={money(balance)} />
            <Metric
              C={Target}
              foot="Receita menos despesas"
              label="Margem líquida"
              value={((balance / Math.max(1, revenue)) * 100).toFixed(1) + '%'}
            />
          </div>
          <div className="cr-main-grid">
            <Box desc="Receitas e despesas por período" title="Fluxo de caixa">
              <Chart
                format={n => 'R$ ' + Math.round(n)}
                labels={seq.map((_, i) => String(i + 1))}
                series={[
                  { name: 'Receitas', values: seq },
                  {
                    name: 'Despesas',
                    values: seq.map((v, i) => Math.round((v * expense) / Math.max(1, revenue) + (i % 3) * 4))
                  }
                ]}
              />
            </Box>
            <Box desc="Categorias de custo" title="Composição das despesas">
              <Donut
                label="despesas"
                segments={Object.entries(
                  rows
                    .filter(x => x.type === 'Despesa')
                    .reduce((a, x) => ({ ...a, [x.cat]: (a[x.cat] || 0) + x.amount }), {})
                ).map(([name, value]) => ({ name, value }))}
                total={money(expense)}
              />
              <div className="cr-load">
                <span>Margem líquida</span>
                <b>{((balance / Math.max(1, revenue)) * 100).toFixed(1)}%</b>
                <Bar value={(balance / Math.max(1, revenue)) * 100} />
              </div>
            </Box>
          </div>
          <Box desc="Organize as movimentações do cenário" title="Novo lançamento">
            <form className="cr-form finance" onSubmit={add}>
              <label>
                Descrição
                <input
                  onChange={e => setName(e.target.value)}
                  placeholder="Serviço, cliente ou despesa"
                  required
                  value={name}
                />
              </label>
              <label>
                Tipo
                <select onChange={e => setType(e.target.value)} value={type}>
                  <option>Receita</option>
                  <option>Despesa</option>
                </select>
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
              <Button type="submit">
                <Plus size={16} /> Adicionar
              </Button>
            </form>
          </Box>
          <Box
            action={<Range onChange={setFilter} options={['Todos', 'Receita', 'Despesa']} value={filter} />}
            desc="Entradas, despesas e categorias"
            title="Movimentações recentes"
          >
            <div className="cr-table-scroll">
              <table className="cr-table">
                <thead>
                  <tr>
                    <th>Descrição</th>
                    <th>Categoria</th>
                    <th>Data</th>
                    <th>Tipo</th>
                    <th>Valor</th>
                  </tr>
                </thead>
                <tbody>
                  {rows
                    .filter(x => filter === 'Todos' || x.type === filter)
                    .map(x => (
                      <tr key={x.id}>
                        <td>
                          <div className="cr-service-name">
                            <Ico C={x.type === 'Receita' ? Wallet : FileText} />
                            <strong>{x.name}</strong>
                          </div>
                        </td>
                        <td>{x.cat}</td>
                        <td>{labelDate(x.date)}</td>
                        <td>
                          <State kind={x.type === 'Receita' ? 'good' : 'warn'} label={x.type} />
                        </td>
                        <td className={'cr-mono ' + (x.type === 'Receita' ? 'cr-change' : '')}>
                          {x.type === 'Receita' ? '+' : '−'} {money(x.amount)}
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </Box>
        </>
      )}
    </>
  )
}
export function usesControlRoom(route, active) {
  return (
    route === 'geral' ||
    (route === 'visao' && active !== 'Prioridades') ||
    (route === 'agent-mode' && ['Tarefas', 'Agentes', 'Fluxos'].includes(active)) ||
    (route === 'hermes' && ['Agentes', 'Tarefas'].includes(active)) ||
    (route === 'raioxvivo' && ['Ambientes', 'Processos'].includes(active)) ||
    (route === 'sistema' && ['Mega Painel', 'Status', 'Runtime / Capabilities', 'Radar'].includes(active)) ||
    (route === 'admin' && ['Visão geral', 'Contas / Conexões'].includes(active)) ||
    (route === 'portal' && active === 'Financeiro')
  )
}
export default function ControlRoom(props) {
  const { route, active } = props
  let page
  if (route === 'geral' || route === 'visao') {
    page = <Overview {...props} />
  } else if (route === 'agent-mode' || route === 'hermes') {
    page = <AgentTeam {...props} />
  } else if (route === 'raioxvivo' || route === 'sistema') {
    page = <MonitorRoom {...props} />
  } else if (route === 'admin') {
    page = <AdminDesk {...props} />
  } else if (route === 'portal') {
    page = <FinanceDesk {...props} />
  }
  return (
    <section className="cr-root" data-control-room={route}>
      {page}
    </section>
  )
}
