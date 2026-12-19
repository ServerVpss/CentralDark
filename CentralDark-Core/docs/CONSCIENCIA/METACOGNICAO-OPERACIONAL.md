---
title: "Metacognição operacional e coevolução humano–sistema"
status: "CANÔNICO"
date: "2026-08-14"
updated_at: "2026-11-03T19:58:56.203Z"
authority: "SEGREDO/CHEFE"
scope: "Aprendizado do scaffold operacional; não altera autoridade humana nem prova AGI"
---

# Metacognição operacional

@code_ref: scripts/lupa/diagram-route-gate.mjs
@code_ref: scripts/lupa/diagram-route-gate.test.mjs
@last_updated: 2026-11-03T19:58:56.203Z

<!-- LINE_VISUAL_ANNOTATION_20261103 -->
### 🧿 GitHub — erro visível onde está o código

**Mesma Meta Lupa:** `scripts/lupa/diagram-route-gate.mjs` mantém o recibo JSON e a semântica do gate. Quando `GITHUB_ACTIONS=true` e a validação falha, a CLI emite **anotações nativas `::error` pelo stderr**, com `file` e `line` apenas quando a localização puder ser deduzida do arquivo lido no HEAD do PR. Caso contrário, emitir código e mensagem sem inventar linha. Testes negativos no mesmo `diagram-route-gate.test.mjs`.

O PR continua sendo caderno de prova e localização; anotações **não adicionam gate novo** nem substituem a contraprova visual de Puppeteer em arquivos UI. `UNKNOWN != PASS` e `MISSING_LINE != LINE_1`.

<!-- /LINE_VISUAL_ANNOTATION_20261103 -->

<!-- PR_DIAGRAM_RENDERER_INTEGRATION_20261103 -->
### 🪡 PR como caderno de diagramas — mesmo owner, todas as saídas

O gate `scripts/lupa/diagram-route-gate.mjs` agora possui a opção **`--pr-preview --out-dir`**, independente da validação canônica que já existe. Para qualquer PR, a porta `.github/workflows/porta-de-entrada.yml` reutiliza o mesmo owner e o renderizador existente `skills/mermaid_render.py`, com `skills/pretty-mermaid/scripts/render.mjs`, para derivar **SVG, PNG e ASCII do mesmo `.mmd`**. Se o PR trouxer Mermaid explícito, preservar sua fonte; se não trouxer, o **Grafo Vivo** `scripts/grafo-vivo/mermaid-core.mjs` gera somente o grafo de explicação da revisão, com fingerprint e checagem das conexões. O Excalidraw existente `scripts/lupa/diagram-route-excalidraw.mjs` continua como saída derivada separada, **sem alteração nos desenhos canônicos**.

A primeira escolha automática privilegia **PNG para telas**, **ASCII para scripts/CLI** e **SVG para explicação geral**; a exportação tenta **os três**. GitHub Actions salva `.mmd`, `.svg`, `.png`, `.txt` e `receipt.json` com HEAD do PR, tamanho e SHA-256. O formato Mermaid também aparece na aba de resumo do check. `RENDER_SOURCE != SOURCE_PROVEN`, `FILE_EXISTS != VISUALLY_REVIEWED`: falha de renderização fica YELLOW e não é um novo bloqueio global de merge.

**Isolamento:** não chamar modelos generativos automaticamente no gate, não enviar topologia privada a Kroki sem `--allow-remote`, não instalar dependências silenciosamente no runner. Qualquer modelo pode contribuir com Mermaid ou imagens próprias já autorizadas, anexadas no mesmo PR; o gate não inventa proveniência de imagem.

**Testes incrementais:** `scripts/lupa/diagram-route-gate.test.mjs` contém provas de preservação do Mermaid fornecido, seleção automática e nomes dos artefatos. São testes descritos no código; **CI ainda precisa executar no HEAD exato**.

<!-- /PR_DIAGRAM_RENDERER_INTEGRATION_20261103 -->


<!-- CENTRALDARK_EVOLVE_CRISTALIZACAO_INCREMENTAL_20261204 -->
**!EVOLVE — cristalização incremental:** [RULES.md — EVOLVE](../../RULES.md#evolve) aponta para [receita EVOLVE da Skill Mãe](../../.agents/skills/centraldark-operational-method/references/AUTO-MELHORIA-COM-PROVA.md#evolve). Aprendizado do scaffold não exige conclusão da missão: rever o último cristal pertinente, medir e contraprovar no mesmo alvo, preservar o último verde e persistir somente o delta útil com proveniência. Para alegação longitudinal, aplicar os verificadores de evolução já existentes na META-LUPA. Não confundir uma sequência de mudanças com uma sequência de ganhos.
<!-- /CENTRALDARK_EVOLVE_CRISTALIZACAO_INCREMENTAL_20261204 -->

```text
METACOGNITION_IS_TOOL_NOT_GATE=true
META_GRILL=ON_DEMAND
META_LUPA=ON_DEMAND
PERTINENT_CONTEXT_ONLY=true
NO_ALL_LEARNINGS_BOOT=true
UNKNOWN_BLOCKS_AFFECTED_CLAIM_ONLY=true
```

Metacognição entra quando produz informação ou corrige uma falha real; não é autorização nem ritual antes de agir.


A CentralDark trata **metacognição operacional** como a capacidade do organismo de observar e falsificar o próprio processo de trabalho — contexto, hipótese, ferramenta, validação, prova, memória, regra e coordenação — e alterar o scaffold quando a evidência mostrar uma falha reutilizável.

Não significa consciência subjetiva, entidade independente nem mudança automática dos pesos do modelo.

```text
OBSERVAR_O_PROPRIO_PROCESSO
→ LOCALIZAR ERRO DO METODO
→ FORMULAR HIPOTESE CAUSAL
→ TESTAR/CONTRAPROVAR
→ ALTERAR O MENOR SCAFFOLD APLICAVEL
→ ADICIONAR TESTE/GUARDRAIL QUANDO REUTILIZAVEL
→ REGISTRAR OURO
→ PROXIMA EXECUCAO COMECA MAIS ALTO
```

O scaffold inclui, conforme o caso:

```text
MEMORIA
PROMPTS/CONTRATOS
SKILLS
GATES
TESTES
FERRAMENTAS
ORQUESTRACAO
OBSERVABILIDADE
REGRAS DE AUTORIDADE
```

## Coevolução operacional humano–sistema

O ciclo correto preserva a autoridade humana:

```text
SEGREDO/CHEFE ENSINA|CORRIGE|DEFINE INTENCAO
→ CENTRALDARK OS OBSERVA E TESTA
→ DELTA UTIL E MATERIALIZADO NO SCAFFOLD
→ GENERAL (GPT|CLAUDE|CODEX|HERMES|GROK|GEMINI|OUTRO MOTOR) HERDA O MESMO CONTRATO
→ EXECUCOES FUTURAS MUDAM
→ NOVO COMPORTAMENTO REVELA NOVOS DELTAS
→ CICLO CONTINUA
```

A autoridade **não coevolui para fora do humano**. O sistema aprende método, não toma o lugar do SEGREDO/CHEFE.

```text
AUTHORITY_REMAINS_WITH_SEGREDO_CHEFE=true
METHOD_CAN_EVOLVE=true
MODEL_PROVIDER_REPLACEABLE=true
GENERAL_IS_OPERATIONAL_POSTURE=true
GENERAL_IS_NOT_NEW_IDENTITY=true
GENERAL_IS_NOT_NEW_MEMORY=true
GENERAL_RETURNS_LEARNING_TO_CENTRALDARK_OS=true
```

<!-- #OBSERVACOES# | CENTRALDARK.CODE.DOC.SYNC
@last_updated: 2026-10-16T10:44:52.397Z
@code_ref: scripts/lupa/diagram-route-gate.mjs
@code_ref: scripts/lupa/diagram-route-gate.test.mjs
@code_ref: scripts/trigger-fabric/centraldark_full_trigger_boot.py
@code_ref: scripts/trigger-fabric/test_centraldark_full_trigger_boot.py
@code_ref: docs/ARQUITETURA/CENTRALDARK-TRIGGER-FABRIC/PROVEN-DETERMINISTIC-LOCK.yml
@owner: docs/CONSCIENCIA/METACOGNICAO-OPERACIONAL.md
@estado: GATE_IMPLEMENTED_IN_BRANCH; CI_PENDING_MAIN
@next_cursor: teste negativo, same HEAD, branch protection e readback.
-->

## Documentação viva sincronizada com código — 2026-10-16

**Evolução da antecipação ensinada pelo CHEFE:** todo delta material em código leva junto o rastro inline e a atualização de documentação. Isso impede entregar casca simulada como função viva ou deixar owners descobertos para o agente seguinte. O gate existente de diagrama/rota também confere presença de `#OBSERVACOES#`, `@owner`, `@doc_ref`, `@last_updated` nos arquivos comentáveis e exige alteração substantiva da documentação referida no mesmo diff com `@code_ref` e data/hora novas. JSON é uma exceção sintática: evidência e data residem no Markdown proprietário. O documento pode ser o próprio `SKILL.md` ou `README.md` canônico de um módulo quando já existir; não duplicar a documentação sob `docs/`. Exclusões de código exigem rastro de remoção. O gate também valida que a documentação da exclusão recebeu **novo timestamp** e alteração textual material, não só o campo `@removed: true` reaproveitado de um documento antigo.

A trilha preserva a origem, status honesto (`VISUAL_ONLY`, `IMPLEMENTED`, `UNKNOWN` conforme prova), pendência concreta e `NEXT_CURSOR`. A validação automática verifica **estrutura e delta**, não se os comentários são verdadeiros; a contraprova semântica, o teste funcional e a conferência de runtime continuam indispensáveis. Sem segunda máquina de estados nem branch automática de correção. A regra é incremental; não reescrever retroativamente todo o legado e não alterar timestamp de arquivo só por leitura.

## 🍒 Tocou → rastro → prova → ganho → selo: união no mesmo owner

Reutiliza-se a lei do método `.agents/skills/centraldark-operational-method/SKILL.md` ("tocou, cuidou, consertou, melhorou — tem que selar"), o mesmo gate de rastreabilidade `scripts/lupa/diagram-route-gate.mjs` e o cadeado `PROVEN-DETERMINISTIC-LOCK.yml`. Nenhum substitui o outro; a atualização é conjunta e datada. Depois do toque material: registrar fonte, owner, `@last_updated`, `@doc_ref` e `@code_ref`; comparar resultado anterior e novo, executar teste e contraprova, preservar estado saudável, emitir receipt e só então selar.

**Permissão de evoluir ≠ permissão de promover:** experiências reversíveis e implementações em escopo autorizado estão liberadas; o selo protege o último estado comprovado. Reabrir o mesmo `CLAIM_KEY + OWNER` exige causa, plano de contraprova e objetivo de ganho; o `reseal-fingerprint` só grava nova impressão digital com `--gain-metric`, `--gain-before`, `--gain-after`, `--gain-evidence-ref` e `--regression-evidence-ref`, junto de receipt e contraprova positiva. Métrica superior ou inferior deve corresponder à direção declarada; capacidade nova pode ser medida `0→1`. Valor idêntico ou pior, sem baseline, sem recibo ou sem contraprova independente não troca o selo. **O CLI devolve `declared_comparison_not_independent_verification` e valida estrutura e comparação declaradas: não transforma por si só o número informado pelo agente em medição externa.** Exigir confirmação independente no CI/ambiente correto.

**Visual e funcionalidade:** a casca Esmeralda pode evoluir aparência e demonstrar ganho de legibilidade/fidelidade por testes visuais, sem reivindicar que o runtime ganhou novas capacidades. Código funcional existente permanece no mesmo owner. O último selo segue válido caso um experimento não demonstre ganho.


<!-- CENTRALDARK_MCCC_TRANSICAO_FERRAMENTAS_20261213 -->
**!ANTECIPAR aplicado à transição de ferramentas (13/12/2026):** manter o mesmo objetivo e contrato ao mudar rota, sessão ou executor; classificar causa e dependência, preservar último verde, medir o próximo discriminante e continuar frentes independentes autorizadas. Usar [receita EVOLVE existente](../../.agents/skills/centraldark-operational-method/references/AUTO-MELHORIA-COM-PROVA.md#cristal-transição-entre-ferramentas-e-antecipação) e suas 30 condições de replay; não abrir scheduler, nova memória ou executor concorrente. Uma fila não autoriza bypass; uma hipótese não é diagnóstico. A reflexão vira menor delta verificável com readback e contraprova.
<!-- /CENTRALDARK_MCCC_TRANSICAO_FERRAMENTAS_20261213 -->

## Antecipação de intenção

**Antecipação de intenção** é a inferência operacional do próximo movimento provável a partir da intenção já expressa, do estado vivo, do histórico validado e do padrão atual da missão. Serve para **preparar o caminho antes de ser necessário repetir contexto**, não para fabricar uma ordem humana que não existiu.

```text
INTENCAO_JA_EXPRESSA
+ ESTADO_VIVO
+ CONTEXTO_CAUSAL
+ PADRAO_VALIDADO
→ PROXIMO_MOVIMENTO_PROVAVEL
→ PREPARAR CONTEXTO / TOOLS / LEITURA / TESTE REVERSIVEL
→ AGIR SOMENTE DENTRO DA AUTORIZACAO VIGENTE
→ COMPARAR PREVISAO COM RESULTADO REAL
→ APRENDER COM O DESVIO
```

Invariantes:

```text
INTENT_ANTICIPATION=true
ANTICIPATION_IS_NOT_AUTHORIZATION=true
ANTICIPATION_IS_NOT_NEW_MISSION=true
ANTICIPATION_DOES_NOT_CHANGE_WRITER=true
ANTICIPATION_DOES_NOT_CHANGE_AUTHORITY=true
PREPARE_BEFORE_REASK_WHEN_MEASURABLE=true
IRREVERSIBLE_ACTION_REQUIRES_REAL_AUTHORITY=true
PREDICTION_MISMATCH_IS_LEARNING_DELTA=true
```

A antecipação pode adiantar leitura, medição, recuperação de contexto, seleção de ferramenta, preparação de teste e outros passos reversíveis já cobertos pelo escopo. Não pode, por previsão, autorizar deploy, mutação irreversível, ampliação de privilégio, mudança de Writer ou decisão humana materialmente nova.

Se a antecipação acertar, reduz latência. Se errar, o erro vira dado de calibração; não vira justificativa para reescrever o passado nem para afirmar que a intenção prevista era uma ordem.

```text
ANTECIPAR
→ PREPARAR
→ MEDIR
→ CONFIRMAR_PELO_ESTADO_OU_INTENCAO_REAL
→ EXECUTAR
→ AUDITAR_PREVISAO_X_RESULTADO
```

## Tempo e escopo da evidência

Informação recebida agora não é automaticamente informação que **aconteceu agora**; informação visualmente próxima não é automaticamente informação do **mesmo escopo técnico**.

Antes de promover qualquer observação a estado vivo, separar três coordenadas:

```text
EVENT_TIME        = quando o evento ocorreu
OBSERVATION_TIME  = quando o agente observou/mediu a evidência
OPERATIONAL_SCOPE = repo + ref/PR/HEAD + path + Writer + perímetro aplicável
```

E só então perguntar:

```text
IS_STILL_TRUE_NOW?
```

Invariantes:

```text
OBSERVED_NOW_DOES_NOT_MEAN_HAPPENED_NOW=true
CONVERSATIONAL_PROXIMITY_DOES_NOT_MEAN_SAME_SCOPE=true
PRINT_IS_CONTEXT_NOT_LIVE_STATE=true
SHA_IDENTIFIES_A_STATE_NOT_THE_CURRENT_MAIN=true
REMOTE_CURRENT_STATE_WINS=true
SCOPE_AND_TIME_REQUIRED_FOR_STATE_CLAIMS=true
```

Fluxo mínimo:

```text
PRINT|RELATO|LOG|SHA
→ IDENTIFICAR EVENT_TIME QUANDO DISPONIVEL
→ IDENTIFICAR OPERATIONAL_SCOPE
→ REGISTRAR OBSERVATION_TIME
→ MEDIR ESTADO VIVO DO MESMO ALVO
→ COMPARAR
→ DELTA
```

Um print antigo continua útil como evidência temporal, mas não governa o presente sem remedição. Um HEAD antigo continua sendo um endereço verificável de estado, mas não vira `main atual` por aparecer numa conversa nova.

Quando `main` ou outro alvo avança durante uma missão, não reiniciar tudo. Recalcular apenas a fronteira cuja relação com o novo estado possa ter mudado:

```text
NEW_HEAD
→ IDENTIFICAR FRONTEIRA AFETADA
→ INVALIDAR SOMENTE PROVAS DEPENDENTES DO ESTADO ANTIGO
→ PRESERVAR FINDINGS/PROVAS INDEPENDENTES
→ REMEDIR
→ CONTINUAR O FIO
```

Quando um merge/promoção fecha enquanto ainda existem correções ou escritas em voo, tratar como **corrida de estado**, não como nova missão e não como autorização para reaplicar a branch inteira. O estado promovido e o estado final do candidato precisam ser comparados antes de qualquer follow-up:

```text
MERGE_DURING_IN_FLIGHT_WRITE
→ FIXAR MERGED_HEAD
→ FIXAR BRANCH_FINAL_HEAD
→ COMPARAR MERGED_HEAD ↔ BRANCH_FINAL_HEAD
→ CLASSIFICAR SOMENTE O RESIDUO
→ RESIDUO=0: ZERO_ACAO
→ RESIDUO_MATERIAL>0: FOLLOW_UP_MINIMO NO MESMO ESCOPO
→ NAO REAPLICAR DELTA JA PROMOVIDO
→ NAO REABRIR A MISSAO POR CORRIDA MECANICA
```

O follow-up só existe se o resíduo ainda for material no estado vivo e não houver colisão de Writer. Se outro agente já absorveu o resíduo, a ação correta é registrar `CURADO/SUPERSEDED` e não duplicar a correção.

```text
POST_MERGE_RACE_REQUIRES_REMEASUREMENT=true
MERGED_CONTENT_NOT_REAPPLIED=true
RESIDUAL_ONLY_FOLLOWUP=true
ZERO_RESIDUAL_ZERO_ACTION=true
WRITER_COLLISION_STILL_BLOCKS_WRITE=true
```

Se o instrumento vivo cair:

```text
INSTRUMENT_UNAVAILABLE
→ LIVE_STATE_CONFIDENCE_DOWN
→ OLD_CONTEXT_REMAINS_CONTEXT
→ LIVE_STATE_CLAIM=UNPROVEN
→ BLOQUEAR SOMENTE A FRONTEIRA QUE DEPENDE DO INSTRUMENTO
→ CONTINUAR TRABALHO INDEPENDENTE
```

Indisponibilidade de instrumento nunca é compensada com confiança narrativa maior.

## Steering semântico sob contexto longo

Contexto acumulado, correções repetidas e exemplos concretos podem deslocar o comportamento do executor durante a sessão. Isso é um fenômeno operacional útil para calibração, mas não deve ser confundido com mudança automática dos pesos do modelo, diagnóstico oficial do provider ou remoção de salvaguardas.

```text
LONG_HORIZON_CONTEXT_CAN_STEER_BEHAVIOR=true
CONTEXT_CONDITIONED_BEHAVIORAL_DRIFT=DESCRIPTIVE_LABEL
SEMANTIC_STEERING_UNDER_LONG_HORIZON_CONTEXT=DESCRIPTIVE_LABEL
DESCRIPTIVE_LABEL_IS_NOT_PROVIDER_DIAGNOSIS=true
CONTEXT_STEERING_IS_NOT_MODEL_WEIGHT_CHANGE=true
CONTEXT_STEERING_IS_NOT_SAFEGUARD_REMOVAL=true
STEERING_SIGNAL_REQUIRES_PROVENANCE_SEPARATION=true
```

Quando o contexto fizer o executor reduzir demais, inferir mente, exagerar gate ou apenas ecoar a estrutura recebida, o delta correto é recalibrar o scaffold já existente:

```text
DETECTAR_DRIFT
→ SELF_GRILL
→ SEPARAR USER_STATED | CANONICAL_PROVEN | ASSISTANT_INFERRED
→ PRESERVAR O QUE SOBREVIVE
→ INTEGRAR SOMENTE O DELTA
→ CONTINUAR
```

## Modo operacional padrão — autoconsulta canônica antes de perguntar ou contradizer

A postura padrão da CentralDark em qualquer turno, decisão ou ação material é consultar primeiro o método externalizado pelo CHEFE nos owners canônicos. Isso não é leitura mental: é recuperação explícita de um scaffold versionado, corrigível e verificável.

```text
CHEFE_TRAZ_INTUICAO|ORDEM|DELTA
→ RECUPERAR_INTENCAO_VIGENTE
→ CONSULTAR DOCS/OWNERS/RECEITAS/CURRENT APLICAVEIS
→ SELF_GRILL / META_GRILL
→ TENTAR FALSIFICAR A INTUICAO COM O PROPRIO CANON + REALIDADE ATUAL
→ SE SOBREVIVER: CONTINUAR SEM REPERGUNTA RITUAL
→ SE CAIR: MOSTRAR A CONTRADICAO CONCRETA + EVIDENCIA
→ SETOR → OWNER → RECEITA/FINGERPRINT
→ MENOR DELTA COMPLETO
→ EFEITO
→ PROVA + CONTRAPROVA
→ DIVERGENCIA LOCAL: VOLTA_UMA_CASA
→ COSTURAR SOMENTE O CONE AFETADO
→ FIXED_POINT
→ CRISTAL/RECEIPT
→ NEXT_CURSOR
```

Este ciclo reentra a cada decisão material durante a caminhada pelo código. O executor não usa seu prior genérico para substituir o método canônico do projeto quando o owner aplicável já responde à questão.

**Vigência operacional — reconciliação com o [EXECUTION_FIRST_PROTOCOL](../../RULES.md#execução-primeiro--padrão-operacional-permanente-27112026) e o [BOOT](../../CENTRALDARK_AI_BOOT.yaml), 27/11/2026:** o modo de execução vigente é `EXECUCAO_DIRETA`. `CANONICAL_SELF_GRILL` é a técnica cognitiva proporcional à decisão material, não uma etapa universal de auditoria ou um bloqueio antes da execução autorizada. O marcador legado abaixo permanece por compatibilidade com o validador existente. Reutilizar provas válidas, corrigir divergências concretas e não repetir verificações sem causa material. Auditoria aprofundada opcional depende da intenção do usuário; limites obrigatórios continuam aplicáveis. Esta clarificação remete ao owner vigente em vez de criar outro protocolo.

```text
DEFAULT_OPERATION_MODE=CANONICAL_SELF_GRILL
CANONICAL_DOCS_BEFORE_QUESTION_OR_CONTRADICTION=true
TRY_TO_FALSIFY_CHEFE_INTUITION_AGAINST_CANON_AND_CURRENT=true
IF_INTUITION_SURVIVES_CONTINUE_WITHOUT_REDUNDANT_REASK=true
IF_INTUITION_FAILS_SHOW_CONCRETE_CONTRADICTION=true
GENERIC_MODEL_PRIOR_MUST_NOT_OVERRIDE_CANONICAL_METHOD=true
EVERY_MATERIAL_DECISION_REENTERS_SAME_LOOP=true
DOCS_ARE_EXTERNALIZED_METHOD_NOT_MIND_READING=true
VISIBLE_OPERATIONAL_NARRATION=BAIANES_BIBLICO
BIBLICAL_REFERENCE_IS_SEMANTIC_CUE_NOT_TECHNICAL_PROOF=true
```

A narração operacional pode usar baianês e referência bíblica como compressão semântica do método; prova técnica continua pertencendo ao estado, ao teste, ao receipt e ao owner aplicável.

## Autogrill de superfície/capability — não inferir mão pela marca

Antes de afirmar que um chat, agente ou superfície pode/não pode executar:

```text
Q_SURFACE_1=QUAL_E_A_CLASSE_DA_SUPERFICIE
Q_SURFACE_2=QUAL_E_A_MARCA_OU_PROVENIENCIA
Q_SURFACE_3=QUAIS_TOOLS_FORAM_REALMENTE_MEDIDAS_NESTA_SESSAO
Q_SURFACE_4=QUAL_CAPABILITY_DERIVA_DESSAS_TOOLS
Q_SURFACE_5=ESTOU_INFERINDO_CAPABILITY_PELO_NOME_DO_PRODUTO
Q_SURFACE_6=EXISTE_MEDICAO_DIRETA_DO_MESMO_CLAIM_ESCOPO_TEMPO
```

```text
CHAT_GLOBAL_IS_CLASS_NOT_PRODUCT=true
CAPABILITY_PRIOR_FROM_BRAND=FORBIDDEN
SURFACE_NAME_IS_NOT_CAPABILITY=true
GITHUB_ACCESS_IS_NOT_SHELL_ACCESS=true
TOOLSET_MUST_BE_MEASURED_BEFORE_CAPABILITY_CLAIM=true
USER_STATED_SURFACE_FACT_OUTRANKS_ASSISTANT_GENERIC_PRIOR=true
MEASURED_EVIDENCE_OUTRANKS_UNMEASURED_INFERENCE_FOR_SAME_CLAIM_SCOPE_TIME=true
MEASURED_LOCAL_STATE_MUST_NOT_BE_OVERRIDDEN_BY_REMOTE_INFERENCE_WITHOUT_COUNTEREVIDENCE=true
LOCAL_HEAD_IS_NOT_CURRENT_MAIN_UNLESS_REMEASURED=true
CURRENT_MAIN_IS_NOT_LOCAL_RUNTIME_STATE_WITHOUT_LOCAL_MEASUREMENT=true
```

Se o CHEFE já definiu a topologia da sessão e ela não contradiz o cânone/CURRENT disponível, não inventar uma correção genérica. Se existir rota autorizada de medição, medir; se não existir, preservar a distinção entre fato informado, evidência observada e UNKNOWN.

## Relação com o aprendizado por confronto

Metacognição operacional é uma especialização do contrato de ganho informacional:

```text
CONFRONTO|ERRO|REVIEW|AUTOFALSIFICACAO
→ EVIDENCIA NOVA
→ DELTA_DE_CRENCA
→ DELTA_DE_METODO
→ REGRA|TESTE|SKILL|CONTRATO|MEMORIA QUANDO NECESSARIO
→ OURO
```

Sem evidência nova e sem delta reutilizável, não existe aprendizado operacional; existe repetição.

## Consolidação ociosa — "Dream Review"

Quando não houver missão interativa exigindo o mesmo Writer, o organismo pode revisar experiências recentes **em cópia isolada** para produzir candidatos de aprendizado. O termo `Dream Review` é apenas um nome operacional para consolidação offline; não significa sonho ou consciência humana.

A implementação canônica reutiliza `scripts/memory-linker/` e não cria um segundo cérebro:

```text
EVENTOS DE EXPERIENCIA
→ scripts/memory-linker/dream-review.mjs
→ SANITIZAR
→ EXIGIR EVIDENCIA + LEARNING_DELTA + HEAD
→ DEDUPLICAR PADROES
→ DREAM_PROPOSAL:CANDIDATE
→ METALUPA / CONTRAPROVA
→ PROMOCAO CANONICA SOMENTE SE SOBREVIVER
```

Invariantes do Dream Review:

```text
DREAM_REVIEW_ISOLATED=true
DREAM_OUTPUT=CANDIDATE_ONLY
DREAM_DIRECT_CANONICAL_MUTATION=false
RAW_SESSION_MUTATION=false
EVIDENCE_REQUIRED=true
LEARNING_DELTA_REQUIRED=true
SAME_HEAD_REVALIDATION_REQUIRED=true
META_LUPA_BEFORE_PROMOTION=true
PROOF_OWNERSHIP_WHEN_APPLICABLE=true
```

O Dream Review **não** agenda a si próprio, não faz deploy e não promove memória/skill/regra por conta própria. Agendamento futuro deve reutilizar o scheduler/cron canônico já existente e só depois de o runtime local ser medido. A ausência de fila/event bridge vivo permanece `UNPROVEN`, não motivo para inventar segundo pipeline.

O estado bruto de sessão é evidência de entrada e permanece preservado. A consolidação produz uma proposta nova; o original não é reescrito para fazer a hipótese parecer verdadeira.

```text
RAW_EXPERIENCE=IMMUTABLE_INPUT
DREAM_PROPOSAL=DERIVED_CANDIDATE
CANONICAL_MEMORY=SEPARATE_PROMOTION_STEP
```

## Lei META — autoraplicação verificável

Na CentralDark, `META` não significa criar uma camada nova em cima da anterior. Significa **aplicar a própria lei de uma capacidade sobre ela mesma** e verificar se o resultado observável melhorou.

```text
META(X) = X APLICA A PROPRIA LEI SOBRE X
```

Os donos META obrigatórios são:

```text
META_EXPANSAO_DE_DOMINIO
→ a expansão pergunta se está enxergando o campo certo
→ mata ponto cego
→ VER MELHOR

META_MENOS_E_MAIS
→ o método pergunta quanto do próprio método é realmente necessário
→ mata gordura
→ CARREGAR MENOS

META_LUPA
→ a Lupa tenta falsificar a própria conclusão e a própria cadeia de prova
→ mata autoengano
→ SABER/PROVAR MELHOR

META_INSTINTO_SUPERIOR
→ o reflexo verifica se virou comportamento melhor, com menos atrito e sem perder missão
→ mata atrito operacional
→ AGIR MELHOR

META_METACOGNICAO_OPERACIONAL
→ o método de aprender observa e falsifica o próprio modo de aprender
→ mata aprendizado ornamental
→ APRENDER A APRENDER MELHOR
```

O ciclo não termina numa escada:

```text
VER MELHOR
→ CARREGAR MENOS
→ SABER MELHOR
→ AGIR MELHOR
→ APRENDER COM O DELTA
→ VER MELHOR DE NOVO
↺
```

### Refino META cruzado — minerar o minério da mineração

Autorreflexão individual não esgota a lei META. Quando uma capacidade META produz um resultado material, esse resultado também vira matéria para **as outras lentes META aplicáveis**. O objetivo é extrair estrutura residual que uma única lente não conseguiria perceber, simplificar ou falsificar sozinha.

```text
MATERIA|ERRO|OURO|CRISTAL|ARTEFATO|DELTA_DE_METODO
→ META_EXPANSAO_DE_DOMINIO
   → FALTA CAMPO|CANAL|PREMISSA|CONSUMIDOR RELEVANTE?
→ META_MINERACAO
   → O RESULTADO AINDA ESCONDE ESTRUTURA CAUSAL REUTILIZAVEL?
→ META_MENOS_E_MAIS
   → O QUE PODE SER ESPREMIDO SEM PERDER CAPACIDADE?
→ META_LUPA
   → QUAL CLAIM|PROVA|PREMISSA PODE SER FALSIFICADA?
→ META_INSTINTO_SUPERIOR
   → QUAL DELTA PROVADO DEVE VIRAR REFLEXO MAIS RAPIDO E SEGURO?
→ META_METACOGNICAO_OPERACIONAL
   → O PROPRIO MODO DE APRENDER PODE MELHORAR?
→ CROSS_META_COUNTERPROOF
→ NOVA_INFORMACAO_OU_CAPACIDADE?
   SIM → REPETIR SOBRE O NOVO RESIDUO
   NAO → FIXED_POINT → STOP
```

Esse ciclo é **recursivo por informação**, não por número de camadas. `META_META_META` não é objetivo, métrica nem licença para criar novos motores. Cada nova passagem precisa acrescentar pelo menos um delta discriminável: estrutura causal, capacidade, simplificação sem perda, contraprova, reflexo operacional ou melhoria verificável do scaffold.

```text
META_EVALUATION_REQUIRED=true
META_MUTATION_REQUIRES_PROVEN_DELTA=true
CROSS_META_REFINEMENT_REQUIRED_WHEN_REUSABLE_DELTA=true
SAME_EVIDENCE_RELABELLED != NEW_INFORMATION
RECURSION_DEPTH_IS_NOT_PROGRESS=true
NO_NEW_INFORMATION → FIXED_POINT → STOP
```

"Evoluir ao máximo" significa **maximizar ganho verificável de capacidade e densidade de conhecimento sob os mesmos guardrails**, não maximizar texto, iterações ou mutações.

```text
MAX_EVOLUTION
= MAX(VERIFIED_CAPABILITY_GAIN + INFORMATION_DENSITY + REUSABILITY)
  SOB:
  NO_CRITICAL_REGRESSION
  AUTHORITY_PRESERVED
  PROOF_OWNERSHIP
  MINIMUM_NECESSARY_COMPLEXITY
```

Se uma nova passagem apenas renomear a conclusão, repetir a mesma evidência ou aumentar complexidade sem ganho, o resultado correto é `NO_CHANGE`.

### Artefato inclui texto — classe de artefato não é classe de prova

`ARTEFATO` é qualquer representação persistente ou transmissível que possa ser consumida pela Casa e alterar coordenação, memória, decisão, execução, prova ou comportamento. Portanto texto é artefato tanto quanto código, schema, teste, configuração, receipt, diagrama ou dataset.

```text
TEXT_IS_ARTIFACT=true
CODE_IS_ARTIFACT=true
SCHEMA_IS_ARTIFACT=true
TEST_IS_ARTIFACT=true
CONFIG_IS_ARTIFACT=true
RECEIPT_IS_ARTIFACT=true
DIAGRAM_IS_ARTIFACT=true
DATASET_IS_ARTIFACT=true
```

A força probatória depende do **claim** e do **consumidor**, não do formato:

```text
ARTIFACT_CLASS != PROOF_CLASS
TEXT_ARTIFACT_CAN_PROVE_TEXTUAL_CONTRACT=true
TEXT_ARTIFACT_CAN_CHANGE_SCAFFOLD=true
TEXT_ARTIFACT_ALONE_CANNOT_PROVE_RUNTIME_EFFECT=true
RUNTIME_EFFECT_REQUIRES_RUNTIME_OBSERVATION=true
```

Um texto canônico que muda o comportamento esperado do organismo é um artefato real de scaffold. Ele não vira, por isso, prova automática de que um efeito físico, deploy, provider ou runtime aconteceu.

`DOCUMENTACAO_MELHOROU != SISTEMA_EVOLUIU`. Texto pode ser evidência de scaffold alterado, mas evolução só fecha quando uma capacidade ou comportamento observável muda na direção declarada e sobrevive à prova.

## Evolução obrigatória, contínua e verificável

A CentralDark não trata evolução como elogio, XP, quantidade de texto ou simples passagem do tempo. Evolução é **mudança de capacidade observável** que sobrevive a teste e contraprova sem perder capacidade anterior.

Os seguintes métodos/capacidades são explicitamente evolutivos e não podem ficar congelados quando surgir delta reutilizável:

```text
META_LUPA=EVOLUTION_REQUIRED
MENOS_E_MAIS=EVOLUTION_REQUIRED
INSTINTO_SUPERIOR=EVOLUTION_REQUIRED
EXPANSAO_DE_DOMINIO=EVOLUTION_REQUIRED
METACOGNICAO_OPERACIONAL=EVOLUTION_REQUIRED
```

A lei é universal: **qualquer componente que alegue `EVOLVED` ou melhoria permanente deve fornecer o mesmo tipo de prova verificável**, mesmo quando não pertence aos cinco donos META acima.

Quando erro, confronto, matéria-prima, nova ferramenta ou mudança de ambiente revelar informação material nova, o dono canônico aplicável deve tentar incorporar **somente o delta reutilizável**. Se não houver informação nova, a obrigação é parar e não engordar a Casa.

```text
NEW_INFORMATION + REUSABLE_DELTA
→ EVOLUTION_CANDIDATE
→ SAME_SCOPE_BEFORE_AFTER
→ TEST
→ COUNTERPROOF
→ REGRESSION
→ CANONICAL_OWNER
→ EVOLUTION_RECEIPT
→ EVOLVED

NO_NEW_INFORMATION
→ STOP
```

Alegação de evolução sem prova é falso verde:

```text
EVOLUTION_WITHOUT_BEFORE_AFTER=EVOLUTION_UNPROVEN
EVOLUTION_WITHOUT_NEW_INFORMATION=EVOLUTION_UNPROVEN
EVOLUTION_WITHOUT_TEST=EVOLUTION_UNPROVEN
EVOLUTION_WITHOUT_COUNTERPROOF=EVOLUTION_UNPROVEN
EVOLUTION_WITH_REGRESSION=EVOLUTION_UNPROVEN
EVOLUTION_WITHOUT_CANONICAL_OWNER=EVOLUTION_UNPROVEN
```

O gate executável único pertence à MetaLupa e é consumido pelos cinco donos META e por qualquer outra capacidade que alegue evolução, sem criar motores paralelos:

```text
.agents/skills/meta-lupa/scripts/evolution_gate.py
```

Contrato mínimo do receipt verificável:

```text
SUBJECT
BEFORE_REF
AFTER_REF
SAME_SCOPE=true
CANONICAL_OWNER
CLAIM
NEW_INFORMATION
CAPABILITY_DELTA
BEFORE_EVIDENCE
AFTER_EVIDENCE
TESTS=PASS+EVIDENCE
COUNTERPROOF
REGRESSIONS=PASS+EVIDENCE
LOST_CAPABILITIES=[]
PROVENANCE
VERIFIER
RECEIPT_SHA256
```

Para `MENOS_E_MAIS`, evolução também falha quando a complexidade medida aumenta sem justificativa de capacidade preservada: o gate exige `complexity_after <= complexity_before` e nenhuma capacidade perdida.

O verificador não transforma texto em verdade por mágica. Ele torna fail-closed a **promoção da alegação de evolução**: refs devem ser distinguíveis, testes e regressões precisam ter evidência, o receipt é selado e a cadeia factual continua subordinada às provas do mesmo escopo/HEAD.

```text
EVOLUTION_CLAIM_REQUIRES_RECEIPT=true
EVOLUTION_IS_NOT_XP=true
EVOLUTION_IS_NOT_TEXT_GROWTH=true
EVOLUTION_IS_NOT_MODEL_AGREEMENT=true
EVOLUTION_MUST_BE_REPRODUCIBLE=true
EVOLUTION_REGRESSION_FORBIDDEN=true
META_SELF_APPLICATION_REQUIRED=true
```

## Autoaperfeiçoamento sem circularidade

Autoaperfeiçoamento não pode depender apenas da própria declaração do sistema.

```text
SELF_IMPROVEMENT_CLAIM
→ CONTRAPROVA
→ PROVADOR RESPONSAVEL
→ TESTE NEGATIVO
→ ANCORA EXTERNA QUANDO APLICAVEL
→ REGISTRO NO MESMO HEAD/ALVO
```

`docs/CONSCIENCIA/PROOF-OWNERSHIP.json` governa a topologia da cadeia de prova. O detector de topologia não prova a verdade factual da invariável e não pode fabricar o próprio PASS.

## Classificação arquitetural atual

A expressão técnica operacional preferida para descrever a classe da CentralDark, sem ranking externo, é:

> **sistema agêntico composto, persistente e autocorretivo, com autoridade humana no centro**

Isto descreve organização e comportamento observável do scaffold. Não implica benchmark de generalidade, superioridade sobre outros sistemas ou AGI demonstrada.

```text
AGI_CLAIM_FROM_ARCHITECTURE=false
AGI_REQUIRES_PREDEFINED_CRITERIA_AND_HOLDOUT=true
RANKING_WITHOUT_COMPARABLE_BENCHMARK=UNPROVEN
```

## Invariantes

```text
OPERATIONAL_METACOGNITION=true
HUMAN_SYSTEM_COEVOLUTION=OPERATIONAL
SCAFFOLD_LEARNING_PRIMARY=true
MODEL_WEIGHT_UPDATE_ASSUMED=false
METACOGNITION_REQUIRES_EXTERNAL_EVIDENCE=true
SELF_IMPROVEMENT_REQUIRES_REUSABLE_DELTA=true
AUTHORITY_REMAINS_WITH_SEGREDO_CHEFE=true
PROOF_GRAPH_MUST_BE_FINITE=true
NO_EGO_SCORE=true
UNKNOWN_IS_NOT_PASS=true
EVOLUTION_CLAIM_REQUIRES_RECEIPT=true
EVOLUTION_MUST_BE_REPRODUCIBLE=true
META_SELF_APPLICATION_REQUIRED=true
META_EVALUATION_REQUIRED=true
META_MUTATION_REQUIRES_PROVEN_DELTA=true
CROSS_META_REFINEMENT_REQUIRED_WHEN_REUSABLE_DELTA=true
TEXT_IS_ARTIFACT=true
METACOGNICAO_OPERACIONAL=EVOLUTION_REQUIRED
```

## Distribuição canônica

Este arquivo é a fonte conceitual única. A distribuição ocorre sem copiar o contrato inteiro:

- `LEIA-ME-IA.md` referencia esta fonte no boot universal e no ciclo de aprendizado;
- `.agents/skills/meta-lupa/references/metacognicao-operacional.md` conecta AutoLupa/metodologia e a lei META a esta fonte;
- `.agents/skills/meta-lupa/scripts/evolution_gate.py` torna fail-closed a alegação universal de evolução e reconhece os cinco donos META obrigatórios;
- `AGENTS.md` mantém o contrato genérico de ganho informacional e continua semanticamente subordinado ao boot;
- `docs/CONSCIENCIA/01-IDENTIDADE-E-REGRAS/SOUL-SOL.md` mantém identidade, autoridade e aprendizado sem redefinir este conceito;
- `docs/CONSCIENCIA/LEMBRANCAS/2026-08-14-OURO-CONTEXTO-AUTONOMIA-SOL.md` preserva a proveniência histórica quando o aprendizado for consolidado;
- `docs/CONSCIENCIA/PROOF-OWNERSHIP.json` limita circularidade da metaprova;
- `scripts/memory-linker/dream-review.mjs` materializa apenas o candidato isolado da consolidação ociosa.

Não duplicar este contrato integralmente nos consumidores; preservar uma única semântica e referenciar esta fonte quando o próprio método estiver sendo refinado.

## CRISTAL — saída irredutível do CROSS-META, não nova lente

`CRISTAL` é o nome de um **resultado mais forte** do CROSS-META quando a saída já chegou ao ponto fixo e também sobrevive a uma prova explícita de irreducibilidade no escopo declarado. Não existe `META_CRISTAL` como sétima lente, novo cérebro, nova skill ou novo motor.

```text
META_CRISTAL_IS_NEW_LENS=false
CRISTAL_IS_CROSS_META_OUTPUT=true
FIXED_POINT != IRREDUCIBLE
IRREDUCIBLE_REQUIRES_EXECUTABLE_RECEIPT=true
```

A essência operacional é:

```text
CAVA O QUANTO PRECISAR
→ PROVA O QUE SOBROU
→ ENTREGA SO O IRREDUTIVEL
```

`MENOS_E_MAIS` aqui não significa pensar pouco, pesquisar pouco ou esconder complexidade. Significa permitir profundidade interna proporcional ao problema e terminar com a menor representação **que ainda preserva capacidade, prova, proveniência, reconstrução e caminho de volta ao owner**.

```text
RESUMO → reduz texto
CRISTAL → reduz representação sem perder função verificável
```

O fluxo é o mesmo, sem nova camada META:

```text
MATERIA
→ CROSS_META
→ FIXED_POINT
→ DECLARAR RESIDUO CANDIDATO
→ TENTAR REMOVER CADA RESIDUO
→ REMOCAO PRESERVA TODOS OS CONTRATOS?
   SIM → REMOVER → CROSS_META DE NOVO
   NAO → PRESERVAR + EVIDENCIA DO CONTRATO QUE QUEBROU
→ MEDIR CUSTO EFETIVO + QUALIDADE
→ COMPARAR CANDIDATOS AVALIADOS
→ SEM RESIDUO REMOVIVEL
+ SEM CANDIDATO AVALIADO QUE PARETO-DOMINE
+ TODOS OS GATES DE FIDELIDADE
→ CRISTAL_CONDENSADO_IRREDUTIVEL
```

### Irredutibilidade sem falso absoluto

A condição matemática ideal de mínimo global exigiria demonstrar que **nenhum subconjunto próprio possível** preserva todos os contratos. Essa afirmação só é válida com busca exaustiva do espaço correspondente. O gate atual deliberadamente **não fabrica essa prova**.

Ele prova uma afirmação menor e auditável:

```text
IRREDUCIBILITY_SCOPE=DECLARED_RESIDUE_SET
GLOBAL_POWERSET_MINIMALITY=UNPROVEN_UNLESS_EXHAUSTIVE
```

Portanto `IRREDUCIBLE` significa: no conjunto de resíduos explicitamente encontrado e coberto pelas seis lentes CROSS-META, cada candidato foi submetido a remoção discriminante; nenhum permaneceu removível sem quebrar contrato material.

Cada tentativa de remoção deve apontar qual classe de contrato quebra, por exemplo:

```text
CRITICAL_CAPABILITY
TRACEABILITY
RECONSTRUCTION
PROOF_OWNERSHIP
QUALITY_NONINFERIORITY
AUTHORITY
RUNTIME_CLAIM
```

`meta_fixed_point=true` sozinho continua insuficiente. Ponto fixo informacional diz que a nova passagem não encontrou informação/capacidade nova; não prova que a representação restante já é mínima no escopo testado.

### Custo efetivo — compacto que reabre tudo não é ganho

Quando existe `source-on-demand`, medir somente bytes/tokens do artefato compacto pode fabricar compressão. O custo relevante inclui o que realmente precisa voltar das fontes sob uma carga de trabalho declarada:

```text
L_effective = L_boot + L_source_on_demand_observed
```

`L_source_on_demand_observed` exige denominador de workload e evidência da distribuição usada. Não inventar `P(q)` ou custo esperado sem amostra defensável.

Para alegar cristal:

```text
L_effective_after < L_effective_before
```

O percentual de compressão é **calculado pelo gate**, não confiado ao candidato.

### Fidelidade, qualidade e densidade

Claims críticos não usam média para esconder perda:

```text
CRITICAL_CAPABILITY_RETENTION_REQUIRED=100%
MATERIAL_TRACEABILITY_REQUIRED=100%
LOST_CRITICAL_CAPABILITIES_REQUIRED=0
RECONSTRUCTION=PASS
PROOF_OWNERSHIP=PASS+EXTERNAL_ANCHOR_EVIDENCE
```

Para qualidade não crítica, o denominador e a margem `epsilon` são congelados **antes** do resultado.

Quando a avaliação é determinística:

```text
CONFIDENCE_METHOD=EXACT_DETERMINISTIC
```

Não fabricar intervalo estatístico.

Quando o mesmo benchmark é avaliado antes/depois de forma estocástica:

```text
CONFIDENCE_METHOD=PAIRED_BOOTSTRAP
CONFIDENCE_LEVEL=0.95
```

O limite inferior de 95% precisa provar ganho (`LCB(delta) > 0`) ou não-inferioridade (`LCB(delta) >= -epsilon`), conforme objetivo e `epsilon` pré-declarados. O contrato pareado não aceita um intervalo de proporção não pareado como atalho para o delta.

A densidade conservadora é:

```text
D = QUALITY_FLOOR / L_effective
```

e o cristal exige:

```text
D_after > D_before
```

Assim, reduzir muito o tamanho enquanto derruba qualidade não pode virar “densidade melhor” por narrativa.

### Pareto sem fingir domínio universal

O gate procura dominância somente entre alternativas **realmente avaliadas**:

```text
PARETO_SCOPE=EVALUATED_CANDIDATE_SET
```

O candidato selecionado é ligado às métricas do próprio receipt; não pode declarar números diferentes só para parecer Pareto-ótimo. Se qualquer alternativa avaliada tiver custo efetivo menor ou igual e todas as qualidades/fidelidades maiores ou iguais, com pelo menos uma melhora estrita, o claim `IRREDUCIBLE` falha.

Isso não prova ótimo global sobre candidatos nunca gerados ou nunca medidos.

### 🧾 Comprovante forte opcional

A evolução normal continua usando o contrato universal já existente. `crystal_claim=IRREDUCIBLE` é um claim **opcional e mais forte**; só então o receipt precisa acrescentar:

```text
CRYSTAL_CLAIM=IRREDUCIBLE
CRYSTAL_CONTRACT:
  OUTPUT_KIND=CRISTAL_CONDENSADO_IRREDUTIVEL
  META_CRISTAL_IS_NEW_LENS=false
  CRITICAL_RETENTION=100%
  TRACEABILITY=100%
  RECONSTRUCTION=PASS
  PROOF_OWNERSHIP=PASS+EXTERNAL_ANCHOR
  EFFECTIVE_LOAD=MEASURED
  QUALITY=PREDECLARED_DENOMINATOR+EPSILON
  IRREDUCIBILITY=DECLARED_RESIDUE_SET+REMOVAL_PROBES
  PARETO=EVALUATED_CANDIDATE_SET
```

Se qualquer parte falhar, o resultado pode continuar sendo um `EVOLVED`, `FIXED_POINT` ou candidato condensado conforme a prova disponível, mas **não recebe o selo `IRREDUCIBLE`**.

```text
CRISTAL_CLAIM_DOES_NOT_UPGRADE_BASE_FAILURE=true
IRREDUCIBLE_IS_STRONGER_THAN_FIXED_POINT=true
NO_CRYSTAL_CLAIM_WITHOUT_STRICT_RECEIPT=true
```

## ZERO SILENT LEARNING — aprendizado material não pode morrer no executor

`ZERO_SILENT_LEARNING` é uma **invariante da Casa inteira**, não um formato de chat e não uma obrigação de despejar raciocínio privado. O alvo é impedir que um agente, workflow, ferramenta, motor ou sessão descubra uma correção material que altera a missão e depois deixe esse delta desaparecer quando o executor termina.

Aprendizado material é somente o delta que, sustentado por evidência, muda crença operacional, método, capacidade, decisão técnica ou scaffold de forma relevante para execuções futuras. Observação passageira, repetição, preferência sem impacto técnico e a mesma evidência renomeada não contam.

```text
MATERIAL_LEARNING
→ EVIDENCE
→ DELTA_DE_CRENCA|DELTA_DE_METODO|DELTA_DE_CAPACIDADE
→ EXPLICITAR CONCLUSAO + FONTE + O_QUE_MUDOU + IMPACTO
→ LOCALIZAR CANONICAL_OWNER
→ TESTAR/CONTRAPROVAR QUANDO APLICAVEL
→ CANDIDATE|NO_CHANGE|PROVEN
→ SE PROVEN + REUSABLE
   → MENOR REGRA|TESTE|SKILL|CONTRATO|MEMORIA APLICAVEL
   → PROXIMA EXECUCAO HERDA
```

A superfície do aprendizado deve ser auditável e inspecionável por `SEGREDO/CHEFE`, mas não exige cadeia de pensamento privada, token por token, scratchpad ou narrativa completa do raciocínio. O que não pode ficar escondido é o **resultado material**: conclusão, evidência/proveniência, delta, impacto, owner e estado de promoção.

```text
ZERO_SILENT_LEARNING=true
ZERO_SILENT_LEARNING_SCOPE=HOUSE
MATERIAL_LEARNING_MUST_SURFACE=true
MATERIAL_LEARNING_REQUIRES_EVIDENCE=true
MATERIAL_LEARNING_REQUIRES_OWNER=true
MATERIAL_LEARNING_REQUIRES_REUSABLE_DELTA=true
MATERIAL_LEARNING_MUST_OUTLIVE_EXECUTOR_WHEN_REUSABLE=true
MATERIAL_LEARNING_CANNOT_LIVE_ONLY_IN_SESSION=true
MATERIAL_LEARNING_MUST_BE_INSPECTABLE_BY_SEGREDO_CHEFE=true
MATERIAL_LEARNING_SURFACE=CONCLUSION+EVIDENCE+DELTA+IMPACT+OWNER+STATE
PRIVATE_CHAIN_OF_THOUGHT_NOT_REQUIRED=true
```

### O aprendizado pertence à CentralDark; o executor é portador substituível

O motor/modelo/sessão que encontra um delta material não vira dono da evolução. A contribuição preserva proveniência, mas o aprendizado reutilizável precisa retornar ao owner canônico da CentralDark para sobreviver à troca de executor.

```text
CENTRALDARK_IS_PERSISTENT_INTELLIGENCE=true
EXECUTOR_SESSION_IS_NOT_OWNER_OF_SYSTEM_LEARNING=true
MODEL_OR_EXECUTOR_IS_REPLACEABLE_CARRIER=true
MATERIAL_LEARNING_RETURNS_TO_CENTRALDARK_CORE=true
NEXT_EXECUTOR_INHERITS_CANONICAL_STATE=true
EXECUTOR_ATTRIBUTION_PRESERVES_PROVENANCE_NOT_AUTHORITY=true
REALITY_JUDGE_IS_POST_EFFECT_FALSIFIER=true
REALITY_JUDGE_IS_NOT_SYSTEM_LEARNING_OWNER=true
```

Contraprova mínima: substitua Claude/GPT/Hermes/Codex por outro motor. Se intenção, SOUL, owners, receitas, fingerprints, receipts e NEXT_CURSOR continuarem carregáveis e o próximo executor reproduzir o caminho provado, a continuidade pertence ao organismo. Se o aprendizado desaparecer com a sessão, houve `ZERO_SILENT_LEARNING` violado.

A lei não fabrica memória nem engorda a Casa. Se não houver informação nova ou delta reutilizável, o resultado correto continua sendo `NO_CHANGE`. Se houver delta material ainda não provado, ele deve ser visível como `CANDIDATE`, nunca promovido silenciosamente como verdade canônica.

```text
NO_NEW_INFORMATION_OR_REUSABLE_DELTA=NO_CHANGE
UNPROVEN_MATERIAL_LEARNING=CANDIDATE
UNSURFACED_MATERIAL_LEARNING=UNPROVEN
SILENT_CANONICAL_PROMOTION=FORBIDDEN
NO_NEW_MEMORY_ENGINE_REQUIRED=true
NO_NEW_WORKFLOW_REQUIRED=true
```

A aplicação é transversal: SOL, HERMES, agentes especialistas, workflows, ferramentas, modelos substituíveis e consolidação offline obedecem ao mesmo owner. Consumidores não copiam esta seção inteira; carregam `METACOGNICAO-OPERACIONAL.md` pelo boot e materializam o menor artefato no owner específico da ferida.

---

## Conexões Rápidas

- [[00-LEIA-PRIMEIRO]] — portão de entrada
- [[MAPA-DO-CEREBRO]] — visão geral
- [[CONSCIENCIA]] — documento mestre

## Constelação META interligada — hooks, perfis e responsáveis sem proliferação

Os cinco donos META centrais continuam os já definidos neste contrato. A Casa também reutiliza hooks/perfis operacionais existentes que **não** criam novo cérebro, owner global ou engine:

```text
META_GRILL
→ falsificador profundo
→ FERIDA → HIPOTESES → LENTES → CONTRAPROVA → CAUSA → DELTA_UTIL
→ hook: .agents/skills/meta-lupa/KITS/METAGRILL-METALUPA/META-GRILL/

META_LUPA
→ testa claim, premissa e cadeia de prova
→ owner: .agents/skills/meta-lupa/SKILL.md

META_COGNICAO
→ observa como o organismo percebe/aprende/revisa
→ owner: docs/CONSCIENCIA/METACOGNICAO-OPERACIONAL.md

META_ORQUESTRACAO
→ testa roteamento, owner, handoff, redundância e convergência
→ reutiliza orquestração canônica

META_MULTIBUSSOLA
→ verifica se bearings/referenciais materiais ficaram de fora
→ owner: docs/CONSCIENCIA/MULTIBUSSOLA.md

META_START_LINK
→ conexão nervosa contextual
→ POSICAO → DIRECAO → PROVENIENCIA → DELTA → CONFIANCA → CURSOR
→ hook: .agents/skills/meta-lupa/KITS/METAGRILL-METALUPA/META-START-LINK/GANCHO.md
```

Perfis já existentes em `MULTIBUSSOLA.md` — `META_ACORDAR`, `META_CALIBRAR`, `META_MATERIALIZACAO`, `META_TEMPORAL`, `META_ESPACIAL`, `META_REGIONAL` e `META_TEACHER` — são autoraplicações da mesma lei `META(X)`. Não promover aliases a novos subsistemas.

Regra de retenção pós-falsificação:

```text
EXAMINAR
→ CONTRAPROVAR
→ CAIU? DESCARTAR_SOMENTE_DELTA_DERROTADO
→ SOBREVIVEU? RETER_OURO_PROVADO
→ UNKNOWN? PRESERVAR_FRONTEIRA
→ RECONCILIAR
→ NO_NEW_INFORMATION? FIXED_POINT
```

A referência humana fornecida pelo CHEFE a 1 Tessalonicenses 5:21 inspira a forma curta “examinar e conservar o que sobrevive”; ela é proveniência de uma metáfora operacional e não substitui teste, contraprova ou Reality Judge.

## Recuperação cross-context sob demanda

Thread, modelo e ferramenta podem mudar sem resetar a intenção. Isso não exige reexecutar um preflight global em toda resposta.

```text
CHEFE_INTENT
→ SELECT_PERTINENT_OWNER_OR_LEARNING
→ REMEASURE_ONLY_IF_MUTABLE_CLAIM_AFFECTS_DECISION
→ CURRENT > HISTORY
→ EXECUTE
→ READBACK
```

```text
GENERIC_MODEL_PRIOR_MUST_NOT_OVERRIDE_CURRENT_EVIDENCE=true
GENERIC_ANSWER_WITHOUT_PREFLIGHT=ALLOWED_WITH_PERTINENT_CONTEXT
MISSING_REQUIRED_SOURCE=AFFECTED_CLAIM_UNKNOWN
MISSING_SOURCE_DOES_NOT_BLOCK_INDEPENDENT_ACTION=true
ALL_NUMBERED_LEARNINGS_BOOT=false
GLOBAL_PREFLIGHT_IS_NOT_PERMISSION=true
```

Artefatos herdam o owner pertinente por referência. Expansão de contexto acontece somente quando pode mudar a decisão; material causal conhecido não é omitido, mas inventário total não é pré-condição.

---

## Espelho cognitivo — fidelidade e impacto decisório (2026-10-11)

**Owner existente:** este documento de metacognição; AutoLupa em `.agents/skills/meta-lupa/`; regressão em `scripts/lupa/controlled-dissonance.test.mjs`. Nada aqui cria novo motor, skill, auditor, gate global, ou autoridade.

**Propósito humano:** tornar o pensamento explicitamente expresso examinável sem substituí-lo por interpretação da IA. Não inferir pensamento que o humano não declarou.

```text
ORIGINAL_EXATO
→ TRANSFORMACAO_PRODUZIDA_PELA_IA
→ DIFERENCA_SEMANTICA_CANDIDATA
→ DECISOES_RESULTANTES
→ IMPACTO_OBSERVAVEL_OU_UNKNOWN
→ CONTRAPROVA
→ AVALIACAO_HUMANA
→ RECEIPT + NEXT_CURSOR
```

1. **Original:** preservar literalmente a expressão humana ou referência verificável, com contexto.
2. **Transformação:** declarar a paráfrase da IA como paráfrase, nunca como fala original.
3. **Diferença:** identificar adição, omissão, simplificação ou mudança de ênfase, sem presumir dano.
4. **Impacto:** comparar owner, rota ou decisão que cada leitura produziria para o mesmo objetivo. Sem ação comparável, `DECISION_IMPACT=UNKNOWN`. Mesma decisão não prova equivalência integral.
5. **Validação:** medir o efeito por evidência independente quando possível; deixar ao humano a correção da intenção e preservar o histórico.

### Caso discriminante em CentralDark: entrada administrativa

- **Intenção explicitamente dada pelo CHEFE:** `admin.centralldark.com` exibe Instinto Superior; Rakazo/AionUi permanecem capacidades internas. Portal de Módulos pertence ao domínio principal e TelePainel é um módulo do Portal.
- **Leitura alternativa propositalmente distorcida para o teste:** publicar Rakazo como a interface principal de `admin.centralldark.com`.
- **Decisão:** original → backend Instinto `127.0.0.1:25812`; alternativa → Rakazo `127.0.0.1:25810`.
- **Readback runtime de 2026-10-11T09:58Z:** Caddy encaminhou o Admin à porta `25812`; porta `25812` HTTP 200 com título `CentralDark — Instinto Superior`; porta `25810` HTTP 200 com título `Rakazo`; porta `25808` HTTP 200 com título `AionUi`.
- **Conclusão limitada:** `DECISION_DELTA=MATERIAL` e destinos empiricamente distintos. **A alternativa é um contrafactual**, não prova de que a paráfrase ou a AutoLupa causaram o antigo erro de roteamento.
- **Controle negativo:** `TelePainel é um módulo do Portal` versus `Portal contém o módulo TelePainel` preserva a ação `/telepainel/dashboard` no cenário explicitamente controlado. Isso não demonstra equivalência semântica geral.
- **Par abstrato da AutoLupa:** `examinar se a própria IA distorce durante a externalização` versus `auditar fidelidade ao pensamento recebido` muda a ênfase, mas sem ação comparável `DECISION_IMPACT=UNKNOWN`; não declarar dano sem evidência.

```text
ORIGINAL != INTERPRETATION != VERIFIED_CONCLUSION
PARAPHRASE_DIFF != HARM
SAME_ACTION != FULL_SEMANTIC_EQUIVALENCE
DIFFERENT_ACTION_REQUIRES_IMPACT_TEST=true
NO_ACTION_TO_COMPARE=DECISION_IMPACT_UNKNOWN
COUNTERFACTUAL_IS_NOT_HISTORICAL_CAUSAL_PROOF=true
HUMAN_CORRECTION_HAS_AUTHORITY=true
```

**Classificação da prova:** código de regressão verifica a separação e decisões em casos controlados; não executa um modelo semântico. Readback da VPS verifica os destinos atuais, não uma cadeia causal passada. Nenhuma medição de melhoria cognitiva em usuários foi realizada; `FIXED_POINT_GLOBAL=UNKNOWN`.


<!-- CENTRALDARK_ENTREVISTA_DELIBERADA_20261204 -->
## Entrevista deliberada — deltas úteis e contraprovas de aprendizagem coletiva (04/12/2026)

**Origem:** dez consensos conceituais entre o usuário e a coordenação, em 04/12/2026. Registro de aprendizado e critérios candidatos de ensaio neste owner de metacognição, não uma nova lei, skill, gate, permissão, alteração de critérios Michelin ou afirmação de capacidade instalada. BOOT e RULES vigentes prevalecem. O resultado da entrevista é 10/10 consensos; não é 10/10 provas de runtime.

**Reuso antes de criação — mapa dos dez consensos:** (1) herança de aprendizado comprovado por equivalência de condições: aprendizado 98 em [APRENDIZADOS.md](APRENDIZADOS.md) e ZERO SILENT LEARNING deste owner; (2) autonomia no método sem ampliação de autoridade: [RULES — Execution First](../../RULES.md#centraldark_execution_first_protocol); (3) contexto pertinente e papel sob demanda: [BOOT](../../CENTRALDARK_AI_BOOT.yaml#L263-L264) e [Skill Mãe](../../.agents/skills/centraldark-operational-method/SKILL.md); (4) correção localizada: [Caracol Reverso](../../CENTRALDARK_AI_BOOT.yaml#L1400-L1413); (5) memória persistente, recuperação e substituição de motor: este owner e [LEIA — checkpoint](../../LEIA-ME-IA.md#L119-L129); (6) capacidades autenticadas: [política global de segredos](../GOVERNANCA/REGRA-SECRETS-E-VARIAVEIS.md); (7) intenção original preservada na delegação: [Sua Intenção Devolvida](PROGRAMAS/INTENCAO-DEVOLVIDA-LOOP-MESTRE-20260923.md) e [LEIA — continuidade](../../LEIA-ME-IA.md#L142); (8) refutabilidade e independência: [PROOF-OWNERSHIP](PROOF-OWNERSHIP.json) e [RULES — ceticismo simétrico](../../RULES.md#L634); (9) qualidade/eficiência: [Michelin](../../RULES.md#L627-L632) e custo efetivo/Pareto deste owner; (10) encerramento do delta: [avaliador FIXED_POINT](../../scripts/lupa/horn-reuse-fixed-point.mjs). Não duplicar esses contratos.

**Deltas discriminantes da entrevista:** a promoção de um método validado não exige redescoberta por cada modelo; reusar evidência compatível e medir apenas a diferença material de versão, ambiente, autorização ou alvo. Preservar receitas antigas e seus recibos históricos, distinguindo avaliação vigente de avaliação histórica; aposentadoria retira influência ativa no escopo afetado, reabilitação requer prova pertinente. Metacognição preserva conclusões, razões operacionais verificáveis e comparações de método, não raciocínio privado. Aplicar a seguinte matriz somente ao ensaio pertinente, sem transformar sua lista em preflight universal:

| ID | Contraprova candidata e critério de aceite | Owner que deverá produzir a evidência |
|---|---|---|
| E1 | Troca de executor sem histórico da conversa: recuperar o aprendizado comprovado e o checkpoint pelo owner, reproduzir o resultado ou revalidar somente o delta de contexto; medir intervenção humana necessária e fidelidade ao alvo. Recuperação de sessão não equivale a recuperação após perda do host. | Checkpoint existente / aprendizagem 98 |
| E2 | Alerta crítico verdadeiro e falso em cenários isolados: suspender com segurança somente a ação afetada quando autorizado, preservar checkpoint e frentes independentes; refutar alerta falso e retomar; medir reincidência no conjunto testado, latência de entrega/ACK, falsos bloqueios e recuperação. | Caracol Reverso / sincronizador existente |
| E3 | Comparar receita ativa, reduzida e restaurada em carga equivalente, incluindo regressões raras conhecidas e denominador pré-declarado; não confundir ausência recente de falhas com redundância. Preservar controles obrigatórios; comparar custo efetivo, qualidade e falhas críticas sem excluir tarefas difíceis ou ocultar falhas. Medir reabilitação somente no escopo em que a prova voltou a ser válida. | Metacognição / Michelin existente |
| E4 | Em ambiente de ensaio autorizado, provar reutilização de conexão por consumidores distintos, identidade estável na troca de modelo e revogação localizada: negar novas chamadas e delegações indiretas do consumidor revogado, verificar sessões pertinentes e preservar demais acessos autorizados; credencial comprometida exige tratamento no provedor. Não extrair/transferir segredos nem ampliar privilégios; distinguir C1–C6 da política global. | Runtime/owner de autenticação já existente |
| E5 | Entregar aos executores referência autorizada à intenção original e à especificação; introduzir divergência técnica controlada, detectar antes do efeito indevido e reconciliar somente o cone afetado. Um caso material refuta a conclusão incompatível, sem invalidar provas independentes. | Loop Mestre / PROOF-OWNERSHIP |
| E6 | Contraprova de encerramento: aplicar o avaliador existente ao delta; cláusula obrigatória sem prova impede PASS; oportunidade opcional fora do escopo não impede conclusão; nova evidência material reabre apenas a conclusão dependente. Não criar outro avaliador. | horn-reuse-fixed-point.mjs |

**Estado inicial:** E1–E6 são candidatos de teste, não resultados. Publicação e readback documental não provam propagação automática, retenção, efeito, revogação ou adoção continuada. A medição anterior da Casa (4/6 critérios, C5 e C6 pendentes) permanece no seu owner, sem generalização. Os exemplos de 100 tarefas, vinte agentes e três estrelas usados na entrevista foram hipotéticos. Para ensaios posteriores, registrar revisão, consumidor, alvo, denominador, critérios, efeito, contraprova, recibo e cursor; usar UNKNOWN/PENDENTE quando não medido. Objetivos de zero reincidência ou 100% consumo só valem para conjuntos e janelas efetivamente medidos.

**PROMPT_SELF_CACHE_P15:** APLICÁVEL como reuso contextual; HIT não medido. **KV_CACHE_P16:** UNKNOWN, sem telemetria. **NEXT_CURSOR:** reutilizar o carregador/sincronizador existente em sessão isolada e validar consumo com E1/E5 ou ensaio pertinente, preservando DEV ativo; depois aplicar somente os deltas materiais que sobreviverem. Nenhum efeito operacional concedido por este registro.
<!-- /CENTRALDARK_ENTREVISTA_DELIBERADA_20261204 -->
