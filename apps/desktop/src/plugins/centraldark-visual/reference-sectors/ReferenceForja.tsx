import './reference-forja.css'

import { ArrowRight, Boxes, Download, Layers, Newspaper, RefreshCw } from 'lucide-react'
import { useState } from 'react'

import ForjaInventory from './ForjaInventory'
import ForjaReleaseCatalog from './ForjaReleaseCatalog'
import { BrandMark } from './reference-forja-brand'
import { HackeryButton } from './reference-forja-button'
function LauncherWelcome({
  onForja,
  onInstall,
  onCatalog,
  installLabel,
  embedded
}: {
  onForja: () => void
  onInstall: () => void
  onCatalog: () => void
  installLabel: string
  embedded: boolean
}) {
  return (
    <section aria-label="Central de instalações" className="centraldark-launcher">
      <div className="centraldark-launcher-grid">
        <aside aria-label="Notícias / Releases" className="centraldark-launcher-news">
          <header className="centraldark-launcher-news-head">
            <span>
              <Newspaper aria-hidden="true" size={15} /> Notícias / Releases
            </span>
            <button aria-label="Consultar notícias" disabled type="button">
              <RefreshCw size={15} />
            </button>
          </header>
          <div aria-live="polite" className="centraldark-launcher-news-content">
            <p className="centraldark-launcher-muted">Consulta de publicações não realizada nesta prévia.</p>
          </div>
          <button className="centraldark-launcher-link centraldark-launcher-news-all" onClick={onCatalog} type="button">
            Todas as publicações <ArrowRight aria-hidden="true" size={15} />
          </button>
        </aside>

        <div className="centraldark-launcher-hero">
          <div aria-hidden="true" className="centraldark-launcher-art" />
          <div className="centraldark-launcher-center centraldark-install-card">
            <BrandMark className="centraldark-launcher-mark" />
            <p className="centraldark-launcher-kicker">INSTALADOR UNIFICADO</p>
            <h1>CENTRALDARK-OS</h1>
            <p className="centraldark-launcher-subtitle">
              Um único ponto de entrada para instalar, inventariar e gerenciar seu ambiente.
            </p>
            <div className="centraldark-launcher-actions">
              <HackeryButton
                className="centraldark-launcher-primary"
                disabled={!embedded}
                label={
                  <>
                    <Download aria-hidden="true" size={16} /> {installLabel}
                  </>
                }
                onClick={onInstall}
              />
              <HackeryButton
                label={
                  <>
                    <Boxes aria-hidden="true" size={16} /> Inventário / DEV CASA
                  </>
                }
                onClick={onForja}
              />
              <HackeryButton
                label={
                  <>
                    <Layers aria-hidden="true" size={16} /> Central de releases
                  </>
                }
                onClick={onCatalog}
              />
            </div>
          </div>
        </div>
      </div>
      <footer className="centraldark-launcher-dock">
        <div>
          <span>AMBIENTE</span>
          <strong>{embedded ? 'Harness / DEV CASA' : 'Prévia web'}</strong>
        </div>
        <div aria-live="polite">
          <span>PUBLICAÇÕES</span>
          <strong>Não consultadas</strong>
        </div>
        <div>
          <span>VERSÕES INSTALADAS</span>
          <strong>Inventário a validar</strong>
        </div>
      </footer>
    </section>
  )
}

const noCore = {
  info: async () => {
    throw Error('Ponte DEV CASA indisponível nesta prévia')
  },
  run: async () => {
    throw Error('Consulta não integrada')
  }
}
export function ReferenceForja() {
  const [page, setPage] = useState<'welcome' | 'inventory' | 'plan' | 'catalog'>('welcome')
  const back = () => setPage('welcome')
  return (
    <div className="centraldark-embedded-forja">
      {page === 'welcome' && (
        <LauncherWelcome
          embedded
          installLabel="Planejar instalação"
          onCatalog={() => setPage('catalog')}
          onForja={() => setPage('inventory')}
          onInstall={() => setPage('plan')}
        />
      )}
      {page === 'inventory' && (
        <ForjaInventory
          api={noCore}
          onBack={back}
          readOnly
          unavailableReason="Ponte DEV CASA indisponível nesta prévia visual."
        />
      )}
      {page === 'catalog' && <ForjaReleaseCatalog loadInventory={undefined} onBack={back} />}
      {page === 'plan' && (
        <section className="p-6">
          <button className="rounded border px-4 py-2" onClick={back} type="button">
            Voltar
          </button>
          <h1>DEV CASA - plano de instalação</h1>
          <p>Esta etapa consulta as dependências do ambiente configurado. Não inicia instalação nem reinstalação.</p>
          <p role="status">Consulta ao Core não realizada nesta prévia.</p>
        </section>
      )}
    </div>
  )
}
