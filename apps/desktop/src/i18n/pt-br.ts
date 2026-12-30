// Português (Brasil) bundled catalog — same translation owner as the Hermes language-pack plugin.
// Source: StudioCodeAI/hermes-lang-pt-br (MIT © 2026 StudioCodeAI); see PT-BR-LICENSE.txt.
// The Desktop no longer depends on a gateway/plugin RPC to render its saved locale.
import {
  adaptStringOverrides,
  mergeTranslations,
  type TranslationOverride,
  unflattenMessages
} from '@hermes/shared/i18n'

import { en } from './en'
import messages from './pt-br.messages.json'
import { ptBrTypedOverrides } from './pt-br.overrides'
import type { Translations } from './types'

const overrides = adaptStringOverrides(en, unflattenMessages(messages, en)) as TranslationOverride<Translations>

export const ptBrProductOverrides = {
  intro: {
    stock: {
      none: [
        'Envie uma tarefa, um arquivo ou uma ideia. Vou investigar, sugerir os próximos passos e preservar o que já funciona.',
        'Descreva o que deseja construir. Vou analisar os arquivos antes de propor mudanças.',
        'Pode começar com uma pergunta, um erro ou um caminho de arquivo. Vamos trabalhar com passos verificáveis.',
        'Diga o objetivo. Vou conferir o contexto e indicar o próximo passo com clareza.',
        'Traga o problema ou o projeto. Vou buscar uma solução sem alterar o que estiver fora do escopo.'
      ]
    },
    custom: (personality: string) => [
      'Descreva a tarefa ou compartilhe um arquivo. Vou seguir o modo ' + personality + ' com atenção ao contexto.',
      'Qual é o próximo passo? Vou investigar antes de modificar qualquer coisa.'
    ]
  },
  // Text packs only carry string leaves; keep non-string UI copy translated here.
  composer: {
    newSessionPlaceholders: [
      'O que vamos construir?',
      'Dê uma tarefa ao Hermes',
      'O que você está pensando?',
      'Descreva o que precisa',
      'O que vamos resolver?',
      'Pergunte qualquer coisa',
      'Comece com um objetivo'
    ],
    followUpPlaceholders: [
      'Envie uma continuação',
      'Adicione mais contexto',
      'Refine o pedido',
      'Qual é o próximo passo?',
      'Vamos continuar',
      'Vamos aprofundar',
      'Ajuste ou continue'
    ]
  },
  sidebar: {
    projects: {
      branchOff: () => ({ before: 'criar branch a partir de ', after: '' })
    }
  }
} satisfies TranslationOverride<Translations>

export const ptBrOverrides: TranslationOverride<Translations> = mergeTranslations<TranslationOverride<Translations>>(
  mergeTranslations<TranslationOverride<Translations>>(overrides, ptBrTypedOverrides),
  ptBrProductOverrides
)

export const ptBr: Translations = mergeTranslations<Translations>(en, ptBrOverrides)
