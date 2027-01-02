import { host, useValue, type PluginFocusedSessionOwner, type RpcEvent } from '@hermes/plugin-sdk'
import { type RefObject, useCallback, useEffect, useRef, useState } from 'react'
import { useNativeVisualRest } from './official-visual-adapters'

type Status = 'queued' | 'running' | 'completed' | 'failed' | 'interrupted'
type Task = { id: string; goal: string; status: Status; startedAt: number; updatedAt?: number; durationSeconds?: number; parentId?: string | null; model?: string }
type Pulse = { id: string; key: string; cycleKey: string; direction: 'out' | 'back' | 'error' }
type Source = 'session' | 'roster' | 'unknown'
type Receipt = { admission_id?: string; ref?: {session_id?: string}; authority_epoch?: number; execution_generation?: number | null; status?: string }
type Seen = Map<string, { seq: number; direction: Pulse['direction']; epoch?: number; generation?: number; admission?: string }>
type PulseScope = { connectionId: string; profile: string; session: string; rowId: string; scopeKey: string }

// A raw renderer event is not acceptance. Verify the same canonical admission
// on the same Gateway before depicting anything; terminal follows a fresh start.
export function verifiedAdmissionPulse(event: RpcEvent, receipt: Receipt, scope: PulseScope, seen: Seen): Pulse | null {
  const payload = event.payload as Record<string, unknown> | undefined
  const taskId = typeof payload?.subagent_id === 'string' ? payload.subagent_id : ''
  if (!taskId || event.replayed === true || event.session_id !== scope.session ||
      (event.connectionId ?? 'local') !== scope.connectionId || event.profile !== scope.profile ||
      !Number.isSafeInteger(event.seq) || event.seq! < 0 ||
      !Number.isSafeInteger(event.authority_epoch) || event.authority_epoch! < 0 || !Number.isSafeInteger(event.execution_generation) ||
      event.execution_generation! < 0 || !event.admission_id || !scope.rowId ||
      receipt.admission_id !== event.admission_id || receipt.ref?.session_id !== event.session_id ||
      receipt.authority_epoch !== event.authority_epoch || receipt.execution_generation !== event.execution_generation) return null
  const direction: Pulse['direction'] | null = event.type === 'subagent.start' && receipt.status === 'started' ? 'out'
    : event.type === 'subagent.complete' && ['started','terminal'].includes(receipt.status ?? '') && payload?.status === 'completed' ? 'back'
    : event.type === 'subagent.complete' && ['started','terminal'].includes(receipt.status ?? '') && ['failed','error','timeout'].includes(String(payload?.status)) ? 'error' : null
  if (!direction) return null
  const cycle = JSON.stringify([scope.scopeKey,scope.session,event.authority_epoch,event.execution_generation,event.admission_id,taskId])
  const authorityKey = JSON.stringify([scope.scopeKey,scope.session,'authority'])
  const authority = seen.get(authorityKey)
  if(authority && (event.authority_epoch! < authority.epoch! ||
      (event.authority_epoch === authority.epoch && event.execution_generation! < authority.generation!) ||
      (event.authority_epoch === authority.epoch && event.execution_generation === authority.generation && event.admission_id !== authority.admission))) return null
  if(direction !== 'out' && (!authority || authority.epoch !== event.authority_epoch || authority.generation !== event.execution_generation || authority.admission !== event.admission_id)) return null
  const prior = seen.get(cycle)
  if ((prior && (event.seq! <= prior.seq || prior.direction !== 'out' || direction === 'out')) ||
      (direction !== 'out' && prior?.direction !== 'out')) return null
  if(direction==='out') seen.set(authorityKey,{seq:event.seq!,direction,epoch:event.authority_epoch,generation:event.execution_generation,admission:event.admission_id})
  seen.set(cycle,{seq:event.seq!,direction})
  if (seen.size > 256) seen.delete(seen.keys().next().value!)
  return { id:scope.rowId, key:JSON.stringify([cycle,direction,event.seq]), cycleKey:cycle,direction }
}
const valid = new Set<Status>(['queued','running','completed','failed','interrupted'])
function str(value: unknown) { return typeof value === 'string' && value.trim() ? value : undefined }
function num(value: unknown) { return typeof value === 'number' && Number.isFinite(value) ? value : undefined }
function millis(value: unknown) { const n = num(value); return n === undefined ? undefined : n < 1e12 ? n * 1000 : n }
export function projectSubagents(rows: unknown): Task[] | null {
  if (!Array.isArray(rows)) { return null }
  const result = new Map<string, Task>()
  for (const row of rows) {
    if (!row || typeof row !== 'object') { return null }
    const id = str(row.subagent_id), status = str(row.status) as Status | undefined
    const goal = str(row.goal), startedAt = millis(row.started_at)
    if (!id || !status || !valid.has(status) || !goal) { return null }
    result.set(id, { id, goal, status, startedAt: startedAt ?? 0, updatedAt: millis(row.updated_at), durationSeconds: num(row.duration_seconds), parentId: str(row.parent_id) ?? null, model: str(row.model) })
  }
  return [...result.values()]
}
export function projectRoster(rows: unknown): { tasks: Task[]; activeCount: number } | null {
  if (!Array.isArray(rows)) { return null }
  const seen = new Set<string>(); const tasks: Task[] = []; let activeCount = 0
  for (const row of rows) {
    if (!row || typeof row !== 'object') { return null }
    const sid = str(row.session_id)
    if (!sid || seen.has(sid) || !Number.isSafeInteger(row.subagents) || row.subagents < 0) { return null }
    seen.add(sid); activeCount += row.subagents
    if (row.tasks === undefined) { continue }
    const children = projectSubagents(row.tasks)
    if (!children || children.some(task => task.status !== 'queued' && task.status !== 'running')) { return null }
    for (const task of children) { tasks.push({ ...task, id: JSON.stringify([sid, task.id]) }) }
  }
  return { tasks, activeCount }
}
type Progress={done:number;total:number;percent:number}
export function projectTodoProgress(rows: unknown): Progress | null {
  if(!Array.isArray(rows))return null
  const ids=new Set<string>();let done=0,total=0
  for(const item of rows){
    if(!item||typeof item!=='object'||!str(item.id)||!str(item.content)||ids.has(item.id)||!['pending','in_progress','completed','cancelled'].includes(item.status))return null
    ids.add(item.id)
    if(item.status==='cancelled')continue
    total++;if(item.status==='completed')done++
  }
  return total?{done,total,percent:done/total*100}:null
}
function matchesActive(owner: PluginFocusedSessionOwner | null) {
  if (!owner || host.state.gateway.get() !== 'open') { return false }
  const connection = host.activeConnectionId() ?? host.state.connectionId.get() ?? 'local'
  return owner.connectionId === connection && owner.profile === host.state.gatewayProfile.get()
}
export function useHermesOrganogram(surface?: RefObject<Element | null>) {
  const owner = useValue(host.state.focusedSessionOwner)
  const session = useValue(host.state.focusedSessionId)
  const transport = useValue(host.state.gateway)
  const connection = useValue(host.state.connectionId)
  const gatewayProfile = useValue(host.state.gatewayProfile)
  const model = useValue(host.state.model)
  const resting = useNativeVisualRest(surface)
  const currentConnection = host.activeConnectionId() ?? connection ?? 'local'
  const sessionScope = Boolean(session && matchesActive(owner))
  const rosterScope = transport === 'open' && currentConnection === 'local' && !sessionScope
  const scopeKey = JSON.stringify([currentConnection, gatewayProfile, sessionScope ? session : 'roster'])
  const [snapshot, setSnapshot] = useState<{ key: string; tasks: Task[]; source: Source; activeCount: number; goal?: {title:string}; sessionStatus?: string; sessionModel?: string } | null>(null)
  const [todoSnapshot,setTodoSnapshot]=useState<{key:string;revision:number;progress:Progress|null}|null>(null)
  const [pulses, setPulses] = useState<Record<string, Pulse>>({})
  useEffect(() => {
    setSnapshot(null); setPulses({});setTodoSnapshot(null)
    if ((!sessionScope && !rosterScope) || resting) { return }
    let live = true, pending = false
    async function refresh() {
      const validScope = () => host.state.gateway.get() === 'open' &&
        (host.activeConnectionId() ?? host.state.connectionId.get() ?? 'local') === currentConnection &&
        host.state.gatewayProfile.get() === gatewayProfile &&
        (sessionScope ? matchesActive(owner) && host.state.focusedSessionId.get() === session : rosterScope)
      if (pending || !live || !validScope()) { return }
      pending = true
      try {
        if (sessionScope) {
          const [response,control,activeList] = await Promise.all([
            host.request<{subagents?:unknown}>('subagent.list',{session_id:session}),
            host.request<{control?:{goal?:{title?:unknown,status?:unknown}}}>('session.control.read',{session_id:session}).catch(()=>null),
            host.request<{sessions?:{id?:string,status?:string,model?:string}[]}>('session.active_list',{}).catch(()=>null)
          ])
          if (!live || !validScope()) { return }
          const tasks = projectSubagents(response.subagents)
          if (tasks === null) { setSnapshot(null); return }
          const activeCount = tasks.filter(task => task.status === 'running' || task.status === 'queued').length
          const row=Array.isArray(activeList?.sessions)?activeList.sessions.find(item=>item.id===session):undefined
          const title=str(control?.control?.goal?.title)
          setSnapshot({key:scopeKey,tasks,source:'session',activeCount,goal:title?{title}:undefined,sessionStatus:row?.status,sessionModel:row?.model})
        } else {
          const response = await host.request<{ sessions?: unknown }>('subagent.roster', {})
          if (!live || !validScope()) { return }
          const roster = projectRoster(response.sessions)
          if (!roster) { setSnapshot(null); return }
          setSnapshot({ key: scopeKey, ...roster, source: 'roster' })
        }
      } catch { if (live) { setSnapshot(null); setPulses({}) } }
      finally { pending = false }
    }
    void refresh()
    const timer = window.setInterval(refresh, 10000)
    return () => { live = false; window.clearInterval(timer) }
  }, [scopeKey, transport, connection, gatewayProfile, resting, sessionScope, rosterScope])
  const visibleSnapshot = useRef(snapshot)
  visibleSnapshot.current = snapshot
  useEffect(() => {
    if (resting || (!sessionScope && !rosterScope)) return
    const seen: Seen = new Map()
    const pending = new Set<string>()
    const expirations = new Map<string, ReturnType<typeof setTimeout>>()
    let live = true
    const qualified = () => live && host.state.gateway.get() === 'open' &&
      (host.activeConnectionId() ?? host.state.connectionId.get() ?? 'local') === currentConnection &&
      host.state.gatewayProfile.get() === gatewayProfile
    const observe = async (event: RpcEvent) => {
      if (!qualified() || event.replayed === true || !event.session_id || !event.admission_id ||
          !Number.isSafeInteger(event.seq) || !Number.isSafeInteger(event.authority_epoch) ||
          !Number.isSafeInteger(event.execution_generation) ||
          event.profile !== gatewayProfile || (event.connectionId ?? 'local') !== currentConnection) return
      const taskId = (event.payload as {subagent_id?: string} | undefined)?.subagent_id
      if (!taskId) return
      const rowId = sessionScope && event.session_id === session ? taskId
        : rosterScope ? JSON.stringify([event.session_id, taskId]) : ''
      if (!rowId || (rosterScope && !visibleSnapshot.current?.tasks.some(task=>task.id===rowId))) return
      const key = JSON.stringify([event.session_id,event.admission_id,event.seq])
      if (pending.has(key) || pending.size>=32) return
      pending.add(key)
      try {
        const receipt = await host.request<Receipt>('prompt.receipt',{session_id:event.session_id,admission_id:event.admission_id})
        if (!qualified() || (sessionScope && host.state.focusedSessionId.get() !== session)) return
        const pulse = verifiedAdmissionPulse(event,receipt,{connectionId:currentConnection,profile:gatewayProfile,session:event.session_id,rowId,scopeKey},seen)
        if (!pulse) return
        setPulses(previous=>({...previous,[pulse.id]:pulse}))
        const prior = expirations.get(pulse.id)
        if(prior) clearTimeout(prior)
        expirations.set(pulse.id,setTimeout(()=>{
          expirations.delete(pulse.id)
          setPulses(previous=>{
            if(previous[pulse.id]?.key!==pulse.key)return previous
            const next={...previous};delete next[pulse.id];return next
          })
        },1000))
      } catch { /* no receipt, no pulse */ }
      finally { pending.delete(key) }
    }
    const offStart=host.onEvent('subagent.start',event=>{void observe(event)})
    const offComplete=host.onEvent('subagent.complete',event=>{void observe(event)})
    const offTodo=host.onEvent('todo.updated',event=>{
      if(!sessionScope||!qualified()||event.replayed===true||event.session_id!==session||event.profile!==gatewayProfile||(event.connectionId??'local')!==currentConnection||!event.admission_id)return
      const payload=event.payload as {todos?:unknown;revision?:unknown}|undefined
      if(!payload||!Number.isSafeInteger(payload.revision))return
      void host.request<Receipt>('prompt.receipt',{session_id:session,admission_id:event.admission_id}).then(receipt=>{
        if(!qualified()||host.state.focusedSessionId.get()!==session||receipt.admission_id!==event.admission_id||receipt.ref?.session_id!==session||receipt.authority_epoch!==event.authority_epoch||receipt.execution_generation!==event.execution_generation||!['started','terminal'].includes(receipt.status??''))return
        const revision=payload.revision as number
        setTodoSnapshot(previous=>previous?.key===scopeKey&&previous.revision>=revision?previous:{key:scopeKey,revision,progress:projectTodoProgress(payload.todos)})
      }).catch(()=>{})
    })
    return ()=>{live=false;offStart();offComplete();offTodo();for(const timer of expirations.values())clearTimeout(timer)}
  },[scopeKey,currentConnection,gatewayProfile,session,sessionScope,rosterScope,resting])
  const available = Boolean(snapshot && snapshot.key === scopeKey && (sessionScope || rosterScope))
  const tasks = available ? snapshot!.tasks : []
  const running = available ? snapshot!.activeCount : 0
  const completed = tasks.filter(task => task.status === 'completed').length
  const source: Source = available ? snapshot!.source : 'unknown'
  const finishPulse = useCallback((pulse: Pulse) => setPulses(previous => {
    if (previous[pulse.id]?.key !== pulse.key) { return previous }
    const next = { ...previous }; delete next[pulse.id]; return next
  }), [])
  const waiting=available&&snapshot?.sessionStatus==='waiting'
  const active=available&&!waiting&&(running>0||['starting','working','streaming','resuming'].includes(snapshot?.sessionStatus??''))
  const activity=available?(waiting?'Aguardando resposta':active?'Executando':'Sessão observada'):'Desconhecido'
  return {available,tasks,activeCount:available?running:null,completed:available&&source==='session'?completed:null,progress:available&&todoSnapshot?.key===scopeKey?todoSnapshot.progress:null,activity,active,goal:available?snapshot?.goal:undefined,model:available&&source==='session'?snapshot?.sessionModel??model:undefined,transport,source,owner:matchesActive(owner)?owner:rosterScope?{connectionId:currentConnection,profile:gatewayProfile}:null,pulses:available?pulses:{},scopeKey,finishPulse}

}

// Native composer owns the draft. Never send or replace an occupied composer.
export async function openOrganogramDraft(owner: PluginFocusedSessionOwner, text: string, onOpen: () => void, options: { notifyOnFailure?: boolean } = {}) {
  let confirmed = false
  try {
    if (!matchesActive(owner) || !text.trim()) { return false }
    await host.newChat()
    onOpen()
    const current = () => matchesActive(owner) && !host.state.focusedSessionId.get() && !host.state.focusedStoredSessionId.get()
    for (let attempt = 0; attempt < 20 && current(); attempt++) {
      const prior = await host.composer.getDraft('new')
      if (!current()) { return false }
      if (prior === text) { confirmed = true; return true }
      if (prior?.trim()) { return false }
      if (prior !== null) {
        confirmed = await host.composer.setDraft('new', text) && current() && await host.composer.getDraft('new') === text
        return confirmed
      }
      await new Promise(resolve => setTimeout(resolve, 50))
    }
    return false
  } finally {
    if (!confirmed && options.notifyOnFailure) { host.notify({ kind: 'error', message: 'Não foi possível confirmar o rascunho. Nenhuma mensagem foi enviada.' }) }
  }
}
