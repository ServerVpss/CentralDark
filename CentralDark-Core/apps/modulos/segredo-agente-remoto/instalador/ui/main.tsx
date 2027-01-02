import React, { useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { isTauri, invoke } from '@tauri-apps/api/core'
import { getCurrentWindow } from '@tauri-apps/api/window'
import { Copy, Minus, Square, X, ArrowRight, ArrowLeft, Check, ShieldCheck, Monitor, UserRound, Users, FolderOpen } from 'lucide-react'
import './styles.css'
const native=isTauri()
const steps=['Boas-vindas','Tipo de instalação','Confirmação']
type ResizeDirection = 'East' | 'North' | 'NorthEast' | 'NorthWest' | 'South' | 'SouthEast' | 'SouthWest' | 'West'

const resizeEdges: { direction: ResizeDirection; className: string }[] = [
  { direction: 'North', className: 'north' },
  { direction: 'South', className: 'south' },
  { direction: 'East', className: 'east' },
  { direction: 'West', className: 'west' },
  { direction: 'NorthEast', className: 'north-east' },
  { direction: 'NorthWest', className: 'north-west' },
  { direction: 'SouthEast', className: 'south-east' },
  { direction: 'SouthWest', className: 'south-west' },
]


function BrandMark({className='', ...props}:React.ComponentProps<'span'>) {
 return <span className={className} {...props}><img src="./eye.png" alt="CentralDark" draggable={false}/></span>
}
// CentralDark ROV brand vector. Geometry is intentionally symmetric around
// (16,16); motion is applied only by the standalone installer hero styles.
function AnimatedBrandMark({ className, ...props }: React.ComponentProps<'span'>) {
  return (
    <span
      aria-label="CentralDark"
      className={className || 'brand-eye'}
      role="img"
      {...props}
    >
      <span className="centraldark-rov-mark">
        <svg aria-hidden="true" className="centraldark-rov-eye" viewBox="0 0 32 32" fill="none">
          <g className="centraldark-rov-reticle" stroke="currentColor" strokeWidth={1.2}>
            <circle cx="16" cy="16" r="11.8" />
            <path d="M16 1.8V6M16 26V30.2M1.8 16H6M26 16H30.2" strokeLinecap="round" />
          </g>
          <g className="centraldark-rov-blink">
          <path className="centraldark-rov-lid" d="M5.2 16c5.7-7 15.9-7 21.6 0-5.7 7-15.9 7-21.6 0Z" stroke="currentColor" strokeWidth={1.35} />
          <g className="centraldark-rov-gaze">
            <circle cx="16" cy="16" r="4.1" stroke="currentColor" strokeWidth={1.35} />
            <circle cx="16" cy="16" r="1.65" fill="currentColor" />
          </g>
          </g>
        </svg>
      </span>
    </span>
  )
}

function App(){
 const [maximized,setMaximized]=useState(false)
 const [windowError,setWindowError]=useState('')
 const [step,setStep]=useState(0)
 const [scope,setScope]=useState<'currentUser'|'perMachine'>('currentUser')
 const [busy,setBusy]=useState(false)
 const [installMessage,setInstallMessage]=useState('')
 const [finished,setFinished]=useState(false)
 const runInstall=async()=>{
   if(!native||busy||finished)return
   setBusy(true)
   setInstallMessage('Aguardando a confirma\u00e7\u00e3o do assistente nativo do Windows.')
   try {
     const code=await invoke<number>('install_native',{scope,confirmed:true})
     setFinished(code===0)
     setInstallMessage(code===0?'Assistente nativo encerrado. Confira a instala\u00e7\u00e3o e abra o Agente Remoto.':'Instala\u00e7\u00e3o cancelada ou n\u00e3o conclu\u00edda (c\u00f3digo '+code+').')
   } catch(error) {
     setInstallMessage('N\u00e3o foi poss\u00edvel concluir: '+String(error))
   } finally {setBusy(false)}
 }
   useEffect(() => {
    if (!native) {return}
    const current = getCurrentWindow()
    let active = true
    let unlisten: (() => void) | undefined

    const sync = () => {
      void current.isMaximized().then(value => {
        if (active) {setMaximized(value)}
      }).catch(() => {})
    }

    sync()
    void current.onResized(sync).then(dispose => {
      if (active) {unlisten = dispose}
      else {dispose()}
    }).catch(() => {})

    return () => {
      active = false
      unlisten?.()
    }
  }, [])

  const control = (action: () => Promise<void>) => {
    if (!native) {return}
    setWindowError('')
    void action().catch(() => setWindowError('Não foi possível controlar a janela.'))
  }


 return (
  <div className="centraldark-native-shell">
      <header className="centraldark-native-titlebar">
        <div className="centraldark-titlebar-drag" data-tauri-drag-region
          onDoubleClick={() => control(() => getCurrentWindow().toggleMaximize())}
          title="Arraste para mover; dois cliques para maximizar">
          <BrandMark className="centraldark-titlebar-icon" data-tauri-drag-region />
          <span className="centraldark-titlebar-wordmark" data-tauri-drag-region>
            <span className="centraldark-titlebar-eyebrow" data-tauri-drag-region>CENTRALDARK</span>
            <strong data-tauri-drag-region>Segredo Agente Remoto — Instalador</strong>
          </span>
        </div>
        {windowError && <span className="centraldark-titlebar-error" role="alert">{windowError}</span>}
        <div aria-label="Controles da janela" className="centraldark-titlebar-controls">
          <button aria-label="Minimizar janela" className="centraldark-chrome-button" disabled={!native}
            onClick={() => control(() => getCurrentWindow().minimize())} title="Minimizar"
            type="button"><Minus size={17} /></button>
          <button aria-label={maximized ? 'Restaurar janela' : 'Maximizar janela'} className="centraldark-chrome-button"
            disabled={!native} onClick={() => control(() => getCurrentWindow().toggleMaximize())}
            title={maximized ? 'Restaurar' : 'Maximizar'} type="button">
            {maximized ? <Copy size={15} /> : <Square size={14} />}
          </button>
          <button aria-label="Fechar instalador" className="centraldark-chrome-button centraldark-chrome-close"
            disabled={!native} onClick={() => control(() => getCurrentWindow().close())} title="Fechar instalador"
            type="button"><X size={18} /></button>
        </div>
      </header>

    <main className="centraldark-native-body installer-layout">
      <aside className="installer-brand">
        <div className="brand-emblem"><AnimatedBrandMark className="brand-eye"/></div>
        <p className="eyebrow">CENTRALDARK</p>
        <h2>SEGREDO<br/>AGENTE REMOTO</h2>
        <span className="brand-divider"/>
        <nav aria-label="Etapas da instalação">{steps.map((name,i)=><div key={name} className={'step '+(i===step?'active':i<step?'complete':'')}><span className="step-number">{i<step?<Check size={12}/>:String(i+1).padStart(2,'0')}</span><span>{name}</span></div>)}</nav>
        <div className="brand-version"><Monitor size={15}/><span>WINDOWS · x64<br/><strong>Versão 0.1.8</strong></span></div>
      </aside>
      <section className="installer-content">
        <div className="section-kicker"><span className="status-dot"/> INSTALADOR WINDOWS</div>
        {step===0&&<>
          <h1>Bem-vindo ao<br/>Segredo Agente Remoto</h1>
          <p className="intro">O instalador guiará você pela instalação do Segredo Agente Remoto.</p>
          <div className="info-panel"><ShieldCheck size={23}/><div><strong>Antes de continuar</strong><p>Recomendamos fechar os aplicativos que possam estar usando arquivos da instalação. Isso ajuda a evitar a necessidade de reiniciar o computador.</p></div></div>
          <p className="hint">Clique em Próximo para continuar.</p>
        </>}
        {step===1&&<>
          <h1>Tipo de instalação</h1><p className="intro">Escolha para quais usuários deseja instalar o agente.</p>
          <div className="choices">{([{key:'currentUser',title:'Somente para mim',description:'Mantém a instalação no perfil do usuário atual.',Icon:UserRound},{key:'perMachine',title:'Todos os usuários',description:'Pode exigir autorização de administrador.',Icon:Users}] as const).map(({key,title,description,Icon})=><button key={key} type="button" aria-pressed={scope===key} className={'choice '+(scope===key?'selected':'')} onClick={()=>setScope(key)}><Icon size={21}/><span><strong>{title}</strong><small>{description}</small></span><span className="radio">{scope===key&&<span/>}</span></button>)}</div>
          <p className="hint">O escopo escolhido será confirmado no assistente nativo.</p>
        </>}
        {step===2&&<>
          <h1>Pronto para instalar</h1><p className="intro">Confira as opções antes de iniciar a instalação.</p>
          <div className="info-panel"><FolderOpen size={23}/><div><strong>{scope==='currentUser'?'Somente para mim':'Todos os usuários'}</strong><p>Segredo Agente Remoto · Windows x64 · 0.1.8</p></div></div>
          <p className="hint">Ao instalar, o Windows poderá solicitar sua autorização. O assistente nativo preserva as opções de instalação.</p>{installMessage&&<div className="info-panel" role="status" aria-live="polite"><ShieldCheck size={21}/><p>{installMessage}</p></div>}
        </>}
      </section>
    </main>
    <footer className="installer-footer">
      <span className="footer-state"><span className="status-dot"/>{busy?"INSTALANDO":"INSTALADOR WINDOWS"}</span>
      <div className="footer-actions">
        {step>0&&<button className="secondary" disabled={busy||finished} onClick={()=>setStep(step-1)}><ArrowLeft size={15}/> Voltar</button>}
        <button className="secondary" disabled={busy} onClick={()=>control(()=>getCurrentWindow().close())}>{finished?"Fechar":"Cancelar"}</button>
        {step<2?<button className="primary" onClick={()=>setStep(step+1)}>Próximo <ArrowRight size={16}/></button>:<button className="primary" disabled={!native||busy||finished} onClick={runInstall}>{busy?"Instalando...":"Instalar"} <ArrowRight size={16}/></button>}
      </div>
    </footer>
      {native && !maximized && resizeEdges.map(edge => (
        <div className={`centraldark-resize-handle ${edge.className}`} key={edge.direction}
          onMouseDown={event => {
            if (event.button !== 0) {return}
            event.preventDefault()
            control(() => getCurrentWindow().startResizeDragging(edge.direction))
          }} role="presentation" />
      ))}

  </div>
 )
}
createRoot(document.getElementById('root')!).render(<App/>)
