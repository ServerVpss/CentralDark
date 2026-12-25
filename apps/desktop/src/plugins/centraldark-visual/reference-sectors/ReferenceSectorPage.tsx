import { Sparkles } from "lucide-react"
import { useState } from "react"
import { host } from "@hermes/plugin-sdk"
import { CockpitBridge } from "./CockpitBridge"
import { ConstructorPage } from "./ConstructorPage"
import { ReferenceForja } from "./ReferenceForja"
import { ReferenceTopTools } from "../followup-reference"
import data from "../followup-reference.json"
import "../followup-reference.css"

export const sectorDestinations = data.sections.flatMap(g=>g.items).filter(([id])=>id!=="hermes").map(([id,title])=>({id,title})).concat([{id:"evidencias",title:"Evidências"}])
const known=new Set(sectorDestinations.map(s=>s.id))
function navigate(target:string){
 const id=target.replace(/^cd:/,"")
 if(target==="overview")host.navigate("/centraldark-visao-geral"); else if(target==="compare")host.navigate("/centraldark-comparar"); else if(target==="register")host.navigate("/centraldark-historico"); else if(target==="queue")host.navigate("/centraldark-o-que-falta"); else if(id==="agent")host.navigate("/sala-de-controle");
 else if(id==="hermes"||id==="os")host.navigate("/")
 else if(known.has(id))host.navigate("/centraldark-preview/"+id)
}
export function ReferenceSectorPage({id}:{id:string}){
 const title=sectorDestinations.find(s=>s.id===id)?.title||id;const [skin,setSkin]=useState("default"),[request,setRequest]=useState(0);
 const cockpitContent=id==="builder-bolt"?"constructor":id==="evidencias"||id==="forja"||id==="gram"||id==="unigram"?undefined:"bridge"
 return <section className="cdos-followup-preview cdos-sector-preview" data-page-surface="" aria-label={title}>
  <main className="cdos-page" data-cdos-cockpit-content={cockpitContent} data-pele-cockpit={skin}>
   <header className="cdos-breadcrumb"><span>CENTRALDARK</span><b>/</b><strong>{title.toLocaleUpperCase("pt-BR")}</strong><ReferenceTopTools request={request} onNavigate={navigate} accent={skin} onAccent={setSkin}/></header>
   <div className="cdos-page-body" data-cdos-cockpit-content={cockpitContent}>{id==="evidencias"?<div className="cdos-stack"><div className="cdos-capability-head"><span className="cdos-eyebrow">CENTRALDARK · INSTINTO SUPERIOR</span><h1>Evidências</h1><p>Capacidade do Cockpit incorporada à navegação do sistema.</p></div><section className="cdos-panel"><header className="cdos-panel-heading"><Sparkles size={18}/><h2>Evidências</h2></header><div className="cdos-panel-body"><div className="cdos-capability-grid">{[["GOAL / RECEIPT","Definir objetivo, executar, verificar e registrar"],["Prova","SHA, logs e readback quando existentes"],["Estado","Verificações devem possuir comprovantes"]].map(([heading,description])=><article key={heading}><strong>{heading}</strong><small>{description}</small></article>)}</div></div></section></div>:id==="builder-bolt"?<><div className="cdos-preview-label">Prévia visual · rascunho local em memória</div><ConstructorPage onNavigate={navigate}/></>:id==="forja"?<ReferenceForja/>:id==="gram"||id==="unigram"?<div className="cdos-gram-host" style={{position:"relative",width:"100%",height:"100%",minHeight:360,display:"flex",alignItems:"center",justifyContent:"center"}}><span className="cdos-muted" role="status">Unigram nativo indisponível nesta instância de prévia visual.</span></div>:<CockpitBridge key={id} route={id} onNavigate={navigate} skin={skin} onSkin={setSkin} onLocate={()=>setRequest(n=>n+1)}/>}</div>
  </main>
 </section>
}