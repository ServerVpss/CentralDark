import { redesignCopy } from '@/i18n/redesign-copy'

import { OVERVIEW_STATUS_LABELS } from './overview-status'

const EN = {
  title: 'Overview',
  needsYou: 'Needs you',
  review: 'Review',
  emptyItems: 'Files from this chat show up here',
  approvalNeeded: 'Approval needed',
  questionNeedsAnswer: 'A question needs your answer',
  administratorPassword: 'Administrator password',
  enableRoutine: (name: string) => `Enable ${name}`,
  disableRoutine: (name: string) => `Disable ${name}`,
  status: OVERVIEW_STATUS_LABELS
}

export const portalOverviewPtBr = {
  title: 'Visão geral',
  needsYou: 'Precisa de você',
  review: 'Revisar',
  emptyItems: 'Arquivos desta conversa aparecem aqui',
  approvalNeeded: 'Aprovação necessária',
  questionNeedsAnswer: 'Uma pergunta precisa da sua resposta',
  administratorPassword: 'Senha de administrador',
  enableRoutine: (name: string) => `Ativar ${name}`,
  disableRoutine: (name: string) => `Desativar ${name}`,
  status: {
    background: 'Executando em segundo plano',
    'needs-you': 'Precisa de você',
    offline: 'Desconectado',
    ready: 'Pronto',
    'still-working': 'Ainda trabalhando',
    thinking: 'Pensando',
    working: 'Trabalhando'
  }
} satisfies typeof EN

export const portalOverviewCopy = redesignCopy('portalOverview', { en: EN, 'pt-br': portalOverviewPtBr })
