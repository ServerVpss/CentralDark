import { flattenMessageKeys, isRecord } from '@hermes/shared/i18n'
import { afterEach, describe, expect, it } from 'vitest'

import { designSystemCopy } from '@/app/redesign/design-system/design-system-copy'
import { portalOverviewCopy } from '@/app/redesign/overview-copy'
import { portalPanelCopy } from '@/app/redesign/portal-panel-copy'
import { settingsHomeCopy } from '@/app/settings/settings-home-copy'

import { redesignCopy } from './redesign-copy'
import { REDESIGN_COPY_MODULES, redesignCopyEnglish } from './redesign-copy-keys'
import { registerAppLocale, resetAppLocaleRegistry } from './registry'
import type { BundledLocale } from './types'

afterEach(() => resetAppLocaleRegistry())

/** Every string or function leaf of `english` paired with the pack value it should now render. */
function leaves(english: unknown, resolved: unknown, path: string): [string, unknown][] {
  if (typeof english === 'string') {
    return [[path, resolved]]
  }

  if (typeof english === 'function') {
    return [[path, typeof resolved === 'function' ? resolved('a', 'b', 'c') : resolved]]
  }

  if (Array.isArray(english) || isRecord(english)) {
    return Object.entries(english).flatMap(([key, value]) =>
      leaves(value, (resolved as Record<string, unknown>)[key], `${path}.${key}`)
    )
  }

  return []
}

describe('redesign copy and language packs', () => {
  it('a pack for a language Hermes does not bundle translates the redesigned Settings home', () => {
    registerAppLocale(
      'ko',
      {
        translations: {
          'redesign.settingsHome.rows.appearance': '화면',
          'redesign.settingsHome.sections.account.title': '계정 및 데이터'
        }
      },
      'backend'
    )

    const copy = settingsHomeCopy('ko')

    expect(copy.rows.appearance).toBe('화면')
    expect(copy.sections.account.title).toBe('계정 및 데이터')
    // A key the pack leaves out keeps the English copy, never an empty string.
    expect(copy.rows.about).toBe(settingsHomeCopy('en').rows.about)
  })

  it('every exported redesign key reaches its module, functions and tuple slots included', () => {
    const keys = flattenMessageKeys(redesignCopyEnglish())

    registerAppLocale(
      'xx',
      { translations: Object.fromEntries(keys.map(key => [`redesign.${key}`, `@${key}`])) },
      'backend'
    )

    const missed = REDESIGN_COPY_MODULES.flatMap(module =>
      leaves(module.english, module('xx'), module.namespace).filter(([path, value]) => value !== `@${path}`)
    )

    expect(missed).toEqual([])
  })
})

describe('compiled Portuguese redesign copy', () => {
  it('keeps a usable English base when a compiled locale has no module-local dictionary', () => {
    const english = {
      title: 'Fallback title',
      label: (name: string) => 'Open ' + name,
      rows: ['First', 'Second']
    }
    // Model a runtime module that predates a newly compiled locale. The cast is deliberately
    // incomplete so this test exercises the defensive resolver instead of the type checker.
    const incomplete = { en: english } as Record<BundledLocale, typeof english>
    const copy = redesignCopy('missingBundledDictionaryRegression', incomplete)

    expect(copy('pt-br')).toBe(english)
    expect(copy('pt-br').title).toBe('Fallback title')
    expect(copy('pt-br').label('Jarvis')).toBe('Open Jarvis')
    expect(copy('pt-br').rows).toEqual(['First', 'Second'])
    expect(copy('en')).toBe(english)
  })

  it('resolves Portuguese title and compiled functions before any runtime pack registers', () => {
    resetAppLocaleRegistry()
    const copy = designSystemCopy('pt-br')

    expect(copy.title).toBe('Sistema de design')
    expect(copy.copyName('cor-primaria')).toBe('Copiar cor-primaria')
    expect(copy.tokenCount(1)).toBe('1 token')
    expect(copy.tokenCount(2)).toBe('2 tokens')
  })
})

describe('explicit Portuguese module dictionaries', () => {
  it('resolves native strings and functions before any runtime pack registers', () => {
    resetAppLocaleRegistry()
    const overview = portalOverviewCopy('pt-br')
    const panel = portalPanelCopy('pt-br')

    expect(overview.title).toBe('Visão geral')
    expect(overview.status.ready).toBe('Pronto')
    expect(overview.status.offline).toBe('Desconectado')
    expect(overview.enableRoutine('Daily English task')).toBe('Ativar Daily English task')
    expect(overview.disableRoutine('Daily English task')).toBe('Desativar Daily English task')
    expect(panel.openInThisPanel).toBe('Abrir neste painel')
    expect(panel.morePanelActions).toBe('Mais ações do painel')
    expect(panel.browser).toBe('Navegador')
    expect(panel.moreTabs(1)).toBe('Mais 1 aba')
    expect(panel.moreTabs(2)).toBe('Mais 2 abas')
    expect(panel.searchTabs(1)).toBe('Buscar em 1 aba')
    expect(panel.searchTabs(2)).toBe('Buscar em 2 abas')
    expect(panel.closeTab('My English tab')).toBe('Fechar My English tab')
    expect(portalOverviewCopy('en').title).toBe('Overview')
    expect(portalPanelCopy('xx-inline-unbundled').openInThisPanel).toBe('Open in this panel')
  })

  it('layers a registered pack over explicit Portuguese without losing untouched copy', () => {
    resetAppLocaleRegistry()
    expect(portalOverviewCopy('pt-br').title).toBe('Visão geral')
    expect(portalPanelCopy('pt-br').closeTab('My tab')).toBe('Fechar My tab')

    registerAppLocale(
      'pt-br',
      {
        translations: {
          'redesign.portalOverview.title': 'Meu painel',
          'redesign.portalPanel.closeTab': 'Encerrar {0}'
        }
      },
      'plugin:inline-copy-regression'
    )

    expect(portalOverviewCopy('pt-br').title).toBe('Meu painel')
    expect(portalPanelCopy('pt-br').closeTab('My tab')).toBe('Encerrar My tab')
    expect(portalPanelCopy('pt-br').openInThisPanel).toBe('Abrir neste painel')
    expect(portalOverviewCopy('pt-br').status.ready).toBe('Pronto')
    expect(portalOverviewCopy('en').title).toBe('Overview')
  })
})
