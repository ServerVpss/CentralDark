// Operational labels are derived only from native delivery receipts.
export type Phase='available'|'delegating'|'executing'|'waiting'|'failed'|'cancelled'|'unknown'|'disconnected'
type Delivery={id:string;from:string;to:string;at:number;state:string;active?:boolean}
type Receipt={id:string;at:number;state:string;reply:boolean;sender:string}
export type HistoryLink={from:string;to:string;direction:'forward'|'return';state:string;pulse:string;at:number;receipt?:string}
export const pairKey=(a:string,b:string)=>[a,b].sort().join(':')
export function rollingCounts(deliveries:Iterable<Delivery>,receipts:Iterable<Receipt>,now:number){
 const sent=new Set<string>(),returned=new Set<string>()
 for(const d of deliveries)if(d.at>=now-600&&d.at<=now+2)sent.add(d.id)
 for(const r of receipts)if(r.at>=now-600&&r.at<=now+2&&r.state==='settled'&&r.reply)returned.add(r.id)
 return {sent:sent.size,returned:returned.size}
}
export function agentPhase(id:string,connected:boolean,active:Delivery[],readConfirmed:boolean):Phase{
 if(!readConfirmed)return connected?'unknown':'disconnected'
 if(!connected)return 'disconnected'
 if(active.some(d=>d.to===id&&d.state==='waiting_on_you'))return 'waiting'
 if(active.some(d=>d.to===id&&d.state==='working'))return 'executing'
 if(active.some(d=>d.from===id&&['queued','claimed','working','waiting_on_you'].includes(d.state)))return 'delegating'
 if(active.some(d=>(d.from===id||d.to===id)&&d.state==='failed'))return 'failed'
 return 'available'
}
export function historicalLinks(deliveries:Iterable<Delivery>,allowed:ReadonlySet<string>):HistoryLink[]{
 const pairs=new Map<string,HistoryLink>()
 for(const d of deliveries){
  if(!allowed.has(d.from)||!allowed.has(d.to)||d.from===d.to)continue
  const k=pairKey(d.from,d.to),old=pairs.get(k)
  if(!old||old.at<d.at*1000)pairs.set(k,{from:d.from,to:d.to,direction:'forward',state:'historical',pulse:'',at:d.at*1000})
 }
 return [...pairs.values()]
}
export function visibleLinks(history:HistoryLink[],live:Iterable<HistoryLink>,active:ReadonlySet<string>,allowed:ReadonlySet<string>,now:number){
 const pairs=new Map(history.map(l=>[pairKey(l.from,l.to),l]))
 for(const l of live){
  if(!allowed.has(l.from)||!allowed.has(l.to))continue
  const k=pairKey(l.from,l.to)
  if(active.has(k)||now-l.at<=600000)pairs.set(k,l)
 }
 return [...pairs.values()]
}
