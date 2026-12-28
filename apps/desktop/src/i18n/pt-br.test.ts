import { flattenMessageKeys, isRecord } from '@hermes/shared/i18n'
import { describe, expect, it } from 'vitest'

import { connectionsCopyResolver } from '@/app/capabilities/connectors/redesign/connections-copy'
import { portalOverviewPtBr } from '@/app/redesign/overview-copy'
import { portalPanelPtBr } from '@/app/redesign/portal-panel-copy'

import { TRANSLATIONS } from './catalog'
import { en } from './en'
import { normalizeLocale } from './languages'
import { ptBrProductOverrides } from './pt-br'
import messages from './pt-br.messages.json'
import { ptBrTypedOverrides } from './pt-br.overrides'
import { ptBrRedesignTyped } from './pt-br.redesign'
import { redesignCopyEnglish } from './redesign-copy-keys'

// Explicit module-local Portuguese sources, never resolved copy that could include English fallback.
const ptBrInlineRedesign = {
  portalOverview: portalOverviewPtBr,
  portalPanel: portalPanelPtBr
}

describe('Português (Brasil) integrado ao Desktop', () => {
  it('reconhece o idioma sem depender de um pacote do gateway', () => {
    expect(normalizeLocale('pt-BR')).toBe('pt-br')
    expect(normalizeLocale('português')).toBe('pt-br')
  })

  it('traduz as telas de aparência e atualização da interface', () => {
    const pt = TRANSLATIONS['pt-br']
    expect(pt.settings.appearance.introSplashTitle).toBe('Tela de abertura')
    expect(pt.settings.appearance.modelPricingTitle).toBe('Preços dos modelos')
    expect(pt.settings.appearance.resumeLastSessionTitle).not.toBe(en.settings.appearance.resumeLastSessionTitle)
    expect(pt.updates).not.toBe(en.updates)
    expect(pt.composer.newSessionPlaceholders[0]).toBe('O que vamos construir?')
    expect(pt.composer.followUpPlaceholders[0]).toBe('Envie uma continuação')
  })

  it('cobre o contrato base com fontes portuguesas explícitas, sem contar fallback inglês', () => {
    const translated = new Set([
      ...Object.keys(messages),
      ...flattenMessageKeys(ptBrTypedOverrides),
      ...flattenMessageKeys(ptBrProductOverrides)
    ])
    expect(flattenMessageKeys(en).filter(key => !translated.has(key))).toEqual([])
  })

  it('cobre todo o redesign, incluindo os controles SSH exportados', () => {
    const translated = new Set([
      ...Object.keys(messages),
      ...flattenMessageKeys(ptBrRedesignTyped).map(key => 'redesign.' + key),
      ...flattenMessageKeys(ptBrInlineRedesign).map(key => 'redesign.' + key)
    ])
    const contract = flattenMessageKeys(redesignCopyEnglish()).map(key => 'redesign.' + key)
    expect(contract).toContain('redesign.sshAgentTools.toggleTitle')
    expect(contract).toContain('redesign.portalOverview.title')
    expect(contract).toContain('redesign.portalPanel.morePanelActions')
    expect(contract.filter(key => !translated.has(key))).toEqual([])
  })

  it('preserva as estruturas aprovadas e traduz os arrays novos como dados tipados', () => {
    const pt = TRANSLATIONS['pt-br']
    expect(pt.intro.stock.none).toHaveLength(5)
    expect(pt.intro.custom('Claro')).toHaveLength(2)
    expect(pt.intro.custom('Claro')[0]).toContain('Claro')
    expect(pt.composer.newSessionPlaceholders).toHaveLength(7)
    expect(pt.composer.followUpPlaceholders).toHaveLength(7)
    expect(pt.sidebar.projects.branchOff()).toEqual({ before: 'criar branch a partir de ', after: '' })
    expect(pt.settings.backup.pitchPoints).toHaveLength(4)
    expect(pt.settings.backup.pitchPoints.every(item => typeof item === 'string')).toBe(true)
    expect(pt.composer.portalPlaceholders).toHaveLength(3)
    expect(pt.composer.portalPlaceholders.every(item => typeof item === 'function')).toBe(true)
    expect(pt.composer.portalPlaceholders.map(item => item('Jarvis'))).toEqual([
      'Pergunte qualquer coisa a Jarvis',
      'Dê uma tarefa a Jarvis',
      'Automatize algo com Jarvis'
    ])
  })

  it('mantém ramificações e argumentos nas mensagens dinâmicas', () => {
    const pt = TRANSLATIONS['pt-br']
    expect(pt.assistant.thread.work.tasksComplete(1)).toBe('1 tarefa concluída')
    expect(pt.assistant.thread.work.tasksComplete(2)).toBe('2 tarefas concluídas')
    expect(pt.assistant.thread.work.connected('')).toBe('Conectado')
    expect(pt.assistant.thread.work.connected('Agenda')).toBe('Conectou Agenda')
    expect(pt.assistant.thread.work.tasksFinished(2, 3)).toBe('2 de 3 tarefas concluídas')
    const connection = connectionsCopyResolver('pt-br')
    expect(connection.card.toolsOn(1)).toBe('1 ferramenta ativada')
    expect(connection.card.toolsOn(2)).toBe('2 ferramentas ativadas')
    expect(connection.card.toolsSomeOn(2, 3)).toBe('2 de 3 ferramentas ativadas')
  })

  it('preserva funções compiladas e a aridade do contrato original', () => {
    function check(base: unknown, override: unknown, path = ''): void {
      if (typeof override === 'function') {
        expect(typeof base, path).toBe('function')
        expect(override.length, path).toBe((base as Function).length)
      } else if (isRecord(override)) {
        for (const [key, value] of Object.entries(override)) {
          check(isRecord(base) ? base[key] : undefined, value, path ? path + '.' + key : key)
        }
      }
    }
    check(en, ptBrTypedOverrides)
    check(redesignCopyEnglish(), ptBrRedesignTyped)
    check(redesignCopyEnglish(), ptBrInlineRedesign)
  })
})
