import { useEffect, useState } from 'react'

import { HackeryButton } from '../components/hackery-button'
import { fetchReleaseCatalog, type ReleaseResult } from '../lib/release-catalog'

export default function ReleaseCatalog({ onBack }: { onBack: () => void }) {
  const [rows, setRows] = useState<ReleaseResult[]>([])
  const [loading, setLoading] = useState(true)
  const [refresh, setRefresh] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    void fetchReleaseCatalog(fetch, controller.signal).then(result => {
      if (!controller.signal.aborted) {
        setRows(result)
        setLoading(false)
      }
    })
    return () => controller.abort()
  }, [refresh])

  return (
    <section className="hermes-fade-in h-full overflow-y-auto px-8 py-6 text-foreground">
      <div className="mx-auto max-w-3xl">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="m-0 font-mono text-xs uppercase tracking-widest text-primary">CentralDark · OS</p>
            <h1 className="mt-1 text-2xl font-semibold">Central de releases</h1>
            <p className="mt-1 text-sm text-muted-foreground">Triagem somente leitura · publicações recentes</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <HackeryButton label="Voltar" onClick={onBack} />
            <HackeryButton label="Consultar" loading={loading} disabled={loading} onClick={() => {setLoading(true); setRefresh(value => value + 1)}} />
          </div>
        </div>
        <p className="mt-4 rounded-md border border-(--stroke-nous) p-3 text-sm text-muted-foreground">
          Releases próprios são candidatos de distribuição. Releases oficiais são referências de evolução.
          A compatibilidade, a versão instalada e a origem do runtime ainda precisam da triagem nativa.
          Nenhum pacote será baixado ou instalado nesta tela.
        </p>
        <div aria-live="polite" aria-busy={loading} className="mt-4">
          {loading ? <p className="text-sm text-muted-foreground">Consultando origens autorizadas...</p> : rows.map(row => (
            <article key={row.source.repo} className="border-b border-(--stroke-nous) py-4">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 className="text-base font-semibold">{row.source.name}</h2>
                <span className="font-mono text-xs text-primary">{row.source.kind === 'fork' ? 'Fork próprio' : 'Upstream · referência'}</span>
              </div>
              <p className="mt-1 break-all font-mono text-xs text-muted-foreground">{row.source.repo}</p>
              {row.status === 'unavailable' && <p className="mt-2 text-sm text-muted-foreground">Consulta indisponível. Verifique acesso ou conexão.</p>}
              {row.status === 'empty' && <p className="mt-2 text-sm text-muted-foreground">Nenhum release publicado nesta consulta.</p>}
              {row.releases.map(item => (
                <div key={item.tag} className="mt-2 flex flex-wrap items-center justify-between gap-2 text-sm">
                  <span className="break-all font-mono">{item.tag}</span>
                  <span className="text-xs text-muted-foreground">{item.prerelease ? 'Pré-release' : 'Estável'} · {item.assets} arquivos</span>
                </div>
              ))}
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
