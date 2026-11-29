// CentralDark Agent: existing Remote Bridge dashboard, adapted to the Hermes React shell.
// Only the existing Bridge IPC can authorize pairing/start actions. No fake PASS, no new Electron.
import { useCallback, useEffect, useRef, useState } from "react";
import type { LucideIcon } from "lucide-react";
import {
  Activity, BookOpen, Cable, ChevronRight, Circle, Clock3, Cloud, Database, ExternalLink, Flame, KeyRound, ListChecks, Monitor, MonitorPlay, Users,
  LogOut, Play, RefreshCw, Router, ShieldCheck, TriangleAlert
} from "lucide-react";
import { CentralDarkEye } from "@/components/brand-mark";
import "./AgentBridgeView.css";

type Pairing = { state?: string; code?: string; error?: string };
type BridgeStatus = {
  observedAt?: string | null;
  health?: { reachable?: boolean; engineConnected?: boolean; receipt?: unknown; remoteVendor?: boolean };
  pairing?: Pairing;
  tailscale?: { available?: boolean; state?: string; self?: string };
};
type BridgeAuth = { authenticated: boolean; sessionStartedAt?: number; user?: {email?: string} };
type OperationResult = { state?: string; code?: string };
type BridgeApi = {
  getAuthStatus?: () => Promise<BridgeAuth>;
  getStatus?: () => Promise<BridgeStatus>;
  onPairingStatus?: (callback: (state: Pairing) => void) => (() => void);
  pairCasa?: () => Promise<OperationResult>;
  confirmPair?: () => Promise<OperationResult>;
  startBridge?: () => Promise<OperationResult>;
  openCockpit?: () => Promise<OperationResult>;
  logout?: () => Promise<void>;
};
const EMPTY: BridgeStatus = {
  observedAt: null, health: { reachable: false },
  pairing: { state: "UNPAIRED" }, tailscale: { available: false, state: "UNKNOWN" }
};
type Level = "pass" | "pending" | "fail";
// Local health sampling is separate from authenticated event delivery.
const HEALTH_SAMPLE_MS = 5000;
function StateDot({level,className="bridge-state-dot"}: {level:Level;className?:string}) {
  return <Circle size={7} strokeWidth={0} fill="currentColor"
    className={className+" "+level} aria-hidden="true"/>;
}
function StatusPill({ level, children }: {level: Level; children: React.ReactNode}) {
  return <span className={"bridge-pill " + level}>{level==="pass"&&<StateDot level={level}/>} {children}</span>;
}
function MetricCard({icon:Icon,title,subtitle,rows,detail,level="pending"}: {
  icon:LucideIcon; title:string; subtitle:string;
  rows:ReadonlyArray<readonly [string,string]>; detail:string; level?:Level;
}) {
  return <article className="bridge-metric-card">
    <header><span className="bridge-card-icon"><Icon size={20} strokeWidth={1.8} aria-hidden="true"/></span>
      <div><h3>{title}</h3><small>{subtitle}</small></div></header>
    <dl>{rows.map(([label,value])=><div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
    <p className={"bridge-metric-detail "+level}><StateDot level={level}/>{detail}</p>
  </article>;
}
function ServiceRow({icon:Icon,title,detail,level}: {
  icon:LucideIcon; title:string; detail:string; level:Level;
}) {
  return <div className={"bridge-service-row "+level}>
    <span className="bridge-card-icon"><Icon size={20} strokeWidth={1.8} aria-hidden="true"/></span>
    <div><strong>{title}</strong><small>{detail}</small></div>
    <StateDot level={level}/>
  </div>;
}
function AdminShortcut({icon:Icon,title,detail,onClick}: {
  icon:LucideIcon; title:string; detail:string; onClick?:()=>void;
}) {
  return <button type="button" className="bridge-admin-shortcut" disabled={!onClick} onClick={onClick}>
    <span className="bridge-card-icon"><Icon size={20} strokeWidth={1.8} aria-hidden="true"/></span>
    <span><strong>{title}</strong><small>{detail}</small></span>
    <ChevronRight size={16} aria-hidden="true"/>
  </button>;
}
function duration(startedAt?:number, now = Date.now()) {
  if (startedAt === undefined || !Number.isSafeInteger(startedAt) || startedAt > now) return "—";
  const seconds=Math.max(0,Math.floor((now-startedAt)/1000));
  return [Math.floor(seconds/3600), Math.floor((seconds%3600)/60), seconds%60]
    .map(value=>String(value).padStart(2,"0")).join(":");
}
export function AgentBridgeView({ onOpenOs, onNavigate }: {
  onOpenOs:()=>void; onNavigate:(page:string)=>void;
}) {
  const api=(window as unknown as {centralDark?:BridgeApi}).centralDark;
  const [status,setStatus]=useState<BridgeStatus>(EMPTY);
  const [auth,setAuth]=useState<BridgeAuth>({authenticated:false});
  const [busy,setBusy]=useState(false);
  const [message,setMessage]=useState<{level:Level;text:string}|null>(null);
  const [now,setNow]=useState(Date.now());
  const refreshInFlight=useRef(false);
  const sessionGeneration=useRef(0);
  const refresh=useCallback(async () => {
    if(!api?.getStatus||!auth.authenticated||refreshInFlight.current)return;
    const generation=sessionGeneration.current;
    refreshInFlight.current=true;
    setBusy(true);
    try {
      const next=await api.getStatus();
      if(generation===sessionGeneration.current){setStatus(next);setNow(Date.now());}
    }
    catch {if(generation===sessionGeneration.current){setStatus(EMPTY);setMessage({level:"fail",text:"Falha na consulta à Casa"});}}
    finally{refreshInFlight.current=false;if(generation===sessionGeneration.current)setBusy(false);}
  },[api,auth.authenticated]);
  useEffect(()=>{
    if(!api?.getAuthStatus)return;
    let alive=true;
    api.getAuthStatus().then(info=>{if(alive)setAuth(info);}).catch(()=>{if(alive)setAuth({authenticated:false});});
    return ()=>{alive=false;};
  },[api]);
  useEffect(()=>{
    if(!api?.getStatus||!auth.authenticated)return;
    void refresh();
    const timer=window.setInterval(()=>void refresh(),HEALTH_SAMPLE_MS);
    return ()=>{window.clearInterval(timer);sessionGeneration.current++;};
  },[api,auth.authenticated,refresh]);
  // Pairing events come from the existing native owner; no fabricated channel state.
  useEffect(()=>{
    if(!auth.authenticated||!api?.onPairingStatus)return;
    return api.onPairingStatus(next=>setStatus(current=>({...current,pairing:next})));
  },[api,auth.authenticated]);
  useEffect(()=>{
    const timer=window.setInterval(()=>setNow(Date.now()),1000);
    return ()=>window.clearInterval(timer);
  },[]);
  async function perform(name:string,operation?:()=>Promise<OperationResult>) {
    if(!auth.authenticated||!operation){
      setMessage({level:"fail",text:"Conecte a sessão autenticada do Bridge antes de executar esta ação."});
      return;
    }
    setMessage({level:"pending",text:"Operação solicitada; aguardando verificação."});
    try {
      const result=(await operation()) || {};
      setMessage({level:result.state==="PAIRED_VERIFIED"?"pass":"pending",
        text:result.code?"Código "+result.code+" — confirme no dispositivo.":result.state||"Operação solicitada; falta comprovação."});
      void refresh();
    }catch(error){setMessage({level:"fail",text:error instanceof Error?error.message:"Operação não confirmada"});}
  }
  async function logout(){
    if(!api?.logout||!auth.authenticated)return;
    try{await api.logout();sessionGeneration.current++;setStatus(EMPTY);setAuth({authenticated:false});setBusy(false);}
    catch(error){setMessage({level:"fail",text:error instanceof Error?error.message:"Falha ao sair da sessão"});}
  }
  const health=status.health || EMPTY.health!;
  const tailscale=status.tailscale || EMPTY.tailscale!;
  const pairing=status.pairing || EMPTY.pairing!;
  const paired=pairing.state==="PAIRED_VERIFIED";
  const observed=status.observedAt?Date.parse(status.observedAt):NaN;
  const active=auth.authenticated&&Number.isFinite(observed)&&now-observed>=0&&now-observed<25000;
  const authorized=auth.authenticated;
  const localLevel:Level=!active?"pending":health.reachable?"pass":"fail";
  const centralLevel:Level=active&&health.engineConnected?"pass":"pending";
  const networkLevel:Level=active&&tailscale.available&&tailscale.state==="Running"?"pass":"pending";
  return <main className="cdos-agent-bridge" aria-label="CENTRALDARK AGENTE" translate="no">
    <div className="bridge-dashboard">
      <header className="bridge-topbar">
        <div className="bridge-brand">
          <div className="bridge-brand-mark"><CentralDarkEye size={26}/></div>
          <div><span>CENTRALDARK-OS</span><strong>Centraldark Agent</strong></div>
        </div>
        <div className="bridge-top-actions">
          <button type="button" onClick={()=>void logout()} disabled={!authorized || !api?.logout} title={auth.user?.email || ""}><LogOut size={16} aria-hidden="true"/> Sair da conta</button>
          <button type="button" onClick={()=>void refresh()} disabled={!authorized||!api?.getStatus||busy}>
            <RefreshCw size={16} className={busy?"bridge-spin":""}/>{busy?"Atualizando":"Atualizar"}
          </button>
        </div>
      </header>
      <section className="bridge-hero bridge-control-hero">
        <div className="bridge-control-heading">
          <span className="bridge-eyebrow">ADMINISTRAÇÃO</span>
          <h1>Sala de Controle</h1>
          <p>Infraestrutura, clientes e operações em um só lugar.</p>
        </div>
        <div className="bridge-hero-controls">
          <StatusPill level={localLevel}>{localLevel==="pass"?"CASA CONECTADA":localLevel==="fail"?"CASA SEM RESPOSTA":"VÍNCULO A CONFIRMAR"}</StatusPill>
          <button type="button" className="bridge-os-entry-button bridge-action-primary" onClick={onOpenOs}>
            <MonitorPlay size={19}/> Abrir CENTRALDARK · OS
          </button>
        </div>
        <div className="bridge-orbit bridge-control-eye" aria-hidden="true">
          <span className="bridge-orbit-ring bridge-orbit-one"/><span className="bridge-orbit-ring bridge-orbit-two"/><CentralDarkEye size={116} className="cdos-brand-mark" animated/>
        </div>
      </section>
      <section className="bridge-actions" aria-label="Controles do Bridge">
        <button type="button" className={"bridge-action bridge-action-primary"+(active&&authorized&&paired?" pairing-verified":"")} disabled={paired||!authorized||!api?.pairCasa}
          onClick={()=>void perform("pair",()=>api!.pairCasa!())}>
          <span className="bridge-card-icon"><KeyRound size={20} strokeWidth={1.8} aria-hidden="true"/></span><span><strong>{paired?"Pareamento verificado com sucesso":"Vincular dispositivo"}</strong>
            <small>{paired?"Este dispositivo está vinculado à sua conta.":"Conecte este computador à sua conta"}</small></span>
        </button>
        <button type="button" className="bridge-action" disabled={!authorized||!api?.startBridge}
          onClick={()=>void perform("start",()=>api!.startBridge!())}>
          <span className="bridge-card-icon"><Play size={20} strokeWidth={1.8} aria-hidden="true"/></span><span><strong>Iniciar Bridge</strong><small>Ativar serviço neste computador</small></span>
        </button>
        <button type="button" className="bridge-action" disabled={!authorized||!api?.openCockpit}
          onClick={()=>void perform("cockpit",()=>api!.openCockpit!())}>
          <span className="bridge-card-icon"><ExternalLink size={20} strokeWidth={1.8} aria-hidden="true"/></span><span><strong>Abrir Cockpit</strong><small>Acesso à administração existente</small></span>
        </button>
      </section>
      {pairing.code && (pairing.state==="WAITING_OWNER_CONSENT"||pairing.state==="PAIRING_PENDING") &&
        <section className="bridge-pairing" aria-label="Confirmar pareamento">
          <div><strong>Seu código: {pairing.code}</strong><p>Confira o código antes de autorizar este computador.</p></div>
          <button type="button" disabled={!authorized||!api?.confirmPair} onClick={()=>void perform("confirm",()=>api!.confirmPair!())}>
            <ShieldCheck size={16}/> Confirmar vínculo
          </button>
        </section>}
      {message&&<div className={"bridge-receipt "+message.level} role="status">
        {message.level==="fail"?<TriangleAlert size={17}/>:<Activity size={17}/>} {message.text}
      </div>}
      <section className="bridge-infrastructure" aria-label="Infraestrutura">
        <header className="bridge-section-heading"><h2>Infraestrutura</h2><small>{active?"Estado recebido do Bridge":"Aguardando leitura dos serviços"}</small></header>
        <div className="bridge-grid bridge-metrics-grid">
          <MetricCard icon={Monitor} title="Este computador" subtitle="Casa · ambiente local"
            rows={[["Memória RAM","—"],["CPU","—"],["GPU / discos / rede","—"]]}
            level={localLevel} detail={localLevel==="pass"?"Bridge local respondeu":localLevel==="fail"?"Bridge sem resposta":"Aguardando medição do computador"}/>
          <MetricCard icon={Flame} title="Forja" subtitle="Ambiente de validação"
            rows={[["Serviços Swarm","—"],["CPU / RAM / disco","—"],["Git · MAIN","—"]]}
            detail="Aguardando medição da Forja"/>
          <MetricCard icon={Cloud} title="Contabo" subtitle="VPS · Linux"
            rows={[["CPU","—"],["Memória RAM","—"],["Disco / rede","—"],["Hermes / contêineres","—"]]}
            detail="Aguardando medição do host"/>
        </div>
      </section>
      <div className="bridge-control-grid">
        <section className="bridge-control-panel" aria-label="Administração">
          <header className="bridge-section-heading"><h2>Administração</h2><small>Acesso por perfil</small></header>
          <div className="bridge-admin-grid">
            <AdminShortcut icon={Users} title="Clientes e planos" detail="Acesso administrativo a confirmar"/>
            <AdminShortcut icon={Monitor} title="Dispositivos e atendimento" detail="Vínculo e autorização a confirmar"/>
            <AdminShortcut icon={BookOpen} title="Catálogo e receitas" detail="Biblioteca existente" onClick={()=>onNavigate("rov")}/>
            <AdminShortcut icon={ListChecks} title="Missões e registros" detail="Registros históricos existentes" onClick={()=>onNavigate("register")}/>
          </div>
        </section>
        <section className="bridge-control-panel" aria-label="Conexões e serviços">
          <header className="bridge-section-heading"><h2>Conexões e serviços</h2></header>
          <ServiceRow icon={Cable} title="Bridge local" level={localLevel} detail={localLevel==="pass"?"Serviço acessível":localLevel==="fail"?"Sem resposta":"Aguardando leitura"}/>
          <ServiceRow icon={Router} title="Conexão central" level={centralLevel} detail={centralLevel==="pass"?"Motor conectado":"Aguardando conexão"}/>
          <ServiceRow icon={Cloud} title="Rede privada" level={networkLevel} detail={networkLevel==="pass"?"Conectada":"Aguardando verificação"}/>
          <ServiceRow icon={Database} title="Supabase" level="pending" detail="Vínculo administrativo a confirmar"/>
        </section>
      </div>
      {!api?.getStatus && <div className="bridge-contract-notice" role="status">
        Conecte a sessão autorizada para consultar a Casa e utilizar os controles do dispositivo.
      </div>}
      <footer className="bridge-footer">
        <span><Activity size={15}/> Última verificação:
          <strong>{status.observedAt?new Date(status.observedAt).toLocaleTimeString("pt-BR"):"—"}</strong></span>
        <span><Clock3 size={15}/> Tempo da sessão: <strong role="timer" aria-live="off">{authorized?duration(auth.sessionStartedAt,now):"—"}</strong></span>
        <span><StateDot className="bridge-live-dot" level={busy?"pending":localLevel}/>
          {busy?"Verificando conexões":active?(health.reachable?"Monitoramento ativo":"Monitorando — sem resposta"):"Aguardando verificação"}
          {authorized&&api?.getStatus&&<small>· Saúde local · 5 s</small>}</span>
      </footer>
    </div>
  </main>;
}
