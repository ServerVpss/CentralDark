---
name: centraldark-hermes-operations
description: Operate Hermes update, cron, SSH, ports for CentralDark.
version: 1.0.0
author: Hermes Agent
license: internal
metadata:
  hermes:
    tags: [centraldark, hermes, update, cron, vps, ssh, ports]
    category: devops
    created_by: agent
related_skills: [centraldark-ops, reconciliacao-diaria-centraldark, github-actions-runner-diagnostics, skill-synchronization]
centraldark_autosync: true
centraldark_autosync_policy: main-runtime-lock
oracle_review_on_change: true
---

# CentralDark Hermes Operations

Use this when CHEFE asks to update Hermes, create Hermes cron jobs, verify Hermes on the VPS, prove SSH/port access for CentralDark infrastructure, or pastes Hermes Desktop/backend logs such as `completing source-update dependencies`, `Timed out waiting for Hermes backend port announcement`, `Desktop boot failed`, `refreshProfiles failed`, `bootstrap reset`, or `ssh connection closed (no-mux tunnels killed)`. Keep responses short and natural in PT-BR: answer SIM/NAO or explain the operational result first, followed by a plain-language account of the evidence. Keep exact machine fields and receipts in technical artifacts, not as mandatory conversational labels.

## Recuperação de login do Dashboard Hermes (Contabo)

Se CHEFE pedir senha, redefinição, ou relatar HTTP 401 após reset, consultar primeiro a [receita canônica comprovada de recuperação](../../../../../docs/DOMINIOS/API-CENTRALDARK.md#recuperacao-da-senha-do-dashboard-hermes-na-contabo). O ambiente S6 pode sobrescrever o hash do config.yaml; não propor alteração isolada do YAML, reset improvisado, restart geral nem comando upstream sem verificar a versão. Reutilizar o helper existente e o terminal interativo autorizado; nenhum segredo no chat. A Skill encaminha ao owner da receita, não mantém cópia paralela.

## Paired operational skill

This skill is paired with `centraldark-ops` and the CentralDark operational family. When loaded, also load `centraldark-ops` for the broader CASA/GitHub/VPS contract and `../centraldark-ops/references/hermes-desktop-communication-style.md` when CHEFE is operating through Hermes Desktop. Load `reconciliacao-diaria-centraldark` for daily checklist/delta state, `github-actions-runner-diagnostics` for self-hosted runner/CI routing, and `skill-synchronization` for skill drift. The family is one system: `centraldark-ops` governs the house-level route; this skill gives the Hermes-specific commands and receipts.

## Return to SOL/Oracle after a Hermes Desktop result — reuse the Skill-Mother bridge

For a CHEFE-authorized cross-surface Goal, the **original Hermes** must keep doing the real task in its own existing Desktop/Loop. When it produces a terminal **turn/result** (not necessarily GOAL_DONE), recover its actual result and causal receipt, then call the existing Skill-Mother transport <raiz-Git-validada>\CentralDark-Core\.agents\skills\centraldark-operational-method\scripts\Hermes-Oracle-Return.ps1 with an executor-produced UTF-8 JSON envelope and the runtime exact URL of the **already-open** ChatGPT conversation. The transport is single-shot: -Mode Inspect (read-only); -Mode Send -PayloadPath <RESULT_JSON> only after terminal-state correlation; -ActivateExistingTab -TabTitle <TITLE> only when needed. Required fields and guards are in the Skill-Mother recipe and the **existing** centraldark-oracle-surface skill. Do **not** send via a new chat, paste into the Hermes input, alter the original human draft, publish secrets or repeat an unconfirmed send.

This is a *handoff instruction using a callable script*, not a claim that a native Hermes completion hook is installed. HERMES_ORACLE_AUTOHOOK=NOT_PROVEN until an actual terminal Hermes event calls the bridge and the same conversation shows its receipt by independent readback. Never mark an entire parent Goal DONE from a completed micro-step.

<!-- CENTRALDARK_HERMES_SUDO_INTERACTIVE_PROMPT_20261109 -->
### 🔐 Janela administrativa do Hermes — reutilizar o prompt interativo

## Registro histórico separado

O registro do prompt administrativo interativo foi preservado no owner documental:

```text
docs/CONSCIENCIA/RECEIPTS/HERMES-SUDO-INTERACTIVE-PROMPT-20261109.md
```

A Skill operacional mantém apenas a referência e as regras de segurança. O conteúdo histórico não é instrução automática do Hermes.

`DOCUMENTED != CONSUMED_BY_RUNTIME`
`UNKNOWN != PASS`

<!-- /CENTRALDARK_HERMES_SUDO_INTERACTIVE_PROMPT_20261109 -->

## Always-on rules

- When CHEFE asks whether running Hermes inside an IDE or terminal "improved" the agent, answer in operational terms first: `sim/nao`, what capability improved, and what evidence proves the hosting chain. Do not detour into model-identity explanations unless asked; CHEFE already distinguishes model intelligence from execution capability.
- To prove Hermes is inside PyCharm/JetBrains, inspect the process tree: `pycharm64.exe` -> JetBrains terminal (`OpenConsole.exe`/shell integration) -> shell (`powershell.exe` or equivalent) -> `hermes.exe` -> tool shell. Parent/child PIDs and executable paths are the receipt; do not claim GUI/editor visibility from process ancestry alone.
- Do not treat a Hermes warning as resolved until `hermes --version` says `Up to date` or the remaining blocker is named exactly.
- Do not force a Windows Hermes update through active venv processes unless CHEFE explicitly authorizes `--force-venv`; Windows locks native `.pyd` files and can leave the install half-updated.
- For unattended self-update jobs, prefer `hermes update --yes --keep-stash --no-gateway-restart` so local Hermes source edits stay parked and the updater does not kill the scheduler/gateway running it.
- Use one cron per machine; Hermes cron is local to the profile/machine where it is created.
- For cron output CHEFE must receive later, use a real gateway delivery target such as `--deliver telegram`; `local`/`origin` output may only be visible through cron state/logs in a plain CLI session.
- Prove access from both directions: local SSH/TCP reachability and remote listener/firewall state. A process listening only on `127.0.0.1:PORT` is internal, not publicly open.
- For local Jan/llama.cpp tests, prefer a short direct OpenAI-compatible API smoke test before routing the full Hermes conversation through Jan. The current Hermes session may exceed a small local model's context even when the local API is healthy; prove the local model separately, then decide whether a fresh short Hermes session is needed.

## IDE/terminal hosting proof

When CHEFE asks what terminal or tool Hermes is running under, return the shortest useful receipt:

```text
HOST_IDE=
IDE_PID=
TERMINAL_BRIDGE=
SHELL=
HERMES_PID=
TOOL_SHELL=
WHAT_IMPROVED=
WHAT_DID_NOT_BECOME_VISIBLE=
```

On Windows, this PowerShell probe gives the causal chain without reading secrets:

```powershell
Get-CimInstance Win32_Process |
  Where-Object { $_.ProcessId -eq <IDE_PID> -or $_.ParentProcessId -eq <IDE_PID> -or $_.Name -match 'pycharm|idea|jetbrains|hermes|bash|powershell|OpenConsole' } |
  Select-Object ProcessId,ParentProcessId,Name,ExecutablePath,CommandLine
```

Classify the result as operational adhesion, not hidden vision. Running inside the IDE can improve path correctness, project-context alignment, command execution, test/build proximity, and traceability. It does not by itself expose open editor tabs, selections, inspections, or the live screen.


<!-- CENTRALDARK_MCCC_TRANSICAO_FERRAMENTAS_20261213 -->
**PM runtime selection before repair (13/12/2026):** use [transition/anticipation](../../references/AUTO-MELHORIA-COM-PROVA.md#cristal-transição-entre-ferramentas-e-antecipação) F15/C24. Read installed checkout HEAD and PM committed generation via `pm.environments.committed_venv` / `site_packages`; distinguish launcher Python, selected dependency tree and live session. In Casa HEAD 0f9e30d7d92f, bare Python 3.14.9 lacked ruamel, but PM generation b04697b3412748739b121527afcaa4a5 contained ruamel/yaml. The first bounded selected-interpreter probe timed out at 20 seconds; instrumented replay imported ruamel 0.18.16 in 0.079s and the skills tool in 0.413s, then skill_view succeeded in 9.406s (exit 0). A second replay returned success=true, readiness_status=available, path centraldark-operational-method/Skills/mcp-builder/SKILL.md and setup_needed=false in 4.078s (exit 0). The observed slow stage was recursive candidate discovery, not missing ruamel. Discovery is proven; model-session execution remains PENDING. Do not infer missing PM dependency or run pip, update, repair or gateway restart from the bare probe. Reuse this measured loader proof only while the selected generation and skill fingerprint match; measure the affected import/discovery stage on divergence, preserve active processes/dirty owner, use official PM recovery only when proven and authorized. [Upstream update procedure](https://github.com/NousResearch/hermes-agent/blob/main/website/docs/getting-started/updating.md).
<!-- /CENTRALDARK_MCCC_TRANSICAO_FERRAMENTAS_20261213 -->

## Safe Hermes update procedure

1. Measure current install:
   ```bash
   hermes --version
   hermes update --plan
   ```
2. If the plan is safe, run:
   ```bash
   hermes update --yes
   ```
3. If Windows reports active Hermes Python processes from the same venv, stop and ask CHEFE to close Hermes Desktop/other Hermes terminals, then retry. Do not jump to `--force-venv`.
4. If local changes are stashed or parked, report the stash ref as preserved. Do not call it lost, and do not reapply it unless the task is explicitly to recover local Hermes source edits.
5. Verify fixed point:
   ```bash
   hermes --version
   git -C <hermes-install-dir> status --short
   git -C <hermes-install-dir> rev-parse --short HEAD
   git -C <hermes-install-dir> stash list -n 3
   ```
   Claim success only when the version check reports `Up to date` or equivalent current state.

## Daily self-update cron

Create the same class of job on Casa and VPS, but create it locally on each machine/profile.

Script body, saved as `hermes_auto_update.sh` under that machine's Hermes scripts directory:

```bash
#!/usr/bin/env bash
set -u

echo "=== Hermes auto-update start: $(date -Is) ==="
echo "Host: $(hostname 2>/dev/null || echo unknown)"
echo

echo "--- before ---"
hermes --version || true
echo

echo "--- update ---"
hermes update --yes --keep-stash --no-gateway-restart
rc=$?
echo
echo "update_exit_code=$rc"

echo
echo "--- after ---"
hermes --version || true

echo
echo "=== Hermes auto-update end: $(date -Is) ==="
exit "$rc"
```

Register the job:

```bash
hermes cron create "10 4 * * *" \
  --name hermes-auto-update \
  --script hermes_auto_update.sh \
  --no-agent \
  --deliver telegram \
  "Atualização diária automática do Hermes"
```

On a VPS/service host, schedule gateway restart as a second, later job if restart is desired. Do not combine restart with the self-update job that is running inside Hermes.

## Local Jan/llama.cpp proof and tuning

Use this when CHEFE wants local AI via Jan, a GGUF model, or GPU-assisted local inference without depending on paid remote models.

1. Measure whether Jan is already serving the OpenAI-compatible API:
   ```bash
   netstat -ano | grep -E ':(1337)[[:space:]]' || true
   curl -sS --max-time 10 http://127.0.0.1:1337/v1/models || true
   ```
2. If Jan is closed, start the installed Jan executable and wait for `/v1/models` to expose the expected model. On this Windows house setup the executable may live outside the active Windows user profile, so search before declaring it missing:
   ```bash
   cmd.exe /c start "" "C:\\Users\\danda\\AppData\\Local\\Programs\\Jan\\Jan.exe"
   for i in $(seq 1 45); do
     body=$(curl -sS --max-time 2 http://127.0.0.1:1337/v1/models 2>/dev/null || true)
     printf '%s' "$body" | grep -q 'Jan-v3.5-4B-Q4_K_XL' && { echo "$body"; break; }
     sleep 1
   done
   ```
3. Test Jan directly before testing Hermes routing. Keep the prompt tiny and ASCII-safe when using Git Bash heredocs:
   ```bash
   curl -sS --max-time 180 http://127.0.0.1:1337/v1/chat/completions \
     -H 'Content-Type: application/json' --data-binary @- <<'JSON'
   {"model":"Jan-v3.5-4B-Q4_K_XL","messages":[{"role":"user","content":"Reply exactly: TESTE_LOCAL_OK"}],"max_tokens":24,"temperature":0}
   JSON
   ```
   Passing receipt is an assistant message containing the requested sentinel, plus usage/timing fields from the local API.
4. If the model lists but generation returns `model failed to load`, inspect the Jan log for the actual allocator and device error:
   ```bash
   tail -300 'C:/Users/Administrador/AppData/Roaming/Jan/data/logs/app.log' |
     grep -Ei 'error|failed|llama|model|gpu|vulkan|OutOfDeviceMemory|load:|listening' | tail -120
   ```
5. For Vulkan out-of-memory on the Radeon RX 580, lower the llama.cpp router preset before retrying. Read the file first, then patch only the global knobs:
   ```ini
   [*]
   fit-ctx = 2048
   parallel = 1
   cont-batching = false
   device = Vulkan0
   main-gpu = 0
   cache-ram = -1
   cache-reuse = 2
   ```
   This keeps GPU assist (`Vulkan0`) but avoids the high-context/high-parallel allocation that can exhaust VRAM. Restart Jan/llama-server after changing the preset.
6. Only after the direct API passes, try Hermes routing:
   ```bash
   hermes config get providers.jan
   hermes chat -q 'Responda exatamente: HERMES_JAN_LOCAL_OK' --provider jan -m Jan-v3.5-4B-Q4_K_XL
   ```
   If Hermes reports the conversation is too long, do not call the local model broken. Start a fresh short session or use direct API for the local smoke test; the blocker is session-context size, not model availability.
7. To close the local stack after testing:
   ```bash
   taskkill /IM Jan.exe /F 2>/dev/null || true
   taskkill /IM llama-server.exe /F 2>/dev/null || true
   netstat -ano | grep -E ':(1337)[[:space:]]' || true
   ```
   A remaining `TIME_WAIT` line is normal and is not an active listener.

Return the receipt in this shape:

```text
JAN_API=
MODEL=
DIRECT_LOCAL_COMPLETION=
GPU_DEVICE=
CONTEXT_PRESET=
HERMES_PROVIDER_CONFIG=
HERMES_ROUTING=
FIXED_POINT=
BLOCKER_IF_ANY=
```

## VPS SSH and port proof

CURRENT 16/12/2026 — use the [measured SSH map](https://github.com/ServerVpss/CentralDark/blob/main/CentralDark-Core/docs/CONSCIENCIA/05-SSH-VPS.md#binding-efetivo-do-hermes-na-casa--medição-16122026). On Casa SEGREDO the effective Hermes YAML under HERMES_HOME (%LOCALAPPDATA%\hermes) points to Windows native OpenSSH and the local Git checkout F:\CentralDark. The old openKylin WSL2 distribution was removed. Do not use Git SSH, WSL or the historical alias segredo-vpss as an implicit Contabo fallback.

1. Resolve the configured target from native Windows PowerShell (read-only, without dumping keys):

```powershell
$ssh = 'C:\Windows\System32\OpenSSH\ssh.exe'
& $ssh -G contabo | Select-String '^(hostname|user|port|identitiesonly|stricthostkeychecking) '
& $ssh -o BatchMode=yes -o ConnectTimeout=8 contabo 'hostname; id -un; pwd'
```

   The measured response on 16/12 was vmi3790535 / root / /root, exit 0. Reuse the configured alias and preserve host-key verification; /root is a login directory, not proof of repository identity.

2. When the authorized scope requires listeners/firewall diagnostics, confirm the host first; then run read-only:

```powershell
& $ssh -o BatchMode=yes -o ConnectTimeout=8 contabo 'ss -ltnp; sshd -T 2>/dev/null | grep -E "^(port|permitrootlogin|passwordauthentication|pubkeyauthentication|listenaddress) "'
```

   Read the existing firewall owner if needed; do not change SSH, firewall, host keys, or credentials to make a test pass.

3. For repository/Hermes commands, resolve the correct container, user, workspace, and mount. Previously measured authorized Hermes container workspace: /opt/data/workspace/CentralDark; user hermes. Do not infer the host checkout or mutate production. Test named public ports only in the approved scope; classify open or closed/filtered separately from service readiness.

4. SSH_PASS is separate from API, Hermes, Git, deploy and reverse-route proof. If root/password authentication is observed, report it without changing policy unless explicitly authorized.

## Dual-surface Desktop Preview handoff

For a CHEFE request to map two existing conversations/surfaces, keep the original Hermes Desktop as the executor and use the same round envelope. `desktop_preview` reads the document; `drive_preview` inventories fresh semantic refs and renders its transient mapping overlay. The overlay is instrumentation only.

```text
DISCOVER_A → MAP_A → READBACK_A
→ DISCOVER_B → MAP_B → READBACK_B
→ REMAP_AFTER_EACH_NAVIGATION_OR_FOCUS_CHANGE
→ CORRELATE_OWNER_RECEIPT
```

Unless concurrent bindings are actually exposed, report `PARALLEL_EXECUTION=UNAVAILABLE` and `EXECUTION_ORDER=A→B`; do not claim simultaneous interaction. If `active_tab_id` and URL/title disagree, do not invoke a ref. Reacquire elements, record `FOCUS_CONSISTENCY=UNKNOWN`, and preserve the last good state.

The handoff must carry:

```text
ACTOR=HERMES
ORIGIN_DECLARED=PASS|UNKNOWN
ORIGIN_AUTHENTICATED=PASS|UNKNOWN
SURFACE_ID=
OVERLAY_MAPPING=PASS|UNKNOWN
ACTION=PASS|UNKNOWN|BLOCKED
READBACK=PASS|UNKNOWN|BLOCKED
RECEIPT_ID=ID|UNKNOWN
NEXT_CURSOR=
```

A visible ChatGPT message containing `ACTOR=HERMES` is not authentication. Authentication requires the original Hermes owner receipt/UIA or terminal event correlated to the same intent, turn, surface and target. Keep `COCKPIT_SYNC_ACIONADO`, `READBACK`, `RESULTADO_DO_SYNC` and `CICLO_BILATERAL_COMPLETO` as `UNKNOWN` until independently read back.

## Continuidade do catálogo e diagnóstico recuperado (16/12/2026)

Manter este filho da Skill Mãe como único owner de `centraldark-hermes-operations` no catálogo ativo, em conjunto com centraldark-ops e skill-synchronization. Verificar nome simples, caminho retornado e conteúdo efetivamente carregado; checkout MAIN não equivale à biblioteca Hermes instalada. Uma cópia antiga com autosync=false ainda pode causar colisão. Preservar os pacotes divergentes fora de todas as raízes de busca com manifesto e rollback; não alterar confiança de projetos nem habilitar diretórios externos para esconder uma ambiguidade.

- **MCP OAuth não interativo:** correlacionar primeira falha e servidor, distinguir rejeição de refresh de necessidade de interação, disco/SQLite/rede e processo vivo. Consultar apenas metadados e logs sanitizados; usar o owner centraldark-hub-credential-control-plane e sessão interativa autorizada do servidor exato. Não repetir login em batch, desabilitar indiscriminadamente provedores ou reiniciar gateway para responder diagnóstico. Recuperação exige chamada funcional do MCP afetado; liveness isolada não basta.
- **Supervisão de runner:** confirmar scheduler/heartbeat, última execução real, launcher, listener e conexão GitHub separadamente. Inventariar ações e triggers de tarefas Windows antes de propor alteração. Preservar lifecycle/launcher existentes, não criar segundo cron ou tarefa e não retirar um supervisor sem prova de substituição completa. Uma agenda active ou um cron com exit 0 não prova listener funcional.
- **Gates e autoria:** comparar falhas por nome, causa, SHA e janela para distinguir regressão e baseline; isso nunca dispensa gate obrigatório. Para hash protegido, usar o validador/owner existente e a política vigente, não atualizar o hash para esconder corrupção. Antes de registrar nova regra, localizar o responsável e a formulação equivalente.
- **A2A e interface:** correlacionar identidade do peer, transporte autorizado, task/context ID e efeito efetivo com readback; não confundir catálogo, card, autenticação ou sessão visual com execução. Guardar histórico técnico sem transformar endereços, tokens ou topologias anteriores em defaults.

Proveniência: [resolvedor e colisão comprovados](https://github.com/ServerVpss/CentralDark/pull/1977#issuecomment-7772235227); originais e referências exclusivas arquivados com manifesto SHA-256 `dd82b55869da37ac4e1dad1ae02cbdc5d776f63b8a1ea880aa29fa8723e89e7e`. O restante do material histórico não revalidado permanece preservado, sem promover comandos de K:, Tailscale ou openKylin.

## Receipt shape

Use this compact form:

```text
SSH_HOST=
IP=
USER=
SSH=
ROOT_ACCESS=
PORTS_OPEN=
PORTS_CLOSED_OR_FILTERED=
REMOTE_LISTENERS=
FIREWALL_SUMMARY=
HERMES_VERSION=
UPDATE_STATE=
FIXED_POINT=
UNKNOWN=
```

## Inventário local Hermes para migração (somente leitura)

Use antes de planejar uma migração quando o escopo autorizar apenas inspeção local. Não acesse outros hosts, não copie dados e não altere o runtime.

1. Confirme o `HERMES_HOME` efetivo lendo somente essa variável em `/proc/<pid>/environ` do processo Hermes relevante. Correlacione o processo pelo executável; não despeje ambiente ou linha de comando.
2. Para os caminhos autorizados, registre `realpath` e montagem. Não presuma que o diretório de dados, o runtime e o checkout sejam o mesmo volume.
3. Conte arquivos e bytes por classe de dados. Não liste nomes de sessões, conteúdo privado nem valores de configuração ou autenticação; informe configurações e credenciais somente como caminhos.
4. Conte jobs sem exibir payloads. Use consultas somente leitura para metadados de banco quando autorizadas; não leia conteúdo de conversas, memórias ou sessões para obter métricas.
5. Separe estado persistente de código. Use somente revisão Git local se o escopo vedar fetch. Runtime sem metadados Git não tem revisão comprovada; checkout vizinho não prova o código carregado.
6. Emita recibo com alvo, mounts, métricas, revisão comprovada, lacunas e próximo delta. Não execute o delta sem autorização própria.

Pitfall: varredura recursiva irrestrita pode expor nomes privados. Prefira totais e metadados suficientes para o objetivo.

## Reconciliação somente leitura de serviço Swarm, candidato e staging

Use para comparar a especificação de um serviço Swarm, um contêiner candidato e arquivos de staging antes de qualquer promoção.

1. Reutilize somente uma rota SSH já autorizada e sua confiança de host existente. Use modo não interativo, verificação estrita de host, sem TTY ou encaminhamento. Não compartilhe chaves com subagentes; sem rota independente autorizada, o coordenador executa as leituras em sequência.
2. Separe plano e runtime. Leia campos selecionados da spec do serviço, tarefas recentes e inspeção do candidato: imagem/digest, estado, redes/aliases, mounts, política de atualização/reversão e healthcheck. Não imprima ambiente, argumentos integrais, headers ou labels que exponham rotas administrativas.
3. Não infira vínculo ao serviço pelo nome do contêiner. Correlacione task ID, labels Swarm e estado desejado/atual. Um contêiner `running` sem tarefa atual comprovada não prova que o serviço está atendendo.
4. Leia somente `HERMES_HOME` do processo Gateway e compare o volume declarado no serviço com os mounts reais do candidato. Volumes distintos são owners distintos até prova contrária.
5. Para staging e bancos, use apenas metadados como tipo, tamanho, mtime, dispositivo, inode, caminho real e montagem. Não abra banco ou arquivo de backup, não calcule hash nem rode verificações internas quando o escopo pedir metadados.
6. Correlacione as redes efetivas do proxy e do upstream. Leia apenas labels de backend necessárias, sem regras, caminhos administrativos ou logs brutos. No máximo uma leitura benigna de health pela rede já compartilhada, usando ferramenta já existente e sem expor loopback. Sem rede ou ferramenta disponível, pare essa subfrente; não instale nem crie recursos.
7. Resuma logs pertinentes em categorias de causa e contagens. Sem mensagem causal, classifique o erro como `UNKNOWN`; não infira causa apenas pelo código HTTP.
8. Cruze serviço, candidato, volumes e staging. Preserve um único writer. Não promova, compartilhe banco, altere tráfego ou execute rollback durante o inventário.
9. Proponha correção e reversão sem executá-las. Exija owner/volume confirmados, imagem por digest, tarefa ativa única, rede/upstream comprovados e health seguro. Reversão só está pronta quando a spec e o volume anteriores forem conhecidos.
10. Valide localmente qualquer script antes de enviá-lo por SSH, mantendo comando remoto e corpo separados. Isso evita usar acesso autorizado para descobrir erros de sintaxe.

Pitfalls:
- Spec, tarefa, contêiner e volume são fontes distintas; não use uma para provar outra.
- Réplica desejada sem tarefa ativa continua `0/1`, mesmo com outro contêiner `running`.
- Um volume nomeado na spec pode diferir do volume do candidato; confira source e mountpoint.
- Log com 502 sem causa específica não identifica a falha.

## Hermes: Diálogo Reflexivo da Intenção (2026-11-04)

Em conversas CentralDark, carregar a [skill de diálogo reflexivo](../centraldark-dialogo-reflexivo-da-intencao/SKILL.md) com a Skill Mãe e preservar INTENT_PARENT/NEXT_CURSOR. Não converter observação em novo Goal. Kimetsu Remix e Michelin 3 Estrelas entram de modo proporcional ao trabalho. O Hermes original segue executor único. MARCADOR_RID_HERMES=TRUE.

## Backup e restauracao com retencao explicita

Resolver HERMES_HOME e versao do consumidor real; conferir o help da CLI.
Para backup completo autorizado que deve preservar todas as copias,
usar o comando nativo hermes backup --keep 0, com destino privado e espaco
medido. --quick e snapshot de estado critico, nao substitui backup completo.
A CLI medida usa retencao padrao de tres arquivos de nome padrao; o
chamador de backup completo ignora a poda quando keep=0 e nao gira copias
validas por arquivo incompleto. Nao chamar o helper interno de poda como
se tivesse a mesma semantica. Verificar integridade, tamanho, manifesto e
exclusoes sem expor conteudo. Nunca publicar o ZIP em HTTP ou Git.

Restauracao: verificar a interface hermes import da versao instalada;
--keep-host substitui o agente, preserva ajustes do host e cria ponto de
retorno; --messaging-off desliga os bots importados nesse modo. Testar em
perfil/volume isolado antes de tocar no volume ativo; preservar o undo.
Nao presumir comando hermes export, caminho Hostinger, tamanho fixo ou
equivalencia entre backup e restauracao. Sem prova de restore, manter
RESTORE=UNKNOWN.

Prova 03/12/2026: mesma imagem Docker, hash do modulo backup.py igual,
sem rede/volume de producao: run_backup keep=0 preservou 5 arquivos de
nome padrao; keep=3 preservou 3; arquivo customizado intacto. A fixture
do helper isolado falhou e foi corrigida no nivel da API publica.
[Recibo](https://github.com/ServerVpss/CentralDark/pull/1977#issuecomment-7372560243).

<!-- CENTRALDARK_OMEGA_RESTORE_PROOF_20261203 -->
### Contraprova isolada de restauração e retorno

Prova de 03/12/2026, mesma imagem Hermes da Contabo, sem rede, com
filesystem raiz somente leitura e HOME/volumes temporários sintéticos:
a CLI nativa backup/import incluiu e recuperou configuração, skill, cron,
plugin, sessão e banco de teste; conferiu bytes e integridade SQLite,
preservou gateway_state do destino e rejeitou ZIP com CRC inválido antes
de sobrescrever a configuração. O modo --keep-host --messaging-off
preservou o modelo do destino, desligou o Telegram no config de teste,
transferiu a skill sintética e criou um undo íntegro. Importar esse undo
com --keep-host recuperou a configuração/skill anterior, retirou somente
a skill de teste transferida e preservou o estado do gateway. Seis
verificações aprovadas, separadas da retenção já provada. A primeira
fixture de keep-host falhou antes de executar por biblioteca YAML ausente;
usar o leitor nativo instalado corrigiu a fixture, sem instalar pacote.

Não extrapolar para credenciais, autenticação real, execução de cron,
plugins ou bots, reinício do gateway, restauração do backup integral da
Hostinger ou export/import de perfil TAR. Não executar import no volume
ativo só para provar esta receita. RESTORE_FIXTURE=PASS;
RESTORE_PRODUCTION=UNKNOWN. [Comprovante](https://github.com/ServerVpss/CentralDark/pull/1977#issuecomment-7376003323).

### Continuidade e limites do ambiente

Medir usuário efetivo, raiz do runtime, HERMES_HOME, mounts e permissões
reais; preservar o runtime vivo. Ausência de root/sudo não autoriza
elevação, mudança de isolamento, política de acesso ou outra rota para
contornar uma aprovação. O UID, PID, paths, portas, endpoint OAuth,
contagem de ferramentas e receitas do parent Hostinger do legado são
proveniência, não binding universal da Contabo.

Reusar recuperação determinística e o preflight script-first do owner
vigente quando aplicáveis; recuperar checkpoint/NEXT_CURSOR e revalidar
somente as precondições afetadas. Saída vazia não prova ausência de dados:
consultar resultado persistido ou repetir apenas a leitura discriminante
idempotente, sem reset geral. Não reiniciar, atualizar checkout ou serviço
para responder a leitura. Entregar owner, acesso/execução/conexão provados,
efeito e bloqueio específico.

Para OAuth e credenciais, reutilizar centraldark-hub-credential-control-plane,
sem valores em Git, logs, argumentos ou recibos. Para conexão entre Hermes,
a interface nativa `hermes peer --help` confirmou list/dm/run/status no motor
medido. Resolver api_server e listener reais, usar rota privada/autorizada,
não publicar loopback nem backup para resolver alcance. Reusar o
pareamento e autorização existentes, conferir status e readback da
operação; help ou configuração não comprovam conexão ou execução.
<!-- /CENTRALDARK_OMEGA_RESTORE_PROOF_20261203 -->
