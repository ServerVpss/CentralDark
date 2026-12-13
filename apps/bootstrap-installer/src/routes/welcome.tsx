import { ArrowRight, Boxes, Download, Layers, Newspaper, RefreshCw } from 'lucide-react'
import { type CSSProperties, useEffect, useState } from 'react'

import { BrandMark } from '../components/brand-mark'
import { HackeryButton } from '../components/hackery-button'
import { fetchReleaseCatalog, RELEASE_SOURCES, type ReleaseResult, selectLauncherNews } from '../lib/release-catalog'

/*
 * Welcome screen.
 *
 * Mirrors the desktop's chat intro (apps/desktop/src/components/chat/intro.tsx):
 *   - HERMES AGENT wordmark rendered in Collapse Bold, uppercase, tracked
 *   - mix-blend-plus-lighter so the type "glows" on the canvas
 *   - fit-text utility so the wordmark sizes itself to the column
 *
 * No install-path footer. The default install location is correct for
 * 99% of users; the rest will use the CLI installer with a -HermesHome
 * flag. Showing %LOCALAPPDATA% to grandma is developer-brain.
 */
export default function Welcome({ onForja, onInstall, onCatalog, installLabel = "Instalar", embedded = false }: { onForja: () => void; onInstall: () => void; onCatalog?: () => void; installLabel?: string; embedded?: boolean }) {
  if (onCatalog) {
    return <LauncherWelcome embedded={embedded} installLabel={installLabel} onCatalog={onCatalog} onForja={onForja} onInstall={onInstall} />
  }

  return (
    <div className="centraldark-install-screen hermes-fade-in flex h-full flex-col items-center justify-center gap-10 px-12 py-10">
      {/* Hero — same recipe the desktop's chat/intro.tsx uses */}
      <div className="centraldark-install-card w-full max-w-2xl min-w-0 text-center">
        <BrandMark className="centraldark-install-mark mx-auto mb-6" />
        <p
          className="centraldark-install-title fit-text mx-auto mb-4 w-full font-['Collapse'] font-bold uppercase leading-[0.9] tracking-[0.08em] text-midground mix-blend-plus-lighter dark:text-foreground/90"
          style={
            {
              '--fit-text-line-height': '0.9',
              '--fit-text-max': '6rem',
              '--fit-text-min': '2.5rem'
            } as CSSProperties
          }
        >
          <span>
            <span>CENTRALDARK-OS</span>
          </span>
          <span aria-hidden="true">CENTRALDARK-OS</span>
        </p>

        <p className="m-0 text-center text-base leading-normal tracking-tight text-muted-foreground">
          {embedded ? "Ambiente Linux opcional. Consulte o inventário e o plano incremental antes de instalar." : "O agente que cresce com você. Configuraremos tudo em segundo plano — leva apenas alguns minutos."}
        </p>
        <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <HackeryButton className="centraldark-install-button" label={installLabel} onClick={onInstall} />
          <HackeryButton className="centraldark-install-button" label="Inventário / DEV CASA" onClick={onForja} />
        </div>
        {onCatalog && <HackeryButton className="centraldark-install-button mt-3 w-full justify-center" label="Central de releases" onClick={onCatalog} />}
      </div>
    </div>
  )
}

function LauncherWelcome({ onForja, onInstall, onCatalog, installLabel, embedded }: {
  onForja: () => void
  onInstall: () => void
  onCatalog: () => void
  installLabel: string
  embedded: boolean
}) {
  const [rows, setRows] = useState<ReleaseResult[]>([])
  const [loading, setLoading] = useState(true)
  const [refresh, setRefresh] = useState(0)
  const native = '__TAURI_INTERNALS__' in window
  const simulated = !native && import.meta.env.DEV && new URLSearchParams(window.location.search).get('fake') === 'install'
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
  const news = selectLauncherNews(rows)
  const featured = news[0]
  const answered = rows.filter(row => row.status !== 'unavailable').length

  const dateLabel = (value: string | null) => {
    const parsed = Date.parse(value ?? '')

    return Number.isFinite(parsed) ? new Intl.DateTimeFormat('pt-BR', { dateStyle: 'medium', timeZone: 'UTC' }).format(parsed) : 'Data não informada'
  }

  return (
    <section aria-label="Central de instalações" className="centraldark-launcher">
      <div className="centraldark-launcher-grid">
        <aside aria-label="Notícias / Releases" className="centraldark-launcher-news">
          <header className="centraldark-launcher-news-head">
            <span><Newspaper aria-hidden="true" size={15} /> Notícias / Releases</span>
            <button aria-label="Consultar notícias" disabled={loading} onClick={() => {setLoading(true); setRefresh(value => value + 1)}} title="Consultar notícias"
              type="button"><RefreshCw size={15} /></button>
          </header>
          <div aria-busy={loading} aria-live="polite" className="centraldark-launcher-news-content">
            {loading ? <p className="centraldark-launcher-muted">Consultando publicações...</p> : featured ? (
              <>
                <p className="centraldark-launcher-kicker">{featured.source.kind === 'fork' ? 'RELEASE PRÓPRIO' : 'UPSTREAM · REFERÊNCIA'} · {dateLabel(featured.item.publishedAt)}</p>
                <h2>{featured.source.name}</h2>
                <p className="centraldark-launcher-feature-tag">{featured.item.tag}</p>
                <p className="centraldark-launcher-muted">{featured.item.prerelease ? 'Pré-release' : 'Release estável'} publicado. {featured.source.kind === 'upstream' ? 'Referência para avaliação do fork.' : 'Consulte os detalhes e a origem na central.'}</p>
                <button className="centraldark-launcher-link" onClick={onCatalog} type="button">Ver release <ArrowRight aria-hidden="true" size={15} /></button>
                {news.length > 1 && <div className="centraldark-launcher-recent">
                  <p className="centraldark-launcher-kicker">MAIS NOVIDADES</p>
                  {news.slice(1, 4).map(({ source, item }) => (
                    <button className="centraldark-launcher-news-item" key={source.repo} onClick={onCatalog} type="button">
                      <span><strong>{source.name}</strong><small>{item.tag} · {source.kind === 'fork' ? 'Próprio' : 'Upstream'}</small></span>
                      <ArrowRight aria-hidden="true" size={15} />
                    </button>
                  ))}
                </div>}
              </>
            ) : <p className="centraldark-launcher-muted">{answered ? 'Nenhuma publicação disponível nas fontes respondidas.' : 'Não foi possível consultar as fontes. Tente novamente.'}</p>}
          </div>
          <button className="centraldark-launcher-link centraldark-launcher-news-all" onClick={onCatalog} type="button">Todas as publicações <ArrowRight aria-hidden="true" size={15} /></button>
        </aside>

        <div className="centraldark-launcher-hero">
          <div aria-hidden="true" className="centraldark-launcher-art" />
          <div className="centraldark-launcher-center centraldark-install-card">
            <BrandMark className="centraldark-launcher-mark" />
            <p className="centraldark-launcher-kicker">INSTALADOR UNIFICADO</p>
            <h1>CENTRALDARK-OS</h1>
            <p className="centraldark-launcher-subtitle">Um único ponto de entrada para instalar, inventariar e gerenciar seu ambiente.</p>
            <div className="centraldark-launcher-actions">
              <HackeryButton className="centraldark-launcher-primary" disabled={!embedded && !native && !simulated}
                label={<><Download aria-hidden="true" size={16} /> {installLabel}</>} onClick={onInstall} />
              <HackeryButton label={<><Boxes aria-hidden="true" size={16} /> Inventário / DEV CASA</>} onClick={onForja} />
              <HackeryButton label={<><Layers aria-hidden="true" size={16} /> Central de releases</>} onClick={onCatalog} />
            </div>
          </div>
        </div>
      </div>
      <footer className="centraldark-launcher-dock">
        <div><span>AMBIENTE</span><strong>{embedded ? 'Harness / DEV CASA' : native ? 'Instalador nativo' : simulated ? 'Simulação DEV' : 'Prévia web'}</strong></div>
        <div aria-live="polite"><span>PUBLICAÇÕES</span><strong>{loading ? 'Consultando...' : answered + '/' + RELEASE_SOURCES.length + ' fontes responderam'}</strong></div>
        <div><span>VERSÕES INSTALADAS</span><strong>Inventário a validar</strong></div>
      </footer>
    </section>
  )
}
