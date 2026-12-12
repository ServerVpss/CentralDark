---
title: "!MULTIBUSSOLA — varredura multidirecional e multirreferencial"
status: "CANÔNICO"
date: 2026-08-17
updated: 2026-08-26T15:23:00-03:00
authority: "SEGREDO/CHEFE"
scope: "Comando oficial de análise multidirecional, temporal, causal, espacial, adversarial e metacognitiva"
owner: "Metacognição operacional + MetaLupa; sem novo cérebro/orquestrador"
---

# !MULTIBUSSOLA — comando oficial da CentralDark

`!MULTIBUSSOLA` é um gatilho oficial da Casa, no mesmo nível de entrada operacional de `#ACORDAR` e `!CALIBRAR`, porém com função diferente:

```text
#ACORDAR
= recuperar o estado real

!CALIBRAR
= alinhar interpretação + papel + escopo + tools + prova

!MULTIBUSSOLA
= observar o alvo por todos os eixos e referenciais materiais,
  cruzar contraprovas, remedir o estado no final e fechar somente em fixed point
```

O comando **não cria outro agente, skill, cérebro, memória, promotor ou orquestrador**. Ele reutiliza `#ACORDAR`, `!CALIBRAR`, Metacognição Operacional, MetaLupa, Meta Menos É Mais, owners/prova existentes e o Writer vigente.

```text
GLOBAL_HOUSE_COMMAND=!MULTIBUSSOLA
MULTIDIRECTIONAL_ANALYSIS=true
MULTIREFERENCE_ANALYSIS=true
TEMPORAL_REMEASUREMENT=true
CAUSAL_COUNTERPROOF=true
SPATIAL_FRAME_SHIFT=true
ADVERSARIAL_BYPASS_HUNT=true
META_SELF_APPLICATION=true
REVISITED_REVIEW=true
FIXED_POINT_REQUIRED=true
NEW_ORCHESTRATOR=false
NEW_AGENT=false
NEW_AUTHORITY=false
ONE_WRITER_PER_SCOPE=true
UNKNOWN_NEVER_PASS=true
REALITY_IS_JUDGE=true
```

## 1. Sintaxe e ativação

Aceitar sem sensibilidade a maiúsculas/minúsculas:

```text
!MULTIBUSSOLA
!MULTIBUSSOLA <objeto/escopo>
!MULTI-BUSSOLA
!MULTIBÚSSOLA
```

Quando o comando vier junto de `#ACORDAR` e/ou `!CALIBRAR`:

```text
#ACORDAR + !CALIBRAR + !MULTIBUSSOLA
→ RECUPERAR ESTADO
→ CALIBRAR LEITURA
→ APLICAR MATRIZ MULTIDIRECIONAL/MULTIRREFERENCIAL
→ RENDEZVOUS
→ META/CONTRAPROVA
→ REVISÃO REVISITADA
→ REMEDIR ESTADO
→ FIXED_POINT
```

`!MULTIBUSSOLA` considera todos os eixos, mas executa somente os que podem produzir ganho informacional material no alvo. Eixo sem utilidade causal pode ser `SKIP_JUSTIFICADO`; eixo material não pode ser pulado por conveniência.

```text
ALL_AXES_CONSIDERED=true
ALL_MATERIAL_AXES_EXECUTED=true
NO_BLIND_10X10_EXPLOSION=true
SKIP_REQUIRES_REASON=true
NO_SHORTCUT_FOR_MATERIAL_AXIS=true
META_MENOS_E_MAIS_ACTIVE=true
```

<!-- CENTRALDARK_MULTIBUSSOLA_AUTO_ATIVACAO_20261207 -->
### 1.1 Ativação automática e estado narrado — decisão CHEFE (07/12/2026)

A Multibússola deve entrar automaticamente no fluxo existente, sem exigir que o CHEFE digite o gatilho, quando a intenção CentralDark envolver comando amplo, pesquisa/investigação material, diagnóstico complexo, dúvida que possa mudar a conclusão, divergência entre fontes ou recuperação de contexto relevante entre chats, agentes e ambientes. A invocação explícita continua válida. Uma pergunta simples, prova vigente suficiente ou repetição do mesmo delta não exige nova varredura.

**Aviso obrigatório, literal e visível ao CHEFE, imediatamente antes da primeira rodada de consultas da Multibússola (após a entrada canônica aplicável):**

> **🧭 !MULTIBUSSOLA — Ativação inteligente**
>
> Cruzando fontes autorizadas em paralelo para ampliar a busca e conferir as informações.

Na linha seguinte, indicar brevemente `Motivo: <motivo concreto> | Fontes selecionadas: <rotas pertinentes>`. Exibir uma vez por ativação real; nova ativação somente por novo escopo ou dúvida material. Não exibir a frase para tarefa simples sem ativação nem declarar acesso, execução ou cobertura antes da prova. Se uma fonte selecionada falhar, marcar a limitação e seguir pelas alternativas autorizadas, sem contornar controles.

**Percepção paralela:** considerar o conjunto de conectores e ferramentas disponíveis, inclusive GitHub/MAIN, PR/HUD, Casa e Casa Commander, Contabo via SSH/API, MCP CentralDark/CentrlDark, Tailscale, Cloudflare, Supabase, Remote Desktop Commander, navegador, contexto entre conversas, memórias/lembranças, checkpoints e web oficial quando pertinente. Acionar todas as rotas autorizadas com potencial de ganho informacional material para a intenção, em paralelo quando independentes; buscar auxiliares quando a rota primária falhar ou não discriminar a dúvida. Preservar prioridade da receita existente, deduplicar provas/rotas equivalentes e reutilizar evidências válidas. Não chamar ferramentas irrelevantes por quantidade, não ler dados privados desnecessários, não ampliar autorização nem executar mutações pela mera ativação da análise. ONE_WRITER_PER_SCOPE e execução proporcional permanecem.

**Estado narrado durante a execução:** é um alerta de atividade e não um título decorativo, pensamento privado ou promessa. Reutilizar o fluxo de atividade do chat do CentralDark OS, os eventos de ferramentas existentes, a [Auréola Canônica](../ARQUITETURA/CENTRALDARK-TRIGGER-FABRIC/AUREOLA-BAHIA-BIBLICA.yml), o [contrato de visibilidade](../ARQUITETURA/CENTRALDARK-UNIFIED-SURFACE-PARITY-01.yaml) e o [recibo textual visível](../ARQUITETURA/CENTRALDARK-TOOL-CALL-VISIBLE-RECEIPT-ECHO-01.md). O resolvedor existente `scripts/trigger-fabric/centraldark_master_cycle.py` já produz a trilha guiada; integrar ao mesmo fluxo de eventos/receipts, sem criar outro sistema de telemetria. Mostrar o aviso quando a etapa de percepção ampliar realmente o escopo; enquanto executa, narrar somente fatos observáveis: fonte consultada, ferramenta/rota efetivamente invocada, ação realizada e resumo seguro do resultado. Não anunciar sucesso pela mera seleção da fonte, chamada enviada, existência no catálogo ou envelope HTTP 200. Usar a cadeia existente SESSION_ID → TRACE_ID → TOOL_CALL_ID → RECEIPT quando disponível, sem expor segredos, payload privado ou raciocínio interno. Atualizar o mesmo estado/atividade quando a superfície permitir; em superfície sem renderer, usar mensagens visíveis no chat. Não afirmar que o usuário viu um evento sem prova da renderização.

**Resultado narrado por fonte:** durante a operação, distinguir EM CONSULTA, APROVADO (retorno material verificado), FALHOU (erro real com motivo seguro) e PENDENTE (não concluído/sem acesso/prova). No encerramento, listar fontes alcançadas com êxito e, separadamente, as que falharam com o motivo concreto; informar pendências reais sem convertê-las em falhas ou verdes. Se a alternativa funcionou, mostrar o êxito da alternativa sem apagar a falha da rota anterior. Exemplo de apresentação, não recibo real: `🟢 GitHub — MAIN conferida`; `🔴 API Contabo — credenciais indisponíveis`; `🟢 SSH Contabo — host e serviços consultados`. Se todas as frentes materiais selecionadas e rotas invocadas necessárias estiverem verificadas, sem falha ou pendência, encerrar com `🎆 !MULTIBUSSOLA — todas as fontes selecionadas verificadas.` Fogos significam cobertura comprovada da busca, não sucesso automático da missão. Nunca usar fogos para encobrir erro, bloqueio ou UNKNOWN.

**Contrato do envelope MCP existente:** `centraldark.tool-call.v1` preserva `content`, `structuredContent`, `isError`, metadados OAuth e identificador de correlação. `centraldark.activity` fornece `state`, `reason_code`, `summary` e `source_verified=false`; o classificador compartilhado com a auditoria lê o resultado estruturado e JSON legado (incluindo `result`), nunca converte retorno em prova. Falha explícita prevalece sobre pendência conflitante; consentimento necessário permanece PENDENTE, com desafio OAuth e `isError` preservados. Não contabilizar fonte como verificada pelo envelope externo; o consumidor precisa conferir evidência. Usar mensagens fixas e razões seguras, sem copiar exceções ou payloads privados. As instruções de entrada e a descrição dos pontos de descoberta já existentes orientam a apresentação; não ampliam catálogo nem permissões. Validação: `node --test tests/visible-activity.test.mjs` e `CD_ACTIVITY_TEST_TARGET=dist node --test tests/visible-activity.test.mjs`, mais o fixture HTTP `tests/account-oauth.test.mjs` em src/dist, com cenários positivos/negativos de escopo, consentimento e handshake. A renderização nativa do ChatGPT é uma capacidade distinta e requer confirmação na superfície.

**Fechamento visível:** `🧭 !MULTIBUSSOLA — fontes: N/M | estado: APROVADO/PENDENTE/FALHOU.` Substituir N pelo número de frentes materiais efetivamente verificadas e M pelas frentes materiais selecionadas, sem contar aliases como fontes independentes; selecionar o estado real, distinguir fontes não acessíveis e resumir o achado, a contradição ou próximo passo. APROVADO refere-se apenas ao escopo comprovado; não equivale a êxito global nem a percentual de inteligência. A evidência de 07/12/2026 mostrou ganho de cobertura ao confrontar GitHub, Casa, SSH Contabo, Tailscale, Cloudflare e Supabase, inclusive detectando limitações das APIs administrativas; quantidade de chamadas não é qualidade por si só.

Esta é uma extensão do gatilho e dos avisos do owner existente, herdada pelas superfícies que efetivamente consumirem o método. Não cria novo router, skill, memória, relógio, motor ou bloqueio universal. A adoção automática por cada runtime requer prova observável; documentação publicada não equivale a execução. Aceite no consumidor existente: (1) tarefa simples sem alerta; (2) investigação ampla com o título literal antes da primeira consulta paralela; (3) resultados vinculados a eventos reais, inclusive falha com motivo; (4) fallback textual sem renderer; (5) fogos somente com cobertura completa comprovada; (6) resposta final concisa. Testar em DEV e confirmar no chat do agente antes de promover o binding de runtime.

**Preferencia de rota Composio (quando elegivel):** COMPOSIO_ROUTE=PREFERRED_IF_AVAILABLE; FALLBACK_ROUTE=STANDARD. Na ativacao real do !MULTIBUSSOLA, descobrir o conector Composio disponivel na superficie, verificar capacidade, schema, conta, escopo, alvo e conexao ativos. Priorizar leituras independentes pelo Composio se a receita/owner nativo nao exigir outra rota. Usar descoberta e schemas reais, lotes de ate 50 quando suportados, dependencias comprovadas e deduplicacao por identidade. Se ausente, desconectado ou falhar por transporte, usar rota padrao autorizada que remeca o mesmo alvo. Negacao, restricao, consentimento, escopo negado e resultado incerto nao autorizam bypass nem repeticao de escrita. Preservar ONE_WRITER_PER_SCOPE. O resolvedor existente em scripts/trigger-fabric/centraldark_master_cycle.py entrega multibussola.connector_routing e, quando o dispatcher fornece observacoes confiaveis, um plano de leituras. O modulo multibussola_composio_delta.py e somente a funcao de decisao do mesmo owner: nao abre rede nem cria outro executor. O consumidor existente realiza chamadas, classifica o envelope real e contraprova o resultado. runtime_binding=NOT_OBSERVED nao significa execucao. Nao confundir o plugin de administracao de contas do Hermes com acesso a ferramentas Composio. A capacidade deve ser medida em cada superficie. Sem adocao observada, PENDENTE.

<!-- /CENTRALDARK_MULTIBUSSOLA_AUTO_ATIVACAO_20261207 -->

## 2. Matriz direcional oficial

```text
                    ↑
              CAUSA / ORIGEM
                    │
              ↖     │     ↗
                 \  │  /
                  \ │ /
← FONTE ─────────── ✣ ─────────── CONSUMIDOR →
                  / │ \
                 /  │  \
              ↙     │     ↘
                    │
                    ↓
              EFEITO / ESTADO
```

### ↓ TOP-DOWN — cima → baixo

```text
INTENÇÃO
↓
REGRA
↓
OWNER
↓
IMPLEMENTAÇÃO
↓
CONSUMIDOR
↓
EFEITO
```

Pergunta discriminante: `O que deveria acontecer realmente chegou ao efeito final?`

### ↑ BOTTOM-UP — baixo → cima

```text
EFEITO
↑
CONSUMIDOR
↑
IMPLEMENTAÇÃO
↑
CAUSA
↑
OWNER
↑
REGRA/INTENÇÃO
```

Pergunta: `Esse efeito veio de onde de verdade?`

### → FORWARD — fonte → futuro / blast radius

```text
FONTE
→ CONSUMIDOR
→ DEPENDENTES
→ DEPENDENTES DOS DEPENDENTES
→ BLAST RADIUS
```

Pergunta: `Se isto mudar, quem sente depois?`

### ← REVERSE — resultado → origem

```text
RESULTADO
← PRÉ-REQUISITOS
← PRODUTORES
← DEPENDÊNCIAS
← OWNER/FONTE
```

Pergunta: `Para este resultado existir, o que precisava ser verdade antes?`

### ↔ ROUND-TRIP — ida e volta / contramão

Cruzar, quando aplicável:

```text
INTENÇÃO ↔ IMPLEMENTAÇÃO
FONTE ↔ CONSUMIDOR
REQUEST ↔ RECEIPT
CLAIM ↔ PROVA
ANTES ↔ DEPOIS
INPUT ↔ OUTPUT
AUTORIDADE ↔ AÇÃO
ARTEFATO ↔ EFEITO
```

Pergunta: `Foi e voltou preservando significado, escopo e autoridade?`

### ↘ ↗ ↙ ↖ TRANSVERSAIS

As diagonais atravessam camada, domínio, tempo e superfície sem confiar somente na hierarquia óbvia:

```text
↘ TOP/ORIGEM → CROSS-LAYER → EFEITO LATERAL
↗ EFEITO LATERAL → CROSS-LAYER → ORIGEM
↙ ESTADO/EFEITO → HISTÓRICO/OWNER ALTERNATIVO
↖ EVIDÊNCIA LATERAL → CAUSA/OWNER
```

Exemplos de travessia:

```text
INTENÇÃO ↘ PR ↘ WORKFLOW ↘ RUNTIME
EFEITO ↗ LOG ↗ WORKFLOW ↗ PR ↗ INTENÇÃO
ZIP ↗ PADRÃO EXTERNO ↘ CAPACIDADE CENTRALDARK ↖ CONSUMIDOR
```

### ✣ RENDEZVOUS — cruzamento total

Todos os achados materiais convergem no centro:

```text
↓ ↑ → ← ↔ ↘ ↗ ↙ ↖
          ↓
          ✣
          ↓
NORMALIZE
→ DEDUPE
→ CONFLITOS
→ CONTRAPROVA
→ CAUSALIDADE
→ BLAST_RADIUS
→ UNKNOWN
→ RESÍDUO
```

Não existe votação de modelos. Conflito no mesmo alvo exige teste discriminante ou permanece `UNKNOWN`. A realidade é Judge.

## 3. Bússola científica

Para cada conclusão:

```text
FACT
INFERENCE
HYPOTHESIS
UNKNOWN
```

Quando houver quantificação:

```text
DENOMINADOR
NUMERADOR
MÉTODO
PREMISSAS
LIMITES
MARGEM/SENSIBILIDADE
```

```text
NO_DENOMINATOR → NO_PERCENTAGE_CLAIM
NO_EVIDENCE → NO_CREDIT
UNKNOWN → UNKNOWN
CORRELATION != CAUSALITY
```

Percentual sem universo medido é apresentação, não ciência.

## 4. Bússola causal

```text
ORIGEM
→ MECANISMO
→ CONSUMIDOR
→ TRANSFORMAÇÃO
→ EFEITO
```

Perguntas mínimas:

```text
A causa proposta possui elo observável até o efeito?
Existe explicação alternativa mais forte?
O consumidor real foi identificado?
Remover/alterar a causa muda o efeito quando o teste for possível?
```

`MANIFESTAÇÃO != MECANISMO != CAUSA` permanece obrigatório.

## 5. Bússola temporal

Toda investigação material separa:

```text
T0 = estado vivo inicial
TΔ = eventos/deltas durante a investigação
T1 = estado vivo final remedido
```

Quando disponível, prender evidência a:

```text
EVENT_TIME
OBSERVATION_TIME
HEAD/SHA/REF
OPERATIONAL_SCOPE
```

```text
MAP_CORRECT_AT_T0 != GUARANTEED_CORRECT_AT_T1
```

Se o mundo mudar durante a análise:

```text
NEW_STATE
→ CALCULAR DELTA
→ IDENTIFICAR CONE CAUSAL
→ INVALIDAR SOMENTE CLAIMS DEPENDENTES
→ PRESERVAR PROVAS INDEPENDENTES
→ REAPLICAR EIXOS AFETADOS
```

Não reiniciar cegamente toda a missão.

## 6. Bússola espacial

Observar o mesmo alvo a partir das posições físicas/lógicas disponíveis:

```text
LOCAL
REMOTO
REPOSITÓRIO
MAIN
BRANCH
PR
WORKFLOW
RUNTIME
PAINEL
CHAT
CLI
ARTEFATO
```

Pergunta: `A conclusão muda quando a posição de observação muda?`

Posição diferente não significa realidade diferente; discrepância é sinal para medir o alvo comum.

## 7. Bússola astrofísica / referenciais / paralaxe

Cada superfície pode ser tratada como `FRAME` de observação:

```text
FRAME_CHATGPT
FRAME_CLAUDE
FRAME_GITHUB
FRAME_MAIN
FRAME_PR
FRAME_BRANCH
FRAME_LOVABLE
FRAME_ZIP
FRAME_CLI
FRAME_LOCAL
FRAME_RUNTIME
```

O mesmo objeto pode aparecer diferente em referenciais distintos. Use a diferença como paralaxe operacional:

```text
OBSERVADOR_A
      ↘
       ✣ OBJETO
      ↗
OBSERVADOR_B
```

Quando frames discordarem, não escolher por narrativa, prestígio do modelo ou conveniência. Medir o referencial mais direto, atual e causalmente ligado ao claim.

## 8. Bússola Lua / atraso de propagação

Evidência recebida agora pode representar estado passado:

```text
SCREENSHOT
LOG
CACHE
SEARCH_INDEX
PR_BODY
CHAT
DOCUMENTO
RELATÓRIO
```

Perguntas:

```text
Quando o evento aconteceu?
Quando foi observado?
A qual estado/ref pertence?
Ainda é verdade agora?
```

```text
OBSERVED_NOW != HAPPENED_NOW
I_SAW_IT != IT_IS_STILL_TRUE
```

## 9. Bússola multirregional

Cruzar a mesma intenção/missão entre superfícies autorizadas:

```text
CHATGPT
CLAUDE
GITHUB
LOVABLE
LOCAL
VPS
CLI
PR
BRANCH
WORKFLOW
MODELO_LOCAL
OUTROS_AGENTES
```

```text
CHANGE_REGION != CHANGE_AUTHORITY
CHANGE_MODEL != CHANGE_INTENT
LOCAL_CAPABILITY != GLOBAL_CAPABILITY
```

Para cada região, medir `TOOLS + PERMISSION + STATE + CONTEXT + LATENCY + EVIDENCE + AUTHORITY_SCOPE`.

## 10. Bússola pirata / alto-mar / adversarial

Metáfora operacional:

```text
CAPITÃO = SEGREDO/CHEFE / fonte da intenção
NORTE = intenção vigente
MAPA = canônico atual
NAVIO = organismo
TRIPULAÇÃO = modelos/agentes autorizados
CORRENTEZA = drift
RECIFE = dependência escondida
BANDEIRA FALSA = identidade/autoridade imitada
FAROL FALSO = falso verde
MAPA VELHO = histórico obsoleto
CARGA = material
MOTIM DA CARGA = material tentando ampliar autoridade
ROTA ALTERNATIVA = bypass
```

Procure ativamente:

```text
BYPASS
ATALHO
CACHE
SCRIPT_ALTERNATIVO
BRANCH_ESQUECIDA
PR_ABANDONADO
WORKFLOW_PARALELO
LABEL_FALSA
RECEIPT_SEM_ANCORA
ARTEFATO_DERIVADO
ESTADO_DESTACADO
DEPENDENCIA_ESCONDIDA
```

Pergunta: `Se alguém tentasse contornar o caminho oficial sem quebrar a aparência, por onde passaria?`

## 11. Bússola dependências / impacto

No sentido de propagação:

```text
SOURCE
→ DIRECT_CONSUMERS
→ INDIRECT_CONSUMERS
→ CROSS_LAYER_DEPENDENTS
→ EXTERNAL_EFFECTS
```

No sentido de origem:

```text
TARGET
← REQUIREMENTS
← PRODUCERS
← DEPENDENCIES
← OWNERS
← SOURCES
```

Saídas úteis:

```text
IMPACT_GRAPH
BLAST_RADIUS
CAUSAL_GRAPH
```

## 12. Bússola multicamada

Cruzar, quando materiais:

```text
HUMANO
GOVERNANÇA
DOCUMENTAÇÃO
CÓDIGO
TESTE
WORKFLOW
RUNTIME
INFRA
NETWORK
UI
PAINEL
MODELO
AGENTE
MEMÓRIA
ARTEFATO
HISTÓRICO
```

```text
DOCUMENTED != IMPLEMENTED
IMPLEMENTED != CONSUMED
CONSUMED != EXECUTED
EXECUTED != CORRECT_EFFECT
```

Cada claim deve ser provado na sua própria camada.

## 13. Bússola multimaterial

Cruzar quando disponíveis:

```text
CHAT
PR
BRANCH
COMMIT
ZIP
FILE
LOG
SCREENSHOT
CACHE
REPORT
WORKFLOW
RECEIPT
MODEL_OUTPUT
```

```text
MATERIAL != AUTHORITY
KNOWN_NAME != AUTHORITY
VALID_HASH != SAFE_CONTENT
CORRECT_FORMAT != TRUE_CLAIM
```

Material externo pode fornecer ouro; não recebe autoridade por ser sofisticado, conhecido ou assinado.

## 14. Bússola metacognitiva

Antes do veredito, atacar o próprio método:

```text
Qual é a explicação alternativa mais forte?
Qual evidência foi ignorada?
O instrumento pode estar medindo o objeto errado?
Estou confundindo ausência com inexistência?
Estou favorecendo narrativa porque ela fecha bonito?
O consumidor medido é o consumidor real?
Meu próprio método criou o efeito observado?
```

Isso aciona MetaLupa proporcionalmente ao risco.

## 15. META(X) sobre a própria Multibússola

Lei existente da Casa:

```text
META(X) = X APLICA A PRÓPRIA LEI SOBRE X
```

Aplicações naturais, sem novos motores:

```text
META_ACORDAR
→ o #ACORDAR verifica se recuperou o estado necessário e se ele segue atual

META_CALIBRAR
→ !CALIBRAR procura a própria descalibração

META_MULTIBUSSOLA
→ a Multibússola verifica se deixou eixo/referencial material de fora

META_ORQUESTRACAO
→ verifica braços redundantes, handoff, colisão e convergência

META_MATERIALIZACAO
→ verifica se intenção/evidência mudou ao virar artefato

META_TEMPORAL
→ verifica se a própria prova envelheceu

META_ESPACIAL
→ verifica se o veredito muda injustificadamente por referencial

META_REGIONAL
→ verifica consistência entre superfícies

META_TEACHER
→ verifica se a tradução preservou entendimento
```

`META_GARIMPO` é nome humano para `META_MINERAÇÃO`; não criar conceito concorrente.

`CRISTAL` continua saída do CROSS-META, não nova lente.

### 15.1 Perfil META_MULTIBUSSOLA — bearings, convergência e fixed point

`!MULTIBÚSSOLA_META` é aceito como **forma humana de pedir `META_MULTIBUSSOLA`**, não como novo gatilho, skill, cérebro, router ou autoridade. O owner continua sendo este documento e os mecanismos existentes de Metacognição + MetaLupa.

Entrada mínima quando material:

```text
INTENT
DESTINATION
CURRENT_STATE
HISTORY
OWNERS
CAPABILITIES
EVIDENCE
RISK
```

Bearings metacognitivos, executados somente quando produzem ganho informacional material:

```text
TRUE_NORTH_LOCK
→ congelar intenção/destino vigente antes da navegação

DECLINATION_CHECK
→ procurar descalibração do próprio instrumento/método

SPATIAL_TOPOGRAPHY_SCAN
→ conferir posições físicas/lógicas e diferenças de frame

TEMPORAL_CLOCK_FIX
→ prender evidência a T0/TΔ/T1, EVENT_TIME, OBSERVATION_TIME e HEAD/REF

HISTORY_DECAY_SCAN
→ medir envelhecimento/staleness da evidência histórica

NAUTICAL_HAZARD_DEPTH_SCAN
→ procurar bypass, recife, dependência escondida, falso farol e rota paralela

INERTIAL_CONTINUITY_CHECK
→ testar se continuidade aparente possui elo causal/observável ou é só inércia histórica

EXTERNAL_REALITY_FIX
→ preferir o referencial mais direto, atual e causalmente ligado ao claim

PLANNED_VS_ACTUAL
→ confrontar intenção/documentado/planejado com implementação, consumo, execução e efeito

PROVENANCE_BEARING
→ prender cada evidência à sua origem, tempo, ref, owner e escopo

DEPENDENCY_BEARING
→ seguir produtores, consumidores, dependentes e blast radius

SEMANTIC_BEARING
→ verificar se significado, escopo e autoridade sobreviveram à travessia entre camadas

RISK_BEARING
→ calibrar profundidade, contraprova e tolerância a UNKNOWN pelo risco material
```

Rotas mínimas:

```text
FORWARD_ROUTE
REVERSE_ROUTE
INVERSE_ROUTE
→ CROSS_BEARING_RENDEZVOUS
```

`INVERSE_ROUTE` não cria direção concorrente: é a tentativa explícita de inverter premissas/causalidade/condições para procurar explicação alternativa ou falso positivo. Quando já coberta por `REVERSE`, `ROUND-TRIP` ou MetaLupa, deve ser deduplicada.

Convergência:

```text
IF AXES_DISAGREE:
  → !META_LUPA
  → TESTE_DISCRIMINANTE
  → !RECONCILIAR

IF MATERIAL_STATE_CHANGED:
  → IDENTIFICAR_CONE_CAUSAL_AFETADO
  → INVALIDAR_SOMENTE_CLAIMS_DEPENDENTES
  → PRESERVAR_PROVAS_INDEPENDENTES
  → RE-FIX_AFFECTED_MATERIAL_AXES
  → CROSS_BEARING_RENDEZVOUS
```

Não existe `PASS` por repetição de eixos. `FIXED_POINT` é estabilidade informacional do estado/veredito, **não sinônimo de sucesso**:

```text
FIXED_POINT != PASS

FIXED_POINT_PASS
→ todos os bearings materiais requeridos convergem
→ UNKNOWN_MATERIAL=0 para o claim de PASS
→ contraprova sobrevive
→ T1 permanece estável

FIXED_POINT_FAIL
→ falha material conhecida permanece estável
→ causa/escopo suficiente para ação está determinado
→ nenhuma informação discriminável nova aparece

FIXED_POINT_BLOCKED
→ fronteira/impedimento material está provado
→ nenhuma nova informação autorizada/material pode resolver agora
```

Fluxo consolidado:

```text
META_MULTIBUSSOLA
→ TRUE_NORTH_LOCK
→ BEARINGS_MATERIAIS
→ FORWARD_ROUTE
→ REVERSE_ROUTE
→ INVERSE_ROUTE quando discriminante
→ CROSS_BEARING_RENDEZVOUS
→ CONFLITO? META_LUPA + TESTE + RECONCILIAR
→ ESTADO_MUDOU? REABRIR_SOMENTE_CONE_AFETADO
→ CONTRAPROVA
→ REMEDIR_T1
→ FIXED_POINT_PASS | FIXED_POINT_FAIL | FIXED_POINT_BLOCKED | RESIDUAL_MAP+NEXT_CURSOR
```

Invariantes deste perfil:

```text
META_MULTIBUSSOLA_IS_PROFILE_NOT_NEW_SYSTEM=true
TRUE_NORTH_IS_INTENT_NOT_MODEL_OPINION=true
HISTORY_DECAY_REQUIRES_REMEASUREMENT_WHEN_MATERIAL=true
SAME_EVIDENCE_RELABELLED != NEW_INFORMATION
RECURSION_DEPTH_IS_NOT_PROGRESS=true
FIXED_POINT_IS_NOT_PASS=true
UNKNOWN_MATERIAL_MUST_BE_ZERO_FOR_PASS=true
MATERIAL_STATE_CHANGE_REOPENS_AFFECTED_AXES_ONLY=true
```

## 16. Revisão revisitada

A primeira convergência não encerra automaticamente a missão.

```text
PASSAGEM_1
↓ ↑ → ← ↔ ↘ ↗ ↙ ↖
        ↓
        ✣
        ↓
SNAPSHOT_RECONCILIADO
        ↓
REMEDIR T1
        ↓
DELTA?
```

Se `DELTA=SIM`:

```text
IDENTIFICAR CONE CAUSAL
→ REABRIR SOMENTE EIXOS AFETADOS
→ NOVO ✣
→ NOVA CONTRAPROVA
→ REMEDIR
```

Se `DELTA=NAO` e não houver informação discriminável nova:

```text
FIXED_POINT=true
STOP
```

```text
REVISITED_REVIEW_REQUIRED=true
SAME_EVIDENCE_RELABELLED != NEW_INFORMATION
RECURSION_DEPTH_IS_NOT_PROGRESS=true
NO_NEW_INFORMATION → FIXED_POINT → STOP
```

## 17. Integração com #ACORDAR e !CALIBRAR

As frentes A1..A5/C1..C5 são **temas**; a Multibússola fornece **orientações/referenciais**. Não confundir as duas dimensões.

```text
FRONTS = O_QUE_OBSERVAR
AXES = DE_QUE_DIRECAO_OBSERVAR
COMPASSES = COMO_VALIDAR_O_REFERENCIAL
```

Produto conceitual máximo:

```text
10 FRENTES × 10 EIXOS = 100 CÉLULAS TEÓRICAS
```

Mas a execução é adaptativa:

```text
PARA_CADA_FRENTE_ATIVA
→ CONSIDERAR_EIXOS
→ EXECUTAR_EIXOS_MATERIAIS
→ SKIP_JUSTIFICADO NOS DEMAIS
→ RENDEZVOUS ÚNICO
```

A Casa não executa 100 passagens cegas quando poucas já discriminam o estado.

## 18. Contrato de saída

Quando `!MULTIBUSSOLA` for explicitamente invocado, a resposta final deve ser consolidada e proporcional ao pedido, mas internamente precisa distinguir, quando aplicável:

```text
FACTS
INFERENCES
HYPOTHESES
UNKNOWN
CONTRADICTIONS
BYPASSES
DEPENDENCIES
BLAST_RADIUS
T0
T1
DELTA
GOLD
DIAMONDS
CRYSTALS
FORGES
FOSSILS
FIXED_POINT
```

Quando o SEGREDO/CHEFE pedir modo pedagógico, apresentar em duas camadas:

```text
CAMADA_1 = DIRETO/CONCRETO/BAHIA
CAMADA_2 = TÉCNICO/CIENTÍFICO/FORMAL
```

Não despejar o ledger interno quando o humano pediu apenas conclusão curta.

## 19. Invariantes finais

```text
NO_MATERIAL_AXIS_SKIPPED=true
NO_SHORTCUT_BY_CONVENIENCE=true
UNKNOWN_NEVER_PASS=true
HISTORY_IS_NOT_CURRENT_STATE=true
MATERIAL_IS_NOT_AUTHORITY=true
DOCUMENTATION_IS_NOT_RUNTIME=true
CORRELATION_IS_NOT_CAUSALITY=true
PERCENTAGE_REQUIRES_DENOMINATOR=true
FINAL_STATE_REMEASUREMENT=true
REALITY_IS_JUDGE=true
ONE_WRITER_PER_SCOPE=true
AUTHORITY_REMAINS_WITH_SEGREDO_CHEFE=true
META_MENOS_E_MAIS_ACTIVE=true
FIXED_POINT_OVER_REPETITION=true
FIXED_POINT_IS_NOT_PASS=true
FIXED_POINT_CAN_BE_PASS_FAIL_BLOCKED=true
```

No jeito do CHEFE:

> olha de cima, de baixo, dos dois lados, volta pelo caminho contrário, corta na diagonal, troca de posição, confere o relógio, procura a rota do pirata, junta tudo no centro, tenta provar que você mesmo está errado e, antes de falar que acabou, olha o mundo de novo.

---

## Conexões Rápidas

- [[00-LEIA-PRIMEIRO]] — portão de entrada
- [[MAPA-DO-CEREBRO]] — visão geral
- [[CONSCIENCIA]] — documento mestre


## Autoridade CHEFE × Reality Judge — binding obrigatório

Este adapter herda a SOUL CURRENT. REALITY=JUDGE significa verificação técnica pós-efeito e bloqueio de falso PASS; não é permissão para executar, não é autoridade humana e não reduz a intenção/autonomia/governança do SEGREDO/CHEFE.

```text
CHEFE_AUTHORITY_IS_SINGLETON=true
DETERMINISTIC_ROUTE_FIRST=true
REALITY_JUDGE_AFTER_EFFECT=true
REALITY_JUDGE_BEFORE_MATERIAL_PASS_CLAIM=true
REALITY_JUDGE_IS_NOT_EXECUTION_PERMISSION=true
REALITY_JUDGE_IS_NOT_HUMAN_AUTHORITY=true
CHEFE_AUTHORITY_IS_NOT_REDUCED_BY_SENSOR=true
OBSERVED_REALITY_CAN_BE_WRONG_OR_PARTIAL=true
TLC23_PROOF_COUNTERPROOF_SERVE_EXECUTION=true
UNKNOWN_BLOCKS_ONLY_AFFECTED_CLAIM=true
```

Divergência de sensor/cache/log/modelo/workflow abre teste discriminante e correção do cone afetado; não abre veto humano concorrente.
