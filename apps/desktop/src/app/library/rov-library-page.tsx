import { type ComponentProps, useMemo, useState } from 'react'
import { useNavigate } from 'react-router'
import { Button } from '@/components/ui/button'
import { useI18n } from '@/i18n'
import { ARTIFACT_FILTERS } from '../artifacts/artifact-utils'
import { PageHeader, PageTabs } from '../redesign/page-header'
import { PageCard } from '../redesign/page-section'
import data from '../../plugins/centraldark-visual/control-room-content.json'
import { useLibraryCopy } from './library-copy'

type Recipe = typeof data.templates[number]
const groups = [
  ['all', 'Todos'], ['navegar', 'Navegar'], ['orquestração', 'Orquestração'],
  ['auditoria', 'Auditoria'], ['reconciliação', 'Reconciliação'], ['runtime', 'Runtime e interface'], ['fechamento', 'Fechamento']
] as const

export function RovLibraryPage(props: ComponentProps<'section'>) {
  const { t } = useI18n()
  const copy = useLibraryCopy()
  const navigate = useNavigate()
  const [category, setCategory] = useState('all')
  const [query, setQuery] = useState('')
  const [opened, setOpened] = useState<Recipe | null>(null)
  const [message, setMessage] = useState('')
  const recipes = useMemo(() => data.templates.filter(recipe => {
    const matches = category === 'all' || recipe.category === category || (category === 'navegar' && Number(recipe.index) >= 12 && Number(recipe.index) <= 20)
    const term = query.trim().toLocaleLowerCase('pt-BR')
    return matches && [recipe.title, recipe.kind, recipe.summary, recipe.content].join(' ').toLocaleLowerCase('pt-BR').includes(term)
  }), [category, query])
  async function copyRecipe(recipe: Recipe) {
    try { await navigator.clipboard.writeText(recipe.content); setMessage('Receita copiada.') }
    catch { setMessage('Não foi possível copiar. Selecione o texto da receita.') }
  }
  return <section {...props} aria-label={t.simplifiedAgents.library} className="library-page" data-page-surface="">
    <div className="library-stage page-stage" data-scrolls="">
      <PageHeader title={t.simplifiedAgents.library} description="Receitas operacionais verificáveis da referência CentralDark." />
      <div className="px-4"><PageTabs label={t.simplifiedAgents.library} value="rov"
        tabs={[...ARTIFACT_FILTERS.map(id => ({ id, label: copy.tabs[id] })), { id: 'rov', label: 'ROV Livraria', meta: data.templates.length }]}
        onChange={id => { if (id !== 'rov') navigate('/artifacts?tab=' + id) }} /></div>
      <div className="flex flex-col gap-3 p-4">
        <div role="group" aria-label="Categorias de receitas" className="flex flex-wrap gap-2">
          {groups.map(([id, label]) => <Button key={id} type="button" aria-pressed={category === id} variant={category === id ? 'secondary' : 'ghost'} onClick={() => { setCategory(id); setOpened(null); setMessage('') }}>{label}</Button>)}
        </div>
        <label className="flex flex-col gap-2">Buscar receitas
          <input className="rounded border border-border bg-background p-2" value={query} onChange={event => { setQuery(event.target.value); setOpened(null) }} />
        </label>
        <p>{recipes.length} de {data.templates.length} receitas · {data.source}</p>
        {opened ? <PageCard className="p-4 flex flex-col gap-3">
          <div className="flex gap-2"><Button type="button" variant="secondary" onClick={() => { setOpened(null); setMessage('') }}>Voltar às receitas</Button><Button type="button" onClick={() => void copyRecipe(opened)}>Copiar receita</Button></div>
          <h2 className="font-semibold">{opened.title}</h2><p role="status">{message}</p><pre className="whitespace-pre-wrap break-words select-text">{opened.content}</pre>
        </PageCard> : <div className="grid gap-3" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 240px), 1fr))' }}>
          {recipes.map(recipe => <PageCard key={recipe.index} className="flex flex-col gap-2 p-4"><p className="text-xs text-muted-foreground">{recipe.index} · {recipe.kind}</p><h3 className="font-semibold">{recipe.title}</h3><p>{recipe.summary}</p><Button type="button" variant="secondary" onClick={() => { setOpened(recipe); setMessage('') }}>Abrir {recipe.title}</Button></PageCard>)}
        </div>}
      </div>
    </div>
  </section>
}
