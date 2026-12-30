import { Button, host } from '@hermes/plugin-sdk'
import { ArrowRight } from 'lucide-react'
import data from './sections.json'
import { sectorDestinations } from './reference-sectors/ReferenceSectorPage'

const known = new Set(sectorDestinations.map(item => item.id))
const icons = ['compass','pulse','project','tools','hubot','mail']
export const controlGroups = data.sections.map((section,index) => ({
  id: String(index + 1),
  label: section.label,
  codicon: icons[index],
  items: (section.label === 'Acompanhar' ? [...section.items, ['evidencias','Evidências','✓']] : section.items)
    .filter(([id]) => id === 'hermes' || known.has(id))
}))
export function ControlGroup({ index }: { index: number }) {
  const group = controlGroups[index]
  if (!group) return null
  return <section className="h-full overflow-y-auto p-6" aria-label={group.label}>
    <header className="mb-5"><p className="text-sm text-muted-foreground">CentralDark · Sala de Controle</p><h1 className="text-2xl font-semibold">{group.label}</h1></header>
    <div className="grid gap-3 sm:grid-cols-2">
      {group.items.map(([id,label,glyph]) => <Button className="h-auto min-h-14 justify-between gap-3 px-4 text-left" key={id} variant="outline" onClick={() => host.navigate(id === 'hermes' ? '/' : '/centraldark-preview/' + id)}>
        <span className="flex items-center gap-3"><span aria-hidden="true" className="text-lg">{glyph}</span>{label}</span><ArrowRight size={16}/></Button>)}
    </div>
  </section>
}
