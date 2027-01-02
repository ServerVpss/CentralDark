/* #OBSERVACOES#
 * @owner: centraldark-jarvis
 * @doc_ref: apps/desktop/src/plugins/centraldark-visual/README.md
 * @last_updated: 2027-01-02T11:26:09.615Z
 * @escopo: Chat, histórico, anexos e controles nativos
 * @implementado: Projeção pública única por recibo e ID de envio pelo gerador UUID nativo. Extração de identidade, recibos, sequência e projeções; mantém owner/capacidade.
 * @pendente: CI oficial do candidato final.
 * @estado: 7 caps corrigidos, 98 unidades sem achado, 25/25 testes, TS0/lint0.
 * @next_cursor: concluir regressão e conferir checkpoint HERMES-CORE.
 */
import { buildNativeAttachmentPrompt, host, type NativeAttachmentSelection, type NativePreparedAttachment, pickNativeAttachments, prepareNativeAttachment, projectNativeToolActivities, projectTranscriptActivity, randomUuid, type TranscriptActivityRow, useValue } from '@hermes/plugin-sdk'
import { useEffect, useRef, useState } from 'react'

type Route = Awaited<ReturnType<typeof host.profileRoutes>>[number]
type ChatRow = TranscriptActivityRow
type Message = { role: string; content: string }
type AttachmentDraft = { selection: NativeAttachmentSelection; state: 'selected' | 'uploading' | 'ready' | 'error' }
type Target = { route: Route; stored: string; runtime: string; cwd?: string }
type Snapshot = { rows?: ChatRow[]; session_id?: string }
type ToolTranscriptReceipt = { route: Route; stored: string; runtime: string; sessionId: string; rows: ChatRow[]; projected: ReturnType<typeof projectTranscriptActivity> }
const EMPTY_CHAT_ROWS: ChatRow[] = []
type Resume = { session_id?: string; stored_session_id?: string; info?: { profile_name?: string; title?: string; model?: string; cwd?: string }; running?: boolean; inflight?: { assistant?: string }; open_requests?: unknown[] }
type Receipt = { admission_id?: string; status?: string; outcome?: string; ref?: { session_id?: string }; target_session_id?: string }

type NativeTool = ReturnType<typeof projectNativeToolActivities>[number] & { id: string; startedAt?: number; completedAt?: number }
type NativeActivity = { sessionKey: string | null; waitSince: number | null; waitModel: string | null; thinking: boolean; tools: NativeTool[] }
const emptyActivity = (): NativeActivity => ({ sessionKey: null, waitSince: null, waitModel: null, thinking: false, tools: [] })
const modelName = (value: unknown): string | null =>
  typeof value === 'string' && /^[a-zA-Z0-9._:/+-]{1,128}$/.test(value) ? value : null
const nativeSessionKey = (target: Target, epoch?: string) =>
  JSON.stringify([target.route.connectionId, target.route.profile, target.stored, target.runtime, epoch ?? null])
const settleActivity = (activity: NativeActivity): NativeActivity => ({
  ...activity, waitSince: null, thinking: false,
  tools: activity.tools.map(tool => tool.status === 'running' ? { ...tool, status: 'unavailable' } : tool)
})

const normalized = (s: unknown) => String(s ?? '').trim().toLowerCase()

// Same exact-title lookup as Hermes' native Bot Chat. Never create or select by recency.
export function selectJarvisRoute(routes: Route[], connectionId: string | null, selectedProfile: string): Route {
  const matches = routes.filter(r => Boolean(connectionId) && r.connectionId === connectionId && r.profile === selectedProfile)
  if (matches.length !== 1) {throw new Error('O perfil selecionado nao esta disponivel de forma inequivoca nesta conexao.')}
  return matches[0]
}
export function selectJarvisSession(rows: Array<{id?: string; resolved_id?: string; title?: string}>, selectedId?: string): string {
  const matches = rows.filter(r => r.id && (selectedId ? (r.id === selectedId || r.resolved_id === selectedId) : r.title === 'Bot Chat'))
  if (matches.length !== 1) {throw new Error('Nenhuma conversa apropriada confirmada. Abra uma conversa nativa.')}
  return String(matches[0].resolved_id || matches[0].id)
}
export function visibleRows(rows: ChatRow[], projected = projectTranscriptActivity(rows)): Message[] {
  return projected.map(message => ({
    role: message.role === 'user' ? 'Você' : 'JARVIS',
    content: message.parts.filter(part => part.type === 'text').map(part => part.text).join('\n'),
    hasAttachments: Boolean(message.attachmentRefs.length || message.withheldAttachmentCount)
  })).filter(message => message.content.trim() || message.hasAttachments)
    .map(({role, content}) => ({role, content})).slice(-24)
}
export function validReceipt(receipt: Receipt, target: Target): boolean {
  const identity = receipt.ref?.session_id || receipt.target_session_id
  return Boolean(receipt.admission_id && ['queued','started','terminal'].includes(String(receipt.status)) && (identity === target.stored || identity === target.runtime))
}
const rpc = <T,>(target: Route, method: string, params: Record<string, unknown>) => host.requestProfile<T>(target, method, { ...params, profile: target.targetProfile }, undefined, { spawnPriority: method === 'session.transcript' ? 'background' : 'foreground' })

type NativeEvent = {type?:string; connectionId?:string; profile?:string; session_id?:string; seq?:number; replay_epoch?:string; replayEpoch?:string; replayed?:boolean; payload?:Record<string, unknown>; data?:Record<string, unknown>}

function liveRouteMatches(route: Route, selectedId: string | undefined): boolean {
  return (host.state.connectionId.get() ?? host.activeConnectionId()) === route.connectionId &&
    (host.state.gatewayProfile.get() || 'default') === route.profile &&
    liveSelectedId(route.connectionId, route.profile) === selectedId
}
function routeMatches(route: Route, previous: Route): boolean {
  return route.profile === previous.profile && route.targetProfile === previous.targetProfile && route.mode === previous.mode
}
function resumeMatches(resume: Resume, route: Route, stored: string): boolean {
  return Boolean(resume.session_id && (!resume.stored_session_id || resume.stored_session_id === stored) &&
    (!resume.info?.profile_name || normalized(resume.info.profile_name) === normalized(route.targetProfile)))
}
function priorBindingChanged(previous: Target | null, route: Route, stored: string, selectedId: string | undefined): boolean {
  return Boolean(previous && previous.route.connectionId === route.connectionId && previous.route.profile === route.profile &&
    (previous.route.mode !== route.mode || (!selectedId && previous.stored !== stored)))
}
function transcriptMatches(snapshot: Snapshot, target: Target): boolean {
  return Boolean(snapshot.session_id && (snapshot.session_id === target.stored || snapshot.session_id === target.runtime))
}

function toolLabels(data: Record<string, unknown> | undefined, name: string, prior: NativeTool[]) {
  // Labels are native protocol metadata. Keep only verified names,
  // preserving the original order if completion omits labels.
  if (Array.isArray(data?.labels)) {return data.labels.map(value => ({name: value && typeof value === 'object' && 'name' in value ? value.name : '',app:'',text:''}))}
  return name==='tool_call' && prior.length ? prior.map(tool=>({name:tool.name,app:'',text:''})) : undefined
}
function toolInput(data: Record<string, unknown> | undefined, name: string, prior: NativeTool[]) {
  const labels = toolLabels(data, name, prior)
  const rawArgs = data?.args ?? data?.arguments ?? (prior[0]?.command ? {command:prior[0].command} : undefined)
  return labels ? {...(rawArgs && typeof rawArgs === 'object' && !Array.isArray(rawArgs) ? rawArgs : {}),hermes_tool_labels:labels} : rawArgs
}
function toolProjection(data: Record<string, unknown> | undefined, id: string, name: string, prior: NativeTool[], complete: boolean, now: number) {
  const duration = data?.duration_s
  const failed = Boolean(data?.error)
  const result = data?.result !== undefined ? data.result : data?.result_text !== undefined ? data.result_text : failed ? {error:true} : undefined
  return projectNativeToolActivities({
    type:'tool-call',toolName:name,toolCallId:id,args:toolInput(data,name,prior),
    ...(complete ? { result, isError:failed, completedAt:now/1000 } : {}),
    ...(typeof duration==='number' && Number.isFinite(duration) && duration>=0 ? {toolResultMetadata:{duration_s:duration}} : {})
  },!complete)
}
function updateToolActivity(next: NativeActivity, kind: string | undefined, data: Record<string, unknown> | undefined, now: number): NativeActivity {
  const id = data?.tool_id || data?.tool_call_id || data?.id, name = data?.name
  if (typeof id !== 'string' || !id || typeof name !== 'string' || !name) {return next}
  const prior = next.tools.filter(tool => (tool.sourceCallId ?? tool.id) === id)
  if (prior.length && kind === 'tool.start') {return next}
  if (prior.some(tool=>tool.completedAt!==undefined) && kind === 'tool.complete') {return next}
  const complete = kind === 'tool.complete'
  const projections = toolProjection(data,id,name,prior,complete,now)
  return {...next,waitSince:null,thinking:false,tools:[
    ...next.tools.filter(tool => (tool.sourceCallId ?? tool.id)!==id),
    ...projections.map((projection,index)=>{
      const old=prior[index]
      const resolvedId=projection.id??(index===0?id:`${id}:${index}`)
      const priorInput=old?.id===resolvedId && old.name===projection.name ? old.publicDetails?.input : undefined
      const input=projection.publicDetails?.input??priorInput
      return {...projection,id:resolvedId,...(input ? {publicDetails:{...projection.publicDetails,input}} : {}),startedAt:old?.startedAt??(complete?undefined:now),...(complete?{completedAt:now}:{})}
    })
  ].slice(-64) }
}

function liveSelectedId(connectionId: string, selectedProfile: string): string | undefined {
  const owner = host.state.focusedSessionOwner.get()
  return owner?.connectionId === connectionId && owner?.profile === selectedProfile ? host.state.focusedStoredSessionId.get() || undefined : undefined
}

function targetIsBound(currentTarget: Target | null, connectionId: string | null | undefined, selectedProfile: string, selectedId: string | undefined): boolean {
  return Boolean(currentTarget && currentTarget.route.connectionId === connectionId &&
    currentTarget.route.profile === selectedProfile && (!selectedId || currentTarget.stored === selectedId))
}
function transcriptIsBound(bound: boolean, currentTarget: Target | null, rowReceipt: ToolTranscriptReceipt | null): boolean {
  return Boolean(bound && currentTarget && rowReceipt && rowReceipt.route===currentTarget.route && rowReceipt.stored===currentTarget.stored && rowReceipt.runtime===currentTarget.runtime)
}
function projectChatTimeline(persistedTimeline: ReturnType<typeof projectTranscriptActivity>, activity: NativeActivity, validActivity: boolean) {
  const persistedTools = persistedTimeline.flatMap(message=>message.parts.filter(part=>part.type==='tool'))
  const persistedIds = new Set(persistedTools.filter(part=>part.status!=='unavailable' && part.status!=='running').map(part=>part.id))
  const persistedExpanded = new Set(persistedTools.filter(part=>part.sourceCallId && part.id!==part.sourceCallId).map(part=>part.sourceCallId))
  const liveTools = validActivity ? activity.tools.filter(tool => !persistedIds.has(tool.id) && !(tool.id===tool.sourceCallId && persistedExpanded.has(tool.sourceCallId))) : []
  const liveIds = new Set(liveTools.map(tool => tool.id))
  const liveExpanded = new Set(liveTools.filter(tool=>tool.sourceCallId && tool.id!==tool.sourceCallId).map(tool=>tool.sourceCallId))
  const timeline = persistedTimeline.map(message => ({ ...message, parts: message.parts.filter(part=>part.type!=='tool'||(!(part.status==='unavailable'&&liveIds.has(part.id))&&!(part.name==='tool_call'&&part.id===part.sourceCallId&&liveExpanded.has(part.sourceCallId)))) }))
  return { timeline, liveTools }
}
function readActivityView(activity: NativeActivity, validActivity: boolean) {
  return { waiting: Boolean(validActivity && activity.waitSince !== null),
    waitSince: validActivity ? activity.waitSince : null, waitModel: validActivity ? activity.waitModel : null,
    sessionKey: validActivity ? activity.sessionKey : null, thinking: Boolean(validActivity && activity.thinking) }
}
function readBindingView(connected: boolean, uncertain: boolean, bound: boolean, receiptBound: boolean, currentTarget: Target | null, rowReceipt: ToolTranscriptReceipt | null) {
  return {
    nativeTranscriptReceipt: connected && !uncertain && receiptBound ? rowReceipt : null,
    nativeTarget: connected && bound && currentTarget ? currentTarget : null,
    attachmentOwner: connected && bound && currentTarget ? { ...currentTarget.route, stored:currentTarget.stored, runtime:currentTarget.runtime, cwd:currentTarget.cwd } : null
  }
}

export function useJarvisChat() {
  const connectionId = useValue(host.state.connectionId) ?? host.activeConnectionId()
  const selectedProfile = useValue(host.state.gatewayProfile) || 'default'
  const focusedOwner = useValue(host.state.focusedSessionOwner)
  const focusedId = useValue(host.state.focusedStoredSessionId)
  const selectedId = focusedOwner?.connectionId === connectionId && focusedOwner?.profile === selectedProfile ? focusedId || undefined : undefined
  const [messages, setMessages] = useState<Message[]>([])
  const [rowReceipt, setRowReceipt] = useState<ToolTranscriptReceipt|null>(null)
  const rows = rowReceipt?.rows ?? EMPTY_CHAT_ROWS
  const [stream, setStream] = useState('')
  const [activity, setActivity] = useState<NativeActivity>(emptyActivity)
  const modelRef = useRef<string | null>(null)
  const activityVersion = useRef(0)
  const [state, setState] = useState('Conectando ao Bot Chat de JARVIS…')
  const [connected, setConnected] = useState(false)
  const [sending, setSending] = useState(false)
  const [attachmentDrafts, setAttachmentDrafts] = useState<AttachmentDraft[]>([])
  const [attachmentError, setAttachmentError] = useState('')
  const [pickingAttachments, setPickingAttachments] = useState(false)
  const pickLock = useRef(false)
  const [attempt, setAttempt] = useState(0)
  const targetRef = useRef<Target | null>(null)
  const lastBound = useRef<Target | null>(null)
  const routeRef = useRef<Route | null>(null)
  const newAllowed = useRef(false)
  const sendLock = useRef(false)
  const ready = useRef(false)
  const uncertain = useRef(false)
  const refreshRef = useRef<() => void>(() => {})
  const lastSeq = useRef(0)
  const replayEpoch = useRef<string | undefined>(undefined)

  // eslint-disable-next-line hermes-desktop/no-atom-mirrored-ref -- connection lifecycle ownership, callbacks and locks, never a mirrored atom; live owner is read at each request
  useEffect(() => {
    let alive = true, release: (() => void) | undefined, timer: ReturnType<typeof setInterval> | undefined, refreshing = false
    let dispose = () => {}
    targetRef.current = null
    routeRef.current = null
    newAllowed.current = false
    modelRef.current = null; activityVersion.current += 1; setActivity(emptyActivity())
    ready.current = false
    setConnected(false); setState('Conectando ao Bot Chat de JARVIS…'); setMessages([]); setRowReceipt(null); setStream('')
    const refresh = async () => {
      const target = targetRef.current
      if (!alive || !target || refreshing) {return}
      refreshing = true
      try {
        const snapshot = await rpc<Snapshot>(target.route, 'session.transcript', { session_id: target.stored, order: 'latest', limit: 48 })
        if (!alive || targetRef.current !== target) {return}
        if (!snapshot.session_id || !transcriptMatches(snapshot, target)) {throw new Error('Sessão diferente da vinculada.')}
        if (!Array.isArray(snapshot.rows)) {throw new Error('Histórico não disponível.')}
        if (!liveRouteMatches(target.route, selectedId)) {return}
        const projected = projectTranscriptActivity(snapshot.rows)
        setRowReceipt({route:target.route,stored:target.stored,runtime:target.runtime,sessionId:snapshot.session_id,rows:snapshot.rows,projected}); setMessages(visibleRows(snapshot.rows, projected))
        if (ready.current && !uncertain.current && !sendLock.current) { setConnected(true); setState('JARVIS conectado · Bot Chat existente') }
      } catch {
        if (alive && !sendLock.current) { ready.current = false; setActivity(settleActivity); setConnected(false); setState('Conexão com JARVIS interrompida. Conferindo novamente…') }
      } finally { refreshing = false }
    }
    refreshRef.current = () => { void refresh() }
    const start = async () => {
      try {
        if (!connectionId) {throw new Error('Selecione uma conexao Hermes antes de abrir JARVIS.')}
        const routes = await host.profileRoutes(connectionId)
        if (!alive) {return}
        const route = selectJarvisRoute(routes, connectionId, selectedProfile)
        routeRef.current = route
        release = await host.retainProfile(route, { spawnPriority: 'foreground' })
        if (!alive) { release(); return }
        const registry = await rpc<{sessions?: Array<{id?: string;resolved_id?: string;title?: string}>}>(route, 'session.list', { ...(selectedId ? {} : { title: 'Bot Chat' }), limit: 200, include_hidden: true })
        if (!alive || routeRef.current !== route) {return}
        if (!Array.isArray(registry.sessions)) {throw new Error('Lista de conversas nao confirmada.')}
        const candidates = registry.sessions.filter(r => r.id && (selectedId ? (r.id === selectedId || r.resolved_id === selectedId) : r.title === 'Bot Chat'))
        newAllowed.current = !selectedId && candidates.length === 0
        const stored = selectJarvisSession(registry.sessions, selectedId)
        const previous = lastBound.current
        if (priorBindingChanged(previous, route, stored, selectedId)) {throw new Error('A identidade do Bot Chat mudou. Abra a conexao nativa para conferir.')}
        const resume = await rpc<Resume>(route, 'session.resume', { session_id: stored })
        if (!resume.session_id || !resumeMatches(resume, route, stored)) {throw new Error('O Hermes não confirmou a sessão de JARVIS.')}
        if (!alive) {return}
        const target = { route, stored, runtime: resume.session_id, cwd: typeof resume.info?.cwd === 'string' ? resume.info.cwd : undefined }
        targetRef.current = target
        lastBound.current = target
        ready.current = true
        lastSeq.current = 0
        replayEpoch.current = undefined
        modelRef.current = modelName(resume.info?.model)
        setActivity({ ...emptyActivity(), sessionKey: nativeSessionKey(target), waitModel: modelRef.current })
        if (resume.inflight?.assistant) {setStream(resume.inflight.assistant)}
        const handleGatewayEvent = (e: NativeEvent): boolean => {
          if (e.type === 'gateway.reconnecting') {
            ready.current = false; setConnected(false); setStream(''); activityVersion.current += 1; setActivity(emptyActivity())
            if (sendLock.current) {uncertain.current = true}
            setState('Conexao com JARVIS interrompida. Reconecte antes de enviar.'); return true
          }
          if (e.type === 'gateway.ready' && !ready.current && !uncertain.current && !sendLock.current) {
            setAttempt(n => n+1); return true
          }
          return false
        }
        const acceptSequence = (e: NativeEvent, epoch: string | undefined): boolean => {
          if (e.type === 'session.replay_gap' || (replayEpoch.current && epoch && replayEpoch.current !== epoch)) {
            ready.current = false; setConnected(false); lastSeq.current = 0; replayEpoch.current = epoch; setStream(''); activityVersion.current += 1; setActivity(emptyActivity())
            if (sendLock.current || uncertain.current) { uncertain.current = true; setState('Conexao interrompida durante envio; confira o chat nativo antes de repetir.') }
            else { setState('Recuperando a mesma sessao JARVIS.'); setAttempt(n => n+1) }
            return false
          }
          if (epoch) {replayEpoch.current = epoch}
          if (typeof e.seq === 'number' && e.seq <= lastSeq.current) {return false}
          if (typeof e.seq === 'number') {lastSeq.current = e.seq}
          if (e.replayed) { void refresh(); return false }
          return true
        }
        const updateLiveActivity = (e: NativeEvent, epoch: string | undefined, data: Record<string, unknown> | undefined) => {
          // Only fresh, qualified lifecycle events contribute live activity.
          // The existing transcript poll remains the durable source.
          if (!epoch || typeof e.seq !== 'number' || !Number.isSafeInteger(e.seq) || e.seq <= 0) {return}
          const now = Date.now()
          const key = nativeSessionKey(target, epoch)
          const kind = e.type
          if (kind === 'session.info') {
            const model = modelName(data?.model)
            if (model) {modelRef.current = model}
            if (data?.running === false) {activityVersion.current += 1}
            const verifiedModel = modelRef.current
            setActivity(old => {
              const next = old.sessionKey === key ? old : { ...emptyActivity(), sessionKey: key }
              const updated = { ...next, waitModel: verifiedModel }
              return data?.running === false ? settleActivity(updated) : updated
            })
          } else if (['message.start','message.delta','message.complete','reasoning.delta','reasoning.available','thinking.delta','tool.start','tool.complete','error'].includes(kind ?? '')) {
            activityVersion.current += 1
            const verifiedModel = modelRef.current
            setActivity(old => {
              const next = old.sessionKey === key ? old : { ...emptyActivity(), sessionKey: key, waitModel: verifiedModel }
              if (kind === 'message.start') {return { ...next, waitSince: now, thinking: false, tools: next.tools.filter(tool => tool.status !== 'running') }}
              if (kind === 'message.complete' || kind === 'error') {return settleActivity(next)}
              if (kind === 'message.delta') {return { ...next, waitSince: null, thinking: false }}
              if (kind === 'reasoning.delta' || kind === 'reasoning.available' || kind === 'thinking.delta') {
                return { ...next, waitSince: null, thinking: true }
              }
              return updateToolActivity(next, kind, data, now)
            })
          }
        }
        dispose = host.onEvent('*', event => {
          if (!alive || targetRef.current !== target) {return}
          const e = event as unknown as NativeEvent
          // Unqualified events cannot prove their owner; the scoped transcript poll remains authoritative.
          if (e.connectionId !== target.route.connectionId || e.profile !== target.route.profile) {return}
          if (handleGatewayEvent(e)) {return}
          if (e.session_id !== target.runtime && e.session_id !== target.stored) {return}
          const epoch = e.replay_epoch ?? e.replayEpoch
          if (!acceptSequence(e, epoch)) {return}
          const data = e.payload || e.data
          updateLiveActivity(e, epoch, data)
          if (e.type === 'message.delta' && typeof data?.text === 'string') { const delta = data.text; setStream(old => old + delta) }
          if (e.type === 'message.complete') { setStream(''); void refresh() }
        })
        await refresh()
        if (!alive) {return}
        if (resume.open_requests?.length) {setState('JARVIS conectado · autorização pendente no chat nativo')}
        timer = setInterval(() => { if (!document.hidden) {void refresh()} }, 6000)
      } catch (e) {
        if (!alive) {return}
        setConnected(false); setState(e instanceof Error ? e.message : 'Não foi possível conectar ao Bot Chat.')
      }
    }
    void start()
    return () => { alive = false; if (timer) {clearInterval(timer);} dispose(); release?.(); targetRef.current = null; refreshRef.current = () => {} }
  }, [attempt, connectionId, selectedProfile, selectedId])

  useEffect(() => { setAttachmentDrafts([]); setAttachmentError('') }, [connectionId,selectedProfile,selectedId])
  const pickAttachments = async () => {
    const target = targetRef.current
    if (!target || !ready.current || !connected || sendLock.current || pickLock.current || uncertain.current) {return}
    pickLock.current=true; setPickingAttachments(true); setAttachmentError('')
    try {
      const picked = await pickNativeAttachments(target, attachmentDrafts.map(item=>item.selection))
      if (targetRef.current !== target || !ready.current || !liveRouteMatches(target.route, selectedId)) {return}
      setAttachmentDrafts(old=>[...old,...picked.map(selection=>({selection,state:'selected' as const}))])
    } catch (error) {setAttachmentError(error instanceof Error ? error.message : 'Não foi possível selecionar os arquivos.')}
    finally {pickLock.current=false;setPickingAttachments(false)}
  }
  const removeAttachment = (id:string) => {
    if (!sendLock.current && !pickLock.current) {setAttachmentDrafts(old=>old.filter(item=>item.selection.id!==id));setAttachmentError('')}
  }

  const canBeginSend = (text: string): boolean =>
    ready.current && connected && !sendLock.current && !pickLock.current && !uncertain.current && Boolean(text.trim() || attachmentDrafts.length)

  const send = async (text: string): Promise<boolean> => {
    const target = targetRef.current
    if (!target || !canBeginSend(text)) {return false}
    if (!liveRouteMatches(target.route, selectedId)) { setConnected(false); setState('A conexao mudou. Reconecte antes de enviar.'); return false }
    sendLock.current = true; setSending(true); setState('Enviando ao JARVIS…')
    try {
      // Check the exact connection before each user-initiated write; never fall back to another profile.
      const routes = await host.profileRoutes(target.route.connectionId)
      const route = selectJarvisRoute(routes, target.route.connectionId, target.route.profile)
      const stillOwnsTarget = (): boolean => ready.current && !uncertain.current && targetRef.current === target && liveRouteMatches(route, selectedId)
      if (!routeMatches(route, target.route) || !stillOwnsTarget()) {throw new Error('A conexão mudou. Reconecte antes de enviar.')}
      const prepared: NativePreparedAttachment[] = []
      setAttachmentError('')
      for (const item of attachmentDrafts) {
        const updateState = (state:AttachmentDraft['state']) => setAttachmentDrafts(old=>old.map(draft=>draft.selection.id===item.selection.id?{...draft,state}:draft))
        updateState('uploading')
        try {
          prepared.push(await prepareNativeAttachment(target,item.selection))
          updateState('ready')
        } catch (error) {
          updateState('error');setAttachmentError(error instanceof Error ? error.message : 'Anexo não confirmado.');return false
        }
        if (!stillOwnsTarget()) {
          setAttachmentError('A sessão mudou durante a preparação dos anexos.');return false
        }
      }
      const payload = buildNativeAttachmentPrompt(text,prepared)
      const submissionId = randomUuid()
      const versionAtSubmit = activityVersion.current
      const submittedAt = Date.now()
      let receipt: Receipt
      try {
        receipt = await rpc<Receipt>(route, 'prompt.submit', { session_id: target.runtime, submission_id: submissionId, ...payload })
      } catch {
        uncertain.current = true; setConnected(false)
        setState('Envio sem confirmação. Confira o chat nativo antes de repetir.')
        return false
      }
      const acceptReceipt = (): boolean => {
        if (targetRef.current !== target) { uncertain.current = true; setConnected(false); setState('O envio pertence a conexao anterior. Confira o chat original antes de repetir.'); return false }
        if (!validReceipt(receipt, target)) {
          uncertain.current = true; setConnected(false)
          setState('O Gateway não confirmou o envio. Confira o chat nativo antes de repetir.')
          return false
        }
        if (receipt.status === 'started' && activityVersion.current === versionAtSubmit && targetRef.current === target && ready.current) {
          const key = nativeSessionKey(target, replayEpoch.current), model = modelRef.current
          setActivity(old => ({ ...old, sessionKey: key, waitSince: submittedAt, waitModel: model, thinking: false }))
        }
        return true
      }
      if (!acceptReceipt()) {return false}
      const sentIds = new Set(attachmentDrafts.map(item=>item.selection.id))
      setAttachmentDrafts(old=>old.filter(item=>!sentIds.has(item.selection.id)))
      setMessages(old => [...old, {role:'Você',content:[text.trim(),...attachmentDrafts.map(item=>item.selection.label)].filter(Boolean).join('\n')}].slice(-24))
      setState(receipt.status === 'queued' ? 'Mensagem na fila do JARVIS' : 'Mensagem recebida pelo Gateway do JARVIS')
      refreshRef.current()
      return true
    } catch (e) {
      setState(e instanceof Error ? e.message : 'Conexão indisponível.')
      return false
    } finally { sendLock.current = false; setSending(false) }
  }
  const openNative = async () => {
    const target = targetRef.current
    if (!target || !liveRouteMatches(target.route, selectedId)) {throw new Error('Conecte ao perfil JARVIS primeiro.')}
    await host.openSession(target.stored, { route: target.route, awaitHydration: true, expectHistory: true })
    return {ready:true}
  }
  const openNewNative = async () => {
    const route = routeRef.current
    if (!route || targetRef.current || !newAllowed.current || uncertain.current || !liveRouteMatches(route, selectedId)) {throw new Error('Selecione a conexao e o perfil nativos primeiro.')}
    const verified = selectJarvisRoute(await host.profileRoutes(route.connectionId), route.connectionId, route.profile)
    if (routeRef.current !== route || targetRef.current || !newAllowed.current || uncertain.current || !routeMatches(verified, route) || !liveRouteMatches(route, selectedId)) {throw new Error('A conexao mudou. Confira antes de abrir a conversa.')}
    await host.newChat(verified)
  }
  const currentTarget = targetRef.current
  const bound = targetIsBound(currentTarget, connectionId, selectedProfile, selectedId)
  const receiptBound = transcriptIsBound(bound, currentTarget, rowReceipt)
  const persistedTimeline = receiptBound && rowReceipt ? rowReceipt.projected : []
  const validActivity = Boolean(connected && bound && currentTarget && activity.sessionKey === nativeSessionKey(currentTarget, replayEpoch.current))
  const timelineView = projectChatTimeline(persistedTimeline, activity, validActivity)
  const bindingView = readBindingView(connected, uncertain.current, bound, receiptBound, currentTarget, rowReceipt)
  const activityView = readActivityView(activity, validActivity)
  return { messages, rows, stream, state, ...timelineView, ...bindingView, attachments: attachmentDrafts.map(item=>({...item.selection,state:item.state})), attachmentError, pickingAttachments, pickAttachments, removeAttachment, ...activityView,
    draftOwner: JSON.stringify([connectionId, selectedProfile]), canOpenNew: Boolean(newAllowed.current && routeRef.current && !targetRef.current && !uncertain.current), openNewNative, connected: connected && !uncertain.current, canOpenNative: Boolean(targetRef.current), canRetry: !uncertain.current, sending, send, openNative, retry: () => { if (!uncertain.current) {setAttempt(n=>n+1)} } }
}
