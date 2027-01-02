// @ts-nocheck
// Visual-only catalog for the existing local Cockpit. Real source links and local organization; no live telemetry or authorization.
export const PROFILES = {
  geral: {
    mode: 'dashboard',
    heading: 'Centro de comando',
    subtitle: 'Superfícies, recursos e prioridades em um único painel.',
    items: [
      {
        title: 'Hermes',
        desc: 'Execução, tarefas e ferramentas.',
        icon: 'bot',
        tag: 'Executor',
        target: 'hermes',
        url: ''
      },
      {
        title: 'Forja',
        desc: 'Construção, validação e integração.',
        icon: 'hammer',
        tag: 'Engenharia',
        target: 'forja',
        url: ''
      },
      {
        title: 'Contas / Conexões',
        desc: 'Identidades, provedores e credenciais.',
        icon: 'key',
        tag: 'Administração',
        target: 'admin/contas',
        url: ''
      },
      {
        title: 'Saúde do sistema',
        desc: 'Serviços e infraestrutura.',
        icon: 'activity',
        tag: 'Observabilidade',
        target: 'sistema',
        url: ''
      },
      {
        title: 'COSTURA',
        desc: 'Reconciliação de mudanças e revisões.',
        icon: 'git',
        tag: 'GitHub Actions',
        target: 'sync',
        url: 'https://github.com/ServerVpss/CentralDark/actions'
      },
      {
        title: 'Operação GSM',
        desc: 'Agente Remoto, pareamento e execução.',
        icon: 'monitor',
        tag: 'Dispositivos',
        target: 'centraldark-halo',
        url: ''
      }
    ]
  },
  visao: {
    mode: 'dashboard',
    heading: 'Visão executiva',
    subtitle: 'Distribuição dos setores, acessos e acompanhamento.',
    items: [
      {
        title: 'Operação Ômega',
        desc: 'Integração do Agente Remoto com o MCP.',
        icon: 'target',
        tag: 'Missão',
        target: 'goals',
        url: ''
      },
      {
        title: 'COSTURA',
        desc: 'Reconciliação de PRs e branches.',
        icon: 'git',
        tag: 'Automação',
        target: 'sync',
        url: ''
      },
      {
        title: 'Publicação Web',
        desc: 'Pages, builds e versões.',
        icon: 'globe',
        tag: 'Entrega',
        target: 'html-consolidation',
        url: ''
      },
      {
        title: 'HUB de contas',
        desc: 'Conexões e autorização de serviços.',
        icon: 'key',
        tag: 'Identidade',
        target: 'admin/contas',
        url: ''
      },
      {
        title: 'Contraprovas',
        desc: 'Recibos, testes e rastreabilidade.',
        icon: 'check',
        tag: 'Qualidade',
        target: 'recibos',
        url: ''
      },
      {
        title: 'Mapa vivo',
        desc: 'Dependências do organismo.',
        icon: 'network',
        tag: 'Arquitetura',
        target: 'arquitetura',
        url: ''
      }
    ]
  },
  jornada: {
    mode: 'flow',
    heading: 'Trilha de evolução',
    subtitle: 'Aprenda a percorrer o ciclo operacional.',
    items: [
      {
        title: 'Intenção',
        desc: 'Definir objetivo, escopo e resultado esperado.',
        icon: 'target',
        tag: '01',
        target: '',
        url: ''
      },
      {
        title: 'Descoberta',
        desc: 'Localizar fonte, recursos e dependências.',
        icon: 'search',
        tag: '02',
        target: '',
        url: ''
      },
      {
        title: 'Multibússola',
        desc: 'Investigar caminhos e comparar alternativas.',
        icon: 'compass',
        tag: '03',
        target: '',
        url: ''
      },
      {
        title: 'Kaizen',
        desc: 'Aplicar o menor delta útil.',
        icon: 'sparkles',
        tag: '04',
        target: '',
        url: ''
      },
      {
        title: 'Construção',
        desc: 'Implementar e compilar o componente.',
        icon: 'hammer',
        tag: '05',
        target: '',
        url: ''
      },
      {
        title: 'Prova real',
        desc: 'Testar, contraprovar e registrar.',
        icon: 'check',
        tag: '06',
        target: '',
        url: ''
      },
      {
        title: 'Conquista',
        desc: 'Conferir os critérios de qualidade.',
        icon: 'star',
        tag: '07',
        target: '',
        url: ''
      },
      {
        title: 'Próximo nível',
        desc: 'Cristalizar e reutilizar o aprendizado.',
        icon: 'layers',
        tag: '08',
        target: '',
        url: ''
      }
    ]
  },
  portal: {
    mode: 'catalog',
    heading: 'Seus produtos',
    subtitle: 'Acesso organizado aos serviços do CentralDark.',
    items: [
      {
        title: 'CentralDark OS',
        desc: 'Ambiente de trabalho, agentes e ferramentas.',
        icon: 'monitor',
        tag: 'Desktop',
        target: 'downloads',
        url: ''
      },
      {
        title: 'Segredo GSM Server',
        desc: 'Agente Remoto para atendimento e dispositivos.',
        icon: 'monitor',
        tag: 'Atendimento',
        target: 'centraldark-halo',
        url: ''
      },
      {
        title: 'TelePainel',
        desc: 'Superfície de operação e serviços.',
        icon: 'globe',
        tag: 'Portal',
        target: '',
        url: ''
      },
      {
        title: 'WhatsApp / CRM',
        desc: 'Mensagens, contatos e atendimento.',
        icon: 'message',
        tag: 'Relacionamento',
        target: 'gram',
        url: ''
      },
      {
        title: 'Financeiro',
        desc: 'Receitas, despesas e controle de caixa.',
        icon: 'wallet',
        tag: 'Gestão',
        target: 'portal:Financeiro',
        url: ''
      },
      {
        title: 'CentralDarkBot',
        desc: 'Conversas e agentes em uma superfície.',
        icon: 'bot',
        tag: 'Inteligência',
        target: 'centraldarkbot',
        url: ''
      }
    ]
  },
  sistema: {
    mode: 'ops',
    heading: 'Mega Painel',
    subtitle: 'Infraestrutura, serviços e capacidade operacional.',
    items: [
      {
        title: 'Gateway Hermes',
        desc: 'Coordenação de tarefas e agentes.',
        icon: 'bot',
        tag: 'Gateway',
        target: 'hermes',
        url: 'https://gateway.centralldark.com/mcp?profile=default'
      },
      {
        title: 'MCP CentralDark',
        desc: 'Catálogo de ferramentas e canal central.',
        icon: 'network',
        tag: 'MCP',
        target: 'admin:Catálogo MCP',
        url: 'https://mcp.centralldark.com/'
      },
      {
        title: 'Cockpit',
        desc: 'Sala de Controle administrativa.',
        icon: 'dashboard',
        tag: 'Web',
        target: 'admin',
        url: 'https://admin.centralldark.com/sala-controle?aba=admin'
      },
      {
        title: 'Casa / SEGREDO',
        desc: 'Executor Windows e Agente Remoto.',
        icon: 'monitor',
        tag: 'Casa',
        target: 'centraldark-halo',
        url: ''
      },
      {
        title: 'Forja Linux',
        desc: 'Ambiente de construção e ferramentas.',
        icon: 'terminal',
        tag: 'Forja',
        target: 'forja-inventario',
        url: ''
      },
      {
        title: 'VPS Contabo',
        desc: 'Execução central e serviços Docker.',
        icon: 'server',
        tag: 'VPS',
        target: 'raioxvivo',
        url: ''
      },
      {
        title: 'Supabase',
        desc: 'Banco, identidade e funções.',
        icon: 'database',
        tag: 'Dados',
        target: 'admin/contas',
        url: ''
      },
      {
        title: 'Cloudflare',
        desc: 'DNS, túnel, Pages e Workers.',
        icon: 'cloud',
        tag: 'Rede',
        target: 'admin/contas',
        url: ''
      }
    ],
    nodes: ['Casa / Forja', 'Gateway MCP', 'Contabo', 'Supabase', 'Cockpit']
  },
  admin: {
    mode: 'admin',
    heading: 'Centro administrativo',
    subtitle: 'Identidade, integrações, governança e recursos.',
    items: [
      {
        title: 'Módulos',
        desc: 'Catálogo dos componentes do Cockpit.',
        icon: 'layers',
        tag: 'Organização',
        target: 'admin:Módulos',
        url: ''
      },
      {
        title: 'Usuários',
        desc: 'Perfis, papéis e escopos de acesso.',
        icon: 'users',
        tag: 'Identidade',
        target: 'admin:Usuários',
        url: ''
      },
      {
        title: 'Contas / Conexões',
        desc: 'GitHub, Supabase, Cloudflare e demais provedores.',
        icon: 'key',
        tag: 'OAuth / API',
        target: 'admin/contas',
        url: ''
      },
      {
        title: 'Catálogo MCP',
        desc: 'Ferramentas, clientes, rotas e dispositivos.',
        icon: 'network',
        tag: 'Integração',
        target: 'admin:Catálogo MCP',
        url: ''
      },
      {
        title: 'Integração HUB',
        desc: 'Gateway, inventário, políticas e missões.',
        icon: 'hub',
        tag: 'Orquestração',
        target: 'admin:Integração HUB',
        url: ''
      },
      {
        title: 'Observabilidade',
        desc: 'Logs, rastros, telemetria e receipts.',
        icon: 'activity',
        tag: 'Operações',
        target: 'admin:Observabilidade',
        url: ''
      },
      {
        title: 'Notificações',
        desc: 'Canais de alertas e preferências.',
        icon: 'bell',
        tag: 'Comunicação',
        target: 'admin:Notificações',
        url: ''
      },
      {
        title: 'Cofre / Credenciais',
        desc: 'Referências e ciclo de vida dos segredos.',
        icon: 'lock',
        tag: 'Proteção',
        target: 'admin:Cofre / Credenciais',
        url: ''
      },
      {
        title: 'Segurança / Permissões',
        desc: 'Controle de identidade, dispositivo e ferramenta.',
        icon: 'shield',
        tag: 'Governança',
        target: 'admin:Segurança / Permissões',
        url: ''
      }
    ]
  },
  sync: {
    mode: 'board',
    heading: 'Oficina de integração',
    subtitle: 'Acompanhe fonte, revisão, build e publicação.',
    items: [
      {
        title: 'Casa',
        desc: 'Checkout de trabalho e alterações locais.',
        icon: 'monitor',
        tag: 'Preparação',
        target: 'forja-inventario',
        url: ''
      },
      {
        title: 'GitHub main',
        desc: 'Fonte canônica e pull requests.',
        icon: 'git',
        tag: 'Integração',
        target: 'pr1873',
        url: 'https://github.com/ServerVpss/CentralDark'
      },
      {
        title: 'COSTURA',
        desc: 'Reconciliação de branches e conflitos.',
        icon: 'git',
        tag: 'Integração',
        target: 'pr1873',
        url: 'https://github.com/ServerVpss/CentralDark/actions'
      },
      {
        title: 'DEV Contabo',
        desc: 'Validação antes da promoção.',
        icon: 'server',
        tag: 'Validação',
        target: 'sistema',
        url: ''
      },
      {
        title: 'Cloudflare Pages',
        desc: 'Build e publicação das páginas.',
        icon: 'cloud',
        tag: 'Entrega',
        target: 'html-consolidation',
        url: ''
      },
      {
        title: 'Produção Contabo',
        desc: 'Artefato em execução e readback.',
        icon: 'server',
        tag: 'Entrega',
        target: 'recibos',
        url: ''
      }
    ],
    lanes: ['Preparação', 'Integração', 'Validação', 'Entrega']
  },
  recibos: {
    mode: 'records',
    heading: 'Central de comprovantes',
    subtitle: 'Acompanhe as evidências por origem e etapa.',
    items: [
      {
        title: 'HUD #1977',
        desc: 'Rastro operacional e continuidade das missões.',
        icon: 'file',
        tag: 'HUD',
        target: '',
        url: 'https://github.com/ServerVpss/CentralDark/pull/1977'
      },
      {
        title: 'Renomeação DesktopCommanderMCP',
        desc: 'Referência do commit f65c8c21438e.',
        icon: 'git',
        tag: 'Commit',
        target: '',
        url: 'https://github.com/ServerVpss/CentralDark/commit/f65c8c21438e443bff39314475d9cfd45da8e600'
      },
      {
        title: 'Cloudflare Pages',
        desc: 'Workflow de publicação registrado.',
        icon: 'cloud',
        tag: 'Workflow',
        target: '',
        url: 'https://github.com/ServerVpss/CentralDark/actions/runs/47233930247'
      },
      {
        title: 'Build e compilação',
        desc: 'Artefatos e resultados do componente.',
        icon: 'terminal',
        tag: 'Build',
        target: 'forja',
        url: ''
      },
      {
        title: 'Teste funcional',
        desc: 'Cadeias ponta a ponta e contraprovas.',
        icon: 'check',
        tag: 'Teste',
        target: 'forja:Validação',
        url: ''
      },
      {
        title: 'Readback',
        desc: 'SHA, versão e correspondência do runtime.',
        icon: 'search',
        tag: 'Verificação',
        target: 'sistema',
        url: ''
      }
    ]
  },
  raioxvivo: {
    mode: 'ops',
    heading: 'Raio-X operacional',
    subtitle: 'Inspecione cada camada da infraestrutura.',
    items: [
      {
        title: 'Windows SEGREDO',
        desc: 'Agente Remoto, Commander e processos locais.',
        icon: 'monitor',
        tag: 'Casa',
        target: 'centraldark-halo',
        url: ''
      },
      {
        title: 'Forja openKylin',
        desc: 'Linux, ferramentas e dependências gráficas.',
        icon: 'terminal',
        tag: 'Forja',
        target: 'forja-inventario',
        url: ''
      },
      {
        title: 'Contabo',
        desc: 'Docker, Traefik e serviços centrais.',
        icon: 'server',
        tag: 'VPS',
        target: 'sistema',
        url: ''
      },
      {
        title: 'GitHub',
        desc: 'Código, PRs, workflows e artefatos.',
        icon: 'git',
        tag: 'Fonte',
        target: 'pr1873',
        url: 'https://github.com/ServerVpss/CentralDark'
      },
      {
        title: 'Gateway Hermes',
        desc: 'API, agentes e tarefas.',
        icon: 'bot',
        tag: 'Executor',
        target: 'hermes',
        url: ''
      },
      {
        title: 'MCP CentralDark',
        desc: 'Transporte e catálogo de ferramentas.',
        icon: 'network',
        tag: 'Protocolo',
        target: 'admin:Catálogo MCP',
        url: ''
      },
      {
        title: 'Supabase',
        desc: 'Identidade, dados e Edge Functions.',
        icon: 'database',
        tag: 'Dados',
        target: 'admin/contas',
        url: ''
      },
      {
        title: 'Cloudflare',
        desc: 'Entrada HTTPS, Pages e rede.',
        icon: 'cloud',
        tag: 'Borda',
        target: 'admin/contas',
        url: ''
      }
    ],
    nodes: ['Casa', 'Forja', 'Rede privada', 'Gateway', 'MCP', 'Dados']
  },
  'builder-bolt': {
    mode: 'builder',
    heading: 'Estúdio de construção',
    subtitle: 'Arquivos, componentes, editor e prévia lado a lado.',
    items: [
      {
        title: 'CentralDark OS',
        desc: 'Página inicial e apresentação do produto.',
        icon: 'monitor',
        tag: 'Página',
        target: 'portal',
        url: ''
      },
      {
        title: 'Sala de Controle',
        desc: 'Shell, navegação e painéis do Cockpit.',
        icon: 'dashboard',
        tag: 'Aplicação',
        target: 'geral',
        url: ''
      },
      {
        title: 'Agente Remoto',
        desc: 'Interface de vínculo e atendimento.',
        icon: 'link',
        tag: 'Aplicação',
        target: 'centraldark-halo',
        url: ''
      },
      {
        title: 'Contas / Conexões',
        desc: 'Catálogo administrativo de provedores.',
        icon: 'key',
        tag: 'Componente',
        target: 'admin/contas',
        url: ''
      },
      {
        title: 'Design System',
        desc: 'Componentes e tokens oficiais.',
        icon: 'palette',
        tag: 'Biblioteca',
        target: 'design',
        url: ''
      }
    ]
  },
  centraldarkbot: {
    mode: 'conversation',
    heading: 'Estúdio de agentes',
    subtitle: 'Conversas, contexto e organização dos agentes.',
    items: [
      {
        title: 'CentralDarkBot',
        desc: 'Ambiente de conversas e criação.',
        icon: 'bot',
        tag: 'Assistente',
        target: '',
        url: ''
      },
      {
        title: 'Hermes',
        desc: 'Executor de tarefas e ferramentas.',
        icon: 'terminal',
        tag: 'Executor',
        target: 'hermes',
        url: ''
      },
      {
        title: 'SOL',
        desc: 'Coordenação e síntese operacional.',
        icon: 'sparkles',
        tag: 'Coordenação',
        target: '',
        url: ''
      },
      {
        title: 'Codex',
        desc: 'Construção e contraprovas de código.',
        icon: 'code',
        tag: 'Engenharia',
        target: '',
        url: ''
      },
      {
        title: 'Dot / Orquestrador',
        desc: 'Acompanhamento e antecipação de problemas.',
        icon: 'clock',
        tag: 'Continuidade',
        target: '',
        url: ''
      },
      {
        title: 'Ideias de produto',
        desc: 'Planejamento e decisões de interface.',
        icon: 'lightbulb',
        tag: 'Ideias',
        target: '',
        url: ''
      }
    ]
  },
  design: {
    mode: 'style',
    heading: 'Biblioteca visual',
    subtitle: 'Temas, tokens e componentes compartilhados.',
    items: [
      {
        title: 'Cards',
        desc: 'Superfícies, bordas e hierarquia de informação.',
        icon: 'dashboard',
        tag: 'Componente',
        target: '',
        url: ''
      },
      {
        title: 'Botões',
        desc: 'Ações primárias, secundárias e discretas.',
        icon: 'mouse',
        tag: 'Componente',
        target: '',
        url: ''
      },
      {
        title: 'Campos e busca',
        desc: 'Entradas, filtros e formulários.',
        icon: 'search',
        tag: 'Componente',
        target: '',
        url: ''
      },
      {
        title: 'Tabelas',
        desc: 'Listagens, densidade e seleção.',
        icon: 'table',
        tag: 'Componente',
        target: '',
        url: ''
      },
      {
        title: 'Diálogos',
        desc: 'Detalhes, confirmação e fechamento.',
        icon: 'panels',
        tag: 'Componente',
        target: '',
        url: ''
      },
      {
        title: 'Ícones e ROV',
        desc: 'Identidade visual e sinalização.',
        icon: 'eye',
        tag: 'Identidade',
        target: '',
        url: ''
      },
      {
        title: 'Estados semânticos',
        desc: 'Informação, atenção e resultado.',
        icon: 'activity',
        tag: 'Sinalização',
        target: '',
        url: ''
      },
      {
        title: 'Navegação',
        desc: 'Menus, abas e atalhos.',
        icon: 'layers',
        tag: 'Componente',
        target: '',
        url: ''
      }
    ]
  },
  arquitetura: {
    mode: 'topology',
    heading: 'Arquitetura do organismo',
    subtitle: 'Camadas e superfícies do mesmo núcleo.',
    items: [
      {
        title: 'Desktop',
        desc: 'CentralDark OS e Agente Remoto.',
        icon: 'monitor',
        tag: 'Superfície',
        target: 'downloads',
        url: ''
      },
      {
        title: 'CLI Hermes',
        desc: 'Comandos, metas e execução.',
        icon: 'terminal',
        tag: 'Superfície',
        target: 'hermes',
        url: ''
      },
      {
        title: 'Cockpit Web',
        desc: 'Administração e observabilidade.',
        icon: 'dashboard',
        tag: 'Superfície',
        target: 'geral',
        url: ''
      },
      {
        title: 'Gateway',
        desc: 'Orquestração e entrada de operações.',
        icon: 'hub',
        tag: 'Núcleo',
        target: 'admin:Integração HUB',
        url: ''
      },
      {
        title: 'MCP CentralDark',
        desc: 'Ferramentas e contratos de protocolo.',
        icon: 'network',
        tag: 'Núcleo',
        target: 'admin:Catálogo MCP',
        url: ''
      },
      {
        title: 'Forja',
        desc: 'Construção e verificação.',
        icon: 'hammer',
        tag: 'Execução',
        target: 'forja',
        url: ''
      },
      {
        title: 'Contabo',
        desc: 'Serviços e runtime central.',
        icon: 'server',
        tag: 'Infraestrutura',
        target: 'sistema',
        url: ''
      },
      {
        title: 'Supabase',
        desc: 'Identidade e persistência.',
        icon: 'database',
        tag: 'Infraestrutura',
        target: 'admin/contas',
        url: ''
      }
    ],
    nodes: ['Desktop', 'CLI Hermes', 'Cockpit Web', 'Gateway', 'MCP CentralDark', 'Forja / Contabo', 'Supabase']
  },
  'agent-mode': {
    mode: 'board',
    heading: 'Central de tarefas',
    subtitle: 'Intenções, agentes, execução e contraprova.',
    items: [
      {
        title: 'Definir intenção',
        desc: 'Delimitar a missão e os critérios.',
        icon: 'target',
        tag: 'Preparação',
        target: '',
        url: ''
      },
      {
        title: 'Localizar contexto',
        desc: 'Recuperar BOOT, fontes e checkpoint.',
        icon: 'search',
        tag: 'Preparação',
        target: '',
        url: ''
      },
      {
        title: 'SOL / Coordenação',
        desc: 'Distribuir análises independentes.',
        icon: 'sparkles',
        tag: 'Coordenação',
        target: '',
        url: ''
      },
      {
        title: 'Hermes / Execução',
        desc: 'Aplicar o delta no ambiente real.',
        icon: 'bot',
        tag: 'Execução',
        target: '',
        url: ''
      },
      {
        title: 'Codex / Construção',
        desc: 'Programar, compilar e testar.',
        icon: 'code',
        tag: 'Execução',
        target: '',
        url: ''
      },
      {
        title: 'Dot / Observação',
        desc: 'Antecipar falhas e conferir a continuidade.',
        icon: 'clock',
        tag: 'Contraprova',
        target: '',
        url: ''
      },
      {
        title: 'MICHELIN / FIXED_POINT',
        desc: 'Revisar evidências e conclusão.',
        icon: 'check',
        tag: 'Contraprova',
        target: '',
        url: ''
      }
    ],
    lanes: ['Preparação', 'Coordenação', 'Execução', 'Contraprova']
  },
  'html-consolidation': {
    mode: 'records',
    heading: 'Histórico de interfaces',
    subtitle: 'Páginas, componentes e versões do ecossistema.',
    items: [
      {
        title: 'Sala de Controle',
        desc: 'CockpitShell e navegação principal.',
        icon: 'dashboard',
        tag: 'Web',
        target: 'geral',
        url: ''
      },
      {
        title: 'Contas / Conexões',
        desc: 'HUB Credential Control Plane.',
        icon: 'key',
        tag: 'Admin',
        target: 'admin/contas',
        url: ''
      },
      {
        title: 'CentralDark OS',
        desc: 'Instalador e apresentação.',
        icon: 'monitor',
        tag: 'Desktop',
        target: 'downloads',
        url: ''
      },
      {
        title: 'Agente Remoto',
        desc: 'Pareamento e disponibilidade automática.',
        icon: 'link',
        tag: 'Desktop',
        target: 'centraldark-halo',
        url: ''
      },
      {
        title: 'Design System',
        desc: 'Peles e identidade compartilhada.',
        icon: 'palette',
        tag: 'Visual',
        target: 'design',
        url: ''
      },
      {
        title: 'Publicações',
        desc: 'Histórico do workflow e versões.',
        icon: 'git',
        tag: 'Revisão',
        target: '',
        url: 'https://github.com/ServerVpss/CentralDark/actions'
      }
    ]
  },
  forja: {
    mode: 'board',
    heading: 'Bancada de engenharia',
    subtitle: 'Da intenção ao artefato, com revisão e evidência.',
    items: [
      {
        title: 'CentralDark-Core',
        desc: 'Fonte e módulos canônicos.',
        icon: 'folder',
        tag: 'Preparação',
        target: 'forja-inventario',
        url: 'https://github.com/ServerVpss/CentralDark'
      },
      {
        title: 'Hermes',
        desc: 'Receitas, executor e tarefas.',
        icon: 'bot',
        tag: 'Preparação',
        target: 'hermes',
        url: ''
      },
      {
        title: 'DesktopCommanderMCP',
        desc: 'Integração de ferramentas e transporte.',
        icon: 'network',
        tag: 'Construção',
        target: 'admin:Catálogo MCP',
        url: ''
      },
      {
        title: 'Agente Remoto',
        desc: 'Cliente Windows do dispositivo.',
        icon: 'monitor',
        tag: 'Construção',
        target: 'centraldark-halo',
        url: ''
      },
      {
        title: 'Build e testes',
        desc: 'Compilação, tipagem e testes pertinentes.',
        icon: 'terminal',
        tag: 'Validação',
        target: 'forja:Validação',
        url: ''
      },
      {
        title: 'Receipts / Rastro',
        desc: 'Resultados verificáveis e checkpoint.',
        icon: 'file',
        tag: 'Validação',
        target: 'recibos',
        url: ''
      }
    ],
    lanes: ['Preparação', 'Construção', 'Validação']
  },
  'forja-regras': {
    mode: 'docs',
    heading: 'Biblioteca de regras',
    subtitle: 'Contratos canônicos da operação.',
    items: [
      {
        title: 'CENTRALDARK_AI_BOOT.yaml',
        desc: 'Entrada obrigatória e mapa dos owners.',
        icon: 'file',
        tag: 'BOOT',
        target: '',
        url: 'https://github.com/ServerVpss/CentralDark/blob/main/CentralDark-Core/CENTRALDARK_AI_BOOT.yaml'
      },
      {
        title: 'LEIA-ME-IA.md',
        desc: 'Ordem de leitura, intenção e continuidade.',
        icon: 'book',
        tag: 'Entrada',
        target: '',
        url: 'https://github.com/ServerVpss/CentralDark/blob/main/CentralDark-Core/LEIA-ME-IA.md'
      },
      {
        title: 'RULES.md',
        desc: 'Execução direta, download mínimo e faxina.',
        icon: 'shield',
        tag: 'Regras',
        target: '',
        url: 'https://github.com/ServerVpss/CentralDark/blob/main/CentralDark-Core/RULES.md'
      },
      {
        title: 'AGENTS.md',
        desc: 'Contratos dos agentes e rastro operacional.',
        icon: 'bot',
        tag: 'Agentes',
        target: '',
        url: 'https://github.com/ServerVpss/CentralDark/blob/main/CentralDark-Core/AGENTS.md'
      },
      {
        title: 'Skill Mãe',
        desc: 'Método operacional e receitas reutilizáveis.',
        icon: 'layers',
        tag: 'Método',
        target: '',
        url: 'https://github.com/ServerVpss/CentralDark/blob/main/CentralDark-Core/.agents/skills/centraldark-operational-method/SKILL.md'
      },
      {
        title: 'Design System',
        desc: 'Identidade visual, tokens e temas oficiais.',
        icon: 'palette',
        tag: 'Visual',
        target: '',
        url: 'https://github.com/ServerVpss/CentralDark/blob/main/CentralDark-Core/docs/CONSCIENCIA/ARQUITETURA/DESIGN-SISTEMA.md'
      },
      {
        title: 'SOUL-SOL.md',
        desc: 'Identidade e continuidade da coordenação.',
        icon: 'sparkles',
        tag: 'Identidade',
        target: '',
        url: 'https://github.com/ServerVpss/CentralDark/blob/main/CentralDark-Core/docs/CONSCIENCIA/01-IDENTIDADE-E-REGRAS/SOUL-SOL.md'
      }
    ]
  },
  'forja-inventario': {
    mode: 'catalog',
    heading: 'Inventário da Forja',
    subtitle: 'Aplicações, fontes e ferramentas do organismo.',
    items: [
      {
        title: 'CentralDark-Core',
        desc: 'Monorepo e núcleo do projeto.',
        icon: 'folder',
        tag: 'Repositório',
        target: '',
        url: 'https://github.com/ServerVpss/CentralDark'
      },
      {
        title: 'Cockpit / Instinto Superior',
        desc: 'Superfície administrativa e seus componentes.',
        icon: 'dashboard',
        tag: 'Aplicação',
        target: 'geral',
        url: ''
      },
      {
        title: 'CentralDark-DesktopCommanderMCP',
        desc: 'Módulo de ferramentas e dispositivos.',
        icon: 'network',
        tag: 'MCP',
        target: 'admin:Catálogo MCP',
        url: ''
      },
      {
        title: 'Segredo GSM Server',
        desc: 'Agente Remoto e executor da Casa.',
        icon: 'monitor',
        tag: 'Aplicação',
        target: 'centraldark-halo',
        url: ''
      },
      {
        title: 'Hermes',
        desc: 'CLI, metas, skills e plugins.',
        icon: 'bot',
        tag: 'Executor',
        target: 'hermes',
        url: ''
      },
      {
        title: 'Forja openKylin',
        desc: 'Ambiente Linux e dependências.',
        icon: 'terminal',
        tag: 'Ambiente',
        target: 'sistema',
        url: ''
      },
      {
        title: 'Contabo',
        desc: 'Infraestrutura de execução Docker.',
        icon: 'server',
        tag: 'Ambiente',
        target: 'sistema',
        url: ''
      },
      {
        title: 'Skill Mãe / Receitas',
        desc: 'Biblioteca operacional reutilizável.',
        icon: 'book',
        tag: 'Skill',
        target: 'forja-regras',
        url: ''
      },
      {
        title: 'Supabase / Cloudflare',
        desc: 'Persistência e entrada pública.',
        icon: 'database',
        tag: 'Serviços',
        target: 'admin/contas',
        url: ''
      }
    ]
  },
  'gram-permissions': {
    mode: 'security',
    heading: 'Central de acesso',
    subtitle: 'Perfis, escopos e recursos vinculados.',
    items: [
      {
        title: 'Conta CentralDark',
        desc: 'Identidade e sessão autenticada.',
        icon: 'users',
        tag: 'Identidade',
        target: 'admin:Usuários',
        url: ''
      },
      {
        title: 'Dispositivos pareados',
        desc: 'Vínculo do dispositivo e propriedade.',
        icon: 'monitor',
        tag: 'Dispositivo',
        target: 'admin:Catálogo MCP',
        url: ''
      },
      {
        title: 'MCP e ferramentas',
        desc: 'Escopo de chamadas e recursos.',
        icon: 'network',
        tag: 'Ferramenta',
        target: 'admin:Catálogo MCP',
        url: ''
      },
      {
        title: 'Conversas / Gram',
        desc: 'Canais e permissões de mensagens.',
        icon: 'message',
        tag: 'Comunicação',
        target: 'gram',
        url: ''
      },
      {
        title: 'Cofre',
        desc: 'Credenciais mantidas pelo owner autorizado.',
        icon: 'lock',
        tag: 'Credencial',
        target: 'admin:Cofre / Credenciais',
        url: ''
      },
      {
        title: 'Auditoria',
        desc: 'Eventos e evidências de acesso.',
        icon: 'file',
        tag: 'Auditoria',
        target: 'admin:Observabilidade',
        url: ''
      }
    ]
  },
  hermes: {
    mode: 'conversation',
    heading: 'Hermes · Sala de trabalho',
    subtitle: 'Intenções, metas, ferramentas e contexto do executor.',
    items: [
      {
        title: 'Operação Ômega',
        desc: 'Integração MCP e Agente Remoto GSM.',
        icon: 'target',
        tag: 'Missão',
        target: '',
        url: ''
      },
      {
        title: 'COSTURA',
        desc: 'Reconciliação das mudanças do projeto.',
        icon: 'git',
        tag: 'Missão',
        target: '',
        url: ''
      },
      {
        title: 'Forja / Build',
        desc: 'Construção e validação de componentes.',
        icon: 'hammer',
        tag: 'Engenharia',
        target: '',
        url: ''
      },
      {
        title: 'ROV / Aprendizados',
        desc: 'Consultar, sintetizar e cristalizar.',
        icon: 'eye',
        tag: 'Método',
        target: '',
        url: ''
      },
      {
        title: 'Subagentes',
        desc: 'Delegação por escopo e contraprovas.',
        icon: 'users',
        tag: 'Coordenação',
        target: '',
        url: ''
      },
      {
        title: 'Ferramentas MCP',
        desc: 'Catálogo de ferramentas e integrações.',
        icon: 'network',
        tag: 'Ferramentas',
        target: 'admin:Catálogo MCP',
        url: ''
      }
    ]
  },
  goals: {
    mode: 'board',
    heading: 'Gestão de metas',
    subtitle: 'Objetivos, critérios e acompanhamento por etapa.',
    items: [
      {
        title: 'Integração GSM',
        desc: 'Executar pelo MCP até o dispositivo pareado.',
        icon: 'target',
        tag: 'Preparação',
        target: '',
        url: ''
      },
      {
        title: 'COSTURA autônoma',
        desc: 'Reconciliar alterações com evidência.',
        icon: 'git',
        tag: 'Preparação',
        target: '',
        url: ''
      },
      {
        title: 'Cockpit administrativo',
        desc: 'Organizar contas, conexões e superfícies.',
        icon: 'dashboard',
        tag: 'Execução',
        target: '',
        url: ''
      },
      {
        title: 'Forja integrada',
        desc: 'Padronizar build e checkout mínimo.',
        icon: 'hammer',
        tag: 'Execução',
        target: '',
        url: ''
      },
      {
        title: 'Continuidade e aprendizado',
        desc: 'Consolidar registros e critérios.',
        icon: 'book',
        tag: 'Verificação',
        target: '',
        url: ''
      },
      {
        title: 'FIXED_POINT',
        desc: 'Conferir o resultado e as contraprovas.',
        icon: 'check',
        tag: 'Verificação',
        target: '',
        url: ''
      }
    ],
    lanes: ['Preparação', 'Execução', 'Verificação']
  },
  'dream-reviewer': {
    mode: 'flow',
    heading: 'Revisão noturna',
    subtitle: 'Transforme atividade em aprendizado reutilizável.',
    items: [
      {
        title: 'Conferir evidências',
        desc: 'Revisar recibos e resultados do trabalho.',
        icon: 'file',
        tag: '01',
        target: 'recibos',
        url: ''
      },
      {
        title: 'Identificar lacunas',
        desc: 'Separar prova material de pendência.',
        icon: 'search',
        tag: '02',
        target: '',
        url: ''
      },
      {
        title: 'Harmonizar contexto',
        desc: 'Conciliar decisões, fontes e dependências.',
        icon: 'layers',
        tag: '03',
        target: '',
        url: ''
      },
      {
        title: 'Cristalizar',
        desc: 'Registrar o que foi comprovado no owner.',
        icon: 'gem',
        tag: '04',
        target: 'obsidian',
        url: ''
      },
      {
        title: 'Próximo passo',
        desc: 'Definir o cursor de continuidade.',
        icon: 'target',
        tag: '05',
        target: 'goals',
        url: ''
      }
    ]
  },
  genesis: {
    mode: 'flow',
    heading: 'Evolução CentralDark',
    subtitle: 'Aprendizados, métodos e critérios de maturidade.',
    items: [
      {
        title: 'Descoberta',
        desc: 'Investigue fatos e possibilidades.',
        icon: 'search',
        tag: '01',
        target: '',
        url: ''
      },
      {
        title: 'Aprendizado',
        desc: 'Preserve evidências e solução reutilizável.',
        icon: 'book',
        tag: '02',
        target: 'obsidian',
        url: ''
      },
      {
        title: 'Evolução',
        desc: 'Integre o menor delta no organismo.',
        icon: 'sparkles',
        tag: '03',
        target: 'forja',
        url: ''
      },
      {
        title: 'Contraprova',
        desc: 'Verifique comportamento e regressões.',
        icon: 'check',
        tag: '04',
        target: 'recibos',
        url: ''
      },
      {
        title: 'Ponto fixo',
        desc: 'Conferir critérios da missão.',
        icon: 'target',
        tag: '05',
        target: 'goals',
        url: ''
      }
    ]
  },
  obsidian: {
    mode: 'docs',
    heading: 'Cofre de conhecimento',
    subtitle: 'Lembranças, aprendizados, receitas e referências.',
    items: [
      {
        title: 'Aprendizados',
        desc: 'Lições operacionais e descobertas comprovadas.',
        icon: 'book',
        tag: 'Memória',
        target: '',
        url: 'https://github.com/ServerVpss/CentralDark/blob/main/CentralDark-Core/docs/CONSCIENCIA/APRENDIZADOS.md'
      },
      {
        title: 'Lembranças',
        desc: 'Índice de continuidade e decisões.',
        icon: 'gem',
        tag: 'Memória',
        target: '',
        url: 'https://github.com/ServerVpss/CentralDark/blob/main/CentralDark-Core/docs/CONSCIENCIA/LEMBRANCAS/README.md'
      },
      {
        title: 'Receitas',
        desc: 'Métodos reaproveitáveis e casos de uso.',
        icon: 'layers',
        tag: 'Método',
        target: 'forja-regras',
        url: ''
      },
      {
        title: 'Checkpoint / HUD',
        desc: 'Estado da missão, recibos e próximo passo.',
        icon: 'target',
        tag: 'Continuidade',
        target: '',
        url: 'https://github.com/ServerVpss/CentralDark/pull/1977'
      },
      {
        title: 'Arquitetura',
        desc: 'Mapa dos componentes e dependências.',
        icon: 'network',
        tag: 'Referência',
        target: 'arquitetura',
        url: ''
      },
      {
        title: 'Design System',
        desc: 'Identidade visual e componentes.',
        icon: 'palette',
        tag: 'Referência',
        target: 'design',
        url: ''
      }
    ]
  },
  pr1873: {
    mode: 'records',
    heading: 'Mapa de mudanças',
    subtitle: 'Código, histórico e referências de revisão.',
    items: [
      {
        title: 'Pull requests',
        desc: 'Fila de revisão do repositório canônico.',
        icon: 'git',
        tag: 'PR',
        target: '',
        url: 'https://github.com/ServerVpss/CentralDark/pulls'
      },
      {
        title: 'COSTURA',
        desc: 'Workflows de reconciliação e automação.',
        icon: 'git',
        tag: 'Workflow',
        target: '',
        url: 'https://github.com/ServerVpss/CentralDark/actions'
      },
      {
        title: 'PR #1977',
        desc: 'HUD de continuidade e recibos.',
        icon: 'file',
        tag: 'Rastro',
        target: '',
        url: 'https://github.com/ServerVpss/CentralDark/pull/1977'
      },
      {
        title: 'PR #2232',
        desc: 'Referência da recuperação da COSTURA.',
        icon: 'git',
        tag: 'Revisão',
        target: '',
        url: 'https://github.com/ServerVpss/CentralDark/pull/2232'
      },
      {
        title: 'main',
        desc: 'Histórico de commits e publicação.',
        icon: 'code',
        tag: 'Fonte',
        target: '',
        url: 'https://github.com/ServerVpss/CentralDark/commits/main'
      },
      {
        title: 'Releases',
        desc: 'Artefatos publicados e distribuição.',
        icon: 'download',
        tag: 'Entrega',
        target: '',
        url: 'https://github.com/ServerVpss/CentralDark/releases'
      }
    ]
  },
  gram: {
    mode: 'conversation',
    heading: 'Central de mensagens',
    subtitle: 'Organize os canais, contatos e rascunhos.',
    items: [
      {
        title: 'CentralDark / Operação',
        desc: 'Coordenação das atividades do organismo.',
        icon: 'message',
        tag: 'Canal',
        target: '',
        url: ''
      },
      {
        title: 'Hermes',
        desc: 'Contexto e instruções de execução.',
        icon: 'bot',
        tag: 'Assistente',
        target: 'hermes',
        url: ''
      },
      {
        title: 'Forja',
        desc: 'Comunicação de construção e revisão.',
        icon: 'hammer',
        tag: 'Canal',
        target: 'forja',
        url: ''
      },
      {
        title: 'Atendimento GSM',
        desc: 'Organização das solicitações de atendimento.',
        icon: 'monitor',
        tag: 'Canal',
        target: '',
        url: ''
      },
      {
        title: 'Arquivos e comprovantes',
        desc: 'Referências e materiais da operação.',
        icon: 'folder',
        tag: 'Arquivos',
        target: 'recibos',
        url: ''
      }
    ]
  },
  unigram: {
    mode: 'conversation',
    heading: 'Unigram',
    subtitle: 'Organização de conversas e canais de comunicação.',
    items: [
      {
        title: 'Conversas',
        desc: 'Correspondência e rascunhos.',
        icon: 'message',
        tag: 'Mensagens',
        target: '',
        url: ''
      },
      {
        title: 'CentralDark / Operação',
        desc: 'Canal de acompanhamento.',
        icon: 'hub',
        tag: 'Canal',
        target: '',
        url: ''
      },
      {
        title: 'Contatos',
        desc: 'Lista de identidades para comunicação.',
        icon: 'users',
        tag: 'Pessoas',
        target: '',
        url: ''
      },
      {
        title: 'Arquivos',
        desc: 'Documentos e mídia compartilhada.',
        icon: 'folder',
        tag: 'Mídia',
        target: 'downloads',
        url: ''
      },
      {
        title: 'Permissões',
        desc: 'Escopos e recursos de acesso.',
        icon: 'shield',
        tag: 'Acesso',
        target: 'gram-permissions',
        url: ''
      }
    ]
  },
  downloads: {
    mode: 'packages',
    heading: 'Central de distribuição',
    subtitle: 'Pacotes, releases e superfícies do CentralDark.',
    items: [
      {
        title: 'CentralDark OS',
        desc: 'Instalador e ambiente de trabalho.',
        icon: 'monitor',
        tag: 'Windows / Linux',
        target: '',
        url: 'https://github.com/ServerVpss/CentralDark/releases'
      },
      {
        title: 'Hermes',
        desc: 'CLI e runtime de agentes.',
        icon: 'terminal',
        tag: 'CLI',
        target: '',
        url: 'https://github.com/ServerVpss/CentralDark/releases'
      },
      {
        title: 'CentralDark Halo',
        desc: 'Overlay e controle visual.',
        icon: 'eye',
        tag: 'Desktop',
        target: 'centraldark-halo',
        url: 'https://github.com/ServerVpss/CentralDark/releases'
      },
      {
        title: 'Segredo GSM Server',
        desc: 'Agente Remoto e vínculo de dispositivos.',
        icon: 'link',
        tag: 'Windows',
        target: '',
        url: 'https://github.com/ServerVpss/CentralDark/releases'
      },
      {
        title: 'Cockpit',
        desc: 'Sala de Controle no navegador.',
        icon: 'dashboard',
        tag: 'Web',
        target: 'geral',
        url: 'https://admin.centralldark.com/sala-controle?aba=admin'
      },
      {
        title: 'CentralDarkBot',
        desc: 'Superfície de interação com agentes.',
        icon: 'bot',
        tag: 'Aplicação',
        target: 'centraldarkbot',
        url: 'https://github.com/ServerVpss/CentralDark/releases'
      }
    ]
  },
  'centraldark-halo': {
    mode: 'halo',
    heading: 'Superfícies do Halo',
    subtitle: 'Overlay, cursor, monitores e indicadores.',
    items: [
      {
        title: 'Overlay ROV',
        desc: 'Olho e presença do assistente.',
        icon: 'eye',
        tag: 'Overlay',
        target: '',
        url: ''
      },
      {
        title: 'Monitor 1',
        desc: 'Superfície de controle visual.',
        icon: 'monitor',
        tag: 'Destino',
        target: '',
        url: ''
      },
      {
        title: 'Monitor 2',
        desc: 'Superfície de trabalho.',
        icon: 'monitor',
        tag: 'Destino',
        target: '',
        url: ''
      },
      {
        title: 'Monitor 3',
        desc: 'Superfície auxiliar.',
        icon: 'monitor',
        tag: 'Destino',
        target: '',
        url: ''
      },
      {
        title: 'Monitor 4',
        desc: 'Superfície auxiliar.',
        icon: 'monitor',
        tag: 'Destino',
        target: '',
        url: ''
      },
      {
        title: 'Cursor virtual',
        desc: 'Controle e indicação de movimento.',
        icon: 'mouse',
        tag: 'Controle',
        target: '',
        url: ''
      },
      {
        title: 'Agente Remoto',
        desc: 'Vínculo e atendimento automático.',
        icon: 'link',
        tag: 'Dispositivo',
        target: 'admin:Catálogo MCP',
        url: ''
      }
    ]
  }
}
export const TAB_PROFILES = {
  'visao|Atividade local': {
    mode: 'dashboard',
    heading: 'Atividade e distribuição',
    subtitle: 'Distribuição dos setores, acessos e acompanhamento.',
    items: [
      {
        title: 'Operação Ômega',
        desc: 'Integração do Agente Remoto com o MCP.',
        icon: 'target',
        tag: 'Missão',
        target: 'goals',
        url: ''
      },
      {
        title: 'COSTURA',
        desc: 'Reconciliação de PRs e branches.',
        icon: 'git',
        tag: 'Automação',
        target: 'sync',
        url: ''
      },
      {
        title: 'Publicação Web',
        desc: 'Pages, builds e versões.',
        icon: 'globe',
        tag: 'Entrega',
        target: 'html-consolidation',
        url: ''
      },
      {
        title: 'HUB de contas',
        desc: 'Conexões e autorização de serviços.',
        icon: 'key',
        tag: 'Identidade',
        target: 'admin/contas',
        url: ''
      },
      {
        title: 'Contraprovas',
        desc: 'Recibos, testes e rastreabilidade.',
        icon: 'check',
        tag: 'Qualidade',
        target: 'recibos',
        url: ''
      },
      {
        title: 'Mapa vivo',
        desc: 'Dependências do organismo.',
        icon: 'network',
        tag: 'Arquitetura',
        target: 'arquitetura',
        url: ''
      }
    ]
  },
  'visao|Prioridades': {
    mode: 'board',
    heading: 'Prioridades da operação',
    subtitle: 'Distribuição dos setores, acessos e acompanhamento.',
    items: [
      {
        title: 'Integração GSM',
        desc: 'Executar pelo MCP até o dispositivo pareado.',
        icon: 'target',
        tag: 'Preparação',
        target: '',
        url: ''
      },
      {
        title: 'COSTURA autônoma',
        desc: 'Reconciliar alterações com evidência.',
        icon: 'git',
        tag: 'Preparação',
        target: '',
        url: ''
      },
      {
        title: 'Cockpit administrativo',
        desc: 'Organizar contas, conexões e superfícies.',
        icon: 'dashboard',
        tag: 'Execução',
        target: '',
        url: ''
      },
      {
        title: 'Forja integrada',
        desc: 'Padronizar build e checkout mínimo.',
        icon: 'hammer',
        tag: 'Execução',
        target: '',
        url: ''
      },
      {
        title: 'Continuidade e aprendizado',
        desc: 'Consolidar registros e critérios.',
        icon: 'book',
        tag: 'Verificação',
        target: '',
        url: ''
      },
      {
        title: 'FIXED_POINT',
        desc: 'Conferir o resultado e as contraprovas.',
        icon: 'check',
        tag: 'Verificação',
        target: '',
        url: ''
      }
    ],
    lanes: ['Preparação', 'Execução', 'Verificação']
  },
  'jornada|Intenção': {
    mode: 'flow',
    heading: 'Intenção',
    subtitle: 'Aprenda a percorrer o ciclo operacional.',
    items: [
      {
        title: 'Intenção',
        desc: 'Definir objetivo, escopo e resultado esperado.',
        icon: 'target',
        tag: '01',
        target: '',
        url: ''
      },
      {
        title: 'Descoberta',
        desc: 'Localizar fonte, recursos e dependências.',
        icon: 'search',
        tag: '02',
        target: '',
        url: ''
      },
      {
        title: 'Multibússola',
        desc: 'Investigar caminhos e comparar alternativas.',
        icon: 'compass',
        tag: '03',
        target: '',
        url: ''
      },
      {
        title: 'Kaizen',
        desc: 'Aplicar o menor delta útil.',
        icon: 'sparkles',
        tag: '04',
        target: '',
        url: ''
      },
      {
        title: 'Construção',
        desc: 'Implementar e compilar o componente.',
        icon: 'hammer',
        tag: '05',
        target: '',
        url: ''
      },
      {
        title: 'Prova real',
        desc: 'Testar, contraprovar e registrar.',
        icon: 'check',
        tag: '06',
        target: '',
        url: ''
      },
      {
        title: 'Conquista',
        desc: 'Conferir os critérios de qualidade.',
        icon: 'star',
        tag: '07',
        target: '',
        url: ''
      },
      {
        title: 'Próximo nível',
        desc: 'Cristalizar e reutilizar o aprendizado.',
        icon: 'layers',
        tag: '08',
        target: '',
        url: ''
      }
    ],
    focus: 'Intenção'
  },
  'jornada|Descoberta': {
    mode: 'flow',
    heading: 'Descoberta',
    subtitle: 'Aprenda a percorrer o ciclo operacional.',
    items: [
      {
        title: 'Intenção',
        desc: 'Definir objetivo, escopo e resultado esperado.',
        icon: 'target',
        tag: '01',
        target: '',
        url: ''
      },
      {
        title: 'Descoberta',
        desc: 'Localizar fonte, recursos e dependências.',
        icon: 'search',
        tag: '02',
        target: '',
        url: ''
      },
      {
        title: 'Multibússola',
        desc: 'Investigar caminhos e comparar alternativas.',
        icon: 'compass',
        tag: '03',
        target: '',
        url: ''
      },
      {
        title: 'Kaizen',
        desc: 'Aplicar o menor delta útil.',
        icon: 'sparkles',
        tag: '04',
        target: '',
        url: ''
      },
      {
        title: 'Construção',
        desc: 'Implementar e compilar o componente.',
        icon: 'hammer',
        tag: '05',
        target: '',
        url: ''
      },
      {
        title: 'Prova real',
        desc: 'Testar, contraprovar e registrar.',
        icon: 'check',
        tag: '06',
        target: '',
        url: ''
      },
      {
        title: 'Conquista',
        desc: 'Conferir os critérios de qualidade.',
        icon: 'star',
        tag: '07',
        target: '',
        url: ''
      },
      {
        title: 'Próximo nível',
        desc: 'Cristalizar e reutilizar o aprendizado.',
        icon: 'layers',
        tag: '08',
        target: '',
        url: ''
      }
    ],
    focus: 'Descoberta'
  },
  'jornada|Multibússola': {
    mode: 'flow',
    heading: 'Multibússola',
    subtitle: 'Aprenda a percorrer o ciclo operacional.',
    items: [
      {
        title: 'Intenção',
        desc: 'Definir objetivo, escopo e resultado esperado.',
        icon: 'target',
        tag: '01',
        target: '',
        url: ''
      },
      {
        title: 'Descoberta',
        desc: 'Localizar fonte, recursos e dependências.',
        icon: 'search',
        tag: '02',
        target: '',
        url: ''
      },
      {
        title: 'Multibússola',
        desc: 'Investigar caminhos e comparar alternativas.',
        icon: 'compass',
        tag: '03',
        target: '',
        url: ''
      },
      {
        title: 'Kaizen',
        desc: 'Aplicar o menor delta útil.',
        icon: 'sparkles',
        tag: '04',
        target: '',
        url: ''
      },
      {
        title: 'Construção',
        desc: 'Implementar e compilar o componente.',
        icon: 'hammer',
        tag: '05',
        target: '',
        url: ''
      },
      {
        title: 'Prova real',
        desc: 'Testar, contraprovar e registrar.',
        icon: 'check',
        tag: '06',
        target: '',
        url: ''
      },
      {
        title: 'Conquista',
        desc: 'Conferir os critérios de qualidade.',
        icon: 'star',
        tag: '07',
        target: '',
        url: ''
      },
      {
        title: 'Próximo nível',
        desc: 'Cristalizar e reutilizar o aprendizado.',
        icon: 'layers',
        tag: '08',
        target: '',
        url: ''
      }
    ],
    focus: 'Multibússola'
  },
  'jornada|Kaizen': {
    mode: 'flow',
    heading: 'Kaizen',
    subtitle: 'Aprenda a percorrer o ciclo operacional.',
    items: [
      {
        title: 'Intenção',
        desc: 'Definir objetivo, escopo e resultado esperado.',
        icon: 'target',
        tag: '01',
        target: '',
        url: ''
      },
      {
        title: 'Descoberta',
        desc: 'Localizar fonte, recursos e dependências.',
        icon: 'search',
        tag: '02',
        target: '',
        url: ''
      },
      {
        title: 'Multibússola',
        desc: 'Investigar caminhos e comparar alternativas.',
        icon: 'compass',
        tag: '03',
        target: '',
        url: ''
      },
      {
        title: 'Kaizen',
        desc: 'Aplicar o menor delta útil.',
        icon: 'sparkles',
        tag: '04',
        target: '',
        url: ''
      },
      {
        title: 'Construção',
        desc: 'Implementar e compilar o componente.',
        icon: 'hammer',
        tag: '05',
        target: '',
        url: ''
      },
      {
        title: 'Prova real',
        desc: 'Testar, contraprovar e registrar.',
        icon: 'check',
        tag: '06',
        target: '',
        url: ''
      },
      {
        title: 'Conquista',
        desc: 'Conferir os critérios de qualidade.',
        icon: 'star',
        tag: '07',
        target: '',
        url: ''
      },
      {
        title: 'Próximo nível',
        desc: 'Cristalizar e reutilizar o aprendizado.',
        icon: 'layers',
        tag: '08',
        target: '',
        url: ''
      }
    ],
    focus: 'Kaizen'
  },
  'jornada|Construção': {
    mode: 'flow',
    heading: 'Construção',
    subtitle: 'Aprenda a percorrer o ciclo operacional.',
    items: [
      {
        title: 'Intenção',
        desc: 'Definir objetivo, escopo e resultado esperado.',
        icon: 'target',
        tag: '01',
        target: '',
        url: ''
      },
      {
        title: 'Descoberta',
        desc: 'Localizar fonte, recursos e dependências.',
        icon: 'search',
        tag: '02',
        target: '',
        url: ''
      },
      {
        title: 'Multibússola',
        desc: 'Investigar caminhos e comparar alternativas.',
        icon: 'compass',
        tag: '03',
        target: '',
        url: ''
      },
      {
        title: 'Kaizen',
        desc: 'Aplicar o menor delta útil.',
        icon: 'sparkles',
        tag: '04',
        target: '',
        url: ''
      },
      {
        title: 'Construção',
        desc: 'Implementar e compilar o componente.',
        icon: 'hammer',
        tag: '05',
        target: '',
        url: ''
      },
      {
        title: 'Prova real',
        desc: 'Testar, contraprovar e registrar.',
        icon: 'check',
        tag: '06',
        target: '',
        url: ''
      },
      {
        title: 'Conquista',
        desc: 'Conferir os critérios de qualidade.',
        icon: 'star',
        tag: '07',
        target: '',
        url: ''
      },
      {
        title: 'Próximo nível',
        desc: 'Cristalizar e reutilizar o aprendizado.',
        icon: 'layers',
        tag: '08',
        target: '',
        url: ''
      }
    ],
    focus: 'Construção'
  },
  'jornada|Prova real': {
    mode: 'flow',
    heading: 'Prova real',
    subtitle: 'Aprenda a percorrer o ciclo operacional.',
    items: [
      {
        title: 'Intenção',
        desc: 'Definir objetivo, escopo e resultado esperado.',
        icon: 'target',
        tag: '01',
        target: '',
        url: ''
      },
      {
        title: 'Descoberta',
        desc: 'Localizar fonte, recursos e dependências.',
        icon: 'search',
        tag: '02',
        target: '',
        url: ''
      },
      {
        title: 'Multibússola',
        desc: 'Investigar caminhos e comparar alternativas.',
        icon: 'compass',
        tag: '03',
        target: '',
        url: ''
      },
      {
        title: 'Kaizen',
        desc: 'Aplicar o menor delta útil.',
        icon: 'sparkles',
        tag: '04',
        target: '',
        url: ''
      },
      {
        title: 'Construção',
        desc: 'Implementar e compilar o componente.',
        icon: 'hammer',
        tag: '05',
        target: '',
        url: ''
      },
      {
        title: 'Prova real',
        desc: 'Testar, contraprovar e registrar.',
        icon: 'check',
        tag: '06',
        target: '',
        url: ''
      },
      {
        title: 'Conquista',
        desc: 'Conferir os critérios de qualidade.',
        icon: 'star',
        tag: '07',
        target: '',
        url: ''
      },
      {
        title: 'Próximo nível',
        desc: 'Cristalizar e reutilizar o aprendizado.',
        icon: 'layers',
        tag: '08',
        target: '',
        url: ''
      }
    ],
    focus: 'Prova real'
  },
  'jornada|Conquista': {
    mode: 'flow',
    heading: 'Conquista',
    subtitle: 'Aprenda a percorrer o ciclo operacional.',
    items: [
      {
        title: 'Intenção',
        desc: 'Definir objetivo, escopo e resultado esperado.',
        icon: 'target',
        tag: '01',
        target: '',
        url: ''
      },
      {
        title: 'Descoberta',
        desc: 'Localizar fonte, recursos e dependências.',
        icon: 'search',
        tag: '02',
        target: '',
        url: ''
      },
      {
        title: 'Multibússola',
        desc: 'Investigar caminhos e comparar alternativas.',
        icon: 'compass',
        tag: '03',
        target: '',
        url: ''
      },
      {
        title: 'Kaizen',
        desc: 'Aplicar o menor delta útil.',
        icon: 'sparkles',
        tag: '04',
        target: '',
        url: ''
      },
      {
        title: 'Construção',
        desc: 'Implementar e compilar o componente.',
        icon: 'hammer',
        tag: '05',
        target: '',
        url: ''
      },
      {
        title: 'Prova real',
        desc: 'Testar, contraprovar e registrar.',
        icon: 'check',
        tag: '06',
        target: '',
        url: ''
      },
      {
        title: 'Conquista',
        desc: 'Conferir os critérios de qualidade.',
        icon: 'star',
        tag: '07',
        target: '',
        url: ''
      },
      {
        title: 'Próximo nível',
        desc: 'Cristalizar e reutilizar o aprendizado.',
        icon: 'layers',
        tag: '08',
        target: '',
        url: ''
      }
    ],
    focus: 'Conquista'
  },
  'jornada|Próximo nível': {
    mode: 'flow',
    heading: 'Próximo nível',
    subtitle: 'Aprenda a percorrer o ciclo operacional.',
    items: [
      {
        title: 'Intenção',
        desc: 'Definir objetivo, escopo e resultado esperado.',
        icon: 'target',
        tag: '01',
        target: '',
        url: ''
      },
      {
        title: 'Descoberta',
        desc: 'Localizar fonte, recursos e dependências.',
        icon: 'search',
        tag: '02',
        target: '',
        url: ''
      },
      {
        title: 'Multibússola',
        desc: 'Investigar caminhos e comparar alternativas.',
        icon: 'compass',
        tag: '03',
        target: '',
        url: ''
      },
      {
        title: 'Kaizen',
        desc: 'Aplicar o menor delta útil.',
        icon: 'sparkles',
        tag: '04',
        target: '',
        url: ''
      },
      {
        title: 'Construção',
        desc: 'Implementar e compilar o componente.',
        icon: 'hammer',
        tag: '05',
        target: '',
        url: ''
      },
      {
        title: 'Prova real',
        desc: 'Testar, contraprovar e registrar.',
        icon: 'check',
        tag: '06',
        target: '',
        url: ''
      },
      {
        title: 'Conquista',
        desc: 'Conferir os critérios de qualidade.',
        icon: 'star',
        tag: '07',
        target: '',
        url: ''
      },
      {
        title: 'Próximo nível',
        desc: 'Cristalizar e reutilizar o aprendizado.',
        icon: 'layers',
        tag: '08',
        target: '',
        url: ''
      }
    ],
    focus: 'Próximo nível'
  },
  'portal|Página inicial': {
    mode: 'catalog',
    heading: 'Portfólio de produtos',
    subtitle: 'Acesso organizado aos serviços do CentralDark.',
    items: [
      {
        title: 'CentralDark OS',
        desc: 'Ambiente de trabalho, agentes e ferramentas.',
        icon: 'monitor',
        tag: 'Desktop',
        target: 'downloads',
        url: ''
      },
      {
        title: 'Segredo GSM Server',
        desc: 'Agente Remoto para atendimento e dispositivos.',
        icon: 'monitor',
        tag: 'Atendimento',
        target: 'centraldark-halo',
        url: ''
      },
      {
        title: 'TelePainel',
        desc: 'Superfície de operação e serviços.',
        icon: 'globe',
        tag: 'Portal',
        target: '',
        url: ''
      },
      {
        title: 'WhatsApp / CRM',
        desc: 'Mensagens, contatos e atendimento.',
        icon: 'message',
        tag: 'Relacionamento',
        target: 'gram',
        url: ''
      },
      {
        title: 'Financeiro',
        desc: 'Receitas, despesas e controle de caixa.',
        icon: 'wallet',
        tag: 'Gestão',
        target: 'portal:Financeiro',
        url: ''
      },
      {
        title: 'CentralDarkBot',
        desc: 'Conversas e agentes em uma superfície.',
        icon: 'bot',
        tag: 'Inteligência',
        target: 'centraldarkbot',
        url: ''
      }
    ]
  },
  'portal|Catálogo': {
    mode: 'catalog',
    heading: 'Catálogo de serviços',
    subtitle: 'Acesso organizado aos serviços do CentralDark.',
    items: [
      {
        title: 'CentralDark OS',
        desc: 'Ambiente de trabalho, agentes e ferramentas.',
        icon: 'monitor',
        tag: 'Desktop',
        target: 'downloads',
        url: ''
      },
      {
        title: 'Segredo GSM Server',
        desc: 'Agente Remoto para atendimento e dispositivos.',
        icon: 'monitor',
        tag: 'Atendimento',
        target: 'centraldark-halo',
        url: ''
      },
      {
        title: 'TelePainel',
        desc: 'Superfície de operação e serviços.',
        icon: 'globe',
        tag: 'Portal',
        target: '',
        url: ''
      },
      {
        title: 'WhatsApp / CRM',
        desc: 'Mensagens, contatos e atendimento.',
        icon: 'message',
        tag: 'Relacionamento',
        target: 'gram',
        url: ''
      },
      {
        title: 'Financeiro',
        desc: 'Receitas, despesas e controle de caixa.',
        icon: 'wallet',
        tag: 'Gestão',
        target: 'portal:Financeiro',
        url: ''
      },
      {
        title: 'CentralDarkBot',
        desc: 'Conversas e agentes em uma superfície.',
        icon: 'bot',
        tag: 'Inteligência',
        target: 'centraldarkbot',
        url: ''
      }
    ]
  },
  'portal|TelePainel': {
    mode: 'catalog',
    heading: 'TelePainel · serviços',
    subtitle: 'Acesso organizado aos serviços do CentralDark.',
    items: [
      {
        title: 'Atendimento',
        desc: 'Organização de solicitações e dispositivos.',
        icon: 'monitor',
        tag: 'Serviço',
        target: '',
        url: ''
      },
      {
        title: 'Painel de controle',
        desc: 'Acesso aos recursos administrativos.',
        icon: 'dashboard',
        tag: 'Painel',
        target: 'admin',
        url: ''
      },
      {
        title: 'Recargas e serviços',
        desc: 'Categorias de operações do portal.',
        icon: 'wallet',
        tag: 'Catálogo',
        target: '',
        url: ''
      },
      {
        title: 'Comprovantes',
        desc: 'Referências e recibos.',
        icon: 'file',
        tag: 'Rastro',
        target: 'recibos',
        url: ''
      }
    ]
  },
  'portal|WhatsApp/CRM': {
    mode: 'conversation',
    heading: 'Relacionamento e atendimento',
    subtitle: 'Acesso organizado aos serviços do CentralDark.',
    items: [
      {
        title: 'CentralDark / Operação',
        desc: 'Coordenação das atividades do organismo.',
        icon: 'message',
        tag: 'Canal',
        target: '',
        url: ''
      },
      {
        title: 'Hermes',
        desc: 'Contexto e instruções de execução.',
        icon: 'bot',
        tag: 'Assistente',
        target: 'hermes',
        url: ''
      },
      {
        title: 'Forja',
        desc: 'Comunicação de construção e revisão.',
        icon: 'hammer',
        tag: 'Canal',
        target: 'forja',
        url: ''
      },
      {
        title: 'Atendimento GSM',
        desc: 'Organização das solicitações de atendimento.',
        icon: 'monitor',
        tag: 'Canal',
        target: '',
        url: ''
      },
      {
        title: 'Arquivos e comprovantes',
        desc: 'Referências e materiais da operação.',
        icon: 'folder',
        tag: 'Arquivos',
        target: 'recibos',
        url: ''
      }
    ]
  },
  'portal|Financeiro': {
    mode: 'finance',
    heading: 'Controle financeiro',
    subtitle: 'Acesso organizado aos serviços do CentralDark.',
    items: [
      {
        title: 'Receitas',
        desc: 'Entradas e pagamentos.',
        icon: 'wallet',
        tag: 'Categoria',
        target: '',
        url: ''
      },
      {
        title: 'Despesas',
        desc: 'Custos e saídas.',
        icon: 'wallet',
        tag: 'Categoria',
        target: '',
        url: ''
      },
      {
        title: 'Serviços',
        desc: 'Operações de atendimento.',
        icon: 'layers',
        tag: 'Categoria',
        target: '',
        url: ''
      },
      {
        title: 'Infraestrutura',
        desc: 'Servidores, rede e ferramentas.',
        icon: 'server',
        tag: 'Categoria',
        target: '',
        url: ''
      }
    ]
  },
  'sistema|Status': {
    mode: 'ops',
    heading: 'Estado dos serviços',
    subtitle: 'Infraestrutura, serviços e capacidade operacional.',
    items: [
      {
        title: 'Gateway Hermes',
        desc: 'Coordenação de tarefas e agentes.',
        icon: 'bot',
        tag: 'Gateway',
        target: 'hermes',
        url: 'https://gateway.centralldark.com/mcp?profile=default'
      },
      {
        title: 'MCP CentralDark',
        desc: 'Catálogo de ferramentas e canal central.',
        icon: 'network',
        tag: 'MCP',
        target: 'admin:Catálogo MCP',
        url: 'https://mcp.centralldark.com/'
      },
      {
        title: 'Cockpit',
        desc: 'Sala de Controle administrativa.',
        icon: 'dashboard',
        tag: 'Web',
        target: 'admin',
        url: 'https://admin.centralldark.com/sala-controle?aba=admin'
      },
      {
        title: 'Casa / SEGREDO',
        desc: 'Executor Windows e Agente Remoto.',
        icon: 'monitor',
        tag: 'Casa',
        target: 'centraldark-halo',
        url: ''
      },
      {
        title: 'Forja Linux',
        desc: 'Ambiente de construção e ferramentas.',
        icon: 'terminal',
        tag: 'Forja',
        target: 'forja-inventario',
        url: ''
      },
      {
        title: 'VPS Contabo',
        desc: 'Execução central e serviços Docker.',
        icon: 'server',
        tag: 'VPS',
        target: 'raioxvivo',
        url: ''
      },
      {
        title: 'Supabase',
        desc: 'Banco, identidade e funções.',
        icon: 'database',
        tag: 'Dados',
        target: 'admin/contas',
        url: ''
      },
      {
        title: 'Cloudflare',
        desc: 'DNS, túnel, Pages e Workers.',
        icon: 'cloud',
        tag: 'Rede',
        target: 'admin/contas',
        url: ''
      }
    ],
    nodes: ['Casa / Forja', 'Gateway MCP', 'Contabo', 'Supabase', 'Cockpit']
  },
  'sistema|Runtime / Capabilities': {
    mode: 'ops',
    heading: 'Capacidade dos ambientes',
    subtitle: 'Infraestrutura, serviços e capacidade operacional.',
    items: [
      {
        title: 'CPU',
        desc: 'Capacidade e uso de processamento.',
        icon: 'cpu',
        tag: 'Métrica',
        target: '',
        url: ''
      },
      {
        title: 'Memória',
        desc: 'Capacidade e consumo de RAM.',
        icon: 'memory',
        tag: 'Métrica',
        target: '',
        url: ''
      },
      {
        title: 'Radeon RX 580',
        desc: 'Informações da GPU no inventário.',
        icon: 'monitor',
        tag: 'GPU',
        target: '',
        url: ''
      },
      {
        title: 'Métricas',
        desc: 'Uso, latência e disponibilidade.',
        icon: 'activity',
        tag: 'Métrica',
        target: '',
        url: ''
      },
      {
        title: 'Rastreamento',
        desc: 'Identidade e execução por recurso.',
        icon: 'search',
        tag: 'Rastro',
        target: '',
        url: ''
      },
      {
        title: 'Configurações / RTSS',
        desc: 'Configuração do monitoramento local.',
        icon: 'settings',
        tag: 'Controle',
        target: '',
        url: ''
      }
    ],
    nodes: ['Casa', 'Forja', 'Processos', 'Recursos']
  },
  'sistema|Infraestrutura': {
    mode: 'catalog',
    heading: 'Infraestrutura e ferramentas',
    subtitle: 'Infraestrutura, serviços e capacidade operacional.',
    items: [
      {
        title: 'Gaveta · Skills · Plugins',
        desc: 'Recursos reutilizáveis do executor.',
        icon: 'layers',
        tag: 'Biblioteca',
        target: 'forja-inventario',
        url: ''
      },
      {
        title: 'Cofre Obsidian',
        desc: 'Memória e conhecimento operacional.',
        icon: 'gem',
        tag: 'Memória',
        target: 'obsidian',
        url: ''
      },
      {
        title: 'Cristal',
        desc: 'Aprendizados comprovados e receitas.',
        icon: 'gem',
        tag: 'Método',
        target: 'genesis',
        url: ''
      },
      {
        title: 'Biblioteca',
        desc: 'Documentos e componentes.',
        icon: 'book',
        tag: 'Fonte',
        target: 'forja-regras',
        url: ''
      },
      {
        title: 'Painel CentralDark',
        desc: 'Interface administrativa.',
        icon: 'dashboard',
        tag: 'Web',
        target: 'admin',
        url: ''
      },
      {
        title: 'Repositórios',
        desc: 'Código-fonte e histórico.',
        icon: 'git',
        tag: 'Fonte',
        target: 'pr1873',
        url: 'https://github.com/ServerVpss/CentralDark'
      }
    ]
  },
  'sistema|Radar': {
    mode: 'topology',
    heading: 'Radar das superfícies',
    subtitle: 'Infraestrutura, serviços e capacidade operacional.',
    items: [
      {
        title: 'Gateway Hermes',
        desc: 'Coordenação de tarefas e agentes.',
        icon: 'bot',
        tag: 'Gateway',
        target: 'hermes',
        url: 'https://gateway.centralldark.com/mcp?profile=default'
      },
      {
        title: 'MCP CentralDark',
        desc: 'Catálogo de ferramentas e canal central.',
        icon: 'network',
        tag: 'MCP',
        target: 'admin:Catálogo MCP',
        url: 'https://mcp.centralldark.com/'
      },
      {
        title: 'Cockpit',
        desc: 'Sala de Controle administrativa.',
        icon: 'dashboard',
        tag: 'Web',
        target: 'admin',
        url: 'https://admin.centralldark.com/sala-controle?aba=admin'
      },
      {
        title: 'Casa / SEGREDO',
        desc: 'Executor Windows e Agente Remoto.',
        icon: 'monitor',
        tag: 'Casa',
        target: 'centraldark-halo',
        url: ''
      },
      {
        title: 'Forja Linux',
        desc: 'Ambiente de construção e ferramentas.',
        icon: 'terminal',
        tag: 'Forja',
        target: 'forja-inventario',
        url: ''
      },
      {
        title: 'VPS Contabo',
        desc: 'Execução central e serviços Docker.',
        icon: 'server',
        tag: 'VPS',
        target: 'raioxvivo',
        url: ''
      },
      {
        title: 'Supabase',
        desc: 'Banco, identidade e funções.',
        icon: 'database',
        tag: 'Dados',
        target: 'admin/contas',
        url: ''
      },
      {
        title: 'Cloudflare',
        desc: 'DNS, túnel, Pages e Workers.',
        icon: 'cloud',
        tag: 'Rede',
        target: 'admin/contas',
        url: ''
      }
    ],
    nodes: ['Casa / Forja', 'Gateway MCP', 'Contabo', 'Supabase', 'Cockpit']
  },
  'admin|Módulos': {
    mode: 'catalog',
    heading: 'Catálogo de módulos',
    subtitle: 'Identidade, integrações, governança e recursos.',
    items: [
      {
        title: 'Instinto Superior',
        desc: 'Cockpit e interface de administração.',
        icon: 'dashboard',
        tag: 'Web',
        target: 'geral',
        url: ''
      },
      {
        title: 'Hermes',
        desc: 'Agentes, metas e executor.',
        icon: 'bot',
        tag: 'Motor',
        target: 'hermes',
        url: ''
      },
      {
        title: 'MCP CentralDark',
        desc: 'Protocolo, catálogo e dispositivos.',
        icon: 'network',
        tag: 'MCP',
        target: 'admin:Catálogo MCP',
        url: ''
      },
      {
        title: 'HUB',
        desc: 'Contas, políticas e missões.',
        icon: 'hub',
        tag: 'Coordenação',
        target: 'admin:Integração HUB',
        url: ''
      },
      {
        title: 'Forja',
        desc: 'Construção, validação e revisão.',
        icon: 'hammer',
        tag: 'Engenharia',
        target: 'forja',
        url: ''
      },
      {
        title: 'CentralDarkBot',
        desc: 'Conversas e agentes.',
        icon: 'message',
        tag: 'IA',
        target: 'centraldarkbot',
        url: ''
      },
      {
        title: 'Gram',
        desc: 'Comunicação e arquivos.',
        icon: 'message',
        tag: 'Mensagens',
        target: 'gram',
        url: ''
      },
      {
        title: 'Halo',
        desc: 'Overlay e controles visuais.',
        icon: 'eye',
        tag: 'Desktop',
        target: 'centraldark-halo',
        url: ''
      }
    ]
  },
  'admin|Usuários': {
    mode: 'security',
    heading: 'Usuários e perfis',
    subtitle: 'Identidade, integrações, governança e recursos.',
    items: [
      {
        title: 'Conta CentralDark',
        desc: 'Identidade e sessão autenticada.',
        icon: 'users',
        tag: 'Identidade',
        target: 'admin:Usuários',
        url: ''
      },
      {
        title: 'Dispositivos pareados',
        desc: 'Vínculo do dispositivo e propriedade.',
        icon: 'monitor',
        tag: 'Dispositivo',
        target: 'admin:Catálogo MCP',
        url: ''
      },
      {
        title: 'MCP e ferramentas',
        desc: 'Escopo de chamadas e recursos.',
        icon: 'network',
        tag: 'Ferramenta',
        target: 'admin:Catálogo MCP',
        url: ''
      },
      {
        title: 'Conversas / Gram',
        desc: 'Canais e permissões de mensagens.',
        icon: 'message',
        tag: 'Comunicação',
        target: 'gram',
        url: ''
      },
      {
        title: 'Cofre',
        desc: 'Credenciais mantidas pelo owner autorizado.',
        icon: 'lock',
        tag: 'Credencial',
        target: 'admin:Cofre / Credenciais',
        url: ''
      },
      {
        title: 'Auditoria',
        desc: 'Eventos e evidências de acesso.',
        icon: 'file',
        tag: 'Auditoria',
        target: 'admin:Observabilidade',
        url: ''
      }
    ]
  },
  'admin|Catálogo MCP': {
    mode: 'catalog',
    heading: 'Ferramentas e dispositivos',
    subtitle: 'Identidade, integrações, governança e recursos.',
    items: [
      {
        title: 'Estado do MCP',
        desc: 'Estado e catálogo do serviço central.',
        icon: 'activity',
        tag: 'MCP',
        target: '',
        url: ''
      },
      {
        title: 'Saúde',
        desc: 'Verificação de disponibilidade.',
        icon: 'activity',
        tag: 'MCP',
        target: 'sistema',
        url: ''
      },
      {
        title: 'Catálogo',
        desc: 'Capacidades e ferramentas registradas.',
        icon: 'layers',
        tag: 'MCP',
        target: '',
        url: ''
      },
      {
        title: 'Rotas',
        desc: 'Transporte, endpoints e descoberta.',
        icon: 'network',
        tag: 'Protocolo',
        target: '',
        url: ''
      },
      {
        title: 'Ferramentas',
        desc: 'Execução e escopo por chamada.',
        icon: 'wrench',
        tag: 'Protocolo',
        target: '',
        url: ''
      },
      {
        title: 'Logs',
        desc: 'Eventos e recibos de ferramentas.',
        icon: 'file',
        tag: 'Observabilidade',
        target: 'admin:Observabilidade',
        url: ''
      },
      {
        title: 'Auditoria detalhada',
        desc: 'Trilha de operações e identidade.',
        icon: 'shield',
        tag: 'Auditoria',
        target: '',
        url: ''
      },
      {
        title: 'Saúde profunda',
        desc: 'Dependências e funcionamento do runtime.',
        icon: 'activity',
        tag: 'MCP',
        target: '',
        url: ''
      },
      {
        title: 'Conector',
        desc: 'Superfícies conectadas ao MCP.',
        icon: 'link',
        tag: 'Integração',
        target: '',
        url: ''
      },
      {
        title: 'Clientes OAuth',
        desc: 'Identidades de aplicações consumidoras.',
        icon: 'key',
        tag: 'OAuth',
        target: '',
        url: ''
      },
      {
        title: 'Chaves',
        desc: 'Referências de credenciais no cofre.',
        icon: 'lock',
        tag: 'Identidade',
        target: 'admin:Cofre / Credenciais',
        url: ''
      },
      {
        title: 'Métricas',
        desc: 'Medições por serviço e ferramenta.',
        icon: 'activity',
        tag: 'Observabilidade',
        target: '',
        url: ''
      },
      {
        title: 'Observabilidade',
        desc: 'Rastro de chamadas e execução.',
        icon: 'search',
        tag: 'Observabilidade',
        target: '',
        url: ''
      },
      {
        title: 'Grok',
        desc: 'Integração de modelos e ferramentas.',
        icon: 'bot',
        tag: 'Provedor',
        target: '',
        url: ''
      },
      {
        title: 'Buildkite',
        desc: 'Integração de pipeline.',
        icon: 'git',
        tag: 'Provedor',
        target: '',
        url: ''
      },
      {
        title: 'Linear',
        desc: 'Organização de issues e projetos.',
        icon: 'target',
        tag: 'Provedor',
        target: '',
        url: ''
      },
      {
        title: 'Tailscale',
        desc: 'Rede privada de dispositivos.',
        icon: 'network',
        tag: 'Provedor',
        target: 'admin/contas',
        url: ''
      },
      {
        title: 'Intenção',
        desc: 'Objetivos e encaminhamento de chamadas.',
        icon: 'target',
        tag: 'Coordenação',
        target: '',
        url: ''
      },
      {
        title: 'Dispositivos',
        desc: 'Identidade, pareamento e heartbeat.',
        icon: 'monitor',
        tag: 'Dispositivo',
        target: 'centraldark-halo',
        url: ''
      }
    ]
  },
  'admin|Integração HUB': {
    mode: 'topology',
    heading: 'HUB · Controle de integrações',
    subtitle: 'Identidade, integrações, governança e recursos.',
    items: [
      {
        title: 'Dashboard',
        desc: 'Visão consolidada do HUB.',
        icon: 'dashboard',
        tag: 'HUB',
        target: 'geral',
        url: ''
      },
      {
        title: 'Hermes',
        desc: 'Executor e contexto operacional.',
        icon: 'bot',
        tag: 'Agente',
        target: 'hermes',
        url: ''
      },
      {
        title: 'Inventário',
        desc: 'Recursos e superfícies.',
        icon: 'folder',
        tag: 'HUB',
        target: 'forja-inventario',
        url: ''
      },
      {
        title: 'Boot',
        desc: 'Fonte canônica e leitura obrigatória.',
        icon: 'book',
        tag: 'HUB',
        target: 'forja-regras',
        url: ''
      },
      {
        title: 'Gateway',
        desc: 'Roteamento e entrada de operações.',
        icon: 'hub',
        tag: 'HUB',
        target: '',
        url: ''
      },
      {
        title: 'Catálogo',
        desc: 'Ferramentas e provedores.',
        icon: 'layers',
        tag: 'HUB',
        target: 'admin:Catálogo MCP',
        url: ''
      },
      {
        title: 'Políticas',
        desc: 'Acesso e governança.',
        icon: 'shield',
        tag: 'HUB',
        target: 'admin:Segurança / Permissões',
        url: ''
      },
      {
        title: 'Conectores',
        desc: 'Contas e integrações.',
        icon: 'link',
        tag: 'HUB',
        target: 'admin/contas',
        url: ''
      },
      {
        title: 'Abacus',
        desc: 'Modelos e capacidade de IA.',
        icon: 'bot',
        tag: 'Provedor',
        target: '',
        url: ''
      },
      {
        title: 'Auditoria',
        desc: 'Recibos e rastreabilidade.',
        icon: 'file',
        tag: 'HUB',
        target: 'recibos',
        url: ''
      },
      {
        title: 'Missões',
        desc: 'Objetivos e checkpoint.',
        icon: 'target',
        tag: 'HUB',
        target: 'goals',
        url: ''
      },
      {
        title: 'Autonomia',
        desc: 'Agentes e relógio de acompanhamento.',
        icon: 'clock',
        tag: 'HUB',
        target: 'agent-mode',
        url: ''
      }
    ],
    nodes: ['Conta', 'HUB', 'Gateway', 'MCP', 'Hermes', 'Recibos']
  },
  'admin|Observabilidade': {
    mode: 'ops',
    heading: 'Observabilidade e rastros',
    subtitle: 'Identidade, integrações, governança e recursos.',
    items: [
      {
        title: 'Rastro de ferramentas',
        desc: 'Identidade e recibos por chamada.',
        icon: 'search',
        tag: 'Rastro',
        target: '',
        url: ''
      },
      {
        title: 'Tool Call Lens',
        desc: 'Inspeção de parâmetros e resultado.',
        icon: 'search',
        tag: 'Rastro',
        target: '',
        url: ''
      },
      {
        title: 'Central de Logs',
        desc: 'Eventos de runtime e diagnóstico.',
        icon: 'file',
        tag: 'Logs',
        target: '',
        url: ''
      },
      {
        title: 'API CentralDark',
        desc: 'Rotas e respostas do serviço.',
        icon: 'network',
        tag: 'API',
        target: '',
        url: ''
      },
      {
        title: 'Heartbeat',
        desc: 'Presença dos dispositivos.',
        icon: 'activity',
        tag: 'Monitoramento',
        target: '',
        url: ''
      },
      {
        title: 'Omni Router',
        desc: 'Roteamento de modelos e serviços.',
        icon: 'hub',
        tag: 'IA',
        target: '',
        url: ''
      },
      {
        title: 'Omni Models',
        desc: 'Modelos e provedores disponíveis.',
        icon: 'bot',
        tag: 'IA',
        target: '',
        url: ''
      },
      {
        title: 'Receipts',
        desc: 'Evidências operacionais.',
        icon: 'check',
        tag: 'Rastro',
        target: 'recibos',
        url: ''
      },
      {
        title: 'Live Fabric',
        desc: 'Camada de eventos e conexões.',
        icon: 'activity',
        tag: 'Telemetria',
        target: '',
        url: ''
      },
      {
        title: 'Grafo Vivo',
        desc: 'Mapa das dependências.',
        icon: 'network',
        tag: 'Topologia',
        target: 'arquitetura',
        url: ''
      },
      {
        title: 'Casa',
        desc: 'Serviços locais Windows.',
        icon: 'monitor',
        tag: 'Ambiente',
        target: '',
        url: ''
      },
      {
        title: 'Screenpipe Casa',
        desc: 'Observação da superfície local.',
        icon: 'eye',
        tag: 'Sensor',
        target: '',
        url: ''
      },
      {
        title: 'Screenpipe VPS',
        desc: 'Observação da superfície remota.',
        icon: 'server',
        tag: 'Sensor',
        target: '',
        url: ''
      },
      {
        title: 'GitHub',
        desc: 'Workflows e repositórios.',
        icon: 'git',
        tag: 'Fonte',
        target: 'pr1873',
        url: ''
      },
      {
        title: 'Gmail',
        desc: 'Canal de comunicação.',
        icon: 'message',
        tag: 'Provedor',
        target: '',
        url: ''
      },
      {
        title: 'Commander Casa',
        desc: 'Execução local autorizada.',
        icon: 'terminal',
        tag: 'Motor',
        target: '',
        url: ''
      },
      {
        title: 'Commander VPS',
        desc: 'Executor central.',
        icon: 'server',
        tag: 'Motor',
        target: '',
        url: ''
      },
      {
        title: 'GitHub Actions · orçamento',
        desc: 'Consumo de automação.',
        icon: 'wallet',
        tag: 'Métrica',
        target: '',
        url: ''
      },
      {
        title: 'Execução e sincronização',
        desc: 'Cadeia de alterações e recibos.',
        icon: 'git',
        tag: 'Rastro',
        target: 'sync',
        url: ''
      }
    ],
    nodes: ['Ferramentas', 'Gateway', 'Eventos', 'Receipts', 'Cockpit']
  },
  'admin|Notificações': {
    mode: 'alerts',
    heading: 'Central de notificações',
    subtitle: 'Identidade, integrações, governança e recursos.',
    items: [
      {
        title: 'Claude',
        desc: 'Canal de atividades do agente.',
        icon: 'bot',
        tag: 'Canal',
        target: '',
        url: ''
      },
      {
        title: 'PowerShell',
        desc: 'Eventos do terminal Windows.',
        icon: 'terminal',
        tag: 'Canal',
        target: '',
        url: ''
      },
      {
        title: 'Hermes',
        desc: 'Tarefas, execução e metas.',
        icon: 'bot',
        tag: 'Canal',
        target: '',
        url: ''
      },
      {
        title: 'Dream',
        desc: 'Revisão e aprendizado.',
        icon: 'moon',
        tag: 'Canal',
        target: '',
        url: ''
      },
      {
        title: 'CentralDark / Sistema',
        desc: 'Saúde e avisos operacionais.',
        icon: 'bell',
        tag: 'Canal',
        target: '',
        url: ''
      }
    ]
  },
  'admin|Cofre / Credenciais': {
    mode: 'security',
    heading: 'Cofre e referências de credenciais',
    subtitle: 'Identidade, integrações, governança e recursos.',
    items: [
      {
        title: 'GitHub App',
        desc: 'Identidade de automação GitHub.',
        icon: 'git',
        tag: 'OAuth / App',
        target: 'admin/contas',
        url: ''
      },
      {
        title: 'Supabase',
        desc: 'Conta administrativa e escopo de projeto.',
        icon: 'database',
        tag: 'OAuth / API',
        target: 'admin/contas',
        url: ''
      },
      {
        title: 'Cloudflare',
        desc: 'Token com escopo por recurso.',
        icon: 'cloud',
        tag: 'API',
        target: 'admin/contas',
        url: ''
      },
      {
        title: 'Google',
        desc: 'Identidade e autorização OAuth.',
        icon: 'key',
        tag: 'OAuth',
        target: 'admin/contas',
        url: ''
      },
      {
        title: 'Contabo',
        desc: 'Autorização do provedor de VPS.',
        icon: 'server',
        tag: 'API',
        target: 'admin/contas',
        url: ''
      },
      {
        title: 'Tailscale',
        desc: 'Identidade e permissões da tailnet.',
        icon: 'network',
        tag: 'OAuth / API',
        target: 'admin/contas',
        url: ''
      },
      {
        title: 'OpenAI',
        desc: 'Referência de projeto e credencial.',
        icon: 'bot',
        tag: 'API',
        target: 'admin/contas',
        url: ''
      }
    ]
  },
  'admin|Segurança / Permissões': {
    mode: 'security',
    heading: 'Controle de acesso e auditoria',
    subtitle: 'Identidade, integrações, governança e recursos.',
    items: [
      {
        title: 'Conta CentralDark',
        desc: 'Identidade e sessão autenticada.',
        icon: 'users',
        tag: 'Identidade',
        target: 'admin:Usuários',
        url: ''
      },
      {
        title: 'Dispositivos pareados',
        desc: 'Vínculo do dispositivo e propriedade.',
        icon: 'monitor',
        tag: 'Dispositivo',
        target: 'admin:Catálogo MCP',
        url: ''
      },
      {
        title: 'MCP e ferramentas',
        desc: 'Escopo de chamadas e recursos.',
        icon: 'network',
        tag: 'Ferramenta',
        target: 'admin:Catálogo MCP',
        url: ''
      },
      {
        title: 'Conversas / Gram',
        desc: 'Canais e permissões de mensagens.',
        icon: 'message',
        tag: 'Comunicação',
        target: 'gram',
        url: ''
      },
      {
        title: 'Cofre',
        desc: 'Credenciais mantidas pelo owner autorizado.',
        icon: 'lock',
        tag: 'Credencial',
        target: 'admin:Cofre / Credenciais',
        url: ''
      },
      {
        title: 'Auditoria',
        desc: 'Eventos e evidências de acesso.',
        icon: 'file',
        tag: 'Auditoria',
        target: 'admin:Observabilidade',
        url: ''
      }
    ]
  },
  'sync|Sincronização': {
    mode: 'topology',
    heading: 'Cadeia de sincronização',
    subtitle: 'Acompanhe fonte, revisão, build e publicação.',
    items: [
      {
        title: 'Casa',
        desc: 'Checkout de trabalho e alterações locais.',
        icon: 'monitor',
        tag: 'Preparação',
        target: 'forja-inventario',
        url: ''
      },
      {
        title: 'GitHub main',
        desc: 'Fonte canônica e pull requests.',
        icon: 'git',
        tag: 'Integração',
        target: 'pr1873',
        url: 'https://github.com/ServerVpss/CentralDark'
      },
      {
        title: 'COSTURA',
        desc: 'Reconciliação de branches e conflitos.',
        icon: 'git',
        tag: 'Integração',
        target: 'pr1873',
        url: 'https://github.com/ServerVpss/CentralDark/actions'
      },
      {
        title: 'DEV Contabo',
        desc: 'Validação antes da promoção.',
        icon: 'server',
        tag: 'Validação',
        target: 'sistema',
        url: ''
      },
      {
        title: 'Cloudflare Pages',
        desc: 'Build e publicação das páginas.',
        icon: 'cloud',
        tag: 'Entrega',
        target: 'html-consolidation',
        url: ''
      },
      {
        title: 'Produção Contabo',
        desc: 'Artefato em execução e readback.',
        icon: 'server',
        tag: 'Entrega',
        target: 'recibos',
        url: ''
      }
    ],
    nodes: ['Casa', 'GitHub', 'COSTURA', 'DEV', 'Produção']
  },
  'sync|Histórico': {
    mode: 'records',
    heading: 'Histórico de integração',
    subtitle: 'Acompanhe fonte, revisão, build e publicação.',
    items: [
      {
        title: 'Pull requests',
        desc: 'Fila de revisão do repositório canônico.',
        icon: 'git',
        tag: 'PR',
        target: '',
        url: 'https://github.com/ServerVpss/CentralDark/pulls'
      },
      {
        title: 'COSTURA',
        desc: 'Workflows de reconciliação e automação.',
        icon: 'git',
        tag: 'Workflow',
        target: '',
        url: 'https://github.com/ServerVpss/CentralDark/actions'
      },
      {
        title: 'PR #1977',
        desc: 'HUD de continuidade e recibos.',
        icon: 'file',
        tag: 'Rastro',
        target: '',
        url: 'https://github.com/ServerVpss/CentralDark/pull/1977'
      },
      {
        title: 'PR #2232',
        desc: 'Referência da recuperação da COSTURA.',
        icon: 'git',
        tag: 'Revisão',
        target: '',
        url: 'https://github.com/ServerVpss/CentralDark/pull/2232'
      },
      {
        title: 'main',
        desc: 'Histórico de commits e publicação.',
        icon: 'code',
        tag: 'Fonte',
        target: '',
        url: 'https://github.com/ServerVpss/CentralDark/commits/main'
      },
      {
        title: 'Releases',
        desc: 'Artefatos publicados e distribuição.',
        icon: 'download',
        tag: 'Entrega',
        target: '',
        url: 'https://github.com/ServerVpss/CentralDark/releases'
      }
    ]
  },
  'raioxvivo|Processos': {
    mode: 'ops',
    heading: 'Processos e serviços',
    subtitle: 'Inspecione cada camada da infraestrutura.',
    items: [
      {
        title: 'Hermes Gateway',
        desc: 'Processo de orquestração.',
        icon: 'bot',
        tag: 'Gateway',
        target: '',
        url: ''
      },
      {
        title: 'MCP runtime',
        desc: 'Processo central de ferramentas.',
        icon: 'network',
        tag: 'MCP',
        target: '',
        url: ''
      },
      {
        title: 'Casa Commander',
        desc: 'Executor de ferramentas no Windows.',
        icon: 'terminal',
        tag: 'Casa',
        target: '',
        url: ''
      },
      {
        title: 'Agente Remoto',
        desc: 'Cliente e estado de dispositivo.',
        icon: 'monitor',
        tag: 'Casa',
        target: '',
        url: ''
      },
      {
        title: 'Traefik',
        desc: 'Roteamento HTTPS na VPS.',
        icon: 'cloud',
        tag: 'Rede',
        target: '',
        url: ''
      },
      {
        title: 'Containers DEV / PROD',
        desc: 'Artefatos e processos isolados.',
        icon: 'server',
        tag: 'VPS',
        target: '',
        url: ''
      }
    ],
    nodes: ['Gateway', 'MCP', 'Commander', 'Agente Remoto']
  },
  'raioxvivo|Conectores': {
    mode: 'catalog',
    heading: 'Conectores do organismo',
    subtitle: 'Inspecione cada camada da infraestrutura.',
    items: [
      {
        title: 'Módulos',
        desc: 'Catálogo dos componentes do Cockpit.',
        icon: 'layers',
        tag: 'Organização',
        target: 'admin:Módulos',
        url: ''
      },
      {
        title: 'Usuários',
        desc: 'Perfis, papéis e escopos de acesso.',
        icon: 'users',
        tag: 'Identidade',
        target: 'admin:Usuários',
        url: ''
      },
      {
        title: 'Contas / Conexões',
        desc: 'GitHub, Supabase, Cloudflare e demais provedores.',
        icon: 'key',
        tag: 'OAuth / API',
        target: 'admin/contas',
        url: ''
      },
      {
        title: 'Catálogo MCP',
        desc: 'Ferramentas, clientes, rotas e dispositivos.',
        icon: 'network',
        tag: 'Integração',
        target: 'admin:Catálogo MCP',
        url: ''
      },
      {
        title: 'Integração HUB',
        desc: 'Gateway, inventário, políticas e missões.',
        icon: 'hub',
        tag: 'Orquestração',
        target: 'admin:Integração HUB',
        url: ''
      },
      {
        title: 'Observabilidade',
        desc: 'Logs, rastros, telemetria e receipts.',
        icon: 'activity',
        tag: 'Operações',
        target: 'admin:Observabilidade',
        url: ''
      },
      {
        title: 'Notificações',
        desc: 'Canais de alertas e preferências.',
        icon: 'bell',
        tag: 'Comunicação',
        target: 'admin:Notificações',
        url: ''
      },
      {
        title: 'Cofre / Credenciais',
        desc: 'Referências e ciclo de vida dos segredos.',
        icon: 'lock',
        tag: 'Proteção',
        target: 'admin:Cofre / Credenciais',
        url: ''
      },
      {
        title: 'Segurança / Permissões',
        desc: 'Controle de identidade, dispositivo e ferramenta.',
        icon: 'shield',
        tag: 'Governança',
        target: 'admin:Segurança / Permissões',
        url: ''
      }
    ]
  },
  'raioxvivo|Evidências': {
    mode: 'records',
    heading: 'Evidências de runtime',
    subtitle: 'Inspecione cada camada da infraestrutura.',
    items: [
      {
        title: 'HUD #1977',
        desc: 'Rastro operacional e continuidade das missões.',
        icon: 'file',
        tag: 'HUD',
        target: '',
        url: 'https://github.com/ServerVpss/CentralDark/pull/1977'
      },
      {
        title: 'Renomeação DesktopCommanderMCP',
        desc: 'Referência do commit f65c8c21438e.',
        icon: 'git',
        tag: 'Commit',
        target: '',
        url: 'https://github.com/ServerVpss/CentralDark/commit/f65c8c21438e443bff39314475d9cfd45da8e600'
      },
      {
        title: 'Cloudflare Pages',
        desc: 'Workflow de publicação registrado.',
        icon: 'cloud',
        tag: 'Workflow',
        target: '',
        url: 'https://github.com/ServerVpss/CentralDark/actions/runs/47233930247'
      },
      {
        title: 'Build e compilação',
        desc: 'Artefatos e resultados do componente.',
        icon: 'terminal',
        tag: 'Build',
        target: 'forja',
        url: ''
      },
      {
        title: 'Teste funcional',
        desc: 'Cadeias ponta a ponta e contraprovas.',
        icon: 'check',
        tag: 'Teste',
        target: 'forja:Validação',
        url: ''
      },
      {
        title: 'Readback',
        desc: 'SHA, versão e correspondência do runtime.',
        icon: 'search',
        tag: 'Verificação',
        target: 'sistema',
        url: ''
      }
    ]
  },
  'builder-bolt|Projetos existentes': {
    mode: 'catalog',
    heading: 'Projetos e aplicações',
    subtitle: 'Arquivos, componentes, editor e prévia lado a lado.',
    items: [
      {
        title: 'CentralDark OS',
        desc: 'Página inicial e apresentação do produto.',
        icon: 'monitor',
        tag: 'Página',
        target: 'portal',
        url: ''
      },
      {
        title: 'Sala de Controle',
        desc: 'Shell, navegação e painéis do Cockpit.',
        icon: 'dashboard',
        tag: 'Aplicação',
        target: 'geral',
        url: ''
      },
      {
        title: 'Agente Remoto',
        desc: 'Interface de vínculo e atendimento.',
        icon: 'link',
        tag: 'Aplicação',
        target: 'centraldark-halo',
        url: ''
      },
      {
        title: 'Contas / Conexões',
        desc: 'Catálogo administrativo de provedores.',
        icon: 'key',
        tag: 'Componente',
        target: 'admin/contas',
        url: ''
      },
      {
        title: 'Design System',
        desc: 'Componentes e tokens oficiais.',
        icon: 'palette',
        tag: 'Biblioteca',
        target: 'design',
        url: ''
      }
    ]
  },
  'builder-bolt|Modelos e componentes': {
    mode: 'style',
    heading: 'Modelos de interface',
    subtitle: 'Arquivos, componentes, editor e prévia lado a lado.',
    items: [
      {
        title: 'Cards',
        desc: 'Superfícies, bordas e hierarquia de informação.',
        icon: 'dashboard',
        tag: 'Componente',
        target: '',
        url: ''
      },
      {
        title: 'Botões',
        desc: 'Ações primárias, secundárias e discretas.',
        icon: 'mouse',
        tag: 'Componente',
        target: '',
        url: ''
      },
      {
        title: 'Campos e busca',
        desc: 'Entradas, filtros e formulários.',
        icon: 'search',
        tag: 'Componente',
        target: '',
        url: ''
      },
      {
        title: 'Tabelas',
        desc: 'Listagens, densidade e seleção.',
        icon: 'table',
        tag: 'Componente',
        target: '',
        url: ''
      },
      {
        title: 'Diálogos',
        desc: 'Detalhes, confirmação e fechamento.',
        icon: 'panels',
        tag: 'Componente',
        target: '',
        url: ''
      },
      {
        title: 'Ícones e ROV',
        desc: 'Identidade visual e sinalização.',
        icon: 'eye',
        tag: 'Identidade',
        target: '',
        url: ''
      },
      {
        title: 'Estados semânticos',
        desc: 'Informação, atenção e resultado.',
        icon: 'activity',
        tag: 'Sinalização',
        target: '',
        url: ''
      },
      {
        title: 'Navegação',
        desc: 'Menus, abas e atalhos.',
        icon: 'layers',
        tag: 'Componente',
        target: '',
        url: ''
      }
    ]
  },
  'builder-bolt|Git e versões': {
    mode: 'records',
    heading: 'Controle de versões',
    subtitle: 'Arquivos, componentes, editor e prévia lado a lado.',
    items: [
      {
        title: 'Pull requests',
        desc: 'Fila de revisão do repositório canônico.',
        icon: 'git',
        tag: 'PR',
        target: '',
        url: 'https://github.com/ServerVpss/CentralDark/pulls'
      },
      {
        title: 'COSTURA',
        desc: 'Workflows de reconciliação e automação.',
        icon: 'git',
        tag: 'Workflow',
        target: '',
        url: 'https://github.com/ServerVpss/CentralDark/actions'
      },
      {
        title: 'PR #1977',
        desc: 'HUD de continuidade e recibos.',
        icon: 'file',
        tag: 'Rastro',
        target: '',
        url: 'https://github.com/ServerVpss/CentralDark/pull/1977'
      },
      {
        title: 'PR #2232',
        desc: 'Referência da recuperação da COSTURA.',
        icon: 'git',
        tag: 'Revisão',
        target: '',
        url: 'https://github.com/ServerVpss/CentralDark/pull/2232'
      },
      {
        title: 'main',
        desc: 'Histórico de commits e publicação.',
        icon: 'code',
        tag: 'Fonte',
        target: '',
        url: 'https://github.com/ServerVpss/CentralDark/commits/main'
      },
      {
        title: 'Releases',
        desc: 'Artefatos publicados e distribuição.',
        icon: 'download',
        tag: 'Entrega',
        target: '',
        url: 'https://github.com/ServerVpss/CentralDark/releases'
      }
    ]
  },
  'builder-bolt|Construção de sites': {
    mode: 'builder',
    heading: 'Construção de sites',
    subtitle: 'Arquivos, componentes, editor e prévia lado a lado.',
    items: [
      {
        title: 'CentralDark OS',
        desc: 'Página inicial e apresentação do produto.',
        icon: 'monitor',
        tag: 'Página',
        target: 'portal',
        url: ''
      },
      {
        title: 'Sala de Controle',
        desc: 'Shell, navegação e painéis do Cockpit.',
        icon: 'dashboard',
        tag: 'Aplicação',
        target: 'geral',
        url: ''
      },
      {
        title: 'Agente Remoto',
        desc: 'Interface de vínculo e atendimento.',
        icon: 'link',
        tag: 'Aplicação',
        target: 'centraldark-halo',
        url: ''
      },
      {
        title: 'Contas / Conexões',
        desc: 'Catálogo administrativo de provedores.',
        icon: 'key',
        tag: 'Componente',
        target: 'admin/contas',
        url: ''
      },
      {
        title: 'Design System',
        desc: 'Componentes e tokens oficiais.',
        icon: 'palette',
        tag: 'Biblioteca',
        target: 'design',
        url: ''
      }
    ]
  },
  'builder-bolt|Editor': {
    mode: 'builder',
    heading: 'Editor',
    subtitle: 'Arquivos, componentes, editor e prévia lado a lado.',
    items: [
      {
        title: 'CentralDark OS',
        desc: 'Página inicial e apresentação do produto.',
        icon: 'monitor',
        tag: 'Página',
        target: 'portal',
        url: ''
      },
      {
        title: 'Sala de Controle',
        desc: 'Shell, navegação e painéis do Cockpit.',
        icon: 'dashboard',
        tag: 'Aplicação',
        target: 'geral',
        url: ''
      },
      {
        title: 'Agente Remoto',
        desc: 'Interface de vínculo e atendimento.',
        icon: 'link',
        tag: 'Aplicação',
        target: 'centraldark-halo',
        url: ''
      },
      {
        title: 'Contas / Conexões',
        desc: 'Catálogo administrativo de provedores.',
        icon: 'key',
        tag: 'Componente',
        target: 'admin/contas',
        url: ''
      },
      {
        title: 'Design System',
        desc: 'Componentes e tokens oficiais.',
        icon: 'palette',
        tag: 'Biblioteca',
        target: 'design',
        url: ''
      }
    ]
  },
  'builder-bolt|Preview': {
    mode: 'builder',
    heading: 'Preview',
    subtitle: 'Arquivos, componentes, editor e prévia lado a lado.',
    items: [
      {
        title: 'CentralDark OS',
        desc: 'Página inicial e apresentação do produto.',
        icon: 'monitor',
        tag: 'Página',
        target: 'portal',
        url: ''
      },
      {
        title: 'Sala de Controle',
        desc: 'Shell, navegação e painéis do Cockpit.',
        icon: 'dashboard',
        tag: 'Aplicação',
        target: 'geral',
        url: ''
      },
      {
        title: 'Agente Remoto',
        desc: 'Interface de vínculo e atendimento.',
        icon: 'link',
        tag: 'Aplicação',
        target: 'centraldark-halo',
        url: ''
      },
      {
        title: 'Contas / Conexões',
        desc: 'Catálogo administrativo de provedores.',
        icon: 'key',
        tag: 'Componente',
        target: 'admin/contas',
        url: ''
      },
      {
        title: 'Design System',
        desc: 'Componentes e tokens oficiais.',
        icon: 'palette',
        tag: 'Biblioteca',
        target: 'design',
        url: ''
      }
    ]
  },
  'agent-mode|Agentes': {
    mode: 'conversation',
    heading: 'Equipe de agentes',
    subtitle: 'Intenções, agentes, execução e contraprova.',
    items: [
      {
        title: 'CentralDarkBot',
        desc: 'Ambiente de conversas e criação.',
        icon: 'bot',
        tag: 'Assistente',
        target: '',
        url: ''
      },
      {
        title: 'Hermes',
        desc: 'Executor de tarefas e ferramentas.',
        icon: 'terminal',
        tag: 'Executor',
        target: 'hermes',
        url: ''
      },
      {
        title: 'SOL',
        desc: 'Coordenação e síntese operacional.',
        icon: 'sparkles',
        tag: 'Coordenação',
        target: '',
        url: ''
      },
      {
        title: 'Codex',
        desc: 'Construção e contraprovas de código.',
        icon: 'code',
        tag: 'Engenharia',
        target: '',
        url: ''
      },
      {
        title: 'Dot / Orquestrador',
        desc: 'Acompanhamento e antecipação de problemas.',
        icon: 'clock',
        tag: 'Continuidade',
        target: '',
        url: ''
      },
      {
        title: 'Ideias de produto',
        desc: 'Planejamento e decisões de interface.',
        icon: 'lightbulb',
        tag: 'Ideias',
        target: '',
        url: ''
      }
    ]
  },
  'agent-mode|Fluxos': {
    mode: 'flow',
    heading: 'Fluxos de coordenação',
    subtitle: 'Intenções, agentes, execução e contraprova.',
    items: [
      {
        title: 'Definir intenção',
        desc: 'Delimitar a missão e os critérios.',
        icon: 'target',
        tag: 'Preparação',
        target: '',
        url: ''
      },
      {
        title: 'Localizar contexto',
        desc: 'Recuperar BOOT, fontes e checkpoint.',
        icon: 'search',
        tag: 'Preparação',
        target: '',
        url: ''
      },
      {
        title: 'SOL / Coordenação',
        desc: 'Distribuir análises independentes.',
        icon: 'sparkles',
        tag: 'Coordenação',
        target: '',
        url: ''
      },
      {
        title: 'Hermes / Execução',
        desc: 'Aplicar o delta no ambiente real.',
        icon: 'bot',
        tag: 'Execução',
        target: '',
        url: ''
      },
      {
        title: 'Codex / Construção',
        desc: 'Programar, compilar e testar.',
        icon: 'code',
        tag: 'Execução',
        target: '',
        url: ''
      },
      {
        title: 'Dot / Observação',
        desc: 'Antecipar falhas e conferir a continuidade.',
        icon: 'clock',
        tag: 'Contraprova',
        target: '',
        url: ''
      },
      {
        title: 'MICHELIN / FIXED_POINT',
        desc: 'Revisar evidências e conclusão.',
        icon: 'check',
        tag: 'Contraprova',
        target: '',
        url: ''
      }
    ]
  },
  'forja|Projetos': {
    mode: 'catalog',
    heading: 'Projetos da Forja',
    subtitle: 'Da intenção ao artefato, com revisão e evidência.',
    items: [
      {
        title: 'CentralDark-Core',
        desc: 'Monorepo e núcleo do projeto.',
        icon: 'folder',
        tag: 'Repositório',
        target: '',
        url: 'https://github.com/ServerVpss/CentralDark'
      },
      {
        title: 'Cockpit / Instinto Superior',
        desc: 'Superfície administrativa e seus componentes.',
        icon: 'dashboard',
        tag: 'Aplicação',
        target: 'geral',
        url: ''
      },
      {
        title: 'CentralDark-DesktopCommanderMCP',
        desc: 'Módulo de ferramentas e dispositivos.',
        icon: 'network',
        tag: 'MCP',
        target: 'admin:Catálogo MCP',
        url: ''
      },
      {
        title: 'Segredo GSM Server',
        desc: 'Agente Remoto e executor da Casa.',
        icon: 'monitor',
        tag: 'Aplicação',
        target: 'centraldark-halo',
        url: ''
      },
      {
        title: 'Hermes',
        desc: 'CLI, metas, skills e plugins.',
        icon: 'bot',
        tag: 'Executor',
        target: 'hermes',
        url: ''
      },
      {
        title: 'Forja openKylin',
        desc: 'Ambiente Linux e dependências.',
        icon: 'terminal',
        tag: 'Ambiente',
        target: 'sistema',
        url: ''
      },
      {
        title: 'Contabo',
        desc: 'Infraestrutura de execução Docker.',
        icon: 'server',
        tag: 'Ambiente',
        target: 'sistema',
        url: ''
      },
      {
        title: 'Skill Mãe / Receitas',
        desc: 'Biblioteca operacional reutilizável.',
        icon: 'book',
        tag: 'Skill',
        target: 'forja-regras',
        url: ''
      },
      {
        title: 'Supabase / Cloudflare',
        desc: 'Persistência e entrada pública.',
        icon: 'database',
        tag: 'Serviços',
        target: 'admin/contas',
        url: ''
      }
    ]
  },
  'forja|Validação': {
    mode: 'flow',
    heading: 'Pipeline de validação',
    subtitle: 'Da intenção ao artefato, com revisão e evidência.',
    items: [
      {
        title: 'Fonte',
        desc: 'Conferir versão, escopo e owner.',
        icon: 'git',
        tag: '01',
        target: '',
        url: ''
      },
      {
        title: 'Build',
        desc: 'Compilar artefato e dependências.',
        icon: 'terminal',
        tag: '02',
        target: '',
        url: ''
      },
      {
        title: 'Testes',
        desc: 'Executar casos pertinentes.',
        icon: 'check',
        tag: '03',
        target: '',
        url: ''
      },
      {
        title: 'DEV',
        desc: 'Verificar integração do artefato.',
        icon: 'server',
        tag: '04',
        target: '',
        url: ''
      },
      {
        title: 'Contraprova',
        desc: 'Conferir cadeia real e regressões.',
        icon: 'search',
        tag: '05',
        target: '',
        url: ''
      },
      {
        title: 'Rastro',
        desc: 'Registrar recibos e continuidade.',
        icon: 'file',
        tag: '06',
        target: '',
        url: ''
      },
      {
        title: 'Faxina',
        desc: 'Remover apenas temporários da operação.',
        icon: 'folder',
        tag: '07',
        target: '',
        url: ''
      }
    ]
  },
  'forja|Inventário': {
    mode: 'catalog',
    heading: 'Inventário de engenharia',
    subtitle: 'Da intenção ao artefato, com revisão e evidência.',
    items: [
      {
        title: 'CentralDark-Core',
        desc: 'Monorepo e núcleo do projeto.',
        icon: 'folder',
        tag: 'Repositório',
        target: '',
        url: 'https://github.com/ServerVpss/CentralDark'
      },
      {
        title: 'Cockpit / Instinto Superior',
        desc: 'Superfície administrativa e seus componentes.',
        icon: 'dashboard',
        tag: 'Aplicação',
        target: 'geral',
        url: ''
      },
      {
        title: 'CentralDark-DesktopCommanderMCP',
        desc: 'Módulo de ferramentas e dispositivos.',
        icon: 'network',
        tag: 'MCP',
        target: 'admin:Catálogo MCP',
        url: ''
      },
      {
        title: 'Segredo GSM Server',
        desc: 'Agente Remoto e executor da Casa.',
        icon: 'monitor',
        tag: 'Aplicação',
        target: 'centraldark-halo',
        url: ''
      },
      {
        title: 'Hermes',
        desc: 'CLI, metas, skills e plugins.',
        icon: 'bot',
        tag: 'Executor',
        target: 'hermes',
        url: ''
      },
      {
        title: 'Forja openKylin',
        desc: 'Ambiente Linux e dependências.',
        icon: 'terminal',
        tag: 'Ambiente',
        target: 'sistema',
        url: ''
      },
      {
        title: 'Contabo',
        desc: 'Infraestrutura de execução Docker.',
        icon: 'server',
        tag: 'Ambiente',
        target: 'sistema',
        url: ''
      },
      {
        title: 'Skill Mãe / Receitas',
        desc: 'Biblioteca operacional reutilizável.',
        icon: 'book',
        tag: 'Skill',
        target: 'forja-regras',
        url: ''
      },
      {
        title: 'Supabase / Cloudflare',
        desc: 'Persistência e entrada pública.',
        icon: 'database',
        tag: 'Serviços',
        target: 'admin/contas',
        url: ''
      }
    ]
  },
  'gram-permissions|Perfis': {
    mode: 'security',
    heading: 'Perfis de acesso',
    subtitle: 'Perfis, escopos e recursos vinculados.',
    items: [
      {
        title: 'Conta CentralDark',
        desc: 'Identidade e sessão autenticada.',
        icon: 'users',
        tag: 'Identidade',
        target: 'admin:Usuários',
        url: ''
      },
      {
        title: 'Dispositivos pareados',
        desc: 'Vínculo do dispositivo e propriedade.',
        icon: 'monitor',
        tag: 'Dispositivo',
        target: 'admin:Catálogo MCP',
        url: ''
      },
      {
        title: 'MCP e ferramentas',
        desc: 'Escopo de chamadas e recursos.',
        icon: 'network',
        tag: 'Ferramenta',
        target: 'admin:Catálogo MCP',
        url: ''
      },
      {
        title: 'Conversas / Gram',
        desc: 'Canais e permissões de mensagens.',
        icon: 'message',
        tag: 'Comunicação',
        target: 'gram',
        url: ''
      },
      {
        title: 'Cofre',
        desc: 'Credenciais mantidas pelo owner autorizado.',
        icon: 'lock',
        tag: 'Credencial',
        target: 'admin:Cofre / Credenciais',
        url: ''
      },
      {
        title: 'Auditoria',
        desc: 'Eventos e evidências de acesso.',
        icon: 'file',
        tag: 'Auditoria',
        target: 'admin:Observabilidade',
        url: ''
      }
    ]
  },
  'gram-permissions|Escopos': {
    mode: 'security',
    heading: 'Escopos de acesso',
    subtitle: 'Perfis, escopos e recursos vinculados.',
    items: [
      {
        title: 'Conta CentralDark',
        desc: 'Identidade e sessão autenticada.',
        icon: 'users',
        tag: 'Identidade',
        target: 'admin:Usuários',
        url: ''
      },
      {
        title: 'Dispositivos pareados',
        desc: 'Vínculo do dispositivo e propriedade.',
        icon: 'monitor',
        tag: 'Dispositivo',
        target: 'admin:Catálogo MCP',
        url: ''
      },
      {
        title: 'MCP e ferramentas',
        desc: 'Escopo de chamadas e recursos.',
        icon: 'network',
        tag: 'Ferramenta',
        target: 'admin:Catálogo MCP',
        url: ''
      },
      {
        title: 'Conversas / Gram',
        desc: 'Canais e permissões de mensagens.',
        icon: 'message',
        tag: 'Comunicação',
        target: 'gram',
        url: ''
      },
      {
        title: 'Cofre',
        desc: 'Credenciais mantidas pelo owner autorizado.',
        icon: 'lock',
        tag: 'Credencial',
        target: 'admin:Cofre / Credenciais',
        url: ''
      },
      {
        title: 'Auditoria',
        desc: 'Eventos e evidências de acesso.',
        icon: 'file',
        tag: 'Auditoria',
        target: 'admin:Observabilidade',
        url: ''
      }
    ]
  },
  'gram-permissions|Recursos': {
    mode: 'security',
    heading: 'Recursos de acesso',
    subtitle: 'Perfis, escopos e recursos vinculados.',
    items: [
      {
        title: 'Conta CentralDark',
        desc: 'Identidade e sessão autenticada.',
        icon: 'users',
        tag: 'Identidade',
        target: 'admin:Usuários',
        url: ''
      },
      {
        title: 'Dispositivos pareados',
        desc: 'Vínculo do dispositivo e propriedade.',
        icon: 'monitor',
        tag: 'Dispositivo',
        target: 'admin:Catálogo MCP',
        url: ''
      },
      {
        title: 'MCP e ferramentas',
        desc: 'Escopo de chamadas e recursos.',
        icon: 'network',
        tag: 'Ferramenta',
        target: 'admin:Catálogo MCP',
        url: ''
      },
      {
        title: 'Conversas / Gram',
        desc: 'Canais e permissões de mensagens.',
        icon: 'message',
        tag: 'Comunicação',
        target: 'gram',
        url: ''
      },
      {
        title: 'Cofre',
        desc: 'Credenciais mantidas pelo owner autorizado.',
        icon: 'lock',
        tag: 'Credencial',
        target: 'admin:Cofre / Credenciais',
        url: ''
      },
      {
        title: 'Auditoria',
        desc: 'Eventos e evidências de acesso.',
        icon: 'file',
        tag: 'Auditoria',
        target: 'admin:Observabilidade',
        url: ''
      }
    ]
  },
  'gram-permissions|Auditoria': {
    mode: 'records',
    heading: 'Auditoria de acesso',
    subtitle: 'Perfis, escopos e recursos vinculados.',
    items: [
      {
        title: 'HUD #1977',
        desc: 'Rastro operacional e continuidade das missões.',
        icon: 'file',
        tag: 'HUD',
        target: '',
        url: 'https://github.com/ServerVpss/CentralDark/pull/1977'
      },
      {
        title: 'Renomeação DesktopCommanderMCP',
        desc: 'Referência do commit f65c8c21438e.',
        icon: 'git',
        tag: 'Commit',
        target: '',
        url: 'https://github.com/ServerVpss/CentralDark/commit/f65c8c21438e443bff39314475d9cfd45da8e600'
      },
      {
        title: 'Cloudflare Pages',
        desc: 'Workflow de publicação registrado.',
        icon: 'cloud',
        tag: 'Workflow',
        target: '',
        url: 'https://github.com/ServerVpss/CentralDark/actions/runs/47233930247'
      },
      {
        title: 'Build e compilação',
        desc: 'Artefatos e resultados do componente.',
        icon: 'terminal',
        tag: 'Build',
        target: 'forja',
        url: ''
      },
      {
        title: 'Teste funcional',
        desc: 'Cadeias ponta a ponta e contraprovas.',
        icon: 'check',
        tag: 'Teste',
        target: 'forja:Validação',
        url: ''
      },
      {
        title: 'Readback',
        desc: 'SHA, versão e correspondência do runtime.',
        icon: 'search',
        tag: 'Verificação',
        target: 'sistema',
        url: ''
      }
    ]
  },
  'goals|Acompanhamento': {
    mode: 'flow',
    heading: 'Acompanhamento das metas',
    subtitle: 'Objetivos, critérios e acompanhamento por etapa.',
    items: [
      {
        title: 'Integração GSM',
        desc: 'Executar pelo MCP até o dispositivo pareado.',
        icon: 'target',
        tag: 'Preparação',
        target: '',
        url: ''
      },
      {
        title: 'COSTURA autônoma',
        desc: 'Reconciliar alterações com evidência.',
        icon: 'git',
        tag: 'Preparação',
        target: '',
        url: ''
      },
      {
        title: 'Cockpit administrativo',
        desc: 'Organizar contas, conexões e superfícies.',
        icon: 'dashboard',
        tag: 'Execução',
        target: '',
        url: ''
      },
      {
        title: 'Forja integrada',
        desc: 'Padronizar build e checkout mínimo.',
        icon: 'hammer',
        tag: 'Execução',
        target: '',
        url: ''
      },
      {
        title: 'Continuidade e aprendizado',
        desc: 'Consolidar registros e critérios.',
        icon: 'book',
        tag: 'Verificação',
        target: '',
        url: ''
      },
      {
        title: 'FIXED_POINT',
        desc: 'Conferir o resultado e as contraprovas.',
        icon: 'check',
        tag: 'Verificação',
        target: '',
        url: ''
      }
    ]
  },
  'goals|Histórico': {
    mode: 'records',
    heading: 'Histórico de metas e referências',
    subtitle: 'Objetivos, critérios e acompanhamento por etapa.',
    items: [
      {
        title: 'HUD #1977',
        desc: 'Rastro operacional e continuidade das missões.',
        icon: 'file',
        tag: 'HUD',
        target: '',
        url: 'https://github.com/ServerVpss/CentralDark/pull/1977'
      },
      {
        title: 'Renomeação DesktopCommanderMCP',
        desc: 'Referência do commit f65c8c21438e.',
        icon: 'git',
        tag: 'Commit',
        target: '',
        url: 'https://github.com/ServerVpss/CentralDark/commit/f65c8c21438e443bff39314475d9cfd45da8e600'
      },
      {
        title: 'Cloudflare Pages',
        desc: 'Workflow de publicação registrado.',
        icon: 'cloud',
        tag: 'Workflow',
        target: '',
        url: 'https://github.com/ServerVpss/CentralDark/actions/runs/47233930247'
      },
      {
        title: 'Build e compilação',
        desc: 'Artefatos e resultados do componente.',
        icon: 'terminal',
        tag: 'Build',
        target: 'forja',
        url: ''
      },
      {
        title: 'Teste funcional',
        desc: 'Cadeias ponta a ponta e contraprovas.',
        icon: 'check',
        tag: 'Teste',
        target: 'forja:Validação',
        url: ''
      },
      {
        title: 'Readback',
        desc: 'SHA, versão e correspondência do runtime.',
        icon: 'search',
        tag: 'Verificação',
        target: 'sistema',
        url: ''
      }
    ]
  },
  'obsidian|Notas locais': {
    mode: 'docs',
    heading: 'Notas e conhecimento',
    subtitle: 'Lembranças, aprendizados, receitas e referências.',
    items: [
      {
        title: 'Aprendizados',
        desc: 'Lições operacionais e descobertas comprovadas.',
        icon: 'book',
        tag: 'Memória',
        target: '',
        url: 'https://github.com/ServerVpss/CentralDark/blob/main/CentralDark-Core/docs/CONSCIENCIA/APRENDIZADOS.md'
      },
      {
        title: 'Lembranças',
        desc: 'Índice de continuidade e decisões.',
        icon: 'gem',
        tag: 'Memória',
        target: '',
        url: 'https://github.com/ServerVpss/CentralDark/blob/main/CentralDark-Core/docs/CONSCIENCIA/LEMBRANCAS/README.md'
      },
      {
        title: 'Receitas',
        desc: 'Métodos reaproveitáveis e casos de uso.',
        icon: 'layers',
        tag: 'Método',
        target: 'forja-regras',
        url: ''
      },
      {
        title: 'Checkpoint / HUD',
        desc: 'Estado da missão, recibos e próximo passo.',
        icon: 'target',
        tag: 'Continuidade',
        target: '',
        url: 'https://github.com/ServerVpss/CentralDark/pull/1977'
      },
      {
        title: 'Arquitetura',
        desc: 'Mapa dos componentes e dependências.',
        icon: 'network',
        tag: 'Referência',
        target: 'arquitetura',
        url: ''
      },
      {
        title: 'Design System',
        desc: 'Identidade visual e componentes.',
        icon: 'palette',
        tag: 'Referência',
        target: 'design',
        url: ''
      }
    ]
  },
  'obsidian|Referências': {
    mode: 'docs',
    heading: 'Fontes e referências',
    subtitle: 'Lembranças, aprendizados, receitas e referências.',
    items: [
      {
        title: 'CENTRALDARK_AI_BOOT.yaml',
        desc: 'Entrada obrigatória e mapa dos owners.',
        icon: 'file',
        tag: 'BOOT',
        target: '',
        url: 'https://github.com/ServerVpss/CentralDark/blob/main/CentralDark-Core/CENTRALDARK_AI_BOOT.yaml'
      },
      {
        title: 'LEIA-ME-IA.md',
        desc: 'Ordem de leitura, intenção e continuidade.',
        icon: 'book',
        tag: 'Entrada',
        target: '',
        url: 'https://github.com/ServerVpss/CentralDark/blob/main/CentralDark-Core/LEIA-ME-IA.md'
      },
      {
        title: 'RULES.md',
        desc: 'Execução direta, download mínimo e faxina.',
        icon: 'shield',
        tag: 'Regras',
        target: '',
        url: 'https://github.com/ServerVpss/CentralDark/blob/main/CentralDark-Core/RULES.md'
      },
      {
        title: 'AGENTS.md',
        desc: 'Contratos dos agentes e rastro operacional.',
        icon: 'bot',
        tag: 'Agentes',
        target: '',
        url: 'https://github.com/ServerVpss/CentralDark/blob/main/CentralDark-Core/AGENTS.md'
      },
      {
        title: 'Skill Mãe',
        desc: 'Método operacional e receitas reutilizáveis.',
        icon: 'layers',
        tag: 'Método',
        target: '',
        url: 'https://github.com/ServerVpss/CentralDark/blob/main/CentralDark-Core/.agents/skills/centraldark-operational-method/SKILL.md'
      },
      {
        title: 'Design System',
        desc: 'Identidade visual, tokens e temas oficiais.',
        icon: 'palette',
        tag: 'Visual',
        target: '',
        url: 'https://github.com/ServerVpss/CentralDark/blob/main/CentralDark-Core/docs/CONSCIENCIA/ARQUITETURA/DESIGN-SISTEMA.md'
      },
      {
        title: 'SOUL-SOL.md',
        desc: 'Identidade e continuidade da coordenação.',
        icon: 'sparkles',
        tag: 'Identidade',
        target: '',
        url: 'https://github.com/ServerVpss/CentralDark/blob/main/CentralDark-Core/docs/CONSCIENCIA/01-IDENTIDADE-E-REGRAS/SOUL-SOL.md'
      }
    ]
  },
  'design|Tokens': {
    mode: 'style',
    heading: 'Tokens',
    subtitle: 'Temas, tokens e componentes compartilhados.',
    items: [
      {
        title: 'Cards',
        desc: 'Superfícies, bordas e hierarquia de informação.',
        icon: 'dashboard',
        tag: 'Componente',
        target: '',
        url: ''
      },
      {
        title: 'Botões',
        desc: 'Ações primárias, secundárias e discretas.',
        icon: 'mouse',
        tag: 'Componente',
        target: '',
        url: ''
      },
      {
        title: 'Campos e busca',
        desc: 'Entradas, filtros e formulários.',
        icon: 'search',
        tag: 'Componente',
        target: '',
        url: ''
      },
      {
        title: 'Tabelas',
        desc: 'Listagens, densidade e seleção.',
        icon: 'table',
        tag: 'Componente',
        target: '',
        url: ''
      },
      {
        title: 'Diálogos',
        desc: 'Detalhes, confirmação e fechamento.',
        icon: 'panels',
        tag: 'Componente',
        target: '',
        url: ''
      },
      {
        title: 'Ícones e ROV',
        desc: 'Identidade visual e sinalização.',
        icon: 'eye',
        tag: 'Identidade',
        target: '',
        url: ''
      },
      {
        title: 'Estados semânticos',
        desc: 'Informação, atenção e resultado.',
        icon: 'activity',
        tag: 'Sinalização',
        target: '',
        url: ''
      },
      {
        title: 'Navegação',
        desc: 'Menus, abas e atalhos.',
        icon: 'layers',
        tag: 'Componente',
        target: '',
        url: ''
      }
    ]
  },
  'design|Temas globais': {
    mode: 'style',
    heading: 'Temas globais',
    subtitle: 'Temas, tokens e componentes compartilhados.',
    items: [
      {
        title: 'Cards',
        desc: 'Superfícies, bordas e hierarquia de informação.',
        icon: 'dashboard',
        tag: 'Componente',
        target: '',
        url: ''
      },
      {
        title: 'Botões',
        desc: 'Ações primárias, secundárias e discretas.',
        icon: 'mouse',
        tag: 'Componente',
        target: '',
        url: ''
      },
      {
        title: 'Campos e busca',
        desc: 'Entradas, filtros e formulários.',
        icon: 'search',
        tag: 'Componente',
        target: '',
        url: ''
      },
      {
        title: 'Tabelas',
        desc: 'Listagens, densidade e seleção.',
        icon: 'table',
        tag: 'Componente',
        target: '',
        url: ''
      },
      {
        title: 'Diálogos',
        desc: 'Detalhes, confirmação e fechamento.',
        icon: 'panels',
        tag: 'Componente',
        target: '',
        url: ''
      },
      {
        title: 'Ícones e ROV',
        desc: 'Identidade visual e sinalização.',
        icon: 'eye',
        tag: 'Identidade',
        target: '',
        url: ''
      },
      {
        title: 'Estados semânticos',
        desc: 'Informação, atenção e resultado.',
        icon: 'activity',
        tag: 'Sinalização',
        target: '',
        url: ''
      },
      {
        title: 'Navegação',
        desc: 'Menus, abas e atalhos.',
        icon: 'layers',
        tag: 'Componente',
        target: '',
        url: ''
      }
    ]
  },
  'design|Biblioteca': {
    mode: 'style',
    heading: 'Biblioteca',
    subtitle: 'Temas, tokens e componentes compartilhados.',
    items: [
      {
        title: 'Cards',
        desc: 'Superfícies, bordas e hierarquia de informação.',
        icon: 'dashboard',
        tag: 'Componente',
        target: '',
        url: ''
      },
      {
        title: 'Botões',
        desc: 'Ações primárias, secundárias e discretas.',
        icon: 'mouse',
        tag: 'Componente',
        target: '',
        url: ''
      },
      {
        title: 'Campos e busca',
        desc: 'Entradas, filtros e formulários.',
        icon: 'search',
        tag: 'Componente',
        target: '',
        url: ''
      },
      {
        title: 'Tabelas',
        desc: 'Listagens, densidade e seleção.',
        icon: 'table',
        tag: 'Componente',
        target: '',
        url: ''
      },
      {
        title: 'Diálogos',
        desc: 'Detalhes, confirmação e fechamento.',
        icon: 'panels',
        tag: 'Componente',
        target: '',
        url: ''
      },
      {
        title: 'Ícones e ROV',
        desc: 'Identidade visual e sinalização.',
        icon: 'eye',
        tag: 'Identidade',
        target: '',
        url: ''
      },
      {
        title: 'Estados semânticos',
        desc: 'Informação, atenção e resultado.',
        icon: 'activity',
        tag: 'Sinalização',
        target: '',
        url: ''
      },
      {
        title: 'Navegação',
        desc: 'Menus, abas e atalhos.',
        icon: 'layers',
        tag: 'Componente',
        target: '',
        url: ''
      }
    ]
  },
  'design|Marketplace': {
    mode: 'style',
    heading: 'Marketplace',
    subtitle: 'Temas, tokens e componentes compartilhados.',
    items: [
      {
        title: 'Cards',
        desc: 'Superfícies, bordas e hierarquia de informação.',
        icon: 'dashboard',
        tag: 'Componente',
        target: '',
        url: ''
      },
      {
        title: 'Botões',
        desc: 'Ações primárias, secundárias e discretas.',
        icon: 'mouse',
        tag: 'Componente',
        target: '',
        url: ''
      },
      {
        title: 'Campos e busca',
        desc: 'Entradas, filtros e formulários.',
        icon: 'search',
        tag: 'Componente',
        target: '',
        url: ''
      },
      {
        title: 'Tabelas',
        desc: 'Listagens, densidade e seleção.',
        icon: 'table',
        tag: 'Componente',
        target: '',
        url: ''
      },
      {
        title: 'Diálogos',
        desc: 'Detalhes, confirmação e fechamento.',
        icon: 'panels',
        tag: 'Componente',
        target: '',
        url: ''
      },
      {
        title: 'Ícones e ROV',
        desc: 'Identidade visual e sinalização.',
        icon: 'eye',
        tag: 'Identidade',
        target: '',
        url: ''
      },
      {
        title: 'Estados semânticos',
        desc: 'Informação, atenção e resultado.',
        icon: 'activity',
        tag: 'Sinalização',
        target: '',
        url: ''
      },
      {
        title: 'Navegação',
        desc: 'Menus, abas e atalhos.',
        icon: 'layers',
        tag: 'Componente',
        target: '',
        url: ''
      }
    ]
  },
  'design|Superfícies': {
    mode: 'catalog',
    heading: 'Superfícies',
    subtitle: 'Temas, tokens e componentes compartilhados.',
    items: [
      {
        title: 'Desktop',
        desc: 'CentralDark OS e Agente Remoto.',
        icon: 'monitor',
        tag: 'Superfície',
        target: 'downloads',
        url: ''
      },
      {
        title: 'CLI Hermes',
        desc: 'Comandos, metas e execução.',
        icon: 'terminal',
        tag: 'Superfície',
        target: 'hermes',
        url: ''
      },
      {
        title: 'Cockpit Web',
        desc: 'Administração e observabilidade.',
        icon: 'dashboard',
        tag: 'Superfície',
        target: 'geral',
        url: ''
      },
      {
        title: 'Gateway',
        desc: 'Orquestração e entrada de operações.',
        icon: 'hub',
        tag: 'Núcleo',
        target: 'admin:Integração HUB',
        url: ''
      },
      {
        title: 'MCP CentralDark',
        desc: 'Ferramentas e contratos de protocolo.',
        icon: 'network',
        tag: 'Núcleo',
        target: 'admin:Catálogo MCP',
        url: ''
      },
      {
        title: 'Forja',
        desc: 'Construção e verificação.',
        icon: 'hammer',
        tag: 'Execução',
        target: 'forja',
        url: ''
      },
      {
        title: 'Contabo',
        desc: 'Serviços e runtime central.',
        icon: 'server',
        tag: 'Infraestrutura',
        target: 'sistema',
        url: ''
      },
      {
        title: 'Supabase',
        desc: 'Identidade e persistência.',
        icon: 'database',
        tag: 'Infraestrutura',
        target: 'admin/contas',
        url: ''
      }
    ]
  },
  'design|Auditoria': {
    mode: 'records',
    heading: 'Auditoria',
    subtitle: 'Temas, tokens e componentes compartilhados.',
    items: [
      {
        title: 'HUD #1977',
        desc: 'Rastro operacional e continuidade das missões.',
        icon: 'file',
        tag: 'HUD',
        target: '',
        url: 'https://github.com/ServerVpss/CentralDark/pull/1977'
      },
      {
        title: 'Renomeação DesktopCommanderMCP',
        desc: 'Referência do commit f65c8c21438e.',
        icon: 'git',
        tag: 'Commit',
        target: '',
        url: 'https://github.com/ServerVpss/CentralDark/commit/f65c8c21438e443bff39314475d9cfd45da8e600'
      },
      {
        title: 'Cloudflare Pages',
        desc: 'Workflow de publicação registrado.',
        icon: 'cloud',
        tag: 'Workflow',
        target: '',
        url: 'https://github.com/ServerVpss/CentralDark/actions/runs/47233930247'
      },
      {
        title: 'Build e compilação',
        desc: 'Artefatos e resultados do componente.',
        icon: 'terminal',
        tag: 'Build',
        target: 'forja',
        url: ''
      },
      {
        title: 'Teste funcional',
        desc: 'Cadeias ponta a ponta e contraprovas.',
        icon: 'check',
        tag: 'Teste',
        target: 'forja:Validação',
        url: ''
      },
      {
        title: 'Readback',
        desc: 'SHA, versão e correspondência do runtime.',
        icon: 'search',
        tag: 'Verificação',
        target: 'sistema',
        url: ''
      }
    ]
  },
  'design|DOM Vivo': {
    mode: 'style',
    heading: 'DOM Vivo',
    subtitle: 'Temas, tokens e componentes compartilhados.',
    items: [
      {
        title: 'Cards',
        desc: 'Superfícies, bordas e hierarquia de informação.',
        icon: 'dashboard',
        tag: 'Componente',
        target: '',
        url: ''
      },
      {
        title: 'Botões',
        desc: 'Ações primárias, secundárias e discretas.',
        icon: 'mouse',
        tag: 'Componente',
        target: '',
        url: ''
      },
      {
        title: 'Campos e busca',
        desc: 'Entradas, filtros e formulários.',
        icon: 'search',
        tag: 'Componente',
        target: '',
        url: ''
      },
      {
        title: 'Tabelas',
        desc: 'Listagens, densidade e seleção.',
        icon: 'table',
        tag: 'Componente',
        target: '',
        url: ''
      },
      {
        title: 'Diálogos',
        desc: 'Detalhes, confirmação e fechamento.',
        icon: 'panels',
        tag: 'Componente',
        target: '',
        url: ''
      },
      {
        title: 'Ícones e ROV',
        desc: 'Identidade visual e sinalização.',
        icon: 'eye',
        tag: 'Identidade',
        target: '',
        url: ''
      },
      {
        title: 'Estados semânticos',
        desc: 'Informação, atenção e resultado.',
        icon: 'activity',
        tag: 'Sinalização',
        target: '',
        url: ''
      },
      {
        title: 'Navegação',
        desc: 'Menus, abas e atalhos.',
        icon: 'layers',
        tag: 'Componente',
        target: '',
        url: ''
      }
    ]
  }
}
