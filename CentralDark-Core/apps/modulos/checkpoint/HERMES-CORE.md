# Checkpoint único — HERMES-CORE

> Owner: HERMES-CORE. Arquivo único de continuidade deste módulo, não nova governança, segundo ledger ou substituto do RASTRO/HUD canônico. A criação do checkpoint é documental: não redefine missões técnicas em andamento.

## Contrato permanente de continuidade (decisão do CHEFE)

**!COMPACTAR / !CHECKPOINT / !CHECKPOINTS:** consumir [RULES — COMPACTAR](../../../RULES.md#compactar). Este é o checkpoint único do módulo: preservar intenção, critérios, estados do roadmap/checklist, último PASS, provas, recibos, pendências e NEXT_CURSOR na síntese; detalhes materiais permanecem recuperáveis no mesmo RASTRO/owner. Não substituir histórico, alterar missão ativa, criar arquivo concorrente ou declarar conclusão por compactação. Novo chat recupera o mesmo arquivo pelo BOOT e revalida somente estado material alterado. <!-- CENTRALDARK_COMPACTAR_CONTINUIDADE_20261210 -->


1. Usar sempre este mesmo arquivo, na pasta checkpoint, ao lado da pasta fonte deste módulo. Não criar CHECKLIST-2, ROADMAP-V2, arquivos por agente/data/fase ou cópias ativas concorrentes.
2. Na entrada, ler BOOT → LEIA → owner → este checkpoint → RASTRO da missão. Recuperar o último estado comprovado, HEAD, provas e NEXT_CURSOR. Se a missão estiver EM_ANDAMENTO ou PENDENTE, retomá-la sem limpar nem reiniciar o checklist.
3. Um escritor por escopo. Atualizar este arquivo após cada delta material: intenção, ação, motivo, arquivos, comando/versão, exit code, evidência, contraprova, SHA/recibo e próximo passo. Manter roadmap e checklist coerentes; UNKNOWN nunca é PASS.
4. Ao alcançar o FIXED_POINT, concluir todos os critérios obrigatórios e marcar ROADMAP=CONCLUIDO e CHECKLIST=CONCLUIDO. Preservar o estado final completo, com receitas reproduzíveis, limitações resolvidas e links de prova. Commitar pelo fluxo Git vigente, conferir a revisão publicada na MAIN e o readback. Não substituir um snapshot final ainda não preservado.
5. Uma nova arquitetura só inicia após a anterior estar concluída e preservada na fonte da verdade. Registrar o commit final anterior, recuperar a última arquitetura funcional e suas receitas. Reutilizar este MESMO caminho: substituir apenas o bloco da missão corrente por novo GOAL, roadmap e checklist do delta. Manter este contrato, links dos owners e referência ao último snapshot concluído. Não acumular roadmaps antigos no arquivo ativo. O histórico Git preserva as versões anteriores; nunca reescrever ou apagar esse histórico.
6. Consolidar aprendizado e arquitetura funcional nos owners existentes (documentação, testes e receitas pertinentes deste módulo). Cada receita deve indicar propósito, pré-requisitos, revisão, caminho relativo, comando, resultado esperado, prova real, contraprova e rollback. Referenciar a receita, não duplicá-la nem inventar PASS. Não apagar código, dados, provas, receitas ou documentação funcional quando reiniciar o checklist.
7. Em handoff, gravar e reler o mesmo checkpoint e o RASTRO/HUD correspondente. A nova sessão lê o arquivo e continua pela primeira pendência causal; não troca de método por mudança de agente. Se MAIN ou gates estiverem bloqueados, preservar o candidato, registrar a fronteira e manter a missão PENDENTE. A publicação de documento não comprova integração do consumidor nem deploy.


Histórico: a partir da raiz Git, `git log --follow -- CentralDark-Core/apps/modulos/checkpoint/HERMES-CORE.md` e `git show <SHA-final>:CentralDark-Core/apps/modulos/checkpoint/HERMES-CORE.md`. Não usar reset destrutivo, force push ou apagar commits para iniciar outro ciclo.

## Missão corrente — continuidade do owner existente

```yaml
INTENT_ID: "RECUPERAR_DO_RASTRO_HERMES_CORE"
GOAL: "Preservar o núcleo existente de orquestração e percepção; reconciliar raízes, continuidade, provas e consumidores"
STATUS: PENDENTE
ROADMAP: EM_ANDAMENTO
CHECKLIST: EM_ANDAMENTO
REPO: ServerVpss/CentralDark
MAIN_BASE: 5737e152d71d65c64ec7703c662c084efa6177ea
BOOT_BLOB: 6d374990c2d143f92a41affded3ea51950d37f69
LEIA_BLOB: bf655a95352755ea97b519cec5a463d9397c31af
OWNER_CURRENT: CentralDark-Core/apps/modulos/HERMES-CORE
OWNER_TREE: 851965ecaf1db9ad75cc26abf9286a7549f878e6
PR_RASTRO: "2252 (referência de promoção histórica; resolver PR técnico vigente)"
CHECKPOINT_PATH: CentralDark-Core/apps/modulos/checkpoint/HERMES-CORE.md
LAST_CLOSED_MAIN_SHA: PENDENTE_RECUPERAR_ULTIMO_VERDE
LAST_RELEVANT_COMMIT: 1f5f74a4ef37922bf93784bece09f1a6ec9daef1
CHECKLIST_PROVED: 3/13
FIXED_POINT: PENDENTE
NEXT_CURSOR: "Recuperar o RASTRO e identificar runtime/loader consumidor; conferir resolução de CORE_ROOT, retomada de missões e contrato de continuidade antes de tocar no orquestrador."
```

Prioridade inicial: 4 commits de desenvolvimento não merge/não atualização automática de dependências na janela de atividade de 02–09/12/2026, medida no levantamento anterior. Atividade Git não é frequência de uso nem prova de execução. Não reiniciar missões técnicas já existentes nem descartar seus verdes; reconciliar seus recibos ao mesmo arquivo.

### Arquitetura atual e raízes

Fonte `CentralDark-Core/apps/modulos/HERMES-CORE/`: `core/` (orchestrator.mjs, decisor.mjs, continuity-guard.mjs, perception-orchestra.mjs, runtime-calibrator.mjs), `agents/` (Executor, Critic, Knowledge-Collector, GraphRAG-Master), `utils/`, `tests/`, `plugins/`, `extensions/`, `prompts/`. Orchestrator declara loop de missões, retomada de órfãs e delegação ao executor/auditor/coletor; NÃO iniciar outro loop para testar documentação. Continuity guard exige objetivo, autoridade, coordenador, escritor, escopo, ambiente, classe de ação, baseline, backup, rollback, receipt e HEAD; vincula controles ao SHA. Perception orchestra usa quatro ataques read-only, distingue FACT/INFERENCE/HYPOTHESIS/UNKNOWN e não promove por votação. O nome Hermes do substrato e os owners existentes permanecem. O CORE_ROOT lógico não deve ser deduzido de um caminho absoluto legado. Não confundir este módulo de orquestração com todo o runtime Hermes fork.

A localização física deve ser resolvida no ambiente autorizado. Na Casa, manter este arquivo na pasta checkpoint irmã do módulo, sincronizado com a revisão canônica. Não criar outra cópia ativa por máquina/agente. Dados persistentes e credenciais ficam fora do Git.

### Roadmap

| Fase | Entrega | Estado |
| --- | --- | --- |
| 01 | Identificar owner, arquivos e contratos de continuidade/percepção | APROVADO_DOCUMENTAL |
| 02 | Recuperar missão, runtime e fingerprint do consumidor | PENDENTE |
| 03 | Reconciliar caminhos portáveis e dependências de boot | PENDENTE |
| 04 | Provar retomada, writer, percepção, calibração e gate final | PENDENTE |
| 05 | Validar integração do consumidor e preservar receitas/snapshot | FUTURO |

### Checklist cumulativo (3/13 comprovados)

#### Fonte e identidade
- [x] Identificar árvore HERMES-CORE na MAIN e binding no BOOT.
- [x] Ler orquestrador, continuity guard e perception orchestra.
- [x] Recuperar os quatro commits recentes de promoção e caminhos.
- [ ] Identificar missão/HEAD e escritor ativo; recuperar o último recibo do runtime.

#### Convergência
- [ ] Provar resolução de raiz e daemon sem caminhos legados obrigatórios.
- [ ] Validar continuidade com HEAD, baseline, backup, rollback e receipt válidos.
- [ ] Testar retomada de órfãs em fixture isolada sem duplicação de missão.
- [ ] Validar roteamento, calibração e escalonamento nos owners existentes.
- [ ] Provar percepção read-only e evidência independente; rejeitar UNKNOWN como PASS.
- [ ] Validar gates de finalização e preservação do último verde.

#### Provas e entrega
- [ ] Executar testes Node pertinentes ao HEAD e contraprovas negativas.
- [ ] Provar consumidor/loader real quando autorizado; não criar daemon paralelo.
- [ ] Conferir integração Git e preservar receitas funcionais e checkpoint final.

### Checkpoint técnico recuperável

- [#2252 promoção](https://github.com/ServerVpss/CentralDark/commit/1f5f74a4ef37922bf93784bece09f1a6ec9daef1): preserva gates de promoção, bindings e contratos; fonte recente, não prova consumo do HERMES-CORE instalado.
- [Raiz legada removida](https://github.com/ServerVpss/CentralDark/commit/807f0284b29de92678e438d9717379a5ad9984eb), [daemon pelo Core](https://github.com/ServerVpss/CentralDark/commit/071149d0aac5e77119d20d60a23aea7df14a76ef) e [reconciliação de caminhos](https://github.com/ServerVpss/CentralDark/commit/d178247148fa15906613b311d389574de3a6f787). Não inferir runtime/estado de fila por commit.
- Fonte lida: orchestrator.mjs 6e593562c08a68725857dc0b1c0901347b292020; continuity-guard.mjs 92553e81bad315e409a5d84b7a51d70f1658a46b; perception-orchestra.mjs ca6bae8bca9e51379aceadf7cb091d0687eae270.

Aprovações acima se referem à leitura de fonte/contrato e recuperação de recibos históricos, não a novos testes de runtime. Nenhum build, deploy, mudança de instalação, credencial, processo ou baseline executado por esta inclusão documental. Resolver intenções e gates no RASTRO antes de editar código.

### Receitas verificáveis e fontes (reusar, evoluir no owner)

- [CentralDark-Core/CENTRALDARK_AI_BOOT.yaml](https://github.com/ServerVpss/CentralDark/blob/5737e152d71d65c64ec7703c662c084efa6177ea/CentralDark-Core/CENTRALDARK_AI_BOOT.yaml)
- [CentralDark-Core/LEIA-ME-IA.md](https://github.com/ServerVpss/CentralDark/blob/5737e152d71d65c64ec7703c662c084efa6177ea/CentralDark-Core/LEIA-ME-IA.md)
- [CentralDark-Core/RULES.md](https://github.com/ServerVpss/CentralDark/blob/5737e152d71d65c64ec7703c662c084efa6177ea/CentralDark-Core/RULES.md)
- [CentralDark-Core/.agents/skills/centraldark-operational-method/SKILL.md](https://github.com/ServerVpss/CentralDark/blob/5737e152d71d65c64ec7703c662c084efa6177ea/CentralDark-Core/.agents/skills/centraldark-operational-method/SKILL.md)
- [CentralDark-Core/docs/BRAIN/00-MAPA-SISTEMA/CHECK-LIST-DIARIO.md](https://github.com/ServerVpss/CentralDark/blob/5737e152d71d65c64ec7703c662c084efa6177ea/CentralDark-Core/docs/BRAIN/00-MAPA-SISTEMA/CHECK-LIST-DIARIO.md)
- [CentralDark-Core/docs/ARQUITETURA/CENTRALDARK-TRIGGER-FABRIC/RASTRO.md](https://github.com/ServerVpss/CentralDark/blob/5737e152d71d65c64ec7703c662c084efa6177ea/CentralDark-Core/docs/ARQUITETURA/CENTRALDARK-TRIGGER-FABRIC/RASTRO.md)
- [CentralDark-Core/apps/modulos/HERMES-CORE/core/orchestrator.mjs](https://github.com/ServerVpss/CentralDark/blob/5737e152d71d65c64ec7703c662c084efa6177ea/CentralDark-Core/apps/modulos/HERMES-CORE/core/orchestrator.mjs)
- [CentralDark-Core/apps/modulos/HERMES-CORE/core/continuity-guard.mjs](https://github.com/ServerVpss/CentralDark/blob/5737e152d71d65c64ec7703c662c084efa6177ea/CentralDark-Core/apps/modulos/HERMES-CORE/core/continuity-guard.mjs)
- [CentralDark-Core/apps/modulos/HERMES-CORE/core/perception-orchestra.mjs](https://github.com/ServerVpss/CentralDark/blob/5737e152d71d65c64ec7703c662c084efa6177ea/CentralDark-Core/apps/modulos/HERMES-CORE/core/perception-orchestra.mjs)
- [CentralDark-Core/apps/modulos/HERMES-CORE/core/continuity-guard.test.mjs](https://github.com/ServerVpss/CentralDark/blob/5737e152d71d65c64ec7703c662c084efa6177ea/CentralDark-Core/apps/modulos/HERMES-CORE/core/continuity-guard.test.mjs)
- [CentralDark-Core/apps/modulos/HERMES-CORE/core/routing-strategy.test.mjs](https://github.com/ServerVpss/CentralDark/blob/5737e152d71d65c64ec7703c662c084efa6177ea/CentralDark-Core/apps/modulos/HERMES-CORE/core/routing-strategy.test.mjs)
- [CentralDark-Core/apps/modulos/HERMES-CORE/core/runtime-operational-envelope.test.mjs](https://github.com/ServerVpss/CentralDark/blob/5737e152d71d65c64ec7703c662c084efa6177ea/CentralDark-Core/apps/modulos/HERMES-CORE/core/runtime-operational-envelope.test.mjs)
- [CentralDark-Core/apps/modulos/HERMES-CORE/core/finalization-enforcement.test.mjs](https://github.com/ServerVpss/CentralDark/blob/5737e152d71d65c64ec7703c662c084efa6177ea/CentralDark-Core/apps/modulos/HERMES-CORE/core/finalization-enforcement.test.mjs)
- [CentralDark-Core/apps/modulos/HERMES-CORE/tests/runtime-calibrator.test.mjs](https://github.com/ServerVpss/CentralDark/blob/5737e152d71d65c64ec7703c662c084efa6177ea/CentralDark-Core/apps/modulos/HERMES-CORE/tests/runtime-calibrator.test.mjs)
- [CentralDark-Core/apps/modulos/HERMES-CORE/tests/orchestrator-calibration-dir-guard.test.mjs](https://github.com/ServerVpss/CentralDark/blob/5737e152d71d65c64ec7703c662c084efa6177ea/CentralDark-Core/apps/modulos/HERMES-CORE/tests/orchestrator-calibration-dir-guard.test.mjs)
- [RASTRO do módulo e missões existentes](https://github.com/ServerVpss/CentralDark/pulls): recuperar PR equivalente pelo owner; preservar o fio vigente e não abrir PR concorrente.

**Receita técnica de referência:** Na raiz HERMES-CORE de um candidato isolado e com suas dependências resolvidas, executar os testes existentes pelo runner Node (`node --test core/continuity-guard.test.mjs core/routing-strategy.test.mjs core/runtime-operational-envelope.test.mjs tests/runtime-calibrator.test.mjs tests/orchestrator-calibration-dir-guard.test.mjs`). Validar fixtures sem iniciar o orquestrador vivo, sem reproduzir filas reais ou ler segredos; ampliar apenas cobertura exigida pelo delta. Provar retomada e contraprova na revisão exata. Reutilizar o último HEAD bom e recibos para rollback. Arquivos confirmados na árvore; execução ainda pendente nesta missão.

### Régua do FIXED_POINT

Concluir 100% dos critérios obrigatórios do escopo; preservar suite, cenários positivos, negativos e adversariais, regressão, mutação controlada, contraprova independente e rastreabilidade; mínimo de 30 cenários integrados quando a missão material exigir essa régua do CHEFE. Registrar prova de runtime real quando aplicável, publicação e readback no mesmo HEAD, e rollback comprovado quando houver mudança operacional. Sem falso verde, sem afrouxar gates. Ao concluir, ROADMAP e CHECKLIST ficam CONCLUIDOS e o snapshot final é preservado na MAIN antes de substituir somente o bloco da missão no mesmo arquivo.


```yaml
MISSION_ID: "CD-HERMES-A2A-RETURN-20261227"
CHECKPOINT_ID: "CD-A2A-RUNTIME-PROMOTION-01"
DELTA_ID: "DELTA-LATE-RETURN-RACE-01"
FINDING_ID: "FINDING-SETTLE-BEFORE-ARM"
DATA_ISO: "2026-12-27T22:47:56+00:00"
AGENTE: "JARVIS/Dot + Codex Terra Médio e QA"
OWNER: "Hermes nativo / entrega e retorno Bot Chat"
REPO: "ServerVpss/CentralDark"
BRANCH: "PR #2332 rascunho; MAIN aguardando pacote CHEFE"
MAIN_SHA: "da0e712a3715e64abe37851ce5bac9ff1b8c8593"
HEAD_SHA: "da0e712a3715e64abe37851ce5bac9ff1b8c8593"
BLOB_SHA: "15d69c3c1d19462b88e95005fb4372b6d9fd07e4"
ARQUIVO: "bots/dm_delivery.py"
LINHA: "1-100; base imutável, delta no mailbox e retorno"
DESCOBERTA: "Race settle-before-arm podia perder retorno tardio; candidato original fiscalizado teve F841."
HIPOTESE: "Gravar intenção de despertar sob o lock do mailbox e vincular à sessão original evita perda e duplicação."
CAUSA: "Janela entre estado terminal e marca da espera expirada; corrida corrigida na bancada."
BASELINE_T0: "Três arquivos runtime iguais aos blobs da MAIN; 36 settled/1 failed bot receipts históricos, zero claimed/queued, RUNs terminais."
MENOR_DELTA: "Somente bots/dm_delivery.py, gateway/run_notifications.py e gateway/session_bot.py ativos; dois testes no candidato, sem arquivos do canário."
TESTE: "146 PASS, 1 SKIP em nove arquivos independentes, Ruff 0.15.22, diff check limpo e quatro contraprovas focais. QA revisão independente confirmou binding da sessão e replay; PID29108 restart seguro e readiness 200/4 em 12 tentativas, dois pilotos anteriores PASS."
RESULTADO_T1: "Três hashes ativos conferidos; Gateway e MC ativos; RUN canário cancelado persistido após restart. Aplicação comprovada, retorno automático tardio real não provado."
CONTRAPROVA: "Nenhuma entrega em execução interrompida; Gateway read search e listProjects preservados; teste de race e replay isolado PASS."
EVIDENCIA_SHA256: "11b34a7fca6f3f3c456b559ff99bbbcf89c62c6bcee509e6319fab73f491b65d"
RECIBO: "PID29108 exit0; rollback /srv/centraldark/a2a-late-return-rollback.l3LA3b; SHA ativo dm 8e2b9084e6848b83059c90c5ad4caaab2a2be5a4f6fe93a91eea616c2e46bc36, notifications 7939d0a79175a03cecf55203fe032a3ac0a643dc5893a8ac03963e7f791a594f, session 3ef6cae2cdd6e98b431e1499356af3f5f0058033efabd8bbb7400738a3b9667f. https://github.com/ServerVpss/CentralDark/blob/da0e712a3715e64abe37851ce5bac9ff1b8c8593/bots/dm_delivery.py#L1-L100 ; rastro https://github.com/ServerVpss/CentralDark/pull/2332"
STATUS: "APROVADO"
DEPENDENCIAS: "Prova de retorno tardio real em missão canário única sem intervenção, após janela e sem interromper MCP. Bateria 146/1 independente da histórica 137/1, sem afirmar identidade."
ULTIMO_PASS: "Runtime aplicado, readiness e regressões PASS; correção race comprovada isolada."
NEXT_CURSOR: "Rodar uma missão inofensiva original Jarvis→SOL→Hermes→SOL→Jarvis, observar recibos e retorno exatamente uma vez; evento tardio real requer expiração natural, não forçar timer."
FIXED_POINT: "PENDENTE: efeito tardio real não demonstrado; MAIN não publicada."
```

```yaml
MISSION_ID: "CD-HERMES-A2A-RETURN-20261227"
CHECKPOINT_ID: "CD-A2A-REAL-ROUNDTRIP-20261227-01"
DELTA_ID: "DELTA-A2A-NATIVE-NORMAL-RETURN-01"
FINDING_ID: "FINDING-A2A-ROUNDTRIP-AUTOMATIC"
DATA_ISO: "2026-12-27T23:49:26+00:00"
AGENTE: "Dot Jarvis orquestrador; Jarvis native, SOL fiscal, Hermes executor; Codex Terra Médio contraprova"
OWNER: "Hermes nativo / entrega e retorno Bot Chat"
REPO: "ServerVpss/CentralDark"
BRANCH: "PR #2332 rascunho; MAIN aguardando pacote CHEFE"
MAIN_SHA: "9250472f733c225c49a39e8429f78450625fb8cd"
HEAD_SHA: "9250472f733c225c49a39e8429f78450625fb8cd"
BLOB_SHA: "15d69c3c1d19462b88e95005fb4372b6d9fd07e4"
ARQUIVO: "bots/dm_delivery.py"
LINHA: "1-100; base imutável, delta no mailbox e retorno"
DESCOBERTA: "Uma missão inofensiva percorreu Jarvis→SOL→Hermes→SOL→Jarvis com auto-wake e retorno final, sem intervenção."
HIPOTESE: "Circuito normal de retorno funciona no runtime com correção aplicada; retorno tardio natural 30 min é cenário distinto."
CAUSA: "Primeiro Jarvis reportou falta de resposta enquanto tarefa seguia, depois auto-callback corrigiu e retornou fiscalizado."
BASELINE_T0: "Correção A2A em produção PID29108 testes146/1; três perfis sem active receipts antes da missão."
MENOR_DELTA: "Nenhum código novo; uma única delegação NATIVE Jarvis no Bot Chat canônico, nonce CD-A2A-ROUNDTRIP-20261227-2339-E7B1, sem arquivos ou efeitos externos."
TESTE: "ONE POST Jarvis native run_4bbdcffaf55a4bf3a565c558e1ab5856; Jarvis→SOL delivery3bacc73aaee82ebe99ca6f0f1ad7ef902fcd0476102946f74b2574efaad3728f; SOL→Hermes add865c2ef4ccd4f04e9675068377c67eff821d3cb226dcd6a27fdf1235f96b9; Hermes gen20 terminal, callback SOL gen36; SOL→Jarvis delivery3e670daed308adc70c220ed4726838bb3d45600e2fe212b9743542a170869386; Jarvis gen51 terminal final, SOL gen37 settled."
RESULTADO_T1: "PASS fluxo normal automático sem reenvio/reativação; tarefa health específica BLOQUEADA honestamente por rota Elite não confirmada, nenhum health registrado nesta missão."
CONTRAPROVA: "Mesmo nonce, todos admissions terminais; zero segunda ordem, zero intervenção humana/Dot no retorno. Não provada expiração 30min, não declarar exactly-once universal."
EVIDENCIA_SHA256: "11b34a7fca6f3f3c456b559ff99bbbcf89c62c6bcee509e6319fab73f491b65d"
RECIBO: "run_4bbdcffaf55a4bf3a565c558e1ab5856 ; final Jarvis 1798415293.2438328, SOL settled1798415303.4247506; https://github.com/ServerVpss/CentralDark/blob/9250472f733c225c49a39e8429f78450625fb8cd/bots/dm_delivery.py#L1-L100 ; PR https://github.com/ServerVpss/CentralDark/pull/2332#issuecomment-8132418534"
STATUS: "APROVADO"
DEPENDENCIAS: "Prova retorno normal apenas; prova real late expiry ainda pendente, health funcional comprovado por MC em missão separada."
ULTIMO_PASS: "Retorno automático Jarvis→SOL→Hermes→SOL→Jarvis, fiscalizado sem cutucar."
NEXT_CURSOR: "Preservar recibos e executar prova de expiração natural só quando houver tarefa longa legítima; não forçar timer ou duplicar ordem."
FIXED_POINT: "APROVADO roundtrip normal, late-return real pendente."
```

```yaml
MISSION_ID: "CD-HERMES-A2A-RETURN-20261227"
CHECKPOINT_ID: "CD-A2A-NESTED-LATE-TEST-01"
DELTA_ID: "DELTA-NATIVE-NESTED-LATE-FIXTURE-01"
FINDING_ID: "FINDING-NESTED-EXPIRED-WAIT-REPLAY"
DATA_ISO: "2026-12-28T00:00:24+00:00"
AGENTE: "Dot Jarvis orquestrador; Jarvis native, SOL fiscal, Hermes executor; Codex Terra Médio contraprova"
OWNER: "Hermes nativo / entrega e retorno Bot Chat"
REPO: "ServerVpss/CentralDark"
BRANCH: "main; PR #2332 RASTRO"
MAIN_SHA: "7635eb404f1b78d78fd6f0df843139629b3ead1a"
HEAD_SHA: "7635eb404f1b78d78fd6f0df843139629b3ead1a"
BLOB_SHA: "3d9e62c5630a4bd67f3fb6e990c866240f5aac6b"
ARQUIVO: "tests/gateway/test_bot_roster_fleet.py"
LINHA: "1-100; base imutável do teste"
DESCOBERTA: "Prova normal real não exerceu timeout tardio; novo teste representa três perfis e retorno depois do arm."
HIPOTESE: "Native FIFO e wait real com timer apenas fixture prova callback e replay sem duplicação."
CAUSA: "Race tardia exige entrega após expiração da espera; cenário distinto da prova normal."
BASELINE_T0: "MAIN7635eb4 teste base3d9e62..., 146/1 e QA87/1, retorno normal real comprovado."
MENOR_DELTA: "Um teste permanente acrescentado, nenhuma alteração de produto/timer."
TESTE: "Suite88 PASS/1 SKIP; QA independente focused 1 PASS/8 deselected 10.58s. Nested real native wait+FIFO, Hermes settle enquanto SOL ativo, fila única, final fiscalizado, crash marker recovery sem duplicate."
RESULTADO_T1: "APROVADO cenário tardio aninhado em bancada; produção normal PASS, timeout natural real 30min pendente."
CONTRAPROVA: "Source/runtime/timer preservados; único teste appended, candidate ddd5afd1ab1c4fdfa8a7f26cd70f55e895c5775cfe93cdcc7459ee81784574b5."
EVIDENCIA_SHA256: "dbb45bde8a09cfaaa488150dafba87bd75087f92da6b97fe3f8bc5bc8e978339"
RECIBO: "https://github.com/ServerVpss/CentralDark/blob/7635eb404f1b78d78fd6f0df843139629b3ead1a/tests/gateway/test_bot_roster_fleet.py#L1-L100 ; prova normal https://github.com/ServerVpss/CentralDark/pull/2332#issuecomment-8133576689 ; publicação prior https://github.com/ServerVpss/CentralDark/pull/2332#issuecomment-8133719655"
STATUS: "APROVADO"
DEPENDENCIAS: "Evento tardio natural real não demonstrado; não forçar timer."
ULTIMO_PASS: "88/1 suite, independent focused1/1 e normal real."
NEXT_CURSOR: "Persistir teste e acompanhar evento tardio natural sem alterar runtime."
FIXED_POINT: "Fixture e normal aprovados; tarde real pendente."
```

## CD-ADMIN-CADDY-20261230 — Admin único: estado atual e alvo

**Alvo CHEFE:** Admin único → CentralDark Web App → Gateway Hermes → telemetria nativa, Grafo Vivo, Estação DOT, Gênesis, Revisão Noturna e Obsidian/BRAIN. Dez setores de infra/API são mapa de contrato, sem duplicar Gateway; ligar lacunas somente por prova. Gateway/Instinto Superior e API legada temporários até verificar consumidores; Commander comercial fora do escopo. [Infra CURRENT](../../../infra/README.md).

```yaml
MISSION_ID: "CD-ADMIN-CADDY-20261230"
CHECKPOINT_ID: "HERMES-CORE"
DELTA_ID: "SWAP-DOMAINS-CADDY-ADMIN"
FINDING_ID: "ADMIN-PROXY-NATIVO"
DATA_ISO: "2026-12-30T08:04:00-03:00"
AGENTE: "Dot/Jarvis"
OWNER: "Hermes nativo + infraestrutura Caddy Admin"
REPO: "ServerVpss/CentralDark"
BRANCH: "main"
MAIN_SHA: "92e986b57ae488bf3c277adf510b9740ef136c19"
HEAD_SHA: "8d9c380631f040d56e35611923f278254b57de1f (runtime Hermes VPS observado antes da troca)"
BLOB_SHA: "c72a5f4dd0b2a57e08716639a795c87066092afd (base anterior admin.Caddyfile)"
ARQUIVO: "CentralDark-Core/infra/caddy/admin.Caddyfile"
LINHA: "roteamento integral do Admin, arquivo atual versionado"
DESCOBERTA: "Traefik 2053 encaminhava Admin e Gateway; Caddy histórico não estava instalado; MCP administrativo já tem 9102 local."
HIPOTESE: "Caddy Admin em porta HTTPS distinta pode preservar a mesma autenticação e destinos sem alterar motores."
CAUSA: "CHEFE decidiu separar administração Hermes da gerência EasyPanel e migrar progressivamente o Instinto Superior."
BASELINE_T0: "Admin=Instinto Superior; Gateway=Hermes; public_url gateway; Traefik compartilhado."
MENOR_DELTA: "Troca de domínios aprovada; Caddy nativo 2087 restrito a Cloudflare; rotas 9119/8642/9102; retirada dos 5 routers Admin; demais hosts/serviços preservados."
TESTE: "Caddy validate PASS; active/enabled; status 200 gateway_running true/overall ok; health 200; raiz 302; MCP/sessões/modelos 401 sem sessão; Gateway legado title 200."
RESULTADO_T1: "Admin público servido por Caddy; Gateway legado no Traefik; nenhuma remoção DNS."
CONTRAPROVA: "Contador nft CF-only 23→47 nos probes; zero routers Admin dedicados; health e 401 repetidos após retirar routers; demais regras Cloudflare iguais."
EVIDENCIA_SHA256: "4a108a8fc66e36e589fe957cc98f06db17c52d8836cab319c16f858cb050d2d8"
RECIBO: "Contabo 30/12, Cloudflare regra Admin f6cf7a8720674389907853e5737e89cb, Caddy systemd active/enabled; https://admin.centralldark.com/api/status ; https://gateway.centralldark.com/"
STATUS: "APROVADO migração de proxy; login e MCP autenticados ainda PENDENTES"
DEPENDENCIAS: "Reconciliar grafo-proxy, resolvedor VPS, demais consumidores dos hosts antigos antes de aposentar; Commander comercial fora do escopo."
ULTIMO_PASS: "Admin status/health HTTP200 e 401 sem sessão após desligar routers Admin do Traefik."
NEXT_CURSOR: "Aceite login Admin; integrar telemetria/distribuição no Hermes; mapear consumidores antes de remover domínios antigos."
FIXED_POINT: "PENDENTE arquitetura-alvo completa; proxy Admin comprovado."
```

## CD-ADMIN-HMR-20261230 - Admin em desenvolvimento ao vivo (08h30 Bahia)

~~~yaml
MISSION_ID: "CD-ADMIN-CADDY-20261230"
CHECKPOINT_ID: "HERMES-CORE"
DELTA_ID: "ADMIN-HMR-VPS-OBSIDIAN"
FINDING_ID: "VITE-MIME-AND-WS-AUTH"
DATA_ISO: "2026-12-30T08:30:22-03:00"
AGENTE: "Dot/Jarvis"
OWNER: "Hermes nativo + Caddy Admin + plugin Obsidian"
REPO: "ServerVpss/CentralDark"
BRANCH: "main"
MAIN_SHA: "d154e396085e954846df05636e00e4496bc4f3d8"
HEAD_SHA: "8d9c380631f040d56e35611923f278254b57de1f (runtime VPS)"
BLOB_SHA: "b9f84d9117f594dd53145b530c288776e37f220c (base web_server_dashboard.py)"
ARQUIVO: "CentralDark-Core/infra/caddy/admin.Caddyfile; apps/desktop/vite.admin-hmr.config.ts; hermes_cli/web_server_dashboard.py"
LINHA: "Caddy @admin_hmr; mount_spa/_serve_index; server.ws"
DESCOBERTA: "Vite 8 exige Node gerenciado 26; modulo electron retornava HTML; socket falhava."
HIPOTESE: "Reusar Webapp autenticada; corrigir rota e headers da subconsulta auth."
CAUSA: "Proxy nao encaminhava modulo compartilhado e headers WS chegavam a consulta de identidade."
BASELINE_T0: "Admin Caddy Webapp 9119, API 8642, MCP 9102; Casa Vite encerrado; login sem renderer."
MENOR_DELTA: "Vite local 5174 no mesmo checkout, opt-in HMR, Caddy forward_auth, rota electron, headers de subrequest, plugin Admin."
TESTE: "HMR local connected/update; status/health 200; modulo autenticado 200 JS, anonimo 401; socket publico connected; UI Obsidian renderizada."
RESULTADO_T1: "Hermes/SOL/JARVIS e dispositivo conectado; browser recebeu hot updated /src/styles.css."
CONTRAPROVA: "SHA256 styles.css 1187096d2bc4f6911bb6edeaaedcc9c684635c83b0f436486472863a6f4a96fc igual antes/depois; Gateway active; sem porta publica extra."
EVIDENCIA_SHA256: "5640dadecb9e61a058ddfe4217b274ae62f9ecf9632e038e7a5bfc7f1628de5e (Caddy Admin)"
RECIBO: "https://admin.centralldark.com/api/status ; journal HMR 12:30:22 CET; browser [vite] hot updated /src/styles.css"
STATUS: "APROVADO Admin HMR + render Obsidian; demais integracoes pendentes."
DEPENDENCIAS: "Node 26.15.1 gerenciado, Vite 8.4.1, auth/me, Caddy e mesma API Hermes; grafo separado 525."
ULTIMO_PASS: "1812 recursos, render e dispositivo conectado; atualizacao ao vivo recebida na aba autenticada."
NEXT_CURSOR: "Editar Revisao Noturna diretamente VPS; conciliar grafo e demais setores antes de retirar dominios antigos."
FIXED_POINT: "PASS HMR especifico; arquitetura Admin unica integral ainda pendente."
~~~

## CD-ADMIN-HMR-BOOT100-20261230 - Webapp aberta, modal eliminado

~~~yaml
MISSION_ID: "CD-ADMIN-CADDY-20261230"
CHECKPOINT_ID: "HERMES-CORE"
DELTA_ID: "ADMIN-HMR-BOOT100"
FINDING_ID: "BROWSER-ONBOARDING-NULL"
DATA_ISO: "2026-12-30T08:37:03-03:00"
AGENTE: "Dot/Jarvis"
OWNER: "DesktopOnboardingOverlay Webapp"
REPO: "ServerVpss/CentralDark"
BRANCH: "main"
MAIN_SHA: "a091df2627471024cfd8d4142fbe0194e1aaa09f"
HEAD_SHA: "8d9c380631f040d56e35611923f278254b57de1f (runtime VPS)"
BLOB_SHA: "45134f96a34d9eeb7dc718271a1834354cd709c9"
ARQUIVO: "apps/desktop/src/components/onboarding/index.tsx"
LINHA: "DesktopOnboardingOverlay, retorno antes de configured=true"
DESCOBERTA: "Gateway pronto 100%, tela Preparing persistia no Webapp."
HIPOTESE: "Browser pula check local; estado inicial configured=null nao recebe resultado."
CAUSA: "Overlay nao respeitava skip do check no browser host."
BASELINE_T0: "HMR conectado, dispositivo conectado, overlay impedia uso."
MENOR_DELTA: "Retorno null apenas em browser enabled/idle/configured=null sem manual/requested/freeTierReady."
TESTE: "HMR hot updated index.tsx; DOM sem progressbar; screenshot Conversas e dispositivo conectado."
RESULTADO_T1: "CHEFE confirmou interface abriu imediatamente."
CONTRAPROVA: "Sem reiniciar Gateway; alerta real Nous Portal expirado continua; fluxo Desktop e manual preservados pela condicao."
EVIDENCIA_SHA256: "f1d263e935f60bf426c73c633f79b4fda9faa5ebd0c475ee22e46bcbd41c8504"
RECIBO: "journal HMR 12:37:03 CET; Obsidian screenshot e console [vite] hot updated /src/components/onboarding/index.tsx"
STATUS: "APROVADO correcao visual; suite CI pendente."
DEPENDENCIAS: "Webapp autenticada, Vite 8.4.1, Node 26.15.1, Caddy, Gateway nativo."
ULTIMO_PASS: "Obsidian Conversas visivel sem modal, JARVIS/SOL/HERMES e dispositivo conectado."
NEXT_CURSOR: "Edicao Revisao Noturna na VPS; grafo e demais integracoes conforme ordem CHEFE."
FIXED_POINT: "PASS overlay especifico e HMR; arquitetura-alvo ampla pendente."
~~~

## CD-ADMIN-DREAM-VISUAL-20261230 — Revisão Noturna

~~~yaml
MISSION_ID: "CD-ADMIN-CADDY-20261230"
CHECKPOINT_ID: "HERMES-CORE"
DELTA_ID: "DREAM-HEADER-MOTION"
FINDING_ID: "DREAM-REVIEWER-DESIGN"
DATA_ISO: "2026-12-30T08:50:00-03:00"
AGENTE: "Dot/Jarvis"
OWNER: "CentralDark Visual / CockpitWorkspaces"
REPO: "ServerVpss/CentralDark"
BRANCH: "main"
MAIN_SHA: "cdc9e424505b45d13b42febb76be8c39a2898ecd"
HEAD_SHA: "8d9c380631f040d56e35611923f278254b57de1f (runtime VPS)"
BLOB_SHA: "49e0d50657e806dd6c2046920a6d9e84d7298acf (base CockpitWorkspaces.tsx)"
ARQUIVO: "apps/desktop/src/plugins/centraldark-visual/reference-sectors/CockpitWorkspaces.tsx; CockpitBridge.tsx; cockpit-workspaces.css"
LINHA: "ws-context eyebrow, DreamSleep e cdos-cockpit-bridge-heading"
DESCOBERTA: "Revisao Noturna tinha titulos repetidos, aviso e marca dourada."
HIPOTESE: "Usar mesma linguagem roxa do Dream Reviewer e descanso visual do olho."
CAUSA: "Higiene visual solicitada pelo CHEFE; comportamento estatico do emoji."
BASELINE_T0: "Header dourado, titulo externo duplicado, preview label, emoji sem animacao."
MENOR_DELTA: "Somente rota dream-reviewer: marca roxa, emoji e lua, 3 Z animados, retirar repeticao e aviso."
TESTE: "HMR aplicado; screenshot; CSS animation running 4/4; rota autenticada e header externo/aviso ausentes."
RESULTADO_T1: "Titulo interno e etapas preservados; emoji cochilando; tres Z subindo."
CONTRAPROVA: "Condicionais somente dream-reviewer; SDK visual-rest e preferencia reduzida; dados intactos."
EVIDENCIA_SHA256: "1241f65a307647573f49a1cecf5b79b178436a4dee86b357e9c23518229ac4ae"
RECIBO: "Obsidian autenticado: /#/centraldark-preview/dream-reviewer, getAnimations running 4/4; fontes oficiais web.dev/MDN."
STATUS: "APROVADO alteracao visual e animacao em execucao; CI pendente."
DEPENDENCIAS: "Vite HMR existente, lucide Moon, SDK visual-rest, CSS existente."
ULTIMO_PASS: "Rosto e tres Z running; preview false; outer false."
NEXT_CURSOR: "Ajustes visuais conforme CHEFE, integrar dados reais quando autorizado."
FIXED_POINT: "PASS visual especifico; arquitetura-alvo ampla pendente."
~~~
