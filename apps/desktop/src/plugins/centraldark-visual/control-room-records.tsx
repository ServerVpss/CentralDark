import { useState } from 'react'
import { Button, host } from '@hermes/plugin-sdk'
import { PageHeader } from '@/app/redesign/page-header'
import { PageCard } from '@/app/redesign/page-section'
import data from './control-room-content.json'

const kinds = ['Todos', 'Descoberta', 'Correção', 'Pendência', 'Hipótese']
const statuses: Record<string, string> = { proven: 'Comprovado no registro original', missing: 'Pendente no registro original', broken: 'Falha no registro original' }

export function HistoricalRecordsPage() {
  const [kind, setKind] = useState('Todos')
  const records = data.records.filter(record => kind === 'Todos' || record.type === kind)
  return <section className="library-page" data-page-surface="" aria-label="Missões e registros">
    <div className="library-stage page-stage" data-scrolls="">
      <PageHeader title="Missões e registros" description="Registros históricos da referência CentralDark. Não representam o estado atual." />
      <div className="flex flex-col gap-3 p-4">
        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Tipo de registro">
          <Button onClick={() => host.navigate('/sala-de-controle')} type="button" variant="secondary">Voltar à Sala de Controle</Button>
          {kinds.map(value => <Button key={value} type="button" aria-pressed={kind === value} variant={kind === value ? 'secondary' : 'ghost'} onClick={() => setKind(value)}>{value}</Button>)}
        </div>
        <p>{records.length} registros históricos · {data.source}</p>
        {records.map(record => <PageCard key={record.id} className="p-4 flex flex-col gap-2">
          <p className="text-xs text-muted-foreground">{record.type} · {record.basis} · {record.date} {record.time}</p>
          <h3 className="font-semibold">{record.title}</h3><p>{record.body}</p>
          <p className="text-xs text-muted-foreground">{statuses[record.status] ?? record.status}</p>
        </PageCard>)}
      </div>
    </div>
  </section>
}
