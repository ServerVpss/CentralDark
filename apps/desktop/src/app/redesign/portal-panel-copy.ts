import { redesignCopy } from '@/i18n/redesign-copy'

const EN = {
  openInThisPanel: 'Open in this panel',
  morePanelActions: 'More panel actions',
  browser: 'Browser',
  closeToolTabs: 'Close tool tabs',
  moreTabs: (count: number) => `${count} more tabs`,
  searchTabs: (count: number) => `Search ${count} tabs`,
  closeTab: (name: string) => `Close ${name}`
}

export const portalPanelPtBr = {
  openInThisPanel: 'Abrir neste painel',
  morePanelActions: 'Mais ações do painel',
  browser: 'Navegador',
  closeToolTabs: 'Fechar abas de ferramentas',
  moreTabs: (count: number) => `Mais ${count} aba${count === 1 ? '' : 's'}`,
  searchTabs: (count: number) => `Buscar em ${count} aba${count === 1 ? '' : 's'}`,
  closeTab: (name: string) => `Fechar ${name}`
} satisfies typeof EN

export const portalPanelCopy = redesignCopy('portalPanel', { en: EN, 'pt-br': portalPanelPtBr })
