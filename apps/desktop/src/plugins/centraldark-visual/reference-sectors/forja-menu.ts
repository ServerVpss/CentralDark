// #OBSERVACOES# @owner apps/bootstrap-installer/src/routes/forja.tsx
// @doc_ref apps/desktop/DESIGN.md#inventário--forja-submenus-do-instalador-unificado
// @last_updated 2026-12-06
// Views of the existing Core response. No new command or privilege is granted here.

export interface ForjaView {
  id: string
  title: string
  description: string
  match?: RegExp
  until?: RegExp
}

const full: ForjaView = { id: 'complete', title: 'Visão completa', description: 'Resultado integral do Core' }
const view = (id: string, title: string, description: string, match: RegExp, until?: RegExp): ForjaView => ({
  id,
  title,
  description,
  match,
  until
})

const views: Record<number, ForjaView[]> = {
  1: [
    view('linux', 'Linux e kernel', 'Identidade do sistema e arquitetura', /Linux|^(NAME|VERSION|PRETTY_NAME)=/i),
    view('mount', 'Montagem raiz', 'Origem e sistema de arquivos', /Raiz:/i)
  ],
  2: [
    view('ssh', 'Serviço SSH', 'Estado observado do serviço', /SSH:|systemctl/i),
    view('ipv4', 'Endereços IPv4', 'Interfaces e endereços retornados pelo Core', /\b\d{1,3}(\.\d{1,3}){3}\/\d{1,2}\b/)
  ],
  3: [
    view('runtime', 'Runtime e assistente', 'Pacotes de IA instalados', /kylin-ai-runtime|kylin-aiassistant/i),
    view('models', 'KyTensor e KylinBot', 'Pacotes e versões observadas', /kytensor|kylin-bot/i)
  ],
  4: [
    view('processes', 'Processos e PID', 'Amostra de processos observados', /^\s*\d+\s|Nenhum processo|pgrep indispon/i)
  ],
  5: [
    view('health', 'API local · porta 8000', 'Health READY e código HTTP', /API.*READY|curl indispon/i),
    view('ready', 'Modelos READY', 'Inventário retornado pela API', /Modelos READY|SEM RESPOSTA DE INVENTARIO/i)
  ],
  6: [
    view(
      'status',
      'Estado do agente',
      'Consulta de serviço e eventual indisponibilidade',
      /KYLINBOT=|Service:|servico parado|CLI nao instalada/i
    ),
    view(
      'history',
      'Registros de configuração',
      'Capturas históricas; não são estado atual',
      /CAPTURA|_GUI|PROVA_LINUX|ONBOARD|AUTH_PROFILE|AGENT_TEST|MODEL_NA_TENTATIVA|READBACK_WORKSPACE/i
    )
  ],
  7: [],
  8: [
    view(
      'system',
      'Sistema e conectividade',
      'Trecho do diagnóstico integral',
      /SISTEMA LINUX|SSH \/ CONECTIVIDADE/i,
      /IA NATIVA INSTALADA|MOTORES EM EXECUCAO/i
    ),
    view(
      'runtime',
      'Motores e IA',
      'Trecho das verificações de IA',
      /IA NATIVA INSTALADA|MOTORES EM EXECUCAO|KYTENSOR.*API|KYLINBOT.*STATUS/i,
      /RECIBOS EXISTENTES/i
    ),
    view(
      'source',
      'Fonte e monitor',
      'Trecho das verificações da DEV CASA',
      /FONTE \/ GIT DA FORJA|MONITOR UKUI/i,
      /XIAO K \/ KART/i
    )
  ],
  9: [
    view('receipt', 'Identidade do recibo', 'Schema e data UTC', /^\s*(schema|utc):|SEM RECIBO|SEM_READBACK/i),
    view('delta', 'Delta e pulso', 'Alterações e SHA registrados', /^\s*(delta|pulse):|SEM RECIBO|SEM_READBACK/i)
  ],
  10: [
    view(
      'workspace',
      'Workspace e montagem',
      'Checkout e disco de dados',
      /WORKSPACE=|SOURCE=|Disco de dados|git indispon/i
    ),
    view('branch', 'Branch atual', 'Branch medida pelo Git da DEV CASA', /BRANCH=|SOURCE=UNKNOWN|git indispon/i),
    view('head', 'HEAD / SHA', 'Revisão local observada', /HEAD=|SOURCE=UNKNOWN|git indispon/i),
    view(
      'changes',
      'Alterações locais',
      'Contagem rastreada, não diff completo',
      /ALTERACOES_TRACKED=|SOURCE=UNKNOWN|git indispon/i
    ),
    view('gh', 'GitHub CLI / autenticação', 'Estado da CLI, sem credenciais', /GH_LINUX=/i),
    view('hermes', 'Hermes Linux', 'Disponibilidade observada no PATH', /HERMES_LINUX=/i),
    view(
      'architecture',
      'Arquitetura e registro histórico',
      'Rota canônica e limites da prova',
      /ARQUITETURA=|FORJA_REMOTE_SHELL=|STATUS_READ_ONLY/i
    )
  ],
  11: [
    view('cpu', 'Host, kernel e CPU', 'Identidade e processador', /HOST=|KERNEL=|SISTEMA=|CPU=/i),
    view(
      'memory',
      'Memória e swap',
      'Amostra retornada por free',
      /MEMORIA[:=]/i,
      /DISCO:|PROCESSOS TOP|SERVICOS ATIVOS|UKUI_SYSTEM_MONITOR/i
    ),
    view(
      'disk',
      'Discos e montagem',
      'Capacidade e ocupação',
      /DISCO[:=]/i,
      /PROCESSOS TOP|SERVICOS ATIVOS|UKUI_SYSTEM_MONITOR/i
    ),
    view(
      'processes',
      'Processos por CPU',
      'Amostra viva de processos',
      /PROCESSOS TOP CPU|PROCESSOS=UNKNOWN/i,
      /SERVICOS ATIVOS|SERVICOS=UNKNOWN|UKUI_SYSTEM_MONITOR/i
    ),
    view(
      'services',
      'Serviços ativos',
      'Amostra de serviços do sistema',
      /SERVICOS ATIVOS|SERVICOS=UNKNOWN/i,
      /UKUI_SYSTEM_MONITOR/i
    ),
    view('ukui', 'Monitor UKUI', 'Executável localizado ou indisponível', /UKUI_SYSTEM_MONITOR=/i)
  ],
  12: [
    view('packages', 'Assistente e pacotes', 'Presença e versões locais', /KYLIN_AIASSISTANT=|^kylin-|alguns pacotes/i),
    view(
      'processes',
      'Processos de IA',
      'Observações locais; não provam modelo pronto',
      /PROCESSO_(NAO_)?OBSERVADO=|PROCESSOS_IA=/i
    ),
    view(
      'catalog',
      'Modelos e preferências',
      'Capturas anteriores, não configuração atual',
      /CAPTURA|_GUI|PROVENIENCIA|ESTADO_MODELO|MODELO_CONVERSACIONAL/i
    )
  ],
  13: [
    view(
      'runtime',
      'Pacotes de runtime',
      'Pacotes instalados observados',
      /PACOTES_RUNTIME_INSTALADOS:/i,
      /CLI_INTERFACES:|UNKNOWN: kylin-bot|VOZ_ASR_TTS|CHANNELS_GUI_CAPTURA/i
    ),
    view(
      'cli',
      'Interfaces CLI e ACP',
      'Interfaces disponíveis; não provam servidor ativo',
      /CLI_INTERFACES:/i,
      /VOZ_ASR_TTS|UNKNOWN: KyTensor|CHANNELS_GUI_CAPTURA/i
    ),
    view(
      'models',
      'Voz, embeddings e OCR',
      'Inventário e estados informados',
      /VOZ_ASR_TTS|EMBEDDINGS|IMAGEM_OCR|OUTROS count=|VIDEO_READY|LLM_CHAT_READY|CATALOGO !=|MODELOS=|UNKNOWN: KyTensor/i
    ),
    view(
      'channels',
      'Canais e MCP',
      'Capacidades registradas e limites',
      /CHANNELS_GUI_CAPTURA|CANAL_AUTENTICADO|MCP_DESKTOP_RUNTIME|READ_ONLY|OFICIAL=/i
    )
  ],
  14: [
    view(
      'revisions',
      'Versões principal e local',
      'Revisões comparadas pelo semáforo',
      /Versão principal.*SHA|FALHOU:/i
    ),
    view(
      'summary',
      'Conformidade e pendências',
      'Contagens e categorias retornadas',
      /Alinhados:|Pendentes:|Aplicados:|^\s+[^:]+:\s*\d+\s*$|PENDENTES/i
    ),
    view(
      'evidence',
      'Registros e backup',
      'Localização dos recibos e cópias conferidas',
      /Passado \/ Atual \/ Presente:|Cópia de segurança|Testes dos serviços/i
    )
  ],
  15: [],
  16: [
    view(
      'state',
      'Prontidão da toolchain',
      'Estado e condição de runtime',
      /FORJA_DEPS_(STATUS|RUNTIME_READY|REASON)=/i
    ),
    view('packages', 'Pacotes pendentes', 'Pacotes APT indicados pelo Core', /FORJA_DEPS_MISSING_APT=/i),
    view('tools', 'Node, pnpm, Rust e Cargo', 'Versões observadas', /FORJA_DEPS_(NODE|PNPM|RUST|CARGO)=/i),
    view('webkit', 'WebKitGTK', 'Biblioteca gráfica observada', /FORJA_DEPS_WEBKIT=/i)
  ]
}

export function forjaViews(section: number, discoveryOnly = false): ForjaView[] {
  if (section === 7) {
    return [{ id: 'complete', title: 'Enviar pergunta ao agente', description: 'Exige confirmação explícita' }]
  }
  if (section === 15) {
    return [
      {
        id: 'complete',
        title: 'Aplicar reconciliação',
        description: 'Exige confirmação; o Core controla backup e candidatos'
      }
    ]
  }
  if (section === 13 && discoveryOnly) {
    return [{ id: 'complete', title: 'Descoberta HTTPS', description: 'Consulta pública, não execução remota' }]
  }
  return [full, ...(views[section] ?? [])]
}

export function projectForjaOutput(output: string, section: number, viewId: string, discoveryOnly = false): string {
  const selected = forjaViews(section, discoveryOnly).find(item => item.id === viewId)
  if (!selected?.match) {
    return output
  }
  const matched: string[] = []
  let block = false
  for (const line of output.split(/\r?\n/)) {
    if (block && selected.until?.test(line)) {
      block = false
    }
    if (selected.match.test(line)) {
      matched.push(line)
      block = Boolean(selected.until)
    } else if (block) {
      matched.push(line)
    }
  }
  return (
    matched.join('\n').trim() ||
    'Este detalhe não consta no resultado recebido. Consulte a visão completa; ausência de informação não comprova falha.'
  )
}
