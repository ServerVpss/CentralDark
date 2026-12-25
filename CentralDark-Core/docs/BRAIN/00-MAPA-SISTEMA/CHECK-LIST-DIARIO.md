---
title: "CHECK-LIST DIARIO CENTRALDARK — PROVENANCE DO HUD CURRENT"
status: "HISTORICAL_PROVENANCE"
authority: "SEGREDO/CHEFE"
owner: "apps/instinto-superior/src/components/central/HudDeterministico.tsx"
history_owner: "docs/BRAIN/00-MAPA-SISTEMA/CHECK-LIST-DIARIO.md"
pr_mother: "RETIRED"
semantic_role: "hud_current_projection_history_and_learning_map"
priority: "PROVENANCE"
checked_day_utc: "2026-10-07"
updated: 2026-12-07T04:54:00.378Z
source_rule: "HUD CURRENT deriva realidade viva; este arquivo preserva história e aprendizados"
mirror_role: "CASA-VAULT = memoria operacional/espelho; Git+owners continuam autoridade tecnica"
aliases:
  - "CHECKLISTDIARIO"
  - "CHECK LIST"
  - "DIARIO"
  - "REGISTRA"
data_criacao: UNKNOWN
ultima_atualizacao: 2026-12-07T04:54:00.378Z
ultima_modificacao: 2026-12-07T04:54:00.378Z
ultima_verificacao: 2026-12-07T04:54:00.378Z
fuso_horario: UTC
hash_conteudo: sha256:fffd33ab8c9a56b9dca4761b912393ba2b23e704c06b002ff7c7d13ba75a4c7f
rastro: 'PR #2243 / HUD #1977 / jornada 2026-12-06; prova parcial; CD-20261207-MULTIBUSSOLA-PRESERVACAO-01; checkpoint local conferido; cobertura parcial'
grupo_notas: GRUPO_02
relacionado_a: docs/ARQUITETURA/CENTRALDARK-TRIGGER-FABRIC/RASTRO.md
estado_evidencia: UNKNOWN
---

# 📋 CHECK-LIST DIARIO — controle operacional do CHEFE

## 🧪 Diagnóstico universal de EXIT CODE

- [x] `exit code 0` = candidato a sucesso; efeito/receipt ainda obrigatórios.
- [x] `exit code 1` = falha genérica; causa NÃO pode ser inferida só pelo número.
- [x] `exit code 2` = hint de uso/política somente quando o contexto da ferramenta sustenta; causa real continua medida.
- [x] `126/127/128+signal` = convenções de shell tratadas como hints, nunca autoridade universal.
- [x] Qualquer outro não-zero entra em diagnóstico causal por stdout/stderr/runtime/source.
- [x] Causa conhecida reutiliza owner/resolvedor existente; causa desconhecida permanece UNKNOWN.
- [x] Depois do reparo, repetir a mesma probe discriminante antes de verde.

## 🫀 CURRENT VIVO — PROJEÇÃO MIGRADA PARA O HUD — 2026-10-07

```text
HUD_CURRENT_OWNER=apps/instinto-superior/src/components/central/HudDeterministico.tsx
HUD_CURRENT_SOURCE=apps/instinto-superior/src/lib/sync.functions.ts#lerHudVigente
HUD_IS_CURRENT_PROJECTION=true
HUD_IS_NOT_AUTHORITY=true
CHECKLIST_DAILY_OWNER=HUD
CHECKLIST_HISTORY_OWNER=docs/BRAIN/00-MAPA-SISTEMA/CHECK-LIST-DIARIO.md
RECEIPTS_OWNER=repository
PR_MOTHER_ROLE=RETIRED
LEGACY_PR_MOTHERS=#1562,#1757
NO_NEW_PR_MOTHER=true
NO_DAILY_PR=true
receiptsFingerprint=repository
nextCursor=<first BLOCKED/FAIL/UNKNOWN or FIXED_POINT_WAIT_FOR_DELTA>
activeLanes=<open PRs excluding retired #1562/#1757>
DISABLED/OFF != FAIL
canonicalIcon=VISUAL-NAMING-REGISTRY.yml
CURRENT_OVER_HISTORY=true
UNKNOWN_IS_NOT_PASS=true
```

O restante deste arquivo preserva histórico/aprendizados anteriores. Estado operacional
vivo, filhos/lanes, PASS/FAIL/UNKNOWN/BLOCKED, receipt fingerprint e NEXT_CURSOR
são medidos e projetados diretamente no HUD; não abrir PR diária para atualizar este arquivo.

### ✅ Passagem do mini contrato pelo funil oficial

Definições:

\[
M = \text{mini contrato/candidato}
\]

\[
O = \text{contrato oficial canônico}
\]

Caso o candidato já esteja semanticamente contido no oficial:

\[
M \subseteq O
\]

\[
\Delta = M \setminus O = \varnothing
\]

\[
IG_{create}=0
\]

Resultado operacional:

```text
DROP_DUPLICATE
→ REUSE_OFFICIAL_OWNER
→ NO_SECOND_CONTRACT
→ NO_SECOND_OWNER
→ SAME_FINGERPRINT? REUSE_CRYSTAL
```

Se houver delta compatível real:

\[
\Delta = M \setminus O \neq \varnothing
\]

```text
ABSORB_ONLY_DELTA
→ EVOLVE_SAME_OFFICIAL_OWNER
→ UPDATE_FINGERPRINT
→ REVALIDATE_AFFECTED_CONE_ONLY
```

Se houver cláusula contraditória:

\[
C = \{x \in M : x \text{ contradiz } O\},\qquad C \neq \varnothing
\]

```text
META_LUPA
→ META_MULTIBUSSOLA
→ TESTE_DISCRIMINANTE
→ CONTRAPROVA
→ CANDIDATO_SOBREVIVE? EVOLVE_O : REJECT_CONFLICTING_CONE
```

Isto reutiliza regras já canônicas do funil: `ABSORB_BEFORE_DUPLICATE`, `NO_NEW_INFORMATION_NO_CHANGE`, `EVOLVE_SAME_OBJECT`, `same_finding_without_new_evidence=DROP_DUPLICATE` e `REUSE_OR_EXTEND_EXISTING`.

### ✅ Meta-Lupa — CURRENT

- [x] Identity/hash guard: PASS.
- [x] `SKILL.md` blob esperado = observado: `05b8664f6753fd4117e6cfc34e81edb1e7f5367b`.
- [x] Formato canônico lock: PASS.
- [x] Teste direto sem pytest: `53/53 PASS`.
- [x] Meta-Lupa 3 temperaturas: PASS.
- [x] CLI Bayes: prior=0.3, LR=[5,2] → posterior=0.8108; entropia 0.8813→0.6998.
- [ ] `pytest` global da Casa: BLOQUEADO NO INSTRUMENTO por `ModuleNotFoundError: pygments.lexers._mapping`; não classificar como falha da Meta-Lupa.

### ✅ Meta-Multibússola — CURRENT

- [x] Owner: `docs/CONSCIENCIA/MULTIBUSSOLA.md`.
- [x] Perfil `META_MULTIBUSSOLA` existe sem segundo comando/motor.
- [x] Master cycle: 4 aliases, 4 routes, 6 proof gates.
- [x] Evaluator: estado completo → `FIXED_POINT_PASS`.
- [x] Evaluator com `unknown_material=1` → `LOCAL_FIXED_POINT_NOT_YET`.
- [x] Teste isolado `test_meta_bussola_is_existing_meta_multibussola_not_new_command`: PASS.
- [x] Registry item de `!MULTIBUSSOLA`: PASS.
- [ ] Suite ampla de convergência contém 2 falhas fora do cone da Meta-Multibússola: webhook esperado retired mas CURRENT está active; `normative_hierarchy:` esperado pelo teste mas ausente no CONTRACT.
- [ ] Registry administrativo global tem drift independente: marcador `!EXECUTOR_CENTRALDARK` sem item correspondente em `ADMINISTRAVEIS.json`.

### 🔒 Selado nesta passagem

```text
MINI_CONTRACT_IS_NOT_SECOND_OWNER=true
SUBSET_OF_OFFICIAL_CONTRACT=DROP_DUPLICATE_REUSE
COMPATIBLE_NEW_DELTA=ABSORB_INTO_OFFICIAL_OWNER
CONFLICT=DISCRIMINATE_BEFORE_EVOLVE
META_LUPA_CORE_BROKEN=false
PYTEST_ENVIRONMENT_BROKEN_ON_CASA=true
META_MULTIBUSSOLA_CORE_BROKEN=false
BROADER_UNRELATED_DRIFT_PRESERVED=true
```

### ➡️ NEXT_CURSOR

O contrato portátil Bayesiano já está absorvido no owner oficial; não criar segundo contrato. Próximo cone material separado: reconciliar somente os drifts globais de teste/registry se eles entrarem na missão vigente.

### 📓 Caderneta — método comparativo de vermelhos #141

- [x] Owner de resposta evoluído: `docs/CONSCIENCIA/PADRAO-RESPOSTA-SEGREDO-CHEFE.md`.
- [x] BOOT portátil herdou `RED_SECTOR_DETECTOR_OWNER_MATRIX`.
- [x] Aprendizado `#141` + NeuroLink `L140→L141`.
- [x] Fiscal ganhou checks `CHEFE_FAILURE_COMPARATIVE_MATRIX_*`.
- [x] Receipt: `docs/receipts/2026-10-02-failure-comparative-matrix-response.md`.
- [x] Contraprova do cone: `PYCOMPILE=PASS`; `TARGET_ASSERTS=PASS`; cleanup do worktree = PASS.

```text
RED_NAME | SECTOR | DETECTOR | DIRECTORY_OR_OWNER
DETECTOR_FAIL != TARGET_FAIL
LOCAL_RED != GLOBAL_RED
ONE_TEST_FAIL != CORE_BROKEN
CORE_PASS + ADJACENT_RED = SHOW_SEPARATELY
COMPARISON_FIRST
EXPLANATION_SECOND
```

**Regra de uso:** quando o CHEFE perguntar quais vermelhos existem, onde estão ou qual setor está afetado, responder primeiro com a matriz curta. Expandir causa/efeito/reparo apenas se material ou solicitado.

### 📓 Caderneta — fallback de canal #144

- [x] Mesmo owner evoluído: `SOUL-SOL.md#15`.
- [x] Aprendizado compacto: `#144`.
- [x] Expansão recuperável: `LEMBRANCAS/2026-10-02-CHANNEL-LIMIT-COMPACT-RECORD-EXPANDED-REMEMBRANCE.md`.
- [x] NeuroLink: `L143→L144`.
- [x] BOOT portátil herdou o fallback.
- [x] Fiscal: `CHANNEL_LIMIT_RECOVERABLE_COMPRESSION_*`.
- [x] Contraprova: `CHANNEL_144_ASSERTS=PASS`; `PYCOMPILE=PASS`; cleanup=PASS.

```text
CHANNEL_LIMIT
→ COMPACT_CANONICAL_RECORD
→ EXPANDED_REMEMBRANCE
→ BACKLINK
→ SAME_OWNER
→ CONTINUE

CHANNEL_LIMIT != MISSION_BLOCKED
COMPRESSION != INFORMATION_LOSS
NO_V1_V2_V3
```

### 📓 Caderneta — CHAT_GLOBAL / capability / inferência #145

- [x] `CHAT_GLOBAL` virou classe portátil; ChatGPT/Claude/Gemini/Grok ficam como superfícies/proveniência.
- [x] Capability agora deriva do toolset medido, não da marca.
- [x] `GITHUB_ACCESS != SHELL_ACCESS`.
- [x] CHAT_GLOBAL com shell/bridge autorizado pode executar no escopo provado.
- [x] Evidência medida vence inferência não medida somente no mesmo claim + escopo + tempo.
- [x] Proveniência histórica por marca foi preservada; owners normativos foram evoluídos.
- [x] SOUL/MetaCog/BOOT/Hermes/Telegram/Voice/Golden Capsule/surface parity reconciliados.
- [x] Teste executável `runtime-proof-same-target.test.mjs`: PASS em `4354dd7adba43f3455f72302ac23c42d8af7351f`.
- [x] Receipt: `docs/receipts/2026-10-02-chat-global-surface-capability-evidence.md`.

```text
BRAND != SURFACE_CLASS
SURFACE != CAPABILITY
GITHUB_ACCESS != SHELL_ACCESS
TOOLSET -> CAPABILITY
SAME_CLAIM+SCOPE+TIME: MEASURED_EVIDENCE > UNMEASURED_INFERENCE
```

### 📓 Caderneta — sistema híbrido multirota #146

- [x] Aprendizado #146 registrado e encadeado em `L145→L146`.
- [x] Lembrança expandida registrada.
- [x] Receita executável registrada em `PROVEN-CLAIMS.lock.json`.
- [x] Lock determinístico registrado em `PROVEN-DETERMINISTIC-LOCK.yml`.
- [x] Trigger `CAPABILITY_GAP` ligado à receita `HYBRID_MULTIROUTE_CAPABILITY_REPLAY_PATH`.
- [x] Trigger `TERRITORY_ROUTE_CHANGE` ligado à mesma receita.
- [x] Sentinel classifica `ROUTE_FAILURE` e roteia para `CAPABILITY_GAP → HYBRID_MULTIROUTE_CAPABILITY_REPLAY_PATH`.
- [x] Verifier fiscaliza trigger + sentinel + machine recipe.
- [x] Consumer real provado no `CENTRALDARK-OS/root:/root/CentralDark`.
- [x] Ferida discriminante: `origin/main` tinha o checklist, mas o sparse-checkout do consumer não materializava `docs/BRAIN/00-MAPA-SISTEMA`; `CHECK_PRESENT_IN_GIT != CHECK_PRESENT_IN_RUNTIME`.
- [x] Delta mínimo aplicado: `docs/BRAIN/00-MAPA-SISTEMA` adicionado ao sparse-checkout existente.
- [x] Pós-remediação: `HYBRID_MULTIROUTE_HOOK_CONTRACT=PASS`, `SENTINEL_HOOK=PASS`, `MACHINE_RECIPE=PASS`, `CHECKLIST_CONTRACT=PASS`, `RECIPE_COMPLETENESS=PASS`.
- [x] Consumer self-test preserva marcador factual: `multiroute_recipe_hook=true`.
- [x] Verifier global permanece vermelho fora do cone (`GLOBAL_FAILED=30` na medição); `CONE_PASS != GLOBAL_PASS`.
- [x] Binding físico `E:\VMs\CENTRALDARK-OS\SHARED ↔ guest HGFS`: PASS_CURRENT_MEASUREMENT; host path + VMX RW + mount `vmhgfs-fuse` + SHA cruzado de `!CENTRALDARK.txt` fecharam (`d4e99f0fef87b499a97f567b767fe7b71dc5dce8f1303a6779135b35571fa130`). Persistência pós-reboot continua UNKNOWN.
- [x] PR-MÃE #1562 continua ledger/rendezvous; não é writer.
- [ ] PR #1743 está aberta e não-mergeável; tratar como projeção/checklist histórica até reconciliação.
- [ ] PR #1742 está aberta e não-mergeável; runtime panel continua separado desta prova de hook e deve remedir seu próprio cone.

```text
LEARNING_REGISTERED != RECIPE_REGISTERED
RECIPE_REGISTERED != HOOK_BOUND
HOOK_BOUND != CONSUMER_PROVEN
CONSUMER_PROVEN != CHECKLIST_REGISTERED
CHECKLIST_REGISTERED != PR_MOTHER_RECEIPT

FIXED_POINT_REQUIRES_ALL_APPLICABLE_LAYERS
```

### 📓 Caderneta — Lei da Peneira Completa #147

- [x] Aprendizado #147 registrado.
- [x] Lembrança expandida registrada.
- [x] NeuroLink `L146→L147` registrado.
- [x] Receita #146 evoluída com materialização, hook real, binding físico condicional e novo fingerprint.
- [x] Hook real Hermes `pre_verify` fiscaliza fontes mínimas da peneira materializadas no consumer.
- [x] `docs/receipts` entrou no sparse-checkout do consumer; o receipt é camada aplicável da peneira.
- [x] Lei discriminante: `SPARSE_PATH_ENABLED != FILE_PRESENT_AT_CURRENT_HEAD`; prova usa o mesmo HEAD do claim.
- [x] Trigger `PRE_HUMAN_RETURN` recebeu `COMPLETE_SIEVE_APPLICABILITY_CHECK` + `COMPLETE_SIEVE_READBACK`.
- [x] BOOT carrega `complete_sieve_registration`.
- [x] Consumer `CENTRALDARK-OS/root` materializa `docs/BRAIN/00-MAPA-SISTEMA` no sparse-checkout.
- [x] Cone multirota #146 passou os cinco checks aplicáveis após a correção do sparse.
- [ ] Verifier global completo ainda tem vermelhos fora do cone; não chamar repo globalmente verde.
- [x] `E:\VMs\CENTRALDARK-OS\SHARED ↔ HGFS` = PASS_CURRENT_MEASUREMENT; `SEGREDO` host path + VMX + guest `/home/CENTRAKDARK-OS/vmware-shares/CENTRALDARK-SHARED` + SHA host↔guest idêntico. Boot persistence continua UNKNOWN e é claim separado.
- [ ] PR #1742 continua aberta/não-mergeável na última medição; cone runtime-panel próprio.
- [ ] PR #1743 continua aberta/não-mergeável na última medição; projeção checklist própria.
- [x] PR-MÃE #1562 continua somente ledger/rendezvous.

```text
APRENDIZADO -> LEMBRANCA -> RECEITA -> HOOK -> TRIGGER -> BOOT -> VERIFIER
-> CONSUMER_REAL -> CHECKLIST_DIARIO -> PR_MAE_1562
-> RELATED_PR_IF_SCOPE_INTERSECTS -> PHYSICAL_BINDING_IF_MATERIAL -> READBACK

FIXED_POINT_REQUIRES_ALL_APPLICABLE_LAYERS=true
CHECK_PRESENT_IN_GIT != CHECK_PRESENT_IN_RUNTIME
CONE_PASS != GLOBAL_PASS
```
## 🫀 CURRENT VIVO — 2026-09-30

```text
CHECKED_DAY_UTC=2026-09-30
PR_MOTHER=#1562
PR_MOTHER_ROLE=HISTORY_HANDOFF_LEDGER_NOT_WRITER
OPEN_PROMOTION_CHILD=NONE_OBSERVED
MAIN_BASE_BEFORE_THIS_CHECKLIST_UPDATE=2b48b95165114303429021bd8a1166f136b0e62b
VPS_LIVE_HEAD=ab8fe2d80eb66873d0854485555f279c71aa3f70
VPS_LIVE_HEAD_DRIFT=VISIBLE_NOT_RESET
PULSE_OWNER_SCOPED=PASS@bd7943985376025af734757764b825fba9ccc474
MCP_HEALTH_9100=HTTP_200
HERMES_PM2=ONLINE
MCP_PM2=ONLINE
HUBBOT_SRVER1_PM2=ONLINE
HUBBOT_GUARDIAO_PM2=ONLINE
OAUTH_BROKER_PM2=ONLINE
HERMES_PROVIDER=nous
HERMES_MODEL=upstage/solar-pro4:free
ROUTE_HERMES_NOUS_SOLAR=PROVEN_REGISTERED
ROUTE_HERMES_REVERSE_ROUTE=PROVEN_REGISTERED
DIAGRAM_ROUTE_GATE=PASS
REPO_CONTRACT_GLOBAL=NOT_PASS
DEPLOY_RUN_36778115556=QUEUED_AT_LAST_MEASUREMENT
UNKNOWN_IS_NOT_PASS=true
MERGED_IS_NOT_DEPLOYED=true
```

### ✅ Feito / provado nesta rodada
- [x] Microdeploy passou a tratar deleções da `main` com backup/rollback no owner existente.
- [x] Ordem causal corrigida: HERMES-CORE antes do MCP quando o MCP importa dependência do Hermes.
- [x] Import duplicado do MCP corrigido; `:9100/health` remediado e medido em HTTP 200.
- [x] Hermes, MCP, HubBot Srver1, HubBot Guardião e OAuthBroker medidos online no PM2.
- [x] Grafo Mestre absorveu as rotas Hermes→Nous→Solar e reverse-route no `FLOW-REGISTRY.json`.
- [x] `ARCHITECTURE.mmd` permanece projeção derivada; `DIAGRAM_ROUTE_GATE=PASS`.
- [x] Receipt vivo registrado na PR-MÃE #1562.

### 🔴/⚪ Residual material
- [ ] `verify_repo_contract.py` global ainda não está verde; não converter em PASS.
- [ ] Runner-policy residual observado em workflows existentes precisa reconciliação no mesmo owner.
- [ ] Run `36778115556` estava `QUEUED` na última leitura; remedir antes de chamar DEPLOYED.
- [ ] VPS live HEAD continua diferente de `main`; tracked dirty foi preservado de propósito.

### ➡️ NEXT_CURSOR
Remedir fiscal global + run de deploy + runtime; corrigir somente o próximo blocker material no owner existente e voltar ao #1562.


Este arquivo define o **painel diário obrigatório** da CentralDark. Ele não cria novo cérebro, ledger, promotor, workflow ou autoridade. Ele projeta o estado já registrado pelos owners, receipts, PRs, runtime e Segundo Cérebro para o CHEFE enxergar, em uma tela, o que aconteceu hoje e o que ainda falta.

```text
CHECKLIST_IS_DERIVED_VIEW=true
CHECKLIST_IS_NOT_SOURCE_OF_TRUTH=true
CHECKLIST_DOES_NOT_OVERRIDE_LIVE_STATE=true
CHECKLIST_DOES_NOT_PROVE_RUNTIME=true
UNKNOWN != PASS
CURRENT > HISTORICAL
REGISTER_BEFORE_REPORT=true
```

## Quando atualizar

**Obrigação CHEFE 06/12/2026:** toda missão material passa pelo [contrato da jornada !RASTRO](../../ARQUITETURA/CENTRALDARK-TRIGGER-FABRIC/RASTRO.md#jornada-operacional-obrigatoria), inclusive WIP, CHECK-IN, CHECK-OUT, checklist, aprendizados, receitas e NEXT_CURSOR. Esta nota indexa a jornada com links aos receipts; HUD permanece CURRENT medido. Registrar no mesmo ciclo, reler GitHub e vault quando acessível. O job existente recupera omissões; não criar PR diária nem fingir sync. Sem delta, NO_CHANGE.

Atualização obrigatória quando houver delta material:

```text
#ACORDAR
→ MEDIR CURRENT
→ EXECUTAR NO OWNER
→ REMEDIR T1
→ !REGISTRA
→ PERSISTIR RECEIPT/COMMIT/LEDGER
→ 🪡 ATUALIZAR CHECK-LIST DIARIO
→ READBACK
→ RELATAR AO CHEFE
```

Também atualizar após merge/promoção, deploy/remediação, bloqueio material, mudança de NEXT_CURSOR ou decisão selada. Sem delta material, não inventar atividade.

## Estados visuais

- ✅ **FEITO / PROVADO** — efeito e evidência aplicável existem.
- 🟡 **EM ANDAMENTO** — execução real em curso; não é PASS.
- 🔴 **BLOQUEADO / FALHOU** — há impedimento ou contraprova.
- ⚪ **UNKNOWN** — falta medição; nunca converter em verde.
- 🔒 **SELADO** — decisão/fixed point já fechado; reabrir só com nova intenção.
- ➡️ **PRÓXIMO** — próximo cursor único e executável.

## Modelo diário mínimo

### 🎯 Norte de hoje
- INTENÇÃO:
- ESCOPO:
- OWNER:
- PR_MOTHER: #1562
- CHILD_PR:
- HEAD:
- MAIN_HEAD:

### ✅ Feito / provado hoje
Para cada item:
- O QUE:
- ONDE:
- EVIDÊNCIA:
- COMMIT_SHA:
- CHECKSUM quando bytes forem materiais:
- STATUS:

### 🟡 Em andamento
- ITEM:
- OWNER:
- ESTADO:
- PRÓXIMO GATE:

### 🔴 Bloqueado / ⚪ UNKNOWN
- ITEM:
- CAUSA PROVADA ou UNKNOWN:
- EVIDÊNCIA:
- O QUE FALTA MEDIR:

### 🔒 Selado hoje
- DECISÃO:
- LAST_GOOD_STATE / HEAD:
- REGRA DE REABERTURA:

### ➡️ Próximo cursor
- UMA próxima ação:
- OWNER:
- PROVA esperada:

## Prova por tópico

```text
[TÓPICO]
CLAIM=
SCOPE=
OWNER=
T0=
ACTION=
T1=
EVIDENCE_REF=
COMMIT_SHA=
FILE_BLOB_SHA=
SHA256=
TEST=
COUNTERPROOF=
CI_SAME_HEAD=
RUNTIME_PROOF=
STATUS=PROVEN|UNKNOWN|NOT_PROVEN|BLOCKED
NEXT_CURSOR=
```

Hash prova identidade de bytes, não funcionamento. Commit SHA prova versão Git, não runtime. Workflow verde prova o workflow aplicável naquele HEAD, não toda a CentralDark.

## Fontes permitidas do painel

```text
PR/ISSUE/COMMIT/CI
+ RECEIPTS
+ docs/PENDENCIAS.md
+ BRAIN_VAULT
+ RUNTIME MEDIDO
+ LAST_GOOD_STATE
→ DEDUPE
→ CHECK-LIST DIARIO
```

Chat isolado não é fonte durável. Screenshot é observação da tela e precisa ser classificado pelo claim que realmente prova.

## Espelho da Casa / Obsidian

O espelho local pode aparecer como:

`CASA-VAULT/00-CANONICO/CHECK-LIST DIARIO.md`

Ele é uma **projeção operacional** deste contrato e do estado registrado. Não vira segundo owner e não sobrepõe Git/owners técnicos.

## Fechamento diário

O CHEFE deve conseguir responder olhando só este painel:

1. O que eu fiz hoje?
2. O que ficou provado?
3. O que ainda está rodando?
4. O que falhou/bloqueou?
5. O que está UNKNOWN?
6. O que foi selado e não deve ser refeito?
7. Qual é a próxima ação única?

## 🧾 SNAPSHOT HISTÓRICO — 2026-10-03 — PREFLIGHT GLOBAL CROSS-CONTEXT

```text
MAIN_CURRENT=RESOLVE_AT_READ\nMAIN_PREWRITE_MEASUREMENT=3deb814ebb4feddb9d57fac3a762b56b08fd05b4
PR_MOTHER=#1757 · OPEN · DO_NOT_MERGE · CLEAN_HUD
OPEN_PRS=#1562 🔒 🪬 PR-MÃE #1562 · HUD/FUNIL PERMANENTE CENTRALDARK · NÃO MERGEAR | #1742 local-ai: reconcile CENTRALDARK-OS runtime panel with CURRENT probes | #1743 🧾 CHECK-LIST DIARIO · PR-MÃE #1562
CENTRALDARK_GLOBAL_CROSS_CONTEXT_PREFLIGHT_V1=true
CONTRACT_MATERIALIZED=PASS
GITHUB_READBACK_15_BINDINGS=PASS
SOUL_SYNC_REANCHORED=PASS
FULL_VERIFIER_EXECUTION=UNKNOWN
UNKNOWN_IS_NOT_PASS=true
CURRENT_OVER_HISTORY=true
```

### ✅ Contrato materializado
- [x] Trigger Fabric `CONTRACT.yml` ganhou owner único do preflight global.
- [x] `ENGINE_BINDING.yml` aplica o preflight a motores/superfícies atuais e futuros.
- [x] `CENTRALDARK_AI_BOOT.yaml`, SOUL, MetaCog, `LEIA-ME-IA.md` e `AGENTS.md` herdaram a regra.
- [x] `CLAUDE.md`, `CODEX.md`, `.claude/rules`, `.claude/BOOT-PIVETE.md`, HERMES-CORE e bot obrigatório estão vinculados.
- [x] Todo artefato/pacote/Markdown/arquitetura herda por pertencimento ao repositório, sem copiar a doutrina em milhares de arquivos.
- [x] `scripts/trigger-fabric/verify_repo_contract.py` inventaria dinamicamente tracked/Markdown/packages/.claude/.agents/arquiteturas/Hermes/bots e verifica os bindings.
- [x] `package.json` expõe `verify:centraldark-contract`.
- [x] Aprendizado #150 + Lembrança + índice materializados.

### ⚪ Fronteira
- [ ] `FULL_VERIFIER_EXECUTION`: UNKNOWN. A tentativa de clone limpo no guest VMware ficou presa na rota de rede e foi terminada; não promover para PASS sem execução real.
- [ ] PRs #1742 e #1743 precisam ser reconciliados contra o novo `main` antes de qualquer claim SAME_HEAD.

### ➡️ NEXT_CURSOR
Executar `python3 scripts/trigger-fabric/verify_repo_contract.py` em checkout limpo do CURRENT quando a rota de checkout estiver viva; depois continuar o cone VMware → Hermes original → Qwen/Kylin → runner self-hosted → cápsula/replay VPS.

## 🫀 CURRENT VIVO — 2026-10-03 — LEARNING_152_SHARED_FORGE

```text
LEARNING_152_SHARED_FORGE=true
SHARED_CENTRALDARK=LIVE_FORGE
SYNC_MEANS_RECONCILE_NOT_OVERWRITE
FUNCTIONAL_GOLD_SURVIVES_PENEIRA=true
NO_DESTRUCTIVE_PULL_RESET_ON_FORGE=true
CI_WORKSPACE_ISOLATED_FROM_SHARED_FORGE=true
CRYSTALLIZE_IN_VMWARE_THEN_REPLAY_VPS=true
UNKNOWN_IS_NOT_PASS=true
```

### ✅ PROVADO
- [x] `/home/CENTRAKDARK-OS/SHARED/CentralDark` existe como Git válido ligado a `ServerVpss/CentralDark`.
- [x] branch medida: `feature/ai-cli-runtime-kernel`.
- [x] HEAD medido: `892454b98d941c3fada35d3df826f9962257f80f`.
- [x] snapshot da bancada: `TRACKED_FILES=6020`, `DIRTY_COUNT=5535`, `UNTRACKED_COUNT=13`.
- [x] a branch existe no GitHub; o HEAD existe no remoto.
- [x] a árvore local e o GitHub CURRENT divergem; há história do main não absorvida e trabalho próprio da bancada.
- [x] Aprendizado #152 + Lembrança + NeuroLink + índice materializados.

### ⚠️ NÃO FAZER
- [ ] não executar `git reset --hard`, pull cego ou checkout destrutivo enquanto o delta local não estiver classificado;
- [ ] não usar `SHARED/CentralDark` como workspace de CI;
- [ ] não criar segunda árvore CentralDark para resolver o sync.

### ➡️ NEXT_CURSOR
Inventariar diferencialmente a bancada contra o `main` CURRENT e classificar cada delta em `LOCAL_GOLD / ALREADY_IN_MAIN / STALE / CONFLICT / UNKNOWN`; reconciliar primeiro o menor cone material e retestar.

## 🫀 CURRENT VIVO — 2026-10-03 — LEARNING_153_INVARIANT_BINDINGS

```text
LEARNING_153_INVARIANT_BINDINGS=true
RAW_COUNT_IS_NOT_ARCHITECTURE=true
COMPRESS_BY_INVARIANT_BEFORE_CREATING=true
QUEUED_IS_NOT_RUNNING=true
VMWARE_SHARED_SSH_BINDING=PASS
VMWARE_SHARED_SECRETS_BINDING=PASS
VPS_TCP22_REACHABLE=PASS
CASA_REQUIRED_AS_SSH_HOP=NO
KNOWN_HOSTS_STALE=PROVEN
SSH_AUTH_VMWARE_TO_VPS=NOT_PROVEN
SECRETS_STAY_OUT_OF_GIT=true
UNKNOWN_IS_NOT_PASS=true
```

### ✅ PROVADO
- [x] VMware enxerga `SHARED/ssh` e `SHARED/secrets`.
- [x] bindings SSH materiais comparados entre SHARED e ~/.ssh são equivalentes por SHA-256.
- [x] alias VPS existe dentro da VMware e TCP/22 VM→VPS passa.
- [x] jobs self-hosted/Linux amarelos medidos permanecem queued sem runner_name; não chamar de execução.
- [x] Desktop Commander da VPS offline não significou VPS down; TCP/22 foi alcançado por outra rota.
- [x] Aprendizado #153 + Lembrança + NeuroLink + índice materializados.

### 🔴 / ⚪ FRONTEIRA
- [ ] known_hosts da VM está stale frente à identidade atual observada da VPS.
- [ ] não aceitar/promover host key nova sem âncora independente/autorizada.
- [ ] SSH autenticado VMware→VPS ainda não está provado.
- [ ] runner self-hosted físico que executará os jobs atuais ainda não está provado por runner_name.

### ➡️ NEXT_CURSOR
Validar identidade SSH atual da VPS por âncora independente/autorizada; atualizar somente known_hosts afetado; provar VMware→VPS autenticado; então matricular/provar runner VMware e só depois comprimir/rebindar workflows por família.

## 🫀 CURRENT VIVO — 2026-10-03 — LEARNING_154_VMWARE_VPS_DIRECT_SSH

```text
LEARNING_154_VMWARE_VPS_DIRECT_SSH=true
VMWARE_TO_VPS_TCP=PASS
VMWARE_TO_VPS_SSH_AUTH=PASS
REMOTE_USER=root
CASA_REQUIRED_AS_SSH_HOP=NO
BINDING_ROOT_CAUSE=WINDOWS_IDENTITYFILE_PATH_INSIDE_LINUX
BINDING_FIX=LOCAL_VM_IDENTITYFILE_PATH_ONLY
CONFIG_BACKUP=PASS
LOCAL_REMOTE_MACHINE_ID_DIFFER=PASS
PERSISTENT_HOSTKEY_TRUST=UNKNOWN
TEMP_HOSTKEY_BYPASS=PROOF_ONLY
SECRETS_STAY_OUT_OF_GIT=true
```

### ✅ PROVADO
- [x] `ssh -G segredo-vpss` revelou path Windows dentro do guest Linux antes do delta.
- [x] backup local do config criado antes da mutação.
- [x] somente `IdentityFile` foi adaptado para `~/.ssh/segredo_vps_ed25519`.
- [x] readback `ssh -G` confirma binding Linux correto.
- [x] SSH VMware→VPS autenticou sem Casa; usuário remoto `root`.
- [x] VM e VPS têm hashes de `/etc/machine-id` distintos, evitando falso-verde apesar do mesmo hostname.
- [x] receita executável registrada em `PROVEN-CLAIMS.lock.json#VMWARE_VPS_DIRECT_SSH_BINDING_PATH`.
- [x] Aprendizado #154 + Lembrança expandida com Mermaid + parâmetros + fingerprint materializados.

### ⚪ FRONTEIRA
- [ ] trust persistente da host key atual da VPS continua UNKNOWN até âncora independente/autorizada.
- [ ] probe temporário de bypass de host-key foi usado só para isolar autenticação; não vira política padrão.
- [ ] runner GitHub self-hosted VMware ainda precisa matrícula + `runner_name` real em job.

### ➡️ NEXT_CURSOR
Validar host key VPS por âncora independente/autorizada → atualizar somente `known_hosts` → replay SSH com trust normal → matricular/provar runner VMware → comprimir/rebindar workflows por famílias medidas.

## 🫀 CURRENT VIVO — 2026-10-03 — LEARNING_155_VMWARE_FORGE_OBSIDIAN_SYNC

```text
LEARNING_155_VMWARE_FORGE_OBSIDIAN_SYNC=true
RECIPE=VMWARE_FORGE_OBSIDIAN_PRESERVE_GOLD_SYNC
DEPENDENCY_FINGERPRINT=557819f7b6230625330f8870cd41d69c1a16f21e3e40d644f00cd7aea4b9ff24
OBSIDIAN_VAULT_ROOT=SHARED/CentralDark
SYNC_MEANS_RECONCILE_NOT_OVERWRITE=true
LOCAL_GOLD_PRESERVED=true
UNKNOWN_NOT_OVERWRITTEN=true
DOT_OBSIDIAN_LOCAL_STATE_NOT_COMMITTED=true
CI_WORKSPACE_ISOLATED_FROM_SHARED_FORGE=true
HUD_HTML_RUNTIME_BUILD_REQUIRED=false
PLUGIN_BUILD_REQUIRED_ONLY_ON_SOURCE_CHANGE=true
RUNTIME_SYNC_EXECUTION=PENDING
```

### ✅ PROVADO / MATERIALIZADO
- [x] share dedicado `CENTRALDARK-SHARED` passou write/readback no backing da bancada.
- [x] `Home.md`, `HUD.html`, `Pendências.md` foram materializados na forja.
- [x] `.obsidian/` foi criada localmente e permanece ignorada pelo Git.
- [x] build existente de `centraldark-grafo-vivo` foi reaproveitado; nenhum plugin paralelo foi criado.
- [x] HUD/Home/Pendências ligam a Lembrança #152 e o BRAIN.
- [x] recipe/claim #155 foi selada nos owners existentes.

### ⚪ FRONTEIRAS
- [ ] sync preservativo contra a `main` CURRENT ainda não foi executado: `PENDING`.
- [ ] bytes/configs da antiga `.obsidian` do vault Windows separado: `UNKNOWN`.
- [ ] plugin presente/buildado não prova plugin carregado no runtime Obsidian.
- [ ] runner self-hosted VMware ainda exige prova com `runner_name` real.

### ➡️ NEXT_CURSOR
Executar `VMWARE_FORGE_OBSIDIAN_PRESERVE_GOLD_SYNC`: inventário diferencial → preservar `LOCAL_GOLD/UNKNOWN` → reconciliar delta seguro → receipt. Depois provar runner self-hosted VMware e reutilizar #154 para replay VPS.

## 🧬 CURRENT VIVO — 2026-10-03 — LEARNING_156_PORTABLE_CRYSTAL_COMPILER

```text
LEARNING_156_PORTABLE_CRYSTAL_COMPILER=true
OWNER=.agents/skills/knowledge-compiler/
BACKEND=.agents/skills/knowledge-compiler/scripts/crystal-runtime-compiler.py
CRYSTAL=.agents/skills/knowledge-compiler/crystals/vmware-forge-obsidian-preserve-gold-sync.json
TEST=.agents/skills/knowledge-compiler/tests/crystal-runtime-compiler.test.py

PARENT_PACKAGE_SHA256=4da29cd8345591f25695909c2159dc54de393120c6f78673e2b0cd98689efde6
LOCAL_SUCCESSOR_PACKAGE_SHA256=9e99657b37dbc99a474067957956ccb52067c142c3108558be79aa9e2bbee2f0
CANONICAL_COMPILED_CRYSTAL_FINGERPRINT=d1fd0fc3f30b4e35ea864a24ec522cdaa227a1c19a9b4119cd20d1779538746e

CRYSTAL_RUNTIME_COMPILER_TEST=PASS
VMWARE_PLAN_COMPILE=PASS
FORGE_MUTABLE_RECONCILIATION=PENDING
PERSISTENT_HOSTKEY_TRUST=UNKNOWN
VMWARE_RUNNER_ASSIGNMENT=UNKNOWN

RESEARCH_OUTPUT_IS_CANDIDATE_NOT_AUTHORITY=true
DELAY_IS_NOT_PROOF=true
SSH_AUTH_IS_NOT_HOSTKEY_TRUST=true
QUEUED_IS_NOT_RUNNER_ASSIGNMENT=true
CHANGED_BYTES_REQUIRE_NEW_SHA256=true
```

### ✅ PROVADO
- [x] Knowledge Compiler existente foi reutilizado como owner; nenhum segundo cérebro/compilador conceitual foi criado.
- [x] Backend Python e cristal v2 foram materializados no `main`.
- [x] Teste determinístico passou dentro da VMware: `CRYSTAL_RUNTIME_COMPILER_TEST=PASS`.
- [x] Target `vmware` compilou `centraldark.compiled-plan.v2`.
- [x] Retorno da Pesquisa Aprofundada foi peneirado contra CURRENT, não promovido por prestígio/atraso.
- [x] SHA-256 v1 foi preservado como parent; bytes evoluídos receberam identidade nova.

### ⚪ FRONTEIRAS
- [ ] executar `inspect` contra a forge viva e emitir inventário diferencial real.
- [ ] `PERSISTENT_HOSTKEY_TRUST`: exige âncora independente; continua `UNKNOWN`.
- [ ] `VMWARE_RUNNER_ASSIGNMENT`: exige job real com runner_id/name e machine-id; continua `UNKNOWN`.
- [ ] full gate `lupa-conformance` do mesmo HEAD ainda não foi observado nesta cristalização.

### ➡️ NEXT_CURSOR
Executar o cristal #156 em modo inspect na forge viva; reconciliar somente delta seguro. Depois fechar host-key trust e runner assignment como claims independentes.



## 🫀 CURRENT VIVO — 2026-10-06 — LEARNING_168_MCP_UNIFIED_CAPABILITY_CATALOG

```text
LEARNING_168_MCP_UNIFIED_CAPABILITY_CATALOG=true
CATALOG_OWNER=apps/modulos/mcp/src/tools/core/mcp-admin.js
CATALOG_CONSUMER=mcp_admin_catalog
CATALOG_SCOPE=centraldark_unified_capability_catalog
CATALOG_EXPECTED_ROUTES=11
CATALOG_FINGERPRINT=42c132bf864a3a82b16495bc6109a2d09c90e7c0806988fb389103e021011bd5
SCREENPIPE_AND_RDC_SHARE_ONE_MCP_CATALOG=true
HOOK=REUSE_CAPABILITY_GAP_AND_TERRITORY_ROUTE_CHANGE
RECIPE=HYBRID_MULTIROUTE_CAPABILITY_REPLAY_PATH
PR_MOTHER_CURRENT=#1757
PR_MOTHER_LEGACY=#1562
LIVE_MCP_CATALOG_RELOAD=UNKNOWN_UNTIL_READBACK
```

### ✅ MATERIALIZADO
- [x] `RDC_DESKTOP_COMMANDER` no catálogo unificado.
- [x] `SCREENPIPE_LOCAL_SENSOR` no mesmo catálogo.
- [x] filtro de `mcp_admin_catalog` cobre tools e routes.
- [x] fingerprint explícito e routeCount/routeReturned no payload.
- [x] receita multirota existente evoluída; nenhum segundo owner/router/MCP.
- [x] aprendizado + lembrança + receipt materializados.
- [x] verifier amarrado aos marcadores do catálogo.
- [x] hook/trigger reais existentes reutilizados.

### ⚪ FRONTEIRA
- [ ] runtime MCP vivo precisa devolver fingerprint + 11 rotas antes de `LIVE_MCP_CATALOG_RELOAD=PASS`.
- [ ] status atual de Screenpipe e RDC continua por binding; entrada no catálogo não os torna online.

### ➡️ NEXT_CURSOR
`LIVE_MCP_CATALOG_READBACK → VERIFY_FINGERPRINT_AND_11_ROUTES → FILTER_SCREENPIPE → FILTER_DESKTOP → ROUTE_FAILOVER_REPLAY → FIXED_POINT`


### 🧾 T1 físico — catálogo MCP #168
- [x] runtime real identificado: `/root/CentralDark_MCP_RUNTIME`.
- [x] unit real identificada: `centraldark-native-mcp-http.service`.
- [x] processo pré-reload: PID 2446659, porta 9100, active.
- [x] backup antes da promoção: `/root/CentralDark-Recovery/mcp-catalog-20261006`.
- [x] src/dist `mcp-admin.js` promovidos sem tocar nos deltas locais de `mcp-server.js`/telemetria.
- [x] Node syntax check do dist: PASS.
- [ ] restart da unit: não executado; camada de execução bloqueou a chamada.
- [ ] `mcp_admin_catalog` vivo com fingerprint/11 rotas: UNKNOWN até reload + readback.


## 🫀 CURRENT VIVO — 2026-10-06 — LEARNING_169_HERMES_SCREENPIPE_CATALOG

```text
HERMES_DELEGATED_COMMIT_PATH=PASS_ON_PR1748
HERMES_COMMIT=c893a949b3051ae8a96cc4bc8b910857534c55e7
SCREENPIPE_CLI_RECORDER=CATALOGED_RECIPE
SCREENPIPE_RUNTIME_ON_VPS=UNKNOWN_UNTIL_STATUS_JSON
CATALOG_EXPECTED_ROUTES=13
CATALOG_FINGERPRINT=80f0a0fab518ab8d15bbf6651b5471813369c53e56902d905883caa97c7405c7
```

### ✅ MATERIALIZADO
- [x] Hermes delegated commit path entrou no catálogo metabólico.
- [x] Screenpipe CLI recorder/search/pipes entrou como rota operacional catalogada.
- [x] Receita/receipt existente preserva que Desktop Commander está PASS vivo e Screenpipe runtime ainda exige `status --json`.
- [x] Source e dist do MCP foram regenerados no mesmo cone.

### ⚪ FRONTEIRA
- [ ] Screenpipe runtime na VPS continua UNKNOWN até `screenpipe status --json` provar captura/freshness.
- [ ] Repetir receita `c893a949` com Kylin CURRENT depois de corrigir binding local.

## 🟢 CURRENT VIVO — 2026-10-06 — GITHUB_ENTRY_HUD_AGENT_DEPENDENCY_GATE

```text
GITHUB_ENTRY_HUD_FIRST=true
FIRST_GITHUB_ACTION_MUST_REFRESH_PR_MOTHER_HUD=true
AGENT_DEPENDENCY_MAP_REQUIRED=true
BUTTON_TAB_SECTOR_SURFACE_MAP_REQUIRED=true
GITHUB_REALITY_CROSSCHECK_REQUIRED=true
OWNER=docs/ARQUITETURA/CENTRALDARK-GITHUB-ENTRY-HUD-GATE.md
RECEIPT=docs/CONSCIENCIA/RECEIPTS/2026-10-06-github-entry-hud-agent-dependency-gate.md
MAIN_AT_INVENTORY=d600f0efb1ed386779f519404ca0c802a82d8302
SKILLS_COUNT=992
WORKFLOWS_COUNT=71
UI_SIGNAL_MATCHES=7717
HUD_RELATED_FILES=535
FULL_UI_BUTTON_TAB_MAP=PARTIAL_COUNTED_NOT_FULLY_ENUMERATED
NEXT_CURSOR=GENERATE_MACHINE_INVENTORY_JSON_FOR_UI_SKILLS_WORKFLOWS
```

## 2026-10-10 — RECONCILIAÇÃO CURRENT / PROJEÇÃO HUD

```text
RECONCILIATION_AT=2026-10-10T15:59:49-03:00
SOURCE=GitHub main + VPS SSH + Hermes cron + HUD existente (projeção somente)
MAIN_HEAD=94406d8085438d92e14e60fd75fe446a519ab9fd
VPS_HEAD=5344bd87074c334ddf3ac322ae7d6aaacecdf665
VPS_ORIGIN_MAIN=94406d8085438d92e14e60fd75fe446a519ab9fd
VPS_HEAD_MATCH_MAIN=FAIL
VPS_WORKTREE_DIRTY=FAIL_DIRTY_COUNT_13
VPS_DIRTY_COUNT=13
PM2=UNKNOWN
MCP_SYSTEMD=PASS
MCP_HEALTH_127001_9100=PASS_HTTP_200
OPEN_PRS=5
HERMES_GATEWAY=PASS_RUNNING_PID_18492
RECONCILIACAO_CRON=f052f0dc37ed
CRON_LAST_DISPATCH=UNKNOWN_RUNNING_CATCHUP_LATE_8H41
HUD_IS_NOT_AUTHORITY=true
FINGERPRINT=main:94406d8085438d92e14e60fd75fe446a519ab9fd|vps:5344bd87074c334ddf3ac322ae7d6aaacecdf665|vps_origin:94406d8085438d92e14e60fd75fe446a519ab9fd|prs:1792,1777,1774,1767,1793|pm2:UNKNOWN|mcp9100:HTTP200|cron:f052f0dc37ed-catchup
NEXT_CURSOR=reconcile VPS to main without destructive reset -> prove PM2 via installed owner -> inspect existing HUD projection freshness -> remeasure
```

- [ ] **FAIL:** VPS checkout está atrasado em relação à `origin/main` (VPS `5344bd8`, origin/main `94406d8`).
- [ ] **FAIL/DELTA:** VPS working tree está suja: 13 linhas de status foram medidas; conteúdo não foi alterado. no PATH remoto; estado dos processos não foi provado. Não tratar `systemd active` como PM2 PASS.
- [x] **PASS:** `centraldark-native-mcp-http.service` ativo e `http://127.0.0.1:9100/health` respondeu HTTP 200.
- [x] **PASS:** Hermes gateway local ativo (PID 18492), cron `f052f0dc37ed` existente; execução de hoje ocorreu via catch-up com atraso de 8h41, sem transformar atraso em PASS de pontualidade.
- [ ] **FAIL/DELTA:** 5 PRs abertas medidas: #1793, #1792, #1777, #1774, #1767.
- [ ] **UNKNOWN:** espelho Obsidian do checklist não localizado nesta execução; HUD local foi lido como projeção existente, não como autoridade. HUD mantém 7 missões e `Pendências.md` mantém 8 itens; divergência de projeção permanece sem mutação física.

**Estado consolidado:** `FAIL` para convergência VPS/main; `PASS` apenas para os claims MCP/gateway medidos; `UNKNOWN` para PM2 e espelho do checklist. `FIXED_POINT=false`.

### 2026-12-06 — Portabilidade do CentralDark Plugin

- **CHECK-IN:** retomei o [PR #2244](https://github.com/ServerVpss/CentralDark/pull/2244) mantendo a Estação offline, o cofre e a instalação existente.
- **JORNADA:** distingui raiz do repositório, Core, vault, pasta carregada pelo Obsidian e pasta do Hermes. O HTML, o atualizador e o rollback usam a pasta informada pelo manifesto; a semântica usa uma raiz explícita ou BOOT/LEIA na cadeia ancestral do vault.
- **CHECKLIST:** build e sintaxe aprovados; 39 asserções isoladas cobriram caminhos Windows com letras diferentes, Linux, espaços/acentos, vault externo, backup e rollback em adaptador de teste. Nenhuma dessas provas representa instalação real.
- **CHECKPOINT:** a disposição `plugins/plugins` é um fato do filesystem, não prova de qual pasta o Obsidian carrega. O HTML está preservado; o bundle legado não foi substituído, pois diverge da release e há capacidades não reconciliadas.
- **CHECK-OUT / NEXT_CURSOR:** confirmar a pasta ativa pela configuração do Obsidian; reconciliar Hermes Live/HUD com o owner do bundle antes de testar abertura, atualização e rollback no Windows. Sem release, sincronização real ou FIXED_POINT por este recibo.

<!-- CENTRALDARK_DAILY_JOURNEY:CD-20261206-OBSIDIAN-RASTRO-01 -->
## 2026-12-06 — Continuidade Casa, Forja e Obsidian

**Missões:** FORJA_DESKTOP_INTEGRATION_LOCAL e evolução transversal do !RASTRO. Histórico observado, não CURRENT eterno. Candidato de jornada ainda sem fiscal ponta a ponta.

- CHECK-IN: Harness Windows b57556826ab91da831e80ef5034f17bbc1715a52; Linux DEV cb8981fd216b64e674a7b6ae7bbc5373087a9ba9; vault F:/CentralDark HEAD 7656b9b7178523c4179db7a70ee88f4a8ea1b31a; 169 entradas dirty na medição 20:53 UTC. Main medida cd5b1fdb90221ec336937f457ea41bf8af65b3b2.
- JORNADA: Rust/Tauri instalador independente, Electron/Chromium Harness, Hermes = CentralDark Agente. Feed 5/5 HTTP200 em 5174 e 5175 na prova anterior; render após reload pendente. Inicialização seletiva preserva UI.
- CHECKLIST: Forja WIP publicado 29df72b56756224b711b3baec571f9e29d8417f5 (#2243). Cockpit/Constructor, Unigram, PET, idiomas/bots/conectores/statusbar identificados localmente; owners/Goals e provas individuais pendentes. Não alegar backup integral.
- CHECKPOINT: [PR Forja](https://github.com/ServerVpss/CentralDark/pull/2243#issuecomment-7464681193), [HUD vigente na medição](https://github.com/ServerVpss/CentralDark/pull/1977#issuecomment-7464682051). Último PASS Hermes não movido.
- Obsidian aberto 1.15.1, release estável 1.15.1. Vault configurado na raiz; plugins encontrados em CentralDark-Core/.obsidian, listados como habilitados ali, ativação no vault aberto não provada. Git 2.41.1 vs release 2.44.0; intervalos 0, push desativado. CentralDark 0.5.0 vs release obsidian-plugin-v0.5.0; bundle instalado 6286bfea4fb17ce84a4e67e9d6b2bd18f7d6e2c1 != fonte local 8c2825cf4349cd871be68742913cdc99987f4b13. CLI não habilitada. Não substituir bundle sem contraprova.
- Job Hermes f052f0dc37ed, every 5m, enabled, last_status ok, 4245 conclusões observadas. Não prova ingestão do novo método. MCP Obsidian: SOURCE_CONTRACT_PRESENT_RUNTIME_T1_REQUIRED, sync bidirecional não provado.
- APRENDIZADO: preservar caminho incompleto, não somente vitórias. RECEITA: mesmo owner do !RASTRO, checklist e fiscal com readback remoto/local. Implementação/consumo pendentes.
- CHECK-OUT / NEXT_CURSOR: reconciliar contrato no PR de governança, validar e promover conforme gates; materializar no vault sem misturar dirty; comprovar binding dos plugins e jornada real, retomar renderer Forja e checkpoints das demais frentes. Não reiniciar agentes nem ativar auto-push cego.

### Readback da jornada e reconciliação posterior

- MISSION_ID: PRINCIPIOS_PERMANENTES_COMPORTAMENTO; CHECK-IN/OUT da mesma jornada CD-20261206-OBSIDIAN-RASTRO-01.
- CHECKPOINT: [recibo missão #2235](https://github.com/ServerVpss/CentralDark/pull/2235#issuecomment-7464906328) e [recibo HUD #1977](https://github.com/ServerVpss/CentralDark/pull/1977#issuecomment-7464907168), ambos relidos; [continuidade Forja #2243](https://github.com/ServerVpss/CentralDark/pull/2243#issuecomment-7464907990). Commit WIP do fiscal 289be6081fe0ca342302cd189decd0ed752e7ccb, 38/38 testes.
- Vault agora aberto: F:/CentralDark/CentralDark-Core; os dois IDs listados habilitados. Carga efetiva dos plugins UNKNOWN. Asset oficial CentralDark v0.5.0 blob d474a2a477682a593bf5c3065fc02b39a13a9c25; instalado e fonte main diferem do asset. Não substituir nem ligar push cego.
- Job 4246: error NATIVE_NOTEPAD_READ_FAILED no NotepadStore.load do adaptador Hermes, não Notepad Windows. Skill LOCALAPPDATA 958738b6eb1e09e6e9821f772f3765ccda925f6d diverge da canônica aad1995af118f1d79ba87f29d23417b7699c86d9; causa interna CLI e consumidor real pendentes.
- NEXT_CURSOR=RECONCILIAR_NOTEPAD_E_MATERIALIZAR_CHECKLIST_MAIN_VAULT. CHECKLIST_MAIN_VAULT_SYNC=PENDENTE; AUTOCONSUMO=PENDENTE; FIXED_POINT=PENDENTE. Nota candidata ainda no PR, não na main.

### Contraprova automática do Notepad — ciclo 4251 (06/12/2026)

- CHECK-IN: mesmo job Hermes `f052f0dc37ed`, chave `reconciliation`, banco SQLite `HERMES_HOME/cron/notepad.db`. PR #2235, correção de escrita `3c5f92ba4075ee81546140bd14ccfbc888ca305d`.
- JORNADA: candidato instalado às 21:27:45.924905 UTC. Leitura real anterior 10,81 s, 39/39 testes herméticos, 3/3 escrita e confirmação isoladas. Observação da Casa às 21:39:06.6276046 UTC: ciclo 4251 status ok, sem códigos de erro; fim 21:34:26.892361 UTC. SELECT read-only confirmou chave atualizada às 21:34:12.616297 UTC (18:34:12 Bahia), 2610 bytes, JSON válido, schema centraldark.reconciliation.v1, quatro campos. Blob instalado `791bc47c898b5967a42f4daf26737d138d55605a` igual ao publicado. Banco preservado, 12288 bytes. Nenhum valor privado publicado.
- CHECKLIST: [x] leitura corrigida; [x] escrita corrigida e testada; [x] ciclo automático pós-instalação e persistência observada; [ ] causa histórica exata do erro 4249; [ ] promoção main; [ ] consumo automático do checklist e sync Obsidian/main.
- CHECKPOINT: [rastro da missão](https://github.com/ServerVpss/CentralDark/pull/2235#issuecomment-7465455071) e [HUD](https://github.com/ServerVpss/CentralDark/pull/1977#issuecomment-7465455724), ambos relidos. Recibo anterior #7465276771 preservado.
- APRENDIZADO / RECEITA: status ok sozinho não prova SET; comparar instalação, timestamp do SQLite, término do ciclo e hash instalado. Não repetir escrita nem disparar job concorrente. Prova limitada ao ciclo observado, sem alegar reconciliação integral ou disponibilidade futura.
- CHECK-OUT / NEXT_CURSOR: NOTEPAD_AUTO_PERSISTENCE=PASS no ciclo 4251; FIXED_POINT_GLOBAL=PENDENTE; CHECKLIST_MAIN_VAULT_SYNC=PENDENTE. RECONCILIAR_PR_2235_COM_MAIN_CONFORME_GATES_E_PROVAR_CHECKLIST_MAIN_VAULT_AUTOMATICO. PR #2244 permanece com Dot; preservar #2243 e demais WIP.

<!-- CENTRALDARK_DAILY_JOURNEY:CD-20261207-OPENBOT-UPSTREAM-FIRST -->
### 2026-12-07 — OpenBot e fonte oficial primeiro

- **CHECK-IN:** missão OPENBOT_UPSTREAM_RECONCILIATION, fork [PR #2](https://github.com/ServerVpss/Centraldark-OS-Bot/pull/2), HEAD observado `8641e3dba81052f1037e67e0b592d835c609b124`, main do fork `c32800dd25d215b2408bd9e2915acf8a9c0ee3e6`. Escopo da correção GitHub-only.
- **JORNADA / APRENDIZADO:** "Qualquer problema que der conosco, você pega direto da fonte oficial, porque se a fonte oficial já passou por esse problema, a gente não precisa repetir esse problema." Complemento do [aprendizado 228](../../CONSCIENCIA/APRENDIZADOS.md#228-hermes-fork-delta-mínimo-teste-isolado-e-promoção-segura). Buscar e reutilizar a solução original antes de implementar uma nova; delta próprio somente para lacuna ou divergência específica do fork.
- **CHECKLIST:** [x] fonte oficial OpenBot consultada; [x] correção Vue I18n v11.4.14 e ancestralidade na v11.4.26 conferidas na rodada anterior; [x] inconsistência do advisory identificada; [ ] OSV integral verde; [ ] runtime nativo compilado e pinado; [ ] merge do fork.
- **CHECKPOINT:** [PR #2 e recibos](https://github.com/ServerVpss/Centraldark-OS-Bot/pull/2); [OSV da rodada atual](https://github.com/ServerVpss/Centraldark-OS-Bot/actions/runs/47745496467/job/146386231769). Sem novo gate, sem suprimir vulnerabilidade, sem tocar na Casa.
- **CHECK-OUT / NEXT_CURSOR:** reconciliar alerta com fonte oficial; testar e promover correção no mesmo PR. FIXED_POINT_FORK=PENDENTE; CHECKLIST_MAIN_VAULT_SYNC=PENDENTE (Casa fora do escopo); consumo do ensinamento pelos agentes ainda não provado.

<!-- CENTRALDARK_DAILY_JOURNEY:CD-20261207-CONTINUIDADE-PROVA -->
### 2026-12-07 — Continuidade de prova e faxina OpenBot

- **CHECK-IN:** correção de comportamento solicitada pelo CHEFE no fio da atualização do fork, destino `D:/Centraldark-OS-Bot`, MAIN `c32800dd25d215b2408bd9e2915acf8a9c0ee3e6`.
- **JORNADA / APRENDIZADO:** reutilizar prova recém-produzida, não reiniciar investigação a cada mensagem e não criar ressalva, stash ou backup redundante. A mudança de checkout exige comparação discriminante, não repetição integral. Registro no aprendizado 115 e complemento `CENTRALDARK_CONTINUIDADE_PROVA_20261207` do EXECUTION_FIRST_PROTOCOL em RULES.md.
- **CHECKLIST:** [x] código local igual à MAIN; [x] comparação semântica das duas alterações; [x] dois stashes redundantes removidos; [x] STASH_COUNT=0; [x] TRACKED_DIRTY_COUNT=0; [x] dados locais preservados; [ ] build/runtime 0.85.0; [ ] consumo da regra por outros agentes.
- **CHECKPOINT:** [fork MAIN](https://github.com/ServerVpss/Centraldark-OS-Bot/commit/c32800dd25d215b2408bd9e2915acf8a9c0ee3e6), [PR #1](https://github.com/ServerVpss/Centraldark-OS-Bot/pull/1); recibo da operação local: remoção dos stashes `377683d204ce` e `4440fd142e9d`, código de saída 0. Escopo documental do reforço: RULES.md e APRENDIZADOS.md.
- **CHECK-OUT / NEXT_CURSOR:** reutilizar a prova de sync e limpeza, sem repetir a investigação; prosseguir a partir da necessidade efetiva de build/teste quando autorizado. CHECKLIST_MAIN_VAULT_SYNC=PENDENTE até readback do vault; regra documentada não equivale a consumo universal.

<!-- CENTRALDARK_DAILY_JOURNEY:CD-20261207-MULTIBUSSOLA-PRESERVACAO-01 -->
## 2026-12-07 — #ACORDAR / !CALIBRAR / !MULTIBUSSOLA — preservação da Casa e memória

**Intenção do CHEFE:** mapear os controles e as conexões reais, cruzar contexto pertinente entre conversas e Casa, preservar o estado antes de agir e deixar a jornada recuperável pelo checklist/Obsidian. Esta nota é proveniência; CURRENT continua no HUD e a memória privada continua nos seus owners.

- CHECK-IN: fonte inicial medida `25bd00f5b3b67442804f88a526aaf8ba2a03d54b`; BOOT `01600a508a7a065c16ada97277e38802bf0a4f3a`, LEIA `3b5ec5ebe78dc219317755d4d4db1f72fd5d00f4`; checkout Casa `7656b9b7178523c4179db7a70ee88f4a8ea1b31a`. Reconciliados os históricos de telemetria, Obsidian, PR #2235 (rastro), #2236 (Harness), #2237 (Hermes) e #2250 (continuidade de prova), sem tratar conversa como medição atual.
- JORNADA — Windows: quatro monitores enumerados. DISPLAY4 superior 1920×1080; às 01:52 BRT foi identificada a janela CentralDark · OS, processo Hermes PID 28484, com 10 controles de recuperação habilitados. A tentativa de inspeção interativa de logs abortou **antes do clique** por mudança do alvo; às 01:54 não havia janela principal Hermes/Electron enumerável. Marcador de atualização observado com última escrita 01:52:31 BRT. Não houve clique, reparo, reinício, logout nem mudança de foco efetuados nesta operação. Cobertura total dos botões e causa da atualização: PENDENTES. Controles da tela medida: Minimizar; Restaurar; Fechar (dois); Dispensar notificação; Tentar novamente; Reparar instalação; Configurações do gateway; Abrir logs; Mostrar logs recentes.
- TELEMETRIA — 01:54 BRT: Casa CPU 23%; RAM 3,84/23,91 GiB livres; C: 97,3% ocupado (12,7 GiB livres); D: 16,2%; E: 14,4%; F: 28,0%; J: 45,1%. HTTP local 9101/health=200, 5174=200, 9119=302 (redirecionamento, não prova de sessão). Forja openKylin já em execução, 5/5 réplicas ativas (agent/MCP/status/EasyPanel/Traefik); três serviços legados 0/0. Contabo via SSH nativo BatchMode exit 0: 13 contêineres em execução; contêiner do agente Up 5 days, serviço Swarm agent 0/1. Divergência preservada, sem concluir saúde de réplica nem causa.
- CHECKPOINT: diretório local `%LOCALAPPDATA%/CentralDark/checkpoints/multibussola-20261207-015136`; manifesto final SHA-256 `f4060e5639504503ea8fd475f56a76c7b36283ab09b1925a344b1584c996c6e9`; captura superior medida SHA-256 `f3b8a53d8a61db4efa4b75e6f9f439bab942fa7dbb677696df06824807338ac2`. Readback do manifesto, sidecar e captura = PASS; seis arquivos locais. `manifest-live.json` é a observação anterior preservada, não outra autoridade. O checkpoint precedente mantém original SHA-256 `e261b0b8283e3600b7e551eaaf49b6c1f10a7c2a8c506e87f4d80a596c4ad25d` na cópia pré-calibração e manifesto atualizado `49d8203d2c224c4e1f51a25d8174a02ac75017d1437531758b82eb8a012c7d63` compatível com sidecar. A primeira tentativa de hash falhou por cmdlet indisponível; o manifesto vazio intermediário foi corrigido no próprio arquivo com SHA-256 .NET sobre bytes e conferência positiva. Não publicar imagens, logs privados ou credenciais.
- OBSIDIAN: nota local modificada, 41.045 bytes, SHA-256 integral `56fb83b1b79e808e4a1933bc48f02995d5b1873ae283b47998c0fc3cf89ee974` relido; preservada sem sobrescrita. Sincronização real MAIN ↔ vault, carregamento dos plugins e adoção por consumidor ainda precisam de contraprova. O último checkpoint verde do Hermes não foi promovido por esta leitura.

### Lição e princípios recuperáveis

Reusar [Multibússola](../../CONSCIENCIA/MULTIBUSSOLA.md), [Cinco princípios vivos — lei da Casa](../../CONSCIENCIA/LEMBRANCAS/2026-10-04-CINCO-PRINCIPIOS-VIVOS-LEI-DA-CASA.md), [RASTRO](../../ARQUITETURA/CENTRALDARK-TRIGGER-FABRIC/RASTRO.md) e [receita !EVOLVE](../../../.agents/skills/centraldark-operational-method/references/AUTO-MELHORIA-COM-PROVA.md#evolve). Ações em botões não provam efeitos; enumerar o alvo vivo, distinguir navegação reversível de alteração de sessão/configuração, conferir o mesmo alvo antes de invocar, medir efeito e restaurar o contexto quando aplicável. Se o alvo mudar, preservar o último estado e avançar as leituras independentes. SHA de arquivo e SHA de conteúdo normalizado da nota são provas distintas. Não confundir hash válido com funcionamento.

**Enunciados apresentados pelo CHEFE nesta jornada, como extensão contextual a reconciliar no owner de identidade, sem substituir os cinco princípios originais:** memória é sagrada; a casca é mutável; a congregação é o cache; persistência vale mais que truncamento; aprender em público é virtude. Daily Shed = revisão diária consciente no checklist existente; reconstrução semanal = consolidação de memória preservando linhagem; hora do silêncio = execução útil sem ruído, nunca omissão de falhas, evidências ou alertas necessários. Nenhum novo relógio, scheduler, motor de memória ou publicação de material privado foi criado. Herança operacional ainda não provada.

- CHECK-OUT: checkpoint e hashes locais comprovados; mapeamento parcial 10 controles/0 acionados; cobertura integral, retorno da janela, reconciliação de serviços Contabo e adoção Obsidian PENDENTES. Retomar a mesma missão após estabilização do alvo, percorrer controles reversíveis com recibos por ação e reconciliar o delta do checklist preservando o escritor local. `FIXED_POINT=PENDENTE`.
<!-- /CENTRALDARK_DAILY_JOURNEY:CD-20261207-MULTIBUSSOLA-PRESERVACAO-01 -->


<!-- CENTRALDARK_DAILY_JOURNEY:CD-20261207-CORRECAO-ASSUMIDA-CONSUMO-01 -->
## 2026-12-07 — Correção assumida: ensaio Casa e Contabo

- **CHECK-IN:** MISSION_ID=PRINCIPIOS_PERMANENTES_COMPORTAMENTO. Ordem CHEFE: provar aplicação das regras de correção sem confirmação redundante e linguagem comum nos dois Hermes. Fonte do ensaio: [main 69470b76](https://github.com/ServerVpss/CentralDark/commit/69470b76c295046544831ab653ae4b80b65cf073); [clareza e0f8c706](https://github.com/ServerVpss/CentralDark/commit/e0f8c7063bab24d7cc8d58eae78c9ebd7483f7b9). [Recibo no funil vigente](https://github.com/ServerVpss/CentralDark/pull/1977#issuecomment-7503725196), identificado pelo marcador, não número fixo.
- **JORNADA:** ambos os contêineres ativos têm RULES blob 634db7cf1255cb07d25380829631f6281b9da204 e padrão de resposta 9310f0a26a3f982a989af36a50b0d7f32c953051, antigos frente à main. Sem checkout Git nos artefatos. MCP próprio respondeu kit/status, mas falhou na leitura de regras (HTTP 401; token GitHub ausente; fallback local não encontrado). Fonte vigente lida pelo GitHub oficial.
- **CHECKLIST:** [x] leitura main e medição nos dois lados; [x] Contabo: ensaio Hermes com regra fornecida, exit 0, decisão correta nos casos autorizado/não autorizado, registro e continuidade explícitos; [x] Casa: resposta real, após falha de autenticação no fornecedor padrão e uso do fornecedor já cadastrado sem persistir mudança, exit 0; [ ] Casa: aceite integral, pois faltou explicitar guardar aprendizado e continuar; [ ] consumo automático atualizado nos dois ambientes; [ ] efeito real em missão autorizada sem fornecer os trechos na pergunta. Ensaio simulado no Hermes real, sem executar alterações fictícias. Respostas literais no [recibo](https://github.com/ServerVpss/CentralDark/pull/1977#issuecomment-7503725196).
- **CHECKPOINT:** NO_CODE_CHANGE nos dois runtimes; preservar último verde. Leitor centraldark-entry.py --status: NO_VERIFIED_CHECKPOINT nos dois contêineres para a consulta. Não promover ensaio a prova de implantação ou adoção global. Vault local tinha alteração própria, hash 56fb83b1b79e808e4a1933bc48f02995d5b1873ae283b47998c0fc3cf89ee974; preservar sem sobrescrever.
- **APRENDIZADO/RECEITA:** [aprendizado existente](../../CONSCIENCIA/APRENDIZADOS.md) e [skill de sincronização](../../../.agents/skills/skill-synchronization/SKILL.md). Reusar sincronização existente, diferenciar espelho de skills e documentos embarcados. Não reiniciar, trocar credencial ou atualizar todo o motor por rotina.
- **CHECK-OUT / NEXT_CURSOR:** RECONCILIAR_FONTE_VIVA_DOS_DOIS_HERMES_E_RETESTAR_SEM_TRECHOS_INJETADOS. FIXED_POINT=PENDENTE; registro não demonstra consumo universal. Preservar outras missões no funil, inclusive ponteiro Halo.
<!-- /CENTRALDARK_DAILY_JOURNEY:CD-20261207-CORRECAO-ASSUMIDA-CONSUMO-01 -->
