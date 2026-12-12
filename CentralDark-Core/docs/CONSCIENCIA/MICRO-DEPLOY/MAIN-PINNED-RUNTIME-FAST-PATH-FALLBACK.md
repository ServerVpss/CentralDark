# Microdeploy Oficial de Fallback — MAIN-PINNED RUNTIME FAST-PATH

Status: CANONICAL_FALLBACK_RECIPE  
Owner: docs/CONSCIENCIA/MICRO-DEPLOY/  
Authority: SEGREDO/CHEFE  
Truth rule: REALIDADE_IS_JUDGE

## Objetivo

Quando o deploy canônico falhar ou ficar BLOCKED antes de promover um delta válido, usar o mesmo SHA já existente na main para promover somente o owner causal, sem carregar sujeira da VPS e sem criar source paralelo.

## Fórmula canônica

DEPLOY_CANÔNICO
→ PASS: encerra
→ FAIL/BLOCKED:
  → SOURCE_JÁ_NA_MAIN
  → SAME_SHA
  → OWNER_EXATO
  → WORKTREE_LIMPA
  → TESTE_APLICÁVEL
  → COPIA_FILESET_CAUSAL
  → RESTART_ISOLADO
  → HEALTH/PROVA_RUNTIME
  → RECEIPT_RUNTIME_LOCAL
  → RECONCILIAR_RECEIPT_VERSIONADO_NA_MAIN
  → READBACK ou PARTIAL se pendente
  → continuar corrigindo pipeline primário

## Pré-condições

- delta já está em main;
- SOURCE_SHA é explícito;
- owner e fileset causal são conhecidos;
- deploy isolado é tecnicamente seguro;
- teste/health aplicável existe;
- restart/reload isolado existe;
- rollback do mesmo owner é possível;
- UNKNOWN material não vira PASS.

## Receita executável

1. Medir MAIN_HEAD e PRIMARY_DEPLOY_STATE.
2. Só ativar fallback com PRIMARY_DEPLOY_STATE=FAIL|BLOCKED.
3. Confirmar SOURCE_SHA como ancestral/HEAD válido da main.
4. Identificar OWNER e FILESET_CAUSAL.
5. Medir árvore runtime; nunca pull/reset cego em checkout dirty.
6. Criar worktree limpa de origin/main e fixar SOURCE_SHA.
7. Rodar sintaxe/typecheck/build/testes aplicáveis.
8. Copiar somente FILESET_CAUSAL ao runtime.
9. Restart/reload somente do owner.
10. Aguardar readiness.
11. Medir processo, porta, health e efeito esperado.
12. Comparar esperado × observado.
13. PASS de runtime → receipt local já suportado pelo script; conciliar receipt versionado na main + NEXT_CURSOR; local-only fica PARTIAL para selo global.
14. FAIL → rollback do mesmo owner + causa localizada.

## Bindings

REPO=ServerVpss/CentralDark
BRANCH=main
SOURCE_SHA=<sha_exato_da_main>
OWNER=<owner_causal>
WORKTREE=<worktree_limpa>
RUNTIME_ROOT=<caminho-vps>
FILESET_CAUSAL=<lista_exata>
TEST_COMMAND=<teste_aplicavel>
BUILD_COMMAND=<build_ou_NA>
RESTART_COMMAND=<restart_owner>
HEALTH_COMMAND=<health_owner>
ROLLBACK_SOURCE=<runtime_anterior>
RECEIPTS_OWNER=repository
RUNTIME_RECEIPT=logs/receipts/main-pinned-<OWNER>-<STAMP>.json
REPOSITORY_RECEIPT_STATUS=PENDING_UNTIL_READBACK
LEGACY_PR_MOTHER=#1562,#1757

## Exemplo já provado — MCP Admin

SOURCE_SHA=cccf53ef74e45cd6759e650b4889c239378f5a77

FILESET_CAUSAL:
- apps/modulos/mcp/src/admin.js
- apps/modulos/mcp/src/admin-patterns-ui.js
- apps/modulos/mcp/dist/admin.js
- apps/modulos/mcp/dist/admin-patterns-ui.js

Sequência:
- node --check
- typecheck
- testes direcionados
- copiar 4 arquivos para <caminho-vps>
- restart CentralDark-MCP
- provar 127.0.0.1:9100/health = 200
- confirmar dist vivo com o delta esperado

No ciclo que originou esta receita, o deploy canônico falhou antes da promoção por HOME ausente em deploy-guards-dispatcher.sh. O fallback promoveu o mesmo delta já commitado na main.

## Cadeados

NO_UNCOMMITTED_SOURCE_AS_DEPLOY_INPUT=true
NO_FORCE_PUSH=true
NO_BLIND_PULL=true
NO_BLIND_RESET=true
NO_FULL_RUNTIME_COPY_BY_DEFAULT=true
NO_UNRELATED_RESTART=true
NO_SECRET_IN_GIT_OR_LOG=true
PRIMARY_PIPELINE_FAILS_DO_NOT_BECOME_FIXED_BY_FALLBACK=true
MERGED_IS_NOT_DEPLOYED=true
UNKNOWN_IS_NOT_PASS=true

## SAME_SHA

SOURCE_SHA = origem do fileset.
FILES_PROMOTED = derivados do mesmo SOURCE_SHA.
Se o conteúdo mudar depois de extraído, SAME_SHA=false e isso vira DELTA_NOVO.

## Rollback

FALLBACK_RUNTIME_FAIL
→ restaurar FILESET_CAUSAL anterior
→ restart somente owner
→ health
→ registrar FAIL/ROLLED_BACK
→ não usar git reset --hard no checkout sujo da VPS.

## Receipt mínimo

MICRO_DEPLOY_MODE=MAIN_PINNED_FALLBACK
PRIMARY_DEPLOY_STATE=FAIL|BLOCKED
PRIMARY_FAILURE_CAUSE=
SOURCE_SHA=
MAIN_HEAD=
OWNER=
FILESET_CAUSAL=
TESTS=
BUILD=
PREVIOUS_RUNTIME=
DEPLOY_ACTION=
RESTART_ACTION=
RUNTIME_HEALTH=
RUNTIME_EFFECT=
SAME_SHA=
ROLLBACK_TARGET=
SECRET_EXPOSED=false
RESULT=PASS|FAIL|ROLLED_BACK
RECEIPT_OWNER=repository
RUNTIME_RECEIPT_PATH=
REPOSITORY_RECEIPT_STATUS=PENDING|VERSIONED_READBACK
LEGACY_PR_MOTHER_REF=#1562,#1757
NEXT_CURSOR=

## Fingerprint

recipe_version + owner + fileset + test + build + restart + health + runtime_target

SAME_FINGERPRINT
→ REPLAY_BEFORE_REDISCOVERY
→ adaptar somente bindings
→ mesma sequência
→ mesma prova

CHANGED_FINGERPRINT
→ REVALIDATE_AFFECTED_CONE_ONLY
→ DELTA_NOVO

## Evolução da receita sem novas estruturas — 2026-10-23

**Delta do CHEFE:** corrigir a receita e o script atuais antes de pensar em criar ferramenta, runner, processo ou arquivo paralelo. Canonical owners preservados: `scripts/vps/main-pinned-microdeploy.sh`, este JSON/YAML, `.agents/skills/main-pinned-runtime-fast-path/SKILL.md` e o transporte existente `.github/workflows/vps-ssh-exec.yml`.

**Aprendizados comprovados no código anterior:** havia `rm -rf "$SCRATCH"` antes de validar realpath/registro; em cópia parcial, `promoted=1` só era ativado após copiar todos os arquivos; fonte `src/tools/github/github-tools.js` avançou, mas `dist` ainda estava antigo. Estes são gaps materiais, não motivos para um novo executor.

**Correção no mesmo script:**
1. Validar realpaths e roots de produção **antes** do primeiro reset/clean; scratch existente não registrado → `KEEP_ACTIVE`, não apagar.
2. Para ferramentas MCP, exigir par `src + dist` no fileset e compilar `tsc` em worktree limpa, usando dependências **já presentes na VPS**, sem `npm install` no runtime. Testar em scratch antes de qualquer cópia.
3. Fazer backup integral de todos os arquivos antes de qualquer promoção e ligar rollback **antes** da primeira cópia. Restarts somente no owner causal.
4. Preservar count/catálogo: crescimento de uma ferramenta exige readback posterior por `mcp_admin_catalog`; **commit, teste e contagem não equivalem à prova runtime**. Rollback para redução/incompatibilidade.
5. SSH apenas como transporte autorizado: workflow existente aceita vários `--file` via string separada por vírgulas, sem comando shell arbitrário e com fingerprint de host verificado.

**Reuso/receipts:** commit `43baf2b03c1ea9fd8fc01b25652a175f48b2f22a` registra `admin_ssh_microdeploy` na fonte; commit `715be9c7826612580a902f041d1b15264701c6c7` cobre regressões; run `39912949599` foi bloqueado por faturamento **antes** de executar SSH. O runtime ainda expôs 141 tools e não a nova, logo `DEPLOY_STATE=PENDING`. Os três runners offline removidos continuam apenas como inventário histórico. Não reconstruir CI pesado.

**Consumo coerente da receita:** a entrada `admin_ssh_microdeploy` agora valida lista CSV de até 8 arquivos, owner exato, ausência de duplicatas e par MCP `src/dist`, repassando a mesma entrada ao workflow existente. Casos negativos e dry-run positivo foram incorporados ao arquivo de testes já existente, sem arquivos novos. O status continua `COMMITTED_NOT_DEPLOYED` até contraprova.

**NEXT_CURSOR:** testar sintaxe, validar testes do código no SHA exato, dry-run do executor na worktree segura, promover somente owner `mcp` quando a rota permitir, verificar `mcp_admin_catalog(filter=admin_ssh_microdeploy)`, `mcp_policy_summary`, health, efeito e receipt. Se não houver prova de runtime, classificar `PARTIAL`; não apagar worktrees de terceiros nem reexecutar descobertas para mesmo fingerprint.

### Contraprova da evolução in-place — 23/10/2026

- Commit `04febfa3b0de5e4479efd9b1abe3a2a732105f69`: **seis owners existentes** ajustados (script de microdeploy, workflow SSH, JSON/YAML, esta receita humana e skill); nenhum script/skill/runner paralelo criado. Guard de scratch e rollback de cópia parcial incorporados.
- Commit `3a70583233ce8e6d07ebe3a0d25ad734ab2a8ce8`: tool admin e **o arquivo de testes existente** ampliados para CSV com escopo e par source/dist; fonte e teste apenas versionados, não implantados.
- Contraprovas automáticas via **MCP CentralDark**: `bash -n` no script de microdeploy = PASS; `yaml.safe_load` + `bash -n` no workflow = PASS; `json.load` na receita JSON = PASS; `yaml.safe_load` no binding = PASS; `node --check` na ferramenta e no arquivo de testes = PASS. Readback da `main`: sete arquivos têm os deltas esperados.
- Limite de prova: teste `node --test` na scratch de deploy = **PENDING**; build `tsc` na scratch = **PENDING**; SSH fim a fim = **BLOCKED_GITHUB_HOSTED_BILLING**; tool `admin_ssh_microdeploy` no runtime MCP = **UNKNOWN/NOT_SEEN**; produção não foi reiniciada. Sintaxe verde **não** é runtime verde.
- Reaproveitamento obrigatório: `REPLAY_BEFORE_REDISCOVERY`, revalidar só cone causal se fingerprint mudar, registrar falha pontual no mesmo owner; não repetir a migração inteira quando houver apenas um teste pendente.

**NEXT_CURSOR material:** executar `--dry-run` no SHA exato com scratch protegida; provar tsc e `node --test` na VPS; só promover MCP quando for seguro e permitido; conferir `mcp_admin_catalog(filter=admin_ssh_microdeploy)`, `mcp_policy_summary`, health, restart isolado e receipt. Falha financeira no hosted não se resolve disparando CI pesado repetidamente.

## Sem runner pago — rota MCP direta (2026-10-23)

Diretriz expressa: não depender de GitHub-hosted runner pago. Workflow `.github/workflows/vps-ssh-exec.yml` transformado em legado inerte (`if: false`), com zero jobs de deploy e sem runner hospedado. O run #39912949599 é histórico; não é requisito de pagamento nem bloqueio arquitetural do deploy nativo.

**Fluxo normal:** `JARVIS → MCP_CENTRALDARK → centraldark_deploy_micro_fallback → scripts/vps/main-pinned-microdeploy.sh → scratch segura → build/teste na VPS → promoção causal → health → receipt/rollback`. GitHub serve somente para fonte `main/SHA` e versionamento, sem CI obrigatorio. SSH privado Casa/Tailscale continua transporte opcional.

O alias admin legado `admin_ssh_microdeploy` deixa de disparar Actions e somente orienta status/plano da rota nativa. A execução real permanece sob o `mcp_admin_call` e a tool `centraldark_deploy_micro_fallback`, com autorização/auditoria independentes. Nao executar uma ferramenta destrutiva por chamada interna de alias.

**Prova atual:** as leituras MCP/VPS e GitHub são operacionais; dry-run via ferramenta nativa foi bloqueado pela segurança da plataforma, logo `DEPLOY=UNKNOWN`. Não contornar isso por outro caminho. NEXT_CURSOR: validar alterações do commit, instalar pela rotina permitida e medir health/catálogo/receipt sem sobrescrever checkout da VPS.

## Prioridade global de receita — prova de fonte 2026-10-23

**Lei P0 GLOBAL RECIPE FIRST.** Não é opção do agente e não depende de mensagem na conversa. **Antes de qualquer feito operacional:** recuperar intenção vigente, owner, receita e checkpoint; comparar a validade da prova pelo mesmo SHA, fileset, fingerprint, escopo, efeito e frescor; reutilizar se realmente equivalente; se divergente, alterar **a própria receita/script/skill** existente; executar delta mínimo permitido; medir efeito, rollback se necessário, escrever receipt e NEXT_CURSOR. Se não houver receita pertinente, consultar o catálogo existente primeiro, não criar estrutura paralela.

**Pontos reais de execução versionados na main:**
- `apps/modulos/mcp/src/tools/core/mcp-admin.js`: `mcp_admin_call` chama `canonicalRecipeFirstPreflight` antes do handler. Portanto cobre as missões Hermes/Hub que usam o dispatcher e bridge OAuth/Hub. A autorização/auditoria posterior permanece, sem synthesize/ignorar consentimentos.
- `apps/modulos/mcp/src/mcp-server.js`: entrada direta HTTP/stdio consulta a mesma preflight, antes do handler. Prova de código não representa servidor já recarregado.
- `apps/modulos/mcp/src/tools/deploy/centraldark-capabilities.js`: função reaproveitável faz seleção da receita e bloqueio de escopo; diagnósticos read-only continuam possíveis para reparar fontes ausentes. Em migração, o executor MCP nativo admite receita legada **apenas** no caminho nativo e com SHA explícito em promoção.
- `apps/modulos/mcp/src/tools/github/github.js`, `github-tools.js` e `github-write.js`: `vps-ssh-exec.yml` e ID `301288932` são rejeitados em `ServerVpss/CentralDark`; outros workflows fora do alvo continuam com seus controles.
- `apps/bot-telegram/CENTRALDARK-MANDATORY-RULES.yml` e `.agents/skills/main-pinned-runtime-fast-path/SKILL.md`: portadores da mesma prioridade 0 para consumidores/agentes; sem segundo dispatcher, cron, agent ou recipe.

**Hermes — delta recebido:** o CHEFE relatou commit local `2d3972c827ce2786de6da24cbd9e75de589d834c` no mesmo `scripts/vps/hermes-self-evolution-current-model.sh`, com donor pinado `0a929e3aa20e15cf04dc7c28492a7d41a5139125`, provisionamento de `.venv`, import do executor e opção `--self-provision-only`. Testes reportados: `12 passed, 2 subtests passed`, `bash -n`, `py_compile`, `git diff --check`. **Limite de prova:** não foi possível buscar esse commit remoto; a main consultada ainda continha versão anterior. Não atribuir `DEPLOYED`, `PR_CREATED` ou `LIVE` à informação local sem readback de branch e runtime.

**Commits da prioridade e cadeado:** `6153b75555101d8f31189ce1daf973a1d7ffc16c` (dispatcher + entrada MCP + contratos), `d0289679973c88f059bfac1321779f523e31aebf` (duplo dispatch guard), `06ee5679dcccd07dbbd60d2648f8157201e35b0c` (bootstrap resiliente), `a4634a0cc44edfb314539a57c77c1226ca37066e` (read-only sem deadlock). Testes de sintaxe de `mcp-admin.js`, `centraldark-capabilities.js`, `github.js`, `github-tools.js`, `github-write.js` e `admin-ssh-microdeploy.test.mjs` observados PASS; `mcp-server.js` e parsers adicionais não tiveram PASS de shell por restrição de ferramenta. Teste funcional de node e deploy real permanecem pendentes.

**Contraprova runtime:** o MCP ativo ainda retornou `runtimeTools=141`, `admin_ssh_microdeploy=0` e receita `primaryPath=github_actions_canonical_deploy`. Isso confirma **SOURCE_COMMITTED != RUNTIME_DEPLOYED**. Nenhum deploy/restart foi realizado nesta atualização.

**NEXT_CURSOR:** ao retomar, buscar esta receita P0 antes de investigação; confirmar commit/PR Hermes publicado; implantar deltas MCP pela rota nativa autorizada com snapshot de scratch segura, SHA exato, build/teste e health; ler `mcp_admin_catalog` e `centraldark_deploy_recipe_status` no runtime; só então selar `GLOBAL_RECIPE_FIRST_LIVE=PASS`. Nunca repetir CI hospedado nem passar por ferramenta bloqueada por plataforma.

### P0 MCP — checkpoint de promoção 45922fba (2026-10-23)

**Intenção:** fechar o amarelo de `GLOBAL_RECIPE_FIRST_LIVE` no mesmo MCP, sem segundo executor, time, workflow, CI pago ou reset indiscriminado.

**Código e receita existentes corrigidos:** [`45922fbaba6358fe8f22604f866983b1b36b5084`](https://github.com/ServerVpss/CentralDark/commit/45922fbaba6358fe8f22604f866983b1b36b5084) ampliou `scripts/vps/main-pinned-microdeploy.sh` para os sete pares `src/dist` do owner MCP (servidor, dispatcher, preflight e cliente GitHub) e o JSON de prioridade zero, totalizando **15 arquivos**. Compilação pelo `tsconfig.json` no scratch da VPS e `node --test` de `admin-ssh-microdeploy.test.mjs` + `centraldark-capabilities.test.mjs` antes de promoção. Bloqueios de scratch, lock, backup pré-cópia, rollback e health do owner permanecem.

**Readback da `main` pelo MCP:** JSON parse = PASS, `global_recipe_priority.priority=0`, `primary_path=mcp_centraldark_native_vps`, fileset=15 sem duplicatas, 7 pares completos. `bash -n` do shell = PASS; `node --check` do servidor e do teste = PASS. Não houve teste funcional completo do novo módulo no runtime, build real do scratch ou promoção.

**Readback do runtime pelo MCP no mesmo turno:** `mcp_admin_status.runtimeTools=141`, catálogo `v1-f8ff6720fec3`; `centraldark_deploy_recipe_status.primaryPath=github_actions_canonical_deploy` (ANTIGO); health público `ok=true`, `toolCount=153`; scratch `DRIFT` mas `dirty=false`. Checkout principal da VPS permanece em `48827a6f` com deltas locais não pertencentes a esta missão. **Não houve alteração em produção.**

**Bloqueio observado:** `mcp_admin_call(tool=centraldark_deploy_micro_fallback, dryRun=true)` foi recusado pelas configurações de segurança da plataforma (antes de retornar plano). Não redirecionar execução por `execute_command`, Hermes, SSH, outra ferramenta ou qualquer passagem indireta para contornar esse bloqueio. Outros comandos de validação não mutantes foram permitidos em parte; isso não concede permissão executora.

**Estado medido:** `SOURCE_READY=PASS`, `SCRIPT_SYNTAX=PASS`, `RECIPE_P0=PASS_ON_MAIN`, `RUNTIME_P0=NOT_INSTALLED`, `EXECUTION=BLOCKED_BY_PLATFORM`, `GLOBAL_GREEN=NO`.

**Correção complementar do mesmo owner:** `9ded53c58d5c54f22586b03dc5b14f07ced0f6b7` permitiu na validação de owner MCP **somente** o caminho da receita JSON P0 fora de `apps/modulos/mcp/`, conciliando a allowlist do script com a tool nativa; outros docs continuam bloqueados. Testes negativos foram acrescentados nos dois arquivos de teste existentes. `bash -n` do script, `node --check` da tool nativa, do alias admin e dos dois testes = **5/5 PASS (sintaxe)**. Build real/testes funcionais não executados. Contraprova viva repetida: `runtimeTools=141`, `primaryPath=github_actions_canonical_deploy`, `admin_ssh_microdeploy=0`, scratch `DRIFT` mas `dirty=false`.


**NEXT_CURSOR único:** quando a execução da tool nativa for liberada pelo fluxo autorizado, recuperar `global_recipe_priority.executable_handoff`, fixar novo SHA da main, conferir fingerprint prévio, fazer `dry_run` na mesma rota, testes/build na scratch com cadeados, aprovação aplicável, promoção do owner, health, leitura de `mcp_admin_catalog` e `centraldark_deploy_recipe_status` e receipt no mesmo owner. Apenas então mudar `RUNTIME_P0` para PASS. Nunca redescobrir ou criar novo script para este mesmo fingerprint.

### Quatro processos MCP sem P0 — diagnóstico de runtime (23/10/2026)

**Origem exata do amarelo:** leitura não mutante pela rota MCP CentralDark, correlacionando `ps`, `/proc/<pid>/cwd`, hierarquia de pais, `systemctl show`, receita JSON local e sinais `grep` nos arquivos `src/dist`.

- Serviço HTTP real: `centraldark-native-mcp-http.service`, `ActiveState=active`, PID `4126306`, porta `9100`, `/health.ok=true`, `toolCount=153`.
- Processos MCP administrativos `--stdio --compact --admin`: PID `2991293` (descendente de `hermes`, iniciado em 22/10), PID `657296` (filho indireto de Hermes, iniciado em 23/10), PID `4105710` (filho de `sshd-session`).
- Os **quatro executáveis em execução** foram associados aos seus diretórios de artefatos: em `dist/tools/deploy/centraldark-capabilities.js`, o marcador `canonicalRecipeFirstPreflight` está **ausente nos quatro**. Conferência separada de `src` e `dist` do checkout principal: P0 também ausente em `mcp-server.js`, `tools/core/mcp-admin.js`, `tools/deploy/centraldark-capabilities.js`. Cadeado novo ausente nos módulos `tools/github/github*.js` locais.
- Receita do checkout principal (HEAD `48827a6f`): `primary_path=github_actions_canonical_deploy`, `global_recipe_priority` ausente. `mcp_admin_status.runtimeTools=141`; `centraldark_deploy_recipe_status.primaryPath=github_actions_canonical_deploy`. `origin/main` cache local estava defasado de GitHub; nunca tomar esse cache como main remoto atual.
- **Conclusão restrita:** o amarelo não é somente UI/cache; código binário P0 ainda não está instalado nos processos inspecionados. Não afirmar qual dos 3 STDIO é a sessão desta conversa sem correlação por conexão/correlation id; todos foram medidos com a versão anterior.
- **Integridade:** nenhum processo foi encerrado, nenhum checkout foi resetado, nenhum serviço reiniciado. O checkout principal tem deltas locais e deve permanecer `KEEP_ACTIVE`. A chamada de microdeploy nativa previamente foi bloqueada pela política da plataforma: **não executar equivalentes por shell, SSH, Hermes ou ferramentas alternativas para contornar a decisão**.

**NEXT_CURSOR já preparado:** usar a `global_recipe_priority.executable_handoff` do JSON atual na `main`, sem nova ferramenta ou receita. Quando o executor autorizado estiver disponível: medir SHA real de main, confirmar scratch registrado/limpo, build e testes funcionais, dry-run permitido, promover fileset 15 do owner MCP por `centraldark_deploy_micro_fallback`, conferir no processo da porta 9100 e nos STDIO conectados `canonicalRecipeFirstPreflight`, prioridade P0, cadeado `vps-ssh-exec.yml`, `mcp_admin_catalog`, receita carregada, health e receipt. **PASS exige efeitos medidos no runtime, não só commit.**

### Cockpit consumidor de prova P0 — readback escopado (23/10/2026)

**Intenção do CHEFE:** JARVIS atua como coordenação e executor quando há ferramenta autorizada. Hermes reutiliza esta mesma receita. Um segundo agente só faz **contraprova independente**, sem exigir ao CHEFE que instale agentes, execute comandos manuais ou crie roteiro paralelo.

**Fonte/owner evoluídos na `main`, sem estrutura nova:**
- `apps/modulos/mcp/src/index.js`: a rota pública **existente** `GET /health` agora calcula `recipeFirst` da preflight nativa e da função pura `assertNoRetiredCentralDarkHostedDeploy`, verifica alias `admin_ssh_microdeploy` no catálogo do mesmo processo e expõe `scope=MCP_HTTP_ONLY`, `status=PASS|DRIFT`, `codeStatus` e `proofLevel`. Não chama ferramenta mutante nem publica credenciais.
- `apps/modulos/mcp/src/tools/deploy/centraldark-capabilities.js`: o mesmo dispatcher/reader dá prioridade à receita instalada **ao lado do bundle** (`RUNTIME_OWNER_FIRST`). Checkout só é fallback em ENOENT/ENOTDIR; JSON ilegível ou inválido bloqueia mutação com `CANONICAL_RECIPE_READ_FAILED_LOCKED`.
- `apps/instinto-superior/src/lib/conexoes.functions.ts`: a função SSR existente, após **Supabase auth + admin role**, mede Hub `/health`, MCP `/health` e MCP `/tools.json`, compara catalogVersion + toolCount + presença da tool e só considera P0 `PASS` quando a resposta aponta preflight correta, prioridade 0, alias e cadeado hospedado. Estado `UNKNOWN` não vira verde por HTTP 200.
- `apps/instinto-superior/src/components/central/ConexoesCentralDark.tsx`: reusa cards OAuth/Hub/GitHub/Drive/VPS/Cofre; estados GitHub/Drive são lidos do broker e requerem teste recente, Cofre não é declarado montado, botão Atualizar recarrega duas leituras.
- `apps/instinto-superior/src/components/central/HudDeterministico.tsx`: atualiza só o **campo existente** `Receita em uso` com o mesmo cache autenticado `["centraldark","saude-hub-mcp"]`; sem mudar número, ordem ou identidade dos quadros.
- `scripts/vps/main-pinned-microdeploy.sh`, JSON e skill MAIN-PINNED: 17 arquivos causais MCP (8 pares src/dist, JSON) e receituário de build, rollback/health e provas. Não criar CI hospedado nem dispatcher paralelo.

**Commits relevantes:** `e98ede3242f9c7de27b4f3b4e28f50ed2cd2848e`, `ac71e021f4d0a415fb3b98de22a8d74c1ebc9cb9`, `d54715ee75f8faf21487f3917b2063816e119c78`, `f3ba0fafd1164af312bfb4c0e446e0c43d449fde`. Testes de sintaxe **efetivamente observados**: MCP index + módulo de receita + shell `bash -n` = PASS; backend TypeScript passou transpile-check; checagem de TSX e algumas execuções do verificador foram bloqueadas pela política do cliente. Testes unitários funcionais, build completo e tela autenticada **ainda não** receberam PASS.

**Contraprova real anterior a qualquer promoção:** `/health` público da porta 9100 `ok=true`, `toolCount=153` **sem** campo `recipeFirst`; MCP administrativo ainda `runtimeTools=141`, `primaryPath=github_actions_canonical_deploy`, checkout VPS em `48827a6f` com alterações locais alheias. Isso prova `SOURCE_COMMITTED != RUNTIME_INSTALLED != COCKPIT_UI_PROVEN`.

**Roteiro de contraprova do segundo agente (READ-ONLY, sem nova receita):** recuperar este receipt e o JSON `global_recipe_priority.executable_handoff`; verificar SHA exato da `main`; conferir `GET /health` + `GET /tools.json` do MCP e `centraldark_deploy_recipe_status`; verificar que `recipeFirst.status=PASS` no processo HTTP **somente após a instalação permitida**; inspecionar na sessão autenticada do cockpit os cards `MCP`, `GitHub`, `Drive`, `Cofre` e o campo `Receita em uso`, com timestamp e screenshot; comparar a origem Hub/broker. Reportar falhas por escopo, sem atribuir ligação a Gemini/Claude/Hermes STDIO por simples coexistência.

**NEXT_CURSOR:** instalar/promover MCP e cockpit somente pelas próprias rotas existentes **quando autorizadas** e após build/testes; nenhuma tentativa de contornar bloqueio da plataforma com shell, SSH, Hermes ou CI alternativos. Após instalação medir health/catálogo/receita no processo e interface na Casa (cockpit local `8080` conforme prova histórica; estado atual ainda não medido), publicar receipt com SHA+owner+efeito e trocar o amarelo apenas nesse escopo. Preservar checkout da VPS dirty e instâncias existentes.

## Nome canônico

MAIN-PINNED RUNTIME FAST-PATH

Alias: MICRODEPLOY OFICIAL DE FALLBACK

## Single Reusable WorkTree — scratch canônico

O fast-path usa **um único WorkTree descartável/reutilizável** para todos os agentes. Não criar worktrees de agente de longa duração.

    SINGLE_REUSABLE_WORKTREE=true
    AGENT_USES_CLEAN_WORKTREE=true
    RESET_AFTER_EACH_AGENT_RUN=true
    NO_LONG_LIVED_AGENT_WORKTREES=true
    DIRTY_WORKTREE_FORBIDDEN_AT_HANDOFF=true

Binding canônico:

    CANONICAL_SCRATCH_WORKTREE=<caminho-vps>
    WORKTREE_IS_DISPOSABLE=true
    WORKTREE_RESET_BEFORE_USE=true
    WORKTREE_RESET_AFTER_USE=true
    RUNTIME_IS_NOT_SCRATCH=true
    RECEIPT_BEFORE_CLEANUP=true
    LOCK_REQUIRED=true

Fluxo:

    AGENTE_ENTRA
    → adquirir LOCK
    → validar caminho exato do scratch
    → fetch origin main
    → reset do scratch para origin/main
    → clean total somente do scratch
    → aplicar delta exato
    → testar
    → copiar somente owner aprovado para runtime
    → restart isolado
    → provar
    → receipt
    → reset/clean do scratch
    → verificar scratch limpo
    → soltar LOCK

Cadeado crítico:

    git reset --hard
    git clean -fdx

só podem rodar quando:

    REALPATH == <caminho-vps>
    AND RUNTIME_ROOT != REALPATH
    AND PRIMARY_REPO_ROOT != REALPATH

É proibido executar reset/clean destrutivo em:
- <caminho-vps>
- runtime vivo
- checkout principal
- worktree não reconhecido pelo binding canônico

Receipt ocorre **antes** do cleanup final. Handoff só ocorre com scratch limpo.

## Conciliação CURRENT — PR-mãe aposentada (11/10/2026)

Owner: `docs/CONSCIENCIA/LEDGER-SURFACE-ANCHOR.md` (`PR_MOTHER_ROLE=RETIRED`). #1562/#1757 permanecem somente como proveniência. O script `scripts/vps/main-pinned-microdeploy.sh` já escreve receipt **local** em `logs/receipts/`, mas **não o comita automaticamente**. Para selo global, publicar receipt versionado no repositório com readback de SHA; se pendente, classificar PARTIAL. Nenhum passo mutante, lock, permissão ou comando de reset é alterado por este delta documental.


## Runtime Docker + receipt de falha — 2026-12-03T10:49:36.322Z

**Medição real da Contabo:** o owner MCP público roda no container `centraldark_mcp-mcp-1`, imagem `centraldark/mcp:e2f8adc4-oauth-stepup`, `WorkingDir=/app/CentralDark-Core/apps/modulos/mcp`, comando `node dist/index.js` e política `unless-stopped`. O DEV separado roda `node --watch src/index.js`. Portanto, o caminho systemd do owner MCP não representa o runtime medido.

**Delta no executor existente:** `scripts/vps/main-pinned-microdeploy.sh` passa a usar Docker como driver padrão do owner MCP, com override explícito por ambiente; a promoção continua causal e MAIN-PINNED, mas copia o fileset validado para o filesystem do container, reinicia somente o mesmo container e prova health. O par `src/device-pairing.js + dist/device-pairing.js` entra na allowlist/build existente. Nenhum segundo executor é criado.

**Receipt/rollback:** o receipt evolui para `centraldark.main-pinned-runtime-fast-path.receipt.v3` com `operation_id`, `resource_id`, runtime driver, fileset, exit code, fase de falha e estado do rollback. Falha posterior ao armamento do trap deve persistir receipt **antes** da limpeza; rollback restaura o snapshot do mesmo container e reinicia o mesmo resource. Os gates do manifesto permanecem falsos até replay real autorizado e contraprova de compensação dupla.

**Limite:** código/testes e documentação não equivalem a deploy. A quarentena permanece até prova pelo dispatcher autorizado; não usar SSH, outro executor ou alteração do manifesto para contornar o gate.


## Prova controlada sem restart do código promovido — 2026-12-03

O executor existente ganhou um modo **exclusivo de prova**, não um segundo motor. Quando `proofFailAfterPromotion=true`, o fileset causal é promovido e conferido, mas a execução falha deliberadamente **antes** do restart. O trap restaura o snapshot; como o runtime novo não chegou a reiniciar, a compensação evita um restart desnecessário e valida health/identidade sobre o processo anterior.

Antes da promoção real, o mesmo receipt v3 persiste um intent `PREPARED` por escrita atômica + fsync + readback. Um `PREPARED` antigo/corrompido para o mesmo owner/resource bloqueia replay automático. O receipt final preserva a fase original da falha. Em modo de prova, o restore é repetido e cada passagem compara SHA do destino com SHA do backup.

A identidade Docker passa a registrar container ID, image ID/ref e fingerprint da configuração (WorkingDir, Cmd, network, restart e mounts), verificando que o mesmo resource permanece após restart/rollback.

**Importante:** implementação e testes não viram gate verde. `ACTION_PROVED`, `RECEIPT_PERSISTED`, `COMPENSATION_EXECUTED`, `ORIGINAL_STATE_RESTORED` e `DOUBLE_COMPENSATION_SAFE` só podem mudar após replay real autorizado e readback independente.


## Descoberta de caminhos executáveis — 2026-12-03

A contraprova do arquivo bruto encontrou literais `<caminho-vps>` no executor. Eles eram sintaticamente válidos, mas incompatíveis com o gate que exige caminhos absolutos. O executor agora descobre a raiz pelo próprio checkout (`git rev-parse --show-toplevel` a partir do diretório do script), com overrides explícitos por ambiente para repo, target MCP, backup, tmp e PM2. Nenhum caminho de produção é fixado no código-fonte.

O teste de regressão exige ausência total do placeholder no script. Essa correção é **fonte**, não prova de deploy; os cinco gates continuam falsos.


## Layout real do MCP Docker e fileset causal — 2026-12-03

- Contabo: produção executa `node dist/index.js` e não possui diretório `src`; DEV usa `node --watch src/index.js` com fonte montada somente para leitura. Não tratar DEV como destino do executor de produção.
- Manter o par causal `src/device-pairing.js + dist/device-pairing.js` validado no Git MAIN-PINNED e no build. Para o owner MCP Docker, resolver os caminhos reais sob `CentralDark-Core/` no checkout e na worktree.
- Exceção MVP estrita: somente o `src/device-pairing.js` do par pode ser classificado como source-only, quando a ausência de todo o diretório src e o entrypoint dist regular forem medidos. Qualquer outro arquivo ausente, diretório parcial, symlink ou consulta inconclusiva bloqueia. Em layout FULL, exigir ambos os alvos.
- Receipt v3 preserva `fileset` causal e registra `runtime_layout`, `runtime_fileset` e `source_only_fileset`; baseline, backup, promoção e rollback abrangem somente os alvos reais. Conferir identidade e layout antes da mutação e após compensação.
- Contraprova em fixture isolada (Docker simulado, funções do executor): `scripts/vps/tests/main-pinned-microdeploy-contract.test.sh`. Não equivale a build do produto, deploy, recibo ou rollback real. TypeScript/dependências do checkout Contabo ainda precisam de ambiente apto; nenhum gate do manifesto é liberado por esta revisão.

<!-- CENTRALDARK_DEV_FIRST_PROMOTION_REPLAY_20261207 -->
## Padrão CHEFE — Forja primeiro, promoção comprovada e microdeploy causal (07/12/2026)

Decisão explícita do CHEFE: reutilizar este comportamento nas próximas entregas, no mesmo fluxo e owners existentes. Esta seção operacionaliza a chave de `RULES.md` (workflow travado não paralisa entrega autorizada), não concede acesso administrativo, não desativa checks obrigatórios e não cria outro sincronizador, executor, manifesto, relógio ou CI.

1. **Medir:** recuperar BOOT/LEIA, owner, último recibo, HEAD/base e destino vigente. Ativar a Multibússola quando houver dúvida material; narrar fontes e resultados reais, sem transformar transporte em prova.
2. **Forja/DEV:** usar checkout isolado íntegro no SHA candidato, sem tocar em trabalhos ativos. Conferir blobs críticos e dependências do lock. Testar build/typecheck, envelopes, handshake e OAuth, regressões e microdeploy conforme o cone causal. Completar dependências ausentes na bancada e repetir somente os testes afetados. Quando houver fixture Linux, executar no Linux existente; não contar skip como PASS.
3. **Triagem:** distinguir startup_failure da plataforma de falha do código. Testes locais não substituem checks obrigatórios. Revalidar diff, escopo, conflitos, HEAD/base, reviews, credenciais e proteções aplicáveis. Só promover pela rota normal GitHub aceita, com autorização vigente e SHA esperado; conferir MAIN e os blobs testados após a promoção.
4. **Produção:** sincronizar somente fonte aprovada da MAIN pela rotina existente; sincronização não é implantação. Fixar SOURCE_SHA e fileset causal, verificar receita, catálogo/manifesto, autorização administrativa, layout e identidade do runtime. Plano preparado não equivale a dry-run executado; dry-run não equivale a apply. Preservar Hermes funcional, volumes, memórias, serviços vizinhos e checkout ativo.
5. **Prova:** executar microdeploy somente quando autorizado pelos gates vigentes; verificar backup, receipt, health, identidade, efeito, hashes e rollback quando necessário. Registrar FAIL/PENDENTE e motivo reais, corrigir o menor delta no owner, repetir só após nova evidência. Registrar recibo no fio existente antes de limpar a bancada pelo guard canônico e comprovar ausência. Reutilizar as provas válidas em futuras missões.
6. **Quarentena:** autorização expressa do CHEFE permite iniciar a revisão individual, não preencher gates de runtime com resultados de fixtures. Se o dispatcher bloquear, preservar o bloqueio e identificar o caminho legítimo de prova/revisão do manifesto; não utilizar SSH como desvio de autorização. Não habilitar outras ferramentas.

### Contraprova material — PR #2255

- Candidato `7e8c9e5faadc5edc5b3d55719e5a87ad946269d9`: build/typecheck PASS; 26 verificações HTTP/OAuth SRC/DIST, 40 de envelope SRC/DIST, 23 testes Node de microdeploy e 10 cenários shell de compensação em fixture Linux, todos aprovados. Dependências SDK 1.32.2, Zod 4.6.7, TypeScript 5.9.3 do lock. Prova [7478832382](https://github.com/ServerVpss/CentralDark/pull/2255#issuecomment-7478832382).
- Squash normal autorizado/aceito: MAIN `2dfb0aefb7207cc8b56dd7a3740b59284886043f`, sete blobs idênticos, sem alterar proteções. GitHub Actions startup_failure permaneceu; não declarar CI verde. Prova [7478891542](https://github.com/ServerVpss/CentralDark/pull/2255#issuecomment-7478891542).
- Bancada exclusiva `F:\.tmp\cd-pr2255-http-7e8c9e5` removida pelo guard com readbackAbsent=true; checkout CASA preservado `7656b9b7178523c4179db7a70ee88f4a8ea1b31a`.
- Contabo: MCP Docker PROD 9100 saudável e DEV 9102 ativo na medição; checkout VPS tinha três alterações rastreadas. Plano de quatro arquivos SRC/DIST preparado. Dispatcher bloqueou dryRun com DESTRUTIVA_EM_QUARENTENA antes do executor (auditSeq=9). Prova [7478907237](https://github.com/ServerVpss/CentralDark/pull/2255#issuecomment-7478907237).
- Readback do manifesto vigente `0d8f19828cd39e4203dcd2637d9ee0045bd90686`: os cinco gates ACTION_PROVED, RECEIPT_PERSISTED, COMPENSATION_EXECUTED, ORIGINAL_STATE_RESTORED e DOUBLE_COMPENSATION_SAFE continuam false. A prova simulada não autoriza movê-los para true. A projeção DIST_ONLY do executor atualmente admite source-only somente para device-pairing; mcp-server e tool-result-envelope exigem revisão causal dessa projeção e teste de pares antes da promoção em container sem src.

FIXED_POINT_LOCAL=PASS; MAIN_PROMOTION=PASS; MICRODEPLOY_RUNTIME=PENDENTE; QUARANTINE_REVIEW=PENDENTE; RUNTIME_AUTOMATION=PENDENTE.
NEXT_CURSOR=VALIDAR_PROJECAO_FILESET_NO_OWNER_EXISTENTE_E_CONSUMIR_CAMINHO_LEGITIMO_DE_PROVA_DO_MANIFESTO; somente após os cinco gates comprovados e aprovação individual, repetir o microdeploy autorizado, conferir efeito e atualizar o recibo. O padrão fica reutilizável sem presumir que esteja automaticamente carregado em todos os agentes.
<!-- /CENTRALDARK_DEV_FIRST_PROMOTION_REPLAY_20261207 -->

