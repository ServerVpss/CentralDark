import { useState } from 'react'

import { HackeryButton } from './reference-forja-button'
import {
  comparePublishedVersion,
  type InstalledComponent,
  RELEASE_SOURCES,
  type ReleaseResult,
  upstreamReviewLinks
} from './shared-release-catalog'

export default function ReleaseCatalog({
  onBack,
  loadInventory,
  openExternal
}: {
  onBack: () => void
  loadInventory: (() => Promise<InstalledComponent[]>) | undefined
  openExternal?: (url: string) => Promise<void>
}) {
  const [rows, setRows] = useState<ReleaseResult[]>(() =>
    RELEASE_SOURCES.map(source => ({ source, status: 'unavailable', releases: [] }))
  )
  const [loading] = useState(false)
  const [refresh, setRefresh] = useState(0)
  const [inventory, setInventory] = useState<InstalledComponent[] | null>(null)
  const [inventoryError, setInventoryError] = useState(false)
  const [linkError, setLinkError] = useState(false)
  const openReview = (_url: string) => setLinkError(true)
  // Catalog sources only; no automatic network request in the visual preview.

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
            <HackeryButton disabled label="Consultar" loading={loading} onClick={() => {}} />
          </div>
        </div>
        <p className="mt-4 rounded-md border border-(--stroke-nous) p-3 text-sm text-muted-foreground">
          Releases próprios são candidatos de distribuição. Releases oficiais são referências de evolução. O inventário
          local apresenta evidências de versão, não comprova origem binária ou compatibilidade. Nenhum pacote será
          baixado ou instalado nesta tela.
        </p>
        <div aria-live="polite" className="mt-3 rounded-md border border-(--stroke-nous) p-3">
          <h2 className="text-sm font-semibold">Inventário local · somente leitura</h2>
          {!loadInventory ? (
            <p className="text-xs text-muted-foreground">Inventário nativo indisponível nesta prévia.</p>
          ) : inventoryError ? (
            <p className="text-xs text-muted-foreground">Consulta local indisponível.</p>
          ) : !inventory ? (
            <p className="text-xs text-muted-foreground">Consultando instalação...</p>
          ) : (
            inventory.map(item => (
              <div className="mt-2 text-xs" key={item.component}>
                <p>
                  {item.component === 'hermes' ? 'Hermes' : 'OpenBot'}:{' '}
                  {item.version ??
                    (item.state === 'not-detected' ? 'Não detectado no caminho consultado' : 'Versão desconhecida')}
                </p>
                {item.commit && <p className="break-all text-muted-foreground">Commit do stamp: {item.commit}</p>}
                {item.stampDirty === true && <p className="text-muted-foreground">Stamp registra alterações locais.</p>}
                {item.configuredFeed && (
                  <p className="break-all text-muted-foreground">
                    Feed configurado (não prova origem): {item.configuredFeed}
                  </p>
                )}
              </div>
            ))
          )}
        </div>
        {linkError && (
          <p className="text-xs text-muted-foreground" role="alert">
            Não foi possível abrir o GitHub.
          </p>
        )}
        <div aria-busy={loading} aria-live="polite" className="mt-4">
          {loading ? (
            <p className="text-sm text-muted-foreground">Consultando origens autorizadas...</p>
          ) : (
            rows.map(row => (
              <article className="border-b border-(--stroke-nous) py-4" key={row.source.repo}>
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h2 className="text-base font-semibold">{row.source.name}</h2>
                  <span className="font-mono text-xs text-primary">
                    {row.source.kind === 'fork' ? 'Fork próprio' : 'Upstream · referência'}
                  </span>
                </div>
                <p className="mt-1 break-all font-mono text-xs text-muted-foreground">{row.source.repo}</p>
                {row.status === 'unavailable' && (
                  <p className="mt-2 text-sm text-muted-foreground">Consulta não realizada nesta prévia.</p>
                )}
                {row.status === 'empty' && (
                  <p className="mt-2 text-sm text-muted-foreground">Nenhum release publicado nesta consulta.</p>
                )}
                {row.releases.map(item => {
                  const component =
                    row.source.repo === 'NousResearch/hermes-agent'
                      ? 'hermes'
                      : row.source.repo === 'nightly-labs/openbot'
                        ? 'openbot'
                        : null
                  const review = upstreamReviewLinks(row.source, item)
                  const local = component ? inventory?.find(entry => entry.component === component) : undefined
                  const relation =
                    local?.state === 'observed' && !item.prerelease
                      ? comparePublishedVersion(local.version, item.tag)
                      : 'unknown'
                  return (
                    <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-sm" key={item.tag}>
                      <span className="break-all font-mono">{item.tag}</span>
                      <span className="text-xs text-muted-foreground">
                        {item.prerelease ? 'Pré-release' : 'Estável'} · {item.assets} arquivos
                      </span>
                      {relation !== 'unknown' && (
                        <span className="text-xs text-muted-foreground">
                          {relation === 'newer'
                            ? 'Publicação acima da base local'
                            : relation === 'same'
                              ? 'Mesma versão base'
                              : 'Publicação abaixo da base local'}{' '}
                          · referência
                        </span>
                      )}
                      {review && (
                        <div className="w-full space-y-1 text-xs">
                          <p className="text-muted-foreground">Triagem no fork: {review.destination}</p>
                          <div className="flex flex-wrap gap-3">
                            <button className="underline" onClick={() => openReview(review.releaseUrl)} type="button">
                              Ver release
                            </button>
                            <button
                              className="underline"
                              onClick={() => openReview(review.existingIssuesUrl)}
                              type="button"
                            >
                              Buscar issue
                            </button>
                            <button
                              className="underline"
                              onClick={() => openReview(review.existingPrsUrl)}
                              type="button"
                            >
                              Buscar PR
                            </button>
                            <button
                              className="underline"
                              onClick={() => openReview(review.draftIssueUrl)}
                              type="button"
                            >
                              Preparar avaliação
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  )
                })}
              </article>
            ))
          )}
        </div>
      </div>
    </section>
  )
}
