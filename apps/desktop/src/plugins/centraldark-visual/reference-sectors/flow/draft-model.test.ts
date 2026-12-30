import { describe, expect, it } from 'vitest'

import {
  addDraftBlock,
  connectDraft,
  createFlowDraft,
  flowDraftProblems,
  organizeDraft,
  removeDraftBlock,
  serializeFlowDraft,
  updateDraftBlock
} from './draft-model'
describe('draft model', () => {
  it('protege root e preserva texto no reorder', () => {
    const a = addDraftBlock(createFlowDraft(), 'task', null)
    const d = updateDraftBlock(a.draft, a.id, { text: 'Fazer', role: 'SOL' })
    expect(removeDraftBlock(d, 'root-intent')).toEqual(d)
    expect(organizeDraft(d).nodes.find(n => n.id === a.id)?.text).toBe('Fazer')
  })
  it('rejeita dangling, self, duplicate e target intent', () => {
    const d = createFlowDraft(),
      a = addDraftBlock(d, 'task', null)
    expect(connectDraft(d, 'x', 'y').error).toContain('não existe')
    expect(connectDraft(a.draft, a.id, a.id).error).toContain('próprio')
    expect(connectDraft(a.draft, a.id, 'root-intent').error).toContain('destino')
    const b = connectDraft(a.draft, 'root-intent', a.id)
    expect(connectDraft(b.draft, 'root-intent', a.id).error).toContain('já existe')
  })
  it('rejeita ciclo A-B-A sem mutar', () => {
    const a = addDraftBlock(createFlowDraft(), 'task', null),
      b = addDraftBlock(a.draft, 'task', null),
      d = connectDraft(b.draft, a.id, b.id).draft,
      r = connectDraft(d, b.id, a.id)
    expect(r.error).toContain('ciclo')
    expect(d.links).toHaveLength(1)
  })
  it('preserva fanout e não duplica arestas', () => {
    let d = createFlowDraft()
    const a = addDraftBlock(d, 'task', null),
      b = addDraftBlock(a.draft, 'task', null),
      c = addDraftBlock(b.draft, 'task', null)
    d = connectDraft(c.draft, 'root-intent', a.id).draft
    d = connectDraft(d, a.id, b.id).draft
    d = connectDraft(d, a.id, c.id).draft
    const x = addDraftBlock(d, 'task', a.id)
    expect(x.draft.links.filter(l => l.source === a.id)).toHaveLength(2)
    expect(new Set(x.draft.links.map(l => l.id)).size).toBe(x.draft.links.length)
  })
  it('drop explícito fica desconectado', () => {
    const r = addDraftBlock(createFlowDraft(), 'criterion', 'root-intent', { x: 9, y: 8 })
    expect(r.draft.links).toHaveLength(0)
  })
  it('detecta componente fora do root', () => {
    let d = createFlowDraft()
    const a = addDraftBlock(d, 'task', null),
      b = addDraftBlock(a.draft, 'task', null)
    d = connectDraft(b.draft, a.id, b.id).draft
    expect(flowDraftProblems(d).some(x => x.includes('fora'))).toBe(true)
  })
  it('serializa sem alegar execução', () => {
    const d = updateDraftBlock(createFlowDraft(), 'root-intent', { text: 'Quero organizar' })
    expect(serializeFlowDraft(d)).toContain('não envia')
  })
  it('evita colisão após remoção e limita em 64', () => {
    const a = addDraftBlock(createFlowDraft(), 'task', null),
      b = addDraftBlock(removeDraftBlock(a.draft, a.id), 'task', null)
    expect(b.id).toBe('draft-1')
    let d = b.draft
    while (d.nodes.length < 64) {
      d = addDraftBlock(d, 'task', null).draft
    }
    expect(addDraftBlock(d, 'task', null).error).toContain('64')
  })
  it('mantém IDs únicos ao reinserir linearmente após reciclar o ID do nó removido', () => {
    const first = addDraftBlock(createFlowDraft(), 'task', 'root-intent')
    const inserted = addDraftBlock(first.draft, 'task', 'root-intent')
    const withoutFirst = removeDraftBlock(inserted.draft, first.id)
    const recreated = addDraftBlock(withoutFirst, 'task', 'root-intent')
    expect(recreated.id).toBe(first.id)
    expect(new Set(recreated.draft.nodes.map(node => node.id)).size).toBe(recreated.draft.nodes.length)
    expect(new Set(recreated.draft.links.map(link => link.id)).size).toBe(recreated.draft.links.length)
    expect(recreated.draft.links).toEqual([
      { id: 'link-draft-1-1', source: 'root-intent', target: 'draft-1' },
      { id: 'link-draft-1-2', source: 'draft-1', target: 'draft-2' }
    ])
  })
})
