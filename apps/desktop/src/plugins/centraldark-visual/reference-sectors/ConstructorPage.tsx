import './constructor-page.css'

import { Tip } from '@hermes/plugin-sdk'
import {
  ArrowDownToLine,
  ArrowRight,
  Boxes,
  Check,
  CheckCircle2,
  ChevronRight,
  Code2,
  Copy,
  ExternalLink,
  FileCode2,
  Folder,
  GitBranch,
  Grid2X2,
  LayoutDashboard,
  Link2,
  Monitor,
  Palette,
  Save,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Star,
  X
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { useMemo, useState } from 'react'

type Tab =
  | 'Construção de sites'
  | 'Editor'
  | 'Preview'
  | 'Projetos existentes'
  | 'Modelos e componentes'
  | 'Git e versões'
type Draft = { title: string; description: string; button: string; template: string }
type Source = { title: string; desc: string; category: string; url: string }
type Project = { name: string; kind: string; icon: LucideIcon }
const TABS: Tab[] = [
  'Construção de sites',
  'Editor',
  'Preview',
  'Projetos existentes',
  'Modelos e componentes',
  'Git e versões'
]
const PROJECTS: Project[] = [
  { name: 'CentralDark OS', kind: 'Página', icon: Monitor },
  { name: 'Sala de Controle', kind: 'Aplicação', icon: Grid2X2 },
  { name: 'Agente Remoto', kind: 'Aplicação', icon: Link2 },
  { name: 'Contas / Conexões', kind: 'Componente', icon: ShieldCheck },
  { name: 'Design System', kind: 'Biblioteca', icon: Palette }
]
const SOURCES: Source[] = [
  {
    title: 'Pull requests',
    desc: 'Fila de revisão do repositório canônico.',
    category: 'PR',
    url: 'https://github.com/ServerVpss/CentralDark/pulls'
  },
  {
    title: 'COSTURA',
    desc: 'Workflows de reconciliação e automação.',
    category: 'Workflow',
    url: 'https://github.com/ServerVpss/CentralDark/actions'
  },
  {
    title: 'PR #1977',
    desc: 'HUD de continuidade e recibos.',
    category: 'Rastro',
    url: 'https://github.com/ServerVpss/CentralDark/pull/1977'
  },
  {
    title: 'Instalador Unificado',
    desc: 'Fonte do instalador canônico.',
    category: 'Instalador',
    url: 'https://github.com/ServerVpss/CentralDark/blob/main/CentralDark-Core/install.sh'
  },
  {
    title: 'Design System',
    desc: 'Identidade visual compartilhada do Core.',
    category: 'Design',
    url: 'https://github.com/ServerVpss/CentralDark/blob/main/CentralDark-Core/docs/CONSCIENCIA/ARQUITETURA/DESIGN-SISTEMA.md'
  },
  {
    title: 'Scripts da Forja',
    desc: 'Inventário e reconciliação existentes.',
    category: 'Scripts',
    url: 'https://github.com/ServerVpss/CentralDark/blob/main/CentralDark-Core/scripts/centraldark-inventory-reconcile.sh'
  }
]
const FILES = ['index.html', 'styles.css', 'App.jsx'] as const
type FileName = (typeof FILES)[number]
const STORAGE = 'centraldark-harness-constructor-drafts-v1'
const REVIEWS = 'centraldark-harness-constructor-reviews-v1'
const codeKey = (project: string, file: string) => project + '::' + file
const defaultDraft = (name: string): Draft => ({
  title: name,
  description: 'Página inicial e apresentação do produto.',
  button: 'Explorar recursos',
  template: 'Página institucional'
})
function readStored<T>(_key: string, fallback: T): T {
  return fallback
}
function generatedCode(file: FileName, draft: Draft): string {
  if (file === 'index.html') {
    return [
      '<section class="hero">',
      '  <h1>' + draft.title + '</h1>',
      '  <p>' + draft.description + '</p>',
      '  <button>' + draft.button + '</button>',
      '</section>'
    ].join('\n')
  }
  if (file === 'styles.css') {
    return [
      '.hero {',
      '  display: grid;',
      '  place-items: center;',
      '  min-height: 320px;',
      '  gap: 12px;',
      '}',
      '.hero button { background: var(--cdos-gold); }'
    ].join('\n')
  }
  return [
    'export default function App() {',
    '  return (',
    '    <section className="hero">',
    '      <h1>' + draft.title + '</h1>',
    '      <p>' + draft.description + '</p>',
    '    </section>',
    '  );',
    '}'
  ].join('\n')
}
function Section({
  title,
  subtitle,
  children,
  right,
  className = ''
}: {
  title: string
  subtitle?: string
  children: React.ReactNode
  right?: React.ReactNode
  className?: string
}) {
  return (
    <section className={'cdos-builder-section ' + className}>
      <header className="cdos-builder-section-head">
        <div>
          <h2>{title}</h2>
          {subtitle && <p>{subtitle}</p>}
        </div>
        {right}
      </header>
      <div className="cdos-builder-section-body">{children}</div>
    </section>
  )
}
function Preview({ draft, icon: Icon, project }: { draft: Draft; icon: LucideIcon; project: string }) {
  return (
    <div aria-label={'Prévia do projeto ' + project} className="cdos-builder-render">
      <div className="cdos-builder-browserbar">
        <span>● ● ●</span>
        {project} · CentralDark OS
      </div>
      <div className="cdos-builder-render-body">
        <span className="cdos-builder-eyebrow">CENTRALDARK OS</span>
        <span className="cdos-builder-render-icon">
          <Icon size={25} strokeWidth={1.7} />
        </span>
        <h3>{draft.title}</h3>
        <p>{draft.description}</p>
        <Tip label="Prévia visual; não executa a aplicação">
          <button onClick={() => {}} type="button">
            {draft.button} <ArrowRight size={15} />
          </button>
        </Tip>
        <small>Prévia visual · {draft.template}</small>
      </div>
    </div>
  )
}
export function ConstructorPage({ onNavigate }: { onNavigate: (id: string) => void }) {
  const [tab, setTab] = useState<Tab>('Construção de sites')
  const [projectName, setProjectName] = useState(PROJECTS[0].name)
  const [file, setFile] = useState<FileName>('index.html')
  const [drafts, setDrafts] = useState<Record<string, Draft>>(() => readStored(STORAGE, {}))
  const [codeOverrides, setCodeOverrides] = useState<Record<string, string>>({})
  const [reviewed, setReviewed] = useState<Record<string, boolean>>(() => readStored(REVIEWS, {}))
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('')
  const [reverse, setReverse] = useState(false)
  const [selectedSource, setSelectedSource] = useState<Source | null>(null)
  const [pinned, setPinned] = useState(false)
  const [status, setStatus] = useState('')
  const project = PROJECTS.find(item => item.name === projectName) || PROJECTS[0]
  const draft = drafts[projectName] || defaultDraft(projectName)
  const generated = generatedCode(file, draft)
  const edited = codeOverrides[codeKey(projectName, file)]
  const code = edited ?? generated
  const reviewedCount = SOURCES.filter(item => reviewed[item.title]).length
  const visibleSources = useMemo(() => {
    const normalized = query.trim().toLocaleLowerCase('pt-BR')
    const filtered = SOURCES.filter(
      item =>
        (!category || category === item.category) &&
        (!normalized ||
          (item.title + ' ' + item.desc + ' ' + item.category).toLocaleLowerCase('pt-BR').includes(normalized))
    )
    return reverse ? filtered.reverse() : filtered
  }, [query, category, reverse])
  const update = (field: keyof Draft, value: string) => {
    setDrafts(previous => ({ ...previous, [projectName]: { ...draft, [field]: value } }))
    setCodeOverrides(previous => {
      const next = { ...previous }
      for (const f of FILES) {
        delete next[codeKey(projectName, f)]
      }
      return next
    })
  }
  const chooseFile = (next: FileName) => {
    setFile(next)
    setStatus('')
  }
  const saveDraft = () => {
    setDrafts(previous => ({ ...previous, [projectName]: { ...draft } }))
    setStatus('Prévia em memória. Nenhum arquivo do Git foi alterado.')
  }
  const copyCode = () => setStatus('Cópia não integrada nesta prévia visual.')
  const exportCode = () => setStatus('Exportação não integrada nesta prévia visual.')
  const fileExplorer = (
    <Section className="cdos-builder-file-panel" subtitle={projectName} title="Explorador">
      <div className="cdos-builder-tree-parent">
        <Folder size={15} /> src
      </div>
      <div className="cdos-builder-file-list">
        {FILES.map(name => (
          <button className={file === name ? 'selected' : ''} key={name} onClick={() => chooseFile(name)} type="button">
            <FileCode2 size={15} />
            {name}
          </button>
        ))}
      </div>
      <div className="cdos-builder-fields">
        <label>
          Título
          <input onChange={event => update('title', event.target.value)} value={draft.title} />
        </label>
        <label>
          Descrição
          <textarea onChange={event => update('description', event.target.value)} rows={3} value={draft.description} />
        </label>
        <label>
          Ação principal
          <input onChange={event => update('button', event.target.value)} value={draft.button} />
        </label>
        <button className="cdos-builder-primary" onClick={saveDraft} type="button">
          <Save size={15} /> Salvar rascunho
        </button>
      </div>
    </Section>
  )
  const codePanel = (
    <Section
      className="cdos-builder-code-panel"
      right={
        <div className="cdos-builder-inline">
          <button onClick={() => void copyCode()} type="button">
            <Copy size={15} /> Copiar
          </button>
          <button onClick={exportCode} type="button">
            <ArrowDownToLine size={15} /> Exportar
          </button>
        </div>
      }
      subtitle="Estrutura do componente"
      title={file}
    >
      {tab === 'Editor' ? (
        <textarea
          aria-label={'Editar ' + file}
          className="cdos-builder-code-edit"
          onChange={event => setCodeOverrides(prev => ({ ...prev, [codeKey(projectName, file)]: event.target.value }))}
          spellCheck={false}
          value={code}
        />
      ) : (
        <pre className="cdos-builder-code-preview">
          <code>{code}</code>
        </pre>
      )}
      <div className="cdos-builder-code-meta">
        <span>Componente</span>
        <span>{code.split('\n').length} linhas</span>
      </div>
    </Section>
  )
  const previewPanel = (
    <Section
      className="cdos-builder-preview-panel"
      right={
        <button aria-label="Ampliar prévia" onClick={() => setTab('Preview')} type="button">
          <Monitor size={16} />
        </button>
      }
      subtitle={projectName}
      title="Preview"
    >
      <Preview draft={draft} icon={project.icon} project={projectName} />
    </Section>
  )

  return (
    <div className="cdos-constructor">
      <header className="cdos-builder-heading">
        <div>
          <span className="cdos-builder-eyebrow">Criação / CentralDark OS</span>
          <h1>Construtor</h1>
          <p>Organize projetos, componentes e o fluxo de construção.</p>
        </div>
        <div className="cdos-builder-inline">
          <button className={pinned ? 'cdos-builder-pinned' : ''} onClick={() => setPinned(v => !v)} type="button">
            <Star size={16} />
            {pinned ? 'Fixado' : 'Fixar'}
          </button>
          <button onClick={() => onNavigate('overview')} type="button">
            <Grid2X2 size={16} />
            Visão geral
          </button>
        </div>
      </header>
      <nav aria-label="Ferramentas do Construtor" className="cdos-builder-tabs" role="tablist">
        {TABS.map(item => (
          <button
            aria-selected={tab === item}
            className={tab === item ? 'active' : ''}
            key={item}
            onClick={() => {
              setTab(item)
              setStatus('')
            }}
            role="tab"
            type="button"
          >
            {item}
          </button>
        ))}
      </nav>
      <div className="cdos-builder-summary">
        <div>
          <span className="cdos-builder-eyebrow">CENTRALDARK · {tab.toLocaleUpperCase('pt-BR')}</span>
          <h2>{tab}</h2>
          <p>
            {tab === 'Git e versões'
              ? 'Fontes, evidências e recursos por categoria.'
              : tab === 'Construção de sites'
                ? 'Arquivos, componentes, editor e prévia lado a lado.'
                : 'Ferramentas do projeto integradas ao Harness.'}
          </p>
        </div>
        <div className="cdos-builder-pills">
          <span>
            <Boxes size={13} />
            {tab === 'Git e versões' ? SOURCES.length : PROJECTS.length} recursos
          </span>
          <span>
            <Check size={13} />
            {tab === 'Git e versões' ? reviewedCount : 0} revisados
          </span>
        </div>
      </div>
      {(['Construção de sites', 'Editor', 'Preview'] as Tab[]).includes(tab) && (
        <>
          <Section
            className="cdos-builder-projects"
            subtitle="Selecione a aplicação que deseja organizar."
            title="Projetos"
          >
            <div className="cdos-builder-project-strip">
              {PROJECTS.map(item => (
                <button
                  className={projectName === item.name ? 'selected' : ''}
                  key={item.name}
                  onClick={() => {
                    setProjectName(item.name)
                    setStatus('')
                  }}
                  type="button"
                >
                  <item.icon size={20} />
                  <span>
                    <strong>{item.name}</strong>
                    <small>{item.kind}</small>
                  </span>
                </button>
              ))}
            </div>
          </Section>
          <div className={'cdos-builder-workspace ' + (tab === 'Preview' ? 'wide-preview' : '')}>
            {fileExplorer}
            {codePanel}
            {previewPanel}
          </div>
          {tab === 'Editor' && (
            <p className="cdos-builder-note">
              O editor altera um rascunho desta sessão. A prévia visual é controlada pelos campos do projeto; código
              editado não é executado nem enviado ao repositório.
            </p>
          )}
        </>
      )}
      {tab === 'Projetos existentes' && (
        <Section subtitle="Projetos mapeados para organização visual do Harness." title="Projetos existentes">
          <div className="cdos-builder-project-directory">
            {PROJECTS.map(item => (
              <button
                key={item.name}
                onClick={() => {
                  setProjectName(item.name)
                  setTab('Construção de sites')
                }}
                type="button"
              >
                <item.icon size={23} />
                <strong>{item.name}</strong>
                <small>{item.kind}</small>
                <ChevronRight size={17} />
              </button>
            ))}
          </div>
        </Section>
      )}
      {tab === 'Modelos e componentes' && (
        <Section
          subtitle="Modelos de visualização do mesmo projeto, sem criar uma aplicação paralela."
          title="Modelos e componentes"
        >
          <div className="cdos-builder-template-grid">
            {['Página institucional', 'Painel administrativo', 'Portfólio', 'Página de serviço'].map(name => (
              <button
                className={draft.template === name ? 'selected' : ''}
                key={name}
                onClick={() => {
                  update('template', name)
                  setStatus('Modelo selecionado para ' + projectName)
                }}
                type="button"
              >
                <LayoutDashboard size={22} />
                <strong>{name}</strong>
                <small>{draft.template === name ? 'Selecionado' : 'Aplicar à prévia do projeto'}</small>
              </button>
            ))}
          </div>
        </Section>
      )}
      {tab === 'Git e versões' && (
        <>
          <div className="cdos-builder-metrics">
            <div>
              <span>Recursos mapeados</span>
              <strong>{SOURCES.length}</strong>
              <small>Referências do setor</small>
            </div>
            <div>
              <span>Categorias</span>
              <strong>{new Set(SOURCES.map(s => s.category)).size}</strong>
              <small>Organização por função</small>
            </div>
            <div>
              <span>Revisados</span>
              <strong>
                {reviewedCount} / {SOURCES.length}
              </strong>
              <small>Marcações locais</small>
            </div>
            <div>
              <span>Cobertura</span>
              <strong>{Math.round((reviewedCount / SOURCES.length) * 100)}%</strong>
              <small>Revisão local do inventário</small>
            </div>
          </div>
          <Section
            className="cdos-builder-versions"
            subtitle="Fontes e recursos; revisão local, sem executar Git."
            title="Controle de versões"
          >
            <div className="cdos-builder-searchrow">
              <label className="cdos-builder-search">
                <Search size={16} />
                <input
                  aria-label="Buscar neste setor"
                  onChange={event => setQuery(event.target.value)}
                  placeholder="Buscar neste setor..."
                  value={query}
                />
              </label>
              <select aria-label="Categoria" onChange={event => setCategory(event.target.value)} value={category}>
                <option value="">Todas as categorias</option>
                {[...new Set(SOURCES.map(s => s.category))].map(c => (
                  <option key={c}>{c}</option>
                ))}
              </select>
              <button onClick={() => setReverse(v => !v)} type="button">
                <SlidersHorizontal size={15} /> Ordenar
              </button>
              <span>{visibleSources.length} itens</span>
            </div>
            <div className="cdos-builder-table-scroll">
              <table>
                <thead>
                  <tr>
                    <th>Recurso</th>
                    <th>Categoria</th>
                    <th>Organização</th>
                    <th>Ações</th>
                  </tr>
                </thead>
                <tbody>
                  {visibleSources.map(item => (
                    <tr key={item.title}>
                      <td>
                        <button className="cdos-builder-resource" onClick={() => setSelectedSource(item)} type="button">
                          <GitBranch size={18} />
                          <span>
                            <strong>{item.title}</strong>
                            <small>{item.desc}</small>
                          </span>
                        </button>
                      </td>
                      <td>
                        <span className="cdos-builder-chip">{item.category}</span>
                      </td>
                      <td>
                        <button
                          className="cdos-builder-review"
                          onClick={() => setReviewed(prev => ({ ...prev, [item.title]: !prev[item.title] }))}
                          type="button"
                        >
                          {reviewed[item.title] ? <CheckCircle2 size={15} /> : <X size={14} />}
                          {reviewed[item.title] ? 'Revisado' : 'A revisar'}
                        </button>
                      </td>
                      <td>
                        <div className="cdos-builder-inline">
                          <a aria-disabled="true">
                            Fonte <ExternalLink size={13} />
                          </a>
                          <button
                            aria-label={'Detalhes de ' + item.title}
                            onClick={() => setSelectedSource(item)}
                            type="button"
                          >
                            <ChevronRight size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {!visibleSources.length && <p>Nenhum recurso corresponde à busca.</p>}
          </Section>
          {selectedSource && (
            <Section
              subtitle="Referência do repositório canônico. Nenhuma consulta Git foi executada."
              title={'Detalhes · ' + selectedSource.title}
            >
              <div className="cdos-builder-detail">
                <GitBranch size={19} />
                <span>{selectedSource.desc}</span>
                <a aria-disabled="true">
                  Abrir fonte <ExternalLink size={14} />
                </a>
                <button aria-label="Fechar detalhes" onClick={() => setSelectedSource(null)} type="button">
                  <X size={16} />
                </button>
              </div>
            </Section>
          )}
        </>
      )}
      {status && (
        <div className="cdos-builder-status" role="status">
          {status}
        </div>
      )}
      <footer className="cdos-builder-footnote">
        <Code2 size={14} />
        Construtor integrado ao CentralDark HARNES · OS · Rascunhos e revisões locais · Sem alterações na main ou VPS
      </footer>
    </div>
  )
}
