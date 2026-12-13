import { useSyncExternalStore } from "react";
import type { HostTelemetry, InfrastructureTelemetry } from "../../../electron/infrastructure-telemetry";

type Snapshot={data:InfrastructureTelemetry|null;at:number};
let snapshot:Snapshot={data:null,at:Date.now()};
let pending:Promise<void>|undefined;
let timer:number|undefined;
const listeners=new Set<()=>void>();
const SAMPLE_MS=5000;
export const HOSTS=[["casa","Casa",15000],["forja","Forja",45000],["contabo","Contabo",90000]] as const;
export function isFresh(m:HostTelemetry|undefined,now:number,ttl:number){
  if(!m||m.state!=="ok")return false;
  const age=now-Date.parse(m.observedAt);
  return Number.isFinite(age)&&age>=-15000&&age<=ttl;
}
function publish(data:InfrastructureTelemetry|null){
  snapshot={data,at:Date.now()};listeners.forEach(fn=>fn());
}
export function refreshInfrastructureTelemetry(){
  if(pending)return pending;
  const api=window.hermesDesktop;
  const getTelemetry=api?.getInfrastructureTelemetry;
  if(!getTelemetry)return Promise.resolve();
  pending=Promise.resolve().then(()=>getTelemetry.call(api)).then(publish).catch(()=>{
    const old=snapshot.data;
    publish(old?{casa:{...old.casa,state:"stale"},forja:{...old.forja,state:"stale"},contabo:{...old.contabo,state:"stale"}}:null);
  }).finally(()=>{pending=undefined});
  return pending;
}
function subscribe(fn:()=>void){
  listeners.add(fn);
  if(listeners.size===1){
    void refreshInfrastructureTelemetry();
    timer=window.setInterval(()=>void refreshInfrastructureTelemetry(),SAMPLE_MS);
  }
  return ()=>{listeners.delete(fn);if(!listeners.size&&timer!==undefined){window.clearInterval(timer);timer=undefined}};
}
// Retain the same polling subscription for the native session, including route changes.
export function retainInfrastructureTelemetry(){
  if(!window.hermesDesktop?.getInfrastructureTelemetry)return ()=>{};
  return subscribe(()=>{});
}
const read=()=>snapshot;
const disabledSubscribe=()=>()=>{};
export function useInfrastructureTelemetry(enabled=true){
  return useSyncExternalStore(enabled?subscribe:disabledSubscribe,read,read);
}
const fmt=(n:number)=>n.toLocaleString("pt-BR",{maximumFractionDigits:1});
function validSample(m:HostTelemetry|undefined,now:number){
  const at=Date.parse(m?.observedAt||"");
  return Number.isFinite(at)&&now-at>=-15000;
}
export function infrastructureSignals(data:InfrastructureTelemetry|null,now:number){
  const hosts=HOSTS.map(([key,name,ttl])=>{const m=data?.[key],live=isFresh(m,now,ttl),known=validSample(m,now);return {name,m,live,known,status:live?"Atual":known?"Antiga":"Indisponível"}});
  const value=(m:HostTelemetry|undefined,k:string)=>{
    if(k==="CPU")return m?.cpu!==undefined&&Number.isFinite(m.cpu)?fmt(m.cpu)+"%":null;
    if(k==="Memória")return m?.ram&&m.ram.total>0?fmt(100*m.ram.used/m.ram.total)+"%":null;
    if(k==="Latência")return m?.collectionMs!==undefined&&Number.isFinite(m.collectionMs)?fmt(m.collectionMs)+" ms":null;
    return null;
  };
  const signals=[["CPU","cpu"],["Memória","memory"],["Latência","activity"]].map(([title,icon])=>{
    const rows=hosts.map(h=>{const v=h.known?value(h.m,title):null;return {name:h.name,value:v===null?"—":v+(h.live?"":" (ant.)"),status:h.status}});
    return {title,icon,value:rows.map(h=>h.value).join(" · "),foot:"Casa · Forja · Contabo"+(title==="Latência"?" · tempo de coleta":"")+(rows.some(h=>h.value.includes("(ant.)"))?" · ant. = leitura antiga":""),detail:rows.map(h=>h.name+": "+h.value+" — "+h.status).join(" | ")+(title==="Latência"?" | Duração da coleta, não ping de rede.":"")};
  });
  const current=hosts.filter(h=>h.live).length;
  signals.push({title:"Disponibilidade",icon:"network",value:current+"/3",foot:hosts.map(h=>h.name+": "+h.status).join(" · "),detail:"Hosts com leitura atual, não disponibilidade histórica nem saúde dos serviços. "+hosts.map(h=>h.name+": "+h.status).join(" | ")});
  return {current,signals};
}
