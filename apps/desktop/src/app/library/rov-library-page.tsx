import './rov-library.css'

import {
  Activity,
  ArrowRight,
  BookOpen,
  Compass,
  Copy,
  GitCompareArrows,
  Grid2X2,
  ScanSearch,
  Search,
  ShieldCheck,
  Sparkles,
  Workflow,
  X
} from 'lucide-react'
import {
  type ComponentProps,
  type CSSProperties,
  type MouseEvent as ReactMouseEvent,
  useEffect,
  useMemo,
  useRef,
  useState
} from 'react'
import { useNavigate } from 'react-router'

import { useI18n } from '@/i18n'

import data from '../../plugins/centraldark-visual/control-room-content.json'
import { ARTIFACT_FILTERS } from '../artifacts/artifact-utils'
import { PageHeader, PageHeaderSentinel, PageStickyBar, PageTabs, usePageStickyTitle } from '../redesign/page-header'

import { useLibraryCopy } from './library-copy'
import { useItemIndex } from './use-item-index'

type Recipe = (typeof data.templates)[number]
type NativeStyle = CSSProperties & Record<`--${string}`, string | number>

const ROV_GROUPS = [
  { key: 'all', label: 'Todos', Icon: Grid2X2 },
  { key: 'navegar', label: 'Navegar', Icon: Compass },
  { key: 'orquestração', label: 'Orquestração', Icon: Workflow },
  { key: 'auditoria', label: 'Auditoria', Icon: ScanSearch },
  { key: 'reconciliação', label: 'Reconciliação', Icon: GitCompareArrows },
  { key: 'runtime', label: 'Runtime e interface', Icon: Activity },
  { key: 'fechamento', label: 'Fechamento', Icon: ShieldCheck }
]
const ROV_NAVIGATES = (item: Recipe) => Number(item.index) >= 12 && Number(item.index) <= 20

function RovGallery() {
  const [category, setCategory] = useState('all')
  const [search, setSearch] = useState('')
  const [opened, setOpened] = useState<Recipe | null>(null)
  const [toast, setToast] = useState('')
  const searchRef = useRef<HTMLInputElement>(null)
  const closeRef = useRef<HTMLButtonElement>(null)
  const openerRef = useRef<HTMLButtonElement>(null)
  const toastTimer = useRef<number | null>(null)

  const recipes = data.templates
  const filtered = useMemo(() => {
    const term = search.trim().toLocaleLowerCase('pt-BR')
    return recipes.filter(item => {
      const inCategory =
        category === 'all' || item.category === category || (category === 'navegar' && ROV_NAVIGATES(item))
      if (!inCategory) {
        return false
      }
      if (!term) {
        return true
      }
      return [item.title, item.kind, item.file, item.summary, item.content]
        .join(' ')
        .toLocaleLowerCase('pt-BR')
        .includes(term)
    })
  }, [category, search, recipes])

  const openRecipe = (recipe: Recipe, event: ReactMouseEvent<HTMLButtonElement>) => {
    openerRef.current = event.currentTarget
    setToast('')
    setOpened(recipe)
  }

  const closeRecipe = () => {
    setOpened(null)
    window.requestAnimationFrame(() => openerRef.current?.focus())
  }

  useEffect(() => {
    if (opened) {
      closeRef.current?.focus()
    }
  }, [opened])

  useEffect(() => {
    const onKeydown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && opened) {
        event.preventDefault()
        closeRecipe()
        return
      }
      if (
        event.key !== '/' ||
        opened ||
        event.ctrlKey ||
        event.metaKey ||
        event.altKey ||
        (event.target instanceof Element && event.target.closest('input, textarea, select, [contenteditable]'))
      ) {
        return
      }
      event.preventDefault()
      searchRef.current?.focus()
    }
    document.addEventListener('keydown', onKeydown)
    return () => document.removeEventListener('keydown', onKeydown)
  }, [opened])

  useEffect(
    () => () => {
      if (toastTimer.current) {
        window.clearTimeout(toastTimer.current)
      }
    },
    []
  )

  const copyRecipe = async () => {
    if (!opened?.content) {
      return
    }
    let copied = false
    try {
      await navigator.clipboard.writeText(opened.content)
      copied = true
    } catch {
      const area = document.createElement('textarea')
      area.value = opened.content
      area.style.cssText = 'position:fixed;opacity:0;pointer-events:none'
      document.body.appendChild(area)
      try {
        area.select()
        copied = document.execCommand('copy')
      } finally {
        area.remove()
      }
    }
    if (toastTimer.current) {
      window.clearTimeout(toastTimer.current)
    }
    setToast(copied ? 'Template copiado.' : 'Não foi possível copiar. Selecione o texto da receita.')
    toastTimer.current = window.setTimeout(() => setToast(''), 2500)
  }

  return (
    <section aria-label="Biblioteca de receitas operacionais verificáveis" className="cdos-rov">
      <nav aria-label="Categorias de receitas" className="cdos-rov-categories" role="group">
        {ROV_GROUPS.map(({ key, label, Icon }) => {
          const count =
            key === 'all'
              ? recipes.length
              : recipes.filter(item => (key === 'navegar' ? ROV_NAVIGATES(item) : item.category === key)).length
          return (
            <button
              aria-pressed={category === key}
              className="cdos-rov-filter"
              key={key}
              onClick={() => setCategory(key)}
              type="button"
            >
              <span className="cdos-rov-filter-icon">
                <Icon aria-hidden="true" size={15} strokeWidth={1.8} />
              </span>
              <span>{label}</span>
              <span className="cdos-rov-filter-count">{count}</span>
            </button>
          )
        })}
      </nav>

      <header className="cdos-rov-hero">
        <span className="cdos-rov-eyebrow">
          <Sparkles aria-hidden="true" size={14} /> Receitas operacionais verificáveis
        </span>
        <h1>
          Comandos claros.
          <br />
          <em>Prova real.</em>
        </h1>
        <p>
          Encontre, entenda e copie o template certo. O modelo forte cria a receita. O executor segue o escopo. O recibo
          fecha o ciclo.
        </p>
        <div className="cdos-rov-meta">
          <span>
            <strong>{recipes.length}</strong> templates
          </span>
          <span>
            <strong>0</strong> dependências externas
          </span>
          <span>
            PASS <b>≠</b> comando iniciado
          </span>
        </div>
      </header>

      <section aria-label="Biblioteca de templates" className="cdos-rov-workspace">
        <div className="cdos-rov-toolbar">
          <label className="cdos-rov-search-wrap">
            <Search aria-hidden="true" size={19} />
            <input
              aria-label="Buscar receitas"
              autoComplete="off"
              onChange={event => setSearch(event.target.value)}
              placeholder="Buscar por nome, uso ou arquivo..."
              ref={searchRef}
              type="search"
              value={search}
            />
            <kbd>/</kbd>
          </label>
          <span className="cdos-rov-result" role="status">
            {filtered.length} {filtered.length === 1 ? 'receita visível' : 'receitas visíveis'}
          </span>
        </div>

        <div className="cdos-rov-grid">
          {filtered.map((item, i) => (
            <article
              className="cdos-rov-card"
              key={item.file}
              style={{ '--rov-accent': item.accent, '--rov-order': i } as NativeStyle}
            >
              <div className="cdos-rov-card-top">
                <span className="cdos-rov-card-index">{item.index} / ROV</span>
                <span className="cdos-rov-kind">{item.kind}</span>
              </div>
              <h2>{item.title}</h2>
              <p>{item.summary}</p>
              <div className="cdos-rov-card-bottom">
                <span className="cdos-rov-filename" title={item.file}>
                  {item.file}
                </span>
                <button onClick={event => openRecipe(item, event)} type="button">
                  Abrir e copiar <ArrowRight aria-hidden="true" size={14} />
                </button>
              </div>
            </article>
          ))}
        </div>
        {!filtered.length && (
          <div className="cdos-rov-empty">
            Nenhum template corresponde à busca atual.
            <button
              onClick={() => {
                setSearch('')
                setCategory('all')
                searchRef.current?.focus()
              }}
              type="button"
            >
              Limpar filtros
            </button>
          </div>
        )}
      </section>

      <footer className="cdos-rov-footer">
        <BookOpen aria-hidden="true" size={14} />
        <span>Local · sem dependência externa</span>
        <span>
          Owner: <strong>ROV</strong> · prova obrigatória
        </span>
      </footer>

      {opened && (
        <div
          className="cdos-rov-backdrop"
          onMouseDown={event => {
            if (event.target === event.currentTarget) {
              closeRecipe()
            }
          }}
        >
          <section aria-labelledby="cdos-rov-modal-title" aria-modal="true" className="cdos-rov-dialog" role="dialog">
            <header className="cdos-rov-dialog-header">
              <div>
                <span className="cdos-rov-dialog-label">
                  {opened.index} / {opened.kind} · {opened.file}
                </span>
                <h2 id="cdos-rov-modal-title">{opened.title}</h2>
              </div>
              <div className="cdos-rov-dialog-actions">
                <button className="cdos-rov-primary" onClick={copyRecipe} type="button">
                  <Copy aria-hidden="true" size={16} /> Copiar template
                </button>
                <button onClick={closeRecipe} ref={closeRef} type="button">
                  <X aria-hidden="true" size={17} /> Fechar
                </button>
              </div>
            </header>
            <div className="cdos-rov-dialog-body">
              <pre>{opened.content || 'Conteúdo não encontrado.'}</pre>
            </div>
          </section>
        </div>
      )}
      {toast && (
        <div className="cdos-rov-toast" role="status">
          {toast}
        </div>
      )}
    </section>
  )
}

/** The original ROV gallery lives inside the native Library, not a parallel route or engine. */
export function RovLibraryPage(props: ComponentProps<'section'>) {
  const { t } = useI18n()
  const copy = useLibraryCopy()
  const navigate = useNavigate()
  const { items, checkedAt } = useItemIndex({ autoRefresh: false })
  const [scrollNode, setScrollNode] = useState<HTMLDivElement | null>(null)
  const [sentinelNode, setSentinelNode] = useState<HTMLDivElement | null>(null)
  const stickyPinned = usePageStickyTitle(scrollNode, sentinelNode)
  const tabs = [
    ...ARTIFACT_FILTERS.map(id => ({
      id,
      label: copy.tabs[id],
      meta: checkedAt === null ? null : id === 'all' ? items.length : items.filter(item => item.kind === id).length
    })),
    { id: 'rov', label: 'ROV Livraria', meta: null }
  ]
  return (
    <section {...props} aria-label={t.simplifiedAgents.library} className="library-page" data-page-surface="">
      <div className="library-stage page-stage" data-scrolls="" ref={setScrollNode}>
        <PageHeader description={t.pageDescriptions.library} title={t.simplifiedAgents.library} />
        <PageHeaderSentinel ref={setSentinelNode} />
        <PageStickyBar
          showTitle={stickyPinned}
          tabs={
            <PageTabs
              label={t.simplifiedAgents.library}
              onChange={id => {
                if (id !== 'rov') {
                  void navigate('/artifacts?tab=' + id)
                }
              }}
              tabs={tabs}
              value="rov"
            />
          }
          title={t.simplifiedAgents.library}
        />
        <RovGallery />
      </div>
    </section>
  )
}
