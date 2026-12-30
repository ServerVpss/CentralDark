import { Button, host } from '@hermes/plugin-sdk'
import { PageHeader } from '@hermes/plugin-sdk'
import { PageCard } from '@hermes/plugin-sdk'
import { useState } from 'react'

import data from './control-room-content.json'

const kinds = ['Todos', 'Descoberta', 'Correção', 'Pendência', 'Hipótese']
const statuses: Record<string, string> = {
  proven: 'Comprovado no registro original',
  missing: 'Pendente no registro original',
  broken: 'Falha no registro original'
}

export function HistoricalRecordsPage() {
  const [kind, setKind] = useState('Todos')
  const records = data.records.filter(record => kind === 'Todos' || record.type === kind)
  return (
    <section aria-label="Missões e registros" className="library-page" data-page-surface="">
      <div className="library-stage page-stage" data-scrolls="">
        <PageHeader
          description="Registros históricos da referência CentralDark. Não representam o estado atual."
          title="Missões e registros"
        />
        <div className="flex flex-col gap-3 p-4">
          <div aria-label="Tipo de registro" className="flex flex-wrap items-center gap-2" role="group">
            <Button onClick={() => host.navigate('/sala-de-controle')} type="button" variant="secondary">
              Voltar à Sala de Controle
            </Button>
            {kinds.map(value => (
              <Button
                aria-pressed={kind === value}
                key={value}
                onClick={() => setKind(value)}
                type="button"
                variant={kind === value ? 'secondary' : 'ghost'}
              >
                {value}
              </Button>
            ))}
          </div>
          <p>
            {records.length} registros históricos · {data.source}
          </p>
          {records.map(record => (
            <PageCard className="p-4 flex flex-col gap-2" key={record.id}>
              <p className="text-xs text-muted-foreground">
                {record.type} · {record.basis} · {record.date} {record.time}
              </p>
              <h3 className="font-semibold">{record.title}</h3>
              <p>{record.body}</p>
              <p className="text-xs text-muted-foreground">{statuses[record.status] ?? record.status}</p>
            </PageCard>
          ))}
        </div>
      </div>
    </section>
  )
}
