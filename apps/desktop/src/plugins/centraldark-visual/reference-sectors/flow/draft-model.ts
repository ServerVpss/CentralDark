export type DraftKind = 'intent' | 'task' | 'criterion'
export type DraftNode = { id: string; kind: DraftKind; position: { x: number; y: number }; text: string; role?: string }
export type DraftLink = { id: string; source: string; target: string }
export type FlowDraft = { version: 1; nodes: DraftNode[]; links: DraftLink[] }
const MAX = 64
const clone = (d: FlowDraft): FlowDraft => ({
  version: 1,
  nodes: d.nodes.map(n => ({ ...n, position: { ...n.position } })),
  links: d.links.map(l => ({ ...l }))
})
const freshId = (d: FlowDraft) => {
  let n = 1
  while (d.nodes.some(x => x.id === `draft-${n}`)) {
    n++
  }
  return `draft-${n}`
}
const linkId = (d: FlowDraft, base: string) => {
  let n = 1,
    id = `${base}-${n}`
  while (d.links.some(x => x.id === id)) {
    id = `${base}-${++n}`
  }
  return id
}
export function createFlowDraft(): FlowDraft {
  return { version: 1, nodes: [{ id: 'root-intent', kind: 'intent', position: { x: 0, y: 0 }, text: '' }], links: [] }
}
export function addDraftBlock(
  draft: FlowDraft,
  kind: 'task' | 'criterion',
  afterId: string | null,
  position?: { x: number; y: number }
) {
  if (draft.nodes.length >= MAX) {
    return { draft, id: '', error: 'Limite máximo de 64 nós atingido.' }
  }
  const out = clone(draft),
    id = freshId(out)
  out.nodes.push({ id, kind, position: { ...(position ?? { x: 0, y: 120 }) }, text: '' })
  if (position || !afterId || !out.nodes.some(n => n.id === afterId)) {
    return { draft: out, id }
  }
  const outgoing = out.links.filter(l => l.source === afterId)
  if (outgoing.length === 1) {
    const old = outgoing[0]
    out.links = out.links.filter(l => l !== old)
    out.links.push({ id: old.id, source: afterId, target: id })
    out.links.push({ id: linkId(out, `link-${id}`), source: id, target: old.target })
  } else if (outgoing.length === 0) {
    out.links.push({ id: linkId(out, `link-${id}`), source: afterId, target: id })
  }
  return { draft: out, id }
}
function hasCycle(d: FlowDraft) {
  const seen = new Set<string>(),
    active = new Set<string>()
  const visit = (id: string): boolean => {
    if (active.has(id)) {
      return true
    }
    if (seen.has(id)) {
      return false
    }
    seen.add(id)
    active.add(id)
    for (const l of d.links.filter(x => x.source === id)) {
      if (visit(l.target)) {
        return true
      }
    }
    active.delete(id)
    return false
  }
  return d.nodes.some(n => visit(n.id))
}
export function connectDraft(draft: FlowDraft, source: string, target: string) {
  const nodes = new Map(draft.nodes.map(n => [n.id, n]))
  if (!nodes.has(source) || !nodes.has(target)) {
    return { draft, error: 'A origem ou o destino não existe.' }
  }
  if (source === target) {
    return { draft, error: 'Uma ligação não pode apontar para o próprio nó.' }
  }
  if (nodes.get(target)?.kind === 'intent') {
    return { draft, error: 'Um nó de intenção não pode ser destino.' }
  }
  if (draft.links.some(l => l.source === source && l.target === target)) {
    return { draft, error: 'Esta ligação já existe.' }
  }
  const out = clone(draft)
  out.links.push({ id: linkId(out, 'link'), source, target })
  if (hasCycle(out)) {
    return { draft, error: 'A ligação criaria um ciclo.' }
  }
  return { draft: out }
}
export function removeDraftBlock(draft: FlowDraft, id: string) {
  const n = draft.nodes.find(x => x.id === id)
  if (!n || n.kind === 'intent') {
    return draft
  }
  const out = clone(draft)
  out.nodes = out.nodes.filter(x => x.id !== id)
  out.links = out.links.filter(l => l.source !== id && l.target !== id)
  return out
}
export function updateDraftBlock(draft: FlowDraft, id: string, patch: { text?: string; role?: string }) {
  const out = clone(draft)
  out.nodes = out.nodes.map(n => (n.id === id ? { ...n, ...patch } : n))
  return out
}
export function organizeDraft(draft: FlowDraft) {
  const out = clone(draft),
    depth = new Map<string, number>([['root-intent', 0]])
  for (let i = 0; i < out.nodes.length; i++) {
    for (const l of out.links) {
      const d = depth.get(l.source)
      if (d !== undefined && !depth.has(l.target)) {
        depth.set(l.target, d + 1)
      }
    }
  }
  out.nodes.forEach(n => {
    const y = (depth.get(n.id) ?? 0) * 120
    const same = out.nodes.filter(x => (depth.get(x.id) ?? 0) === (depth.get(n.id) ?? 0))
    n.position = { x: same.indexOf(n) * 240, y }
  })
  return out
}
export function flowDraftProblems(d: FlowDraft) {
  const p: string[] = [],
    root = d.nodes.find(n => n.kind === 'intent')
  if (!root?.text.trim()) {
    p.push('A intenção está vazia.')
  }
  if (d.nodes.some(n => n.kind !== 'intent' && !n.text.trim())) {
    p.push('Há bloco sem texto.')
  }
  const reachable = new Set<string>(root ? [root.id] : [])
  for (let i = 0; i < d.nodes.length; i++) {
    for (const l of d.links) {
      if (reachable.has(l.source)) {
        reachable.add(l.target)
      }
    }
  }
  if (d.nodes.some(n => !reachable.has(n.id))) {
    p.push('Há nós fora do fluxo da intenção.')
  }
  if (hasCycle(d)) {
    p.push('O fluxo contém ciclos.')
  }
  return p
}
export function serializeFlowDraft(d: FlowDraft) {
  const lines = [
    `Pedido visual (rascunho, sem execução automática): ${d.nodes.find(n => n.kind === 'intent')?.text || '(intenção vazia)'}`
  ]
  for (const n of d.nodes.filter(x => x.kind !== 'intent')) {
    lines.push(
      `${n.kind === 'criterion' ? 'Critério de aceite' : 'Tarefa'} [${n.id}]${n.role ? ` (${n.role})` : ''}: ${n.text}`
    )
  }
  lines.push(`Dependências: ${d.links.length ? d.links.map(l => `${l.source} -> ${l.target}`).join(', ') : 'nenhuma'}`)
  lines.push(
    'A execução, se autorizada, ocorre somente por capacidades e políticas do Hermes; este texto não envia, agenda ou executa nada.'
  )
  return lines.join('\n')
}
