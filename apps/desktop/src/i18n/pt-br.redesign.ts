// Portuguese (Brazil): compiled dynamic copy for the existing redesign resolver.
// Resolver imports below are type-only; they cannot create a runtime import cycle.
import type { TranslationOverride } from '@hermes/shared/i18n'

import type { agentOverviewCopy } from '@/app/agent-settings/overview-copy'
import type { agentSettingsEditorCopy } from '@/app/agent-settings/settings-copy'
import type { connectionsCopyResolver } from '@/app/capabilities/connectors/redesign/connections-copy'
import type { agentCapabilityCopy } from '@/app/capabilities/ui/agent-capability-copy'
import type { chatItemsCopy } from '@/app/chat/items/chat-items-copy'
import type { portalBranchCopyFor } from '@/app/chat/sidebar/portal/portal-branch-copy'
import type { portalProjectsCopy } from '@/app/chat/sidebar/portal/portal-projects-copy'
import type { discoveryCopy } from '@/app/discovery/discovery-copy'
import type { libraryCopy } from '@/app/library/library-copy'
import type { designSystemCopy } from '@/app/redesign/design-system/design-system-copy'
import type { routinesCopy } from '@/app/routines/routines-copy'
import type { cloudMachinesCopy } from '@/app/settings/cloud-machines-copy'
import type { machineVersionCopy } from '@/app/settings/machine-version-copy'
import type { settingsPagesCopy } from '@/app/settings/settings-pages-copy'
import type { voiceKindsCopy } from '@/app/settings/voice-kinds-copy'

type PtBrRedesignOverrides = {
  "agentCapability": TranslationOverride<ReturnType<typeof agentCapabilityCopy>>
  "agentOverview": TranslationOverride<ReturnType<typeof agentOverviewCopy>>
  "agentSettingsEditor": TranslationOverride<ReturnType<typeof agentSettingsEditorCopy>>
  "chatItems": TranslationOverride<ReturnType<typeof chatItemsCopy>>
  "cloudMachines": TranslationOverride<ReturnType<typeof cloudMachinesCopy>>
  "connections": TranslationOverride<ReturnType<typeof connectionsCopyResolver>>
  "designSystem": TranslationOverride<ReturnType<typeof designSystemCopy>>
  "discovery": TranslationOverride<ReturnType<typeof discoveryCopy>>
  "library": TranslationOverride<ReturnType<typeof libraryCopy>>
  "machineVersions": TranslationOverride<ReturnType<typeof machineVersionCopy>>
  "portalBranch": TranslationOverride<ReturnType<typeof portalBranchCopyFor>>
  "portalProjects": TranslationOverride<ReturnType<typeof portalProjectsCopy>>
  "routines": TranslationOverride<ReturnType<typeof routinesCopy>>
  "settingsPages": TranslationOverride<ReturnType<typeof settingsPagesCopy>>
  "voiceKinds": TranslationOverride<ReturnType<typeof voiceKindsCopy>>
}

const plural = (count: number, one: string, other: string) => (count === 1 ? one : other)
const usd = (locale: string, amount: number) =>
  new Intl.NumberFormat(locale, { currency: 'USD', style: 'currency' }).format(amount)

export const ptBrRedesignTyped = {
  "agentOverview": {
    "actionsValue": (on2, total) => `${on2} de ${total} ativados`,
    "attentionChatApp": (app) => `${app} está desconectado.`,
    "attentionRoutine": (name) => `${name} falhou na última execução.`,
    "bulkDone": (count, on2) => on2 ? count === 1 ? "1 ativado" : `${count} ativados` : count === 1 ? "1 desativado" : `${count} desativados`,
    "deleteAgentTitle": (name) => `Excluir ${name}?`,
    "machineOffline": (machine) => `${machine} está offline. As configurações voltarão a aparecer quando a conexão for restabelecida.`,
    "needsSetupSummary": (name, more) => more ? `${name} e mais ${more} precisam de configuração` : `${name} precisa de configuração`,
    "routinesFailing": (n) => n === 1 ? "1 com falha" : `${n} com falha`,
    "routinesValue": (n) => n === 1 ? "1 rotina" : `${n} rotinas`,
    "searchPlaceholder": (count, noun) => `Pesquisar ${count} ${noun}`,
    "skillsValue": (on2, total) => `${on2} de ${total} ativadas`,
    "usageValue": (tokens) => `${tokens} tokens`
  },
  "agentSettingsEditor": {
    "sttAutomatic": (provider) => `Automático: ${provider}`,
    "sttNotReady": (provider) => `${provider} ainda não está pronto para este agente. A entrada por voz não funciona até você concluir a configuração abaixo.`
  },
  "chatItems": {
    "itemsButton": (count) => `${count} ${count === 1 ? "item" : "itens"}`,
    "seeAll": (section) => `Ver todos de ${section}`,
    "version": (version) => `v${version}`
  },
  "connections": {
    "card": {
      "toolsOff": (count) => `${count} ${count === 1 ? "ferramenta desativada" : "ferramentas desativadas"}`,
      "toolsOn": (count) => `${count} ${count === 1 ? "ferramenta ativada" : "ferramentas ativadas"}`,
      "toolsSomeOn": (on2, total) => `${on2} de ${total} ferramentas ativadas`
    },
    "disconnect": {
      "accounts": (names) => `Contas que deixarão de funcionar: ${names}.`,
      "body": (name) => `Todos os agentes perdem acesso a ${name}. Você pode conectar novamente a qualquer momento.`,
      "keeps": (name) => `Desconectar não exclui nada no Hermes: conversas e arquivos que já usaram ${name} permanecem até você excluí-los. Para garantir que ${name} não liste mais o Hermes, confira as configurações de segurança da sua conta de ${name}.`,
      "title": (name) => `Desconectar ${name}?`,
      "unavailable": (app) => `Não foi possível carregar as contas de ${app}, então nada foi desconectado.`
    },
    "errors": {
      "connectTitle": (name) => `Não foi possível conectar ${name}`
    },
    "filters": {
      "activeFilters": (count) => `${count} ${count === 1 ? "filtro" : "filtros"}`,
      "noResultsQuery": (query) => `Nada corresponde a \u201C${query}\u201D. Tente outra busca ou limpe seus filtros.`,
      "resultCount": (count) => `${count} ${count === 1 ? "conexão" : "conexões"}`,
      "searchCategory": (name) => `Pesquisar em ${name}`,
      "selectedCount": (count) => `Seleção: ${count}`,
      "showConnections": (count) => `Mostrar ${count} conexões`
    },
    "provider": {
      "account": (name) => `Conta de ${name}`,
      "disconnectBody": (name) => `Isso encerra a sessão de todas as contas de ${name} salvas para este agente nesta máquina, e os modelos delas saem do seletor de modelos. Agentes que compartilham as credenciais de ${name} deste agente também perdem o acesso. Você pode conectar novamente a qualquer momento.`,
      "modelsBody": (name) => `Os modelos de ${name} estão no seletor de modelos. Escolha um para qualquer conversa ou defina um como seu modelo principal.`
    },
    "removeAccount": {
      "body": (name) => `${name} será removida desta conexão. O aplicativo continuará conectado às suas outras contas.`
    },
    "sections": {
      "seeAll": (count) => `Ver todos os ${count}`
    },
    "sheet": {
      "connectedOn": (date) => `Conectado em ${date}`,
      "disconnectFailed": (app) => `Não foi possível desconectar ${app}. Verifique sua conexão e `,
      "finishSignInBody": (app) => `Aprove o acesso na página de ${app} no navegador e depois volte aqui.`,
      "numberedAccount": (name, n) => `${name} (${n})`,
      "permissionsTooltip": (app) => `${app} define se cada ferramenta é de Leitura, Escrita ou Destrutiva. Você escolhe quais ficam ativadas.`,
      "previewAll": (count) => `Pré-visualizar todas as ${count}`,
      "removeAccountBody": (app) => `Os agentes não poderão mais usar esta conta de ${app}. As outras contas continuarão conectadas.`,
      "removeAccountTitle": (alias) => `Remover \u201C${alias}\u201D?`,
      "removeFailed": (alias) => `Não foi possível remover \u201C${alias}\u201D. Verifique sua conexão e `,
      "removedSuccess": (alias) => `\u201C${alias}\u201D removida com sucesso`,
      "reviewAll": (count) => `Revisar todas as ${count}`,
      "signInBody": (app) => `Abre ${app} no navegador. O Hermes nunca vê sua senha.`,
      "signInWith": (app) => `Entrar com ${app}`,
      "toolsCount": (count) => `${count} ${count === 1 ? "ferramenta" : "ferramentas"}`,
      "waitingFor": (app) => `Aguardando ${app}\u2026`
    },
    "toast": {
      "connected": (name) => `${name} está conectado.`,
      "disconnected": (name) => `${name} está desconectado.`,
      "removed": (name) => `${name} foi removido.`,
      "renamed": (name) => `Nome alterado para ${name}.`,
      "toolsOff": (count) => `${count} ${count === 1 ? "ferramenta desativada" : "ferramentas desativadas"}.`,
      "toolsOn": (count) => `${count} ${count === 1 ? "ferramenta ativada" : "ferramentas ativadas"}.`
    },
    "tools": {
      "pageSummary": (on2, total, app) => `${on2} de ${total} ${total === 1 ? "ferramenta ativada" : "ferramentas ativadas"}. As alterações se aplicam a todos os agentes que usam ${app}.`,
      "pageTitle": (app) => `Ferramentas de ${app}`,
      "searchAppTools": (app) => `Pesquisar ferramentas de ${app}`,
      "showTools": (count) => `Mostrar ${count} ${count === 1 ? "ferramenta" : "ferramentas"}`,
      "subtitle": (name) => `Escolha o que ${name} pode fazer.`,
      "summary": (on2, total) => `${on2} de ${total} ativadas`
    }
  },
  "discovery": {
    "formerlyLine": (classic) => `Antes: ${classic}`,
    "renameSplash": {
      "atLeast": (count) => `${count}+`,
      "renamed": (classic, current) => `${classic}, agora ${current}`
    },
    "routineResult": {
      "description": (agent, when) => `${agent} \xB7 concluiu ${when}`
    },
    "tray": {
      "dismissNamed": (headline) => `Dispensar notificação: ${headline}`,
      "notifications": (count) => `${count} ${count === 1 ? "notificação" : "notificações"}`
    }
  },
  "portalProjects": {
    "attachedFolderToast": (project) => `Pasta vinculada a ${project}.`,
    "createForAgent": (agent) => `Crie um projeto para ${agent}.`,
    "createForAgentAndMove": (agent, session) => `Crie um projeto para ${agent} e mova ${session}.`,
    "createdToast": (project) => `${project} criado.`,
    "deleteConfirmTitle": (project) => `Excluir \u201C${project}\u201D?`,
    "deletedToast": (project) => `${project} excluído.`,
    "importDone": (count) => `Sincronização com este Hermes concluída: ${count} ${count === 1 ? "registro local de projeto" : "registros locais de projetos"}.`,
    "importPartial": (imported, failed) => `Sincronização de ${imported} conversa${imported === 1 ? "" : "s"} concluída; ${failed} com falha, disponíveis para nova tentativa.`,
    "importPrompt": (count) => `Sincronizar ${count} ${count === 1 ? "registro local de projeto" : "registros locais de projetos"} com este Hermes?`,
    "importRetry": (count) => `Sincronizar ${count} ${count === 1 ? "registro local de projeto" : "registros locais de projetos"}\u2026`,
    "nameDuplicate": (name) => `Já existe um projeto chamado \u201C${name}\u201D para este agente.`,
    "nameTooLong": (max) => `Use no máximo ${max} caracteres para que o nome caiba na barra lateral.`,
    "newChatIn": (project) => `Nova conversa em ${project}`,
    "projectActions": (project) => `Ações do projeto: ${project}`,
    "renameLabel": (project) => `Renomear ${project}`
  },
  "agentCapability": {
    "moreTools": (count) => `+${count} a mais`,
    "plugins": {
      "bannerBody": (count) => `${count} plugins da Nous e da comunidade.`
    },
    "showAll": (count) => `Mostrar todos os ${count}`,
    "skills": {
      "bannerBody": (count) => `${count} habilidades prontas para adicionar com um clique.`,
      "builtInDesc": (shown, total) => shown < total ? `Incluídas em todos os agentes. Mostrando ${shown} de ${total}.` : "Incluídas em todos os agentes.",
      "summary": (count) => `${count} ${count === 1 ? "habilidade" : "habilidades"} em uso neste agente. Desative as que ele não deve usar.`
    },
    "tools": {
      "offDesc": (shown, total) => shown < total ? `Mostrando ${shown} de ${total}. Ative um conjunto para disponibilizar suas ferramentas a este agente.` : "Ative um conjunto para disponibilizar suas ferramentas a este agente.",
      "summary": (toolsets, tools) => `${toolsets} ${toolsets === 1 ? "conjunto de ferramentas ativo" : "conjuntos de ferramentas ativos"} \xB7 ${tools} ${tools === 1 ? "ferramenta" : "ferramentas"}. Desative os que este agente não deve usar.`
    }
  },
  "cloudMachines": {
    "accountMenu": (team) => `Opções da conta: ${team}`,
    "disconnectConfirmDesc": (label, active) => active ? `\u201C${label}\u201D será desconectada deste aplicativo, e esta janela voltará para Este dispositivo. O Hermes não a adicionará novamente de forma automática, e você poderá reconectá-la aqui quando quiser. Sua conta Nous continuará conectada.` : `\u201C${label}\u201D será desconectada deste aplicativo. O Hermes não a adicionará novamente de forma automática, e você poderá reconectá-la aqui quando quiser. Sua conta Nous continuará conectada.`,
    "disconnectHandSavedDesc": (label, active) => active ? `\u201C${label}\u201D será removida deste aplicativo, e esta janela voltará para Este dispositivo. Sua conta Nous continuará conectada.` : `\u201C${label}\u201D será removida deste aplicativo. Sua conta Nous continuará conectada.`,
    "errors": {
      "insufficient_balance": (min) => min === null ? "Seu saldo é insuficiente para iniciar uma máquina. Adicione créditos no Nous Portal e tente novamente." : `Para iniciar uma máquina, é necessário um saldo de pelo menos ${usd("pt-BR", min)}. Adicione créditos no Nous Portal e tente novamente.`
    },
    "listStale": (error) => `Não foi possível atualizar (${error}). Exibindo a última lista.`,
    "removeAutoDesc": (label, team) => `\u201C${label}\u201D será desconectada deste aplicativo, e o Hermes não a adicionará novamente de forma automática ao listar as máquinas de ${team}. Você poderá reconectá-la pelo Hermes Cloud quando quiser.`,
    "removeAutoLegacyDesc": (label, team) => `\u201C${label}\u201D será removida deste aplicativo, mas o Hermes a adicionará novamente na próxima vez que listar as máquinas de ${team}.`,
    "rowTeam": (team) => `Hermes Cloud \xB7 ${team}`,
    "waking": (label) => `Reativando ${label}\u2026 isso pode levar até um minuto.`
  },
  "designSystem": {
    "copyName": (name) => `Copiar ${name}`,
    "tokenCount": (count) => `${count} ${count === 1 ? "token" : "tokens"}`
  },
  "library": {
    "imageSource": (type, chat, when) => `${type} \xB7 De \u201C${chat}\u201D \xB7 ${when}`,
    "noMatchesDescription": (query) => `Nada aqui corresponde a \u201C${query}\u201D.`,
    "page": (page) => `Página ${page}`,
    "position": (index, total) => `${index} de ${total}`,
    "range": (start, end, total, tab) => `${start}\u2013${end} de ${total} ${{ all: "itens", image: "imagens", file: "arquivos", link: "links" }[tab]}`,
    "summary": (items, time) => `${items} ${items === 1 ? "item" : "itens"}${time ? ` \xB7 Atualizado ${time}` : ""}`
  },
  "machineVersions": {
    "confirmTitle": (machine) => `Atualizar ${machine}?`,
    "machineAvailable": (machine) => `${machine}: atualização disponível`,
    "machineAvailableBody": (from, to) => `Versão atual: v${from}. A atualização instala a versão v${to}.`,
    "machinesAvailable": (count) => `Atualizações para ${count} máquinas`,
    "updateAllConfirm": (count) => count === 1 ? "Atualizar 1 máquina" : `Atualizar ${count} máquinas`,
    "updateAvailableMove": (from, to) => `Atualização disponível (v${from} \u2192 v${to})`,
    "version": (version) => `v${version}`
  },
  "portalBranch": {
    "branchOf": (parentTitle) => `ramificação de ${parentTitle}`,
    "moreBranches": (count) => count === 1 ? "Mais 1 ramificação" : `Mais ${count} ramificações`,
    "openParentChat": (parentTitle) => `Abrir conversa de origem: ${parentTitle}`
  },
  "routines": {
    "aboutField": (label) => `Sobre ${label}`,
    "agentChat": (agent) => `Conversar com ${agent}`,
    "banner": {
      "agentNotRunning": (agent) => `${agent} não está em execução nesta máquina agora.`,
      "failed": {
        "date": (date) => `A execução de ${date} falhou`,
        "today": () => "A execução de hoje falhou",
        "yesterday": () => "A execução de ontem falhou"
      },
      "failedStreak": (runs) => `As últimas ${runs} execuções falharam`,
      "notDelivered": {
        "date": (date) => `O resultado da execução de ${date} não foi entregue`,
        "today": () => "O resultado da execução de hoje não foi entregue",
        "yesterday": () => "O resultado da execução de ontem não foi entregue"
      },
      "retryAt": (when) => `Haverá uma nova tentativa ${when}.`
    },
    "deleteFailed": (name) => `Não foi possível excluir ${name}. A rotina está pausada e continua na lista.`,
    "deleted": (name) => `${name} excluída.`,
    "editTitle": (name) => `Editar \u201C${name}\u201D`,
    "firstRun": (when) => `Primeira execução: ${when}`,
    "fromTemplate": (title) => `A partir do modelo: ${title}`,
    "newestRuns": (count) => `Mostrando as ${count} execuções mais recentes.`,
    "railAttention": (count) => `${count} ${plural(count, "rotina precisa de", "rotinas precisam de")} atenção`,
    "runsOnce": (when) => `Executa uma vez: ${when}`,
    "schedule": {
      "daily": (time) => `Todos os dias às ${time}`,
      "everyDays": (count) => `A cada ${count} ${plural(count, "dia", "dias")}`,
      "everyHours": (count) => `A cada ${count} ${plural(count, "hora", "horas")}`,
      "everyMinutes": (count) => `A cada ${count} ${plural(count, "minuto", "minutos")}`,
      "hourlyAt": (minute) => `A cada hora, no minuto ${minute}`,
      "monthly": (day, time) => `Dia ${day} de cada mês às ${time}`,
      "once": (date, time) => `Uma vez, em ${date} às ${time}`,
      "weekdays": (time) => `De segunda a sexta às ${time}`,
      "weekly": (day, time) => `Toda semana: ${day}, às ${time}`
    },
    "undoFailed": (name) => `${name} foi restaurada, mas não foi possível retomá-la. A rotina está pausada.`
  },
  "settingsPages": {
    "archiveChats": {
      "afterDays": (days) => days === 1 ? "Após 1 dia" : `Após ${days} dias`
    },
    "gateway": {
      "agents": (count) => count === 1 ? "1 agente" : `${count} agentes`
    }
  },
  "voiceKinds": {
    "callLive": (engine) => `O botão de chamada inicia voz em tempo real com ${engine}.`,
    "callNotReady": (engine) => `O botão de chamada está configurado para ${engine}, que ainda não está pronto. Por isso, as chamadas usam a Conversa por voz.`,
    "menuLive": (engine) => `As chamadas usam voz em tempo real (${engine})`,
    "needsKey": (vendor) => `Requer: chave de API de ${vendor}`,
    "needsNousOrSignInOrKey": (account, vendor) => `Requer: conexão com a Nous, entrada em ${account} ou chave de API de ${vendor}`,
    "needsSignInOrKey": (account, vendor) => `Requer: entrada em ${account} ou chave de API de ${vendor}`
  }
} satisfies PtBrRedesignOverrides
