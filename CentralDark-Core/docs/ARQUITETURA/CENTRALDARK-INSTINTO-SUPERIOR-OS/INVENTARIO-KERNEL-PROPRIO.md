# CentralDark Instinto Superior — Inventário para OS Agêntico e Kernel Próprio

**Estado:** RASCUNHO / PROTÓTIPO FUTURO  
**Branch:** `prototype/centraldark-instinto-superior-os`  
**Base:** `main`  
**Regra:** `ONE_SYSTEM_ONLY=true` · `REUSE_BEFORE_CREATE=true` · `UNKNOWN != PASS` · `SOURCE != RUNTIME` · `DOCUMENTED != EXECUTED`

## Plano vigente recuperável — 2026-10-01

PLAN_STATUS=CANONICAL_DESIGN_BINDING_PENDING
PLAN_OWNER_REUSE=true
WEBUI_FIRST=true
SHARED_RENDERER_REQUIRED=true
MISSION_NE_OPERATIONAL_SYMPTOM=true

Esta seção recupera o plano registrado na PR-mãe [#1562, receita](https://github.com/ServerVpss/CentralDark/pull/1562#issuecomment-5929369580) e [delta de integração](https://github.com/ServerVpss/CentralDark/pull/1562#issuecomment-5929693556), confrontado com a intenção expressa nesta sessão. É o plano vigente do cockpit; as seções seguintes conservam o inventário histórico e a pesquisa de OS/kernel. Registrar o plano não comprova integração, deploy ou resposta de uma IA nativa.

A missão é desenvolver inteligência persistente com método, memória, owners e aprendizagem herdável. Reparar AnyDesk, Windows ou GUI é um ramo operacional dessa missão; um sintoma não substitui o rumo nem apaga o próximo cursor.

### Papéis e reaproveitamento

- CentralDark: identidade, memória, governança, owners e provas.
- openKylin: substrato; inventariar e testar IA/runtime/MCP já presentes antes de instalar outro motor. Resposta atual dessas capacidades: UNKNOWN até execução no alvo.
- AionUi: candidato reutilizável a cockpit; AionCore: candidato a backend/agent bus. TARGET/DONOR até binding e contraprova; não são integração já entregue.
- WebUI primeiro; Electron compartilha o renderer, os contratos e os dados. Reutilizar o pipeline upstream após medir compatibilidade; binário instalado é donor/contraprova, não fonte de implementação.
- `apps/modulos/WebUI`: donor legado. Extrair capacidade única; aposentar somente após ZERO_UNIQUE_CONSUMERS comprovado.
- **CentralDark-OS: produto único, local-first.** Casa/Forja é base operacional quando saudável; **VPS é cápsula/target remoto opcional**, para réplica/headless/continuidade conforme capacidades efetivamente instaladas. `VPS_OFFLINE != CENTRALDARK_OS_OFFLINE`; não depender da VPS para executar o que a Casa já consegue. `CRYSTALLIZE_WINNER_NOT_CLONE_DIRT`; `PULL_PROVEN_GOLD_NOT_HISTORICAL_TRASH`. Regra vigente em [JARVIS §6.0.A](../JARVIS-ORQUESTRACAO-DELTA-E-ESCRITOR-UNICO.md); os planos VPS dos capítulos históricos continuam identificando infraestrutura física.
- **#OBSERVACOES#** `@owner=docs/ARQUITETURA/CENTRALDARK-INSTINTO-SUPERIOR-OS/INVENTARIO-KERNEL-PROPRIO.md` `@doc_ref=docs/ARQUITETURA/JARVIS-ORQUESTRACAO-DELTA-E-ESCRITOR-UNICO.md` `@last_updated=2026-10-27T12:16:16.618Z` `@implementado=ajuste_de_contrato_documental` `@pendente=prova_runtime_da_capsula_offline_catchup`.
- Tailscale: espinha privada existente. AnyDesk, SSH e VNC: capacidades independentes do acesso híbrido; falha de uma rota não demonstra queda da máquina.

### Sequência e cursor

| Etapa | Entrega e contraprova | Estado |
|---|---|---|
| S0 INVENTORY | Medir fonte AionUi/AionCore, rotas, renderer e consumers; matriz superfície → owner → REUSE/RENAME/REBIND/EXTEND/HIDE/RETIRE; RECREATE exige gap provado | IN_PROGRESS |
| S1 BRANDING | Identidade CentralDark sem duplicar backend | PENDING |
| S2 LANDING_LOGIN | Preservar `apps/instinto-superior`; autenticação encaminha ao cockpit privado | PENDING |
| S3 NAVIGATION | Builder, Runtime, PRs, Evidence, VPS, Hub, Desktop, Voz, Drive e Automação com owners | PENDING |
| S4 EXISTING_CAPABILITIES | Reutilizar chats, Assistants, Teams, Agents, Models, Skills, Tools, Remote, System, arquivo e tarefas existentes | PENDING |
| S5 REAL_BINDINGS | Ordem: Runtime → PRs → Evidence → VPS → Hub → Desktop → Automação → Drive → Voz → Channels/Admin; dado ausente UNKNOWN, nunca mock verde | PENDING |
| S6 ELECTRON | Mesmo renderer e contratos da WebUI; provar empacotamento no alvo | PENDING |
| S7 HYBRID | Casa/GPU + VPS/headless com a mesma governança e transporte privado | PENDING |
| S8 PROOF | Para cada capacidade: owner, teste discriminante, contraprova, runtime quando aplicável e receipt | PENDING |

NEXT_CURSOR=S0_INVENTORY_AND_OWNER_BINDING

## S0 — inventory + owner binding medido em 2026-10-02

```text
S0_STATUS=IN_PROGRESS
CURRENT_MAIN_AT_MEASUREMENT=7b0ba9b748bd2269295ed7dcafbb8e9c9244fd44
CANONICAL_VISUAL_OWNER=apps/instinto-superior
AIONUI_SOURCE=UNKNOWN_NOT_MATERIALIZED_IN_CANONICAL_REPO_SEARCH
AIONCORE_SOURCE=UNKNOWN_NOT_MATERIALIZED_IN_CANONICAL_REPO_SEARCH
WEBUI_UNIQUE_CONSUMERS=UNKNOWN
LOCAL_RUNTIME_BINDING=Kylin_AI_Triton+KylinBot_as_capabilities_not_authority
PR_MOTHER_1562=RENDEZVOUS_LEDGER_NOT_WRITER
UNKNOWN_IS_NOT_PASS=true
```

| Superfície | Fonte medida | Owner canônico | Decisão S0 | Prova / contraprova |
|---|---|---|---|---|
| Instinto Superior visual | `apps/instinto-superior` | o próprio path no repo canônico | **REUSE + EXTEND** | README declara código visual canônico; TLC23 runtime gate também aponta `CANONICAL_VISUAL_OWNER=apps/instinto-superior`. Source provado; deploy do HEAD continua claim separado. |
| Bolt/Desktop renderer | `apps/modulos/Bolt/source` | Builder/Desktop owners existentes | **REUSE + REBIND** | source/package/build Electron existem; presença de source não prova instalador/runtime atual. |
| AionUi | somente referências documentais encontradas no repo canônico durante a busca S0 | owner de integração ainda não materializado | **UNKNOWN / MEASURE_BEFORE_BIND** | busca canônica encontrou referências em docs/receipts/mapa, mas nenhum source AionUi materializado foi identificado. Docs != source/runtime. |
| AionCore | somente referências documentais encontradas no repo canônico durante a busca S0 | owner de integração ainda não materializado | **UNKNOWN / MEASURE_BEFORE_BIND** | mesma fronteira de AionUi; agent bus não pode ser declarado integrado sem source/consumer/binding. |
| Hermes WebUI antiga | `apps/modulos/WebUI` | donor legado | **HIDE/RETIRE BLOQUEADO; extrair ouro primeiro** | owner histórico existe; `ZERO_UNIQUE_CONSUMERS` ainda não foi provado. Não retirar. |
| HERMES-CORE | `apps/modulos/HERMES-CORE` | core/agents existentes | **REUSE** | source físico presente; capabilities continuam subordinadas à SOUL/owners. |
| MCP | `apps/modulos/mcp` | MCP CentralDark | **REUSE + EXTEND quando gap real** | source físico e OpenAPI/tool surfaces existem; runtime health precisa ser medido no alvo quando claim for operacional. |
| Hub | `apps/modulos/hub` | Hub inventory/memória/eventos | **REUSE** | source físico presente e inventário canônico já indexa capabilities/aprendizados; source != runtime. |
| Kylin AI/Triton | runtime `CENTRALDARK-OS` | capability local do mesmo core | **REBIND** | live/ready 8000 e metrics 8002 provados; 8001 é gRPC; modelos nativos provados. Isso não cria segundo cérebro. |
| KylinBot | daemon + Unix socket no guest | agente/memória/gateway local | **REBIND** | `/health` Unix = 200 provado; provider/model chat ainda UNKNOWN. |
| AI CLI Runtime panel | PR #1742 / script read-only | adapter de observabilidade, não visual owner | **REUSE como donor/adaptor; promoção separada** | execução no guest sobreviveu à runtime sieve; PR segue draft e não é `main`. |

### Contraprova S0

```text
AION_DOC_REFERENCE != AION_SOURCE
AION_SOURCE_UNKNOWN != INTEGRATED
VISUAL_OWNER_SOURCE_PRESENT != DEPLOYED_HEAD
WEBUI_DONOR_PRESENT != SAFE_TO_RETIRE
RUNTIME_HEALTH_PARTIAL != FULL_COCKPIT_BOUND
PANEL_RUNTIME_PASS != CANONICAL_VISUAL_OWNER
PR_MOTHER_LEDGER != RUNTIME_WRITER
```

S0 não fecha enquanto `AionUi/AionCore source+consumers` e `WebUI unique consumers` permanecerem UNKNOWN.

```text
NEXT_CURSOR=S0_FIND_AION_SOURCE_AND_WEBUI_CONSUMERS_THEN_BIND_MINIMUM_DELTA
```


O cursor é de implementação do plano. Reparos já observados continuam com seu estado parcial e receita em `docs/CONSCIENCIA/05-SSH-VPS.md`; não convertem estas etapas em PASS. Autenticação de conta, serviço ativo e presença de MCP não equivalem a resposta operacional do agente.

### Matriz de owners existentes

| Superfície | Owner/capacidade a medir e reutilizar |
|---|---|
| Governança | `docs/CONSCIENCIA`, `AGENTS.md`, `LEIA-ME-IA.md` |
| Agents/Skills/Tools | `apps/modulos/HERMES-CORE`, `.agents/skills`, `apps/modulos/mcp` |
| Builder | Bolt e artifacts-builder aposentados; capacidade equivalente no Hermes a comprovar |
| Runtime | `apps/modulos/HERMES-CORE`, `apps/modulos/mcp`; observabilidade em runtime a comprovar |
| PRs | PR-mãe #1562, `.github/workflows` |
| Evidence | `apps/modulos/fixed-point-fabric`, `apps/modulos/graph-panel`, `docs/CONSCIENCIA` |
| VPS | `scripts`, `docs/CONSCIENCIA/05-SSH-VPS.md` |
| Hub | Hub e elite-gateway aposentados; integrações vigentes via `apps/modulos/mcp` a medir |
| Desktop | `scripts/remote-bridge`, `apps/modulos/segredo-agente-remoto`; contrato híbrido do mapa |
| Voz | `docs/CONSCIENCIA/PROGRAMAS/HUD-VOZ-CONSULTA-VISUALIZACAO-20260924.md` |
| Drive | Pivete-sync aposentado; owner de integração vigente ainda pendente de prova |
| Automação | `.github/workflows`, runtime Hermes; inventariar antes de criar jobs |
| Channels | `apps/bot-telegram` |
| Admin | `apps/instinto-superior/src/components/central/McpConsoleCentralDark.tsx`, `apps/instinto-superior/src/components/central/ObservabilidadeCentralDark.tsx`, `scripts/contas-admin` |
| Cockpit | `docs/CONSCIENCIA/COCKPIT-AVANCO.json` |
| Tempo | `central-horario` |

Paths existentes demonstram localização, não health. Cada card deve recuperar ação atual, prova, resultado e próximo passo. Multi-read/multi-think; um writer por escopo. O roteamento multi-conta foi integrado pela #1740 na main `18bfc7b`; isso demonstra promoção da fonte, não resposta runtime de cada conta/capacidade.

## 1. Intenção

Construir a linha de pesquisa e protótipo para o **CentralDark Instinto Superior** como sistema agêntico de presença dupla:

1. **CentralDark Desktop** — aplicativo empacotável que roda no Windows/macOS/Linux, usando a base existente.
2. **CentralDark OS Edition** — imagem bootável instalável em HD/SSD/notebook, inicialmente sobre substrato Linux/bootc/imutável.
3. **CentralDark Native Kernel** — trilha longa de kernel próprio, sem declarar runtime pronto antes de boot, drivers, rede, UI e update/rollback comprovados.

O objetivo não é copiar estado bruto de usuário nem chamar um app de OS. O objetivo é inventariar o que já existe, separar o que falta e impedir falso-verde.

## 2. Princípio de arquitetura

```text
UM CÉREBRO / DOIS TARGETS

CentralDark Core
  ├─ Desktop/App Target
  └─ OS Bootable Target

Kernel/Substrato é camada de execução.
CentralDark Core é contrato, política, memória, agentes, tools, receipts e Reality Judge.
```

Não criar V2/V3/V4. A versão OS deve reaproveitar o mesmo core, mesmos contratos, mesmos owners e mesmos receipts.

## 3. Inventário do que já existe

### 3.1 Core lógico e gates

| Setor | Evidência existente | Estado |
|---|---|---|
| TLC23 / Horn / Fixed Point | Método lógico canônico usado como gate | PROVADO CONCEITUALMENTE |
| Meta-Lupa | Owner de visão, interpretação e coerência | EXISTE |
| Multibússola | Eixos forward/reverse/round-trip/adversarial | EXISTE |
| Reality Judge | Regra de prova material | EXISTE |
| Claim Seals / Receipts | Amarra claim a prova, SHA e escopo | EXISTE |
| Master Cycle | Existe, mas pode divergir da cadeia universal completa | GAP DE BINDING |

### 3.2 Desktop / App / Electron

| Setor | Caminho/forma | Estado |
|---|---|---|
| Aplicação Desktop | `apps/modulos/Bolt/source` | EXISTE |
| Stack | Remix + React + Vite + Electron | EXISTE |
| Electron main/preload/renderer | `apps/modulos/Bolt/source/electron/*` | EXISTE |
| Build Windows | scripts `electron:build:win` / `centraldark:build:win` | EXISTE |
| Build Linux/macOS | scripts Electron correspondentes | EXISTE |
| Teste de contrato Desktop | `scripts/centraldark-desktop-contract.test.mjs` | EXISTE |
| Saída instalável | `dist/` / setup conforme build | RUNTIME A MEDIR |

### 3.3 Remote Tray / Remote Bridge

| Setor | Evidência/uso | Estado |
|---|---|---|
| Remote Desktop Commander | device auth, `/device/verify`, código, sessão persistida | PARCIALMENTE PROVADO |
| Tray local | pacote `CentralDark-Remote-Tray-PACOTAO-FINAL` | EXISTE COMO PACOTE |
| Menu operacional | estado, login, log, receipt, reconectar | EXISTE |
| Go EXE | `CentralDark-Remote-Tray.exe` e build Go | EXISTE HISTÓRICO |
| Multi-conta | perfis isolados exigidos | PARCIAL / A MEDIR |
| VPS persistente | systemd/watchdog desejado | A MEDIR |

### 3.4 Hermes / Runtime de execução

| Setor | Estado |
|---|---|
| Hermes como executor | CANÔNICO |
| `apps/modulos/HERMES-CORE` | EXISTE |
| Gateway local/VPS | EXISTE / A REMEDIR |
| Health Hermes | A MEDIR NO RUNTIME ATUAL |
| Hermes empacotado dentro do Desktop/OS | UNKNOWN |
| Provider/model bindings | A MEDIR |

### 3.5 MCP / Gateway / Hub

| Setor | Estado |
|---|---|
| MCP CentralDark | EXISTE |
| Admin/HUB | EXISTE |
| OAuth CentralDark | EXISTE / A MEDIR |
| Catálogo de tools | EXISTE HISTÓRICO |
| Webhooks / cron / systemd / PM2 | EXISTEM COMO PEÇAS |
| Uma API / um MCP / um site / uma intenção | REGRA CANÔNICA |

### 3.6 Screenpipe / visão local

| Setor | Estado |
|---|---|
| Screenpipe como sensor local | EXISTE |
| Browser bridge/extensão | EXISTE HISTÓRICO |
| Captura/contexto | A MEDIR |
| Papel no OS | sensor opcional local, não fonte canônica sozinho |

### 3.7 VPS / Deploy / Operação

| Setor | Estado |
|---|---|
| VPS `/root/CentralDark` | EXISTE |
| SSH alias `segredo-vpss` | PROVADO NA TELA DO CHEFE |
| Fallback Tailscale | ROTA CONHECIDA |
| `scripts/vps/centraldark-deploy.sh` | EXISTE |
| Deploy repo-wide com guards | EXISTE |
| Runtime total após deploy | NÃO PROVADO |
| Site público atualizado | UNKNOWN |

### 3.8 Memória / GitHub / Obsidian / Drive

| Setor | Estado |
|---|---|
| GitHub como fonte/proveniência | CANÔNICO |
| Obsidian/BRAIN como biblioteca documental canônica versionada em Git; Drive como fonte/espelho externo classificado | ARQUIVOS + ÍNDICE EXISTEM / SINCRONIZAÇÃO AUTOMÁTICA REQUER PROVA |
| Sincronização bidirecional perfeita | NÃO PROVADA |
| `.codex`, `.claude`, `.hermes`, caches locais | NÃO COPIAR BRUTO COMO OS |
| Estado portátil sanitizado | A DEFINIR |

## 4. Kernel próprio: inventário real de camadas ausentes

Para um **kernel nativo próprio**, ainda faltam camadas fundamentais:

| Camada | Estado atual |
|---|---|
| UEFI / bootloader | MISSING |
| Inicialização de CPU / interrupções | MISSING |
| Gerenciamento de memória física | MISSING |
| Memória virtual / paginação | MISSING |
| Scheduler | MISSING |
| Processos / threads | MISSING |
| Syscalls | MISSING |
| IPC | MISSING |
| Filesystem | MISSING |
| Storage / NVMe / SATA / USB storage | MISSING |
| PCIe / USB | MISSING |
| Rede / Wi-Fi | MISSING |
| Áudio | MISSING |
| Input: teclado/mouse/touch | MISSING |
| Display / GPU / compositor | MISSING |
| Segurança / permissões / isolamento | MISSING |
| Loader de userspace | MISSING |
| Package/update manager | MISSING |
| Installer para HD/SSD | MISSING |
| Recovery / rollback | MISSING |
| Matriz de hardware real | MISSING |

Conclusão: **kernel próprio é trilha de pesquisa longa**, não bootstrap imediato.

## 5. Caminho profissional sem falso-verde

### Fase A — Desktop/App empacotável

```text
CentralDark Core + Electron + Hermes/MCP/Tray/Sensor
→ build local
→ teste
→ receipt
→ instalador
```

### Fase B — OS Edition bootável com substrato Linux

```text
CentralDark Core
→ imagem bootável Linux/bootc/imutável
→ QEMU boot PASS
→ install-to-disk virtual PASS
→ reboot PASS
→ UI PASS
→ Hermes/MCP health PASS
→ update PASS
→ rollback PASS
```

### Fase C — Native Kernel

```text
kernel skeleton
→ boot em QEMU
→ serial log
→ memória
→ interrupções
→ scheduler
→ userspace mínimo
→ filesystem
→ rede
→ compositor
→ CentralDark runtime portado
```

## 6. Gates TLC23 para declarar PASS

```text
PDF/TLC23_GATE_PASS
+ SOURCE_TREE_MEASURED
+ BUILD_PASS
+ BOOT_PASS
+ UI_VISIBLE
+ HERMES_HEALTH_PASS
+ MCP_HEALTH_PASS
+ REMOTE_OR_LOCAL_CONTROL_PASS
+ UPDATE_PASS
+ ROLLBACK_PASS
+ RECEIPT_SHA_MATCH
=> CENTRALDARK_OS_MVP_PASS
```

Sem todos os fatos materiais, o estado permanece `EVIDENCIA_FALTANTE`.

## 7. O que não entra como prova

```text
PR bonito != prova
Prompt matemático != runtime
Zip de perfil de usuário != OS
Copiar .codex bruto != produto portátil
EXE_EXISTS != DEVICE_ONLINE
BUILD_SUCCESS != BOOT_SUCCESS
BOOT_SUCCESS != DAILY_DRIVER
SOURCE != RUNTIME
UNKNOWN != PASS
```

## 8. Slogan técnico

**CENTRALDARK INSTINTO SUPERIOR — EXPANSÃO DE DOMÍNIOS**

Sistema agêntico de presença dupla: aplicativo quando convém, ambiente bootável quando precisa dominar a máquina inteira, sempre com um único core e Reality Judge.

## 9. Vault Cofre e Bootstrap — Capacidade Operacional

**Adicionado:** 2026-09-30 | **Owner:** `scripts/vps/` | **PR-mãe:** #1562

### 9.1 Conceito

```text
GitHub = cérebro canônico (código, contratos, skills, receipts)
VPS    = corpo vivo (runtime, PM2, secrets espalhados, MCP, processos)
Vault  = pacote separado (snapshot de estado VPS, dedupado, sem lixo)
Bootstrap = instalador/restaurador (usa install.sh + vault para reerguer)
Instinto Superior = painel-mãe futuro (inventário, rotação, restore, provedores)
```

### 9.2 Scripts criados

| Script | Função | Modo |
|---|---|---|
| `scripts/vps/centraldark-vault-bootstrap-inventory.sh` | Varredura VPS → vault empacotado `.tar.gz` | Executável, nunca apaga origem, nunca imprime segredo |
| `scripts/vps/centraldark-os-bootstrap-restore.sh` | Valida vault + canonical files, restaura se autorizado | READONLY por padrão, APPLY via env var |

### 9.3 Vault gera

```text
/root/Vault-Cofre-CentralDark-<UTC>/
├── raw/                    (arquivos com secret pattern, dedupados por SHA256)
├── process-env/            (env vars de processos relevantes filtrados)
├── inventory/              (secret-map sources se existentes)
├── MANIFEST.tsv            (idx, sha256, kind, source, dest, bytes)
├── SHA256SUMS.txt          (checksum de todos os arquivos do vault)
├── DEDUP_SHA_COUNTS.txt    (contagem de duplicatas por SHA)
├── BOOTSTRAP-NEXT.env      (config para restauração)
└── README.txt              (metadados da geração)
→ empacota em .tar.gz + .tar.gz.sha256
```

### 9.4 Restore valida

```text
1. Localiza vault (path explícito ou BOOTSTRAP-NEXT.env ou mais recente)
2. Valida SHA256 do archive
3. Valida presença de canonical files (install.sh, CENTRALDARK_AI_BOOT.yaml, LEIA-ME-IA.md, AGENTS.md)
4. BOOTSTRAP_APPLY=1 → roda install.sh --check
5. RESTORE_APPLY=1 → restauração futura (não implementada, requer validação manual)
6. Emite receipt sem segredo
```

### 9.5 Painel Instinto Superior — mesmo ciclo, owner administrativo mãe

O **Instinto Superior** entra no mesmo ciclo do bootstrap/rebuild. Não é pendência futura separada. Ele é a superfície administrativa mãe que consolida as capacidades já existentes por API/MCP, sem duplicar owners.

Capacidades obrigatórias no mesmo plano:

- inventário de Vault/Cofre e estado do bootstrap;
- CPU, RAM, disco, processos, PM2, portas e health;
- estado dos agentes, filas, missions e receipts;
- Contabo via provider owner existente: instância, snapshots, rollback/reinstall e estado;
- Cloudflare via provider owner existente: zona, DNS, estado e rotação/control plane;
- credenciais por nome/owner, sem exibir valor bruto por padrão;
- ações de rotação/rebind/restauração com confirmação e receipt;
- status GitHub/main/PR/deploy;
- CentralDark-OS: versão, build, boot, update e rollback;
- acesso local e remoto pela mesma superfície administrativa.

```text
PAINEL_INSTINTO_SUPERIOR_UI=SAME_CYCLE_REQUIRED
PRIMARY_ADMIN_SURFACE=INSTINTO_SUPERIOR
CONTABO_DIRECT_PANEL_REQUIRED_FOR_DAILY_OPERATION=false
CLOUDFLARE_DIRECT_PANEL_REQUIRED_FOR_DAILY_OPERATION=false
PROVIDER_ACTIONS_ROUTE=CentralDark_API_MCP_ADMIN
VAULT_INVENTORY_ROUTE=INSTINTO_SUPERIOR
RUNTIME_TELEMETRY_ROUTE=INSTINTO_SUPERIOR
CREDENTIAL_ROTATION_ROUTE=INSTINTO_SUPERIOR
ONE_SYSTEM_ONLY=true
```

## 10. Plano de execução completo — mesmo ciclo

```text
GATE_A_VAULT
→ sincronizar scripts já promovidos em main para a VPS sem apagar dirty tree
→ executar centraldark-vault-bootstrap-inventory.sh
→ validar archive + SHA256 + manifest

GATE_B_PROVIDERS
→ Contabo READ
→ Cloudflare READ
→ CentralDark Admin/MCP READ
→ GitHub READ
→ registrar capabilities e bindings

GATE_C_RECOVERY
→ confirmar snapshot atual
→ confirmar rota de rollback
→ registrar receipt antes de qualquer reinstalação

GATE_D_VPS_RECONCILIATION
→ preservar dirty tree atual
→ separar runtime útil de lixo/caches/backups antigos
→ não fazer git reset/clean cego
→ costurar somente o delta necessário

GATE_E_CENTRALDARK_OS_INSTALL
→ usar openKylin como substrato técnico
→ instalar/reinstalar CentralDark-OS
→ retirar branding/nome/logo/splash/wallpaper/tema openKylin da superfície visível
→ preservar proveniência técnica interna quando necessária
→ instalar CentralDark core pelo install.sh/owners existentes

GATE_F_VAULT_RESTORE
→ restaurar somente ouro inventariado
→ rebind providers, bots, MCP, runtime e integrações
→ dedupe por owner/hash
→ testar autenticação sem imprimir valores

GATE_G_INSTINTO_SUPERIOR
→ habilitar painel mãe no mesmo ciclo
→ inventário Vault/Bootstrap
→ CPU/RAM/disco/processos/PM2/ports
→ agentes/missions/receipts
→ Contabo API
→ Cloudflare API
→ credenciais/rotação
→ snapshots/rollback/reinstall
→ GitHub/deploy/runtime health
→ CentralDark-OS status

GATE_H_FIXED_POINT
→ boot PASS
→ rede PASS
→ MCP PASS
→ Hermes/agents PASS
→ Instinto Superior PASS
→ provider ping-pong PASS
→ restore/readback PASS
→ rollback route PASS
→ receipt no PR #1713
→ âncora no PR-mãe #1562
```

Regra de continuidade:

```text
NO_WAIT_FOR_SEPARATE_FUTURE_PHASE=true
DIRTY_TREE=PRESERVE_AND_RECONCILE
NO_BLIND_RESET=true
NO_BLIND_CLEAN=true
MAIN_SCRIPT_EXISTS != VPS_SCRIPT_PRESENT
DOCUMENTED != EXECUTED
MERGED != DEPLOYED
UNKNOWN != PASS
```

Estado material atual:

- scripts Vault/Bootstrap já existem em `main`;
- VPS ainda está atrás da `main` e com dirty tree material, portanto pull/reset cego é proibido;
- Gate B está provado para providers conforme receipt atual do PR;
- snapshot existe; rollback precisa ser provado pelo caminho de recuperação antes da reinstalação;
- Instinto Superior é parte do mesmo ciclo, não backlog futuro.


1. Medir `main` atual e owners existentes.
2. Transformar este inventário em matriz viva JSON.
3. Executar vault inventory na VPS (`sudo bash scripts/vps/centraldark-vault-bootstrap-inventory.sh`).
4. Validar vault com restore readonly.
5. Criar launcher de preview Desktop sem declarar OS.
6. Criar plano OS Edition bootável em QEMU.
7. Só abrir trilha Native Kernel após PASS da OS Edition mínima.

```text
KERNEL_PROPRIO=TRILHA_FUTURA
OS_BOOTABLE_MVP=PROXIMO_ALVO_REALISTA
DESKTOP_PACKAGING=ALVO_IMEDIATO
VAULT_COFRE=SCRIPTS_CRIADOS_EXECUCAO_PENDENTE
BOOTSTRAP_RESTORE=READONLY_VALIDADOR_PRONTO
ONE_SYSTEM_ONLY=true
REALIDADE=JUIZ
```


## 11. Identidade de produto — base openKylin sem vínculo visual

**Decisão do CHEFE:** openKylin pode permanecer como substrato/base técnica durante a transformação, mas não é a identidade exibida do produto final.

```text
BASE_TECHNICAL_SUBSTRATE=openKylin
USER_VISIBLE_OS_NAME=CentralDark-OS
PRIMARY_PRODUCT_SURFACE=Instinto Superior
OPENKYLIN_USER_VISIBLE_BRANDING=REMOVE
OPENKYLIN_USER_VISIBLE_NAME=REMOVE
OPENKYLIN_LOGOS_THEMES_WALLPAPERS_SPLASH=REPLACE
UPSTREAM_PROVENANCE_MAY_REMAIN_IN_INTERNAL_TECHNICAL_METADATA=true
ONE_SYSTEM_ONLY=true
```

Na fase de instalação/empacotamento:

- substituir nome, logo, splash, wallpaper, tema, launcher, metadados visuais e textos apresentados ao usuário por identidade CentralDark;
- não declarar que o kernel/base técnica deixou de ser openKylin enquanto isso não tiver sido materialmente substituído;
- preservar apenas a proveniência técnica necessária internamente;
- o usuário final deve ver **CentralDark-OS / Instinto Superior**, não openKylin;
- qualquer renomeação deve ser seguida por boot/readback para garantir que serviços e dependências não quebrem.

```text
OPENKYLIN_BASE != OPENKYLIN_PRODUCT_IDENTITY
SUBSTRATE_PRESERVED_WHILE_USEFUL
PRODUCT_IDENTITY=CENTRALDARK
DOCUMENTED_REBRAND != RUNTIME_REBRAND
```


## 12. Plano completo de execução — FASE 2 CentralDark-OS

**Estado de entrada medido em 2026-09-30:** PR #1713 aberto/draft, HEAD `275695d83d14abce9fa2a77354f69bfb8a953388`, base `main@90e2849ec3b84c9f4f7154e0043fc0ce9425c4a7`, mergeable=true. Falhas CI conhecidas/reproduzidas na base não devem ser confundidas com regressão deste escopo.

### 12.1 Objetivo

Transformar a VPS atual em **CentralDark-OS / Instinto Superior**, reaproveitando openKylin apenas como substrato técnico inicial, preservando o cérebro canônico no GitHub, restaurando somente o ouro operacional necessário e eliminando dependência de lixo/backups/caches antigos.

```text
CURRENT_VPS
→ VAULT_PROVADO
→ PROVIDERS_PROVADOS
→ SNAPSHOT_ROLLBACK_GATE
→ CENTRALDARK_OS_IMAGE_OR_INSTALL_PATH
→ REBRAND_USER_VISIBLE
→ CLEAN_INSTALL
→ RESTORE_GOLD_ONLY
→ HYDRATE_PROVIDERS
→ START_RUNTIME
→ PING_PONG
→ INSTINTO_SUPERIOR
→ COUNTERPROOF
→ RECEIPTS
→ FIXED_POINT
```

### 12.2 Fase A — Vault atual

1. Executar `scripts/vps/centraldark-vault-bootstrap-inventory.sh` na VPS.
2. Gerar `Vault-Cofre-CentralDark-<UTC>.tar.gz` + SHA256 + MANIFEST.
3. Confirmar dedupe por SHA256.
4. Confirmar que caches, backups repetidos, node_modules, logs e artefatos históricos não entram como ouro.
5. Fazer readback de contagem, tamanho, hash e caminhos; não imprimir valores.
6. Copiar o pacote para uma segunda superfície autorizada quando disponível (PC/Drive), sem transformar espelho em source of truth.

**Gate A:** `VAULT_READY=1 + SHA256_MATCH + MANIFEST_READBACK`.

### 12.3 Fase B — Providers e controle externo

Medir pelos owners existentes, sem criar cliente paralelo:

- CentralDark Admin API / MCP Admin;
- Contabo: autenticação, instance identity, snapshots, reinstall/custom image, VNC, rescue, rollback;
- Cloudflare: token válido, zone/account atual, DNS/tunnel necessários;
- GitHub: repo/main/current child;
- Tailscale/SSH como rota adicional quando existir.

Reusar:
- `apps/modulos/mcp/src/modes/admin/tools/admin-provider-control.js`
- `apps/modulos/oauth-broker/server.mjs`
- `scripts/vps/hydrate-provider-secrets.sh`
- `scripts/cloudflare/cf-sync.sh`
- `install.sh`

**Gate B:** acesso ao provider provado + VPS/instance exata provada + Cloudflare readback provado.

### 12.4 Fase C — Snapshot / rollback antes da mutação destrutiva

Antes de reinstalar:

1. listar snapshot/backup CURRENT;
2. criar snapshot novo se a rota permitir;
3. reler snapshot por ID/status;
4. provar rota de recuperação: snapshot restore/rollback disponível e VNC/rescue acessíveis;
5. registrar LAST_GOOD_STATE e receipt.

```text
NO_PROVEN_RECOVERY → NO_REINSTALL
WRONG_INSTANCE_UNKNOWN → NO_REINSTALL
VAULT_HASH_FAIL → NO_REINSTALL
```

**Gate C:** snapshot recuperável + rota VNC/rescue + instance exact match + Vault Gate A.

### 12.5 Fase D — Completar bootstrap/restore antes da instalação

Evoluir `scripts/vps/centraldark-os-bootstrap-restore.sh` no mesmo owner:

- manter READONLY como default;
- implementar restauração real somente com `CENTRALDARK_RESTORE_APPLY=1`;
- restaurar por inventário/allowlist, nunca copiar vault bruto inteiro para o sistema;
- reaproveitar `hydrate-provider-secrets.sh` para hidratação de providers;
- reaproveitar `install.sh` como instalador central;
- adicionar receipts por etapa;
- rollback local para cada etapa reversível.

**Gate D:** dry-run/readonly PASS + restore logic testada em ambiente não destrutivo.

### 12.6 Fase E — Preparar identidade CentralDark-OS

Base técnica inicial: openKylin.

Antes do rollout final, substituir superfície visível:
- nome do SO;
- logos;
- splash/boot visual;
- wallpapers;
- tema;
- launcher/menu;
- textos de produto;
- identidade do painel.

```text
USER_VISIBLE_OS_NAME=CentralDark-OS
PRIMARY_PRODUCT_SURFACE=Instinto Superior
OPENKYLIN_USER_VISIBLE_BRANDING=REMOVE
UPSTREAM_PROVENANCE_INTERNAL=KEEP_WHILE_TRUE
```

Nunca falsificar a base técnica: enquanto kernel/substrato ainda derivar de openKylin, isso permanece como provenance interna.

### 12.7 Fase F — Prova em ambiente não destrutivo

Usar CENTRALDARK-OS convidado/lab ou outra superfície isolada quando disponível:

1. instalar/bootstrap;
2. reboot;
3. login/controle remoto;
4. MCP health;
5. Hermes health;
6. Instinto Superior acessível;
7. providers read-only;
8. restore de amostra/estrutura;
9. rebrand visível;
10. reboot novamente.

**Gate F:** boot + runtime + providers + UI + second reboot PASS.

### 12.8 Fase G — Reinstalação limpa da VPS

Somente após Gates A–F aplicáveis verdes:

1. congelar receipt do estado anterior;
2. confirmar novamente instance exata;
3. iniciar reinstalação pelo provider/Contabo;
4. usar imagem/rota CentralDark-OS preparada;
5. acompanhar por provider/VNC;
6. confirmar boot novo;
7. não copiar árvore antiga inteira.

O CHEFE já autorizou a transformação/reinstalação deste alvo; não re-perguntar por micro-etapas quando os gates acima estiverem provados. Se algum gate divergir, parar apenas no ponto causal e manter o resto preparado.

### 12.9 Fase H — Restaurar somente o ouro

Depois do boot novo:

- clonar/sincronizar `ServerVpss/CentralDark@main`;
- carregar owners canônicos;
- instalar via `install.sh`;
- restaurar Vault por allowlist;
- hidratar providers por owner existente;
- restaurar apenas configurações/runtime realmente usados;
- não restaurar caches, backups antigos, worktrees velhas, logs históricos, `node_modules`, builds e lixo de diagnóstico.

### 12.10 Fase I — Subir runtime

Subir e medir:

- CentralDark MCP/Admin;
- OAuth broker;
- Hermes;
- PM2/systemd owners;
- bots necessários;
- memória/knowledge services;
- Cloudflare;
- Tailscale/SSH quando aplicável;
- Instinto Superior.

```text
EXISTS != RUNNING
RUNNING != HEALTHY
HTTP_200 != WHOLE_SYSTEM_PASS
```

### 12.11 Fase J — Ping-pong e contraprova

Provar ida e volta:

- GitHub → VPS;
- VPS → GitHub receipt;
- Casa → VPS quando Casa estiver disponível;
- CentralDark API → provider;
- provider → readback;
- Cloudflare DNS/tunnel → endpoint;
- Instinto Superior → owner → runtime → receipt.

Contraprovas mínimas:
- reiniciar serviço crítico e conferir recovery;
- reboot da VPS e conferir autostart;
- confirmar que openKylin não aparece como identidade visível;
- confirmar que secrets não foram parar em GitHub/logs;
- confirmar que Vault não virou segundo source of truth.

### 12.12 Fase K — Instinto Superior como painel-mãe

Evoluir owner existente do painel/admin para expor, inicialmente read-only:

- Inventário;
- Vault;
- Bootstrap;
- Providers;
- Contabo;
- Cloudflare;
- GitHub;
- Runtime/PM2;
- Rotação de credenciais;
- Backup/snapshot;
- Receipts.

Não criar painel paralelo. Reusar a superfície Instinto Superior existente.

### 12.13 Fase L — Rotação pós-online

Depois de CentralDark-OS ONLINE e painel funcional:

- inventariar credenciais ativas;
- identificar duplicatas/obsoletas;
- rotacionar provider por provider;
- atualizar o Vault canônico;
- invalidar credenciais antigas;
- receipt sem valor de segredo.

### 12.14 Fixed Point

```text
VAULT_PROVEN
+ RECOVERY_PROVEN
+ CLEAN_INSTALL_PROVEN
+ CENTRALDARK_OS_BOOT_PROVEN
+ USER_VISIBLE_REBRAND_PROVEN
+ CORE_RUNTIME_PROVEN
+ PROVIDERS_PROVEN
+ INSTINTO_SUPERIOR_PROVEN
+ REBOOT_RECOVERY_PROVEN
+ NO_SECRET_IN_GIT_PROVEN
+ RECEIPT_1713
+ RECEIPT_1562
=> CENTRALDARK_OS_MVP_FIXED_POINT
```

### 12.15 Execução contínua do agente cloud

O agente que acompanha PR #1713 deve tratar novos commits/receipts compatíveis como continuação deste mesmo fio.

```text
MONITOR_1713
→ READ_CURRENT_HEAD
→ READ_THIS_PLAN
→ EXECUTE_NEXT_UNPROVEN_PHASE
→ TEST
→ COUNTERPROVE
→ COMMIT_MINIMUM_DELTA
→ RECEIPT_1713
→ ANCHOR_1562
→ CONTINUE
```

Não repetir trabalho já provado. Não transformar CI base preexistente em blocker deste escopo sem nexo causal. Não declarar formato/reinstalação concluídos antes da prova material do provider/runtime.


## 13. Medição Fase B — Providers e controle externo

**Medido em:** 2026-09-30T09:42Z | **Superfície:** Claude Code Remote via MCP Admin | **HEAD:** `e6b7fd70a9`

### 13.1 Credenciais — status por provider

| Provider | Credencial | Status |
|---|---|---|
| Cloudflare | `CLOUDFLARE_API_TOKEN` | CONFIGURED |
| Contabo | `CONTABO_CLIENT_ID` | PROVEN (auth via Casa PowerShell) |
| Contabo | `CONTABO_CLIENT_SECRET` | PROVEN (auth via Casa PowerShell) |
| Contabo | `CONTABO_API_USER` | PROVEN (auth via Casa PowerShell) |
| Contabo | `CONTABO_API_PASSWORD` | PROVEN (auth via Casa PowerShell) |
| Tailscale | `TAILSCALE_API_KEY` | CONFIGURED |
| Buildkite | `BUILDKITE_API_TOKEN` | CONFIGURED |

### 13.2 Cloudflare — readback provado

```text
ZONE=centralldark.com
ZONE_ID=6986cded70ab6bec23a765496807b614
STATUS=active
PLAN=Free Website
NAMESERVERS=cruz.ns.cloudflare.com, isaac.ns.cloudflare.com
ACCOUNT_ID=07710ec11bbd46fad5c16513e45ccbd9
REGISTRAR=INWX GmbH (id: 1420)
PERMISSIONS=zone:read, zone_settings:read, dns_records:edit, dns_records:read
CREATED=2026-06-03
DNS_RECORDS_COUNT=16
ALL_PROXIED=true
HTTP_STATUS=200
PROVIDER_READ=PASS
```

DNS records medidos (16 A records, todos proxied via Cloudflare):

| Subdomínio | Tipo | Proxied | Criado |
|---|---|---|---|
| `centralldark.com` | A | sim | 2026-06-03 |
| `*.centralldark.com` | A | sim | 2026-06-03 |
| `www` | A | sim | 2026-06-03 |
| `api` | A | sim | 2026-06-05 |
| `app` | A | sim | 2026-06-05 |
| `bot` | A | sim | 2026-06-05 |
| `crm` | A | sim | 2026-06-05 |
| `gateway` | A | sim | 2026-06-05 |
| `install` | A | sim | 2026-06-05 |
| `mcp` | A | sim | 2026-06-05 |
| `status` | A | sim | 2026-06-05 |
| `webhook` | A | sim | 2026-06-05 |
| `deploy` | A | sim | 2026-06-24 |
| `telepainel` | A | sim | 2026-06-24 |
| `grafo` | A | sim | 2026-07-04 |
| `admin` | A | sim | 2026-09-25 |

### 13.3 Tailscale — readback provado

```text
TAILNET=tail6d7aa4.ts.net
DEVICES_COUNT=4
HTTP_STATUS=200
PROVIDER_READ=PASS
```

| Device | OS | Hostname | Connected | Last Seen | Key Expiry |
|---|---|---|---|---|---|
| `vmi3256920` | linux | VPS | true | 2026-09-30T09:43Z | disabled (never expires) |
| `centraldark-os` | linux | centraldark-os | true | 2026-09-30T09:43Z | 2027-03-28 |
| `SEGREDO` | windows | Casa | true | 2026-09-30T09:43Z | 2027-03-24 |
| `celular-segredo-iphone` | iOS | iPhone | false | 2026-09-30T09:43Z | 2027-02-26 |

VPS (`vmi3256920`) tem `keyExpiryDisabled=true` — rota Tailscale permanente confirmada.

### 13.4 Buildkite — readback provado

```text
USER=SegredoiDev
USER_ID=01a0b190-337e-4f32-a08c-b32ef8a68a2f
ORG=segredoidev
HTTP_STATUS=200
PROVIDER_READ=PASS
```

### 13.5 Contabo — readback provado

**Medido em:** 2026-09-30T10:20Z | **Superfície:** CHEFE executou `curl.exe` via PowerShell (Casa) direto na API Contabo | **Auth:** OAuth2 password grant

```text
CONTABO_AUTH=PASS (access_token obtido via /auth/realms/contabo/protocol/openid-connect/token)
CONTABO_INSTANCES_READ=PASS
CONTABO_SNAPSHOTS_READ=PASS
PROVIDER_READ=PASS
```

**Instance provada:**

| Campo | Valor |
|---|---|
| instanceId | 203256920 |
| name | vmi3256920 |
| displayName | CENTRALDARK-OS |
| ipv4 | 89.117.78.124 |
| ipv6 | 2605:a144:2325:6920::1 |
| vCpu | 8 cores |
| RAM | 24576 MB (24 GB) |
| Disk | 204800 MB (200 GB NVMe) |
| DC | United States (East) 1 |
| status | running |
| product | Cloud VPS 30 NVMe (V97) |
| created | 2026-04-25 |
| imageId | afecbb85-e2fc-46f0-9684-b46b1faf00bb |
| defaultUser | root |
| macAddress | 00:50:56:63:70:5d |

**Snapshot provado:**

| Campo | Valor |
|---|---|
| snapshotId | snap1790430960 |
| name | central |
| instanceId | 203256920 |
| created | 2026-09-26T11:56:00Z |
| autoDeleteDate | 2026-10-26T13:56:00Z |
| imageName | ubuntu-22.04 |
| daysRemaining | ~26 (medido 2026-09-30) |

**Nota:** Contabo exige OAuth2 password grant com 4 credenciais (client_id, client_secret, username, password) + header `x-request-id` com UUID4 válido. Snapshots endpoint é per-instance: `/v1/compute/instances/{instanceId}/snapshots`.

### 13.6 Gate B — veredicto PASS

```text
CLOUDFLARE_READ=PASS (zone + DNS + account provados)
TAILSCALE_READ=PASS (4 devices, VPS connected, key permanent)
BUILDKITE_READ=PASS (user + org provados)
CONTABO_READ=PASS (auth + instances + snapshots provados)
GITHUB_READ=PASS (repo/main/PR acessíveis via MCP)
VPS_INSTANCE_EXACT_MATCH=PASS (instanceId 203256920, displayName CENTRALDARK-OS, 89.117.78.124)
GATE_B=PASS (4/4 providers provados)
```

### 13.8 Gate C — recovery toolchain validation

**Medido em:** 2026-09-30T11:23Z | **Superfície:** Claude Code Remote via MCP Admin | **HEAD:** `0fbbd4c3e8`

```text
SNAPSHOT_EXISTS=PASS (snap1790430960, name "central", created 2026-09-26)
SNAPSHOT_AUTO_DELETE=2026-10-26 (~26 dias restantes)
SNAPSHOT_BASE_IMAGE=ubuntu-22.04
ROLLBACK_API_PATH=POST /v1/compute/instances/203256920/snapshots/snap1790430960/rollback
VAULT_ARCHIVE_INTEGRITY=PASS (SHA256 match b492b06f…e8bd4e58, 16MB, archive valid)
BOOTSTRAP_RESTORE_READONLY=PASS (canonical files OK, vault OK, installer found)
INSTALL_CHECK=PASS (all deps: node v22.23.2, npm 10.9.8, PM2 7.0.1, Caddy v2.11.4, Docker, ports 80/443/3100/9000/9100)
HYDRATE_SCRIPT=PRESENT (scripts/vps/hydrate-provider-secrets.sh, executable)
CANONICAL_FILES=ALL_FOUND (install.sh, CENTRALDARK_AI_BOOT.yaml, LEIA-ME-IA.md, AGENTS.md)
ROLLBACK_TESTED=NO (destructive — requires CHEFE authorization)
VNC_RESCUE_TESTED=NO (requer painel Contabo — human frontier)
GATE_C=TOOLCHAIN_VALIDATED (recovery pipeline validated end-to-end in read-only; only destructive rollback invocation and VNC remain human-frontier)
```

**Recovery procedure validated (read-only):**

1. Contabo snapshot `snap1790430960` → rollback via API (CHEFE authorization required)
2. Vault archive → `centraldark-os-bootstrap-restore.sh` with `CENTRALDARK_RESTORE_APPLY=1`
3. Secrets → `hydrate-provider-secrets.sh` (requires env vars from GitHub Secrets or BOOTSTRAP-NEXT.env)
4. System → `install.sh` (verified: all deps present, all ports active)
5. Runtime → PM2 ecosystem start (per process, never `restart all`)
6. Health → MCP health + port checks + receipt

**What remains human-frontier:**
- Contabo rollback invocation (destructive, requires CHEFE + Contabo OAuth)
- VNC/Rescue mode (Contabo web panel only)
- Secret env vars supply for hydrate (GitHub Secrets or manual)

### 13.7 Fase A — Vault status — FULL PASS

```text
GATE_A=FULL_PASS
VAULT_SCRIPT=scripts/vps/centraldark-vault-bootstrap-inventory.sh
VAULT_SCRIPT_COMMIT_MAIN=eeb1b855c3
BOOTSTRAP_RESTORE_SCRIPT=scripts/vps/centraldark-os-bootstrap-restore.sh
BOOTSTRAP_RESTORE_COMMIT_MAIN=9ebdd354a9
TRANSPORT_METHOD=base64_decode_via_execute_command (bypass private repo auth + git fetch memory limit)
EXECUTION_DATE=2026-09-30T10:53Z
VAULT_DIRECTORY=/root/Vault-Cofre-CentralDark-20260930T105330Z/
VAULT_ARCHIVE=/root/Vault-Cofre-CentralDark-20260930T105330Z.tar.gz
VAULT_SHA256=b492b06f42a9717e5d187569b39a2b9341a16bd387f9d809cade8bd4e58c621b
VAULT_ARCHIVE_SIZE=16MB
MANIFEST_ENTRIES=1949
UNIQUE_SHA256=2378
BOOTSTRAP_VALIDATE=PASS
CANONICAL_FILES_OK=1
INSTALLER_FOUND=YES
RESTORE_MODE=READONLY (validated, not applied)
NEXT_STEP=SET_CENTRALDARK_RESTORE_APPLY=1_TO_RESTORE
NEXT_GATE=C (rollback validation)
```


## 14. Plano único — Instinto Superior como painel-mãe operacional AGORA

**Decisão do CHEFE:** retirar "futuro" deste escopo. O painel Instinto Superior entra no mesmo ciclo do Vault + Bootstrap + CentralDark-OS e deve ser construído como superfície administrativa mãe, reutilizando owners já existentes.

```text
INSTINTO_SUPERIOR_SCOPE=NOW
INSTINTO_SUPERIOR_ROLE=ADMIN_MOTHER_PANEL
NO_PROVIDER_PANEL_REQUIRED_FOR_DAILY_OPERATION=true
CONTABO_UI_DIRECT_USE=OPTIONAL_FALLBACK
CLOUDFLARE_UI_DIRECT_USE=OPTIONAL_FALLBACK
ONE_SYSTEM_ONLY=true
REUSE_EXISTING_OWNERS=true
```

### 14.1 Capacidades obrigatórias no mesmo plano

O painel deve inventariar, exibir e operar, via owners/API existentes:

- **Sistema/VPS:** CPU, RAM, disco, load, uptime, portas, serviços, systemd, PM2, health e restart controlado.
- **Agentes:** lista de agentes/processos, estado, owner, modelo/provider quando conhecido, última ação, erro, health, fila e receipt.
- **CentralDark runtime:** MCP/Admin, OAuth broker, Hermes, bots necessários, memória/knowledge services, deploy e status de endpoints.
- **Vault/Cofre:** inventário, hashes, duplicatas, origem, consumer, estado ativo/obsoleto, restore e rotação.
- **Bootstrap/Restore:** geração do pacote, validação, dry-run, aplicação autorizada, receipt e rollback.
- **Contabo:** instance, status, CPU/RAM/disk contratados, snapshots, criar snapshot, rollback, reinstall/custom image quando suportado, VNC/rescue status e ações permitidas.
- **Cloudflare:** zone/account, DNS records, tunnels/endpoints, proxied state, criação/edição/remoção quando autorizada.
- **GitHub:** main/HEAD, PR filho, PR-mãe #1562, checks, deploy receipts e drift.
- **Tailscale/SSH:** peers, online/offline, rota VPS/Casa/CentralDark-OS.
- **Backups:** snapshots, vault archives, hashes, data de criação, validade e restore status.
- **Receipts/Auditoria:** PASS/FAIL/UNKNOWN/BLOCKED por ação, sem valor de segredo.

### 14.2 Owners a reutilizar

Não criar cliente/provider paralelo. Consumir owners existentes antes de adicionar rota nova:

- `apps/modulos/mcp/src/modes/admin/tools/admin-provider-control.js`
- `apps/modulos/mcp/src/tools/core/mcp-admin.js`
- `apps/modulos/oauth-broker/server.mjs`
- `scripts/vps/hydrate-provider-secrets.sh`
- `scripts/cloudflare/cf-sync.sh`
- `install.sh`
- `scripts/vps/centraldark-vault-bootstrap-inventory.sh`
- `scripts/vps/centraldark-os-bootstrap-restore.sh`

Se a UI atual estiver em outro owner já existente, costurar nele; não abrir segundo painel.

### 14.3 Sequência única de execução

```text
CURRENT_HEAD
→ GATE_A_VAULT
→ GATE_B_PROVIDERS
→ GATE_C_RECOVERY
→ COMPLETE_RESTORE_LOGIC
→ IMPLEMENT_INSTINTO_SUPERIOR_ADMIN_SURFACE
→ PROVIDER_READBACK_IN_PANEL
→ PROVIDER_MUTATION_GATES
→ CENTRALDARK_OS_IMAGE/INSTALL_ROUTE
→ CLEAN_REINSTALL
→ RESTORE_ONLY_GOLD
→ START_RUNTIME
→ PANEL_HEALTH
→ REBOOT
→ PANEL_HEALTH_AGAIN
→ ROTATE_CREDENTIALS_POST_ONLINE
→ RECEIPT_1713
→ ANCHOR_1562
→ FIXED_POINT
```

O monitor do PR #1713 deve continuar para a próxima etapa comprovável automaticamente; não deixar item deste plano marcado como "futuro" apenas por pertencer à UI.

### 14.4 Gate do painel

```text
INSTINTO_PANEL_PASS =
SYSTEM_METRICS_READ
+ AGENT_STATE_READ
+ MCP_RUNTIME_READ
+ CONTABO_READ
+ CLOUDFLARE_READ
+ GITHUB_READ
+ VAULT_READ
+ SNAPSHOT_READ
+ RECEIPT_READ
+ AT_LEAST_ONE_SAFE_PROVIDER_ACTION_WITH_READBACK
+ REBOOT_SURVIVAL
```

Mutação de provider só pode aparecer verde depois do readback correspondente. Acesso direto aos painéis Contabo/Cloudflare fica como fallback; operação cotidiana deve passar pelo Instinto Superior quando a capability estiver implementada.

### 14.5 Estado atual conhecido

```text
GATE_A=FULL_PASS (2026-09-30, SHA256=b492b06f…e8bd4e58, 1949 entries, bootstrap READONLY PASS)
GATE_B=PASS (4/4 providers: Cloudflare, Tailscale, Buildkite, Contabo)
GATE_C=TOOLCHAIN_VALIDATED (2026-09-30T11:23Z, vault integrity PASS, bootstrap PASS, install --check PASS, hydrate present; rollback+VNC=human frontier)
SNAPSHOT_EXISTS=PASS
ROLLBACK_PATH_IDENTIFIED=PASS
INSTINTO_SUPERIOR_FULL_ADMIN=NOT_IMPLEMENTED
CLEAN_REINSTALL=NOT_STARTED
```

Próximo delta: Gates E→H (Instinto Superior como painel-mãe operacional), reutilizando owners existentes. Gate C permanece TOOLCHAIN_VALIDATED até CHEFE autorizar rollback destrutivo + VNC.


### 14.6 Regra de continuidade sem espera humana desnecessária

```text
HUMAN_SUPPLIES_GOAL_NOT_RUNBOOK=true
NO_MICROCOMMAND_WAIT_WHEN_AUTHORIZED_ROUTE_EXISTS=true
IF_BRANCH_ONLY_HAS_NEEDED_SCRIPT_THEN_AGENT_SYNCS_MINIMUM_DELTA=true
IF_VPS_MAIN_MUST_NOT_BE_SWITCHED_THEN_COPY_ONLY_REQUIRED_ARTIFACT=true
PRESERVE_VPS_DIRTY_STATE=true
NO_BLIND_CLEAN=true
EXECUTE_GATE_A_AFTER_DELTA_AVAILABLE=true
THEN_CONTINUE_TO_RESTORE_AND_INSTINTO=true
```

Para o Gate A atual:

1. medir HEAD remoto e estado da VPS;
2. preservar o working tree dirty atual;
3. não trocar branch inteira nem limpar arquivos locais cegamente;
4. transportar somente os scripts necessários do PR #1713 para a VPS, ou usar owner de deploy/sync já existente;
5. executar o vault;
6. validar SHA/manifest/archive;
7. executar restore em READONLY;
8. registrar receipt;
9. continuar para a costura do Instinto Superior no mesmo ciclo.

Se uma rota falhar, usar a próxima rota autorizada existente. Só retornar ao CHEFE quando houver uma fronteira humana real, não por conveniência do agente.


## 15. Núcleo lógico CentralDark-OS — cruzamento bidirecional

**Intenção vigente:** a inteligência persistente da CentralDark-OS deve resolver objetivos sem virar caçadora de sintomas e sem congelar o organismo inteiro por um UNKNOWN que não pertence ao claim atual.

Este binding **reutiliza** a Multibússola e o TLC23; não cria outro kernel, cérebro, gate ou owner.

```text
OWNER_DIRECIONAL=docs/CONSCIENCIA/MULTIBUSSOLA.md
OWNER_LOGICO=.agents/skills/centraldark-operational-method/scripts/tlc23_runtime_gate.py
NATIVE_KERNEL_STATUS=TRILHA_FUTURA
CENTRALDARK_LOGICAL_CORE=ACTIVE_CONTRACT
ONE_SYSTEM_ONLY=true
REUSE_BEFORE_CREATE=true
```

Cruzamento canônico do núcleo lógico:

```text
INTENÇÃO
→ OBJETIVO
→ CORPO_DE_CLÁUSULAS
→ FATOS MEDIDOS
→ CLAIM
→ AÇÃO
→ EFEITO
→ RECEIPT
        ↕
REVERSE:
RECEIPT
← EFEITO
← AÇÃO
← CLAIM
← PRÉ-REQUISITOS
← FATOS/OWNERS
← INTENÇÃO
```

Regra de ida e volta:

```text
FORWARD  = FACTS → REQUIRED_BODY → CLAIM
REVERSE  = CLAIM → REQUIRED_BODY → MISSING_FACTS
ROUND_TRIP = CLAIM ↔ REQUIRED_BODY ↔ MEASURED_FACTS
```

Um fato UNKNOWN fora do corpo do claim atual permanece visível, mas não impede a próxima cláusula independente resolvível pela máquina. Ao mesmo tempo, **nenhum PASS local promove PASS global**:

```text
UNKNOWN_BLOCKS_ONLY_AFFECTED_CLAIM=true
AFFECTED_CLAIM_PASS_MAY_CONTINUE=true
CLAIM_PASS != GLOBAL_MISSION_PASS
GLOBAL_MISSION_PASS_REQUIRES_FULL_BINDING=true
REALITY_JUDGE_AFTER_EFFECT=true
REALITY_JUDGE_IS_NOT_EXECUTION_PERMISSION=true
```

Isso é o comportamento do **núcleo lógico/operacional da CentralDark-OS** hoje. O kernel nativo de baixo nível (bootloader, scheduler, drivers etc.) continua sendo outra camada, ainda futura, conforme o inventário deste mesmo owner.


## 🪬 Galeria de extensões do Instinto — readback Casa 16/10/2026

Owner visual REUSE: `apps/instinto-superior/src/components/central/DesignCenter.tsx` com aba `Galeria de extensões` restrita ao `autenticado=true`, catálogo inicial `ZENDRIVE CLI 0.1.1`, comando reutilizado `centraldark.zendriveCli` e links para skill existente e PR #1820. O `CockpitShell.tsx` passa `autenticado` ao Design Center. Fonte na `main` persistida pelos commits `a743b66c` (galeria) e `35165b57` (binding de autenticação). Readback 16/10: `DesignCenter.tsx` Casa e `main` hash idêntico `014f62afce11a358cf6abadf22ee80ace9c04314`. `CockpitShell.tsx` Casa contém trabalho não publicado nesta medição; preservar sem sobrescrever.

**Verificação de build local:** `npm run build:vps` não executa literalmente no Windows por sintaxe Unix de `NITRO_PRESET=node-server`; usando `$env:NITRO_PRESET='node-server'; npm run build`, Vite/Nitro gerou `.output` com `VITE_EXIT=0`. O postbuild canônico `scripts/fix-node-ssr-cycle.mjs` retornou `SSR_CYCLE_FIX_BLOCKED: expected one circular bridge, found 0`; portanto `FULL_BUILD_GATE=FAIL`.

**Smoke de runtime na Casa:** servidor Node gerado respondeu **HTTP 500** em `/`, `/cockpit` e `/auth`; stack `TypeError: createServerFn is not a function` em `.output/server/_ssr/server-Co-puXBn.mjs:157`. Isso impede declarar SSR pronto para deploy e está fora do delta da galeria. Não alterar o guard de SSR só para silenciar o erro; medir o ciclo e manter CSRF/auth.

**Estática:** TypeScript parser `DesignCenter.tsx` e `CockpitShell.tsx` = **0 parse diagnostics**; ESLint só nesses arquivos com `prettier/prettier` desativado = **0 errors, 1 warning pré-existente** (`react-refresh/only-export-components` no DesignCenter). ESLint estrito = FAIL por abundantes avisos de formatação/CRLF; `tsc --noEmit` global = FAIL por erros também em outros arquivos (DailyReviewPanel, GoalsDashboard, libs Supabase etc.). Não declarar full lint/typecheck PASS.

**Publicação:** VPS acessada por SSH/Tailscale, Caddy ativo no readback, mas o HEAD do checkout na VPS difere da fonte `main` usada na galeria. **Nenhum deploy deste delta foi aplicado.** Não inferir que a galeria está visível no site público; validar somente depois de resolver SSR sem regressão e provar o endpoint autenticado. `SOURCE_ON_MAIN=PASS; LOCAL_UI_SOURCE=PASS; TARGET_PARSE=PASS; TARGET_LINT_WITHOUT_STYLE=PASS; VITE_OUTPUT=PASS; FULL_BUILD=FAIL; LOCAL_SSR_SMOKE=FAIL; VPS_DEPLOY=NOT_EXECUTED; AUTH_UI_VISUAL=UNKNOWN`.

**NEXT_CURSOR:** encontrar menor correção causal no owner `scripts/fix-node-ssr-cycle.mjs` ou na geração Nitro, preservar CSRF; rodar novamente SSR smoke 200/3xx correto; checar TypeScript/lint globais sem varrer trabalho alheio; depois executar esteira de deploy autorizada com rollback e captura da aba autenticada. Sem galeria alternativa nem segundo Zendrive.


## 🪬 Diagnóstico incremental 16/10 — ENOSPC impede prova da API do Builder

**Rota medida:** ChatGPT/SOL → Desktop Commander Casa SEGREDO → SSH/Tailscale `segredo-vpss` (`100.90.199.124`) → VPS CENTRALDARK-OS. Casa online, extensão `centraldark.centraldark-vscode-restore@0.1.3` instalada. A árvore local `K:\` está na HEAD `80c906a131`, com `apps/instinto-superior/src/components/central/CockpitShell.tsx` modificada; **não sobrescrever nem fazer reset/pull à força**. VPS checkout `/root/CentralDark` HEAD `84e1d03de`, diferente da `main` do GitHub.

**Prova do problema, 16/10 aproximadamente 19:36 UTC:**
- `/dev/sda3` (ext4, raiz `/`) 196G usados de 196G, `Avail=0`, `Use%=100%`; inodes só 34% — esgotamento de **bytes**, não inodes.
- `centraldark-native-mcp-http.service` esteve em `activating/auto-restart`, `Result=exit-code`, `status=1`. O `journalctl` reportou `file-stream-rotator ... ENOSPC syscall=write`. Nova leitura pontual mostrou `systemctl is-active=active`, **mas `GET http://127.0.0.1:9100/health` permaneceu HTTP `000`**. `active` não promove API a PASS.
- `hermes-gateway.service=active` pelo systemd (não prova chamada Hermes). `127.0.0.1:3000/` também HTTP `000` na medição.
<!-- no-tmp: ok - historical disk usage measurement -->
- Ocupações read-only: `/root/CentralDark=6.5G`, `/root/CentralDark_MCP_RUNTIME=520M`, `/root/.centraldark=6.5M`, `/root/.npm=2.0G`, `/root/.cache=3.9G`, `/var/log=360M`, `/tmp=0`, `journalctl --disk-usage=234.9M`, Docker imagens 4.995G com `RECLAIMABLE=0`. Estes números **não explicam sozinhos os 196G**. Investigar o restante sem apagar arquivos de trabalho, memória, backups ou logs brutos.
- A galeria existe na fonte `apps/instinto-superior/src/components/central/DesignCenter.tsx` (aba autenticada) e `CockpitShell.tsx` passa `autenticado`. Card corrente distingue extensão instalada na Casa `0.1.3` da fonte `main 0.1.2` (commit `a2a553f`).
- Gate de aplicação não deve herdar `PASS` de `npm run build` isolado: receipt anterior nesta seção provou `SSR_CYCLE_FIX_BLOCKED` e erro `TypeError: createServerFn is not a function`, smoke HTTP 500; full build/SSR/deploy desta galeria permanecem sem PASS novo. O serviço de API em `ENOSPC` é um bloqueio **independente** de SSR.

**Execução desta medição:** somente diagnóstico/readback remoto e atualização documental na fonte GitHub. Nenhum `rm`, `prune`, truncamento de logs, restart de serviço, pull/reset da Casa ou deploy foi executado.

**NEXT_CURSOR:** (1) localizar crescimento real da raiz, identificar cache descartável por owner com contraprova e recuperar espaço de forma não destrutiva; (2) exigir `df` com espaço disponível + `MCP /health=200` estável; (3) corrigir o SSR no owner existente, executar build completo/CSRF/auth/smoke; (4) usar esteira normal de deploy e provar a aba da galeria apenas com login. `NO_DISK_SPACE != ALL_SYSTEM_DOWN`; `SOURCE != DEPLOY != UI_PROVEN`.


## 🪬 REGISTRA persistente — ZENDRIVE CLI, Marketplace/Builder e funil único (17/10/2026)

**Intenção vigente:** qualquer agente autorizado (SOL/ChatGPT, Hermes, Codex, outros) deve recuperar a mesma capacidade e seus donos, sem refazer extensão, outro CLI, outro builder/galeria ou duplicar captura; usar o circuito existente e continuar do ponto testado. Chefe solicita que isso permaneça na biblioteca/Builder → **Instinto Superior → Cockpit autenticado → Design Center → Marketplace**, com recibos e limites explícitos.

### OWNERS CANÔNICOS / localização

| Papel | Owner real (fonte GitHub) | Estado comprovado |
| --- | --- | --- |
| Extensão VS Code / comando nativo de foco | `skills/vs-code-restore/{src/extension.ts,package.json,SKILL.md}` | versão **0.1.1** na `main` neste readback; comando `centraldark.zendriveCli` registrado, testes históricos de foco/telemetria e instalação local Casa do 15/10 |
| Evolução extensão e CentralDark Trace | **PR #1830** (v0.1.3 em branch) | PR OPEN em 17/10; VSIX 0.1.3 instalada na Casa segundo receipt do PR, **activation/output/readback não provados**; não confundir v0.1.1 main com v0.1.3 branch/runtime |
| Catálogo de capacidades na UI | `apps/instinto-superior/src/components/central/DesignCenter.tsx` + `CockpitShell.tsx` | `Design Center → Marketplace`, restrito a `autenticado`, mostra ficha ZENDRIVE CLI, versão/prova histórica, links para owner e PR logs; estado por dispositivo não é medição ao vivo |
| Builder e capacidades reutilizáveis | `apps/modulos/artifacts-builder` + skill/harness Forja existente; UI pertence ao DesignCenter | reusar, não introduzir segundo Builder nem marketplace paralelo; PRs #1832/#1837 tratam gaveta/catálogo e devem ser reconciliadas antes de alterar consumidores |
| Telemetria e logs | `K:\TEMP\logs\LOGS-VS-CODE.log` → `scripts/casa/vscode-log-bridge.ps1` → `scripts/vps/ingest-vscode-log.mjs` → `apps/modulos/mcp/src/log-funnel.js` | evento controlado + nativos `cli_focus`, `shell_start`, `shell_end exit=ok` foram recebidos na VPS no 15/10, último offset comprovado `3028322`, sem comandos/saída brutos |
| Handoff Hermes e provider local | `apps/modulos/HERMES-CORE`, `apps/modulos/elite-gateway/scripts/centraldark_omni_router.py` | Hermes/MCP VPS estavam ativos no último teste; provider `zendrive-chatgpt-local` real e captura ChatGPT autenticada **não provados**; evitar cookies, sessões e confusão Plus/API |
| Regra global para todos | `AGENTS.md` + `skills/vs-code-restore/SKILL.md` | contrato de intenção → alvo/terminal → foco → comando → readback → receipt → next cursor já publicado na `main` |

### Distinção construir / instalar / conectar / provar

1. **BUILT/SOURCE:** código de galeria e extensão presente na `main`; CLI 0.1.3 mais nova na branch #1830; PR log #1820 encontrada **CLOSED** na pesquisa 17/10 (não inferir MERGED sem merge readback).
2. **INSTALLED:** 0.1.1 confirmada em 15/10; 0.1.3 confirmada pela execução registrada no PR #1830, sem readback da ativação do Extension Host. Instalação de VSIX na Casa não instala VSIX nos outros computadores nem publica o site.
3. **CONNECTED:** tubo de metadados Casa → SSH/Tailscale → log-funnel VPS foi confirmado pelos hashes/offsets da fonte e projeções `vscode` no 15/10. Comandos CLI completos e ChatGPT premium como provider API não estão conectados/provados por isso.
4. **PROVED:** evento de terminal e `exit=ok` chegou; saída/identidade do comando não foi capturada. Interatividade universal, permissão, botões remotos e status atual por dispositivo continuam dependentes de readback próprio.
5. **REGRESSION:** o contrato global em `AGENTS.md` prevê `apps/instinto-superior/scripts/verify-hud-zone.mjs` e `npm run verify:hud` antes do build. Registro de teste estático/CI não equivale a render/login/SSR vivo.

### BLOQUEADORES medidos e preservação

- Último recibo do cockpit em 16/10 registrou `VITE_EXIT=0` para compilação parcial na Casa, porém `SSR_CYCLE_FIX_BLOCKED: expected one circular bridge, found 0` e HTTP **500** em `/`, `/cockpit`, `/auth`, erro `createServerFn is not a function`. **FULL_BUILD_GATE=FAIL**, não declarar site/galeria publicada ou login E2E.
- Inventário posterior de VPS informou pressão/ausência de espaço na raiz como bloqueio de testes/deploy; requer nova medição antes de mutação. Sem `rm/prune/reset` automático.
- Em 17/10, Desktop Commander respondeu **monthly usage reached**, operação pausada; não insistir nem dizer que Casa/VPS estão offline. Apenas essa ferramenta está sem leitura fresca. Fontes/PRs do GitHub continuam acessíveis.
- Fotos de terminal Bash e evento `PONG_CENTRALDARK_1015` provam envio/execução naquela sessão, não endpoint de provider ao vivo nem estado futuro de cada terminal.
- Nenhuma atualização documental substitui build, instalação, conexão e contraprova de runtime; manter a mesma galeria, o mesmo funil, as mesmas skills e um escritor por escopo.

**NEXT_CURSOR:** resolver SSR e espaço na VPS sem perda de dados → rodar teste/verifier/build same-HEAD → confirmar auth/CSRF e a aba Marketplace em sessão autenticada → remedir versão/ativação do VSIX e `CentralDark Trace` por extensão instalada → provar handoff real CLI/Hermes e ingestão sem conteúdo sensível → receipt no owner, promoção controlada; `SOURCE != BUILD != INSTALL != CONNECT != PROVE != DEPLOY`.


## 🪬 Escopo adicional — admin confirmado pelo CHEFE e evidência visual (17/10/2026)

**Origem:** CHEFE confirmou em conversa o escopo **Admin CentralDark / Cockpit / Builder / Marketplace** e forneceu uma composição visual do desktop/terminal (17/10, manhã BRT). A foto **não** foi publicada no GitHub nem copiada para logs: conservar somente observações sanitizadas e a proveniência verbal. Autorização humana para investigar o escopo **não é** evidência de sessão autenticada, token, acesso admin ativo ou capacidade de deploy; respeitar autenticação e controles existentes.

### O que se observa na imagem (sem inventar causa)

- **Painel/rota-alvo:** ambiente de administração `admin.centralldark.com/sala-controle` aberto no navegador da conversa; CHEFE confirma Admin como escopo. Tela em plano de fundo tem aparência de painel CentralDark. **LOGIN_ADMIN_E2E=UNKNOWN** até readback da aplicação autenticada; URL/visual não confirmam sessão nem permissões.
- **VS Code e terminal:** bancada Windows com workspace CentralDark, PowerShell integrado aberto em `PS K:\scripts>`, painel lateral de interação com ChatGPT e múltiplas janelas. Preservar sessões e arquivos em andamento; identificar foco/host/terminal antes de digitar.
- **Chromium:** janela de primeira escolha de perfil aparece com opções de perfis já existentes. Isso indica **seleção de perfil pendente naquela janela**, não prova que o usuário esteja autenticado no browser, no Zendrive ou no Admin. Não escolher perfil, exportar cookie, iniciar CDP, reconfigurar login ou acoplar sessão sem ação específica autorizada e contraprova.
- **PowerShell externo:** console mostra `ParserError / UnexpectedToken` associado a trechos com pontuação/fechamento de expressão; outro console mostra `CommandNotFoundException` para token `T2` (ou semelhante). A foto não permite identificar o arquivo/comando de origem nem concluir que seja falha do VS Code, SSH, browser ou galeria. Priorizar a **captura do comando exato e origem** antes de qualquer reparo. Não colar JSX/HTML/DIL/JSON cru no prompt PowerShell.
- **Regressão anterior preservada:** source Marketplace na `main` não elimina os gates SSR já falhos (`SSR_CYCLE_FIX_BLOCKED`, `createServerFn is not a function`, HTTP 500) nem o histórico ENOSPC/HTTP 000 da VPS. Novos estados exigem remedição, não reutilizar print antigo como saúde atual.

### Reuso e escopo de trabalho do próximo executor

- **Owner visual:** `apps/instinto-superior/src/components/central/CockpitShell.tsx` contém navegação privada `Marketplace de extensões`; `DesignCenter.tsx` tem `TabsTrigger value="extensoes"` sob `autenticado` e registro inicial ZENDRIVE CLI. **Não criar outra galeria, Builder, shell ou cockpit.**
- **Owners executores:** `skills/vs-code-restore` (extensão/terminal); `apps/modulos/artifacts-builder` (Builder); `apps/modulos/HERMES-CORE` (Hermes); `apps/modulos/mcp/src/log-funnel.js` (logs). PRs concorrentes relacionados `#1832` (Harness/galeria), `#1837` (Skill Workshop/catálogo), `#1838` (HUD) e `#1842` (rota SSH/ZENDRIVE) devem ser lidos para evitar writer duplicado.
- **Permissão do CHEFE:** prosseguir no diagnóstico de Admin e preparação de menor delta; não equivale a solicitação para escolher perfil pessoal, trocar credenciais, limpar disco, reinstalar, reiniciar gateway, alterar política de acesso, aplicar merge/deploy ou subir imagem privada.
- **Plano de contraprova em ordem:** (1) readback do HEAD/PR/owner vigente e diferenciar `source`/branch/runtime; (2) conferir sessão admin autenticada e rota/CSRF **sem expor credenciais**; (3) reproduzir o ParserError no comando/arquivo responsável sem colar código incorreto no shell; (4) checar estado real dos serviços, disco e SSR de forma read-only, sem confundir uma falha local com todo o sistema; (5) corrigir apenas o owner causal, com backup/rollback, `verify:hud`, parse/typecheck, build e smoke auth/Marketplace same-HEAD; (6) medir render e links no cockpit, caminho terminal/VSCODE e recibo no funil canônico. Promover `PASS` somente com readback.
- **Gate ambiental:** dispositivo SEGREDO apareceu como `Online` no inventário do Desktop Commander da consulta de 17/10; documento anterior relatou limite mensal da ferramenta. `DEVICE_ONLINE != TOOL_CALL_AUTHORIZED_OR_SUCCEEDED` e `MONTHLY_LIMIT != DEVICE_OFFLINE`. Usar outras rotas **já autorizadas** somente após prova, sem bypass de confirmação nem declarar nova disponibilidade presumida.

`NEXT_CURSOR=RECONCILIAR_OWNER_HEAD_PR → ADMIN_AUTH_READBACK → CAPTURAR_ERRO_EXATO_POWERSHELL → MEDIR_SSR_ENOSPC_MCP → MENOR_DELTA → TESTE_BUILD_AUTH_MARKETPLACE → RUNTIME_RECEIPT`

**Estado deste registro:** `SCOPE_RECORDED=YES`; `ADMIN_CONFIRMED_BY_CHEFE=YES`; `ADMIN_SESSION_PROVEN=UNKNOWN`; `SCREENSHOT_SOURCE=CONVERSA_NAO_VERSIONADA`; `NEW_BUILD_OR_DEPLOY=NOT_EXECUTED`. `DOCUMENTED != EXECUTED`.

<!-- CENTRALDARK_KYLIN_MENU_INCREMENTAL_20261101 -->
## 🐧🍒 Forja openKylin — menu de diagnóstico incremental no reconciliador único

**Atualizado (UTC):** 2026-11-01T02:16:10.695Z. **Owner de código único:** `scripts/centraldark-inventory-reconcile.sh`.

**Decisão do CHEFE:** cada melhoria evolui esse MESMO script; nenhum segundo inventário, menu, daemon, cérebro ou executor. `--menu` (alias `--kylin-menu`) acrescenta um painel interativo de leitura que pode ser levado à Forja openKylin após migração da source. Os caminhos legados `--pulse`, `--inventory`, `--diff` e `--scan` foram preservados. **Commit/documentação não equivale a instalar ou executar a versão nova na Forja.**

**Itens do mesmo menu:** 01 🐧 SO; 02 🔐 SSH; 03 🧠 pacotes nativos; 04 ⚙️ processos; 05 🤖 KyTensor HTTP/READY; 06 🦀 status KylinBot; 07 💬 conversa (somente escolha humana explícita; pode invocar provedor externo); 08 📊 diagnóstico de leitura; 09 📝 resumo de recibos já existentes; 00 🚪 sair. O menu não ativa serviços, instala pacotes, cria credenciais, sobrescreve o disco nem publica na VPS. Mostrar status somente conforme o resultado de cada comando.

**Evidências T0 trazidas pelo CHEFE (01/11/2026):** `openKylin 3.0` no disco físico; `kylin-bot 0.7.5-ok1.9` e `kylin-ai-runtime` instalados; `kytensor` e `kylin-bot daemon` observados em processos; KyTensor `/v2/health/ready` retornou HTTP 200; modelos READY `ensemble-tts_melo`, `tts_melo` e `model_bank`. Em `kylin-bot status`, o provedor era `openrouter`, `model=(default)` e `Service: stopped`; o teste `kylin-bot agent -m` falhou com `OpenRouter API key not set` (sem resposta textual produzida). Esses dados são da sessão observada, não um diagnóstico runtime novo. Não copiar/registrar segredos no Git.

**Validação planejada no ambiente real:** executar `bash scripts/centraldark-inventory-reconcile.sh --menu` no Linux quando a mesma source for disponibilizada; conferir opções 01–09 e ausência de mutações. Atualizar o mesmo owner ao longo das próximas descobertas, readback e SHA por incremento. **NEXT_CURSOR:** `MENU_COMMITADO_GITHUB → SOURCE_NA_FORJA → MENU_LINUX_SMOKE → PROXIMO_DELTA_MESMO_SCRIPT`.
<!-- /CENTRALDARK_KYLIN_MENU_INCREMENTAL_20261101 -->
