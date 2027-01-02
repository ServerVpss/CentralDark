<!-- CENTRALDARK_AI_DISCOVERY_V1
CANONICAL_AI_ENTRYPOINT=LEIA-ME-IA.md
PORTA_CANONICA_IA=LEIA-ME-IA.md
NETWORK_PORT_IS_NOT_AI_ENTRYPOINT=true
ON_!CALIBRAR_OR_#ACORDAR=READ_LEIA-ME-IA.md_FIRST
-->
<!-- CENTRALDARK_MAPA_VISUAL_SEMANTICO_20261119 -->
**🗺️ Mapa visual semântico — 19/11/2026:** Para o leitor: a Gramática SOL e o mapa dos emojis dão títulos compreensíveis, como 👉 O QUE FAZER AGORA. Logs e APIs mantêm NEXT_CURSOR literal; publicação não comprova consumo do runtime. Fonte de como formular: `docs/CONSCIENCIA/01-IDENTIDADE-E-REGRAS/SOL-GRAMATICA-DE-ENSINO.yml`; apresentação: `docs/CONSCIENCIA/PADRAO-RESPOSTA-SEGREDO-CHEFE.md`; símbolos: `docs/CONSCIENCIA/PADRAO-EMOJIS.md`. `UNKNOWN` não vira aprovação. Aplicar só as seções necessárias e preservar formatos técnicos.
<!-- /CENTRALDARK_MAPA_VISUAL_SEMANTICO_20261119 -->





<!-- FIX_POINT_7_CANONICAL_REFS_V1 -->
## 🔒 Referências internas — sem cabeçalho obrigatório na conversa

Gatilho único: **!CENTRALDARK** (alias **#CENTRALDARK**). O dono do ciclo é
**docs/ARQUITETURA/CENTRALDARK-TRIGGER-FABRIC/MASTER-CYCLE.yml**,
seção **fix_point_reference_pack**. Essa tag indexa as **sete fontes canônicas**
sem obrigar o CHEFE a repetir sete links em cada missão. O boot existente
**scripts/trigger-fabric/centraldark_full_trigger_boot.py** lê e verifica
hashes dos sete arquivos; depois consulta o conteúdo pertinente ao objetivo.
Não executa cegamente todas as fases e não confunde presença de arquivo com
compreensão ou prova de runtime.

HUD compacto do ciclo ativo: **🪬 CENTRALDARK — !MICHELIN ⭐⭐⭐**.
As estrelas desse título são **identidade visual, não estrelas conquistadas**.
Michelin de fato = avaliação pelo owner **RULES.md**, com receipts e mesmo SHA.
FIXED_POINT = verificação pelo owner **scripts/lupa/horn-reuse-fixed-point.mjs**,
não pelo cabeçalho. Mostrar os campos internos no HUD apenas quando solicitado; em conversa comum, explicar em linguagem natural.
Status desconhecido = UNKNOWN; sem conexão com o repositório, informar fonte
indisponível e nunca afirmar carregamento automático.

Atualização deste ponteiro: **2026-10-26T21:05:02Z**. Sem segundo router, HUD ou scheduler.
<!-- /FIX_POINT_7_CANONICAL_REFS_V1 -->

## 🔧 Política de entrega atual (CHEFE)

MARCACAO: CHEFE_DIRECT_MAIN_NO_CI_WAIT_20261026
Neste escopo, a CentralDark usa commit e push diretamente na main,
com testes locais pertinentes, readback SHA e receipt; sem aguardar CI
ou squash de PR. SSH direto na VPS quando estiver online; VPS indisponível
não bloqueia edição/versionamento na main. Os gates de PR/squash de
documentos legados são condicionais à trilha de PR — não ao fast path.
Owner: docs/ARQUITETURA/CENTRALDARK-TRIGGER-FABRIC/MASTER-CYCLE.yml
seção current_delivery_policy.



<!-- CENTRALDARK_LIVE_CONNECTION_CIRCUIT_20261026 -->
## 🪬 CentralDark — Circuito Vivo e Skill Mãe (26/10/2026)

**Contrato e receitas:** [CentralDark: Circuito Vivo, Conexões e Realtime](docs/ARQUITETURA/CENTRALDARK-CIRCUITO-VIVO-CONEXOES-20261026.md).
Este contrato vale para Claude, GPT/Codex, Gemini, Hermes e todos os agentes que trabalham na CentralDark. **README é o índice humano; LEIA-ME-IA é a entrada técnica existente; AGENTS, CLAUDE e a Skill Mãe apontam para o mesmo contrato sem duplicar arquitetura.** Documentos detalhados permanecem bibliotecas rastreáveis.

- Ordem de validação: **Cockpit → GitHub main → Casa/VPS → Supabase/Edge/API → retorno ao Cockpit**, com recibo e SHA.
- API de cada conector mantém owner, autenticação, destino, rota e inventário. **Screenpipe nativo na porta 3030**, Cockpit Casa na 8080; rota de produto api/screenpipe é alvo até implantação autenticada e prova.
- **Realtime** só representa evento realmente emitido. Novo **Feed Vivo** está no Sync Center, lendo os ledgers existentes agent_events e hub_mission_events (com RLS), sem promover conexão WebSocket a execução concluída.
- **SSH bidirecional** é testado por ida e volta; VM nova segue a mesma receita e inventaria dependências, sem clonar chaves ou abrir roteador paralelo.
- **Quatro janelas/monitores**: inventário físico por Skill Mãe; WinDisc/desktop virtual => UNKNOWN. Teste opcional Identificar usa função nativa do Windows somente em sessão física e via executor autorizado.
- Mudou: anotar por quê, por quê não outra forma, owner, contrato, timestamp UTC, estado real, última compilação/prova e NEXT_CURSOR. Publicar por owner da Forja existente; **COMMIT != DEPLOYED**.

**Regra de atualização deste índice:** registrar o SHA real do commit/receipt; o estado de outubro é histórico e não descreve automaticamente os runtimes atuais.
<!-- /CENTRALDARK_LIVE_CONNECTION_CIRCUIT_20261026 -->

# 🪬 CentralDark — Hermes nativo

**Lei da Subtração — 23/12/2026 (PR #2319):** por ordem expressa do CHEFE, com cópia anterior preservada pelo responsável, a aplicação Web React/Vite da raiz do Core (`src/`) foi aposentada integralmente, incluindo as duas árvores de TelePainel, CRM, Financeiro, WhatsApp e painel Hermes antigo. Seus build, inicialização, rotas e receitas exclusivas não são owners ativos. O motor e Desktop Hermes nativos, a landing Instinto Superior existente, MCP Core, OmniRoute, Composio, OpenCode, Telegram e os demais módulos autorizados permanecem. Não recriar o frontend aposentado para satisfazer links, testes ou projeções históricos. Referências antigas abaixo são históricas, não ordem de instalação, reativação ou deploy. Banco, credenciais e serviços externos não foram alterados.

> **Para agentes e motores:** a única porta de boot da IA é [`LEIA-ME-IA.md`](LEIA-ME-IA.md), com `AGENTS.md` e os contratos da `main`. Este README organiza a identidade do produto; **não substitui os contratos operacionais**.

<!-- CENTRALDARK_VISUAL_README_POINTER_20261124 -->
### 🎨 Modernidade visual herdada — onde consultar

**Toda interface CentralDark**, inclusive instalador, atualizador externo, janelas auxiliares, login e futuros projetos, deve **herdar o tema ativo e os componentes já aprovados**, sem criar outro sistema visual nem alterar as funções por estética.

- **Lei / Design System canônico:** [Design System — Sistema 3D Tátil e temas oficiais](docs/CONSCIENCIA/ARQUITETURA/DESIGN-SISTEMA.md).
- **Método que as IAs seguem:** [Visual Design Method](.agents/skills/visual-design-method/SKILL.md).
- **Entrada técnica do agente:** [LEIA-ME-IA](LEIA-ME-IA.md); para o desktop, consultar também o [DESIGN.md da aplicação](../apps/desktop/DESIGN.md).

**Este README é só o mapa:** o contrato e os tokens permanecem em seus owners; ler o documento não comprova que o conector, a janela instalada ou o runtime aplicou a regra. Exigir prova de build, render e comportamento.
<!-- /CENTRALDARK_VISUAL_README_POINTER_20261124 -->



**Corte complementar — 23/12/2026:** `tmp-hub-refactor`, `MODULES`, `WSL`, `EMERGENCIA`, `Remote-Tray`, `.lovable` e `_archive` da raiz do Core aposentados por ordem do CHEFE; histórico preservado no Git. Os scripts exclusivos de sincronização do frontend aposentado também foram retirados. O conhecimento de segurança permanece no contrato MCP; notificações permanecem no owner `docs/NOTIFY`. Não restaurar pastas antigas para satisfazer referências históricas.

**Corte da raiz — 23/12/2026:** 26 arquivos avulsos aposentados; inventário 71 − 26 = 45. Consultar `ROOT-FILE-REGISTRY.json` e `ROOT-FILE-REGISTRY.md` para os arquivos remanescentes. O frontend antigo e as receitas de Bolt/Lovable não devem ser reconstruídos. Histórico no Git.

## Navegação operacional — Casa, Forja 1, GitHub e VPS

> **Raiz descoberta em cada runtime, não por letra de disco.** Identificar a localização real do checkout, validar `git rev-parse --show-toplevel`, o remote Git, o HEAD e o owner consumidor. Histórico físico anterior pertence aos receipts datados; não define o caminho CURRENT da Casa, Hostinger, VM ou VPS. Presença de arquivo ≠ execução, skill carregada ou sync comprovado.

### Por onde uma IA deve começar

| Ordem | Fonte | Por quê |
|---|---|---|
| 1 | [`LEIA-ME-IA.md`](LEIA-ME-IA.md) e [`AGENTS.md`](AGENTS.md) | Boot, autoridade, intenção e segurança. |
| 2 | [Método operacional](.agents/skills/centraldark-operational-method/SKILL.md) | Owner, execução, evidência, contraprova e continuidade. |
| 3 | [Kimetsu](.agents/skills/kimetsu-brainstorm/SKILL.md) | Classificação e técnica antes de agir. |
| 4 | [Hermes](.agents/skills/autonomous-ai-agents/hermes-agent/SKILL.md) e [delegação tipada](.agents/skills/autonomous-ai-agents/hermes-agent/references/centraldark-delegacao-tipado.json) | Reutilizar executor e procedimentos. |
| 5 | [Skill Synchronization](.agents/skills/skill-synchronization/SKILL.md) | Skills opt-in, locks, hashes, proteção contra drift. |
| 6 | [Arquitetura](docs/ARQUITETURA/) e [Memória](docs/CONSCIENCIA/) | Conhecimento, decisões, histórico e receipts. |

**ONE_SYSTEM_ONLY · REUSE_BEFORE_CREATE · ONE_WRITER_PER_SCOPE.** Não duplicar Hermes, MCP, gateway, cockpit, skill-mãe, catálogo ou sincronizador.

### Estrutura versionada (relativa à raiz Git do checkout verificado)

```text
<ROOT_GIT_VALIDADO>/
├── README.md                             # Índice humano
├── LEIA-ME-IA.md                         # Porta técnica de entrada
├── AGENTS.md                             # Contrato dos agentes
├── .agents/skills/
│   ├── centraldark-operational-method/   # Skill Mãe
│   ├── kimetsu-brainstorm/
│   ├── skill-synchronization/
│   └── autonomous-ai-agents/hermes-agent/
├── apps/
│   ├── instinto-superior/                # Cockpit
│   └── modulos/
│       ├── HERMES-CORE/
│       └── mcp/
├── docs/
│   ├── ARQUITETURA/
│   ├── BRAIN/
│   ├── CONSCIENCIA/
│   └── HUD/
├── scripts/
│   ├── casa/
│   └── vps/
├── infra/
└── tests/
```

**Não é mapa de unidades físicas.** Para localizar Obsidian, WSL, backups, perfis e instalações, consultar o owner pertinente no ambiente de destino e obter readback. Não assumir que o diretório do checkout contém todos os dados locais.

Índice **selecionado e verificado**; outras pastas, backups, caches, dados privados e segredos existem, mas não são automaticamente publicáveis ou sincronizáveis.

**Decisão vigente do CHEFE (16/12/2026):** openKylin WSL2 da Casa foi aposentado e removido definitivamente. Não iniciar, reinstalar ou restaurar essa distribuição por referências antigas. O Linux local próprio da CentralDark (base Ubuntu 24.04 LTS, família `CentralDark-Minimal`) deve ser integrado ao instalador existente e ao Harness, conforme necessidade: terminal interno ou aplicações/interface gráfica integrada quando homologada, sem exigir desktop Linux completo. Windows continua superfície nativa; Linux local é opcional para perfis que não o necessitem. Na medição pós-exclusão, `CentralDark-Minimal-Clean` (padrão WSL), `CentralDark-Minimal` e `docker-desktop` estavam registrados e parados. Resolver a distribuição e o owner reais antes de executar; não iniciar automaticamente nem presumir equivalência dos dois Minimal. A embalagem do instalador, o uso visual e a paridade funcional ainda exigem prova. Trabalhos Linux podem usar o workspace autorizado do Hermes na Contabo, em bancada isolada, sem alterar produção. Sem novo instalador, Harness, motor ou serviço paralelo. [Recibo da decisão e exclusão](https://github.com/ServerVpss/CentralDark/pull/2199#issuecomment-7770590742).

### Fluxo operacional: Casa ↔ GitHub ↔ VPS

```text
CHEFE / Windows — autoridade e aceite
         ↕
DEV CASA / Linux próprio opcional — raiz medida no ambiente autorizado ↔ Obsidian / BRAIN
         │ HERMES-CORE + scripts tipados + MCP
         │ POMBO/checksum, testes, receipts, contraprova
         ▼ somente o delta aprovado
Git/GitHub main — CRISTAL (código, documentos, aprendizados)
         ↕ sync por owner, validado em cada sentido
CONTABO / Linux — mesmas receitas, readback no destino autorizado
```

**Objetivo:** sync automático bidirecional disciplinado, não cópia indiscriminada. Obsidian guarda memória editável da Casa; GitHub mantém cristal versionado após aceite; a VPS executa o que foi efetivamente promovido. Alterações conflitantes conservam ambos os lados; não publicar brutos privados, segredos ou tokens. Checksum prova identidade de bytes; resultado real exige contraprova. A presença dos scripts abaixo **não prova que o sync E2E está rodando agora**.

| Função | Owner existente |
|---|---|
| Golden Capsule / Casa e VPS | [Matriz bidirecional](docs/ARQUITETURA/CENTRALDARK-INSTINTO-SUPERIOR-OS/CENTRALDARK-MATRIZ-BIDIRECIONAL-GOLDEN-CAPSULE.md) |
| Obsidian ↔ BRAIN | [Contrato](docs/ARQUITETURA/HERMES-CASA-OBSIDIAN-SYNC.md) · [script](scripts/casa/sync-hermes-obsidian.ps1) |
| Skills da main ↔ Hermes runtime | [Skill sync](.agents/skills/skill-synchronization/SKILL.md) · [script](scripts/skill-sync-check.sh) |
| VPS ↔ `origin/main` | [Auto-sync VPS](scripts/vps/auto-sync-main.sh) |
| POMBO com checksum / rastro | [Verificador](scripts/verify_pombo_evolution.py) · [Lei do Rastro](docs/ARQUITETURA/CENTRALDARK-TRIGGER-FABRIC/RASTRO.md) |
| Executor tipado | [HERMES-CORE](apps/modulos/HERMES-CORE/) · [delegação tipada](.agents/skills/autonomous-ai-agents/hermes-agent/references/centraldark-delegacao-tipado.json) |

`SOURCE_PRESENT != RUNNING` · `SYNCED != LOADED` · `COMMIT != DEPLOY` · `UNKNOWN != PASS`.

### Pacote de skills e referência em português

- **Nosso pacote:** [Skill Mãe](.agents/skills/centraldark-operational-method/), localizada por caminho relativo à raiz Git validada, junto com Kimetsu e o owner de sincronização.
- **Complemento externo:** [Hermes Brasil](https://github.com/Hermes-brasil/hermes-brasil) contém `skills/`, `guides/`, README e CONTRIBUTING em português. É fonte de estudo; não substitui o Hermes ou o método da CentralDark.
- **Ciclo de qualquer agente:** boot → intenção → descoberta do owner → estado vivo → menor delta → testes → recibo/contraprova → aceite quando promover → readback Casa/GitHub/VPS.

---

## 🏛️ Mapa de responsabilidades — Instinto Superior primeiro

```text
👑 CHEFE — intenção
     │
     ▼
🪬 INSTINTO SUPERIOR — Admin CentralDark
     ├── 🤖 Hermes: executor original / Loop Mestre / NEXT_CURSOR
     ├── 🧠 CentralDarkBot: interface de agentes e modelos (fork OpenBot; integração pendente)
     ├── 🔐 Contas / Conexões: Hub e OAuth Broker existentes
     ├── 🔌 MCP CentralDark / Omni Router / APIs
     └── 🧿 HUD / Auditoria / Reality Judge

🌐 PORTAL DE MÓDULOS — site dos produtos
     ├── 📟 TelePainel: consultas pelo bot Telegram
     ├── 💬 WhatsApp
     ├── 👥 CRM
     └── 💳 Financeiro
```

**Lei:** `REUSE_BEFORE_CREATE=true`; `ONE_SYSTEM_ONLY=true`; `ONE_WRITER_PER_SCOPE=true`. **Retirar interface antiga não significa apagar serviço, OAuth, banco, sessão, conta ou callback.** Não criar outro gateway/owner para obter o mesmo resultado.

## 🌐 Endereços, código-fonte e realidade observada (11/10/2026)

| Superfície | Responsabilidade / owner | Última medição, sem falso verde |
|---|---|---|
| [admin.centralldark.com](https://admin.centralldark.com/) | **Instinto Superior** — `apps/instinto-superior/`; SSR da VPS em `127.0.0.1:25812`, serviço `centraldark-instinto-superior-web.service` | **PUBLICADO**: `/`, `/auth`, `/cockpit`, `/sala-controle` retornaram HTTP 200. Serviço systemd `active/enabled`; login real **UNKNOWN**. |
| Admin `/health`, `/mcp`, `/tools.json`, `/admin/mcp*` | Compatibilidade MCP existente → `127.0.0.1:9100` pelo Caddy | `/health` retornou **200**; não significa que todas as tools foram testadas. |
| [centralldark.com](https://centralldark.com/) | **Portal de Módulos** — `src/paginas/portal-publico/pages/LandingCentralDark.tsx`, `Portal.tsx` | **REPUBLICAÇÃO PENDENTE**: o domínio respondeu HTTP 200, mas ainda encaminhava à interface legada do AionUi; HTTP 200 não prova o Portal publicado. |
| `/portal`, `/telepainel/dashboard` | Catálogo de produtos e **TelePainel como módulo**, `src/app/rotas/rotas-telepainel.tsx`, `src/funcionalidades/telepainel/` | Código na `main`; publicação autenticada no domínio do Portal **ainda não medida**. |
| [CentralDarkBot](https://github.com/ServerVpss/CentralDarkBot) | Fork do OpenBot; interface de agentes via ACP, com Hermes como executor previsto | **FORK CONFIRMADO; WEB PRÓPRIA E INSTALAÇÃO AINDA NÃO PROVADAS**. Web oficial: `openbot.run/app`, com conta/host do OpenBot. Serviços históricos permanecem fora deste delta de UI. |
| Conexões e contas | Hermes e Composio; MCP Core para administração | Os antigos módulos de hub/OAuth foram retirados do candidato. Usar somente conectores autorizados e autenticação comprovada; bindings específicos permanecem pendentes. |
| OmniRoute oficial | `infra/easypanel/omniroute/` e `docs/ARQUITETURA/CENTRALDARK-OMNI-ROUTER.md` | Instalação e transporte privado registrados; inferência e MCP administrativo têm aceite separado. Não restaurar o roteador próprio. |

**Verdade da publicação:** o Admin já saiu da origem temporária Lovable e é servido **pela VPS**, com SSR local e Caddy. O build reproduzível do Instinto está na `main` no [commit `7f25ad2`](https://github.com/ServerVpss/CentralDark/commit/7f25ad2a6479d6de80858e345c878bb38b70b0d0) via `npm run build:vps`, corrigindo a dependência circular sem retirar CSRF. Verificar serviço, conteúdo, assets, autenticação e contraprova por rota: **`DOCUMENTED != EXECUTED` e `MERGED != DEPLOYED`**.

### 🧩 Repositórios sem duplicação

- **Fonte canônica:** [`ServerVpss/CentralDark@main`](https://github.com/ServerVpss/CentralDark) — arquitetura e owners vigentes.
- **Portal Lovable/Pivete:** [`ServerVpss/centraldark-central-de-m-dulos@pivete/dev`](https://github.com/ServerVpss/centraldark-central-de-m-dulos/tree/pivete/dev). Landing, Portal e arquivos centrais do TelePainel já foram confrontados por SHA com a `main`; trazer **somente deltas úteis**, não copiar o repositório inteiro.
- **Instinto Superior:** `apps/instinto-superior/`; gestão interna em `PainelAdminCentralDark.tsx` e `ConexoesCentralDark.tsx`.
- **TelePainel:** módulo do Portal, não o nome do ecossistema nem seu Admin. Preservar os contratos específicos de Telegram, UI e autenticação já existentes.

### ⭕ Auréola, método e continuidade

```text
👑 !CENTRALDARK → 🔗 !># INTERLIGADOS → ⭕ !AURÉOLA CANÔNICA
→ 🧿 #ACORDAR → 🎛️ !CALIBRAR → 🧭 !MULTIBÚSSOLA
→ 🔎 !META_LUPA → 🔄 !RECONCILIAR → OWNER EXISTENTE
→ MENOR DELTA → 🧪 TESTE → ⚖️ !CONTRAPROVA
→ ⚖️ REALIDADE → 🧾 !REGISTRA → NEXT_CURSOR → CONTINUAR
```

**Owners:** `docs/ARQUITETURA/CENTRALDARK-TRIGGER-FABRIC/TRIGGERS.yml`, `MASTER-CYCLE.yml`, `AUREOLA-BAHIA-BIBLICA.yml`, `HERMES-AUTOCONFIG-RUNTIME.yml`, `apps/modulos/HERMES-CORE/`. A Auréola mostra a rota e os versos como orientação humana, **não substitui logs, HEAD, gates nem runtime medido**. O Hermes é o executor existente; `NEXT_CURSOR` preserva continuidade, sem inventar outro executor.


### 🧿 Casa e missões do HUD — evidência histórica versus estado atual

Os caminhos físicos e hashes medidos em outubro de 2026 pertencem ao histórico, **não são bindings válidos por padrão**. Para preservar a proveniência, consultar o [receipt Corpo Único — T3](docs/CONSCIENCIA/RECEIPTS/2026-10-08-corpo-unico-hud-casa-main-reconciliation.md), o [contrato Obsidian/Casa](docs/ARQUITETURA/HERMES-CASA-OBSIDIAN-SYNC.md) e os receipts específicos da missão. **Este README não fixa letras de unidade ou raízes absolutas da Casa.**

- **Casa, HUD e launchers:** localizar o owner ativo e sua raiz efetiva no runtime; conferir arquivo, hash, processo consumidor e funcionamento. Consultar o [owner do HUD no Cockpit](apps/instinto-superior/src/components/central/HudDeterministico.tsx) e o [contrato de continuidade](docs/HUD/README.md). A [fonte HTML histórica](https://github.com/ServerVpss/CentralDark/blob/0f2b35f390a8f45330bd31a95aec355e1c58621c/docs/HUD/HUD.html) permanece no Git e no [inventário de migração](apps/instinto-superior/src/data/hud-migration.snapshot.json); `full_migration_proven=false`, sem presumir sincronização física ou paridade integral.
- **Obsidian e memória:** o owner prevê cofre privado e espelho em `docs/BRAIN/`, reconciliados por hashes e preservação de conflitos. Não presumir migração física concluída.
- **Perfis e backups:** preservar locais e segredos; nenhuma movimentação automática é autorizada pela leitura deste índice.
- **Admin e produtos:** verificar disponibilidade, autenticação e deploy no próprio destino, sem confundir código publicado, HTTP 200 e funcionalidade pronta.
- **VPS:** medir a árvore Git, alterações pendentes e o runtime efetivo antes de sincronizar ou promover qualquer deploy.

`SOURCE_UPDATED != RUNTIME_SYNCED` · `DEPLOYED != VERIFIED` · `UNKNOWN != PASS`. Os detalhes datados permanecem nos receipts e owners próprios, sem reescrever seus registros históricos.

## 🧪 Workflows e badges — sinais, não provas globais



[![⚙️ CentralDark Valida — determinístico](https://github.com/ServerVpss/CentralDark/actions/workflows/centraldark-validate.yml/badge.svg)](https://github.com/ServerVpss/CentralDark/actions/workflows/centraldark-validate.yml)
[![🤖 Dependabot — radar, compatibilidade e squash seguro](https://github.com/ServerVpss/CentralDark/actions/workflows/dependabot-auto-merge.yml/badge.svg?branch=main)](https://github.com/ServerVpss/CentralDark/actions/workflows/dependabot-auto-merge.yml)
[![🏷️ Status Badge Fabric](https://github.com/ServerVpss/CentralDark/actions/workflows/status-badge-fabric.yml/badge.svg?branch=main)](https://github.com/ServerVpss/CentralDark/actions/workflows/status-badge-fabric.yml)

➡️ [Matriz completa de badges de todos os workflows atuais e futuros](docs/STATUS-BADGES.md)

> **Badges vermelhos continuam visíveis.** Identificar workflow, resultado e SHA antes de corrigir. Não ocultar falha nem promover `queued/pending` a `PASS`.


<!-- CENTRALDARK_SECRET_MVP_POLICY_V1 -->
## 🔐 Secrets — regra global

Owner: `docs/GOVERNANCA/REGRA-SECRETS-E-VARIAVEIS.md`
Regra MVP consumida: `docs/GOVERNANCA/REGRA-MVP-SECRETS-SEM-FALSO-BLOQUEIO.md`

```text
SECRET_SEEN != BLOCKER
ASK_SANITIZED_COPY_BEFORE_WORK=false
DO_NOT_ECHO_SECRET_VALUE=true
DO_NOT_COMMIT_SECRET_VALUE=true
AUTHORIZED_RUNTIME_MAY_USE_SECRET=true
AUTHORIZED_VAULT_MAY_PRESERVE_SECRET=true
ACCIDENTAL_EXPOSURE_ACTION=ROTATE_POST_ONLINE
LOCAL_TOOL_DENIAL != GLOBAL_BLOCKER
BLOCKER_MUST_NAME_EXACT_TOOL_OR_LAYER=true
AUTHORIZED_ALTERNATE_ROUTE_BEFORE_HUMAN_BLOCKER=true
```

Texto legado conflitante perde para o owner canônico.
<!-- /CENTRALDARK_SECRET_MVP_POLICY_V1 -->


> ⚠️ **DESIGN EM RECONCILIAÇÃO — preservar owners e evitar recoloração automática**
>
> O design **Esmeralda / Sistema 3D Tátil** foi documentado como regra global no período TelePainel; a UI atual do Instinto Superior possui identidade própria, já publicada. Este README **não revoga o owner histórico de design** e **não autoriza recolorir o Instinto**. Manter os tokens existentes onde são usados e resolver a divergência com `docs/CONSCIENCIA/ARQUITETURA/DESIGN-SISTEMA.md` e o código visual do Instinto, antes de mexer na UI.

> 🎴 **PADRÃO OFICIAL DE NOTIFICAÇÃO TELEGRAM: Card Hermes v1.2**
>
> Toda ação relevante do sistema (deploy, migration, bug corrigido, nova feature, alerta) **DEVE** notificar no Telegram usando o Card Hermes v1.2 — bloco único `<pre>` monoespaçado, fundo preto, enviado pelo connector Telegram.

---

## 🔒 BOOT OBRIGATÓRIO — LUPA BAYESIANA

```text
META_LUPA_BOOT_REQUIRED: SIM
LUPA_USE_RECEIPT_REQUIRED: SIM
SKILL_PATH: .agents/skills/meta-lupa/SKILL.md
SKILL_REF: origin/main
SKILL_IDENTITY_FILE: .agents/skills/meta-lupa/AUTOLUPA_CANONICAL_SHA
```

A identidade vigente da skill é resolvida pelo arquivo canônico acima e validada contra o blob Git real. É proibido copiar um SHA fixo para este adaptador.

A skill `meta-lupa` deve ser carregada conforme o risco/contrato da missão. Sem prova obrigatória aplicável → `BOOT_BLOQUEADO`.

## 🚀 REGRA OBRIGATÓRIA — MICRO-DEPLOY POR PASS COMPROVADO

Toda IA, bot, Hermes, MCP, workflow, plugin ou executor autorizado deve herdar a regra canônica:

```text
CANONICAL_RULE=docs/CONSCIENCIA/01-IDENTIDADE-E-REGRAS/REGRA-MICRO-DEPLOY-CONTINUO-POR-PASS-COMPROVADO.md
TRIGGER_FABRIC_BINDING=docs/ARQUITETURA/CENTRALDARK-TRIGGER-FABRIC/MICRO-DEPLOY-CONTINUO-BINDING.yml
BOT_BINDING=apps/bot-telegram/CENTRALDARK-MANDATORY-RULES.yml
MEMORY_ANCHOR=docs/CONSCIENCIA/05-APRENDIZADOS/MICRO-DEPLOY-CONTINUO-POR-PASS-COMPROVADO.md

QUALQUER_PASS_COMPROVADO
→ MICRO_DEPLOY_DO_ESCOPO_AFETADO
→ HEALTH_OU_PROVA_RUNTIME
→ RECEIPT_PR_MAE
→ NEXT_TIK_TAK
```

Travas permanentes:

```text
PASS_VISUAL_BADGE_ONLY=false
ACTION_REQUIRED_IS_NOT_PASS=true
UNKNOWN_IS_NOT_PASS=true
LOCAL_PROOF_WITH_RUNTIME_SCOPE_REQUIRES_RUNTIME_PROOF=true
MERGED != DEPLOYED
DOCUMENTED != EXECUTED
REALIDADE_IS_JUDGE=true
```

Essa regra não autoriza restart global, segredo, force-push, blind reset ou deploy fora do escopo. Ela só obriga que o escopo com PASS comprovado avance com prova runtime/receipt quando aplicável.

## 🤖 BOOT UNIVERSAL — QUALQUER IA

Qualquer IA, agente, plugin ou hub que abrir este repositório deve começar por:

1. [`LEIA-ME-IA.md`](LEIA-ME-IA.md);
2. [`AGENTS.md`](AGENTS.md);
3. [`docs/ARQUITETURA/JARVIS-ORQUESTRACAO-DELTA-E-ESCRITOR-UNICO.md`](docs/ARQUITETURA/JARVIS-ORQUESTRACAO-DELTA-E-ESCRITOR-UNICO.md).

Identidade operacional obrigatória:

```text
SEGREDO/CHEFE = humano e autoridade final
SOL = coordenadora
HERMES = executor, preservação e continuidade
"pivete" regional = vocativo informal; não autoridade técnica
```

O método ativo é: leitores paralelos quando houver ganho, escritor único por escopo, mensagens em delta, histórico preservado e revisão independente quando aplicável. Ao iniciar trabalho técnico ou retomar contexto, a IA emite uma vez o recibo `CENTRALDARK_AI_BOOT` definido na porta universal.

---
> 📖 Especificação completa: [`docs/CONSCIENCIA/PADRAO-CARD-HERMES.md`](docs/CONSCIENCIA/PADRAO-CARD-HERMES.md)

---

## 🎨 Design legado documentado — Esmeralda (Sistema 3D Tátil)

> As instruções abaixo descrevem o sistema visual legado de módulos TelePainel/Hub. A aplicação indiscriminada desse estilo ao Instinto Superior está **em reconciliação com os owners de design**; não fazer migração visual sem medir a interface atual.

Apelido curto: **Esmeralda**. Nome técnico: **Sistema 3D Tátil**.
Inspiração: estilo app nativo (iOS/Android), com pegada Linear · Vercel · CLI tools.

### Identidade visual
- **Paleta**: tema *emerald* (verde esmeralda) como cor primária/accent.
- **Modo padrão**: **light** (claro). Dark theme totalmente suportado.
- **Fontes**: `Geist` (sans) + `Geist Mono` (mono). Nunca usar serif, nunca Inter/Poppins puro.
- **Bordas**: `rounded-xl` / `rounded-lg` em cards e botões.
- **Sensação tátil**: tudo que é clicável afunda 1px ao pressionar (`active:translate-y-[1px]`).

### Utilitários 3D globais (definidos em `src/index.css`)
Usar SEMPRE estes utilitários — nunca recriar sombras manualmente:

| Classe | Uso |
|---|---|
| `shadow-3d` | Sombra 3D padrão (botões/cards destacados) |
| `shadow-3d-soft` | Sombra 3D suave (cards normais, nav items ativos) |
| `shadow-3d-primary` | Sombra 3D na cor primária (CTAs verdes) |
| `shadow-3d-destructive` | Sombra 3D vermelha (ações perigosas) |
| `shadow-3d-pressed` | Estado "afundado" ao pressionar |
| `shadow-side-right` | Sombra lateral (Sidebar e painéis laterais) |

### Tokens semânticos (NUNCA hardcodar cores)
Sempre usar `hsl(var(--primary))`, `bg-card`, `text-foreground`, etc.
Proibido: `text-white`, `bg-black`, `bg-[#...]`, gradientes roxo/índigo genéricos.

### Regra de ouro
> **Nos componentes Esmeralda existentes, preservar os tokens e o contrato visual do próprio componente.**
> Nas telas Esmeralda, reutilizar `.card-premium`, `.nav-item`, `.btn-money`, `shadow-3d-*`; no Instinto Superior, preservar o visual já implementado.

---

## Projeto — fontes e destinos

- **Instinto Superior / Admin:** https://admin.centralldark.com
- **Portal de Módulos (destino):** https://centralldark.com — publicação ainda pendente na função de Portal.
- **Painel de status:** https://status.centralldark.com — consultar saúde separadamente.
- **GitHub canônico:** `ServerVpss/CentralDark@main`.
- **Checkout VPS:** descobrir a raiz Git no runtime autorizado; conferir remote, HEAD, árvore suja, workflows e processo consumidor. **Não pressupor sync automático.**

## 🔏 !RASTRO — LEI DO RASTRO (cadeado obrigatório · owner: `AGENTS.md`)

```text
RESPONSE_WITHOUT_TRACE=INVALID
EVERY_WRITE_CLAIM_TO_CHEFE_CARRIES=COMMIT_SHA+PATH+LINK+READBACK(remote_tip==local_sha)
EVERY_MEMORY_CLAIM_NAMES_WHERE=true
RECEIPTS_OWNER=repository
PR_MOTHER_ROLE=RETIRED
LEGACY_PR_MOTHERS=#1562,#1757
NO_NEW_PR_MOTHER=true
DIRECT_MAIN_MUTATION_REQUIRES_VERSIONED_RECEIPT_WHEN_MATERIAL=true
```

Vale para qualquer motor (Claude, ChatGPT, Codex, Gemini, Grok, Hermes, CI). Disse que gravou → mostra ID, caminho, link e prova de leitura de volta. PRs #1562 e #1757 são históricos; novos receipts pertencem ao repositório. O HUD CURRENT projeta, não substitui o rastro. Sem isso, não aconteceu.


> **Binding vigente (2026-10-04):** `PIVETE` não é papel técnico. `SOL=coordenação`; `HERMES=execução/preservação/continuidade`. Ocorrência operacional antiga deve ser normalizada automaticamente; texto histórico permanece como proveniência.
<!-- Temporary commit from Hermes at 2026-10-17T22:25:36.847708 -->


### Biblioteca de skills — subtração em 23/12/2026

A fonte canônica permanece em `.agents/skills/` (5.747 arquivos nesta revisão). O antigo espelho `skills/` do Core passou de 5.080 para 132 arquivos: 4.948 duplicatas exatas retiradas; os arquivos exclusivos e versões divergentes ficam para reconciliação própria. O sync canônico existente continua sendo o único owner. Não confundir com o `skills/` da raiz do monorepo Hermes.

A decisão posterior do CHEFE elimina também os 132 arquivos residuais do espelho `skills/` do Core (116 exclusivos e 16 variantes divergentes), preservados somente no histórico Git. Fonte única do Core: `.agents/skills/`; o `skills/` nativo da raiz Hermes permanece intacto.


**Convergência Hermes nativo — 23/12/2026:** o Core não espelha skills que o Hermes já fornece. Primeiro lote: 31 pacotes / 57 arquivos retirados de `.agents/skills/`, com conteúdo integral preservado no `skills/` ou `optional-skills/` nativo. Permanecem 5.690 arquivos no Core para classificação; variantes e pacotes mistos serão reconciliados antes de cortar partes necessárias. Usar instalação/carregamento nativos, sem segundo motor. Ver `docs/PENDENCIAS.md`, H.3, para inventário e owners. Não inferir instalação ou efeito em runtime.

## CD-CASCA-PLUGIN-20261230 - base oficial limpa e plugin independente (vigente)

**Estado comprovado em 30/12/2026, apos aceite explicito do CHEFE (13h07 Bahia).** O Admin usa a base oficial NousResearch/hermes-agent `4596b6bd3a1c8cf4a8da0d7a66d4fb112394d178` (arvore `53a1c74ffba214d3875ac4b033175143bc4332b1`), fixada e validada na bancada; nenhum arquivo rastreado do motor ou interface oficial foi modificado. O novo checkout preserva o Core como area propria e o plugin independente em `CentralDark-Core/apps/modulos/HERMES-CORE/plugins/centraldark-visual/`.

- Admin: Cloudflare -> Caddy TLS :2087 -> Webapp oficial :9119; Gateway :8642; MCP administrativo :9102. Dominios, dados, credenciais e portas preservados. HERMES_HOME permanece `/var/lib/hermes-native/data`. Caddy e hermes-native ativos; hermes-native habilitado no boot.
- A instalacao efetiva esta em `/var/lib/hermes-native/upstream-candidate.f373H4K3`, acessivel pelo caminho estavel `/var/lib/hermes-native/hermes-agent`; o nome historico da pasta nao significa ambiente de teste. O drop-in `CentralDark-Core/infra/systemd/hermes-native.service.d/92-official-release.conf` aponta para o executavel e o bundle oficiais. O antigo HMR Vite :5174 foi desligado, desabilitado e a unidade/destino foram retirados. O arquivo `CentralDark-Core/infra/caddy/admin.Caddyfile` confere byte a byte com o runtime.
- Plugin nativo instalado em `/var/lib/hermes-native/data/plugins/centraldark-visual`, metade visual materializada pelo mecanismo oficial em `desktop-plugins/centraldark-visual`; SHA256 do bundle `7833f2cb2e478b230989d6b9d71dd9511471e52b2b4d256f43f922f3b478fbbd`. O interruptor do Hermes Market desliga a Casca e restaura a barra oficial, preservando Kanban, mascote e motor nativos. Grupos agora abrem paginas de navegacao do SDK (aceite do CHEFE), nao flyouts antigos.
- Edicao: compilar somente o plugin e utilizar a paleta nativa **Reload desktop plugins**. O teste alterou temporariamente o titulo no bundle isolado, confirmou a recarga manual sem restart do motor e restaurou o arquivo original; recarga automatica em 12 s nao ocorreu. O fluxo nao depende de Vite customizado.
- Prova: 17/17 testes focais; ensaio OFF/ON/restart; producao /health, /api/status e /login 200; /api/auth/me, /api/sessions e /v1/models anonimos 401. Obsidian real com sessao persistente: client e backend vgit.4596b6b, seis grupos, cursor Ragnarok, Sala CPU/RAM/disco reais, Revisao Noturna com cabecalho aprovado e conversa existente aberta. Market ON -> OFF (somente barra oficial e Kanban) -> ON (seis grupos/cursor retornam). Config comparada antes/depois: somente plugins mudou; Webapp identica.
- Recuperacao: copia privada offline dos bancos/config e checkout anterior preservados em `/var/lib/hermes-native/rollback-casca-20261230-final`, fora da base ativa; nao restaurar bancos automaticamente. Nenhuma dependencia visual do codigo antigo em execucao.
- Atualizacao: rotina existente `.github/workflows/centraldark-hermes-upstream.yml` foi mantida com script/testes proprios em `CentralDark-Core/scripts/auto-sync/` (limites originais; 6 testes deterministas verificados). A MAIN oficial e movel: o snapshot testado e publicado fica fixado; novos commits oficiais exigem nova validacao, nao alteracao do motor para acomodar a Casca. Nao prometer recarga automatica nem merge de toda atualizacao sem teste.
- Escopo: credencial Nous Portal ja revogada antes da troca e aviso do Grafo Vivo 525 preexistente, nao alterados. Nenhuma inferencia real de modelo foi executada nesta missao. Grafo e MCP comercial nao foram migrados ou reiniciados.

Recibos históricos (nomes dos arquivos temporários): `cd-upstream-native-reload-proof.log` SHA256 6f83af05ccc6fe4af14474d2d8dc34f77c48d28af3c385d4c71c72cfc5a2c4b0; `cd-official-cutover-final-proof.log` SHA256 cdab4fac9aef6e9a38186bcef7be35ef12facc125fa6099972eadc7018c296f7; Caddy SHA256 4a108a8fc66e36e589fe957cc98f06db17c52d8836cab319c16f858cb050d2d8; systemd drop-in SHA256 72294b7c0a91da43fb8acf7817ec6af2edca203ecbed2aa256bf93400a652eb1. Rastro: `CentralDark-Core/apps/modulos/checkpoint/HERMES-CORE.md`.

As secoes CD-ADMIN-HMR anteriores registram historico e nao sao a configuracao atual.
