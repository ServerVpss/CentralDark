// Portuguese (Brazil): compiled non-string entries for the existing catalog.
// Keep approved product-specific overrides in pt-br.ts, applied after these entries.
import type { TranslationOverride } from '@hermes/shared/i18n'

import type { Translations } from './types'

export const ptBrTypedOverrides = {
  "assistant": {
    "approval": {
      "boundary": {
        "filesMore": (count) => `+${count} itens`
      },
      "device": {
        "askTitle": (agent, machine) => `Permitir que ${agent}, em ${machine}, use este computador?`
      },
      "runsOn": {
        "other": (name) => `Executa no ambiente ${name} do agente`
      }
    },
    "mcpSetup": {
      "disabled": (server) => `Desativou ${server}`,
      "launchPrevious": (target) => `Antes: ${target}`,
      "removed": (server) => `Removeu ${server}`,
      "updated": (server) => `Atualizou ${server}`
    },
    "thread": {
      "continuingWithModel": (model) => `Continuando com ${model}`,
      "errorCodes": {
        "data_policy_denied": {
          "body": (provider, model) => `Esta conversa contém um resultado de um aplicativo conectado. ${model || "Este modelo"}, no provedor ${provider}, pode usar seus dados para treinamento, por isso o Hermes não enviou o conteúdo. Escolha um modelo que não use seus dados para treinamento ou inicie uma nova conversa.`
        }
      },
      "errorRateLimitQuotaResetBody": (provider) => `Seu limite de uso de ${provider} foi renovado. Tente novamente para reenviar.`,
      "errorRateLimitQuotaTitle": (provider) => `Limite de uso de ${provider} atingido`,
      "errorResolvedNote": (title) => `${title} \xB7 Resolvido: uma resposta posterior foi enviada.`,
      "replyingTo": (author) => `Respondendo a ${author}`,
      "reviewGroup": (count) => `${count} revisões de autoaperfeiçoamento`,
      "waitingFirstToken": (model) => `Aguardando ${model} \xB7 primeiro token`,
      "waitingForModel": (model) => `Aguardando ${model}`,
      "waitingSlowModel": (model) => `Aguardando ${model} \xB7 demorando mais que o habitual`,
      "work": {
        "authorized": (name) => `Autorizou ${name}`,
        "connected": (name) => name ? `Conectou ${name}` : "Conectado",
        "couldNotConnect": (name) => name ? `Não foi possível conectar ${name}` : "Não foi possível conectar",
        "disabled": (name) => `Desativou ${name}`,
        "enabled": (name) => `Ativou ${name}`,
        "installed": (name) => `Instalou ${name}`,
        "openTask": (goal) => `Abrir ${goal} em uma nova janela`,
        "reconnected": (name) => `Reconectou ${name}`,
        "removed": (name) => `Removeu ${name}`,
        "renamed": (name) => `Renomeou ${name}`,
        "skipped": (name) => name ? `Ignorou ${name}` : "Ignorado",
        "tasksComplete": (count) => `${count} ${count === 1 ? "tarefa concluída" : "tarefas concluídas"}`,
        "tasksFinished": (done, total) => `${done} de ${total} tarefas concluídas`
      },
      "workedFor": (duration) => `Trabalhou por ${duration}`
    }
  },
  "boot": {
    "crashNotice": {
      "rendererMessage": (reason) => `A janela parou inesperadamente (o Chromium informou: ${reason}) e o Hermes a recarregou. As conversas salvas antes disso foram preservadas.`
    }
  },
  "catalog": {
    "filtersActive": (count) => `Filtros (${count} ativos)`,
    "provider": {
      "confirm": (action) => `Confirmar: ${action}`,
      "more": (source2) => `Carregar mais de ${source2}`,
      "review": (action) => `Revisar: ${action}`
    },
    "sortedBy": (label) => `Ordenar: ${label}`,
    "updateAllCount": (count) => `Atualizar tudo (${count})`,
    "updatesFilter": (count) => `Atualizações ${count}`
  },
  "composer": {
    "portalPlaceholders": [
      agent => `Pergunte qualquer coisa a ${agent}`,
      agent => `Dê uma tarefa a ${agent}`,
      agent => `Automatize algo com ${agent}`
    ],
    "voiceAccessApiKeyOnly": (vendor) => `Somente chave de API de ${vendor}`,
    "voiceAccessKeyAdded": (vendor) => `Chave de API de ${vendor}: adicionada`,
    "voiceAccessKeyMissing": (vendor) => `Chave de API de ${vendor}: não adicionada`,
    "voiceAccessNextApiKey": (vendor) => `Próxima chamada: sua chave de API de ${vendor} (cobrança por minuto)`,
    "voiceAccessNextChain": (steps) => `Próxima chamada: ${steps}; cada opção é usada quando a anterior não pode atender à chamada`,
    "voiceAccessNextSubscription": (account) => `Próxima chamada: seu plano ${account}`,
    "voiceAccessNoSubscription": (engine, vendor) => `${engine} não tem opção de login: usa sua chave de API de ${vendor}.`,
    "voiceAccessNotSignedIn": (account) => `Login de ${account}: não conectado`,
    "voiceAccessNous": (held) => held ? "Créditos Nous: disponíveis (conta Nous paga)" : "Créditos Nous: indisponíveis (é necessária uma conta Nous paga)",
    "voiceAccessSignedIn": (account) => `Login de ${account}: conectado`,
    "voiceAccessStepApiKey": (vendor) => `sua chave de API de ${vendor}`,
    "voiceAccessStepPlan": (account) => `seu plano ${account}`,
    "voiceAccessThen": (before, after) => `${before}, depois ${after}`,
    "voiceAccessUse": (engine) => `${engine} usa`,
    "voiceEngineAutoPicked": (name) => `Automático \u2014 ${name}`,
    "voiceEngineSignIn": (account) => `Entrar com ${account}`,
    "wakeWordNotSaved": (reason) => `A palavra de ativação está habilitada por enquanto, mas não foi possível salvar: ${reason}`,
    "wakeWordPhraseTaken": (phrase, agent, winner) => `${phrase} também está configurada para ${agent}; ela abre ${winner}`,
    "wakeWordUnspellable": (phrases) => `O modelo de ativação não consegue reconhecer ${phrases}; escolha uma frase escrita apenas com letras`
  },
  "desktop": {
    "machineUnreachable": (machine) => machine ? `${machine} está inacessível` : "Máquina inacessível"
  },
  "modelPicker": {
    "customModelUse": (model, provider) => `Usar \u201C${model}\u201D como modelo personalizado em ${provider}`
  },
  "notifications": {
    "configIssues": {
      "message": (count) => `O Hermes encontrou ${count} problema${count === 1 ? "" : "s"} em config.yaml. Essas configurações podem ser ignoradas até que os problemas sejam corrigidos.`
    },
    "voice": {
      "authFallbackQuota": (engine, account, vendor) => `Sua cota de voz de ${account} acabou, por isso esta chamada de ${engine} usa sua chave de API de ${vendor} (cobrança por minuto).`,
      "authFallbackRefused": (engine, account, vendor) => `Seu plano ${account} recusou ${engine}, por isso esta chamada usa sua chave de API de ${vendor} (cobrança por minuto).`,
      "authFallbackToNous": (engine, account, vendor, fromKey) => fromKey ? `Sua chave de API de ${vendor} não pôde atender a esta chamada de ${engine}, por isso ela usa seus créditos Nous (cobrança por segundo).` : `Seu plano ${account} não pôde atender a esta chamada de ${engine}, por isso ela usa seus créditos Nous (cobrança por segundo).`,
      "autoFallback": (engine, vendor, next) => `${engine} não iniciou com sua conta ${vendor}, por isso o modo Automático está usando ${next} nesta chamada.`,
      "promptApproval": (what) => `O Hermes quer ${what}. Deve prosseguir? Diga sim ou não.`,
      "promptChoices": (list) => `Suas opções: ${list}.`,
      "speechFailed": (p) => `Não é possível falar as respostas: ${p} falhou. As respostas continuam na conversa; verifique Configurações > Voz.`,
      "speechKeyRejected": (p) => `Não é possível falar as respostas: ${p} rejeitou a chave. Corrija-a em Configurações > Voz.`,
      "subscriptionRefused": (engine, account, vendor, hasKey) => hasKey ? `${engine} não pôde iniciar com seu plano ${account}: a cota de voz acabou ou o plano não inclui voz. Mude ${engine} para sua chave de API de ${vendor} para continuar conversando.` : `${engine} não pôde iniciar com seu plano ${account}: a cota de voz acabou ou o plano não inclui voz. Adicione uma chave de API de ${vendor} para continuar conversando.`,
      "useApiKey": (vendor) => `Usar chave de API de ${vendor}`
    }
  },
  "onboarding": {
    "cliSignIn": {
      "accountAdded": (provider) => `Outra conta de ${provider} foi adicionada. O Hermes passa para a próxima conta quando uma atinge o limite do plano.`,
      "addAccount": (provider) => `Adicionar outra conta de ${provider}`,
      "remove": (label) => `Remover ${label}`,
      "signedInAgain": (provider) => `O login da conta de ${provider} foi feito novamente.`,
      "stateRateLimited": (time) => `Limite do plano atingido \xB7 disponível novamente às ${time}`
    }
  },
  "preview": {
    "reportExport": {
      "doneMessage": (files, folder) => `${files} em ${folder}`,
      "exportAction": (count) => `Exportar ${count} formato${count === 1 ? "" : "s"}`,
      "skipped": (items) => `Não exportados: ${items}`,
      "unverified": (formats) => `Links ou citações não foram preservados em: ${formats}`
    }
  },
  "settings": {
    "about": {
      "channel": {
        "packagedChannelDescription": (c) => `Este pacote foi criado para o canal ${c}. Instale o Stable em paralelo se também quiser as versões publicadas.`
      }
    },
    "backup": {
      "collision": (cloud, name) => `${cloud} já tem um agente chamado ${name}. Escolha um novo nome para este.`,
      "copyAgents": (count, cloud) => `Copiar ${count} ${count === 1 ? "agente" : "agentes"} para ${cloud}`,
      "doneAgents": (count, cloud) => `${count} ${count === 1 ? "agente está" : "agentes estão"} agora em ${cloud}, ao lado dos que já estavam lá.`,
      "notAdded": (name, error) => `Não adicionado: ${name}. ${error}`,
      "pitchPoints": [
  "Sempre ativos: seus agentes continuam trabalhando, respondendo e executando tarefas agendadas quando este computador está em suspensão ou desligado.",
  "Continuidade no aplicativo móvel: converse pelo celular com os mesmos agentes, incluindo o histórico.",
  "Os mesmos agentes em todo lugar: Desktop, web e aplicativo móvel se conectam ao mesmo ambiente.",
  "Seu computador continua como está: isso copia seus agentes, sem removê-los daqui."
],
      "renameLabel": (agent) => `Novo nome para ${agent}`,
      "signInsAgain": (providers, cloud) => `Entre novamente em ${cloud} nas contas de ${providers}: os logins nunca saem deste computador.`
    },
    "gateway": {
      "sshRetryPaused": (seconds) => `Nova tentativa pausada por ${seconds} s.`,
      "userDevice": {
        "status": (os, shell) => `${os} \xB7 ${shell}`
      }
    },
    "toolsets": {
      "oauthAuthDoneTitle": (provider) => `${provider} conectado`,
      "oauthAuthFailed": (provider) => `O login de ${provider} não foi concluído`
    }
  },
  "shell": {
    "modelMenu": {
      "allowanceRemaining": (percent) => `${percent}% restantes`,
      "allowanceUsed": (percent) => `${percent}% usados`,
      "signInExpired": (provider) => provider ? `O login de ${provider} expirou` : "O login expirou",
      "usageLastKnown": (percent, ago) => `${percent}% restantes (leitura: ${ago})`
    },
    "statusbar": {
      "contextUsagePanel": {
        "allowance": {
          "failed": (when) => `Não foi possível atualizar o uso (próxima tentativa: ${when})`,
          "lastRead": (ago) => `Última leitura: ${ago}; não é em tempo real.`,
          "resetsIn": (when) => `renova em ${when}`,
          "throttled": (when) => `As consultas de uso atingiram o limite de frequência (próxima tentativa: ${when})`,
          "used": (percent) => `Uso: ${percent}`
        }
      }
    }
  },
  "sidebar": {
    "projects": {
      "deleteSharedTitle": (name) => `Excluir \u201C${name}\u201D?`,
      "lowDiskBody": (free, need) => `Uma nova worktree precisa de ${need} livres neste disco, mas restam apenas ${free}. Libere espaço com \`hermes worktree prune --emergency\` ou defina \`worktree_min_free_gb: 0\` em config.yaml para desativar esta verificação.`,
      "removeFromAgent": (agent) => `Remover de ${agent}`,
      "shareAgentsTitle": (name) => `Compartilhar \u201C${name}\u201D`,
      "sharedWith": (agents) => `Compartilhado com ${agents}`
    }
  },
  "skills": {
    "plugins": {
      "desktopHalfAdoptFailed": (name) => `Não foi possível trocar a cópia de ${name} usada pelo aplicativo`,
      "desktopHalfInApp": (name, version) => `O aplicativo agora está executando ${name} ${version}`,
      "desktopHalfMismatch": (agent, agentVersion, appVersion) => `${agent} tem ${agentVersion} \xB7 o aplicativo está executando ${appVersion}`,
      "desktopHalfRefused": (name, reason) => `O aplicativo manteve sua cópia de ${name}: a nova parte do pacote para Desktop foi recusada (${reason})`,
      "pinInspectionFailed": (pin, reason) => `Não foi possível inspecionar o commit ${pin}: ${reason}`,
      "pinInspectionMismatch": (pin) => `O commit ${pin} não foi inspecionado. Tente fazer a revisão novamente antes de instalar.`,
      "useDesktopHalfInApp": (version) => `Usar ${version} no aplicativo`
    }
  },
  "statusStack": {
    "coding": {
      "pinnedTo": (title) => `Fixado em ${title}`
    },
    "control": {
      "continueGoal": (turns) => `Continuar por mais ${turns} turnos`,
      "goalIdleDays": (days) => `inativo há ${days}d`,
      "goalIdleHours": (hours) => `inativo há ${hours}h`
    },
    "tasksRunning": (count) => `${count} tarefa${count === 1 ? "" : "s"} em execução`
  }
} satisfies TranslationOverride<Translations>
