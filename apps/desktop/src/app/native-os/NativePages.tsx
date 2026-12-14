import type { LucideIcon } from "lucide-react";
import {
  Activity, AlertTriangle, ArrowRight, ArrowUp, AudioLines, Bell,
  BookOpen, Check, CheckCircle2, ChevronDown, ChevronLeft, ChevronRight, Clock3,
  Columns2, Compass, Copy, CreditCard, ExternalLink, FileText, Filter,
  GitCompareArrows, Grid2X2, Headphones, Image, Info, ListChecks, MessageCircle, Mic, MicOff, Monitor, Palette,
  Pencil, Play, Plus, ScanSearch, Search, Settings2, ShieldCheck, Sparkles, Star, Ticket, UserPlus, Users, Workflow, X, Zap
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import type { CSSProperties, FormEvent, KeyboardEvent as ReactKeyboardEvent, MouseEvent as ReactMouseEvent, ReactNode } from "react";

import { CockpitBridge } from "./cockpit-bridge/CockpitBridge";
import { cockpitIds } from "./cockpit-bridge/sector-ids";
import { Button as CockpitButton } from "./cockpit-bridge/workspaces/button";
import { Card as CockpitCard } from "./cockpit-bridge/workspaces/card";
import { ConstructorPage } from "./ConstructorPage";
import { ForjaIntegrated } from './ForjaIntegrated'
import { useInfrastructureTelemetry } from "./infrastructure-telemetry-store";
import { type JarvisMicControl, JarvisParticleOrb } from "./JarvisParticleOrb";
import data from "./native-data.json";
import {
  checkpointEvidence, checkpointState, overviewReadings, readingLabel, type ReadingState, readingTime,
  readPreviewReceipt, readVerifiedCheckpoint,
} from "./overview-observations";

type EvidenceRecord = (typeof data.records)[number];
type Recipe = (typeof data.templates)[number];
type Navigate = (target: string) => void;
type OpenDesktop = () => { ready?: boolean } | undefined | Promise<{ ready?: boolean } | undefined>;
type NativeStyle = CSSProperties & Record<`--${string}`, string | number>;
type FilterKey = "window" | "monitor" | "env" | "status" | "type";
const records = data.records;
const labels: Record<string, string> = data.statuses;
const images: Partial<Record<string, (typeof data.images)[keyof typeof data.images]>> = data.images;
const byId = (id: string | undefined) => records.find(item => item.id === id);
const statusLabel = (status: string) => labels[status] || status;
const pickImage = (record: EvidenceRecord) => record.image ? images[record.image] : null;
const picturePath = (src: string) => src.startsWith("/") ? "." + src : src;
const groups = data.sections;
const makeLabel = (id: string) => groups.flatMap(g => g.items).find(([key]) => key === id)?.[1] ||
  (id === "evidencias" ? "Evidências" : "CENTRALDARK · OS");

function Status({ status }: { status: string }) {
  return <span className={"cdos-status cdos-status-" + (status || "missing")}>
    <span aria-hidden="true" />{statusLabel(status)}
  </span>;
}
function Panel({ title, icon: Icon = Info, children, className = "" }: { title: ReactNode; icon?: LucideIcon; children: ReactNode; className?: string }) {
  return <section className={"cdos-panel " + className}>
    <header className="cdos-panel-heading"><Icon size={18} aria-hidden="true" />
      <h2>{title}</h2></header>
    <div className="cdos-panel-body">{children}</div>
  </section>;
}
function Evidence({ record }: { record: EvidenceRecord | undefined }) {
  if (!record) return <p className="cdos-muted">Escolha um registro no histórico para ver os detalhes.</p>;
  const image = pickImage(record);
  return <article className="cdos-evidence">
    <span className="cdos-eyebrow">{record.basis || record.type}</span>
    <h3>{record.title}</h3>
    <Status status={record.status} />
    {image && <a href={image.url || picturePath(image.src)} target="_blank" rel="noreferrer">
      <img src={picturePath(image.src)} alt={image.alt} />
      <span className="cdos-image-caption"><Image size={14} /> {image.caption}</span>
    </a>}
    <p>{record.body}</p>
    {record.missing && <p className="cdos-muted">{record.missing}</p>}
    <small className="cdos-muted">{[record.env, record.monitor, record.file].filter(Boolean).join(" · ")}</small>
    {!!record.links?.length && <div className="cdos-source-links">
      {record.links.map(([label, url], i) => <a key={i} href={url} target="_blank" rel="noreferrer">
        {label} <ExternalLink size={12} /></a>)}
    </div>}
  </article>;
}
function Steps({ full = false, onNavigate }: { full?: boolean; onNavigate: Navigate }) {
  return <div className="cdos-steps">
    {data.nextSteps.slice(0, full ? undefined : 3).map(([title, detail], index) =>
      <div className="cdos-step" key={title}>
        <span className="cdos-step-number">{String(index + 1).padStart(2, "0")}</span>
        <div><strong>{title}</strong><p>{detail}</p></div>
      </div>)}
    {!full && <button className="cdos-text-button" onClick={() => onNavigate("queue")}>
      Ver todos os passos <ArrowRight size={15} /></button>}
  </div>;
}

const previewReceipt = import.meta.env.DEV ? readPreviewReceipt(import.meta.env.VITE_CENTRALDARK_REVIEW_RECEIPT) : undefined;
const previewCheckpoint = import.meta.env.DEV ? readVerifiedCheckpoint(import.meta.env.VITE_CENTRALDARK_CHECKPOINT_STATUS) : undefined;

function ReadingStatus({ state }: { state: ReadingState }) {
  const tone = state === "confirmed" ? "proven" : "missing";

  return <span className={"cdos-status cdos-status-" + tone}>
    <span aria-hidden="true" />{readingLabel[state]}
  </span>;
}

const fields: ReadonlyArray<readonly [FilterKey, string]> = [["window", "Janela"], ["monitor", "Monitor"],
    ["env", "Onde"], ["status", "Situação"], ["type", "Tipo"]];

function OverviewMissionSources({ activeCheckpoint, checkpoint, checkpointReading, review }: {
  activeCheckpoint: ReturnType<typeof readVerifiedCheckpoint>;
  checkpoint: ReturnType<typeof readVerifiedCheckpoint>;
  checkpointReading: ReadingState;
  review: ReturnType<typeof readPreviewReceipt>;
}) {
  return <>
    <div className="cdos-source-links">
        <a href={checkpointEvidence} rel="noreferrer" target="_blank">Fonte do checkpoint <ExternalLink size={12} /></a>
        {review && <a href={"https://github.com/ServerVpss/CentralDark/commit/" + review.head} rel="noreferrer" target="_blank">Revisão verificada <ExternalLink size={12} /></a>}
      </div>
      {!activeCheckpoint && <p>Checkpoint {readingLabel[checkpointReading].toLowerCase()}{checkpoint && " · " + readingTime(checkpoint.at)}.</p>}
      {checkpoint && <small>Recibo <code>{checkpoint.receipt_sha256}</code></small>}
  </>;
}

function OverviewMission({ now, pending, reviewState }: {
  now: number;
  pending: ReturnType<typeof overviewReadings>;
  reviewState: ReadingState;
}) {
  const checkpoint = previewCheckpoint;
  const checkpointReading = checkpointState(checkpoint, now);
  const activeCheckpoint = checkpointReading === "confirmed" ? checkpoint : undefined;
  const review = reviewState === "missing" ? undefined : previewReceipt;
  const reviewMatchesMission = !activeCheckpoint || review?.mission === activeCheckpoint.mission;
  return (<section aria-label="Missão atual" className="cdos-panel cdos-mission">
      <div className="cdos-mission-head"><span className="cdos-eyebrow">MISSÃO ATUAL</span>
        <ReadingStatus state={activeCheckpoint ? "confirmed" : review?.mission ? reviewState : checkpointReading} />
      </div>
      <h2>{activeCheckpoint?.mission || review?.mission || "Missão atual indisponível"}</h2>
      {activeCheckpoint?.intent && <p>{activeCheckpoint.intent}</p>}
      <div className="cdos-info-grid">
        <div><small>Responsável</small><strong>{(reviewMatchesMission ? review?.writer : undefined) ?? "Sem responsável verificado"}</strong></div>
        <div><small>Último verde</small><strong>{activeCheckpoint?.last_step ?? (review ? "HEAD da bancada verificado" : "Sem último PASS verificável")}</strong></div>
        <div><small>Próximo cursor</small><strong>{activeCheckpoint?.next_cursor ?? (review?.mission ? "Revisar a Visão geral na prévia" : "Consultar o checkpoint canônico")}</strong></div>
        <div><small>FIXED_POINT</small><strong>PENDENTE · sem recibo de fechamento</strong></div>
        <div><small>Bloqueios de leitura</small><strong>{pending.length ? pending.map(row => row.name).join(" · ") : "Nenhum na visão atual"}</strong></div>
        <div><small>Fonte e horário</small><strong>{activeCheckpoint ? activeCheckpoint.owner : review ? "Bancada · Git e escopo desta revisão" : "Checkpoint canônico"} · {readingTime(activeCheckpoint?.at ?? review?.at ?? checkpoint?.at)}</strong></div>
      </div>
      <OverviewMissionSources activeCheckpoint={activeCheckpoint} checkpoint={checkpoint} checkpointReading={checkpointReading} review={review} />
    </section>);
}

function Overview({ onNavigate }: { onNavigate: Navigate }) {
  const [filters, setFilters] = useState<Partial<Record<FilterKey, string>>>({});
  const [selected, setSelected] = useState("current");
  const [readingFilter, setReadingFilter] = useState<ReadingState | "">("");
  const grid = useRef<HTMLDivElement>(null);
  const hasNativeTelemetry = typeof window.hermesDesktop?.getInfrastructureTelemetry === "function";
  const { data: telemetry } = useInfrastructureTelemetry(hasNativeTelemetry);
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 5000);

    return () => window.clearInterval(timer);
  }, []);
  const readings = overviewReadings(hasNativeTelemetry ? telemetry : null, now, previewReceipt);
  const pending = readings.filter(row => row.state !== "confirmed");
  const shown = readingFilter ? readings.filter(row => row.state === readingFilter) : readings;

  const filtered = useMemo(() => records.filter(record =>
    fields.every(([key]) => !filters[key] || record[key] === filters[key])), [filters]);

  const active = filtered.some(r => r.id === selected) ? selected : filtered[0]?.id;

  return <div className="cdos-stack">
    <div className="cdos-intro">
      <div><h1>Visão geral</h1><p>Continuidade da missão, estado das frentes e histórico de evidências.</p></div>
    </div>
    <OverviewMission now={now} pending={pending} reviewState={readings[0].state} />
    <div aria-label="Esperado e observado" ref={grid} tabIndex={-1}>
      <Panel icon={Columns2} title="Esperado e observado">
        <label className="cdos-register-filter">Situação da leitura
          <select onChange={event => setReadingFilter(event.target.value as ReadingState | "")} value={readingFilter}>
            <option value="">Todas</option>
            {Object.entries(readingLabel).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
          </select>
        </label>
        <div className="cdos-table-wrap">
          <table><thead><tr><th>Frente</th><th>Esperado</th><th>Observado</th><th>Situação</th><th>Fonte e horário</th></tr></thead>
            <tbody>{shown.map(row => <tr key={row.name}>
              <th scope="row">{row.name}</th>
              <td>{row.expected}</td><td>{row.observed}</td><td><ReadingStatus state={row.state} /></td>
              <td>{row.link ? <a href={row.link} rel="noreferrer" target="_blank">{row.source}</a> : row.source}
                <br /><small>{readingTime(row.at)}</small></td>
            </tr>)}</tbody>
          </table>
          {!shown.length && <p>Nenhuma frente nesta situação.</p>}
        </div>
      </Panel>
    </div>
    <div className="cdos-intro">
      <div><h2>Histórico de instalação e telas</h2><p>Registros arquivados da Casa e do Code-OSS.</p></div>
      <div className="cdos-snapshot"><small>REGISTROS ATÉ</small><strong>08 NOV 2026 · BRT</strong></div>
    </div>
    <div className="cdos-overview-grid">
      <div className="cdos-stack">
        <section className="cdos-panel cdos-mission">
          <div className="cdos-mission-head"><span className="cdos-eyebrow">TAREFA REGISTRADA</span><Status status="missing" /></div>
          <h2>Conferir o Code-OSS na Casa</h2>
          <p>Falta confirmar quais janelas estão abertas e em que etapa está a instalação.</p>
          <div className="cdos-info-grid">
            <div><small>Instalador</small><strong>Registro anterior a conferir</strong></div>
            <div><small>Ambiente</small><strong>Casa · Windows</strong></div>
          </div>
        </section>
        <Panel icon={Filter} title="Filtros">
          <div className="cdos-filter-grid">
            {fields.map(([key, label]) => <label key={key}>{label}
              <select onChange={e => setFilters(previous => ({ ...previous, [key]: e.target.value }))} value={filters[key] || ""}>
                <option value="">Todos</option>
                {[...new Set(records.map(r => r[key]).filter((value): value is string => typeof value === "string" && value.length > 0))].sort((a, b) => a.localeCompare(b, "pt-BR")).map(value =>
                  <option key={value} value={value}>{key === "status" ? statusLabel(value) : value}</option>)}
              </select></label>)}
          </div>
          <button className="cdos-text-button" onClick={() => setFilters({})}>Limpar filtros</button>
        </Panel>
        <Panel icon={Clock3} title={"Histórico · " + filtered.length + " registros"}>
          <div className="cdos-timeline">
            {filtered.map((record, index) => <button aria-pressed={active === record.id} className={"cdos-event " + (active === record.id ? "cdos-selected" : "")}
              key={record.id} onClick={() => setSelected(record.id)}>
              <span>{record.date}<small>{record.time}</small></span>
              <span aria-hidden="true"
                className={"cdos-timeline-dot cdos-signal-" + (record.status || "missing")}
                style={{ "--cdos-pulse-delay": String(-(index % 6) * 0.7) + "s" } as NativeStyle} />
              <span className="cdos-event-text"><strong>{record.title}</strong><small>{record.detail}</small></span>
              <Status status={record.status} />
            </button>)}
            {!filtered.length && <p>Nenhum registro corresponde aos filtros.</p>}
          </div>
        </Panel>
      </div>
      <div className="cdos-stack">
        <Panel icon={FileText} title="Detalhes do registro"><Evidence record={byId(active)} /></Panel>
        <Panel icon={Columns2} title="Onde verificar">
          <div className="cdos-place-grid">
            {["Casa · Windows", "VM · openKylin", "GitHub · main"].map(place =>
              <button key={place} onClick={() => setFilters(prev => ({ ...prev, env: place }))}>
                <strong>{place.split(" · ")[0]}</strong><small>{place.split(" · ")[1]}</small>
              </button>)}
          </div>
        </Panel>
        <Panel icon={ListChecks} title="Pendências da leitura">
          {pending.length ? <ul>{pending.map(row => <li key={row.name}><strong>{row.name}</strong> · {readingLabel[row.state]}</li>)}</ul>
            : <p>Todas as frentes desta visão têm leitura atual.</p>}
          {pending.length > 0 && <button className="cdos-text-button" onClick={() => {
            setReadingFilter("");
            grid.current?.focus({ preventScroll: true });
            grid.current?.scrollIntoView({ block: "start" });
          }} type="button">Conferir fontes e pendências</button>}
          <button className="cdos-text-button" onClick={() => onNavigate("queue")} type="button">Ver pendências do histórico</button>
        </Panel>
      </div>
    </div>
  </div>;
}

function RecordCard({ record, subtitle }: { record: EvidenceRecord | undefined; subtitle: ReactNode }) {
  return <div className="cdos-compare-card">
    <span className="cdos-eyebrow">{subtitle}</span>
    <Evidence record={record} />
  </div>;
}
function Compare() {
  const [first, setFirst] = useState("launch");
  const [second, setSecond] = useState("current");
  const before = byId(first), after = byId(second);
  const delta = first === second ? "As duas colunas exibem o mesmo registro." :
    first === "launch" && second === "current" ?
    "A imagem anterior mostra a tela inicial do Electron. Falta uma imagem recente do mesmo monitor para comparar." :
    "Os registros mostram coisas diferentes. Confira o que aparece em cada um e quando foi registrado.";
  const options = records.map(r => <option key={r.id} value={r.id}>{r.title}</option>);
  return <div className="cdos-stack">
    <Panel title="Antes e agora" icon={Columns2}>
      <div className="cdos-two-selects">
        <label>Antes<select value={first} onChange={e => setFirst(e.target.value)}>{options}</select></label>
        <label>Agora ou outro registro<select value={second} onChange={e => setSecond(e.target.value)}>{options}</select></label>
      </div>
      <div className="cdos-pair">
        <RecordCard record={before} subtitle="Primeiro registro" />
        <RecordCard record={after} subtitle="Segundo registro" />
      </div>
      <p className="cdos-note">{delta}</p>
    </Panel>
    <Panel title="Monitores da Casa" icon={Columns2}>
      <div className="cdos-pair">
        <RecordCard record={byId("monitor")} subtitle="Direita · monitor 1 · registro anterior" />
        <RecordCard record={byId("upper")} subtitle="Monitor de cima · a verificar" />
      </div>
      <p className="cdos-note">Faltam imagens recentes dos dois monitores. Ainda não sabemos em qual deles o instalador apareceu.</p>
    </Panel>
    <Panel title="Casa, openKylin e GitHub" icon={Columns2}>
      <div className="cdos-table-wrap"><table><thead><tr><th>Onde</th><th>O que sabemos</th><th>O que falta conferir</th></tr></thead>
        <tbody><tr><td>Casa · Windows</td><td>Imagens anteriores do Electron.</td><td>Janelas abertas e versão atual.</td></tr>
        <tr><td>VM · openKylin</td><td>Sem imagem recente confirmada.</td><td>Versão do projeto.</td></tr>
        <tr><td>GitHub · main</td><td>Arquivos e histórico registrados.</td><td>Comparação com a Casa.</td></tr></tbody></table></div>
    </Panel>
  </div>;
}

function Registers() {
  const types = ["Todos", "Descoberta", "Correção", "Pendência", "Hipótese"];
  const [kind, setKind] = useState("Todos");
  return <Panel title="Descobertas, correções e pendências" icon={FileText}>
    <label className="cdos-register-filter">Tipo de registro
      <select value={kind} onChange={e => setKind(e.target.value)}>
        {types.map(type => <option key={type}>{type}</option>)}</select></label>
    <div className="cdos-record-list">
      {records.filter(record => kind === "Todos" || record.type === kind).map(record =>
        <article key={record.id}>
          <span className="cdos-eyebrow">{record.type} · {record.basis}</span>
          <h3>{record.title}</h3><p>{record.body}</p><Status status={record.status} />
        </article>)}
    </div>
  </Panel>;
}
// ROV MICHELIN — native React adaptation of the in-panel gallery in CENTRALDARK-OS.html.
// All recipe names, descriptions, colors and content come from the original source data.
const ROV_GROUPS = [
  { key: "all", label: "Todos", Icon: Grid2X2 },
  { key: "navegar", label: "Navegar", Icon: Compass },
  { key: "orquestração", label: "Orquestração", Icon: Workflow },
  { key: "auditoria", label: "Auditoria", Icon: ScanSearch },
  { key: "reconciliação", label: "Reconciliação", Icon: GitCompareArrows },
  { key: "runtime", label: "Runtime e interface", Icon: Activity },
  { key: "fechamento", label: "Fechamento", Icon: ShieldCheck }
];
const ROV_NAVIGATES = (item: Recipe) => Number(item.index) >= 12 && Number(item.index) <= 20;

function Library() {
  const [category, setCategory] = useState("all");
  const [search, setSearch] = useState("");
  const [opened, setOpened] = useState<Recipe | null>(null);
  const [toast, setToast] = useState("");
  const searchRef = useRef<HTMLInputElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const openerRef = useRef<HTMLButtonElement>(null);
  const toastTimer = useRef<number | null>(null);

  const recipes = data.templates;
  const filtered = useMemo(() => {
    const term = search.trim().toLocaleLowerCase("pt-BR");
    return recipes.filter(item => {
      const inCategory = category === "all" || item.category === category ||
        (category === "navegar" && ROV_NAVIGATES(item));
      if (!inCategory) return false;
      if (!term) return true;
      return [item.title, item.kind, item.file, item.summary, item.content]
        .join(" ").toLocaleLowerCase("pt-BR").includes(term);
    });
  }, [category, search, recipes]);

  const openRecipe = (recipe: Recipe, event: ReactMouseEvent<HTMLButtonElement>) => {
    openerRef.current = event.currentTarget;
    setToast("");
    setOpened(recipe);
  };

  const closeRecipe = () => {
    setOpened(null);
    window.requestAnimationFrame(() => openerRef.current?.focus());
  };

  useEffect(() => {
    if (opened) closeRef.current?.focus();
  }, [opened]);

  useEffect(() => {
    const onKeydown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && opened) {
        event.preventDefault();
        closeRecipe();
        return;
      }
      if (event.key !== "/" || opened || event.ctrlKey || event.metaKey ||
          event.altKey || (event.target instanceof Element && event.target.closest("input, textarea, select, [contenteditable]"))) return;
      event.preventDefault();
      searchRef.current?.focus();
    };
    document.addEventListener("keydown", onKeydown);
    return () => document.removeEventListener("keydown", onKeydown);
  }, [opened]);

  useEffect(() => () => {
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
  }, []);

  const copyRecipe = async () => {
    if (!opened?.content) return;
    let copied = false;
    try {
      await navigator.clipboard.writeText(opened.content);
      copied = true;
    } catch {
      const area = document.createElement("textarea");
      area.value = opened.content;
      area.style.cssText = "position:fixed;opacity:0;pointer-events:none";
      document.body.appendChild(area);
      try { area.select(); copied = document.execCommand("copy"); }
      finally { area.remove(); }
    }
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    setToast(copied ? "Template copiado." : "Não foi possível copiar. Selecione o texto da receita.");
    toastTimer.current = window.setTimeout(() => setToast(""), 2500);
  };

  return <section className="cdos-rov" aria-label="Biblioteca de receitas operacionais verificáveis">
    <nav className="cdos-rov-categories" role="group" aria-label="Categorias de receitas">
      {ROV_GROUPS.map(({ key, label, Icon }) => {
        const count = key === "all" ? recipes.length
          : recipes.filter(item => key === "navegar" ? ROV_NAVIGATES(item) : item.category === key).length;
        return <button key={key} type="button" aria-pressed={category === key}
          className="cdos-rov-filter" onClick={() => setCategory(key)}>
          <span className="cdos-rov-filter-icon"><Icon size={15} strokeWidth={1.8} aria-hidden="true" /></span>
          <span>{label}</span><span className="cdos-rov-filter-count">{count}</span>
        </button>;
      })}
    </nav>

    <header className="cdos-rov-hero">
      <span className="cdos-rov-eyebrow"><Sparkles size={14} aria-hidden="true" /> Receitas operacionais verificáveis</span>
      <h1>Comandos claros.<br /><em>Prova real.</em></h1>
      <p>Encontre, entenda e copie o template certo. O modelo forte cria a receita.
        O executor segue o escopo. O recibo fecha o ciclo.</p>
      <div className="cdos-rov-meta">
        <span><strong>{recipes.length}</strong> templates</span>
        <span><strong>0</strong> dependências externas</span>
        <span>PASS <b>≠</b> comando iniciado</span>
      </div>
    </header>

    <section className="cdos-rov-workspace" aria-label="Biblioteca de templates">
      <div className="cdos-rov-toolbar">
        <label className="cdos-rov-search-wrap">
          <Search size={19} aria-hidden="true" />
          <input ref={searchRef} type="search" aria-label="Buscar receitas"
            placeholder="Buscar por nome, uso ou arquivo..." value={search}
            onChange={event => setSearch(event.target.value)}
            autoComplete="off" />
          <kbd>/</kbd>
        </label>
        <span className="cdos-rov-result" role="status">
          {filtered.length} {filtered.length === 1 ? "receita visível" : "receitas visíveis"}
        </span>
      </div>

      <div className="cdos-rov-grid">
        {filtered.map((item, i) =>
          <article className="cdos-rov-card" key={item.file}
            style={{ "--rov-accent": item.accent, "--rov-order": i } as NativeStyle}>
            <div className="cdos-rov-card-top">
              <span className="cdos-rov-card-index">{item.index} / ROV</span>
              <span className="cdos-rov-kind">{item.kind}</span>
            </div>
            <h2>{item.title}</h2>
            <p>{item.summary}</p>
            <div className="cdos-rov-card-bottom">
              <span className="cdos-rov-filename" title={item.file}>{item.file}</span>
              <button type="button" onClick={event => openRecipe(item, event)}>
                Abrir e copiar <ArrowRight size={14} aria-hidden="true" />
              </button>
            </div>
          </article>)}
      </div>
      {!filtered.length && <div className="cdos-rov-empty">
        Nenhum template corresponde à busca atual.
        <button type="button" onClick={() => { setSearch(""); setCategory("all"); searchRef.current?.focus(); }}>
          Limpar filtros
        </button>
      </div>}
    </section>

    <footer className="cdos-rov-footer">
      <BookOpen size={14} aria-hidden="true" />
      <span>Local · sem dependência externa</span>
      <span>Owner: <strong>ROV</strong> · prova obrigatória</span>
    </footer>

    {opened && <div className="cdos-rov-backdrop" onMouseDown={event => {
      if (event.target === event.currentTarget) closeRecipe();
    }}>
      <section className="cdos-rov-dialog" role="dialog" aria-modal="true"
        aria-labelledby="cdos-rov-modal-title">
        <header className="cdos-rov-dialog-header">
          <div>
            <span className="cdos-rov-dialog-label">
              {opened.index} / {opened.kind} · {opened.file}
            </span>
            <h2 id="cdos-rov-modal-title">{opened.title}</h2>
          </div>
          <div className="cdos-rov-dialog-actions">
            <button type="button" className="cdos-rov-primary" onClick={copyRecipe}>
              <Copy size={16} aria-hidden="true" /> Copiar template
            </button>
            <button type="button" ref={closeRef} onClick={closeRecipe}>
              <X size={17} aria-hidden="true" /> Fechar
            </button>
          </div>
        </header>
        <div className="cdos-rov-dialog-body">
          <pre>{opened.content || "Conteúdo não encontrado."}</pre>
        </div>
      </section>
    </div>}
    {toast && <div className="cdos-rov-toast" role="status">{toast}</div>}
  </section>;
}

// CENTRALDARK · OS — Chat compositor, faithful React port of the original HTML.
// Presentation-only controls do not change system permissions or start recording.
const CHAT_INTELLIGENCE = ["Instantânea", "Média", "Alta"];
const CHAT_APPROVALS = [
  { name: "Solicitar aprovação", description: "Sempre pedir aprovação para editar arquivos externos e usar a internet", Icon: ShieldCheck },
  { name: "Aprovar por mim", description: "Solicitar aprovação apenas para ações detectadas como potencialmente inseguras", Icon: CheckCircle2 },
  { name: "Acesso completo", description: "Acesso irrestrito à internet e a qualquer arquivo no seu computador", Icon: AlertTriangle },
  { name: "Personalizado", description: "Usa as permissões definidas em config.toml", Icon: Settings2 }
];

function Chat({ openDesktop }: { openDesktop: OpenDesktop }) {
  const [value, setValue] = useState("");
  const [messages, setMessages] = useState<Array<{ role: string; content: string }>>([]);
  const [mode, setMode] = useState("Instantânea");
  const [approval, setApproval] = useState("Personalizado");
  const [menu, setMenu] = useState<"approval" | "intelligence" | null>(null);
  const [hint, setHint] = useState("");
  const [launchState, setLaunchState] = useState("");
  const [audioSettingsOpen, setAudioSettingsOpen] = useState(false);
  const jarvisControl = useRef<JarvisMicControl>(null);
  const [jarvisMic, setJarvisMic] = useState({ active: false, busy: false, error: "" });
  const onAudioSettings = () => setAudioSettingsOpen(open => !open);
  const onVoiceToggle = () => void jarvisControl.current?.toggleMicrophone();
  const composerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  useEffect(() => {
    if (!menu) return undefined;
    const closeOutside = (event: PointerEvent) => {
      if (!(event.target instanceof Node && composerRef.current?.contains(event.target))) setMenu(null);
    };
    const closeEscape = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      event.stopPropagation();
      setMenu(null);
    };
    document.addEventListener("pointerdown", closeOutside);
    document.addEventListener("keydown", closeEscape);
    return () => {
      document.removeEventListener("pointerdown", closeOutside);
      document.removeEventListener("keydown", closeEscape);
    };
  }, [menu]);

  const submitLocal = (event?: FormEvent<HTMLFormElement>) => {
    event?.preventDefault();
    const message = value.trim();
    if (!message) {
      setHint("Voz não conectada a este painel.");
      return;
    }
    setMessages(previous => [...previous, { role: "Você", content: message }]);
    setValue("");
    setHint("Mensagem registrada nesta conversa local. Não foi enviada ao Hermes.");
    inputRef.current?.focus();
  };

  const keyComposer = (event: ReactKeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault();
      submitLocal();
    }
  };

  const launch = async () => {
    try {
      const result = await openDesktop();
      setLaunchState(result?.ready
        ? "CENTRALDARK · OS aberto."
        : "Abertura solicitada no aplicativo existente.");
    } catch (error) {
      setLaunchState((error instanceof Error ? error.message : "") || "Não foi possível abrir o sistema.");
    }
  };

  return <section className="cdos-chat" data-cdos-conversation="halo" aria-label="Conversa CENTRALDARK · OS">
    <div className="cdos-chat-hero">
      <span className="cdos-eyebrow">CENTRALDARK · CONVERSA</span>
      <h1>Como posso ajudar?</h1>
      <p>Converse com a CentralDark · OS.</p>
    </div>

    <div className="cdos-chat-messages" role="log" aria-live="polite" aria-label="Mensagens da conversa">
      {messages.map((message, index) =>
        <article key={index} className="cdos-chat-bubble">
          <strong>{message.role}</strong>
          <p>{message.content}</p>
        </article>)}
    </div>

    <div className="cdos-chat-bottom-row">
    <div className="cdos-chat-bottom" ref={composerRef}>
      <form className="cdos-chat-compose" onSubmit={submitLocal}>
        <textarea ref={inputRef} aria-label="Sua mensagem"
          placeholder="Escreva uma mensagem..." value={value} rows={3}
          onChange={event => { setValue(event.target.value); setHint(""); }}
          onKeyDown={keyComposer} />
        <div className="cdos-chat-toolbar">
          <div className="cdos-chat-approval">
            <button type="button" className="cdos-chat-approval-trigger"
              title="Como as ações devem ser aprovadas"
              aria-haspopup="menu" aria-expanded={menu === "approval"}
              onClick={() => setMenu(previous => previous === "approval" ? null : "approval")}>
              <ShieldCheck size={17} aria-hidden="true" />
              <span className="cdos-chat-approval-label">{approval}</span>
              <ChevronDown size={15} aria-hidden="true" />
            </button>
            {menu === "approval" && <div role="menu" className="cdos-chat-approval-menu"
                aria-label="Como as ações são aprovadas">
              <div className="cdos-chat-menu-title">Como as ações devem ser aprovadas?</div>
              {CHAT_APPROVALS.map(item => {
                const Icon = item.Icon;
                return <button key={item.name} type="button" role="menuitemradio"
                  aria-checked={approval === item.name}
                  className={item.name === "Acesso completo" ? "cdos-approval-unrestricted" : ""}
                  onClick={() => {
                    setApproval(item.name);
                    setMenu(null);
                    setHint("Modo selecionado nesta interface; nenhuma permissão real foi alterada.");
                  }}>
                  <Icon size={19} aria-hidden="true" className="cdos-approval-option-icon" />
                  <span className="cdos-approval-option-copy">
                    <strong>{item.name}</strong>
                    <small>{item.description}</small>
                  </span>
                  {approval === item.name && <Check size={17} aria-hidden="true" className="cdos-chat-check" />}
                </button>;
              })}
            </div>}
          </div>

          <div className="cdos-chat-actions">
            <div className="cdos-chat-intelligence">
              <button type="button" className="cdos-chat-intelligence-trigger"
                aria-haspopup="menu" aria-expanded={menu === "intelligence"}
                onClick={() => setMenu(previous => previous === "intelligence" ? null : "intelligence")}>
                Inteligência · <strong>{mode}</strong>
                <ChevronDown size={14} aria-hidden="true" />
              </button>
              {menu === "intelligence" && <div role="menu"
                  aria-label="Escolher nível de inteligência" className="cdos-chat-intelligence-menu">
                <div className="cdos-chat-menu-title">Inteligência</div>
                {CHAT_INTELLIGENCE.map(option =>
                  <button type="button" role="menuitemradio" key={option}
                    aria-checked={mode === option}
                    onClick={() => {
                      setMode(option);
                      setMenu(null);
                      setHint("Nível de inteligência selecionado nesta interface.");
                    }}>
                    <span>{option}</span>
                    {mode === option && <Check size={16} aria-hidden="true" className="cdos-chat-check" />}
                  </button>)}
                <div className="cdos-chat-menu-divider" />
                <div className="cdos-chat-menu-title">Modelos internos</div>
                <div className="cdos-chat-model-managed">Gerenciados pelo Hermes</div>
              </div>}
            </div>
            <button type="button" className="cdos-chat-icon-btn"
              aria-label="Microfone" title="Configurações de áudio do Jarvis"
              aria-expanded={audioSettingsOpen}
              onClick={onAudioSettings || (() => setHint("Microfone não conectado. Nenhum áudio foi capturado."))}>
              <Mic size={19} aria-hidden="true" />
            </button>
            <button type={value.trim() ? "submit" : "button"}
              className={"cdos-chat-send" + (value.trim() ? " has-text" : "")}
              aria-label={value.trim() ? "Adicionar mensagem local" : jarvisMic?.active ? "Desligar microfone do Jarvis" : "Ligar microfone do Jarvis"}
              title={value.trim() ? "Adicionar mensagem local" : jarvisMic?.active ? "Desligar Jarvis (captura local)" : "Ligar Jarvis (captura local)"}
              aria-pressed={!value.trim() ? Boolean(jarvisMic?.active) : undefined}
              disabled={!value.trim() && Boolean(jarvisMic?.busy)}
              onClick={!value.trim() ? (onVoiceToggle || (() => setHint("Voz não conectada. Nenhuma gravação iniciada."))) : undefined}>
              {value.trim() ? <ArrowUp size={19} aria-hidden="true" /> : jarvisMic?.active ?
                <MicOff size={20} aria-hidden="true" /> : <AudioLines size={20} aria-hidden="true" />}
            </button>
          </div>
        </div>
        {hint && <div className="cdos-chat-hint" role="status">{hint}</div>}
      </form>
      <div className="cdos-chat-caption">
        <span role="status">{jarvisMic?.busy ? "Aguardando permissão do microfone do Jarvis." : jarvisMic?.active ? "Jarvis ouvindo neste dispositivo · sem envio ao Hermes." : jarvisMic?.error ? jarvisMic.error : "Mensagens locais; nenhuma permissão, gravação ou envio real."}</span>
        <button type="button" className="cdos-chat-open-agent" onClick={launch}>
          Abrir CENTRALDARK · OS <ExternalLink size={13} aria-hidden="true" />
        </button>
      </div>
      {launchState && <small className="cdos-chat-launch-state" role="status">{launchState}</small>}
    </div>
    <aside className="remote-orb-area" aria-label="Orbe e configurações de áudio">
      <JarvisParticleOrb size={175} interactive showSettings={audioSettingsOpen} controlRef={jarvisControl} onMicStateChange={setJarvisMic} />
    </aside>
    </div>
  </section>;
}
const byCapability: Partial<Record<string, Array<[string, string]>>> = {
  hermes: [["Hermes", "Executor do sistema único"], ["Delegação", "Subagentes e terminais"], ["Provas", "Execução depende de readback real"]],
  evidencias: [["GOAL / RECEIPT", "Definir objetivo, executar, verificar e registrar"], ["Prova", "SHA, logs e readback quando existentes"], ["Estado", "Verificações devem possuir comprovantes"]],
  sistema: [["Casa · VPS · VM", "Ambientes conhecidos"], ["MCP / Hermes", "Estado não consultado nesta seção"], ["Sinal", "EVIDÊNCIA FALTANTE"]],
  goals: [["GOAL ROV", "Objetivo com critérios de aceite"], ["Hermes", "Executa somente quando autorizado"], ["FIXED_POINT", "Somente com contraprova"]],
  forja: [["Forja", "Owner existente da CentralDark"], ["Inventário", "Reutilizar centraldark-inventory-reconcile.sh"], ["Promoção", "Somente depois de validar gates"]]
};
function UnigramCapability() {
  const [launch, setLaunch] = useState("IDLE");
  const open = async () => {
    const bridge = window.hermesDesktop?.openCentralDarkUnigram;
    if (!bridge) { setLaunch("UNAVAILABLE"); return; }
    setLaunch("PENDING");
    try { setLaunch((await bridge()).status); } catch { setLaunch("ERROR"); }
  };
  const message = launch === "REQUESTED" ? "Abertura solicitada; a janela original permanece separada e ainda exige confirmação visual."
    : launch === "PENDING" ? "Solicitando ao Windows…" : launch === "UNAVAILABLE" ? "Requer o Harness Electron no Windows."
      : launch === "ERROR" ? "Abertura não confirmada." : "Nenhuma mensagem, conta ou sessão do Unigram é lida pelo Harness.";
  return <div className="cdos-stack">
    <div className="cdos-capability-head"><span className="cdos-eyebrow">MENSAGENS E ARQUIVOS</span>
      <h1>Unigram (original)</h1><p>Aplicativo MSIX original, coordenado pela ponte nativa existente.</p></div>
    <Panel title="Janela nativa" icon={MessageCircle}><div className="cdos-capability-grid">
      <article><strong>Perfil preservado</strong><small>Não cria cliente MTProto, nem lê mensagens ou contatos.</small></article>
      <article><strong>Integração reversível</strong><small>A janela continua externa; retornar ao Harness não encerra o Unigram.</small></article>
    </div><button type="button" className="cdos-text-button" disabled={launch === "PENDING"} onClick={() => void open()}>
      {launch === "PENDING" ? "Solicitando…" : "Abrir Unigram original"} <ExternalLink size={15}/></button><p className="cdos-muted" role="status">{message}</p></Panel>
  </div>;
}
function Capability({ id }: { id: string }) {
  if (id === "unigram") return <UnigramCapability />;
  const title = makeLabel(id);
  const rows = byCapability[id] || byCapability[id === "raioxvivo" ? "sistema" :
    ["recibos"].includes(id) ? "evidencias" : id === "forja-inventario" ? "forja" : "unknown"] ||
    [["Identidade", "Owner original do Cockpit preservado"], ["Capacidade", "Tela de navegação do sistema"], ["Verificação", "Nenhuma operação executada nesta seção"]];
  return <div className="cdos-stack">
    <div className="cdos-capability-head"><span className="cdos-eyebrow">CENTRALDARK · INSTINTO SUPERIOR</span>
      <h1>{title}</h1><p>Capacidade do Cockpit incorporada à navegação do sistema.</p></div>
    <Panel title={title} icon={Sparkles}><div className="cdos-capability-grid">
      {rows.map(([heading, description]) => <article key={heading}><strong>{heading}</strong><small>{description}</small></article>)}
    </div></Panel>
  </div>;
}

/** Reference Cockpit toolbar mounted in the existing native page header. */
function NativeTopTools({ onNavigate, accent, onAccent }: { onNavigate: Navigate; accent: string; onAccent: (skin: string) => void }) {
  const [open, setOpen] = useState<"search" | "notifications" | "palette" | "account" | null>(null);
  const [query, setQuery] = useState("");
  const rootRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const shortcut = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && String(event.key).toLowerCase() === "k") {
        event.preventDefault();
        setQuery("");
        setOpen("search");
      } else if (event.key === "Escape") setOpen(null);
    };
    window.addEventListener("keydown", shortcut, true);
    return () => window.removeEventListener("keydown", shortcut, true);
  }, []);
  useEffect(() => {
    if (!open) return undefined;
    const outside = (event: PointerEvent) => {
      if (!(event.target instanceof Node && rootRef.current?.contains(event.target))) setOpen(null);
    };
    document.addEventListener("pointerdown", outside);
    return () => document.removeEventListener("pointerdown", outside);
  }, [open]);
  const toggle = (name: NonNullable<typeof open>) => { setQuery(""); setOpen(current => current === name ? null : name); };
  const routes = data.sections.flatMap(group => group.items || [])
    .filter(([id, label], i, all) => all.findIndex(item => item[0] === id) === i)
    .filter(([id, label]) => (id + " " + label).toLocaleLowerCase("pt-BR")
      .includes(query.toLocaleLowerCase("pt-BR"))).slice(0, 9);
  const navigateTo = (id: string) => { setOpen(null); onNavigate(id === "hermes" ? "hermes" : "cd:" + id); };
  return <div className="cdos-top-tools" ref={rootRef}>
    <CockpitButton type="button" variant="ghost" size="sm" className="cdos-top-search command-trigger" aria-label="Buscar páginas" aria-keyshortcuts="Control+K"
      aria-expanded={open === "search"} onClick={() => toggle("search")}>
      <Search /> <span>Buscar</span> <kbd>Ctrl K</kbd>
    </CockpitButton>
    <CockpitButton type="button" variant="ghost" size="icon" className="cdos-top-icon" aria-label="Notificações locais"
      title="Notificações" aria-expanded={open === "notifications"} onClick={() => toggle("notifications")}>
      <Bell />
    </CockpitButton>
    <CockpitButton type="button" variant="ghost" size="icon" className="cdos-top-icon" aria-label="Escolher cores do Cockpit"
      title="Cores e aparência" aria-expanded={open === "palette"} onClick={() => toggle("palette")}>
      <Palette />
    </CockpitButton>
    <button type="button" className="cdos-top-avatar" aria-label="Conta CentralDark"
      aria-expanded={open === "account"} onClick={() => toggle("account")}>CD</button>
    {open && <div className="cdos-top-flyout" role="dialog" aria-label={
      open === "search" ? "Buscar páginas" : open === "notifications" ? "Notificações locais" :
      open === "palette" ? "Escolher cores" : "Conta CentralDark"}>
      {open === "search" && <>
        <label className="cdos-top-searchbox"><Search size={15}/>
          <input autoFocus value={query} onChange={event => setQuery(event.target.value)}
            placeholder="Buscar páginas do Harness..." aria-label="Buscar páginas"/>
        </label>
        <div className="cdos-top-results">{routes.map(([id, label]) =>
          <button type="button" key={id} onClick={() => navigateTo(id)}>
            <span>{label}</span><ArrowRight size={14}/>
          </button>)}
          {!routes.length && <p>Nenhuma página encontrada.</p>}
        </div>
      </>}
      {open === "notifications" && <p>Sem notificações locais disponíveis nesta prévia.</p>}
      {open === "palette" && <>
        <strong>Peles oficiais</strong>
        <div className="cdos-top-colors">
          {[["default","Cockpit original"],["ouro","Breu & Ouro"],["ops","Ops · Ciano"],["esmeralda","Esmeralda"]].map(([id, label]) =>
            <button type="button" key={id} className={"cdos-color-" + id} data-pele-cockpit={id}
              aria-pressed={accent === id} onClick={() => { onAccent(id); setOpen(null); }}>
              <span className="cdos-color-dot"/>{label}{accent === id && <Check size={13}/>}
            </button>)}
        </div>
      </>}
      {open === "account" && <>
        <strong>CentralDark HARNES · OS</strong>
        <p>Área de trabalho local</p>
        <button type="button" className="cdos-top-account-link" onClick={() => {setOpen(null);onNavigate("agent");}}>
          CentralDark Agente <ArrowRight size={14}/>
        </button>
      </>}
    </div>}
  </div>;
}

function SupportWorkspace({ onNavigate }: { onNavigate: Navigate }) {
  // Vite DEV fixtures only: no persistence, network, account creation or remote operations.
  const preview = import.meta.env.DEV;
  const clients = preview ? [
    {id:"usr-test-001",name:"João Teste",email:"joao@example.test",group:"Empresas",plan:"Profissional",since:"mar/2025",devices:[
      {id:"cd-test-001",name:"PC-ESCRITÓRIO",os:"Windows 11 Pro",online:true,last:"agora"},
      {id:"cd-test-002",name:"NOTE-CLIENTE",os:"Windows 11 Home",online:false,last:"há 2 h"}]},
    {id:"usr-test-002",name:"Maria Campos",email:"maria@example.test",group:"Empresas",plan:"Profissional",since:"abr/2025",devices:[
      {id:"cd-test-003",name:"PC-FINANCEIRO",os:"Windows 11 Pro",online:true,last:"agora"},
      {id:"cd-test-004",name:"NOTE-MARIA",os:"Windows 11 Home",online:true,last:"agora"},
      {id:"cd-test-005",name:"PC-RECEPÇÃO",os:"Windows 10 Pro",online:false,last:"há 1 h"}]},
    {id:"usr-test-003",name:"Rafael Silva",email:"rafael@example.test",group:"Particulares",plan:"Essencial",since:"jun/2025",devices:[
      {id:"cd-test-006",name:"NOTE-RAFAEL",os:"Windows 11 Home",online:false,last:"ontem"}]},
    {id:"usr-test-004",name:"Ana Lima",email:"ana@example.test",group:"Particulares",plan:"Essencial",since:"ago/2025",devices:[
      {id:"cd-test-007",name:"NOTE-ANA",os:"Windows 11 Home",online:true,last:"agora"},
      {id:"cd-test-008",name:"PC-CASA",os:"Windows 10 Pro",online:false,last:"há 3 h"}]},
    {id:"usr-test-005",name:"Pedro Fernandes",email:"pedro@example.test",group:"Empresas",plan:"Profissional",since:"set/2025",devices:[
      {id:"cd-test-009",name:"PC-LOJA",os:"Windows 11 Pro",online:true,last:"agora"},
      {id:"cd-test-010",name:"PC-ESTOQUE",os:"Windows 10 Pro",online:true,last:"agora"}]},
    {id:"usr-test-006",name:"Carla Souza",email:"carla@example.test",group:"Particulares",plan:"Essencial",since:"out/2025",devices:[
      {id:"cd-test-011",name:"NOTE-CARLA",os:"Windows 11 Home",online:true,last:"agora"}]},
  ] : [];
  const tickets = preview ? [
    {id:"CH-4582",client:"usr-test-001",title:"Impressora não responde",status:"Em análise"},
    {id:"CH-4583",client:"usr-test-002",title:"Atualização do computador",status:"Aberto"},
    {id:"CH-4584",client:"usr-test-005",title:"Verificar conexão da loja",status:"Aberto"},
  ] : [];
  const sessions = preview ? [
    {id:"SE-001",client:"usr-test-001",device:"PC-ESCRITÓRIO",duration:"00:12:34"},
    {id:"SE-002",client:"usr-test-002",device:"PC-FINANCEIRO",duration:"00:05:18"},
  ] : [];
  const events = preview ? [
    {client:"usr-test-001",icon:CheckCircle2,tone:"green",title:"Atendimento encerrado",detail:"PC-ESCRITÓRIO · João Teste",time:"Hoje, 10:24"},
    {client:"usr-test-002",icon:Monitor,tone:"blue",title:"Dispositivo conectado",detail:"PC-FINANCEIRO · Maria Campos",time:"Hoje, 09:57"},
    {client:"usr-test-001",icon:FileText,tone:"gold",title:"Chamado atualizado",detail:"CH-4582 · Impressora não responde",time:"Hoje, 09:31"},
    {client:"usr-test-004",icon:CheckCircle2,tone:"green",title:"Novo dispositivo vinculado",detail:"NOTE-ANA · Ana Lima",time:"Ontem, 18:42"},
  ] : [];
  const [directoryTab,setDirectoryTab]=useState("clients"), [detailTab,setDetailTab]=useState("devices");
  const [query,setQuery]=useState(""), [filter,setFilter]=useState("all"), [group,setGroup]=useState("");
  const [page,setPage]=useState(0), [selected,setSelected]=useState("usr-test-001"), [selectedDevice,setSelectedDevice]=useState("");
  const [favorites,setFavorites]=useState(["usr-test-001"]), [copied,setCopied]=useState(""), [copyError,setCopyError]=useState(false);
  const online=(c: (typeof clients)[number])=>c.devices.some(d=>d.online), countOnline=clients.filter(online).length;
  const filtered=clients.filter(c=>(!group||c.group===group)&&(filter==="all"||(filter==="online"?online(c):!online(c)))&&[c.name,c.email,c.id].some(v=>v.toLocaleLowerCase("pt-BR").includes(query.toLocaleLowerCase("pt-BR").trim())));
  const size=5, currentPage=Math.min(page,Math.max(0,Math.ceil(filtered.length/size)-1)), visible=filtered.slice(currentPage*size,(currentPage+1)*size);
  const client=visible.find(c=>c.id===selected)||visible[0]||null, device=client?.devices.find(d=>d.id===selectedDevice)||client?.devices[0]||null;
  const initials=(name: string)=>name.split(" ").slice(0,2).map(s=>s[0]).join("");
  const selectClient=(c: (typeof clients)[number])=>{setSelected(c.id);setSelectedDevice("");setDetailTab("devices");setCopied("");};
  const resetView=()=>{setPage(0);setSelectedDevice("");setDetailTab("devices");setCopied("");};
  const toggleFavorite=(id: string)=>setFavorites(xs=>xs.includes(id)?xs.filter(x=>x!==id):[...xs,id]);
  const copyId=async (id: string)=>{try{await navigator.clipboard.writeText(id);setCopied(id);setCopyError(false);}catch{setCopyError(true);}};
  const metrics=[
    {icon:Users,label:"Clientes ativos",value:clients.length,detail:"Contas com acesso ao serviço",tone:"gold"},
    {icon:Monitor,label:"Dispositivos conectados",value:clients.flatMap(c=>c.devices).filter(d=>d.online).length,detail:"Computadores disponíveis",tone:"green"},
    {icon:Headphones,label:"Atendimentos em andamento",value:sessions.length,detail:"Sessões de suporte remoto",tone:"purple"},
    {icon:Ticket,label:"Chamados abertos",value:tickets.length,detail:"Solicitações de suporte",tone:"red"},
  ];
  const tabs: Array<[string, string, LucideIcon]>=[["devices","Dispositivos",Monitor],["sessions","Atendimentos",Headphones],["tickets","Chamados",Ticket],["history","Histórico",Clock3],["plan","Plano",CreditCard]];
  const actions=[
    {icon:Play,title:"Iniciar atendimento remoto",desc:"Acessar um computador autorizado",primary:true},
    {icon:Ticket,title:"Abrir chamado",desc:"Registrar uma solicitação de suporte"},
    {icon:Zap,title:"Ferramentas de suporte",desc:"Diagnósticos e manutenção do dispositivo"},
    {icon:ShieldCheck,title:"Solicitar acesso",desc:"Pedir autorização ao cliente"},
  ];
  const status=(on: boolean)=><span className={"cr-state "+(on?"good cdos-support-online":"cdos-support-offline")}><i aria-hidden="true"/>{on?"Online":"Offline"}</span>;
  const empty=(Icon: LucideIcon, title: string, desc: string)=><div className="cdos-support-empty"><span className="cr-icon lg"><Icon size={22}/></span><strong>{title}</strong><p>{desc}</p></div>;
  const eventRow=(e: (typeof events)[number], i: number)=><div className="cdos-support-event" key={i} data-tone={e.tone}><e.icon size={16} aria-hidden="true"/><div><strong>{e.title}</strong><small>{e.detail}</small></div><time>{e.time}</time></div>;
  return <section className="cdos-cockpit-bridge cdos-support" aria-label="Dispositivos e atendimento">
    <header className="cdos-support-head">
      <div><h1>Dispositivos e atendimento</h1><p>Gerencie seus clientes, acompanhe os computadores e organize o suporte remoto em um só lugar.</p></div>
      <div className="cdos-support-head-actions"><span className="cr-state warn cdos-support-state" role="status"><i aria-hidden="true"/>{preview?"Dados reais após a integração":"Dados indisponíveis"}</span>
        <div className="cdos-support-head-buttons"><CockpitButton type="button" size="sm" className="cdos-support-primary" disabled><UserPlus size={15}/> Novo cliente</CockpitButton>
          <CockpitButton type="button" size="sm" variant="outline" disabled><Ticket size={15}/> Novo chamado</CockpitButton>
          <CockpitButton type="button" variant="outline" size="sm" onClick={()=>onNavigate("agent")} title="Conferir conexão" aria-label="Conferir conexão"><Settings2 size={16}/></CockpitButton></div>
      </div>
    </header>
    <div className="cdos-support-metrics" aria-label="Resumo do atendimento">
      {metrics.map(({icon:Icon,label,value,detail,tone},i)=><CockpitCard key={label} className="cdos-support-metric cr-metric" data-tone={tone} style={{"--support-delay":i*45+"ms"} as NativeStyle}>
        <span className="cr-icon lg"><Icon size={24} strokeWidth={1.8} aria-hidden="true"/></span>
        <div className="cdos-support-metric-copy"><span className="cdos-support-metric-name">{label}</span><div className="cdos-support-metric-value"><strong>{preview?value:"—"}</strong></div><p>{detail}</p></div>
      </CockpitCard>)}
    </div>
    <div className="cdos-support-layout">
      <section className="cdos-support-panel cr-panel cdos-support-directory" data-tone="gold" aria-label="Clientes e grupos">
        <div className="cdos-support-tabs cdos-support-directory-tabs" role="group" aria-label="Tipo de cadastro">
          {[["clients","Clientes"],["groups","Grupos"]].map(([key,label])=><CockpitButton key={key} type="button" size="sm" variant={directoryTab===key?"default":"ghost"} aria-pressed={directoryTab===key} onClick={()=>{setDirectoryTab(key);setQuery("");resetView();if(key==="clients")setGroup("");}}>{label}</CockpitButton>)}
        </div>
        {directoryTab==="clients"?<>
          <div className="cdos-support-directory-tools">
            <label className="cdos-support-search"><Search size={15}/><input aria-label="Buscar cliente" placeholder="Buscar por nome, e-mail ou ID..." value={query} disabled={!preview} onChange={e=>{setQuery(e.target.value);resetView();}}/></label>
            {group&&<button type="button" className="cdos-support-group-filter" onClick={()=>{setGroup("");resetView();}}>{group} <X size={13}/></button>}
            <div className="cdos-support-filters" role="group" aria-label="Filtrar clientes">
              {([["all","Todos",clients.length],["online","Online",countOnline],["offline","Offline",clients.length-countOnline]] as const).map(([key,label,count])=><button key={key} type="button" disabled={!preview} aria-pressed={filter===key} onClick={()=>{setFilter(key);resetView();}}><i data-status={key}/>{label} {preview?"("+count+")":""}</button>)}
            </div>
          </div>
          <div className="cdos-support-client-list">{visible.length?visible.map(c=><div key={c.id} className={"cdos-support-client-row "+(client?.id===c.id?"selected":"")}>
            <button type="button" className="cdos-support-client-select" onClick={()=>selectClient(c)} aria-pressed={client?.id===c.id}><span className="cdos-support-avatar">{initials(c.name)}</span><span className="cdos-support-client-copy"><strong>{c.name}</strong><small><i className={online(c)?"good":""}/>{online(c)?"Online":"Offline"} · {c.devices.length} {c.devices.length===1?"dispositivo":"dispositivos"}</small></span></button>
            <button type="button" className="cdos-support-favorite" aria-label={(favorites.includes(c.id)?"Remover favorito: ":"Favoritar: ")+c.name} aria-pressed={favorites.includes(c.id)} onClick={()=>toggleFavorite(c.id)}><Star size={16} fill={favorites.includes(c.id)?"currentColor":"none"}/></button>
          </div>):empty(Users,preview?"Nenhum cliente encontrado":"Seus clientes aparecerão aqui",preview?"Altere a busca ou os filtros.":"Conecte sua conta para consultar os clientes.")}</div>
          <footer className="cdos-support-directory-footer"><span>{filtered.length?currentPage*size+1:0}–{Math.min((currentPage+1)*size,filtered.length)} de {preview?filtered.length:"—"} clientes</span><div><CockpitButton type="button" size="icon" variant="outline" aria-label="Página anterior" disabled={currentPage===0} onClick={()=>{setPage(currentPage-1);setSelectedDevice("");}}><ChevronLeft size={14}/></CockpitButton><CockpitButton type="button" size="icon" variant="outline" aria-label="Próxima página" disabled={(currentPage+1)*size>=filtered.length} onClick={()=>{setPage(currentPage+1);setSelectedDevice("");}}><ChevronRight size={14}/></CockpitButton></div></footer>
        </>:<div className="cdos-support-groups">{[...new Set(clients.map(c=>c.group))].map(g=><button type="button" key={g} onClick={()=>{setGroup(g);setDirectoryTab("clients");setFilter("all");resetView();}}><Users size={18}/><span><strong>{g}</strong><small>{clients.filter(c=>c.group===g).length} clientes</small></span><ChevronRight size={15}/></button>)}{!clients.length&&empty(Users,"Grupos indisponíveis","A lista será exibida após a conexão.")}</div>}
      </section>
      <section className="cdos-support-panel cr-panel cdos-support-detail" data-tone="gold" aria-label="Perfil do cliente">
        <div className="cdos-support-profile"><span className="cdos-support-avatar large">{client?initials(client.name):<Users size={22}/>}</span>
          <div className="cdos-support-profile-copy"><h2>{client?.name||"Perfil do cliente"}</h2><p>{client?"Cliente desde "+client.since+" · Plano "+client.plan:"Selecione um cliente para começar"}</p></div>
          {client&&<span className="cr-state good">Conta ativa</span>}<CockpitButton type="button" size="sm" variant="outline" disabled><Pencil size={14}/> Editar cliente</CockpitButton>
        </div>
        <div className="cdos-support-tabs cdos-support-detail-tabs" role="group" aria-label="Detalhes do cliente">{tabs.map(([key,label,Icon])=><button type="button" key={key} aria-pressed={detailTab===key} onClick={()=>setDetailTab(key)}><Icon size={15}/>{label}</button>)}</div>
        <div className="cdos-support-detail-body" key={(client?.id||"none")+"-"+detailTab}>
          {detailTab==="devices"?<>
            <div className="cdos-support-section-title"><h3>Dispositivos deste cliente {client?"("+client.devices.length+")":""}</h3><CockpitButton type="button" size="sm" variant="outline" disabled><Plus size={15}/> Vincular dispositivo</CockpitButton></div>
            {client?.devices.length?client.devices.map(d=><button type="button" key={d.id} className={"cdos-support-device "+(device?.id===d.id?"selected":"")} aria-pressed={device?.id===d.id} onClick={()=>{setSelectedDevice(d.id);setCopied("");}}><span className="cdos-support-device-icon"><Monitor size={25}/></span><span className="cdos-support-device-copy"><strong>{d.name}</strong><small>{d.os}</small></span><span className="cdos-support-device-state">{status(d.online)}<small>Última conexão: {d.last}</small></span><Info size={16}/></button>):empty(Monitor,"Nenhum dispositivo selecionado","Escolha um cliente para consultar os computadores vinculados.")}
            <div className="cdos-support-identifiers"><div><small>Dispositivo selecionado</small><strong>{device?.name||"—"}</strong></div><div><small>ID do dispositivo</small><span className="cdos-support-id"><code>{device?.id||"—"}</code><button type="button" aria-label="Copiar ID do dispositivo" disabled={!device} onClick={()=>copyId(device.id)}>{copied===device?.id?<Check size={13}/>:<Copy size={13}/>}</button></span></div><div><small>ID do cliente</small><span className="cdos-support-id"><code>{client?.id||"—"}</code><button type="button" aria-label="Copiar ID do cliente" disabled={!client} onClick={()=>copyId(client.id)}>{copied===client?.id?<Check size={13}/>:<Copy size={13}/>}</button></span></div></div>
            <span className="cdos-support-copy-status" role="status">{copyError?"Não foi possível copiar.":copied?"ID copiado.":""}</span>
          </>:detailTab==="sessions"?<><h3>Atendimentos deste cliente</h3>{sessions.filter(s=>s.client===client?.id).map(s=><div className="cdos-support-data-row" key={s.id}><Headphones size={18}/><div><strong>{s.device}</strong><small>{s.id} · {s.duration}</small></div><span className="cr-state good">Em andamento</span></div>)}{!sessions.some(s=>s.client===client?.id)&&empty(Headphones,"Nenhum atendimento para exibir","Os registros de suporte ficam reunidos aqui.")}</>:detailTab==="tickets"?<><h3>Chamados deste cliente</h3>{tickets.filter(t=>t.client===client?.id).map(t=><div className="cdos-support-data-row" key={t.id}><Ticket size={18}/><div><strong>{t.title}</strong><small>{t.id}</small></div><span className="cr-state warn">{t.status}</span></div>)}{!tickets.some(t=>t.client===client?.id)&&empty(Ticket,"Nenhum chamado para exibir","As solicitações de suporte serão exibidas aqui.")}</>:detailTab==="history"?<><h3>Histórico do cliente</h3>{events.filter(e=>e.client===client?.id).map(eventRow)}{!events.some(e=>e.client===client?.id)&&empty(Clock3,"Nenhum registro para exibir","As atividades deste cliente aparecerão aqui.")}</>:client?<><h3>Plano atual</h3><div className="cdos-support-data-row"><CreditCard size={22}/><div><strong>{client.plan}</strong><small>Cliente desde {client.since}</small></div><span className="cr-state good">Conta ativa</span></div></>:empty(CreditCard,"Plano indisponível","Escolha um cliente para consultar a conta.")}
        </div>
      </section>
      <section className="cdos-support-panel cr-panel cdos-support-quick" data-tone="purple" aria-label="Atendimento rápido"><header><Headphones size={22}/><div><h2>Atendimento rápido</h2><p>Cuide do computador do seu cliente.</p></div></header>
        <div className="cdos-support-quick-actions">{actions.map(({icon:Icon,title,desc,primary})=><button type="button" key={title} className={"cdos-support-action "+(primary?"primary":"")} disabled title="Ações reais após a integração"><Icon size={22} strokeWidth={1.65}/><span><strong>{title}</strong><small>{desc}</small></span></button>)}</div>
        <div className="cdos-support-quick-note"><ShieldCheck size={15}/><span>Ações reais após a integração.</span></div>
      </section>
    </div>
    <div className="cdos-support-lower">
      <section className="cdos-support-panel cr-panel cdos-support-activity" data-tone="gold" aria-label="Atividade recente"><header><Activity size={20}/><h2>Atividade recente</h2></header><div className="cdos-support-activity-body">{events.length?events.map(eventRow):empty(Activity,"Nenhuma atividade disponível","Os registros reais aparecerão após a integração.")}</div></section>
      <section className="cdos-support-panel cr-panel cdos-support-sessions" data-tone="gold" aria-label="Sessões em andamento"><header><Activity size={20}/><h2>Sessões em andamento {preview?"("+sessions.length+")":""}</h2></header><div className="cdos-support-sessions-body">{sessions.length?sessions.map(s=><div className="cdos-support-session" key={s.id}><span className="cdos-support-session-thumb"><Monitor size={25}/></span><div><strong>{clients.find(c=>c.id===s.client)?.name} — {s.device}</strong><small><span className="cr-state good cdos-support-online"><i/>Em atendimento</span> {s.duration}</small></div><CockpitButton type="button" variant="outline" size="icon" disabled aria-label="Abrir sessão"><Monitor size={16}/></CockpitButton></div>):empty(Headphones,"Nenhuma sessão disponível","Acompanhe o suporte remoto quando a conexão estiver pronta.")}</div></section>
    </div>
  </section>;
}

export function NativePage({ page, onNavigate, openDesktop, accent, setAccent }: { page: string; onNavigate: Navigate; openDesktop: OpenDesktop; accent: string; setAccent: (skin: string) => void }) {
  let title = ({ chat: "NOVO CHAT", overview: "VISÃO GERAL", compare: "COMPARAR",
    register: "REGISTROS", queue: "O QUE FALTA", rov: "ROV LIVRARIA",
    support: "DISPOSITIVOS E ATENDIMENTO" } as Record<string, string>)[page];
  const id = page.startsWith("cd:") ? page.slice(3) : null;
  if (id) title = makeLabel(id).toLocaleUpperCase("pt-BR");
  return <main className="cdos-page" data-pele-cockpit={accent}>
    <header className="cdos-breadcrumb"><span>CENTRALDARK</span><b>/</b><strong>{title || "CENTRALDARK · OS"}</strong>
      {id === "builder-bolt" && <span className="cdos-breadcrumb-tag"><ShieldCheck size={13} /> DEV · RASCUNHO LOCAL</span>}
      <NativeTopTools onNavigate={onNavigate} accent={accent} onAccent={setAccent}/></header>
    <div className="cdos-page-body">
      {page === "chat" ? <Chat openDesktop={openDesktop} /> :
       page === "overview" ? <Overview onNavigate={onNavigate} /> :
       page === "compare" ? <Compare /> :
       page === "register" ? <Registers /> :
       page === "queue" ? <div className="cdos-stack">
         <Panel title="Próximos passos" icon={ListChecks}><Steps full onNavigate={onNavigate} /></Panel>
         <Panel title="O que significa cada situação?" icon={Info}>
           <p>Cada situação vale para o que o registro descreve naquela data.</p>
           <div className="cdos-status-row"><Status status="proven" /><Status status="broken" /><Status status="missing" /></div>
         </Panel></div> :
       page === "support" ? <SupportWorkspace onNavigate={onNavigate} /> :
       page === "rov" ? <Library /> :
       id === "forja" ? <ForjaIntegrated /> :
       id === "builder-bolt" ? <ConstructorPage onNavigate={onNavigate} /> :
       id && cockpitIds.has(id) ? <CockpitBridge route={id} onNavigate={onNavigate} skin={accent} onSkin={setAccent} /> :
       id ? <Capability id={id} /> : <Overview onNavigate={onNavigate} />}
    </div>
  </main>;
}
