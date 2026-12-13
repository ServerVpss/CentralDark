// CentralDark Agent: existing Remote Bridge dashboard, adapted to the Hermes React shell.
// Only the existing Bridge IPC can authorize pairing/start actions. No fake PASS, no new Electron.
import { useCallback, useEffect, useId, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import type { LucideIcon } from "lucide-react";
import {
  Activity, BookOpen, Cable, ChevronRight, Circle, Clock3, Cloud, Database, ExternalLink, Flame, KeyRound, ListChecks, Monitor, Users,
  LogOut, Play, RefreshCw, Router, ShieldCheck, TriangleAlert
} from "lucide-react";
import { CentralDarkEye } from "@/components/brand-mark";
import "./AgentBridgeView.css";
import type { Capacity, HostTelemetry } from "../../../electron/infrastructure-telemetry";
import { isFresh, refreshInfrastructureTelemetry, useInfrastructureTelemetry } from "./infrastructure-telemetry-store";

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
type MetricRow = readonly [string, string, number?];
const metricGroups = ["Hardware","GPU","Rede","Servi\u00e7os","Cont\u00eaineres","Sistema"] as const;
type MetricGroup = typeof metricGroups[number];
function metricGroup(label:string):MetricGroup {
  if (/^(Interfaces|TCP |UDP )/.test(label)) return "Rede";
  if (/^Cont\u00eainer|^Hermes \u00b7 cont\u00eainer/.test(label)) return "Cont\u00eaineres";
  if (/^Servi\u00e7o/.test(label)) return "Servi\u00e7os";
  if (/GPU|VRAM|ASIC|Ventoinha|Clock|Adaptador/.test(label)) return "GPU";
  if (/^(Sistema|Kernel|Git |Tempo ligado)/.test(label)) return "Sistema";
  return "Hardware";
}
function isPrimaryMetric([label,,pct]:MetricRow) {
  return pct!==undefined || /^(CPU|Mem\u00f3ria RAM|GPU|GPU \| .+|VRAM.*|Disco(?: .*)?)$/.test(label) && label!=="Discos f\u00edsicos" ||
    label==="R\u00e9plicas Swarm" || label==="Hermes \u00b7 Swarm";
}
function MetricRows({rows,className}: {rows:ReadonlyArray<MetricRow>;className?:string}) {
  return <dl className={className}>{rows.map(([label,value,pct],index)=><div className="bridge-metric-row" key={label+":"+index}><dt>{label}</dt><dd>{value}</dd>{pct!==undefined&&<progress className="bridge-metric-bar" data-level={pct>=95?"critical":pct>=80?"attention":"normal"} aria-label={label+" percentual utilizado"} max={100} value={pct}/>}</div>)}</dl>;
}
function MetricCard({icon:Icon,title,subtitle,rows,detail,level="pending"}: {
  icon:LucideIcon; title:string; subtitle:string;
  rows:ReadonlyArray<MetricRow>; detail:string; level?:Level;
}) {
  const [expanded,setExpanded]=useState<MetricGroup|null>(null);
  const panelId=useId();
  const primary:MetricRow[]=[];
  const groups=Object.fromEntries<MetricRow[]>(metricGroups.map(group=>[group,[]])) as Record<MetricGroup,MetricRow[]>;
  for(const row of rows) {
    if(isPrimaryMetric(row)) primary.push(row);
    else groups[metricGroup(row[0])].push(row);
  }
  const active=expanded&&groups[expanded].length?expanded:null;
  return <article className="bridge-metric-card">
    <div className="bridge-metric-summary" data-expanded={!!active}>
    <header><span className="bridge-card-icon"><Icon size={20} strokeWidth={1.8} aria-hidden="true"/></span>
      <div><h3>{title}</h3><small>{subtitle}</small></div></header>
    <MetricRows rows={primary} className="bridge-metric-primary"/>
    <p className={"bridge-metric-detail "+level}><StateDot level={level}/>{detail}</p>
    <div className="bridge-metric-sections" role="group" aria-label={"Detalhes de "+title}>
      {metricGroups.filter(group=>groups[group].length).map(group=><Button key={group} type="button" variant={active===group?"secondary":"chip"} size="xs"
        aria-expanded={active===group} aria-controls={panelId} onClick={()=>setExpanded(current=>current===group?null:group)}>
        {group} <ChevronRight className={active===group?"bridge-metric-chevron-open":undefined} aria-hidden="true"/>
      </Button>)}
    </div>
    </div>
    <div id={panelId} className="bridge-metric-expanded" hidden={!active} aria-label={active||undefined}>
      {active&&<MetricRows rows={groups[active]}/>}
    </div>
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
const absent="Indisponível";
const gib=(n:number)=> (n/1073741824).toLocaleString("pt-BR",{maximumFractionDigits:1});
const percentage=(n:number)=>n.toLocaleString("pt-BR",{maximumFractionDigits:1})+"%";
const usedPercent=(c:Capacity)=>Math.min(100,Math.max(0,c.used/c.total*100));
const capacityRow=(label:string,c?:Capacity):MetricRow=>c?[label,gib(c.used)+" / "+gib(c.total)+" GiB",usedPercent(c)]:[label,absent];
const cpuRow=(m?:HostTelemetry):MetricRow=>m?.cpu!==undefined?["CPU",percentage(m.cpu),m.cpu]:["CPU",absent];
const replicas=(r?:{running:number;desired:number})=>r?r.running+"/"+r.desired:absent;
const uptime=(seconds?:number)=>seconds===undefined?absent:Math.floor(seconds/86400)+"d "+Math.floor((seconds%86400)/3600)+"h";
function diskRows(m?:HostTelemetry):MetricRow[]{
  return m?.disks?.length?m.disks.map(d=>["Disco "+d.label,percentage(usedPercent(d))+" ocupado",usedPercent(d)]):[["Disco",absent]];
}
function casaRows(m?:HostTelemetry,now=Date.now()):MetricRow[]{
  const gpu=m?.gpu,age=now-Date.parse(gpu?.observedAt||'');
  const live=gpu?.state==="live"&&isFresh(m,now,15000)&&Number.isFinite(age)&&age>=-15000&&age<=30000;
  const sensor=(name:string)=>live?gpu?.sensors?.find(s=>s.name===name):undefined;
  const metric=(label:string,name:string):MetricRow=>{
    const s=sensor(name);return [label,s?s.value.toLocaleString("pt-BR",{maximumFractionDigits:2})+" "+(s.unit==="C"?"°C":s.unit)+" · "+s.source:absent];
  };
  const gpuText=live&&gpu?.utilization!==undefined?(gpu.name?gpu.name+" · ":"")+percentage(gpu.utilization):
    (gpu?.name?gpu.name+" · ":"")+(gpu?.state==="stale"||gpu?.state==="live"&&!live?"sensor antigo":absent);
  const v=sensor("Memory usage"),total=gpu?.totalBytes;
  const vram=live&&v&&total!==undefined?{used:v.value*1048576,total}:undefined;
  const usage=live?gpu?.utilization:undefined;
  const stamp=gpu?.observedAt&&Number.isFinite(Date.parse(gpu.observedAt))?new Date(gpu.observedAt).toLocaleTimeString("pt-BR"):"sem leitura";
  const inventoryRows:MetricRow[]=[];
  if(m?.platform)inventoryRows.push(["Sistema",m.osName||(m.platform==="win32"?"Windows "+(m.osRelease||""):m.platform+" "+(m.osRelease||""))]);
  if(m?.cpuModel)inventoryRows.push(["Processador",m.cpuModel]);
  if(m?.physicalDisks)inventoryRows.push(["Discos f\u00edsicos",String(m.physicalDisks.length)]);
  if(m?.graphicsAdapters)inventoryRows.push(["Adaptadores gr\u00e1ficos",String(m.graphicsAdapters.length)],...m.graphicsAdapters.map((a,i):MetricRow=>["Adaptador "+(i+1),a.name+(a.driver?" | "+a.driver:"")]));
  if(m?.gpuReadings&&m.gpuReadings.length>1)for(const g of m.gpuReadings) { const age=now-Date.parse(g.observedAt||"");const valid=g.state==="live"&&age>=-15000&&age<=30000; inventoryRows.push(["GPU | "+(g.name||"WDDM"),valid&&g.utilization!==undefined?percentage(g.utilization)+" | WDDM":absent,valid?g.utilization:undefined]); }
  return [...inventoryRows,capacityRow("Memória RAM",m?.ram),cpuRow(m),["GPU",gpuText,usage],
    ["Fonte GPU",(gpu?.source||absent)+" · "+(live?"LIVE":gpu?.state==="stale"||gpu?.state==="live"?"STALE":"UNKNOWN")+" · "+stamp],
    metric("Temperatura GPU","GPU temperature"),vram?capacityRow("VRAM · ADL/WDDM",vram):["VRAM · ADL/WDDM",live&&v?gib(v.value*1048576)+" GiB (total indisponível)":absent],
    metric("Clock GPU","Core clock"),metric("Clock memória","Memory clock"),metric("Potência ASIC","ASIC power"),
    metric("Ventoinha","Fan tachometer"),metric("Ventoinha (%)","Fan speed"),...diskRows(m),
    ["Interfaces de rede",m?.network===undefined?absent:String(m.network)],["Tempo ligado",uptime(m?.uptime)]];
}
function linuxRows(m?:HostTelemetry,now=Date.now(),_ttl=45000):MetricRow[]{
  const age=now-Date.parse(m?.observedAt||"");
  const measured=m&&Number.isFinite(age)&&age>=-15000?m:undefined;
  const show=(value?:string)=>value||absent
  const ports=(values?:number[])=>values===undefined?absent:values.length?values.join(', '):"Nenhuma observada"
  const services=measured?.serviceInventory
  const containers=measured?.containerInventory
  return [
    ["Sistema",show(measured?.osName)],["Kernel",show(measured?.osRelease)],["Processador",show(measured?.cpuModel)],
    ["CPUs l\u00f3gicas",measured?.cores===undefined?absent:String(measured.cores)],
    cpuRow(measured),capacityRow("Mem\u00f3ria RAM",measured?.ram),...diskRows(measured),
    ["Interfaces e IPs locais",measured?.addresses===undefined?absent:measured.addresses.length?measured.addresses.map(a=>a.interface+" "+a.cidr).join(" | "):"Nenhum observado"],
    ["TCP em escuta local",ports(measured?.tcpListeningPorts)],["UDP vinculadas localmente",ports(measured?.udpBoundPorts)],
    ["R\u00e9plicas Swarm",replicas(measured?.swarm)],["Hermes \u00b7 Swarm",replicas(measured?.hermes)],
    ["Servi\u00e7os Swarm",services===undefined?absent:String(services.length)],
    ...(services||[]).map((s):MetricRow=>["Servi\u00e7o "+s.name,replicas(s)]),
    ["Cont\u00eaineres listados",measured?.containers===undefined?absent:String(measured.containers)],
    ["Hermes \u00b7 cont\u00eaineres em execu\u00e7\u00e3o",measured?.hermesRunningContainers===undefined?absent:String(measured.hermesRunningContainers.length)],
    ...(containers||[]).map((c):MetricRow=>["Cont\u00eainer "+c.name,({running:"Em execu\u00e7\u00e3o",restarting:"Reiniciando",paused:"Pausado",exited:"Encerrado",created:"Criado",removing:"Removendo",dead:"Inativo"} as Record<string,string>)[c.state]||c.state]),
    ["Git \u00b7 checkout local",measured?.git?measured.git.slice(0,12):absent],["Tempo ligado",uptime(measured?.uptime)]
  ]
}
function infraLevel(m:HostTelemetry|undefined,now:number,ttl:number):Level{
  if(!isFresh(m,now,ttl))return "pending";
  if(m?.hermes&&m.hermes.running<m.hermes.desired)return "fail";
  if(m?.swarm&&m.swarm.running<m.swarm.desired)return "fail";
  return "pass";
}
function infraDetail(m:HostTelemetry|undefined,now:number,ttl:number,native:boolean,source:string){
  if(!native)return "Ponte de telemetria ainda não carregada";
  if(!m?.observedAt)return m?.reason||"Aguardando medição do host";
  const time=new Date(m.observedAt).toLocaleTimeString("pt-BR",{timeZone:"America/Bahia"});
  if(!isFresh(m,now,ttl))return "Dados antigos · "+time+" · "+source+(m.reason?" · "+m.reason:"");
  if(m.hermes&&m.hermes.running<m.hermes.desired)return "Host medido "+time+" · Hermes "+replicas(m.hermes);
  if(m.swarm&&m.swarm.running<m.swarm.desired)return "Host medido "+time+" · réplicas incompletas";
  return "Medido "+time+" · "+source;
}

export function AgentBridgeView({ onOpenOs, onNavigate }: {
  onOpenOs:()=>void; onNavigate:(page:string)=>void;
}) {
  const api=(window as unknown as {centralDark?:BridgeApi}).centralDark;
  const nativeTelemetry=window.hermesDesktop?.getInfrastructureTelemetry;
  const {data:infra}=useInfrastructureTelemetry();
  const [status,setStatus]=useState<BridgeStatus>(EMPTY);
  const [auth,setAuth]=useState<BridgeAuth>({authenticated:false});
  const [busy,setBusy]=useState(false);
  const [message,setMessage]=useState<{level:Level;text:string}|null>(null);
  const [now,setNow]=useState(Date.now());
  const refreshInFlight=useRef(false);
  const sessionGeneration=useRef(0);
  const refresh=useCallback(async () => {
    const bridgeReady=!!api?.getStatus&&auth.authenticated;
    if(!bridgeReady||refreshInFlight.current)return;
    const generation=sessionGeneration.current;
    refreshInFlight.current=true;
    setBusy(true);
    try {
      const jobs:Promise<unknown>[]=[];
      if(bridgeReady)jobs.push(api!.getStatus!().then(next=>{
        if(generation===sessionGeneration.current)setStatus(next);
      }).catch(()=>{
        if(generation===sessionGeneration.current){setStatus(EMPTY);setMessage({level:"fail",text:"Falha na consulta à Casa"});}
      }));
      await Promise.all(jobs);
      if(generation===sessionGeneration.current)setNow(Date.now());
    }finally{refreshInFlight.current=false;if(generation===sessionGeneration.current)setBusy(false);}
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
          <div className="bridge-brand-mark"><CentralDarkEye size={25}/></div>
          <div><span>CENTRALDARK-OS</span><strong>Centraldark Agent</strong></div>
        </div>
        <div className="bridge-top-actions">
          <button type="button" onClick={()=>void logout()} disabled={!authorized || !api?.logout} title={auth.user?.email || ""}><LogOut size={16} aria-hidden="true"/> Sair da conta</button>
          <button type="button" onClick={()=>{void refresh();void refreshInfrastructureTelemetry();}} disabled={busy||(!nativeTelemetry&&(!authorized||!api?.getStatus))}>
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
            <CentralDarkEye size={19}/> Abrir CENTRALDARK · OS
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
        <header className="bridge-section-heading"><h2>Infraestrutura</h2><small>{nativeTelemetry?"Medição real · Casa 5 s · Forja 30 s · Contabo 60 s":"Aguardando ponte de telemetria"}</small></header>
        <div className="bridge-grid bridge-metrics-grid">
          <MetricCard icon={Monitor} title="Este computador" subtitle={(infra?.casa.host?.toUpperCase()==="SEGREDO"?"Casa · ":"Local · ")+(infra?.casa.host||"ambiente local")}
            rows={casaRows(infra?.casa,now)} level={infraLevel(infra?.casa,now,15000)}
            detail={infraDetail(infra?.casa,now,15000,!!nativeTelemetry,"Windows · discos 30 s")}/>
          <MetricCard icon={Flame} title="Forja" subtitle={"VPS da Casa · openKylin"+(infra?.forja.observedAt&&!isFresh(infra.forja,now,45000)?" · dados antigos":"")}
            rows={linuxRows(infra?.forja,now,45000)} level={infraLevel(infra?.forja,now,45000)}
            detail={infraDetail(infra?.forja,now,45000,!!nativeTelemetry,"WSL2")}/>
          <MetricCard icon={Cloud} title="Contabo" subtitle={"VPS externa · "+(infra?.contabo.observedAt?infra.contabo.host:"Linux")+(infra?.contabo.observedAt&&!isFresh(infra.contabo,now,90000)?" · dados antigos":"")}
            rows={linuxRows(infra?.contabo,now,90000)} level={infraLevel(infra?.contabo,now,90000)}
            detail={infraDetail(infra?.contabo,now,90000,!!nativeTelemetry,"SSH nativo")}/>
        </div>
      </section>
      <div className="bridge-control-grid">
        <section className="bridge-control-panel" aria-label="Administração">
          <header className="bridge-section-heading"><h2>Administração</h2><small>Acesso por perfil</small></header>
          <div className="bridge-admin-grid">
            <AdminShortcut icon={Users} title="Clientes e planos" detail="Acesso administrativo a confirmar"/>
            <AdminShortcut icon={Monitor} title="Dispositivos e atendimento" detail="Vínculo e autorização a confirmar" onClick={()=>onNavigate("support")}/>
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
