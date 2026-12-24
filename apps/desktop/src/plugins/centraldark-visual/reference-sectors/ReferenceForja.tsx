 // @ts-nocheck
 import { ArrowRight, Boxes, Download, Layers, Newspaper, RefreshCw } from "lucide-react"
 import { BrandMark } from "./reference-forja-brand"
 import { HackeryButton } from "./reference-forja-button"
 import "./reference-forja.css"
 import { useState } from "react"
 import ForjaInventory from "./ForjaInventory"
 import ForjaReleaseCatalog from "./ForjaReleaseCatalog"
function LauncherWelcome({ onForja, onInstall, onCatalog, installLabel, embedded }: {
  onForja: () => void
  onInstall: () => void
  onCatalog: () => void
  installLabel: string
  embedded: boolean
}) {
  const loading=false,news=[],featured=null,answered=0,native=false,simulated=false;
  const setLoading=()=>{},setRefresh=()=>{},dateLabel=()=> "Sem consulta";
  return (
    <section aria-label="Central de instalações" className="centraldark-launcher">
      <div className="centraldark-launcher-grid">
        <aside aria-label="Notícias / Releases" className="centraldark-launcher-news">
          <header className="centraldark-launcher-news-head">
            <span><Newspaper aria-hidden="true" size={15} /> Notícias / Releases</span>
            <button aria-label="Consultar notícias" disabled title="Consultar notícias"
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
            ) : <p className="centraldark-launcher-muted">{answered ? 'Nenhuma publicação disponível nas fontes respondidas.' : 'Consulta de publicações não realizada nesta prévia.'}</p>}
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
            {!embedded && (native || simulated) && null}
          </div>
        </div>
      </div>
      <footer className="centraldark-launcher-dock">
        <div><span>AMBIENTE</span><strong>{embedded ? 'Harness / DEV CASA' : native ? 'Instalador nativo' : simulated ? 'Simulação DEV' : 'Prévia web'}</strong></div>
        <div aria-live="polite"><span>PUBLICAÇÕES</span><strong>{loading ? 'Consultando...' : 'Não consultadas'}</strong></div>
        <div><span>VERSÕES INSTALADAS</span><strong>Inventário a validar</strong></div>
      </footer>
    </section>
  )
}

const noCore={info:async()=>{throw Error("Ponte DEV CASA indisponível nesta prévia")},run:async()=>{throw Error("Consulta não integrada")}}
export function ReferenceForja(){
 const [page,setPage]=useState<"welcome"|"inventory"|"plan"|"catalog">("welcome");
 const back=()=>setPage("welcome");
 return <div className="centraldark-embedded-forja">
 {page==="welcome"&&<LauncherWelcome embedded installLabel="Planejar instalação" onCatalog={()=>setPage("catalog")} onForja={()=>setPage("inventory")} onInstall={()=>setPage("plan")}/>} 
 {page==="inventory"&&<ForjaInventory api={noCore} onBack={back} readOnly unavailableReason="Ponte DEV CASA indisponível nesta prévia visual."/>}
 {page==="catalog"&&<ForjaReleaseCatalog loadInventory={undefined} onBack={back}/>}
 {page==="plan"&&<section className="p-6"><button className="rounded border px-4 py-2" onClick={back} type="button">Voltar</button><h1>DEV CASA - plano de instalação</h1><p>Esta etapa consulta as dependências do ambiente configurado. Não inicia instalação nem reinstalação.</p><p role="status">Consulta ao Core não realizada nesta prévia.</p></section>}
 </div>
}
