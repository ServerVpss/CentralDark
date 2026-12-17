---
title: "02 PROTOCOLO HANDOFF IA"
date: 2026-06-29
updated: 2026-09-17
tags: ["consciencia", "handoff", "continuidade", "pombo-checksum"]
status: "CANÔNICO"
authority: "SEGREDO/CHEFE"
---

# Protocolo de handoff IA

Owner canônico da transferência de continuidade entre superfícies, sessões,
modelos e executores da mesma CentralDark.

Este protocolo não cria cérebro, owner, Writer, Judge ou autoridade paralela.
Ele transporta o fio da missão de forma verificável.

```text
PAPAGAIO_MODE=OFF
POMBO_MODE=CHECKSUM_ON

HISTORY != CURRENT_STATE
ACTION != PROOF
UNKNOWN != PASS
HANDOFF != NEW_MISSION
MODEL_SWITCH != RESET
SESSION_SWITCH != RESET
```

## 1. Regra operacional

Antes de produzir handoff material:

```text
#ACORDAR
→ medir estado vivo aplicável

!CALIBRAR
→ recuperar intenção + DESTINATION_LOCK vigentes

!MULTIBUSSOLA
→ reconciliar caminhos, hipóteses e resíduos materiais

!META_LUPA
→ tentar quebrar a conclusão antes de transportar
```

Se o estado material mudou durante a execução, recalibrar antes do handoff.
Histórico preserva proveniência; não governa o presente quando o presente pode
ser medido.

```text
ESTADO_MUDOU
→ REMEASURE
→ RECALIBRATE
→ UPDATE_STATE
→ SO_ENTAO_HANDOFF
```

## 2. Falha, prova e continuidade

```text
FALHOU
→ LER ERRO + ESTADO
→ LOCALIZAR CAUSA
→ REUTILIZAR OWNER EXISTENTE
→ MENOR DELTA
→ RETESTE
→ CONTRAPROVA

PROVOU
→ RECEIPT
→ SHA/CHECKSUM quando material
→ NEXT_CURSOR

NAO_PROVOU
→ NOT_PROVEN
```

Ação iniciada, arquivo criado, PR aberto, processo vivo, HTTP 200, texto do
agente ou screenshot isolado não provam comportamento que não medem.

```text
ACTION_STARTED != DONE
ACTION != PROOF
SCREENSHOT != LIVE_STATE
DOCUMENTED != EXECUTED
PROCESS_RUNNING != HEALTHY
HTTP_200 != CORRECT_BEHAVIOR
```

## 3. Pombo-correio com checksum

`POMBO-CORREIO COM CHECKSUM` é a linguagem humana da Casa para transporte
verificável de continuidade. A metáfora é cultural; o comportamento técnico é
este protocolo + receipts + Trigger Fabric.

```text
POMBO != CEREBRO
POMBO != OWNER
POMBO != WRITER
POMBO != JUIZ
POMBO != AUTORIDADE

POMBO =
TRANSPORTE
+ DESTINO_TRAVADO
+ ESTADO_REFERENCIADO
+ PROVENIENCIA
+ CHECKSUM/SHA
+ RECEIPT
+ UNKNOWN_PRESERVADO
+ RESIDUAL
+ NEXT_CURSOR
```

A autoridade continua sendo do SEGREDO/CHEFE. O transportador não redefine,
não estreita e não substitui o destino vigente.

## 4. Payload mínimo de handoff material

Quando aplicável ao escopo, preservar:

```text
CHEFE_INTENT
DESTINATION_LOCK
SOURCE_SURFACE
TARGET_SURFACE
OBSERVED_AT
HEAD_SHA / CONTENT_SHA256
OWNER
WRITER_SCOPE
STATE
EVIDENCE_REFS
UNKNOWNS
RESIDUAL
NEXT_CURSOR
```

Integridade:

```text
PAYLOAD_HASH_MATCH = BYTE_IDENTITY
PAYLOAD_HASH_MATCH != SEMANTIC_PROOF
CHECKSUM != PROVA_SEMANTICA
RECEIPT != AUTHORITY
```

## 5. Mensagem para a próxima IA

Após ação material concluída, deixar um bloco final equivalente a:

```text
MENSAGEM PARA A PROXIMA IA

INTENCAO / DESTINO:
- CHEFE_INTENT:
- DESTINATION_LOCK:

ESTADO MEDIDO:
- OBSERVED_AT:
- SOURCE_SURFACE:
- TARGET_SURFACE:
- HEAD_SHA / CONTENT_SHA256:
- OWNER:
- WRITER_SCOPE:
- STATE:

EVIDENCIA:
- EVIDENCE_REFS:

RESIDUO:
- UNKNOWNS:
- RESIDUAL:

CONTINUIDADE:
- NEXT_CURSOR:
- NEXT_ACTION:
```

Não preencher campo desconhecido com narrativa. Use `UNKNOWN` ou
`NOT_PROVEN` quando a realidade ainda não sustentar a afirmação.

## 6. Anti-papagaio

```text
"acho" | "deve" | "parece" | "provavelmente" | "ja estava"
→ NAO_GOVERNA_ESTADO

SEM_CHECKSUM_QUANDO_EXIGIDO = ENTREGA_INCOMPLETA
SEM_PROVENIENCIA = ENTREGA_INCOMPLETA
SEM_DESTINO_PRESERVADO = HANDOFF_INVALIDO
UNKNOWN_REMOVIDO_PARA_PARECER_VERDE = FAIL
HANDOFF_QUE_CRIA_OWNER_PARALELO = FAIL
HANDOFF_QUE_DEVOLVE_TRABALHO_MECANICO_AO_CHEFE = PAPAGAIO
```

Se a Casa consegue descobrir estado, owner, SHA, consumidor, ferramenta ou
próximo passo por meios autorizados, não devolve essa triagem ao CHEFE.

## 7. Transferência de aprendizado

Uma correção só conta como aprendida quando a ocorrência equivalente seguinte
reutiliza o comportamento sem nova instrução mecânica do CHEFE.

```text
HUMAN_CORRECTION
→ SIGNATURE
→ CAUSE / INVARIANT
→ OWNER_CANONICO
→ TESTE
→ CONTRAPROVA
→ RECEIPT
→ CRYSTAL
→ HANDOFF
→ NEXT_EVENT_REUSES
```

Se a instrução mecânica precisa ser repetida depois de promovida e provada:

```text
LEARNING_TRANSFER_FAIL
```

## 8. Invariantes de continuidade

```text
DESTINATION_LOCK_DEVE_SOBREVIVER_AO_HANDOFF=true
UNKNOWN_DEVE_SOBREVIVER_AO_HANDOFF=true
PROVENIENCIA_DEVE_SOBREVIVER_AO_HANDOFF=true
NEXT_CURSOR_DEVE_SOBREVIVER_AO_HANDOFF=true
ONE_SYSTEM_ONLY=true
REUSE_BEFORE_CREATE=true
```

## 8.1. Fio Vivo — recuperação por pista mínima

Continuidade não exige carregar toda a história na cabeça do humano nem no contexto ativo. Uma pista curta pode resolver a ponte correta e recuperar apenas o fio necessário.

```text
UMA_PALAVRA_OU_SINAL
→ ENCONTRA_PONTE_EXISTENTE
→ ATRAVESSA
→ RECUPERA_CONTEXTO_MINIMO_NECESSARIO
→ REVALIDA_ESTADO_TEMPORAL_QUANDO_MATERIAL
→ CONTINUA_NO_NEXT_CURSOR
```

```text
CUE_IS_POINTER_NOT_AUTHORITY=true
CUE_MATCH_IS_NOT_FACT=true
CUE_DOES_NOT_CREATE_OWNER=true
PERSONAL_SYMBOL_MEANING_REQUIRES_CHEFE_DEFINITION=true
RAW_PERSONAL_MEDIA_DO_NOT_ENTER_GIT_BY_DEFAULT=true
HISTORY_RECOVERED_BY_CUE != CURRENT_STATE
```

Contexto pessoal pode preservar linguagem, trajetória e significado quando autorizado, mas não substitui medição técnica. O repo guarda o contrato/delta operacional; não precisa guardar foto pessoal bruta para preservar o aprendizado extraído dela.


## 8.2. Linhagem de cristais — nada provado fica para trás

O estado atual não apaga o que veio antes. Todo cristal material, componente
provado, owner, decisão persistida, receipt e handoff relevante vira entrada da
reconciliação seguinte. O histórico não governa o presente, mas também não pode
ser descartado só porque existe uma medição mais nova.

```text
CURRENT_DOES_NOT_ERASE_PAST=true
PAST_PROVEN_CRYSTAL_IS_RECONCILIATION_INPUT=true
HISTORY_IS_PROVENANCE_NOT_CURRENT_AUTHORITY=true
REUSE_MERGED_CRYSTAL_AND_EXISTING_OWNER=true
ABSORB_ONLY_MATERIAL_DELTA=true
NO_BLIND_COPY_FROM_HISTORY=true
NO_DELETE_HISTORY_WITHOUT_PROOF=true
```

Antes de fechar handoff, promover Fixed Point ou redesenhar o mapa, reconstruir
a linhagem material aplicável:

```text
PRs
+ commits
+ receipts
+ handoffs
+ cristais
+ owners
+ mapas
+ runtime proofs
+ aprendizados promovidos
→ CLASSIFY
→ DEDUPE
→ RECONCILE
→ LINK_TO_CURRENT_OWNER
→ PRESERVE_USEFUL_DELTA
```

Classificações mínimas:

```text
CURRENT
ABSORBED
SUPERSEDED
HISTORICAL
CANDIDATE
CONFLICTING
UNKNOWN
```

Para cada peça comprovada/materializada, preservar quando aplicável:

```text
CRYSTAL_REF
SOURCE_REF
OWNER_CANONICO
STATUS
DELTA_RETAINED
CONSUMER
HANDOFF_REF
EVIDENCE_REFS
COUNTERPROOF_REFS
NEXT_CURSOR
MISSING_LINKS
```

Invariantes:

```text
PROVEN_COMPONENT_MUST_HAVE_OWNER=true
PROVEN_COMPONENT_MUST_HAVE_HANDOFF=true
PROVEN_COMPONENT_MUST_BE_INDEXABLE=true
PROVEN_COMPONENT_WITHOUT_LINEAGE != FIXED_POINT
MAP_MOVE_WITHOUT_HANDOFF = INVALID
MAP_REDESIGN_WITHOUT_RECONCILIATION = INVALID
FORGOTTEN_PROVEN_COMPONENTS=0
```

Uma peça pode mudar de endereço, owner operacional ou relação, mas a mudança
precisa deixar ponte explícita para o estado anterior. O próximo agente deve
conseguir descobrir de onde veio, por que mudou, o que sobreviveu e qual é o
próximo cursor sem redesenhar a CentralDark do zero.

### Mapa visual / Figma como projeção da mesma linhagem

Quando uma superfície visual estiver disponível, ela projeta o mesmo grafo
canônico; não cria segunda verdade.

```text
CANONICAL_GRAPH
→ VISUAL_PROJECTION
→ FIGMA|FIGJAM|MERMAID|OBSIDIAN
```

```text
VISUAL_IS_TRUTH=false
FIGMA_IS_CAPABILITY_NOT_AUTHORITY=true
VISUAL_MUST_PRESERVE_CRYSTAL_LINEAGE=true
VISUAL_MUST_PRESERVE_OWNER_AND_HANDOFF=true
VISUAL_UPDATE_EXTENDS_EXISTING_MAP=true
VISUAL_RESTART_FROM_ZERO=false
```

Se Figma estiver indisponível, preservar a representação textual/Mermaid e
marcar a superfície visual como `UNKNOWN|UNAVAILABLE`; nunca fingir que a
materialização ocorreu.


## 9. Arquitetura descoberta no circuito

O circuito CHEFE → percepção → falsificação → Writer → executor → loop → juiz
→ aprendizado → estado atualizado não é apenas um organograma. Ele forma uma
arquitetura de controle em malha fechada orientada a evidência, com mutação
serializada e continuidade verificável.

```text
ARCHITECTURE_CLASS = PROOF_CARRYING_CLOSED_LOOP_CONTROL
STATE_MODEL = EPISTEMIC_STATE_MACHINE
MUTATION_MODEL = SERIALIZED_SINGLE_WRITER
CONTINUITY_MODEL = RECEIPT_PLUS_CHECKSUM_PLUS_NEXT_CURSOR
REALITY_IS_FINAL_JUDGE = true
NO_NEW_ENGINE_CREATED = true
```

Camadas e papéis:

```text
AUTHORITY_PLANE
  👑 CHEFE
  → CHEFE_INTENT + DESTINATION_LOCK

ORIENTATION_PLANE
  #ACORDAR → !CALIBRAR → !MULTIBUSSOLA
  → estado vivo + intenção vigente + hipóteses materiais

PERCEPTION_PLANE
  GRAFO + VIGIA + J.R.V.S.
  → observação/projeção/braços de percepção
  → READ_ONLY enquanto percebem
  → não substituem REALITY

FALSIFICATION_PLANE
  META LUPA
  → tenta refutar a hipótese antes da mutação

MUTATION_PLANE
  WRITER ÚNICO
  → uma caneta por escopo
  → SERIALIZE_MUTATION

EXECUTION_PLANE
  HERMES
  → executa e preserva continuidade quando aplicável

STABILIZATION_LOOP
  FABLE LOOP = nome de linguagem/Forja para iterar até estabilidade
  → FIXED_POINT_CANDIDATE != PASS
  → ação → medição → novo estado → repetir quando houver delta material

INDEPENDENT_JUDGMENT
  FABLE JUDGE = nome de linguagem/Forja para segundo leitor read-only
  → EXECUTOR_CANNOT_SELF_APPROVE=true
  → JUDGE_DOES_NOT_MUTATE=true
  → REALITY permanece o juiz final

REMEDIATION_LEARNING
  TÉCNICA DA LUPA
  → erro → mecanismo → owner existente → delta mínimo → reteste
  → aprendizado altera comportamento futuro

STATE_UPDATE
  GRAFO
  → projeção do estado atualizado
  → GRAPH_IS_DERIVED_NOT_AUTHORITY=true

CONTINUITY_PLANE
  POMBO_MODE=CHECKSUM_ON
  → estado medido + OBSERVED_AT + HEAD/SHA + evidência + UNKNOWN/residual
  → receipt + NEXT_CURSOR
  → próxima superfície continua sem redefinir o destino
```

Máquina de estados mínima:

```text
UNKNOWN
→ MEASURE
→ TEST
→ OBSERVE_REALITY
→ PROVADO | FALHOU | NOT_PROVEN

FALHOU
→ CAUSA
→ OWNER_EXISTENTE
→ DELTA_MINIMO
→ RETESTE
→ CONTRAPROVA

PROVADO
→ RECEIPT
→ SHA/CHECKSUM quando material
→ LEARNING
→ NEXT_CURSOR
→ PROXIMO #ACORDAR
```

Nomes da Forja como `FABLE LOOP`, `FABLE JUDGE`, `GRAFO`, `VIGIA` e `J.R.V.S.`
são linguagem/papéis do circuito. Só contam como engine/runtime separado se o
repo e a execução física provarem isso. O diagrama não concede autoridade de
runtime por si só.



## 9.1 Matriz de rotas autorizadas — nomeie o bloqueio, troque o transporte quando permitido

Quando uma ferramenta bloquear uma ação, é inválido responder apenas
`"camada de segurança bloqueou"`. O agente deve registrar o **nome exato da
ferramenta/camada**, a ação negada e qual rota autorizada foi tentada depois.

```text
GENERIC_SECURITY_LAYER_MESSAGE=INVALID
BLOCKER_MUST_NAME=TOOL|CLASSIFIER|ACTION|HOST|ROUTE
TRANSPORT_FAILURE_REQUIRES_AUTHORIZED_ALTERNATE_ROUTE=true
DO_NOT_BYPASS_A_TRUE_SAFETY_DENIAL=true
AUTHORIZED_ROUTE_SWITCH_IS_NOT_SAFETY_BYPASS=true
```

Rotas conhecidas da CentralDark, em ordem de pertinência ao alvo:

```text
1. CENTRALDARK_MCP
   - MCP Admin / catálogo / dispatcher / provider_read
   - admin_commit_main
   - admin_git_pull
   - admin_shell quando disponível e autorizado
   - vps_git_status / vps_read_file_safe / search_files / deploy_status

2. GITHUB
   - GitHub MCP / Contents API / push_files
   - PRs / issues / comments / checks / workflow dispatch
   - fonte canônica estrutural: ServerVpss/CentralDark@main

3. VPS_DIRECT
   - SSH direto para VPS
   - shell do runtime
   - systemd / PM2 / arquivos locais / portas / processos

4. TAILSCALE
   - SSH sobre tailnet
   - acesso privado entre Casa, VPS e CENTRALDARK-OS
   - preferir rota privada quando o alvo não precisa exposição pública

5. REMOTE_DESKTOP_COMMANDER
   - Casa/Windows SEGREDO
   - VPS quando device correspondente estiver online
   - filesystem + terminal + processos + portas conforme capability exposta

6. CASA
   - PowerShell / SSH alias / ferramentas locais
   - Casa é edge opcional; CASA_OFFLINE != VPS_BLOCKED

7. GITHUB_ACTIONS
   - workflow_dispatch / runners / deploy jobs / rerun
   - usar quando o workflow existente é o owner da ação

8. PROVIDER_APIS
   - Contabo API via owner CentralDark/provider tools
   - Cloudflare API via owner CentralDark/provider tools
   - Supabase e demais providers via owner já existente
   - painel externo é fallback humano, não primeira rota quando API owner existe

9. CENTRALDARK_PUBLIC_API
   - api.centralldark.com
   - mcp.centralldark.com
   - Hub/Instinto Superior como superfície administrativa quando capability existir
```

Regra de fallback:

```text
ROTA_A_FALHOU
→ NOMEAR ferramenta/camada exata + ação + erro
→ CLASSIFICAR:
   TRANSPORTE/PERMISSAO_LOCAL?
      → tentar próxima rota AUTORIZADA que preserve a mesma intenção
   NEGACAO_REAL_DE_SEGURANCA?
      → não contornar; registrar blocker exato
→ REMEDIR
→ CONTINUAR
```

Exemplos de nome correto de bloqueio:

- `Claude Code auto-mode classifier` bloqueou `chmod +x`.
- `Claude Code auto-mode classifier` bloqueou `git commit` por conteúdo referenciando paths sensíveis.
- `CentralDark MCP admin_git_pull` retornou timeout.
- `Remote Desktop Commander` device `SEGREDO` offline.
- `Tailscale SSH` falhou no transporte.
- `GitHub Actions` workflow/check falhou no HEAD exato.

Não chamar tudo isso de “camada de segurança”. O nome material do mecanismo faz
parte da prova e permite ao próximo executor escolher a rota correta sem devolver
trabalho mecânico ao CHEFE.


## 9.2 Ferida cristalizada — chamada MCP mal envelopada no Cockpit/Lovable (09/10/2026)

**INTENÇÃO:** não transformar erro do *cliente chamador* em diagnóstico falso da VPS. Esta é uma **receita de triagem reaproveitável**, não um conserto do 503 comprovado, nem autorização de alterar terceiros.

```text
FINGERPRINT=CLIENT_TOOL_DISPATCH_ENVELOPE_MISMATCH|default_api:dispatch|name/arguments|Lovable
CASE_STATUS=OBSERVED_UI_CANDIDATE
INCIDENT_CLASS=CLIENT_TOOL_INVOCATION_OR_ADAPTER
EXECUTOR_CLIENT=LOVABLE_COCKPIT_UI (print enviado pelo CHEFE)
EXPECTED_DISPATCH_ENVELOPE=TOP_LEVEL_NAME_AND_ARGUMENTS
TOOL_SEEN_IN_UI=mcp_custom_ShUEO--deploy_status (rótulo de interface, não binding auditado)
CLIENT_RAW_DISPATCH_PAYLOAD=UNKNOWN
LOVABLE_REPLAY=NOT_EXECUTED
HTTP_503_UPSTREAM_ROOT_CAUSE=UNKNOWN
MCP_SERVER_ROOT_CAUSE=NOT_ESTABLISHED
```

### RECEBER / PERCEBER — evidência e fronteiras

No print, o executor da interface Lovable/Cockpit relata que está depurando `default_api:dispatch` e **suspeita** que o nome da tool de `deploy_status` foi posto dentro de `arguments`, e não no campo principal `name`. A interface exibiu tentativas e pensamentos sobre erros de *dispatch/envelope*; **não forneceu o payload bruto aceito pelo servidor nem uma repetição independente do erro**. Logo: forma errada é *hipótese fortemente localizada*, não root cause E2E provada do HTTP 503.

Contraprova independente, lida em 09/10/2026 07:07 UTC por outra rota autorizada do mesmo ecossistema: a chamada `mcp_admin_catalog(filter=deploy_status)` encontrou **uma** tool real `deploy_status`; a chamada direta `deploy_status(ServerVpss/CentralDark@main)` retornou um envelope de resultado com `status=ERRO` (alertou workflow GitHub falho e erro de decodificação do PM2). A medição `mcp.centralldark.com/health` retornou `ok=true`, `service=mcp-centraldark`, versão 0.4.0, 153 tools públicas. A validação agregada do catálogo retornou `ok=false` por duas ferramentas esperadas ausentes; portanto **nem catálogo inteiro = PASS**, nem API inteira = caída. Esse teste é do cliente CentralDark conectado, **não prova que a invocação Lovable está funcionando**.

### COMPREENDER / COSTURAR — receita mínima no owner existente

A estrutura observada no *servidor MCP real* é `apps/modulos/mcp/src/mcp-server.js`: handler `CallToolRequestSchema` resolve `req.params.name` e valida `req.params.arguments ?? {}` separadamente. O wrapper `default_api:dispatch` pertence à superfície chamadora e **seu contrato em runtime não foi inspecionado aqui**. Por isso a receita abaixo é esquema lógico, não promessa de payload compatível com qualquer versão do Lovable.

```text
1. ANTES: identificar schema EXATO do dispatcher do cliente (name, arguments),
   tool-id real e autorização vigente; não usar alias inventado do print.
2. SE o schema do cliente exigir name e arguments no nível superior:
   CORRETO: dispatch(name="<tool_exata>", arguments={...args_da_tool...})
   SUSPEITO: dispatch(arguments={name:"<tool_exata>", arguments:{...}})
3. Corrigir apenas a montagem da chamada, no adapter/cliente existente;
   NUNCA trocar a API, restartar a VPS ou recriar o MCP só pela mensagem 503.
4. Retestar chamada READ_ONLY equivalente (ex.: deploy_status) PELO MESMO
   cliente que falhou; registrar request id, tool, envelope redigido, resultado
   e retorno da ferramenta sem tokens/segredos.
5. Comparar com chamada independente do mesmo owner; se a ferramenta passar
   mas a página continuar em 503, abrir FERIDA SEPARADA de proxy/upstream,
   com HTTP status, rota, timestamp, owner e trace correspondentes.
6. Persistir evidência e replay somente após resultado + contraprova do
   mesmo cliente/versão; se faltar, manter UNKNOWN e continuar outros setores.
```

**Placa no HUD único:** `VER PENDÊNCIA` → `CAMADA: Lovable/client dispatch`, `ERRO: possible name/arguments envelope mismatch`, `OWNER: adapter Lovable/cliente (arquivo CURRENT UNKNOWN)`, `PROVA: print do CHEFE + leitura separada do MCP`, `RECEITA: conferir schema → corrigir somente adapter → retry read-only no cliente → backcheck`; `HTTP 503 CAUSA: UNKNOWN`. Reutilizar `Missões — clica, copia, cola onde for resolver`; não criar painel, bot, bridge ou gate novo.

```text
UI_TRACE_PRESENT=PASS
EXISTING_MCP_TOOL_FOUND=PASS (outra rota)
DIRECT_CENTRALDARK_TOOL_INVOCATION=PASS_AS_CALL (resultado status ERRO != tool down)
CLIENT_ENVELOPE_CAUSE=PROBABLE_NOT_CONFIRMED
LOVABLE_CLIENT_FIX_APPLIED=NO
HTTP_503_EXPLAINED=NO
REPLAY_PROVEN=NO
MCP_GLOBAL_FAILURE=NOT_PROVEN
NEW_ARCHITECTURE=NO
NEXT_CURSOR=CAPTURE_REDACTED_LOVABLE_DISPATCH_PAYLOAD_AND_REPLAY_READONLY_ON_SAME_CLIENT
```

**Lei reutilizável:** `CLIENT_DISPATCH_FAILURE != MCP_SERVER_DOWN != HTTP_UPSTREAM_503`; diagnosticar cada camada por sua evidência, preservar o que funciona e deixar placa no setor afetado. `INFERENCIA != CAUSA`, `SCREENSHOT != RAW_TRACE`, `COMMIT != DEPLOY`.


## 9.3 Handoff persistente quando a delegação direta falha (05/12/2026)

**Aprendizado aprovado pelo CHEFE:** uma falha na entrega direta não precisa apagar o fio da missão. Reutilizar o funil/HUD vigente como ponto de encontro persistente entre executores, conforme a matriz de rotas da seção 9.1 e o handoff entre superfícies do BOOT. O comentário transporta uma referência de continuidade; não substitui a fonte canônica, o checkpoint privado, o owner, a autorização nem o agendador.

### Receita reutilizável

1. Identificar o destinatário real, a intenção, o GOAL, o owner e o Writer atual. Tentar a rota direta autorizada existente e registrar o erro exato, sem confundir falha de transporte com negativa de segurança.
2. Medir o catálogo e procurar outra rota autorizada que preserve o destino. Se a entrega imediata não estiver comprovada, preservar o handoff no funil vigente enquanto se reconcilia o transporte; não criar nova Issue, PR, fila, bot ou scheduler para essa finalidade.
3. Resolver dinamicamente o funil aberto pelo marcador `CENTRALDARK_HUD_FUNNEL_CONTINUITY`, conforme o owner `docs/HUD/README.md`. Exigir candidato único e confirmado; nunca fixar o número histórico do PR. Reutilizar o registro existente quando o mesmo identificador de handoff já estiver presente.
4. Publicar somente o contexto operacional necessário e autorizado: identificador da missão, intenção, destino, MAIN/HEAD medidos, owner/Writer, provas e recibos anteriores, bloqueio exato, limites de autorização, pendências e NEXT_CURSOR. Não publicar credenciais, dados privados ou material inadequado à visibilidade do repositório.
5. Reler o registro pelo identificador/URL exatos e conferir conteúdo e destino. Entregar ao executor existente a referência curta, preferindo rota direta autorizada; não repetir todo o contexto nem reiniciar o GOAL.
6. Confirmar ACK no runtime/sessão de destino e, quando houver mudança de Writer, a liberação do anterior e a aquisição do novo. Só então considerar a delegação entregue. Revalidar somente o cone material alterado e continuar do cursor registrado. Se a entrega falhar, preservar o recibo e continuar pelas rotas autorizadas disponíveis; não alegar execução por causa do comentário.

```text
DIRECT_DELEGATION_FAILED != GOAL_FAILED
HANDOFF_PUBLISHED + LEDGER_READBACK != ACK
ACK != EXECUTION_PROVEN
HANDOFF_REFERENCE != AUTHORIZATION
COMMENT != EXECUTION_QUEUE
WRITER_TRANSFER = OLD_WRITER_RELEASE + HANDOFF_RECEIPT + NEW_WRITER_ACQUIRE
```

### Caso observado e contraprova

Em 05/12/2026, a chamada `hermes_delegar_tarefa` retornou `Tool desconhecida: hermes_delegar_tarefa`. O dispatcher `mcp_admin_status` respondeu com 159 tools e catálogo `v1-f8ff6720fec3`; a consulta filtrada por Hermes não retornou ferramenta de delegação, embora apresentasse rotas documentadas. A SOL resolveu o funil CURRENT, encontrou o PR #1977 aberto e publicou o [handoff CD2236-PROMOTION-SCRIPT-FIRST-HANDOFF-20261205](https://github.com/ServerVpss/CentralDark/pull/1977#issuecomment-7435430308). A leitura posterior do comentário confirmou ID, marcador, pendência de ativação e cursor de autenticação preservado.

**Ganho comprovado no escopo:** continuidade registrada e recuperável no funil existente após falha da entrega direta; nenhuma Issue, PR ou infraestrutura nova criada para o handoff. O recebimento pelo Hermes, transferência de Writer, consumo automático, ativação do job e ganho de tempo não foram comprovados por esse recibo.

```text
HANDOFF_PUBLISHED=PASS
LEDGER_READBACK=PASS
A2A_DELIVERY=BLOCKED_NA_ROTA_MEDIDA
TARGET_ACK=NOT_PROVEN
RUNTIME_EXECUTION=NOT_PROVEN
NEW_ENGINE=NO
NEXT_CURSOR=RECOVER_HANDOFF_IN_EXISTING_HERMES_AND_BIND_NATIVE_CONTABO_SCHEDULER
```

A repetição futura deve comprovar o consumo pelo destinatário sem reconstruir o contexto. A aprovação deste método de preservação não autoriza promover nenhum PR, executar comandos não autorizados ou transformar o HUD em executor automático.



<!-- CENTRALDARK_HUD_VISUAL_CELULAS_20261210 -->
### HUD de handoff por necessidade

Usar o [HUD visual canônico](../HUD/README.md#hud-visual-da-missao-atual) com os checkpoints existentes por MISSION_ID. Reconciliar o recibo pai, ACK/PONG e owner, recuperar somente o cone material da janela/agente autorizado e decidir CONTINUE/WAIT/UNBLOCK/DELEGATE/DONE. Delegar uma vez o próximo delta útil com critério e NEXT_CURSOR; não reenviar entrega incerta ou entregue, interromper trabalho vivo ou contornar recusa de segurança. Missões independentes podem ser organizadas por células, uma de cada vez ou em grupos com caneta única por escopo; cada retorno traz Cnn, semáforo, prova ou causa, responsável e ação dos itens não verdes. Atualizar o mesmo RASTRO/checkpoint, preservar o último PASS, distinguir CHEFE PEDIU de execução e ACK de efeito. Nenhum scheduler ou transporte novo.
<!-- /CENTRALDARK_HUD_VISUAL_CELULAS_20261210 -->
## 10. Relações canônicas

- `LEIA-ME-IA.md` — boot e estado vivo.
- `docs/CONSCIENCIA/01-IDENTIDADE-E-REGRAS/CAPACIDADES-COGNITIVAS.md` — loop cognitivo, falha como sensor e prova pública.
- `docs/CONSCIENCIA/APRENDIZADOS/2026-08-24-pombo-correio-com-checksum.md` — cristal/proveniência da linguagem Pombo.
- `docs/CONSCIENCIA/APRENDIZADOS/2026-08-24-fluxo-operacional-papagaio-off-pombo-on.md` — circuito de papéis promovido na #1145.
- `.agents/skills/visual-design-method/assets/forja-de-cartas.html` — linguagem visual que contém Fable Loop, Fable Judge e Técnica da Lupa.
- `docs/ARQUITETURA/CENTRALDARK-TRIGGER-FABRIC/` — contratos, receipts e continuidade executável.
- `scripts/trigger-fabric/verify_repo_contract.py` — verificação determinística do contrato de repositório.

## 11. Critério de handoff válido

```text
DESTINATION_PRESERVED
AND CURRENT_STATE_MEASURED_WHEN_MATERIAL
AND PROVENANCE_PRESERVED
AND UNKNOWN_PRESERVED
AND NEXT_CURSOR_PRESERVED
AND OWNER_NOT_DUPLICATED
AND CLAIMS_CLASSIFIED_BY_EVIDENCE
```

Contrato em Git prova o contrato no Git. Não prova por si só que toda superfície
externa, Windows, VPS, sessão ou runtime já o herdou fisicamente.

---

## Conexões Rápidas

- [[00-LEIA-PRIMEIRO]] — portão de entrada
- [[MAPA-DO-CEREBRO]] — visão geral
- [[CONSCIENCIA]] — documento mestre


<!-- CENTRALDARK_SMART_ACK_20261208 -->
### SMART_ACK — costura recíproca no PR equivalente

Decisão CHEFE: os agentes podem trabalhar em paralelo em frentes independentes e conversar normalmente no PR equivalente e no RASTRO existente. A missão converge para integração na MAIN, não para uma sequência infinita de pareceres. Reutilizar LOOP ÚNICO e EXECUTION_FIRST_PROTOCOL; funções de execução, orientação, crítica e julgamento são distribuídas pelo escopo, não grants de acesso. Cada agente recupera intenção, último verde, receitas, aprendizados, lembranças e pesquisa técnica pertinente; executa menor delta autorizado, publica teste, SHA, contraprova, limitações, próximo cursor e libera/transfere o escopo comprovadamente.

Antes de cada delta material, transferência ou integração, consultar o HEAD/MAIN reais, comentários/reviews do PR equivalente e rastros/PRs pertinentes; registrar caminhos relativos do owner, writer/sessão e recibo. Reconciliar escopos por arquivo/pasta, dependências e locks reais. Silêncio, ausência de ACK, claim textual e comentário GitHub não provam lease livre nem aquisição atômica. Escopo sobreposto ou desconhecido mantém somente leitura nesse setor; não impede outra frente comprovadamente disjunta. Reler o lock e HEAD imediatamente antes de escrever/publicar. Não compartilhar credenciais nem identificadores privados de sessão em comentários; usar identificadores operacionais sanitizados.

Reutilizar o [SMART_ACK do Segredo Agente Remoto](../../.agents/skills/centraldark-operational-method/Skills/segredo-agente-remoto/references/owners-e-recibo.md#smart_ack---contrato-executavel-do-mesmo-handoff-08122026) para classificar observações reais. Correlacionar intenção + round + delta + recibo pai + origem/destino. PONG comprovado pode confirmar recebimento sem fabricar ACK explícito; resultado duplicado não é novo trabalho. ACK pendente bloqueia somente dependências; não reenviar sob incerteza. Usar comentários/reviews para combinar tarefas, críticas, correções e contraprovas; não confundir texto, ACK, consentimento humano, review formal, teste e efeito.

Consolidar correções no PR técnico existente quando compatível; serializar integração de ref, verificar conflitos e testes/reviews/gates aplicáveis ao HEAD correto, promover apenas pela rota legítima e reler MAIN. Comentários não substituem CODEOWNERS nem CI; [status checks GitHub](https://docs.github.com/en/pull-requests/how-tos/merge-and-close-pull-requests/troubleshooting-required-status-checks) exigem a revisão pertinente. Sem novo scheduler, transporte, bot, fila, loop de mensagens, bypass ou execução contínua presumida. Cada retorno efetivo e turno autorizado recupera o cursor; FIXED_POINT quando escopo e provas estiverem completos.
<!-- /CENTRALDARK_SMART_ACK_20261208 -->
