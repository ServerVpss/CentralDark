import { host } from '@hermes/plugin-sdk'
import { useEffect, useRef, useState } from 'react'

type Route = Awaited<ReturnType<typeof host.profileRoutes>>[number]
type ChatRow = { role: string; text?: string | null; content?: unknown; display_kind?: string | null; row_kind?: string }
type Message = { role: string; content: string }
type Target = { route: Route; stored: string; runtime: string }
type Snapshot = { rows?: ChatRow[]; session_id?: string }
type Resume = { session_id?: string; stored_session_id?: string; info?: { profile_name?: string; title?: string }; running?: boolean; inflight?: { assistant?: string }; open_requests?: unknown[] }
type Receipt = { admission_id?: string; status?: string; outcome?: string; ref?: { session_id?: string }; target_session_id?: string }

const profile = 'jarvis'
const normalized = (s: unknown) => String(s ?? '').trim().toLowerCase()

// Same exact-title lookup as Hermes' native Bot Chat. Never create or select by recency.
export function selectJarvisRoute(routes: Route[], connectionId: string | null): Route {
  const matches = routes.filter(r => normalized(r.targetProfile) === profile && (!connectionId || r.connectionId === connectionId))
  if (matches.length !== 1) throw new Error('O perfil JARVIS não está disponível de forma inequívoca nesta conexão.')
  return matches[0]
}
export function selectJarvisSession(rows: Array<{id?: string; resolved_id?: string; title?: string}>): string {
  const matches = rows.filter(r => r.title === 'Bot Chat' && r.id)
  if (matches.length !== 1) throw new Error('Bot Chat existente de JARVIS não localizado. Nenhuma conversa foi criada.')
  return String(matches[0].resolved_id || matches[0].id)
}
export function visibleRows(rows: ChatRow[]): Message[] {
  return rows.filter(r => (r.role === 'user' || r.role === 'assistant') && (!r.row_kind || r.row_kind === 'message') && r.display_kind !== 'hidden')
    .map(r => ({role: r.role === 'user' ? 'Você' : 'JARVIS', content: typeof r.text === 'string' ? r.text : typeof r.content === 'string' ? r.content : ''}))
    .filter(r => r.content.trim()).slice(-24)
}
export function validReceipt(receipt: Receipt, target: Target): boolean {
  const identity = receipt.ref?.session_id || receipt.target_session_id
  return Boolean(receipt.admission_id && ['queued','started','terminal'].includes(String(receipt.status)) && (!identity || identity === target.stored || identity === target.runtime))
}
const rpc = <T,>(target: Route, method: string, params: Record<string, unknown>) => host.requestProfile<T>(target, method, { ...params, profile: target.targetProfile }, undefined, { spawnPriority: 'foreground' })

export function useJarvisChat() {
  const [messages, setMessages] = useState<Message[]>([])
  const [rows, setRows] = useState<ChatRow[]>([])
  const [stream, setStream] = useState('')
  const [state, setState] = useState('Conectando ao Bot Chat de JARVIS…')
  const [connected, setConnected] = useState(false)
  const [sending, setSending] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const targetRef = useRef<Target | null>(null)
  const sendLock = useRef(false)
  const uncertain = useRef(false)
  const refreshRef = useRef<() => void>(() => {})
  const lastSeq = useRef(0)

  useEffect(() => {
    let alive = true, release: (() => void) | undefined, timer: ReturnType<typeof setInterval> | undefined, refreshing = false
    let dispose = () => {}
    targetRef.current = null
    setConnected(false); setState('Conectando ao Bot Chat de JARVIS…'); setMessages([]); setStream('')
    const refresh = async () => {
      const target = targetRef.current
      if (!alive || !target || refreshing) return
      refreshing = true
      try {
        const snapshot = await rpc<Snapshot>(target.route, 'session.transcript', { session_id: target.stored, order: 'latest', limit: 48 })
        if (!alive || targetRef.current !== target) return
        if (snapshot.session_id && snapshot.session_id !== target.stored && snapshot.session_id !== target.runtime) throw new Error('Sessão diferente da vinculada.')
        if (!Array.isArray(snapshot.rows)) throw new Error('Histórico não disponível.')
        setRows(snapshot.rows); setMessages(visibleRows(snapshot.rows))
        if (!uncertain.current && !sendLock.current) { setConnected(true); setState('JARVIS conectado · Bot Chat existente') }
      } catch {
        if (alive && !sendLock.current) { setConnected(false); setState('Conexão com JARVIS interrompida. Conferindo novamente…') }
      } finally { refreshing = false }
    }
    refreshRef.current = () => { void refresh() }
    const start = async () => {
      try {
        const connectionId = host.state.connectionId.get()
        const routes = await host.profileRoutes(connectionId || undefined)
        const route = selectJarvisRoute(routes, connectionId)
        release = await host.retainProfile(route, { spawnPriority: 'foreground' })
        if (!alive) { release(); return }
        const registry = await rpc<{sessions?: Array<{id?: string;resolved_id?: string;title?: string}>}>(route, 'session.list', { title: 'Bot Chat', limit: 200, include_hidden: true })
        const stored = selectJarvisSession(registry.sessions || [])
        const resume = await rpc<Resume>(route, 'session.resume', { session_id: stored })
        if (!resume.session_id || (resume.info?.profile_name && normalized(resume.info.profile_name) !== profile)) throw new Error('O Hermes não confirmou a sessão de JARVIS.')
        if (!alive) return
        const target = { route, stored, runtime: resume.session_id }
        targetRef.current = target
        lastSeq.current = 0
        if (resume.inflight?.assistant) setStream(resume.inflight.assistant)
        dispose = host.onEvent('*', event => {
          if (!alive || targetRef.current !== target) return
          const e = event as unknown as {type?:string; session_id?:string; seq?:number; payload?:{text?:unknown}; data?:{text?:unknown}}
          if (e.session_id !== target.runtime && e.session_id !== target.stored) return
          if (typeof e.seq === 'number' && e.seq <= lastSeq.current) return
          if (typeof e.seq === 'number') lastSeq.current = e.seq
          const data = e.payload || e.data
          if (e.type === 'message.delta' && typeof data?.text === 'string') setStream(old => old + data.text)
          if (e.type === 'message.complete') { setStream(''); void refresh() }
        })
        await refresh()
        if (!alive) return
        if (resume.open_requests?.length) setState('JARVIS conectado · autorização pendente no chat nativo')
        timer = setInterval(() => { if (!document.hidden) void refresh() }, 6000)
      } catch (e) {
        if (!alive) return
        setConnected(false); setState(e instanceof Error ? e.message : 'Não foi possível conectar ao Bot Chat.')
      }
    }
    void start()
    return () => { alive = false; if (timer) clearInterval(timer); dispose(); release?.(); targetRef.current = null; refreshRef.current = () => {} }
  }, [attempt])

  const send = async (text: string): Promise<boolean> => {
    const target = targetRef.current
    if (!target || !connected || sendLock.current || uncertain.current || !text.trim()) return false
    sendLock.current = true; setSending(true); setState('Enviando ao JARVIS…')
    try {
      // Check the exact connection before each user-initiated write; never fall back to another profile.
      const routes = await host.profileRoutes(target.route.connectionId)
      const route = selectJarvisRoute(routes, target.route.connectionId)
      if (route.profile !== target.route.profile || route.mode !== target.route.mode || targetRef.current !== target) throw new Error('A conexão mudou. Reconecte antes de enviar.')
      const submissionId = crypto.randomUUID()
      let receipt: Receipt
      try {
        receipt = await rpc<Receipt>(route, 'prompt.submit', { session_id: target.runtime, submission_id: submissionId, text: text.trim() })
      } catch {
        uncertain.current = true; setConnected(false)
        setState('Envio sem confirmação. Confira o chat nativo antes de repetir.')
        return false
      }
      if (!validReceipt(receipt, target)) {
        uncertain.current = true; setConnected(false)
        setState('O Gateway não confirmou o envio. Confira o chat nativo antes de repetir.')
        return false
      }
      setMessages(old => [...old, {role:'Você',content:text.trim()}].slice(-24))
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
    if (!target) throw new Error('Conecte ao perfil JARVIS primeiro.')
    await host.openSession(target.stored, { route: target.route, awaitHydration: true, expectHistory: true })
    return {ready:true}
  }
  return { messages, rows, stream, state, connected: connected && !uncertain.current, sending, send, openNative, retry: () => { if (!uncertain.current) setAttempt(n=>n+1) } }
}
