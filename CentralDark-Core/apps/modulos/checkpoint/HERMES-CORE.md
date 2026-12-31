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


## CD-ADMIN-DREAM-VISUAL-20261230 — encaixe final aprovado, commit adiado

~~~yaml
MISSION_ID: "CD-ADMIN-CADDY-20261230"
CHECKPOINT_ID: "HERMES-CORE"
DELTA_ID: "DREAM-SLEEP-NOTCH-APPROVED"
FINDING_ID: "DREAM-VISUAL-REUSE-TOKENS"
DATA_ISO: "2026-12-30T09:08:32.717959-03:00"
AGENTE: "Dot/Jarvis"
OWNER: "CentralDark Visual / CockpitWorkspaces"
REPO: "ServerVpss/CentralDark"
BRANCH: "main (publicacao adiada pelo CHEFE; arquivos VPS salvos)"
MAIN_SHA: "ec2e49215a28de2cd0817e1b26945e01158ef523"
HEAD_SHA: "8d9c380631f040d56e35611923f278254b57de1f (runtime VPS; alteracoes locais ainda sem commit)"
BLOB_SHA: "c0017d0e652e47d938b70c38e09d3cae8017f256"
ARQUIVO: "apps/desktop/src/plugins/centraldark-visual/reference-sectors/CockpitWorkspaces.tsx; apps/desktop/src/plugins/centraldark-visual/reference-sectors/CockpitBridge.tsx; apps/desktop/src/plugins/centraldark-visual/reference-sectors/cockpit-workspaces.css"
LINHA: "DreamSleep, ws-context-dream, cdos-cockpit-bridge-actions"
DESCOBERTA: "CHEFE aprovou o visual: rosto 2D dormindo, boca rosada, cilios e tres Z azuis; encaixe curvo na borda, sem botoes Fixar/Visao geral, titulo Resumo da Noite."
HIPOTESE: "Reaproveitar movimento fluido do design e tokens reais do Gateway antigo, nao aproximacao visual."
CAUSA: "Rosto original tinha Z duplicado, movimento pendular; primeira borda e lua usavam roxo aproximado."
BASELINE_T0: "MAIN ec2e49215a28de2cd0817e1b26945e01158ef523; marcador com emoji e animacao inicial."
MENOR_DELTA: "Somente dream-reviewer: SVG 82x64, respirar/suspirar 4.8s, Z 3s com fases negativas; recorte circular 27px centro 27/8, sombra e margem 30px; titulo 24px, marcador 15px; borda purple-500/30 oklch(62.7% .265 303.9 / .3), lua e texto purple-600 oklch(55.8% .288 302.321)."
TESTE: "HMR no Obsidian autenticado: tres Z running, boca/respiracao running; recorte CSS, borda 2px, margem 30px, titulo Resumo da Noite; actions=false; texto e stroke lua identicos ao token purple-600 da referencia."
RESULTADO_T1: "CHEFE aprovou visual final; tres arquivos salvos no disco VPS, HMR enabled e active."
CONTRAPROVA: "Leitura da cor computada no Gateway original e no Admin; mudancas restritas a dream-reviewer, nenhum dado ou motor alterado. Reinicio real nao executado."
EVIDENCIA_SHA256: "{\"CockpitBridge.tsx\": \"2091119435db8f8066dbeaa4e68c3678f77469bd2ca4dbcac33854abbd129872\", \"CockpitWorkspaces.tsx\": \"a64a17c9317d8473524aa6c84ca613b6b6152eeb931d04ea6e0186cc7f607ee2\", \"cockpit-workspaces.css\": \"a3547ac7fa49466b2c3b3a50f38ee9871681b2e3791755532b4099c00561ae6e\"}"
RECIBO: "Admin /#/centraldark-preview/dream-reviewer, HMR ativo e confirmacao do CHEFE; fonte de referencia https://gateway.centralldark.com/sala-controle?aba=dream-reviewer"
STATUS: "APROVADO visual e persistencia em disco; publicacao MAIN e teste de reinicio pendentes por escolha do CHEFE."
DEPENDENCIAS: "Vite HMR systemd habilitado; SDK useNativeVisualRest e prefers-reduced-motion; fonte SVG e CSS nativos."
ULTIMO_PASS: "Rosto e tres Z animados, recorte e dois textos aprovados, tokens reais conferidos."
NEXT_CURSOR: "Quando CHEFE ordenar, publicar os tres arquivos com checkpoint, aprendizados e lembrancas na main; preservar UI aprovada."
FIXED_POINT: "Visual aprovado; commit adiado; sem declarar reinicio testado."
~~~


## CD-CASCA-PLUGIN-20261230 — cursor Ragnarok por plugin

~~~yaml
MISSION_ID: "CD-CASCA-PLUGIN-20261230"
CHECKPOINT_ID: "HERMES-CORE"
DELTA_ID: "CASCA-RAGNAROK-LIFECYCLE"
FINDING_ID: "CURSOR-HOST-UNCONDITIONAL"
DATA_ISO: "2026-12-30T09:41:19.314830-03:00"
AGENTE: "DOT/Jarvis"
OWNER: "CentralDark Visual / Ragnarok cursor"
REPO: "ServerVpss/CentralDark"
BRANCH: "main (publicacao adiada, fonte VPS)"
MAIN_SHA: "ec2e49215a28de2cd0817e1b26945e01158ef523 (ultimo checkpoint publicado; sem nova publicacao)"
HEAD_SHA: "8d9c380631f040d56e35611923f278254b57de1f (runtime VPS dirty)"
BLOB_SHA: "a73e151c037e630fb39dcc045601d7cc53fab616 (base plugin.tsx)"
ARQUIVO: "apps/desktop/src/plugins/centraldark-visual/plugin.tsx; apps/desktop/src/app/contrib/wiring.tsx"
LINHA: "registerMany titleBar.left; ContribWiringContext.Provider"
DESCOBERTA: "Cursor era montado incondicionalmente no host, mesmo com plugin OFF."
HIPOTESE: "Slot permanente titleBar.left do SDK monta/desmonta componente no toggle."
CAUSA: "Import e montagem RagnarokCursor no wiring do Hermes."
BASELINE_T0: "RagnarokCursor scope body sempre montado; casca CentralDark ainda parcialmente no host."
MENOR_DELTA: "Remover import/montagem do wiring; registrar RagnarokCursor scope body na contribution do mesmo plugin. Sem redesenhar/assets."
TESTE: "Admin autenticado no Obsidian: ON ready=true arrow=true hand=true; OFF false/false/false; ON true/true/true; toggle real. Vitest 3 suites, 44/44 PASS."
RESULTADO_T1: "Cursor e variaveis CSS removidos ao OFF e restaurados ao ON. Plugin ficou ON."
CONTRAPROVA: "Leitura real de classe cd-ragnarok-ready e CSS vars antes/depois; teste de lifecycle, titlebar e settings nativos. Barra completa ainda nao reconciliada."
EVIDENCIA_SHA256: "{\"apps/desktop/src/plugins/centraldark-visual/plugin.tsx\": \"867801a8c0501e9ae820648bff3feed917c3b0c75833340b10a4482f291b7fd8\", \"apps/desktop/src/app/contrib/wiring.tsx\": \"79df8f14bb132bcfcd2150da20bb5d0781a04a3a1493e9f010089a11afbf7ccc\"}"
RECIBO: "VPS backup /root/cd-casca-cursor-8twil9e2; Admin HMR /#/capabilities?tab=plugins. Context7 Hermes v1.0.0 + fonte instalada e SDK oficial main. Sem restart, commit ou alteracao Gateway."
STATUS: "APROVADO cursor no Admin em ON/OFF/ON; desktop HUD e barra integral pendentes."
DEPENDENCIAS: "Plugin SDK titleBar.left, useViewedInterval, useNativeVisualRest, Vite HMR."
ULTIMO_PASS: "ON/OFF/ON, 44/44 tests, interface ativa."
NEXT_CURSOR: "Restaurar barra original oficial como fallback e isolar grupos, botoes, marca, CSS e configuracoes da casca no toggle unico; SOL/Greg contraprova."
FIXED_POINT: "Cursor Admin PASS; casca completa e publicacao pendentes."
~~~


## CD-CASCA-PLUGIN-20261230 — barra oficial ON/OFF/ON

~~~yaml
MISSION_ID: "CD-CASCA-PLUGIN-20261230"
CHECKPOINT_ID: "HERMES-CORE"
DELTA_ID: "CASCA-RAIL-NATIVE-TOGGLE"
FINDING_ID: "NATIVE-RAIL-VS-CENTRALDARK-HOST"
DATA_ISO: "2026-12-30T09:48:46.166166-03:00"
AGENTE: "DOT/Jarvis; SOL e Greg em contraprova"
OWNER: "CentralDark visual / Hermes native sidebar"
REPO: "ServerVpss/CentralDark"
BRANCH: "main (publicacao em lote adiada pelo CHEFE)"
MAIN_SHA: "ec2e49215a28de2cd0817e1b26945e01158ef523 (ultimo checkpoint publicado)"
HEAD_SHA: "8d9c380631f040d56e35611923f278254b57de1f (runtime VPS dirty)"
BLOB_SHA: "79972cb6295b97cb626f2576d32d88508dfcf4a5 (upstream compativel 23d28e8ce3e789ce53313e937aec2aba6430bc0f)"
ARQUIVO: "apps/desktop/src/app/chat/sidebar/simplified-global-nav.tsx; apps/desktop/src/app/chat/sidebar/simplified-global-nav-native.tsx; apps/desktop/src/app/chat/sidebar/simplified-plugin-pages.test.tsx"
LINHA: "SimplifiedGlobalNav, CentralDarkGlobalNav, useSimplifiedPluginPages; teste de alternancia"
DESCOBERTA: "OFF removia contribuições registradas, mas marca/grupos/acoes da casca persistiam na barra host. Referencia oficial MAIN mais recente blob fbf53ec5a9a27cfd87a53f6a899fb51c065def8a tem outras dependencias; fonte compativel de 26/12 recuperada com GH CLI."
HIPOTESE: "Propria contribuicao /sala-de-controle determina montagem da variante; OFF usa barra original integral e sem marcador cdos."
CAUSA: "Render JSX da barra CentralDark e agrupamentos estava fixo no host."
BASELINE_T0: "Casca ON/OFF antiga: marca e menus persistiam quando OFF, cursor ja isolado no delta anterior."
MENOR_DELTA: "Arquivo upstream original integral verificado byte a byte; wrapper do host seleciona renderer pela contribuicao existente, nao por novo estado; limpar timer de flyout ao desmontar. Fixture 3 testes antigos agora registra plugin ativo, uma contraprova ON/OFF/ON, matchMedia somente no teste."
TESTE: "Admin real: ON 24 controles e seis grupos; OFF Hermes Agent, 11 controles nativos, sem cdos-sidebar/cursor/grupos; ON mesmos 24 com cursor. Vitest sidebar preferences + simplified plugin pages 16/16 PASS."
RESULTADO_T1: "Barra original restaurada quando OFF, casca atual preservada quando ON, fonte persistente; plugin ON no fim."
CONTRAPROVA: "Readback CSS DOM via Obsidian, screenshot real, git hash-object do arquivo nativo; 16 tests aprovados após tornar premissa ativa e mock browser matchMedia explícitos. Sem reiniciar ou publicar."
EVIDENCIA_SHA256: "{\"apps/desktop/src/app/chat/sidebar/simplified-global-nav.tsx\": \"f6245d4693e76cb8d26cc7cc395075ef8f5bd4af9f18bab1d442ac427d7cb9a1\", \"apps/desktop/src/app/chat/sidebar/simplified-global-nav-native.tsx\": \"eeab2d4406ae161397e1591cd94cbf9e37281caf78198b6bb94f6b70921a6e66\", \"apps/desktop/src/app/chat/sidebar/simplified-plugin-pages.test.tsx\": \"1e1282df435827450df12795addd4891dd7a7e174e86946fc66877c3c3402065\"}"
RECIBO: "Backup /root/cd-casca-rail-mccch69t; arquivo temporário histórico cd-casca-rail-test.log; Admin /#/capabilities?tab=plugins; Jarvis recebeu resultados e excecao do mascote."
STATUS: "APROVADO comportamento da barra no Admin e 16/16 tests; isolamento do owner da casca e SDK completo pendentes."
DEPENDENCIAS: "SDK e registry, native-sidebar.css, portal-shell.css, HMR existente. Preservar pet nativo independente conforme CHEFE."
ULTIMO_PASS: "Barra 24→11→24, cursor true→false→true; 16/16 tests + 44/44 cursor."
NEXT_CURSOR: "Mapear e isolar Biblioteca ROV (tab=rov), branding pt-BR e CSS globais, tema/locale persistente, captions/local stats e pop-up de configuracao. Pet/mascote nativo independente do toggle. Consultar upstream MAIN atual em toda revisao."
FIXED_POINT: "PASS funcional da barra neste recorte; casca ainda parcialmente no host, testes integrados e atualizacao geral Hermes pendentes."
~~~


## CD-CASCA-PLUGIN-20261230 — Biblioteca ROV ON/OFF

~~~yaml
MISSION_ID: "CD-CASCA-PLUGIN-20261230"
CHECKPOINT_ID: "HERMES-CORE"
DELTA_ID: "CASCA-LIBRARY-ROV-TOGGLE"
FINDING_ID: "ROV-TAB-ALWAYS-MOUNTED"
DATA_ISO: "2026-12-30T09:53:32.204680-03:00"
AGENTE: "DOT/Jarvis"
OWNER: "CentralDark Visual / biblioteca Hermes"
REPO: "ServerVpss/CentralDark"
BRANCH: "main (publicacao em lote adiada)"
MAIN_SHA: "ec2e49215a28de2cd0817e1b26945e01158ef523 (ultimo checkpoint publicado)"
HEAD_SHA: "8d9c380631f040d56e35611923f278254b57de1f (dirty)"
BLOB_SHA: "56de3481a4602f5dd17e2e1f8484590d8ddd63fc"
ARQUIVO: "apps/desktop/src/app/library/library-page.tsx; apps/desktop/src/app/library/library-page.test.tsx"
LINHA: "useContributions(ROUTES_AREA), filtros e aba ROV"
DESCOBERTA: "ROV aparecia fora do plugin."
HIPOTESE: "Contribuicao ativa existente determina disponibilidade da aba."
CAUSA: "Aba ROV integrada diretamente na biblioteca host."
BASELINE_T0: "ROV sempre disponivel; barra e cursor ja alternam."
MENOR_DELTA: "Condicionar ROV a contribution do plugin; OFF retorna filtro nativo, mantendo quatro abas oficiais."
TESTE: "Admin real OFF: Tudo, Imagens, Arquivos, Links; ON: as quatro mais ROV Livraria, galeria 20 receitas. Vitest 13/13 PASS."
RESULTADO_T1: "Biblioteca nativa preservada; ROV volta com plugin ativo."
CONTRAPROVA: "Screenshots Obsidian OFF/ON e teste do registry on/off."
EVIDENCIA_SHA256: "{\"apps/desktop/src/app/library/library-page.tsx\": \"9b127880d65e3063888dc422c63f514031026d258d6f6f6c575b07fdfd1f8322\", \"apps/desktop/src/app/library/library-page.test.tsx\": \"9292cfccddfeb9868add4f08b984e1f8ed8eaf0a6e918ac8a009ebb4588be289\"}"
RECIBO: "Backup /root/cd-casca-library-q4hkfwxw; arquivo temporário histórico cd-casca-library-test.log; plugin ON, galeria aberta. Sem restart/commit."
STATUS: "APROVADO comportamento da Biblioteca; ownership do componente ROV ainda no host."
DEPENDENCIAS: "SDK registry, biblioteca nativa, HMR; nenhuma mudanca no pet."
ULTIMO_PASS: "13/13 biblioteca; 16/16 barra, 44/44 cursor."
NEXT_CURSOR: "Identificar branding e estilos exclusivos fora do plugin; preservar idioma e pet nativos; completar ownership sem alterar motor."
FIXED_POINT: "Biblioteca funcional; isolamento integral e publicacao pendentes."
~~~


## CD-CASCA-PLUGIN-20261230 — marca PT-BR pelo plugin

~~~yaml
MISSION_ID: "CD-CASCA-PLUGIN-20261230"
CHECKPOINT_ID: "HERMES-CORE"
DELTA_ID: "CASCA-BRAND-PTBR-LIFECYCLE"
FINDING_ID: "BRAND-BASE-LOCALE"
DATA_ISO: "2026-12-30T09:57:13.301969-03:00"
AGENTE: "DOT/Jarvis"
OWNER: "CentralDark Visual / Hermes i18n"
REPO: "ServerVpss/CentralDark"
BRANCH: "main (publicacao adiada)"
MAIN_SHA: "ec2e49215a28de2cd0817e1b26945e01158ef523 (ultimo checkpoint publicado)"
HEAD_SHA: "8d9c380631f040d56e35611923f278254b57de1f (dirty)"
BLOB_SHA: "da8933de5d858a4f88663c94e59288f12fec517d"
ARQUIVO: "apps/desktop/src/i18n/pt-br.messages.json; apps/desktop/src/plugins/centraldark-visual/brand-pt-br.json; apps/desktop/src/plugins/centraldark-visual/plugin.tsx; apps/desktop/src/i18n/pt-br.test.ts"
LINHA: "319 valores de marca e registro ctx.i18n.registerAppLocale"
DESCOBERTA: "Marca CentralDark persistia no nome acessivel nativo e textos OFF. Upstream MAIN tem en e outros idiomas mas nao pt-br."
HIPOTESE: "Overlay SDK pode repor exatamente textos de marca somente ON."
CAUSA: "Valores branded no catalogo base PT-BR."
BASELINE_T0: "Barra e ROV condicionados; aria-label nativo CentralDark OS."
MENOR_DELTA: "Preservar todos os identificadores e traducoes; normalizar 319 valores de marca para Hermes Agent/Desktop e guardar originais exatos em overlay do plugin."
TESTE: "30/30 Vitest pt-br + registry + plugin-i18n. Admin real OFF aria-label Hermes Desktop, ON CentralDark · OS; idioma PT-BR preservado."
RESULTADO_T1: "Marca acompanha ativacao, catalogo base sem marca. Recarga completa Vite demorou mas retornou; Gateway HTTP200."
CONTRAPROVA: "Merge native+overlay byte-equivalente em valores ao catalogo anterior; testes de disposer; AX real."
EVIDENCIA_SHA256: "{\"apps/desktop/src/i18n/pt-br.messages.json\": \"df86c2f76478697dd1227f1214046cb55f15ae9d809fa33f6319d4629e81d7ee\", \"apps/desktop/src/plugins/centraldark-visual/brand-pt-br.json\": \"787bfd9f2777848fe8cc092e27f15c07bd0c063acaf14888a6377d9679cb758d\", \"apps/desktop/src/plugins/centraldark-visual/plugin.tsx\": \"c8852f3fb373a211d5e15af8e596f4396db816f83ab6b5d9019125f244ca8e52\", \"apps/desktop/src/i18n/pt-br.test.ts\": \"8aafcee9f49ed902fdaaf1c611a1e1fa546cab563f9773faaf5cf4b8b00475b2\"}"
RECIBO: "Backup /root/cd-casca-brand-4492d9m1; arquivo temporário histórico cd-casca-brand-test.log; sem commit/restart; plugin ON."
STATUS: "APROVADO marca textual PT-BR; outros estilos e ownership ainda em reconciliacao."
DEPENDENCIAS: "SDK i18n, registry, HMR. Mascote nativo independente."
ULTIMO_PASS: "30/30 marca, 13/13 Biblioteca, 16/16 barra, 44/44 cursor."
NEXT_CURSOR: "Ajustar encaixe do Kanban na barra a pedido do CHEFE; preservar plugins oficiais e separar estilos proprios."
FIXED_POINT: "Marca textual validada; isolamento integral e publicacao pendentes."
~~~


## CD-CASCA-PLUGIN-20261230 — encaixe do Kanban

~~~yaml
MISSION_ID: "CD-CASCA-PLUGIN-20261230"
CHECKPOINT_ID: "HERMES-CORE"
DELTA_ID: "CASCA-KANBAN-RAIL-ENCAPSULATION"
FINDING_ID: "PLUGIN-SECOND-SCROLL-CUT"
DATA_ISO: "2026-12-30T09:59:33.748277-03:00"
AGENTE: "DOT/Jarvis"
OWNER: "CentralDark visual / sidebar"
REPO: "ServerVpss/CentralDark"
BRANCH: "main (publicacao adiada)"
MAIN_SHA: "ec2e49215a28de2cd0817e1b26945e01158ef523 (ultimo checkpoint publicado)"
HEAD_SHA: "8d9c380631f040d56e35611923f278254b57de1f (dirty)"
BLOB_SHA: "d11468ffb64a6447ae7898f205d415f16edde250"
ARQUIVO: "apps/desktop/src/app/chat/sidebar/simplified-global-nav.tsx; apps/desktop/src/app/chat/sidebar/simplified-plugin-pages.test.tsx"
LINHA: "rail-core, remainingPluginItems, rail-plugins"
DESCOBERTA: "Kanban ativo criava segunda area rolavel e cortava a barra CentralDark na metade."
HIPOTESE: "Uma rolagem da casca com plugins adicionais ao final preserva todos os grupos."
CAUSA: "Layout herdado da barra nativa reservava flex para grupo separado mesmo com um unico plugin."
BASELINE_T0: "Kanban aparecia no meio com espaco vazio abaixo e grupos CentralDark cortados."
MENOR_DELTA: "Somente casca ON: mover rail-plugins para fim do rail-core; manter barra oficial OFF intacta."
TESTE: "Obsidian Admin ON screenshot topo restaurado; rolagem mostrou seis grupos, Pesquisar e Kanban completo abaixo. Vitest sidebar e prefs 17/17."
RESULTADO_T1: "Kanban visivel no fim da mesma rolagem; outros plugins recebem mesmo tratamento; Hermes OFF preservado."
CONTRAPROVA: "Teste real de registro/remoção com Kanban e fallback OFF, teste oficial previamente existente continua PASS."
EVIDENCIA_SHA256: "{\"apps/desktop/src/app/chat/sidebar/simplified-global-nav.tsx\": \"77b611a33f13f1365a5e6891ae1c605a5b36eba3f93e85bdaeadf1171f456889\", \"apps/desktop/src/app/chat/sidebar/simplified-plugin-pages.test.tsx\": \"fb62ec4439627f300006a3e0b6423195fac0020bd5a84c3c9697b4d580d58cdf\"}"
RECIBO: "Backup /root/cd-casca-kanban-vkfrfon3; arquivo temporário histórico cd-casca-kanban-test.log; HMR Admin, sem commit/restart."
STATUS: "APROVADO Kanban na casca; ownership da casca ainda transitorio."
DEPENDENCIAS: "SDK sidebar.nav, renderer nativo original, CSS da casca."
ULTIMO_PASS: "Kanban visual + 17/17 sidebar; marca 30/30, ROV 13/13, cursor 44/44."
NEXT_CURSOR: "Continuar isolar ownership e estilos restantes; manter extensoes nativas independentes."
FIXED_POINT: "Kanban PASS; publicacao e isolamento integral pendentes."
~~~


## CD-CASCA-PLUGIN-20261230 — owner de marca no plugin

~~~yaml
MISSION_ID: "CD-CASCA-PLUGIN-20261230"
CHECKPOINT_ID: "HERMES-CORE"
DELTA_ID: "CASCA-BRAND-SDK-OWNERSHIP"
FINDING_ID: "SDK-CENTRALDARK-BRAND-EXPORTS"
DATA_ISO: "2026-12-30T10:03:05.520625-03:00"
AGENTE: "DOT/Jarvis"
OWNER: "CentralDark Visual / SDK Hermes"
REPO: "ServerVpss/CentralDark"
BRANCH: "main (publicacao adiada)"
MAIN_SHA: "ec2e49215a28de2cd0817e1b26945e01158ef523 (ultimo checkpoint publicado)"
HEAD_SHA: "8d9c380631f040d56e35611923f278254b57de1f (dirty)"
BLOB_SHA: "ebbab8a73a5eff059af585e66aa19d426fd10f76 (SDK upstream MAIN consultado)"
ARQUIVO: "apps/desktop/src/plugins/centraldark-visual/brand-mark.tsx; apps/desktop/src/plugins/centraldark-visual/bridge-page.tsx; apps/desktop/src/app/chat/sidebar/simplified-global-nav.tsx; apps/desktop/src/plugins/centraldark-visual/plugin.tsx; apps/desktop/src/sdk/index.ts; apps/desktop/src/plugins/centraldark-visual/README.md; origem removida apps/desktop/src/components/centraldark-brand-mark.tsx"
LINHA: "BrandMark, bundledPtBrMessages; imports do plugin"
DESCOBERTA: "SDK oficial MAIN nao exporta BrandMark CentralDark nem bundledPtBrMessages; consumidores locais exclusivos da casca."
HIPOTESE: "Mover SVG para owner do plugin e confiar no catalogo integral nativo + overlay."
CAUSA: "Dois exports proprios introduzidos no SDK host."
BASELINE_T0: "Visual ON/OFF funcional, SDK ainda exportava marca e catalogo dedicado."
MENOR_DELTA: "Mover SVG sem alterar geometria, usar cn SDK existente; remover dois exports exclusivos e spread redundante; preservar texto original por overlay."
TESTE: "Vitest 4 suites 32/32 (sidebar, pt-br, native visual rest, system stats). Admin HMR visual sidebar, rolagem e Kanban mantidos."
RESULTADO_T1: "SDK sem exports proprios de marca; owner do SVG no plugin; pt-BR nativo continua."
CONTRAPROVA: "Busca consumidores SDK na fonte e plugins instalados; referencia upstream MAIN; screenshots de barra, testes Bridge/system-stats."
EVIDENCIA_SHA256: "{\"apps/desktop/src/plugins/centraldark-visual/brand-mark.tsx\": \"d4a8795524b4c2b66f47ecc8b52a85636cfa2f86fd97f3a695d15cba83c6af86\", \"apps/desktop/src/plugins/centraldark-visual/bridge-page.tsx\": \"76108a2c7e8a28bbfb036c0f81895e71d138fbdc1476d7000172305fc4cc24b7\", \"apps/desktop/src/app/chat/sidebar/simplified-global-nav.tsx\": \"a1b5954613d742fbe904cf1845807b213ef54910e514b261ded27483a8524910\", \"apps/desktop/src/plugins/centraldark-visual/plugin.tsx\": \"a9c3749dc9145cff945e85b4c49b4e362fbdcb6d3c89a2f4c961073f16510870\", \"apps/desktop/src/sdk/index.ts\": \"885070e13b3392d7eba299f96a7f3e17959fd3dde7a9eae212c63d4c557f73f1\", \"apps/desktop/src/plugins/centraldark-visual/README.md\": \"f19c11f9f401de93b555e8af06d2e9c51e17613f5a26fb9f7c352bb3dbb31043\"}"
RECIBO: "Backup /root/cd-casca-owner-brand-ysdic3zr; arquivo temporário histórico cd-casca-owner-brand-test.log; sem commit/restart."
STATUS: "APROVADO recorte de brand exports; prova real Sala de Controle completa ainda a fazer."
DEPENDENCIAS: "SDK cn/i18n, registro, HMR; nada no pet."
ULTIMO_PASS: "32/32 testes, barra visual intacta; checkpoints anteriores preservados."
NEXT_CURSOR: "Isolar renderer da barra e Biblioteca onde houver contrato nativo; settings pelo SDK; adapters de caption/stats e tema ainda no host."
FIXED_POINT: "Nao declarado integral; manter progresso incremental."
~~~


## CD-CASCA-PLUGIN-20261230 — configurações nativas e Ragnarok

~~~yaml
MISSION_ID: "CD-CASCA-PLUGIN-20261230"
CHECKPOINT_ID: "HERMES-CORE"
DELTA_ID: "CASCA-SETTINGS-RAGNAROK"
FINDING_ID: "PLUGIN-SETTINGS-NATIVE-GEAR"
DATA_ISO: "2026-12-30T10:04:56.645542-03:00"
AGENTE: "DOT/Jarvis"
OWNER: "CentralDark Visual / preferencias do plugin"
REPO: "ServerVpss/CentralDark"
BRANCH: "main (publicacao adiada)"
MAIN_SHA: "ec2e49215a28de2cd0817e1b26945e01158ef523 (ultimo checkpoint publicado)"
HEAD_SHA: "8d9c380631f040d56e35611923f278254b57de1f (dirty)"
BLOB_SHA: "a73e151c037e630fb39dcc045601d7cc53fab616"
ARQUIVO: "apps/desktop/src/plugins/centraldark-visual/plugin.tsx; apps/desktop/src/plugins/centraldark-visual/visual-settings.tsx; apps/desktop/src/plugins/centraldark-visual/visual-settings.test.tsx"
LINHA: "ctx.registerSettingsPage, ctx.storage, VisualCursor"
DESCOBERTA: "Market mostra engrenagem nativa no pop-up quando plugin registra propria pagina."
HIPOTESE: "Preferencia scoped do cursor pode ser aplicada via mesma contribution, sem mudar motor ou pet."
CAUSA: "Plugin antigo nao apresentava configuracoes proprias."
BASELINE_T0: "Cursor seguia somente interruptor geral da casca."
MENOR_DELTA: "Registrar pagina nativa, switch Ragnarok e preferencia ctx.storage; render cursor depende de plugin ativo e preferencia."
TESTE: "Admin real pop-up do plugin exibiu engrenagem, abriu Configuracoes > Plugins > CentralDark, Cursor ON/OFF/ON com casca mantida; Vitest 17/17."
RESULTADO_T1: "Cursor independente dentro do plugin; estado final ON. Configuracoes futuras podem usar mesmo owner."
CONTRAPROVA: "Teste de armazenamento, remount com preferencia OFF e retorno ON, settings disposer nativo; cursor nativo observavel no OFF."
EVIDENCIA_SHA256: "{\"apps/desktop/src/plugins/centraldark-visual/plugin.tsx\": \"a6704b9b8523df0197fcdbc4123a6a2f1f378d1e0ceec7aed5eb020c4d9e88b6\", \"apps/desktop/src/plugins/centraldark-visual/visual-settings.tsx\": \"8940cdc04d5b3a6024d8c96a5528875005bdf11aa945c9382105f082304c2204\", \"apps/desktop/src/plugins/centraldark-visual/visual-settings.test.tsx\": \"075537d3f61e1ba233273a0e4c4a103d2c1034c5df360a52be4d2abd9f304dd3\"}"
RECIBO: "Backup /root/cd-casca-settings-if7v_7_d; arquivo temporário histórico cd-casca-settings-test.log; Admin real; sem commit/restart."
STATUS: "APROVADO ajustes e cursor pelo SDK; demais acoplamentos host pendentes."
DEPENDENCIAS: "SDK registerSettingsPage, plugin scoped storage, Switch, React useSyncExternalStore; pet nativo intocado."
ULTIMO_PASS: "17/17 settings, visual ON/OFF/ON."
NEXT_CURSOR: "Isolar restante da casca, sem inventar novo SDK nem alterar motor."
FIXED_POINT: "Settings PASS; preservacao integral ainda nao demonstrada."
~~~


## CD-CASCA-PLUGIN-20261230 — bancada oficial limpa (candidato)

~~~yaml
MISSION_ID: "CD-CASCA-PLUGIN-20261230"
CHECKPOINT_ID: "HERMES-CORE"
DELTA_ID: "CASCA-UPSTREAM-CLEAN-CANDIDATE"
FINDING_ID: "OFFICIAL-BASE-DEC30-CLEAN"
DATA_ISO: "2026-12-30T10:36:02.419689-03:00"
AGENTE: "DOT/Jarvis"
OWNER: "CentralDark Visual / Hermes oficial candidato"
REPO: "NousResearch/hermes-agent; ServerVpss/CentralDark"
BRANCH: "Upstream main em checkout isolado; MAIN CentralDark sem publicacao"
MAIN_SHA: "ec2e49215a28de2cd0817e1b26945e01158ef523 (CentralDark canonical MAIN consultada)"
HEAD_SHA: "4596b6bd3a1c8cf4a8da0d7a66d4fb112394d178"
BLOB_SHA: "ebbab8a73a5eff059af585e66aa19d426fd10f76 (SDK upstream consultado)"
ARQUIVO: "apps/desktop/src/plugins/centraldark-visual; apps/desktop/public/centraldark-visual; backend do plugin; checkpoint HERMES-CORE.md"
LINHA: "Plugin register; adaptadores SDK oficiais; grupo/ROV; readStats por ctx.rest; roster nativo"
DESCOBERTA: "CHEFE autorizou baixar MAIN Hermes limpa, testar plugin isoladamente e somente promover se funcionar. Nove exports proprios inexistentes no SDK; React Flow apenas plugin. SDK sidebar.nav oferece linhas/rotas, nao substituicao/flyout de barra."
HIPOTESE: "Preservar base oficial sem arquivos rastreados alterados; adaptar somente plugin por SDK e backend read-only autorizado no ambiente descartavel."
CAUSA: "Implementacao anterior dependia de exports e renderer especificos do fork; telemetria injetada em host."
BASELINE_T0: "VPS Admin producao 8d9c380631f040d56e35611923f278254b57de1f dirty, checkpoint com todos deltas aprovados; producao HTTP200."
MENOR_DELTA: "Clone oficial limpo isolado; plugin/assets; pnpm 12.15.0, React Flow 12.12.1 com dependencias do plugin; ROV e textos localizados pelo plugin; seis grupos via rotas SDK; API read-only get_system_stats encapsulada no backend do plugin; roster via subagent.roster ou subagent.list com owner local."
TESTE: "Build webapp PASS; instância isolada HERMES_HOME proprio loopback 9120; browser real OFF remove CentralDark/cursor e deixa Hermes; ON seis grupos/cursor; Sala stats HTTP200 e resposta real; Revisao Noturna Resumo da Noite; ROV 20 cards; Organograma informou roster real vazio (0), sem simular; 12/12 testes focais anteriores e teste roster revisado 3/3 PASS (12/12 suite anterior, 3/3 delta; 13 testes unicos)."
RESULTADO_T1: "Base limpa com git diff --quiet; plugin funcional na bancada, producao intocada. Grupos abrem paginas SDK em vez de flyout, sem alteração da barra nativa. Pulsos por admissao nativa e pausa por pane retida/progresso/todos ainda sem equivalencia demonstrada."
CONTRAPROVA: "Git upstream head verificado; screenshots em .test-home/candidate-final-*.png; UI real sem pageerrors; health producao 200; rotas em loopback sem publicar credenciais ou dados reais."
EVIDENCIA_SHA256: "{\"plugin_and_assets_manifest\": \"f8f2edd83d34f7c74dc92e38d024de8fec8c7fc399fcc26f3fb2089e8534bd54\", \"plugin_files\": 103, \"dist_index\": \"62e7b1dd470d3d4e156a6b85ab2b321f65aeab5d42741d7960e2a7fb3f301691\", \"build_log\": \"2ea3a2b1cab178aefdb1e91d9a5517b6fd04e9d861ffac99c1fd4192ad26b825\"}"
RECIBO: "/var/lib/hermes-native/upstream-candidate.f373H4K3; logs arquivo temporário histórico cd-upstream-plugin-final-tests.log, arquivo temporário histórico cd-upstream-roster-tests.log e arquivo temporário histórico cd-upstream-isolated-gateway.log. Não publicar .test-home nem .build, preservar dados reais e checkpoint."
STATUS: "APROVADO base limpa/build e recursos verificados; PENDENTE equivalencia visual flyout e pulsos aceitos/goal/todos/pausa pane. Sem publicacao ou troca producao."
DEPENDENCIAS: "SDK oficial sidebar.nav/routes/registerSettingsPage/ctx.rest/host.request; backend plugin consentido isoladamente; React Flow 12.12.1 lock proprio; auth nativo loopback."
ULTIMO_PASS: "Build 4596b6bd, UI ON/OFF/ON; stats200, 6 grupos, Dream, ROV20, roster zero real."
NEXT_CURSOR: "Aguardar aceite da diferença de navegação/organograma ou completar paridade. Se promover, main fast-forward em lote com somente base oficial+plugin e Core/documentos preservados, validar migração Admin Caddy/HMR/auth/dados em ambiente autorizado."
FIXED_POINT: "PENDENTE, candidato comprovado parcialmente; não promover até aceite integral."
~~~


## CD-CASCA-PLUGIN-20261230 — extensao externa em base oficial limpa

~~~yaml
MISSION_ID: "CD-CASCA-PLUGIN-20261230"
CHECKPOINT_ID: "HERMES-CORE"
DELTA_ID: "CASCA-DISK-PLUGIN-CLEAN-PASS"
FINDING_ID: "OFFICIAL-DESKTOP-PLUGIN-BROWSER-PASS"
DATA_ISO: "2026-12-30T10:54:09.742668-03:00"
AGENTE: "DOT/Jarvis"
OWNER: "CentralDark Visual / Hermes official plugin SDK"
REPO: "NousResearch/hermes-agent; ServerVpss/CentralDark"
BRANCH: "Upstream main isolada; CentralDark MAIN sem publicacao"
MAIN_SHA: "ec2e49215a28de2cd0817e1b26945e01158ef523 (ultima MAIN consultada)"
HEAD_SHA: "4596b6bd3a1c8cf4a8da0d7a66d4fb112394d178"
BLOB_SHA: "7833f2cb2e478b230989d6b9d71dd9511471e52b2b4d256f43f922f3b478fbbd"
ARQUIVO: "/var/lib/hermes-native/upstream-candidate.f373H4K3/.plugin-package/package/desktop/plugin.js; backend dashboard plugin; checkpoint HERMES-CORE.md"
LINHA: "Build ESM; native SDK; browser desktop-plugin loader; plugin register/dispose"
DESCOBERTA: "A casca funciona como extensao externa em base oficial SEM a pasta de plugin compilada no host. O SDK nao exige alterar codigo oficial."
HIPOTESE: "Bundle ESM unico, dependencias privadas e CSS com cleanup; host React e SDK externos."
CAUSA: "Fork antigo exigia exports privados e arquivos rastreados alterados."
BASELINE_T0: "Candidato bundled aprovado parcialmente; producao anterior preservada."
MENOR_DELTA: "Esbuild raw assets + CSS injetado no register, onDispose; imports externos somente SDK e React; build oficial sem arquivos CentralDark."
TESTE: "17/17 focais (4 arquivos); build oficial limpo; navegador real OFF/ON, 6 grupos, cursor, Sala HTTP200, Resumo da Noite, ROV20, organograma com roster vazio sem erro."
RESULTADO_T1: "Plugin de disco 1883348 bytes; nenhuma mudanca rastreada na base upstream; UI lista nativa OFF e extensao ON."
CONTRAPROVA: "git diff --quiet; resultado browser sem pageerrors; producao HTTP200. Eventos ativos de provedor nao exercitados; grupos em paginas nativas em vez de flyout antigo."
EVIDENCIA_SHA256: "{\"desktop_bundle\": \"7833f2cb2e478b230989d6b9d71dd9511471e52b2b4d256f43f922f3b478fbbd\", \"browser_proof\": \"c0a0dbd8ab298c34dae7fd0a5707e681ca9e4636c99a87d9a1380c9c58edbd5f\", \"parity_tests\": \"5c5774302ff6118768426a6941d41be8c330e6c420a1e86d78b41a786ca20422\"}"
RECIBO: "/var/lib/hermes-native/upstream-candidate.f373H4K3; arquivo temporário histórico cd-upstream-pristine-web-build.log; arquivo temporário histórico cd-upstream-disk-browser-proof.log; arquivo temporário histórico cd-upstream-parity-tests.log"
STATUS: "APROVADO isolamento do plugin externo, 17 testes e UI real; PENDENTE equivalencia de menu flyout, eventos reais de provedor e migracao/publicacao."
DEPENDENCIAS: "SDK nativo, React host, React Flow 12.12.1 empacotado, backend read-only; HERMES_HOME isolado, loopback 9120."
ULTIMO_PASS: "Plugin externo OFF/ON, 6 grupos, Sala stats 200, Dream, ROV20, Organograma; build sem alterar base."
NEXT_CURSOR: "Empacotar backend+desktop pelo formato nativo, verificar compatibilidade do runtime e rotas de producao; publicar somente candidato comprovado em lote."
FIXED_POINT: "PENDENTE migracao final; producao intacta."
~~~


## CD-CASCA-PLUGIN-20261230 — pacote misto nativo

~~~yaml
MISSION_ID: "CD-CASCA-PLUGIN-20261230"
CHECKPOINT_ID: "HERMES-CORE"
DELTA_ID: "CASCA-UNIFIED-PACKAGE-NATIVE"
FINDING_ID: "NATIVE-UNIFIED-PLUGIN-ON-OFF-ON"
DATA_ISO: "2026-12-30T11:01:27-03:00"
AGENTE: "DOT/Jarvis"
OWNER: "CentralDark Visual"
REPO: "ServerVpss/CentralDark; NousResearch/hermes-agent"
BRANCH: "Candidato MAIN unico ainda nao publicado"
MAIN_SHA: "ec2e49215a28de2cd0817e1b26945e01158ef523"
HEAD_SHA: "4596b6bd3a1c8cf4a8da0d7a66d4fb112394d178"
BLOB_SHA: "7833f2cb2e478b230989d6b9d71dd9511471e52b2b4d256f43f922f3b478fbbd"
ARQUIVO: "CentralDark-Core/apps/modulos/HERMES-CORE/plugins/centraldark-visual/package/desktop/plugin.js; package/dashboard/plugin_api.py; package/plugin.yaml"
LINHA: "SDK register/dispose; loader oficial; reconcile_desktop_halves_report; plugin nativo register sem tools"
DESCOBERTA: "Pacote misto agent+desktop reconhecido pelo instalador nativo; switch unificado liga/desliga casca."
HIPOTESE: "Uma extensao externa mantem motor e barra oficiais sem modificacoes."
CAUSA: "Casca anterior importava APIs privadas, incluia CSS e componentes no host e usava rota HMR proprio."
BASELINE_T0: "Producao 8d9c3806 ativa, Admin Caddy/Vite custom; teste isolado anterior PASS."
MENOR_DELTA: "Plugin ESM 1883348 bytes, CSS scoped/dispose, backend somente leitura, manifesto e register sem ferramentas."
TESTE: "detect_components agent=true desktop=true; reconcile refused=[]; navegador real pacote OFF (0 menus, 0 styles, cursor false), ON (6 grupos, cursor true); telemetria HTTP200; Dream; ROV20; Organograma; 17 testes."
RESULTADO_T1: "Base oficial rastreada intacta. Switch nativo e pacote independente comprovados. Grupos abrem paginas de menu, nao flyouts customizados."
CONTRAPROVA: "Base 4596b6bd; custom plugin ausente de apps/desktop/src/plugins; pacote externo; producao HTTP200; nenhum provider real iniciado na bancada."
EVIDENCIA_SHA256: "Bundle 7833f2cb2e478b230989d6b9d71dd9511471e52b2b4d256f43f922f3b478fbbd; testes 5c5774302ff6118768426a6941d41be8c330e6c420a1e86d78b41a786ca20422; browser disk c0a0dbd8ab298c34dae7fd0a5707e681ca9e4636c99a87d9a1380c9c58edbd5f"
RECIBO: "VPS bancada temporaria, arquivo temporário histórico cd-upstream-unified-browser-proof.log; pacote tar SHA256 89ee24eec7466cd5b82d2452f360ae611251cf3588acbc642c42224a056a87fc."
STATUS: "APROVADO plugin independente e UI testada; PENDENTE upgrade runtime, paridade flyout, HMR browser e atualizador automatico antigo."
DEPENDENCIAS: "Node 26.15.1; pnpm 12.15.0; esbuild 0.28.2; React host; React Flow 12.12.1; SDK oficial; backend FastAPI nativo."
ULTIMO_PASS: "OFF/ON unificado, seis grupos, cursor, stats HTTP200, Dream, ROV20, Organograma."
NEXT_CURSOR: "Validar a migracao com os limites de navegacao e recarga e preservar as rotinas; publicar MAIN em lote somente apos aceite/contraprova."
FIXED_POINT: "PENDENTE producao e publicacao."
~~~


## CD-CASCA-PLUGIN-20261230 — persistencia nativa e metricas reais

~~~yaml
MISSION_ID: "CD-CASCA-PLUGIN-20261230"
CHECKPOINT_ID: "HERMES-CORE"
DELTA_ID: "CASCA-DISK-PACKAGE-RESTART-PASS"
FINDING_ID: "RESTART-PACKAGE-STATS-REAL"
DATA_ISO: "2026-12-30T11:11:22.188772-03:00"
AGENTE: "DOT/Jarvis"
OWNER: "CentralDark Visual / pacote nativo"
REPO: "ServerVpss/CentralDark; NousResearch/hermes-agent"
BRANCH: "Candidato isolado; MAIN ainda ec2e4921"
MAIN_SHA: "ec2e49215a28de2cd0817e1b26945e01158ef523"
HEAD_SHA: "4596b6bd3a1c8cf4a8da0d7a66d4fb112394d178"
BLOB_SHA: "7833f2cb2e478b230989d6b9d71dd9511471e52b2b4d256f43f922f3b478fbbd"
ARQUIVO: "CentralDark-Core/apps/modulos/HERMES-CORE/plugins/centraldark-visual/package/desktop/plugin.js (candidato); checkpoint"
LINHA: "Browser plugin loader + backend stats HTTP"
DESCOBERTA: "Depois do reinicio da bancada, pacote unificado continua funcional e metricas reais chegam ao navegador."
HIPOTESE: "Instalacao persistente sem patch no Hermes e controle nativo sobre a casca."
CAUSA: "Antes, casca dependia de fontes internas da base; agora plugin instalado no HERMES_HOME."
BASELINE_T0: "17 testes, pacote externo passou OFF/ON antes de reinicio; producao anterior preservada."
MENOR_DELTA: "Reiniciar apenas Gateway isolado; testar mesmos botoes e resposta da API; sem alteracao de fonte."
TESTE: "OFF: nav0, oficial1, styles0, cursor false; ON: 6 grupos, cursor true, erros []; stats HTTP200 CPU/RAM/disco/uptime reais; Dream e ROV20."
RESULTADO_T1: "Persistencia e dados reais PASS na bancada oficial."
CONTRAPROVA: "git diff --quiet; pacote 7833f2cb; rota autenticada de teste; Admin producao seguiu HTTP200."
EVIDENCIA_SHA256: "3eb74c389214cd19a3ef5a75ae971894a917fec099c517c61a8b5a6422fcd94b"
RECIBO: "arquivo temporário histórico cd-upstream-unified-restart-proof.log; candidato Git tree c03c311ce2ecb88373d6a46f888a06bb689970b1, local 0e5d858beced50d47965f7d53b1ab2c15fb5ba0a (nao publicado)."
STATUS: "APROVADO persistencia e dados reais; PENDENTE migracao final: menus nativos diferem do flyout; Vite customizado e workflow parcial precisam conciliacao."
DEPENDENCIAS: "SDK nativo, backend read-only, loader unificado; webapp loopback 9120, sem credenciais ou plataformas da producao."
ULTIMO_PASS: "Restart + OFF/ON + stats real + Dream + ROV20; 17/17 focais."
NEXT_CURSOR: "Definir conciliacao de HMR, menus e rotina de upstream antes de publicar e fazer cutover."
FIXED_POINT: "PENDENTE publicacao e producao, bancada PASS."
~~~

## CD-CASCA-PLUGIN-20261230 - implantacao oficial comprovada

~~~yaml
MISSION_ID: "CD-CASCA-PLUGIN-20261230"
CHECKPOINT_ID: "HERMES-CORE"
DELTA_ID: "CASCA-OFFICIAL-PRODUCTION-PASS"
FINDING_ID: "OFFICIAL-CORE-PLUGIN-NATIVE-ADMIN-PRODUCTION"
DATA_ISO: "2026-12-30T13:26:21-03:00"
AGENTE: "DOT/Jarvis"
OWNER: "CentralDark Visual + infra Hermes"
REPO: "ServerVpss/CentralDark; NousResearch/hermes-agent"
BRANCH: "MAIN direta autorizada, lote unico"
MAIN_SHA: "ec2e49215a28de2cd0817e1b26945e01158ef523"
HEAD_SHA: "4596b6bd3a1c8cf4a8da0d7a66d4fb112394d178"
BLOB_SHA: "7833f2cb2e478b230989d6b9d71dd9511471e52b2b4d256f43f922f3b478fbbd"
ARQUIVO: "CentralDark-Core/apps/modulos/HERMES-CORE/plugins/centraldark-visual/; CentralDark-Core/infra/caddy/admin.Caddyfile; CentralDark-Core/infra/systemd/hermes-native.service.d/92-official-release.conf"
LINHA: "SDK register/dispose; native Market; native Reload desktop plugins; Caddy handle estatico oficial; systemd ExecStart/ExecStop"
DESCOBERTA: "A base limpa funciona com pacote nativo independente; CHEFE aceitou paginas de grupo do SDK e recarga nativa."
HIPOTESE: "Separar a Casca permite trocar a base sem editar o motor; o teste da nova versao continua indispensavel."
CAUSA: "Integracao anterior modificava host, barra, bootstrap e HMR; substituida por pacote externo."
BASELINE_T0: "Base 8d9c3806, HMR :5174, Caddy :2087; credencial Nous Portal revogada antes da troca; Grafo Vivo 525 preexistente."
MENOR_DELTA: "Snapshot oficial intacto, plugin nativo, Core e rotinas proprias preservados; caminho estavel, dados existentes, remover somente a rota/unidade HMR. Primeiro corte HTTP PASS reverteu por CRLF no ultimo trap; normalizacao LF e segundo corte PASS."
TESTE: "17/17; OFF/ON/restart bancada; Reload desktop plugins alterou titulo e restaurou artefato; producao /health /api/status /login 200 e 3 rotas protegidas 401; Obsidian client/backend vgit.4596b6b, Sala telemetria real, Revisao Noturna, conversa existente, Market ON/OFF/ON e seis grupos."
RESULTADO_T1: "Hermes oficial e Casca independente implantados; gateway, webapp e Caddy ativos, HMR ausente. Config somente plugins mudou; Webapp identica."
CONTRAPROVA: "Hash dos dois bundles instalados identico ao candidato; configs Caddy/systemd iguais ao repo; no OFF barra oficial/Kanban e sem cursor; ON seis grupos/cursor. Sessao Admin anterior permaneceu autenticada."
EVIDENCIA_SHA256: "Reload 6f83af05ccc6fe4af14474d2d8dc34f77c48d28af3c385d4c71c72cfc5a2c4b0; corte cdab4fac9aef6e9a38186bcef7be35ef12facc125fa6099972eadc7018c296f7; Caddy 4a108a8fc66e36e589fe957cc98f06db17c52d8836cab319c16f858cb050d2d8; systemd 72294b7c0a91da43fb8acf7817ec6af2edca203ecbed2aa256bf93400a652EB1"
RECIBO: "VPS arquivo temporário histórico cd-official-cutover-final-proof.log; arquivo temporário histórico cd-upstream-native-reload-proof.log; Obsidian Casa 30/12 13h29 Bahia; recuperacao /var/lib/hermes-native/rollback-casca-20261230-final."
STATUS: "APROVADO runtime e interface; publicacao e readback da MAIN sao a etapa seguinte. Inferencia real nao exercitada; credencial Nous e Grafo 525 preexistentes."
DEPENDENCIAS: "Python 3.14.9, Node 26.15.1, pnpm 12.15.0, esbuild 0.28.2, React Flow 12.12.1, SDK oficial; HERMES_HOME preservado; Caddy 2087 -> 9119, 8642, 9102."
ULTIMO_PASS: "Obsidian real ON/OFF/ON e sessao existente; HTTP200/401; config e hashes conferidos."
NEXT_CURSOR: "Publicar lote unico na MAIN e reler commit; adotar a mesma revisao no checkout runtime. Atualizacoes futuras oficiais por novo candidato validado."
FIXED_POINT: "PENDENTE readback da MAIN e acompanhamento dos gates de publicacao."
~~~

## CD-CASCA-PLUGIN-20261230 - lockfile de CI do fork

~~~yaml
MISSION_ID: "CD-CASCA-PLUGIN-20261230"
CHECKPOINT_ID: "HERMES-CORE"
DELTA_ID: "CASCA-OFFICIAL-ACTIONS-LOCK"
FINDING_ID: "GITHUB-ACTIONS-LOCK-COVERAGE"
DATA_ISO: "2026-12-30T13:34:14-03:00"
AGENTE: "DOT/Jarvis"
OWNER: "GitHub Actions do fork CentralDark"
REPO: "ServerVpss/CentralDark"
BRANCH: "MAIN direta autorizada"
MAIN_SHA: "8e3dabefe9fbd18cd20862e4022fe5b45752cc1d"
HEAD_SHA: "8e3dabefe9fbd18cd20862e4022fe5b45752cc1d"
BLOB_SHA: "e5da19463a876ce4a5ac8aa37d635893a1bbe685f0da63a123b82afe6438434d"
ARQUIVO: ".github/workflows/actions.lock; 50 workflows e .github/actions/setup-pm/action.yml"
LINHA: "uses: ./.github/actions/... -> uses: $/.github/actions/..."
DESCOBERTA: "GitHub do fork exige lockfile mesmo que upstream oficial nao o inclua. CI 52791635545 startup_failure, zero jobs."
HIPOTESE: "Gerar lockfile oficial e fixar local actions transitivas permite iniciar CI sem mudar motor."
CAUSA: "Workflow is not in the repository's lockfile. Run gh actions-lock."
BASELINE_T0: "MAIN 8e3dabef e runtime aprovados, 11 workflows startup_failure; lockfile anterior ausente."
MENOR_DELTA: "gh actions-lock v0.5.1 --migrate-local-actions; uma referencia transitiva setup-pm conforme diagnostico; 159 linhas mudam somente sintaxe de apontamento de action local, preservando os mesmos alvos."
TESTE: "Gerador exit0 valid=true; verify-local exit0 valid=true; contraprova por diff de todas 51 YAML, zero alteracao fora de uses local."
RESULTADO_T1: "Lock completo gerado; core e plugin sem mudanca."
CONTRAPROVA: "Nenhuma versao, comando, trigger, runner, gate ou permissao alterada; warnings upstream mantidos; novo CI precisa iniciar."
EVIDENCIA_SHA256: "e5da19463a876ce4a5ac8aa37d635893a1bbe685f0da63a123b82afe6438434d"
RECIBO: "https://github.com/ServerVpss/CentralDark/actions/runs/52791635545; gh actions-lock verify-local valid=true."
STATUS: "APROVADO geracao e cobertura local; CI remoto pendente."
DEPENDENCIAS: "GitHub lockfile enforcement e gh-actions-lock v0.5.1."
ULTIMO_PASS: "Obsidian runtime e MAIN inicial 8e3dabef; lockfile corrigido fora do motor."
NEXT_CURSOR: "Publicar correcao de CI em commit separado inevitavel apos o lote aprovado; conferir run novo e readback."
FIXED_POINT: "PENDENTE CI remoto."
~~~

## CD-CASCA-PLUGIN-20261230 - runner do fork CentralDark

~~~yaml
MISSION_ID: "CD-CASCA-PLUGIN-20261230"
CHECKPOINT_ID: "HERMES-CORE"
DELTA_ID: "CASCA-CI-NATIVE-RUNNERS"
FINDING_ID: "BLACKSMITH-NOT-INSTALLED"
DATA_ISO: "2026-12-30T14:43:28-03:00"
AGENTE: "DOT/Jarvis"
OWNER: "GitHub Actions do fork CentralDark"
REPO: "ServerVpss/CentralDark"
BRANCH: "MAIN direta autorizada"
MAIN_SHA: "ba5fb43a6eef45bea2e5239135dab3d477220759"
HEAD_SHA: "ba5fb43a6eef45bea2e5239135dab3d477220759"
BLOB_SHA: "d93d05e5045d58f3e3e3f0b398f7c1c5e16646ba71b3f8303b8a92866249c42a"
ARQUIVO: ".github/workflows/; tests/ci/docker_preview/test_preview_workflow.py"
LINHA: "runs-on, matrix.runner, uses, cache-key Blacksmith"
DESCOBERTA: "Seis jobs iniciais em fila desde 13h34 Bahia, runner_id=0 e labels Blacksmith."
HIPOTESE: "Runner GitHub nativo anterior elimina dependencia de fornecedor ausente."
CAUSA: "Blacksmith nao instalado; nenhum runner com labels exigidos. Actions habilitado. Runner Contabo online mas nao tem os labels, nem e substituto para builds publicos."
BASELINE_T0: "CI 52792913047, Docker 52792912967, Nix 52792912744, Termux 52792912912 em fila. Jobs antigos 163258289314, 163243814784 e 163249328223 aprovaram ubuntu-24.04."
MENOR_DELTA: "Restaurar labels GitHub nativos por plataforma/arquitetura; checkout, Buildx e build-push nos pins anteriores; retirar tres cache-key exclusivos; lockfile regenerado. Preservar grafo, comandos, gates, permissoes e isolamento."
TESTE: "66 YAML comparados estruturalmente, 61 modificados somente nos deltas permitidos; zero Blacksmith em runner/uses; gh actions-lock generate e verify-local valid=true; teste focal 3 PASS / 256 nao selecionados."
RESULTADO_T1: "Candidato sem dependencia Blacksmith, sem mudanca no motor ou na Casca; fila nova ainda nao comprovada."
CONTRAPROVA: "Comparacao estrutural a partir de ba5fb43a; mesmo contrato de checkout protegido e pin imutavel; jobs equivalentes anteriores comprovaram runner GitHub."
EVIDENCIA_SHA256: "actions.lock d93d05e5045d58f3e3e3f0b398f7c1c5e16646ba71b3f8303b8a92866249c42a"
RECIBO: "https://github.com/ServerVpss/CentralDark/actions/runs/52792913047 e https://github.com/ServerVpss/CentralDark/actions/runs/52743933483"
STATUS: "APROVADO causa/configuracao e testes focais; PENDENTE inicio e resultado do CI remoto."
DEPENDENCIAS: "Runners GitHub publicos nativos, gh-actions-lock; sem Blacksmith, sem novo agente/runner pago."
ULTIMO_PASS: "Admin e Casca comprovados em ba5fb43a; comparacao estrutural + testes focais 3/3."
NEXT_CURSOR: "Publicar somente delta CI, verificar novo job com GitHub runner atribuido; nao repetir/cancelar runs sem avaliar escopo e nao reiniciar Hermes."
FIXED_POINT: "PENDENTE CI remoto."
~~~

## CD-CASCA-PLUGIN-20261230 - atalho órfão no pacote de Actions

~~~yaml
MISSION_ID: "CD-CASCA-PLUGIN-20261230"
CHECKPOINT_ID: "HERMES-CORE"
DELTA_ID: "CASCA-CI-ORPHAN-LINK"
FINDING_ID: "ACTION-ARCHIVE-DANGLING-SYMLINK"
DATA_ISO: "2026-12-30T14:50:58-03:00"
AGENTE: "DOT/Jarvis"
OWNER: "GitHub Actions e documentação CentralDark"
REPO: "ServerVpss/CentralDark"
BRANCH: "MAIN direta autorizada"
MAIN_SHA: "8ef9928299dc1c5440909c2ecc6226286d7729ca"
HEAD_SHA: "8ef9928299dc1c5440909c2ecc6226286d7729ca"
BLOB_SHA: "949a29f150579fed484035dc172f7cb692f655d6"
ARQUIVO: "CentralDark-Core/docs/CLAUDE.md"
LINHA: "mode 120000, alvo ../CLAUDE.md"
DESCOBERTA: "Runners GitHub iniciaram; Termux, Docker e Nix falharam no setup antes dos testes. O tar da ação local fixada inclui toda a árvore e IOUtil.CopyDirectory falhou no symlink."
HIPOTESE: "Remover somente o link sem alvo permite extrair a árvore sem restaurar legado."
CAUSA: "CentralDark-Core/CLAUDE.md inexistente tanto na revisão anterior quanto na atual."
BASELINE_T0: "MAIN 8ef99282, 10 symlinks: um órfão e nove destinos existentes."
MENOR_DELTA: "Remover exclusivamente o atalho mode 120000 de docs/CLAUDE.md, preservar AGENTS.md, outros links, conteúdo do motor e Casca; registrar a causa."
TESTE: "Árvore Git completa não truncada, dez alvos resolvidos; busca GitHub pelo caminho exato sem referências; antes/depois inventário com os nove restantes preservados."
RESULTADO_T1: "Candidato sem o único link órfão; aguarda nova preparação do runner."
CONTRAPROVA: "Sem alteração de lockfile, runner, gate, ação local, motor, docs AGENTS ou plugin."
EVIDENCIA_SHA256: "Git blob do link 949a29f150579fed484035dc172f7cb692f655d6; erro literal no job 163454600077, repetido em 163454600633."
RECIBO: "https://github.com/ServerVpss/CentralDark/actions/runs/52805802253/job/163454600077"
STATUS: "APROVADO causa, autorização de remoção e verificação de árvore candidata; PENDENTE novo CI remoto."
DEPENDENCIAS: "GitHub-hosted runners, local actions com $/ e lockfile; caminho docs/AGENTS.md existente."
ULTIMO_PASS: "Runners GitHub atribuídos, Archive pinned PM inputs SUCCESS, Admin saudável."
NEXT_CURSOR: "Publicar somente o atalho e documentação do delta; acompanhar nova preparação, não repetir alteração caso surja outra causa."
FIXED_POINT: "PENDENTE CI remoto."
~~~

## CD-CASCA-PLUGIN-20261230 - testes de Actions no fork

~~~yaml
MISSION_ID: "CD-CASCA-PLUGIN-20261230"
CHECKPOINT_ID: "HERMES-CORE"
DELTA_ID: "CASCA-CI-TEST-CONTRACT-PARITY"
FINDING_ID: "PINNED-LOCAL-ACTION-CONTRACT"
DATA_ISO: "2026-12-30T15:30:47-03:00"
AGENTE: "DOT/Jarvis"
OWNER: "GitHub Actions e testes do fork CentralDark"
REPO: "ServerVpss/CentralDark"
BRANCH: "MAIN direta autorizada pelo CHEFE"
MAIN_SHA: "eb782c8e258c6d6dc509b5c9bac8edaef9bf76dd"
HEAD_SHA: "eb782c8e258c6d6dc509b5c9bac8edaef9bf76dd"
BLOB_SHA: "cfaa1dc1f58d5fe075e7d3895d26686e466ca0c7213901830b4a13b612fbe944 (SHA256 do patch testado)"
ARQUIVO: "tests-js/setup-pm-cache.test.mjs; nove arquivos em tests/ci/"
LINHA: "11 referências de ações locais; bloco de contrato de cache em test_cache_write_scopes.py"
DESCOBERTA: "Após CI iniciar, testes de roteamento e permissões procuravam o prefixo de ação local anterior; teste de cache exigia disco Blacksmith ausente."
HIPOTESE: "Usar o mesmo alvo fixado pelo lockfile e a contraprova GHA nativa anterior preserva os contratos."
CAUSA: "Adaptação de infraestrutura do fork após a troca de código-base oficial; não é falta de implementação dos recursos."
BASELINE_T0: "Docker e Nix SUCCESS; Termux 420 testes PASS e um FAIL; CI com múltiplas falhas de sintaxe de teste e passivos independentes."
MENOR_DELTA: "9 arquivos com 11 substituições ./ para $/ apenas nos alvos de Actions; restaurar o teste equivalente de cache GHA já provado na base anterior, verificando que PRs não escrevem e cada arquitetura mantém seu escopo."
TESTE: "Linux isolado: 293 routing/guards/build/permissions tests, 13 cache scopes, 13 Vitest setup-pm, e 37 staging/Linux/channel publication = 356 PASS, sem falhas nesses recortes."
RESULTADO_T1: "Candidato testado de dez arquivos de testes; nenhum workflow, lockfile, gate, motor ou plugin alterado."
CONTRAPROVA: "git diff --check PASS; patch fixado por SHA256; testes negativos de roteamento, scopes e permissões continuam exigidos."
EVIDENCIA_SHA256: "patch cfaa1dc1f58d5fe075e7d3895d26686e466ca0c7213901830b4a13b612fbe944; logs 809878c82bbd352af635f6b08c87ae75322e61149ffe3fcae68edca590107a52, 10d1b87a6606feb1b2b69c55d83e0f864170f7d9b17ee57e8d93ce03dfbfa317, d72f9d3dbf553898483edfd7dd651847dc8928ed875ef107826ac389d41a3ad8, 44d65541c2d7b682e7e2deedc91ddfb2f9c9a0d390aa9cf75c4e33af37296294."
RECIBO: "https://github.com/ServerVpss/CentralDark/actions/runs/52806877716 ; https://github.com/ServerVpss/CentralDark/actions/runs/52807075492"
STATUS: "APROVADO candidato de 356 testes, publicação explicitamente autorizada; PENDENTE CI remoto."
DEPENDENCIAS: "GitHub Actions fixadas pelo lockfile; Vitest 4.1.12; pytest; runners GitHub nativos."
ULTIMO_PASS: "Docker/Nix em eb782c8e; Admin em ba5fb43a; 356 testes da bancada."
NEXT_CURSOR: "Publicar lote, reler arquivos e acompanhar os runs novos; tratar separadamente guard de caminhos temporários, Ruff e falhas de runtime com provas por causa."
FIXED_POINT: "PENDENTE CI remoto; não inferir aprovação da suíte completa."
~~~

## CD-CASCA-PLUGIN-20261230 - capacidade dos runners ARM64 e trabalhadores do CI

~~~yaml
MISSION_ID: "CD-CASCA-PLUGIN-20261230"
CHECKPOINT_ID: "HERMES-CORE"
DELTA_ID: "CASCA-CI-ARM64-NATIVE-WORKERS"
FINDING_ID: "UNAVAILABLE-LARGE-ARM-RUNNER"
DATA_ISO: "2026-12-30T15:45:09-03:00"
AGENTE: "DOT/Jarvis"
OWNER: "GitHub Actions e configuração de CI do fork"
REPO: "ServerVpss/CentralDark"
BRANCH: "MAIN direta autorizada pelo CHEFE"
MAIN_SHA: "725ffb4af40269d5e691357d620e94dd81cb481c"
HEAD_SHA: "725ffb4af40269d5e691357d620e94dd81cb481c"
BLOB_SHA: "8f0ce18dfee02820668697d5b4a8e8807fb736fb1d4063af57fa684d316ea9dc (SHA256 do patch testado)"
ARQUIVO: ".github/workflows/{desktop-bundle-smoke,desktop-bundled-release,desktop-deps-warm,desktop-release-light,install-e2e-windows-bundled,pm-bundle,tests-os,tests,windows-bundle-sdk}.yml; .github/workflows/README.md"
LINHA: "runs-on, workers das matrizes e documentação correspondente"
DESCOBERTA: "Windows ARM64 exige runner de 16 núcleos sem atribuição; API de runners maiores informa que não há suporte na organização. Linux executa 24 trabalhadores em máquina de quatro núcleos."
HIPOTESE: "Restaurar runner ARM64 padrão e limitar os trabalhadores simultâneos a quatro reduz fila e contenção, sem eliminar testes."
CAUSA: "Labels de runners maiores não provisionados; concorrência acima da capacidade disponível. Não atribuir todas as falhas de runtime a esta causa sem reteste remoto."
BASELINE_T0: "MAIN 725ffb4a; Docker e Termux SUCCESS. CI anterior com job ARM64 163458788652 sem runner; job 163258358687 anterior PASS em windows-11-arm."
MENOR_DELTA: "Trocar labels ARM64 de 8/16/32 núcleos por windows-11-arm; reduzir workers Linux 24/8 a 4 e matrizes OS 16 a 4. Atualizar README; preservar demais comandos, matrizes, gates, permissões, dependências e motor."
TESTE: "151 testes PASS em 37,87 s; comparação estrutural dos 66 YAML confirmou somente labels e contagem de trabalhadores alterados."
RESULTADO_T1: "Candidato aprovado localmente e autorizado para publicação; resultado remoto ainda pendente."
CONTRAPROVA: "git diff --check PASS; lockfile, referências de actions, grafos de jobs, timeouts, permissões, motor e plugin intactos."
EVIDENCIA_SHA256: "patch 8f0ce18dfee02820668697d5b4a8e8807fb736fb1d4063af57fa684d316ea9dc; log f1dec50d3b4151330dcea7631e392b98d825fb4f93a22d6451177520581414e6."
RECIBO: "https://github.com/ServerVpss/CentralDark/actions/runs/52806877716 ; https://github.com/ServerVpss/CentralDark/actions/runs/52814180904 ; https://docs.github.com/en/actions/reference/runners/github-hosted-runners"
STATUS: "APROVADO candidato de 151 testes e autorização de publicação; PENDENTE CI remoto completo."
DEPENDENCIAS: "Runners GitHub padrão ubuntu-24.04 e windows-11-arm; pytest workers; sem infraestrutura paga nova."
ULTIMO_PASS: "Docker e Termux em 725ffb4a; Admin em ba5fb43a; 151 testes focais da bancada."
NEXT_CURSOR: "Publicar lote e conferir blobs; aguardar novo CI, inspecionar somente predecessor obsoleto sem runner; manter jobs ativos; tratar outros passivos separadamente."
FIXED_POINT: "PENDENTE CI remoto."
~~~

## CD-CASCA-PLUGIN-20261230 - saneamento de caminhos temporários próprios

~~~yaml
MISSION_ID: "CD-CASCA-PLUGIN-20261230"
CHECKPOINT_ID: "HERMES-CORE"
DELTA_ID: "CASCA-CI-PORTABLE-SCRATCH"
FINDING_ID: "CORE-LEGACY-TEMP-PATHS"
DATA_ISO: "2026-12-30T16:18:27-03:00"
AGENTE: "DOT/Jarvis"
OWNER: "CentralDark-Core; proteção upstream preservada"
REPO: "ServerVpss/CentralDark"
BRANCH: "MAIN e bancada isolada Casa"
MAIN_SHA: "e7a631362cee05334f39717e1c11eaff58980fd5"
HEAD_SHA: "e7a631362cee05334f39717e1c11eaff58980fd5"
BLOB_SHA: "b640ee1355e0b02673c1fbf045c0d23c73753907 (guard oficial idêntico)"
ARQUIVO: "223 arquivos exclusivamente em CentralDark-Core, inventário do job 163492552407"
LINHA: "504 ocorrências: 364 Markdown, 68 Python, 41 shell, 25 JavaScript, 4 JSON, 2 YAML"
DESCOBERTA: "GH CLI na Casa confirma o guard oficial idêntico em NousResearch/hermes-agent MAIN 3b1c99be3870bedfd906b3b57100c1e5290416fe. As 504 ocorrências rejeitadas pertencem exclusivamente ao Core próprio."
HIPOTESE: "Reconciliar caminhos de trabalho com o resolvedor temporário nativo; distinguir caminhos reais observados, travas, mounts e IPC de arquivos efêmeros."
CAUSA: "Referências fixas antigas do Core adicionadas ao fork depois do guard oficial; nenhuma incompatibilidade no motor oficial."
BASELINE_T0: "Guard original reproduziu 504 ocorrências em 223 arquivos na bancada Casa fixada em e7a6313."
MENOR_DELTA: "Adaptar produtores/consumidores locais a TMPDIR, tempfile e os.tmpdir; exemplos não executáveis explicitam substituição do diretório de trabalho; recibos históricos preservam nomes/hashes; exceções específicas do próprio guard mantêm caminhos reais de auditoria, locks, sockets, mounts e IPC. Política de scratch própria usa as localizações privadas já existentes."
TESTE: "Guard original em bancada com todos os 223 arquivos e baseline oficial: zero ocorrências fora da baseline; 37 AST Python, 19 Bash, 12 Node, 2 YAML com comparação semântica, 1 JSON e 152 Markdown sem mudança de frontmatter/fences. 25 testes aplicáveis guard, 33 autonomia, 5 Grok PASS; 2 testes POSIX não aplicáveis no Windows."
RESULTADO_T1: "Candidato completo do guard, 504 para zero. Ainda não publicado nem validado pelo próximo CI remoto."
CONTRAPROVA: "222+1 caminhos exatos do inventário, git diff --check e git apply --reverse --check PASS. Guard e motor oficiais, plugin visual e workflows intactos. Compose muda apenas comentário YAML; objeto idêntico. Teste promocional auxiliar legado ainda procura workflows ausentes no Git; não tratado neste lote."
EVIDENCIA_SHA256: "patch funcional e7b2944c2feb5f566616d09eb69fbce7ef285471ba5cd29b8fbe9cfe8dd3bb11"
RECIBO: "https://github.com/ServerVpss/CentralDark/actions/runs/52816528914/job/163492552407 ; https://github.com/NousResearch/hermes-agent/blob/3b1c99be3870bedfd906b3b57100c1e5290416fe/scripts/check_no_tmp_literals.py"
STATUS: "APROVADO guard local e 63 testes focais; PENDENTE publicação e CI remoto."
DEPENDENCIAS: "GH CLI Casa; Python, Node, Git Bash, PyYAML; nenhuma dependência global nova."
ULTIMO_PASS: "Docker e ARM64 em e7a6313; Admin saudável; guard candidato 0/504."
NEXT_CURSOR: "Publicar lote autorizado no mesmo fio, conferir árvore e execução do guard remoto. Preservar gates e tratar lint e demais falhas separadamente."
FIXED_POINT: "PENDENTE CI remoto completo."
~~~

## CD-CASCA-PLUGIN-20261230 — paridade visual Portal e PT-BR independente

~~~yaml
MISSION_ID: "CD-CASCA-PLUGIN-20261230"
CHECKPOINT_ID: "HERMES-CORE"
DELTA_ID: "CASCA-PARIDADE-PORTAL-PTBR"
FINDING_ID: "CASCA-UI-PTBR-INDEPENDENTE"
DATA_ISO: "2026-12-30T17:50:18-03:00"
AGENTE: "DOT/Jarvis"
OWNER: "CentralDark Visual + locale-pt-br"
REPO: "ServerVpss/CentralDark"
BRANCH: "VPS local, sem commit"
MAIN_SHA: "964c635af964d5c295e7cec6c9388d31c6d5fe8f"
HEAD_SHA: "ba5fb43a6eef45bea2e5239135dab3d477220759"
BLOB_SHA: "ccac2b795a83e2e2d204eb0df114027859f82fbf"
ARQUIVO: "CentralDark-Core/apps/modulos/HERMES-CORE/plugins/centraldark-visual/source/plugin.tsx; source/portal-casca.css; package/desktop/plugin.js; README.md; CentralDark-Core/configs/hermes-desktop-plugins/locale-pt-br/plugin.js"
LINHA: "contribuicao sidebarNav.prefs; CSS Portal; registro locale independente"
DESCOBERTA: "Casa tinha identidade dourada e locale independente; VPS tinha logo oficial azul e menu proprio abaixo do nativo, locale dentro da Casca."
HIPOTESE: "Usar contribuicao oficial de ordem e CSS com lifecycle de plugin recupera acabamento sem alterar base. Locale independente sobrevive ao OFF."
CAUSA: "Base limpa Hermes oficial renderiza Portal nativo, CSS anterior exigia classes cdos-sidebar do fork."
BASELINE_T0: "VPS ativa ba5fb43a; plugin 7833f2cb2e478b230989d6b9d71dd9511471e52b2b4d256f43f922f3b478fbbd; Casa cab43e9218."
MENOR_DELTA: "Isolar 7645 chaves no plugin locale-pt-br; adicionar ordem SDK e CSS scoped ao plugin ativo; nenhuma edicao do motor."
TESTE: "Node v26 build PASS; teste puro da funcao oficial applySidebarNavPrefs sem perda/duplicacao, OFF restaura ordem; locale registra 7645 chaves."
RESULTADO_T1: "Obsidian real: logo dourado, CentralDark HARNES OS, Jarvis e CentralDark Agente apos dois botoes fixos, destaque dourado; 6 grupos e Kanban preservados no AX. OFF voltou Hermes azul e menu nativo, portugues permaneceu; ON restaurou Casca."
CONTRAPROVA: "PID 583962 inalterado; health 200; cliente/backend vgit.4596b6b; nenhuma porta, SDK ou motor alterado, nenhum reset. Reload desktop plugins nativo, nao HMR."
EVIDENCIA_SHA256: "{\"visual\": \"3358958deadbad34769acd8205c0b90abbc917b8618a3fb7037c2c873d5984f8\", \"locale\": \"17eae9b75ce2c57206d500f6a849a185383de19260305df24af35871e7eeeb96\", \"source\": \"7da95f928bd44c7b98d8df80df3c4df0a7ccabea04de937c7b419fe6c0cda410\", \"css\": \"6ab4757a5e67d867782363ad80997d78bd821b5120e53d8c2bda73f4ea8d8c2c\"}"
RECIBO: "VPS /var/lib/hermes-native/data/plugins/centraldark-visual/desktop/plugin.js reconciliado pela rota nativa para desktop-plugins; locale-pt-br instalado. Readback Market OFF/ON em Obsidian autorizado."
STATUS: "APROVADO local visual e idioma independente; MAIN PENDENTE"
DEPENDENCIAS: "SDK oficial sidebarNav.prefs, registerAppLocale, CSS plugin onDispose, Node 26.15.1/esbuild 0.28.2."
ULTIMO_PASS: "Obsidian ON/OFF/ON, ambas extensoes ativas no Market, Jarvis abriu; health HTTP 200."
NEXT_CURSOR: "CHEFE validar visual e aprovar lote; reconciliar checkpoint com MAIN mais recente e publicar somente delta proprio. Dois atalhos Portal ancorados, nao forcados via DOM."
FIXED_POINT: "PENDENTE aprovacao visual humana e publicacao MAIN; local PASS."
~~~


## CD-CASCA-PLUGIN-20261230 — acabamento da barra Portal

~~~yaml
MISSION_ID: "CD-CASCA-PLUGIN-20261230"
CHECKPOINT_ID: "HERMES-CORE"
DELTA_ID: "CASCA-ACABAMENTO-PORTAL"
FINDING_ID: "CASCA-RODAPE-ACOMPANHAMENTO-ICONES"
DATA_ISO: "2026-12-30T18:31:00-03:00"
AGENTE: "DOT/Jarvis"
OWNER: "CentralDark Visual"
REPO: "ServerVpss/CentralDark"
BRANCH: "VPS local, sem commit"
MAIN_SHA: "964c635af964d5c295e7cec6c9388d31c6d5fe8f"
HEAD_SHA: "ba5fb43a6eef45bea2e5239135dab3d477220759"
BLOB_SHA: "0eb5b0cf6bc778c2258adac956908e74653d7857"
ARQUIVO: "CentralDark-Core/apps/modulos/HERMES-CORE/plugins/centraldark-visual/source/portal-casca.css; CentralDark-Core/apps/modulos/HERMES-CORE/plugins/centraldark-visual/package/desktop/plugin.js; CentralDark-Core/apps/modulos/HERMES-CORE/plugins/centraldark-visual/README.md"
LINHA: "novas regras de acabamento ao final do CSS, ate linha 125"
DESCOBERTA: "Comparacao Casa/Obsidian: ausentes titulo ACOMPANHAMENTO, marca no rodape, icones no tamanho do original; Portal separa rolagens e fixa Conversas/Agentes."
HIPOTESE: "Acabamento CSS com lifecycle existente, sem alterar DOM, controles, rotas ou motor, proporciona identidade mais proxima da Casa."
CAUSA: "A casca anterior estilizou a barra nativa mas nao reproduziu esses tres detalhes do visual Casa."
BASELINE_T0: "Bundle 3358958deadbad34769acd8205c0b90abbc917b8618a3fb7037c2c873d5984f8; idioma independente 7645 chaves; PID 583962."
MENOR_DELTA: "Somente CSS da Casca: titulo, marca dourada no rodape, icones 19px, elipse e hover 180ms com reducao de movimento."
TESTE: "Node 26.15.1 build PASS, verify.mjs PASS: ordem oficial preserva todas as linhas e 7645 chaves. Reload desktop plugins nativo no Obsidian."
RESULTADO_T1: "Titulo ACOMPANHAMENTO e rodape dourado visiveis; icones aumentados; seis grupos acessiveis por rolagem real."
CONTRAPROVA: "OFF voltou Hermes azul e portugues ativo; ON restaurou visual; Sala de Controle voltou e telemetria local respondeu, PID 583962 inalterado, health 200; sem alteracao do motor ou locale."
EVIDENCIA_SHA256: "visual 790fdfae696420eca7b222606f0c00488212e31e368d133a7d33f512fe37ca75; CSS b5696c028125175239ab76b85cb09b29386f01442963049016807c46b4afd7b3; locale 17eae9b75ce2c57206d500f6a849a185383de19260305df24af35871e7eeeb96."
RECIBO: "Artefatos ativos nos dois caminhos nativos plugins/centraldark-visual/desktop/plugin.js e desktop-plugins/centraldark-visual/plugin.js, ambos com hash novo; screenshots reais OFF/ON e retorno Sala de Controle."
STATUS: "APROVADO local; revisao humana e MAIN PENDENTES."
DEPENDENCIAS: "CSS lifecycle do plugin e SDK oficial, sem nova dependencia."
ULTIMO_PASS: "Casca e idioma independentes; OFF/ON e rolagem completos, sem restart."
NEXT_CURSOR: "Revisao visual pelo CHEFE; diferencas restantes: dois anchors nativos, rolagens independentes, grupos em paginas, alguns textos nativos/terceiros em ingles. Nao alterar motor para simular paridade; publicar lote somente autorizado."
FIXED_POINT: "PENDENTE aceite humano e MAIN."
~~~


## CD-CASCA-PLUGIN-20261230 — rolagem, iconografia e menus da Casa

~~~yaml
MISSION_ID: "CD-CASCA-PLUGIN-20261230"
CHECKPOINT_ID: "HERMES-CORE"
DELTA_ID: "CASCA-ROLAGEM-ICONES-FLYOUT"
FINDING_ID: "CASCA-PORTAL-PARIDADE-CASA"
DATA_ISO: "2026-12-30T18:44:00-03:00"
AGENTE: "DOT/Jarvis"
OWNER: "CentralDark Visual"
REPO: "ServerVpss/CentralDark"
BRANCH: "VPS local, sem commit"
MAIN_SHA: "964c635af964d5c295e7cec6c9388d31c6d5fe8f"
HEAD_SHA: "ba5fb43a6eef45bea2e5239135dab3d477220759"
BLOB_SHA: "79be5169267eb19e380eabe472de5a24e8527929"
ARQUIVO: "CentralDark-Core/apps/modulos/HERMES-CORE/plugins/centraldark-visual/source/portal-casca.css; CentralDark-Core/apps/modulos/HERMES-CORE/plugins/centraldark-visual/source/plugin.tsx; CentralDark-Core/apps/modulos/HERMES-CORE/plugins/centraldark-visual/source/group-flyout.tsx; CentralDark-Core/apps/modulos/HERMES-CORE/plugins/centraldark-visual/package/desktop/plugin.js; CentralDark-Core/apps/modulos/HERMES-CORE/plugins/centraldark-visual/README.md"
LINHA: "CSS Portal ordem/rolagem/18 masks; registro titleBar.left; GroupFlyout; tokens Jarvis."
DESCOBERTA: "Casa cab43e9218 tinha Lucide 0.577.0, duas entradas proprias no topo, rolagem unica, menus por hover/clique e titulo Jarvis 38px. VPS tinha dois scrollports, icones Codicon e grupos como paginas."
HIPOTESE: "CSS reading-flow + receita oficial de short viewport + SVGs da mesma versao e flyout da extensao permanente reproduzem o visual sem mover DOM ou alterar motor."
CAUSA: "O Portal novo ancora Conversas/Agentes e oferece apenas sidebar.nav data; o fork antigo desenhava casca e tokens no componente base."
BASELINE_T0: "Bundle 790fdfae696420eca7b222606f0c00488212e31e368d133a7d33f512fe37ca75; idioma independente intacto; PID 583962."
MENOR_DELTA: "Estilos com rolagem unica sticky; reading-flow flex-visual em browsers compativeis; 18 SVGs Lucide; GroupFlyout somente seis botoes proprios, host.navigate, cleanup; tokens Jarvis; sem dependencias novas."
TESTE: "Build Node26.15.1/esbuild PASS; verify.mjs PASS 7645, ordem SDK sem perder linhas. Obsidian: rolagem toda com mouse na parte superior; seis flyouts clicados; destinos Geral e Revisao Noturna; Escape fecha e devolve foco; Tab search > Jarvis > CentralDark > Conversas. Recolher e reabrir barra."
RESULTADO_T1: "Paridade funcional observada das entradas no topo, iconografia, rolagem unica expandida, seis flyouts, titulo Jarvis tamanho original; Revisao Noturna mantem emoji roxo e Zs."
CONTRAPROVA: "OFF voltou Hermes azul e ordem nativa, sem menu proprio; PT-BR ativo. ON retornou e abriu Revisao Noturna via Assistentes. Sem reiniciar, PID 583962, locale hash intacto. Fallback em host sem reading-flow mantem ordem original; layout compacto usa rotas."
EVIDENCIA_SHA256: "visual d5e75a0e12f9f922bc58c7cdbc884b15e58ab749ab54d666cb782f77e5903479; CSS 5a58ca16b467edb18ee74d425292a9eb2c1a9ad3b65b343bc7e8a014def23e27; plugin source f5fb16ff480c63afca23d5b86ee137860d61e03623541cf7175a385ec3be5dc1; flyout 229fed828bfd6dffcbd4fcc8281ae308a9aaf2c79c7bb9e6d5b12fcc0fd28bff; locale 17eae9b75ce2c57206d500f6a849a185383de19260305df24af35871e7eeeb96."
RECIBO: "Obsidian 18h39-18h44 Bahia; 6/6 menus visiveis, 2 destinos reais, Tab sequencial e Escape, ON/OFF/ON. Fonte Chrome https://developer.chrome.com/blog/reading-flow ; Hermes oficial 4596b6bd e Casa cab43e9218."
STATUS: "APROVADO local; MAIN e aceite humano PENDENTES."
DEPENDENCIAS: "SDK nativo titleBar.left/sidebar.nav/host.navigate; React 19.3.1 createPortal, Lucide 0.577.0, CSS reading-flow feature-detected."
ULTIMO_PASS: "Casca ativa em Obsidian Jarvis, todos os controles testados e locale independente."
NEXT_CURSOR: "CHEFE revisar visual; eventual commit unico de todos os deltas locais reconciliados com MAIN, sem tocar arquivos oficiais. Ainda ha diferencas de chrome nativo e telas third-party, fora do acabamento da barra."
FIXED_POINT: "PENDENTE aceite humano e publicacao MAIN."
~~~


## CD-CASCA-PLUGIN-20261230 — Chrome lateral responsivo

~~~yaml
MISSION_ID: "CD-CASCA-PLUGIN-20261230"
CHECKPOINT_ID: "HERMES-CORE"
DELTA_ID: "CASCA-CHROME-RESPONSIVIDADE"
FINDING_ID: "CASCA-PORTAL-PARIDADE-CASA"
DATA_ISO: "2026-12-30T19:01:14-03:00"
AGENTE: "DOT/Jarvis"
OWNER: "CentralDark Visual"
REPO: "ServerVpss/CentralDark"
BRANCH: "VPS local, sem commit"
MAIN_SHA: "964c635af964d5c295e7cec6c9388d31c6d5fe8f"
HEAD_SHA: "ba5fb43a6eef45bea2e5239135dab3d477220759"
BLOB_SHA: "97e5b5843b8115bf457b664490ce90df64056fbc"
ARQUIVO: "CentralDark-Core/apps/modulos/HERMES-CORE/plugins/centraldark-visual/source/portal-casca.css; CentralDark-Core/apps/modulos/HERMES-CORE/plugins/centraldark-visual/source/plugin.tsx; CentralDark-Core/apps/modulos/HERMES-CORE/plugins/centraldark-visual/source/sidebar-search.tsx; CentralDark-Core/apps/modulos/HERMES-CORE/plugins/centraldark-visual/package/desktop/plugin.js; CentralDark-Core/apps/modulos/HERMES-CORE/plugins/centraldark-visual/README.md"
LINHA: "CSS Portal chrome, resizer, largura, header/footer, source/sidebar-search.tsx e registro SDK."
DESCOBERTA: "Casa posiciona busca no fim e recolher no topo; puxador e scrollbar separados; textos e icones ajustados a largura."
HIPOTESE: "Reutilizar controles nativos e apresentar chrome pelo plugin independente."
CAUSA: "Portal oficial tem outro chrome e faixa nativa de largura; plugin anterior nao completava paridade."
BASELINE_T0: "Bundle d5e75a0e12f9f922bc58c7cdbc884b15e58ab749ab54d666cb782f77e5903479; PID 583962."
MENOR_DELTA: "CSS e contribuicao permanente SDK; busca reutiliza comando nativo; sem novos patches no Hermes."
TESTE: "Build/verify PASS; Obsidian 200/220/240px, 80px recolhido; arraste nos dois sentidos; rolagem independente; lupa abre paleta; sino e engrenagem abrem controles; OFF/ON."
RESULTADO_T1: "Casca ativa no Jarvis, logo e textos responsivos, lupa inferior, acoes alinhadas, grip visivel; hover 180ms CSS; sem medicao FPS. Limites oficiais preservados."
CONTRAPROVA: "OFF Hermes azul, lupa no topo, controles nativos; PT-BR permanece. ON restaura casca; ambas copias do bundle iguais; health HTTP200 PID 583962."
EVIDENCIA_SHA256: "source/portal-casca.css=09074ca9a0cffc0b43b7e90cf5c9ec7365eaf5adbcd6c0d7119d7ae66a0a7664; source/plugin.tsx=9ae588b65a67724025d280ddd48676357bcb4fc4528b234cec6ce86c94ca2b7c; source/sidebar-search.tsx=db41e773665e1a4089badc5ac7c0d9cbe4cd81de93f94be6502d9dc1fef2eb03; source/group-flyout.tsx=229fed828bfd6dffcbd4fcc8281ae308a9aaf2c79c7bb9e6d5b12fcc0fd28bff; package/desktop/plugin.js=28aa058363225daa991a566e17c978ca6ff846ba535c21a8af3563c57ca8b4a0"
RECIBO: "Obsidian Casa 30/12: capturas reais com modo compacto, 240px, OFF e ON, Jarvis aberto. Chrome/W3C tecnicas de responsividade e disclosure."
STATUS: "APROVADO local; MAIN e aceite humano PENDENTES."
DEPENDENCIAS: "SDK oficial, CSS, React 19.3.1 e Lucide 0.577.0; faixa nativa 200–240/80px."
ULTIMO_PASS: "Casca ativa e Jarvis aberto; idioma independente; motor saudavel."
NEXT_CURSOR: "Revisao do CHEFE. Publicar lote reconciliado apenas autorizado; nao alterar Hermes oficial."
FIXED_POINT: "PENDENTE aceite humano e publicacao MAIN."
~~~


## CD-CASCA-PLUGIN-20261230 — busca nativa unica

~~~yaml
MISSION_ID: "CD-CASCA-PLUGIN-20261230"
CHECKPOINT_ID: "HERMES-CORE"
DELTA_ID: "CASCA-BUSCA-NATIVA"
FINDING_ID: "CASCA-PALETA-DUPLICADA"
DATA_ISO: "2026-12-30T19:16:19-03:00"
AGENTE: "DOT/Jarvis"
OWNER: "CentralDark Visual"
REPO: "ServerVpss/CentralDark"
BRANCH: "VPS local, sem commit"
MAIN_SHA: "964c635af964d5c295e7cec6c9388d31c6d5fe8f"
HEAD_SHA: "ba5fb43a6eef45bea2e5239135dab3d477220759"
BLOB_SHA: "5d51ca00bca668c6f07976bab2ddab053a542cfd"
ARQUIVO: "CentralDark-Core/apps/modulos/HERMES-CORE/plugins/centraldark-visual/source/plugin.tsx; CentralDark-Core/apps/modulos/HERMES-CORE/plugins/centraldark-visual/source/followup-reference.tsx; CentralDark-Core/apps/modulos/HERMES-CORE/plugins/centraldark-visual/source/jarvis-page.tsx; CentralDark-Core/apps/modulos/HERMES-CORE/plugins/centraldark-visual/source/reference-sectors/ReferenceSectorPage.tsx; CentralDark-Core/apps/modulos/HERMES-CORE/plugins/centraldark-visual/package/desktop/plugin.js; CentralDark-Core/apps/modulos/HERMES-CORE/plugins/centraldark-visual/README.md"
LINHA: "registerMany PALETTE_AREA, ReferenceTopTools onSearch, rotas Jarvis, Followup e ReferenceSectorPage."
DESCOBERTA: "Lupa lateral usava paleta nativa; topo usava modal paralelo local com lista de rotas."
HIPOTESE: "PALETTE_AREA oficial permite contribuir destinos ja registrados e unificar buscas."
CAUSA: "ReferenceTopTools mantinha lista e interceptacao Ctrl+K proprias, ao lado de nav.commandPalette."
BASELINE_T0: "Bundle 28aa058363225daa991a566e17c978ca6ff846ba535c21a8af3563c57ca8b4a0; PID 583962."
MENOR_DELTA: "Registrar 44 destinos por path existente, remover modal e interceptacao duplicados, propagar openSearch e manter outras funcionalidades."
TESTE: "Build e verify.mjs PASS; Obsidian topo busca Revisao Noturna e abre; lateral busca Visao geral e abre; Ctrl+K paleta oficial."
RESULTADO_T1: "Uma paleta nativa; rotas CentralDark em comandos do SDK; sem novo modal nem core modificado."
CONTRAPROVA: "OFF removeu comando Revisao noturna e barra propria; paleta oficial em PT-BR permaneceu; ON retornou comando e navegou ao Resumo da Noite. Gateway PID 583962."
EVIDENCIA_SHA256: "source/plugin.tsx=dec4cc6284b4e10d5386b901d9720c0becd1378a28678762ab532ac2ad3ee694; source/followup-reference.tsx=0427c45324ed433a069deb40519c055b0d621c8c8fc53f51ec680a119205126c; source/jarvis-page.tsx=5dd48f77cfd4d1e0bc1a4c51aa2d7c161fca8a10162db6f37e488a7d3dcb820e; source/reference-sectors/ReferenceSectorPage.tsx=d47b47c53d249d075df4d2a8e62c3d2c4cc9019f6fde93115d054d8ce48b19db; package/desktop/plugin.js=92f65ece2f46fdd9781add4a0aa6a8ef8058e21f950444267b27000e6081c58a; README.md=b0c7899665167983123a54d7c5b9fa2d90ec4be18b05962dce95c55b4411c5df"
RECIBO: "Obsidian Casa, captura topo/lateral/atalho e OFF/ON; Context7 /nousresearch/hermes-agent e fonte local apps/desktop/src/app/command-palette/contrib.ts; Kanban oficial."
STATUS: "APROVADO local; MAIN e aceite humano PENDENTES."
DEPENDENCIAS: "Hermes SDK PALETTE_AREA, host.navigate, ctx.runAction(nav.commandPalette); sem dependencia nova."
ULTIMO_PASS: "Plugin ativo em Revisao Noturna, locale independente, ambos bundles identicos."
NEXT_CURSOR: "Revisao CHEFE; reconciliar lote com MAIN somente sob autorizacao, preservar buscas locais e funcoes oficiais."
FIXED_POINT: "PENDENTE aceite humano e publicacao MAIN."
~~~

## CD-CASCA-PLUGIN-20261230 — componentes animados

~~~yaml
MISSION_ID: "CD-CASCA-PLUGIN-20261230"
CHECKPOINT_ID: "HERMES-CORE"
DELTA_ID: "CASCA-COMPONENTES-ANIMADOS"
FINDING_ID: "CASCA-LOGO-ESTATICO-ALERTA"
DATA_ISO: "2026-12-30T23:12:25Z"
AGENTE: "DOT/Jarvis"
OWNER: "CentralDark Visual"
REPO: "ServerVpss/CentralDark"
BRANCH: "VPS local, sem commit"
MAIN_SHA: "964c635af964d5c295e7cec6c9388d31c6d5fe8f"
HEAD_SHA: "ba5fb43a6eef45bea2e5239135dab3d477220759"
BLOB_SHA: "5fb7f20b4dc2b134364619719d05d4efd295b401"
ARQUIVO: "CentralDark-Core/apps/modulos/HERMES-CORE/plugins/centraldark-visual/source/sidebar-search.tsx; CentralDark-Core/apps/modulos/HERMES-CORE/plugins/centraldark-visual/source/portal-casca.css; CentralDark-Core/apps/modulos/HERMES-CORE/plugins/centraldark-visual/package/desktop/plugin.js; CentralDark-Core/apps/modulos/HERMES-CORE/plugins/centraldark-visual/README.md"
LINHA: "SidebarSearch brandMount, portal-casca.css componentes animados."
DESCOBERTA: "CHEFE marcou o logo superior e os icones de duas notificacoes em capturas Casa/VPS."
HIPOTESE: "Reusar CentralDarkEye e estilizar apenas glifo da notificacao nativa."
CAUSA: "Logotipo superior era SVG estatico em pseudo-elemento; icone nativo nao recebia movimento da casca."
BASELINE_T0: "Bundle 92f65ece2f46fdd9781add4a0aa6a8ef8058e21f950444267b27000e6081c58a; PID 583962."
MENOR_DELTA: "Montagem decorativa via portal existente, CentralDarkEye animado, efeito CSS de 2,6 s no glifo ativo; sem trocar componente do Hermes."
TESTE: "build.mjs e verify.mjs PASS; recarga nativa; Obsidian expandida 240px/recolhida 80px/expandida; Market OFF/ON; alerta Nous permanece; busca abriu Revisao Noturna."
RESULTADO_T1: "Logo integrado na barra e alerta original preservado; animacao por componente existente/CSS, sem reinicio; aceite do movimento pelo CHEFE pendente."
CONTRAPROVA: "OFF restaurou logo Hermes azul e menus oficiais em PT-BR; ON voltou marca/destinos. Nao acionou Sign in, Refresh, dismiss nem simulou crash. Sem medicao FPS."
EVIDENCIA_SHA256: "sidebar-search.tsx=b5c4261fe9d936e6c0f7007faf25e174d3b938a3a61b5b684da8468234401f52; portal-casca.css=ca9c8517af571ede3a95886e2850035e1cb6c4a6acba97ad73dd1853beca900c; plugin.js=b10236da832dd753b9339682d646139fd98399122bfde6da98077b01df099c01; README.md=1e073004f49109c11f7ac8ddb93d601a89f0445f3f71d7294e98f949802bddb2"
RECIBO: "Obsidian VPS capturas, OFF/ON e recarga via paleta nativa; fonte Casa F:/CentralDark/apps/desktop/src/plugins/centraldark-visual/eye.tsx e notifications.tsx; upstream fixado 4596b6bd."
STATUS: "APROVADO build, encaixe, ON/OFF; PENDENTE aceite movimento e MAIN."
DEPENDENCIAS: "React portal e uso de CentralDarkEye existente; CSS prefers-reduced-motion, forced-colors e data-renderer-animations-paused; sem dependencia nova."
ULTIMO_PASS: "Casca ativada e Revisao Noturna aberta, alerta original intacto; PID 583962."
NEXT_CURSOR: "CHEFE conferir fluidez; publicar somente lote reconciliado sob autorizacao."
FIXED_POINT: "PENDENTE aceite humano, contraprova especifica alerta de encerramento e publicacao MAIN."
~~~

## CD-CASCA-PLUGIN-20261230 - revisao integral dos icones da barra

~~~yaml
MISSION_ID: "CD-CASCA-PLUGIN-20261230"
CHECKPOINT_ID: "HERMES-CORE"
DELTA_ID: "CASCA-SIDEBAR-GLIFOS-INTEGRAIS"
FINDING_ID: "CASCA-GLIFOS-APROXIMADOS"
DATA_ISO: "2026-12-30T23:39:18Z"
AGENTE: "DOT/Jarvis"
OWNER: "CentralDark Visual"
REPO: "ServerVpss/CentralDark"
BRANCH: "VPS local, sem commit"
MAIN_SHA: "964c635af964d5c295e7cec6c9388d31c6d5fe8f"
HEAD_SHA: "ba5fb43a6eef45bea2e5239135dab3d477220759"
BLOB_SHA: "8127d653c886fc036ea95e778fc6b3d6647fa447"
ARQUIVO: "CentralDark-Core/apps/modulos/HERMES-CORE/plugins/centraldark-visual/source/sidebar-search.tsx; CentralDark-Core/apps/modulos/HERMES-CORE/plugins/centraldark-visual/source/group-flyout.tsx; CentralDark-Core/apps/modulos/HERMES-CORE/plugins/centraldark-visual/source/portal-casca.css; CentralDark-Core/apps/modulos/HERMES-CORE/plugins/centraldark-visual/package/desktop/plugin.js; CentralDark-Core/apps/modulos/HERMES-CORE/plugins/centraldark-visual/README.md"
LINHA: "SidebarSearch glyphs/reconcile; GroupFlyout icons; portal-casca.css Casa parity."
DESCOBERTA: "Comparacao visual integral Casa 317px e VPS 240px: glifos faltantes, olho agente, detalhe Biblioteca e rodape; sete entradas do submenu tinham fallback generico."
HIPOTESE: "Reusar SVG React Lucide da referencia Casa e CentralDarkEye; substituir exclusivamente decoracoes e preservar nodes nativos."
CAUSA: "Mascaras CSS aproximadas; mapa de menus parcial; marca do rodape era pseudo-elemento."
BASELINE_T0: "Bundle b10236da832dd753b9339682d646139fd98399122bfde6da98077b01df099c01; PID 583962."
MENOR_DELTA: "Mapa 18 destinos; olho agente; chevron/ponto Biblioteca; SVGs Bell, Settings e PanelLeftClose; rodape real; sete glifos flyout; preservar scroll, eventos e indicadores nativos."
TESTE: "build.mjs e verify.mjs PASS; recarga nativa; capturas topo/fim, Criar e montar, recolher 80px e expandir 240px, OFF/ON Market."
RESULTADO_T1: "SVGs exatos da referencia fonte e glifos visiveis; badge Biblioteca; rodape com marca real; sem nova dependencia/alteracao core."
CONTRAPROVA: "OFF voltou Hermes azul, destinos nativos, Kanban e PT-BR; ON retornou Casca; conversa restaurada, PID 583962 sem restart e health OK."
EVIDENCIA_SHA256: "sidebar-search.tsx=6fffdfea0ca081bce1df28e0015308b21ddcea57e788a15e623e626759bfbb57; portal-casca.css=2adef6fbc6cbdebed71f8fcc2fa6ff422370b8b22a383c36e7a2129dfb4cfc4f; group-flyout.tsx=96fb2956b4f746ad22ddc280e206949ea7e8b9cba58f20ea35412b70dbabad1f; plugin.js=72cb9fea1a9b7ba196b714b6c41c56ea3529e7bd8d6f1a8cf26fef415d8a2342; README.md=48bc5c206bd2b14f27a2b78bcf5b86d22be15b53557fbf4943514105731cc591"
RECIBO: "Capturas Casa e Obsidian reais; F:/CentralDark/apps/desktop/src/app/chat/sidebar/simplified-global-nav.tsx e inbox-nav-badge.tsx; referencia upstream 4596b6bd; builder existente."
STATUS: "APROVADO build/encaixe/testes focais OFF/ON; PENDENTE aceite visual integral e MAIN."
DEPENDENCIAS: "Lucide React 0.577.0, React portal, CentralDarkEye e SDK ja existentes; nenhum pacote novo."
ULTIMO_PASS: "Casca ligada em Conversas; sem commit; bundles ativos identicos; largura nativa 200-240px/80px."
NEXT_CURSOR: "CHEFE conferir; somente publicar lote reconciliado sob autorizacao; nao alterar faixa nativa em core."
FIXED_POINT: "PENDENTE aceite visual integral/publicacao; sem promessa de igualdade pixel a pixel em dimensoes diferentes."
~~~

## CD-CASCA-PLUGIN-20261230 - sino ao lado da marca

~~~yaml
MISSION_ID: "CD-CASCA-PLUGIN-20261230"
CHECKPOINT_ID: "HERMES-CORE"
DELTA_ID: "CASCA-SINO-LOCAL-MARCADO"
FINDING_ID: "CASCA-RODAPE-SINO"
DATA_ISO: "2026-12-31T00:19:56Z"
AGENTE: "DOT/Jarvis"
OWNER: "CentralDark Visual"
REPO: "ServerVpss/CentralDark"
BRANCH: "VPS local, sem commit"
MAIN_SHA: "964c635af964d5c295e7cec6c9388d31c6d5fe8f"
HEAD_SHA: "ba5fb43a6eef45bea2e5239135dab3d477220759"
BLOB_SHA: "4eada5cccb199b2c500b579fac7dc36c2d9072d3"
ARQUIVO: "CentralDark-Core/apps/modulos/HERMES-CORE/plugins/centraldark-visual/source/portal-casca.css; CentralDark-Core/apps/modulos/HERMES-CORE/plugins/centraldark-visual/package/desktop/plugin.js; CentralDark-Core/apps/modulos/HERMES-CORE/plugins/centraldark-visual/README.md"
LINHA: "CSS CHEFE: place the existing notification bell beside the footer wordmark."
DESCOBERTA: "CHEFE marcou sino de baixo e destino superior direito do mesmo card."
HIPOTESE: "Reposicionar o botao existente pela grade CSS, sem duplicar controles."
CAUSA: "Grade anterior posicionava sino e engrenagem na segunda linha."
BASELINE_T0: "Bundle 72cb9fea1a9b7ba196b714b6c41c56ea3529e7bd8d6f1a8cf26fef415d8a2342; PID 583962."
MENOR_DELTA: "Sino coluna3 linha1; marca colunas1-2; fonte responsiva; engrenagem permanece linha2."
TESTE: "build.mjs e verify.mjs PASS; recarga nativa; captura Obsidian confirma sino acima da engrenagem e contador 2 preservado."
RESULTADO_T1: "Sino na posicao marcada ao lado da marca, sem alteracao do handler nativo."
CONTRAPROVA: "Mesmo painel Jarvis, outros componentes e rotas preservados; PID inalterado, modo compacto nao modificado. Nao abriu notificacoes para nao alterar leitura."
EVIDENCIA_SHA256: "portal-casca.css=2aa995853f1d153bfce2ed426ac3be9712832b311e00e237ae6b191ae6120bee; plugin.js=fa1205aaeb48ec5656e1dccfd3d8703d888a91accd8d3e22aa18cbd275917d3d; README.md=f4528beeb0d8b0249fd655a3d612eb82160c2a67c904fa5f25619b49d226b448"
RECIBO: "Captura CHEFE libfile_6b2c35ef36cc819195b61eea7d8d1068; Obsidian apos Reload desktop plugins."
STATUS: "APROVADO posicionamento visual e build; PENDENTE aceite e MAIN."
DEPENDENCIAS: "Grade CSS ja existente, botao oficial Notificacoes; nenhuma dependencia nova."
ULTIMO_PASS: "Casca ligada no Jarvis, sino no alto direito do rodape; sem restart."
NEXT_CURSOR: "CHEFE conferir; publicar lote somente sob autorizacao."
FIXED_POINT: "PENDENTE aceite e publicacao MAIN."
~~~

## CD-CASCA-PLUGIN-20261230 - cabecalho e versao nativa

~~~yaml
MISSION_ID: "CD-CASCA-PLUGIN-20261230"
CHECKPOINT_ID: "HERMES-CORE"
DELTA_ID: "CASCA-CABECALHO-VERSAO-NATIVA"
FINDING_ID: "CASCA-CAMADA-EXTRA-VERSAO"
DATA_ISO: "2026-12-31T00:25:07Z"
AGENTE: "DOT/Jarvis"
OWNER: "CentralDark Visual"
REPO: "ServerVpss/CentralDark"
BRANCH: "VPS local, sem commit"
MAIN_SHA: "964c635af964d5c295e7cec6c9388d31c6d5fe8f"
HEAD_SHA: "ba5fb43a6eef45bea2e5239135dab3d477220759"
BLOB_SHA: "098b6c17920a17f4afeaec4ee8193c5e9f4f03d4"
ARQUIVO: "CentralDark-Core/apps/modulos/HERMES-CORE/plugins/centraldark-visual/source/portal-casca.css; CentralDark-Core/apps/modulos/HERMES-CORE/plugins/centraldark-visual/source/sidebar-search.tsx; CentralDark-Core/apps/modulos/HERMES-CORE/plugins/centraldark-visual/package/desktop/plugin.js; CentralDark-Core/apps/modulos/HERMES-CORE/plugins/centraldark-visual/README.md"
LINHA: "CSS seamless header; SidebarSearch native passive getVersion."
DESCOBERTA: "CHEFE marcou camada visivel do topo e referencia da Casa com versao e atualizacao."
HIPOTESE: "Fundo continuo do header e leitura passiva da versao do host; preservar UpdateRow oficial."
CAUSA: "Header sticky tinha fundo/borda arredondada distintos; Casa mostra versao Desktop e sinal de update; Webapp cliente update check unsupported browser-hosted."
BASELINE_T0: "Bundle fa1205aaeb48ec5656e1dccfd3d8703d888a91accd8d3e22aa18cbd275917d3d; PID 583962."
MENOR_DELTA: "CSS fundo unificado, largura e alinhamento; portal de versao nativa no fim e leitura getVersion; nao alterar PortalUpdateRow."
TESTE: "build.mjs e verify.mjs PASS; recarga nativa duas etapas; scroll fim; captura mostra header sem card, vgit.4596b6b, sino e gear; abriu janela de atualizacao nativa sem aplicar."
RESULTADO_T1: "Versao real no fim da barra, coincide com cliente e backend vgit.4596b6b; componente nativo mostra instrucao use hermes update on server host."
CONTRAPROVA: "Overlay fechado; tela Jarvis preservada, sem restart; ausencia de update row condiz com browser bridge supported:false, nao indica que VPS esta em dia."
EVIDENCIA_SHA256: "sidebar-search.tsx=9b0d39126efb2c9795a01ea03cbf119e015bce1f60cfe689cac3d6e03bcb81e0; portal-casca.css=889ee06f4109a36155a3ceab6f4171782a2e68d35a7a56196a8a259f33596943; plugin.js=a4bd455bafbbab6cbc2b7bb6aaaea9d30a2694c6f1ab524cb742a76322dd0624; README.md=4c6b9c2fc159408f6150c7212cf624777534f9719bcd35db5caeecb00c37d14f"
RECIBO: "Capturas CHEFE libfile_eeb52d0e1f908191914b14c31ea13cd8 e libfile_465f957680488191897d3efae2c55b4a; Obsidian real; upstream apps/desktop/src/app/redesign/portal-update-row.tsx, store/update-signal.ts, lib/browser-bridge-stubs.ts e lib/browser-desktop-bridge.ts."
STATUS: "APROVADO visual e versao; update local nao suportado pelo host browser; aceite e MAIN PENDENTES."
DEPENDENCIAS: "Bridge nativo getVersion (passivo); CSS e portal existentes; nenhum pacote novo."
ULTIMO_PASS: "Jarvis aberto, header integrado, rodape vgit.4596b6b, sino preservado; sem commit."
NEXT_CURSOR: "CHEFE conferir; eventual atualizacao servidor e publicacao exigem escopo proprio autorizado."
FIXED_POINT: "PENDENTE aceite visual e publicacao MAIN."
~~~

## CD-CASCA-PLUGIN-20261230 - Jarvis e arraste intermediario

~~~yaml
MISSION_ID: "CD-CASCA-PLUGIN-20261230"
CHECKPOINT_ID: "HERMES-CORE"
DELTA_ID: "CASCA-JARVIS-DRAG-PREVIEW"
FINDING_ID: "CASCA-TEXTO-JARVIS-TINT-DRAG"
DATA_ISO: "2026-12-31T00:31:15Z"
AGENTE: "DOT/Jarvis"
OWNER: "CentralDark Visual"
REPO: "ServerVpss/CentralDark"
BRANCH: "VPS local, sem commit"
MAIN_SHA: "964c635af964d5c295e7cec6c9388d31c6d5fe8f"
HEAD_SHA: "ba5fb43a6eef45bea2e5239135dab3d477220759"
BLOB_SHA: "381f9b55dfa31c8d0f12beb340d0820dbdc3c5ae"
ARQUIVO: "CentralDark-Core/apps/modulos/HERMES-CORE/plugins/centraldark-visual/source/portal-casca.css; CentralDark-Core/apps/modulos/HERMES-CORE/plugins/centraldark-visual/package/desktop/plugin.js; CentralDark-Core/apps/modulos/HERMES-CORE/plugins/centraldark-visual/README.md"
LINHA: "CSS Casa prominent Jarvis entry e native 160px collapse preview."
DESCOBERTA: "CHEFE comparou botao Jarvis original sem animacao propria e destacou faixa azul, texto truncado durante drag."
HIPOTESE: "Ajustar espacamento do Jarvis e tratar estado nativo collapse-preview, sem alterar motor."
CAUSA: "Rotulo longo quebrava em 240px; outline nativo tem tint azul, labels ainda visiveis durante transicao abaixo de 160px."
BASELINE_T0: "Bundle a4bd455bafbbab6cbc2b7bb6aaaea9d30a2694c6f1ab524cb742a76322dd0624; PID 583962."
MENOR_DELTA: "Jarvis 44px, fonte ajustada, PenSquare estatico; tint transparente, linha dourada, esconder labels e chevrons durante preview, rodape encaixado, aviso PT-BR."
TESTE: "Build/verify PASS; recarga nativa; captura 240px confirma Jarvis uma linha; drag real 240->80 e 80->aprox238, tela Jarvis preservada."
RESULTADO_T1: "Botao legivel em uma linha, sem animacao continua; comportamento de recolher/expandir nativo continua funcional."
CONTRAPROVA: "Versao e sino preservados, PID 583962; screenshot durante ponteiro pressionado nao obtida pelo CUA, nao declarar prova deste frame intermediario."
EVIDENCIA_SHA256: "portal-casca.css=366cfa4da81919a56e70d2397fa7156e812a73b83ffbf9411df61c1835dd8f89; plugin.js=2849846a3bb8db4a584000b9a48cf84de9de2e74fa9e6b9f7a7cbc1552ec85b1; README.md=3aa43ba938fc1429c5f81e9ed31af6b80aba16a3fa9b8dc754528faa6ac560e9"
RECIBO: "Fotos libfile_fcda2426bc488191a7a3fdcb68f59ffd e libfile_0c880edd42608191a11f75aa6179c5dc; CUA screenshots endpoints; fonte Casa native-sidebar.css e Hermes apps/desktop/src/app/redesign/portal-shell.css, store/global-nav.ts."
STATUS: "APROVADO build e endpoints; PENDENTE prova frame intermediario e aceite humano/MAIN."
DEPENDENCIAS: "CSS scoped plugin, native global-nav-collapse-outline, snapshot threshold oficial; nenhuma dependencia nova."
ULTIMO_PASS: "Jarvis aberto, sidebar expandida aproximadamente 238px, texto em uma linha; sem restart."
NEXT_CURSOR: "CHEFE testar arraste continuo e conferir a aparencia; publicar somente lote autorizado."
FIXED_POINT: "PENDENTE aceite visual e publicacao MAIN."
~~~

## CD-CASCA-PLUGIN-20261230 - mapa integral barra fechada

~~~yaml
MISSION_ID: "CD-CASCA-PLUGIN-20261230"
CHECKPOINT_ID: "HERMES-CORE"
DELTA_ID: "CASCA-MAPA-BARRA-FECHADA"
FINDING_ID: "CASCA-STATUS-COMPACTO-REFERENCIA"
DATA_ISO: "2026-12-31T00:38:39Z"
AGENTE: "DOT/Jarvis"
OWNER: "CentralDark Visual"
REPO: "ServerVpss/CentralDark"
BRANCH: "VPS local, sem commit"
MAIN_SHA: "964c635af964d5c295e7cec6c9388d31c6d5fe8f"
HEAD_SHA: "ba5fb43a6eef45bea2e5239135dab3d477220759"
BLOB_SHA: "824ee10b1664b88600d8ec259bbbe74445ac4e7c"
ARQUIVO: "CentralDark-Core/apps/modulos/HERMES-CORE/plugins/centraldark-visual/source/portal-casca.css; CentralDark-Core/apps/modulos/HERMES-CORE/plugins/centraldark-visual/source/sidebar-search.tsx; CentralDark-Core/apps/modulos/HERMES-CORE/plugins/centraldark-visual/source/group-flyout.tsx; CentralDark-Core/apps/modulos/HERMES-CORE/plugins/centraldark-visual/package/desktop/plugin.js; CentralDark-Core/apps/modulos/HERMES-CORE/plugins/centraldark-visual/README.md"
LINHA: "CSS Closed rail exact Casa treatment; GroupFlyout compact; SidebarSearch PanelLeftOpen."
DESCOBERTA: "Casa ao vivo fechada 56px, logo troca no hover, flyout compacto, footer com logo/bell/gear/update/#; VPS 80px e falta dessas paridades."
HIPOTESE: "Reusar a geometria/estilo da Casa dentro da faixa oficial do host, sem modificar store ou layout engine."
CAUSA: "Casca escondia marca/# no compacto, seletor flyout exigia expandido, top logo nao trocava para expandir. Native faixa mudou 56/160-420 para 80/200-240."
BASELINE_T0: "Bundle 2849846a3bb8db4a584000b9a48cf84de9de2e74fa9e6b9f7a7cbc1552ec85b1; PID 583962."
MENOR_DELTA: "PanelLeftOpen no hover/foco 150ms; footer completo; gap2, rows 40/39/42, oito elementos extras preservados conforme ordem; flyout compacto desktop; grip 12px centrado e linha2x34."
TESTE: "Build/verify PASS; Casa fechada top/fim/hover imagem e AX; VPS recarga: hover logo mostra expandir, rolagem Busca acessivel, Assistentes e ideias submenu sete, Escape fecha, drag 80->aprox239->80."
RESULTADO_T1: "Barra fechada Casa como referencia, mesmos glifos/ordem relativa, footer e flyout restaurados. Mapa completo medidas no README."
CONTRAPROVA: "Preservados Kanban e ROV Livraria e versao nativa, fallback mobile <640, nenhuma alteracao do core. Vista fechada restaurada. Native limite diferente nao mascarado."
EVIDENCIA_SHA256: "sidebar-search.tsx=5b80fbf6dd8768c38214cd97741a283996df9492c75597d3aca8a22667f26d4f; group-flyout.tsx=19d74d872b7f4d6b69a205ec16f8dfd1a77363e8a2770225a7dfa303cca701c7; portal-casca.css=529510dc5c21592aa005476880627c4914f6afcab10ec56c13f33a7227c8b5e5; plugin.js=67894a75cb00ba01afb96832b370dca667f3a281bdbda1803eedc4c5c3af9ab1; README.md=c2430bc0a17374ecfce027c139d50b5eeaca63a787b54f1c6c72aa360d7af361"
RECIBO: "Casa Hermes janela 95031184, VPS Obsidian 59707726, AX width56/80; source Casa native-sidebar.css e global-nav.ts, VPS global-nav.ts; captura compacta real e menu."
STATUS: "APROVADO build/visual/teste focal; PENDENTE aceite visual e publicacao."
DEPENDENCIAS: "Lucide, SDK nativo, portal e CSS existente; nenhum pacote novo."
ULTIMO_PASS: "Ambos fechados, Casca ligada, PID 583962, sem commit."
NEXT_CURSOR: "CHEFE comparar os dois monitores; somente publicar lote autorizado. Faixa oficial permaneceu: nao afirmar pixel-id."
FIXED_POINT: "PENDENTE aceite e publicacao MAIN."
~~~

## CD-SENTINELA-CI-COMPAT-20261230 — teste upstream compatibilidade

~~~yaml
MISSION_ID: "CD-SENTINELA-CI-COMPAT-20261230"
CHECKPOINT_ID: "HERMES-CORE"
DELTA_ID: "CI-UPSTREAM-TEST-V108"
FINDING_ID: "PYTHON-SHARD2-FLUSH-MOA"
DATA_ISO: "2026-12-31T01:13:02.178095+00:00"
AGENTE: "DOT/Jarvis"
OWNER: "Hermes upstream / tests/tools"
REPO: "ServerVpss/CentralDark"
BRANCH: "Bancada nuvem, sem commit"
MAIN_SHA: "11c165c2c187408569b623560a974f97d639fcba"
HEAD_SHA: "11c165c2c187408569b623560a974f97d639fcba"
BLOB_SHA: "1656b94fb919a59e1a58126fb71b437ae4f33435"
ARQUIVO: "tests/tools/test_calls_previous_release.py"
LINHA: "L114-120"
DESCOBERTA: "Python shard 2 falha ImportError flush_pending_moa_usage."
HIPOTESE: "Fixture simula worker inicial sem pré-carregar turn code."
CAUSA: "Teste atual igual pin 4596b6bd; import antecipado ausente em teste, corrigido no upstream 932ca7f9."
BASELINE_T0: "3/4 PASS, 1 ImportError reproduzido na nuvem."
MENOR_DELTA: "Copiar exclusivamente duas linhas oficiais do teste, sem alterar motor."
TESTE: "Python 3.14.11 uv lock; pytest -q tests/tools/test_calls_previous_release.py."
RESULTADO_T1: "4/4 PASS, blob idêntico ao upstream atual."
CONTRAPROVA: "Ruff upstream 0; CI oficial 52874767926 verde; diff check PASS; nenhum arquivo de motor alterado."
EVIDENCIA_SHA256: "tests/tools/test_calls_previous_release.py=7875c4c4e5f8f43e0bef2f5842e0f220f660c1d6a1c279bfb3514fca20e7bbf0"
RECIBO: "https://github.com/ServerVpss/CentralDark/actions/runs/52872951147/job/163683031157 ; https://github.com/NousResearch/hermes-agent/blob/932ca7f918800d141232facbfdbbed7cbafcdc64/tests/tools/test_calls_previous_release.py"
STATUS: "APROVADO focal, PENDENTE MAIN/CI completo"
DEPENDENCIAS: "uv.lock original, pytest 9.1.1; Python CI 3.14.9 versus nuvem 3.14.11."
ULTIMO_PASS: "4/4 na bancada e CI upstream aprovado."
NEXT_CURSOR: "Preservar candidato, verificar demais jobs e concluir gates."
FIXED_POINT: "PENDENTE publicação/contraprova CI remoto."
~~~

## CD-SENTINELA-CI-COMPAT-20261230 — verificadores próprios e testes Meta-Lupa

~~~yaml
MISSION_ID: "CD-SENTINELA-CI-COMPAT-20261230"
CHECKPOINT_ID: "HERMES-CORE"
DELTA_ID: "CI-CORE-ALIASES-METALUPA"
FINDING_ID: "Ruff-own-verifiers-68"
DATA_ISO: "2026-12-31T01:15:27.390587+00:00"
AGENTE: "DOT/Jarvis"
OWNER: "RASTRO.md; SYSTEM-SENTINEL.yml; GABARITO-RECIBO-TELEGRAM.md; meta-lupa"
REPO: "ServerVpss/CentralDark"
BRANCH: "Bancada nuvem, sem commit"
MAIN_SHA: "11c165c2c187408569b623560a974f97d639fcba"
HEAD_SHA: "11c165c2c187408569b623560a974f97d639fcba"
BLOB_SHA: "3500179abefd6aa819be7233e94aff4635181711"
ARQUIVO: "CentralDark-Core/scripts/verify_recibo_telegram_gabarito.py; CentralDark-Core/scripts/trigger-fabric/system_sentinel.py; CentralDark-Core/scripts/trigger-fabric/rastro_fiscal.py; CentralDark-Core/.agents/skills/meta-lupa/testes/test_attest_unit.py; CentralDark-Core/.agents/skills/meta-lupa/testes/test_evolution_gate.py; CentralDark-Core/.agents/skills/meta-lupa/testes/test_intent_router.py"
LINHA: "16 + 16 + 31 + 5 diagnósticos nos arquivos próprios"
DESCOBERTA: "Ruff legado afeta verificadores próprios e testes de Meta-Lupa."
HIPOTESE: "Trocar aliases equivalentes, remover diretivas supérfluas e explicitar SHA1 Git como identidade, sem mudar guardas."
CAUSA: "Aliases antigos regex/UTC, Z, exceção sem uso, noqa redundante e cálculo do objeto Git SHA-1."
BASELINE_T0: "5720 alertas após delta fixed-point; 68 diagnósticos nestes 6 arquivos."
MENOR_DELTA: "Corrigir 16 regex Telegram, 16 aliases Sentinela, 31 RASTRO (SHA1 Git mantém identidade; usedforsecurity=False para compatibilidade), 5 noqa não usados em testes; sem mudanças em testes de validação nem configuração."
TESTE: "Antes/depois: Telegram 6, Sentinela 1, RASTRO 56, Meta-Lupa attest 7, evolution 40, intent 11; todos 121 PASS. Ruff focal passa nos 6 arquivos."
RESULTADO_T1: "Ruff global 5729→5652; nenhum motor ou gate alterado."
CONTRAPROVA: "Regex e UTC aliases idênticos em Python; casos negativos de falso verde, recibo e mock; nenhum efeito real em provedor."
EVIDENCIA_SHA256: "CentralDark-Core/scripts/verify_recibo_telegram_gabarito.py=03abbfc29db22ed84ba319c15d5609f1b59333584e5025b7859ad09d2c625f00; CentralDark-Core/scripts/trigger-fabric/system_sentinel.py=fc648fbca4a7b995b2d428ca1c1d61d48460cfdac5dde0e26cd18967c83095ca; CentralDark-Core/scripts/trigger-fabric/rastro_fiscal.py=49123dbf692444fe9b02fda9e40df7bc956d7352a3fca3d3751b7e6b08f21c98; CentralDark-Core/.agents/skills/meta-lupa/testes/test_attest_unit.py=209bda88f2d04465e7230e39ad1dd3ae3ce0adcd69479db68bf32f9cf1493d7f; CentralDark-Core/.agents/skills/meta-lupa/testes/test_evolution_gate.py=2fce405d31bb8c252706c23c8b892f6c5e2ff566bf7c7dc592889b3a69d0ad31; CentralDark-Core/.agents/skills/meta-lupa/testes/test_intent_router.py=3d62cd02f709f8f6cd9b31b78192c2bbc0fd1fd705a791d96827c1d051975eb4"
RECIBO: "https://github.com/ServerVpss/CentralDark/actions/runs/52872951147/job/163683030977"
STATUS: "APROVADO focal; PENDENTE CI global"
DEPENDENCIAS: "Ruff 0.15.22; Python 3.12.16 unittest e 3.14.11 pytest."
ULTIMO_PASS: "121/121 neste lote; 77 alertas totais removidos e 4/4 compatibilidade upstream."
NEXT_CURSOR: "Investigar restantes por owner e testes; preservar candidato enquanto gates globais não passam."
FIXED_POINT: "PENDENTE MAIN e CI global."
~~~

## CD-SENTINELA-CI-COMPAT-20261230 — lote 40 alertas verificadores e contratos

~~~yaml
MISSION_ID: "CD-SENTINELA-CI-COMPAT-20261230"
CHECKPOINT_ID: "HERMES-CORE"
DELTA_ID: "CI-CORE-CONTRACT-40"
FINDING_ID: "Ruff-contract-40"
DATA_ISO: "2026-12-31T01:33:26.872917+00:00"
AGENTE: "DOT/Jarvis"
OWNER: "CentralDark-Core/scripts/trigger-fabric"
REPO: "ServerVpss/CentralDark"
BRANCH: "Bancada nuvem, sem commit"
MAIN_SHA: "20d2d1696f4c5fc7e42ddb44602ae7dd88e76354"
HEAD_SHA: "20d2d1696f4c5fc7e42ddb44602ae7dd88e76354"
BLOB_SHA: "48f8e5121124b9c8b2fc9d682f81cd27991f7a7e"
ARQUIVO: "CentralDark-Core/scripts/trigger-fabric/engine_gap_fixed_point.py; CentralDark-Core/scripts/trigger-fabric/engine_gap_probe.py; CentralDark-Core/scripts/trigger-fabric/pr_rov_audit.py; CentralDark-Core/scripts/trigger-fabric/test_rastro_fiscal.py; CentralDark-Core/scripts/trigger-fabric/validate_unified_surface_parity_contract.py; CentralDark-Core/scripts/trigger-fabric/verify_repo_contract.py"
LINHA: "40 diagnósticos em seis arquivos"
DESCOBERTA: "CI remoto após lote 77 confirma 5652 alertas; 40 em verificadores próprios e testes."
HIPOTESE: "Modernizar anotações/aliases e corrigir variáveis de teste sem alterar lógica, contrato ou gate."
CAUSA: "Aliases, generics antigos, noqa redundantes, nomes de fixture, identificação Git SHA-1."
BASELINE_T0: "5652 no CI remoto e bancada; 109 testes e 7 asserts self-test PASS antes."
MENOR_DELTA: "17 anotações engine_gap, 4 aliases repo contract, 4 parity (Git object ID preservado), 3 ROV, 12 RASTRO test fixture."
TESTE: "2 self-tests sem rede (7 asserts), test_verify_repo_contract 6, test_validate_unified_surface_parity_contract 30, test_pr_rov_receipt_verifier 17, test_rastro_fiscal 56; antes/depois PASS."
RESULTADO_T1: "40 removidos; Ruff integral 5652→5612; seis arquivos lint-zero."
CONTRAPROVA: "Testes negativos mantidos; não houve execução de rotas reais, mudanças em gates ou motor."
EVIDENCIA_SHA256: "CentralDark-Core/scripts/trigger-fabric/engine_gap_fixed_point.py=4e608039ebf333b33610e08d8c5a19d5fce3cd8f650f23fbd62699b73aec0b51; CentralDark-Core/scripts/trigger-fabric/engine_gap_probe.py=f9583005a5a10279169229c6a5ed405b34f78f1e409884042796e7559c36be16; CentralDark-Core/scripts/trigger-fabric/pr_rov_audit.py=0b8102a2085e84ad15f87fc1b2ff23191461020bddd5261c9c367e54792c6f07; CentralDark-Core/scripts/trigger-fabric/test_rastro_fiscal.py=76c187f311d810e29d9ca394c9843b29972440449a6affabebb3327c75861e64; CentralDark-Core/scripts/trigger-fabric/validate_unified_surface_parity_contract.py=32cb022478a716e13510ff0242f4e57ea72cf46438022a654d54e98b18e2e9d9; CentralDark-Core/scripts/trigger-fabric/verify_repo_contract.py=9d05c38160602c0e1e5e66a3f143b4508802c82f047764f07ee36cfcbba16810"
RECIBO: "https://github.com/ServerVpss/CentralDark/actions/runs/52877647731/job/163701737895"
STATUS: "APROVADO focal; RUFF integral pendente"
DEPENDENCIAS: "Python 3.12.16, PyYAML 6.0.3 local, Ruff 0.15.22; sem novas deps para o lote."
ULTIMO_PASS: "109/109 unitários +7 self-test antes/depois; CI anterior 5652 confirmado."
NEXT_CURSOR: "Aguardar única confirmação do lote; seguir nos demais sem repetir."
FIXED_POINT: "PENDENTE MAIN e CI remoto integral."
~~~

## CD-CASCA-PLUGIN-20261230 — instalação nativa Casa 22h24

~~~yaml
MISSION_ID: "CD-CASCA-PLUGIN-20261230"
CHECKPOINT_ID: "HERMES-CORE"
DELTA_ID: "CASCA-CASA-INSTALACAO-NATIVA"
FINDING_ID: "CASCA-CASA-AUSENTE"
DATA_ISO: "2026-12-31T01:24:56Z"
AGENTE: "DOT/Jarvis"
OWNER: "CentralDark Visual + locale-pt-br"
REPO: "ServerVpss/CentralDark"
BRANCH: "Casa nativa, checkout 11c165c2"
MAIN_SHA: "20d2d1696f4c5fc7e42ddb44602ae7dd88e76354"
HEAD_SHA: "11c165c2c187408569b623560a974f97d639fcba"
BLOB_SHA: "bc52c4d672f6ebd9a3cff75c09651328de0635d6"
ARQUIVO: "CentralDark-Core/apps/modulos/HERMES-CORE/plugins/centraldark-visual/package/desktop/plugin.js"
LINHA: "Pacote 5 arquivos e locale independente"
DESCOBERTA: "Casa atualizou o Hermes mas Casca ainda ausente de plugins e desktop-plugins."
HIPOTESE: "Instalar pacote existente na descoberta de plugins do host local, sem recompilar o motor."
CAUSA: "Pacote publicado presente no checkout, não instalado externamente."
BASELINE_T0: "Casa HEAD 11c165c2; plugin ausente; locale SHA 08c9bdbf524291571a1a5480b35acd814486a851c71b3f35a00a5a4eee04ea3d."
MENOR_DELTA: "Copiar 5 arquivos verificados para HERMES_HOME/plugins/centraldark-visual; atualizar locale da mesma revisão com backup; enable sem override; recarregar plugins locais no Market."
TESTE: "CLI enable exit0 e gateway reload sem restart; reconciliador Desktop nativo criou marker e plugin.js idêntico; captura da barra CentralDark com Jarvis/ROV, 240px e idioma PT-BR."
RESULTADO_T1: "Bundle e locale byte a byte iguais à VPS; PID Desktop 30632 preservado. Versão plugin 1.0.0."
CONTRAPROVA: "Pacote e locale continuam externos ao motor; marker source local; sem ação no gateway remoto; OFF/ON independente na Casa e paridade integral não avaliados."
EVIDENCIA_SHA256: "plugin.js=67894a75cb00ba01afb96832b370dca667f3a281bdbda1803eedc4c5c3af9ab1; locale-pt-br=17eae9b75ce2c57206d500f6a849a185383de19260305df24af35871e7eeeb96"
RECIBO: "https://github.com/ServerVpss/CentralDark/commit/11c165c2c187408569b623560a974f97d639fcba"
STATUS: "APROVADO instalação/recarga e bytes; PENDENTE paridade funcional integral"
DEPENDENCIAS: "Hermes Desktop nativo, lifecycle SDK, locale independente."
ULTIMO_PASS: "Recarga nativa visual e hashes confirmados."
NEXT_CURSOR: "CHEFE compara Casa/VPS; se houver diferença, corrigir só plugin por fonte/viewport; sem patch motor."
FIXED_POINT: "PENDENTE teste funcional completo na Casa."
~~~

## CD-SENTINELA-CI-COMPAT-20261230 — lote focal 17

~~~yaml
MISSION_ID: "CD-SENTINELA-CI-COMPAT-20261230"
CHECKPOINT_ID: "HERMES-CORE"
DELTA_ID: "CI-CORE-CONTRACT-17"
FINDING_ID: "Ruff-verified-maintenance-17"
DATA_ISO: "2026-12-31T01:42:24.473195+00:00"
AGENTE: "DOT/Jarvis"
OWNER: "CentralDark-Core/scripts"
REPO: "ServerVpss/CentralDark"
BRANCH: "Bancada nuvem, sem commit"
MAIN_SHA: "ec32f9c33ef22eaf3d7c4076a39a9ae75c8c2e34"
HEAD_SHA: "ec32f9c33ef22eaf3d7c4076a39a9ae75c8c2e34"
BLOB_SHA: "5f2d9b9038ebbc18a826c668893370e110017a74"
ARQUIVO: "CentralDark-Core/scripts/centraldark-inventory-reconcile.test.py; CentralDark-Core/scripts/ci/verify_status_badge_coverage.test.py; CentralDark-Core/scripts/ci/workflow_dedupe_radar.py; CentralDark-Core/scripts/hermes/test_verified_checkpoint.py; CentralDark-Core/scripts/hermes/verified-checkpoint.py; CentralDark-Core/scripts/trigger-fabric/verify_jukebox.py"
LINHA: "17 diagnósticos em seis arquivos"
DESCOBERTA: "Lote 40 publicado e relido na MAIN ec32f9c3; Ruff local 5612. PR #2344 tem 2031 arquivos diferentes, nenhum em CentralDark-Core; sem sobreposição."
HIPOTESE: "Explicitar o comportamento padrão de subprocess.run e substituir aliases equivalentes sem alterar verificações."
CAUSA: "12 chamadas sem check explícito, 2 formatações %s, 1 alias UTC, 2 aliases regex."
BASELINE_T0: "Ruff 5612; 22 testes, radar self-test, Jukebox self-test e inventário real; 3 fixtures Git antes PASS."
MENOR_DELTA: "check=False explícito mantém o retorno não-zero para as verificações existentes; f-string preserva texto; UTC e re.MULTILINE equivalentes."
TESTE: "Inventário 12, checkpoint 7, cobertura de badges 3; radar self-test 5 asserts, Jukebox 5 negativos, 3 fixtures Git, Jukebox real PASS antes e depois."
RESULTADO_T1: "Ruff 5612→5595, 17 correções; lint focal zero, nenhum novo grupo de diagnósticos."
CONTRAPROVA: "Falhas, bloqueio flock, adulteração do journal e ausência de badge continuam recusados; fixture Git sem base retorna vazio. Não alterou motor, workflows, regras nem endpoints; Admin e health HTTP 200."
EVIDENCIA_SHA256: "CentralDark-Core/scripts/centraldark-inventory-reconcile.test.py=1912e1e5e86d473aff318daf9d346e990906e433460bd890fd2512fef5b8f47d; CentralDark-Core/scripts/ci/verify_status_badge_coverage.test.py=a2c6edf9cf09f47d2f7bb676633eda80beab2361c133929825ac2dcdc0537f40; CentralDark-Core/scripts/ci/workflow_dedupe_radar.py=6a8c9d37b1c6312f00d2c6441a598cf6d664ee9d280111e3f13bd2d15d76dd33; CentralDark-Core/scripts/hermes/test_verified_checkpoint.py=8ad2a270e9f1788678e8892e36fa229587af94e03318fe468f3758cf32cd3fdd; CentralDark-Core/scripts/hermes/verified-checkpoint.py=7f9ee81e7cc5206ed0485669b78651ebe0653adf12d37e3b12b0b706d7588dee; CentralDark-Core/scripts/trigger-fabric/verify_jukebox.py=9dd1b23295060b2a0d097b0b76a40f30d5425798db621949e2107f3b899f12c6"
RECIBO: "https://github.com/ServerVpss/CentralDark/commit/ec32f9c33ef22eaf3d7c4076a39a9ae75c8c2e34"
STATUS: "APROVADO focal; Ruff integral e CI remoto pendentes"
DEPENDENCIAS: "Python 3.12.16; projeto >=3.11; Ruff 0.15.22; nenhuma nova dependência."
ULTIMO_PASS: "22/22 unitários, 13 asserts focais e 1 verificação real do Jukebox PASS antes/depois."
NEXT_CURSOR: "Aguardar confirmação única para publicar apenas o lote; monitorar CI e continuar próximo delta."
FIXED_POINT: "PENDENTE MAIN deste lote e CI integral."
~~~

## CD-SENTINELA-CI-COMPAT-20261230 — BOOT/Guard lote focal 20

~~~yaml
MISSION_ID: "CD-SENTINELA-CI-COMPAT-20261230"
CHECKPOINT_ID: "HERMES-CORE"
DELTA_ID: "CI-CORE-BOOT-GUARD-20"
FINDING_ID: "Ruff-boot-guard-stale-tests"
DATA_ISO: "2026-12-31T01:52:57.943894+00:00"
AGENTE: "DOT/Jarvis"
OWNER: "CentralDark-Core/scripts/trigger-fabric, HERMES-CORE/plugins/centraldark-runtime-guard, central-horario e scripts/hermes"
REPO: "ServerVpss/CentralDark"
BRANCH: "Bancada nuvem, sem commit"
MAIN_SHA: "ac9eb4fa647597d025edb0d611d68d2c72b0360b"
HEAD_SHA: "ac9eb4fa647597d025edb0d611d68d2c72b0360b"
BLOB_SHA: "36af597c8ab8e03bb7a69419ed2de36ae42f4293"
ARQUIVO: "CentralDark-Core/apps/modulos/HERMES-CORE/plugins/centraldark-runtime-guard/__init__.py; CentralDark-Core/central-horario/python.py; CentralDark-Core/scripts/hermes/centraldark-entry.py; CentralDark-Core/scripts/trigger-fabric/centraldark_full_trigger_boot.py; CentralDark-Core/scripts/trigger-fabric/test_centraldark_full_trigger_boot.py"
LINHA: "20 diagnósticos e duas falhas de teste por referência desatualizada"
DESCOBERTA: "BOOT: 40 PASS, fixture Git falhou esperando main-sha:rel em vez de main-sha:./rel. Guard: NameError no self-test, constante removida. CI MAIN atual ainda pending; CI lote 2 superseded antes dos jobs."
HIPOTESE: "Ajustar fixtures para refletir o código vigente e provar comportamento em Git real isolado; aliases equivalentes e check explícito."
CAUSA: "Fixture antiga sem ./ ignora resolução de path relativo à pasta Core; self-test referencia DEFAULT_MEMORIA_INGEST_TOKEN_FILE que foi substituída por DEFAULT_MEMORIA_INGEST_TOKEN_NAME."
BASELINE_T0: "Ruff 5595; BOOT falha após 40 PASS; guard self-test NameError; checkpoint 7 e relógio 5+JS PASS."
MENOR_DELTA: "11 lints BOOT, 4 guard, 3 hora, 2 entry; atualizar duas fixtures Git e constante guard, acrescentar contraprova real Git em Core aninhado. Não alterar lógica de autorização, shell replay, caminho de produção ou gate."
TESTE: "BOOT 45 PASS incluindo Git real com remoto simulado e CRLF; guard self-test PASS (14 reportados pelo script); checkpoint 7; relógio 5 fixtures e JS nativo; 4 fixtures token fictício."
RESULTADO_T1: "Ruff 5595→5575, 20 alertas removidos e nenhum grupo novo. Duas falhas locais reproduzidas agora verdes. 8 alertas shell intocados (S602 1 e S604 7); investigar separadamente, sem suprimir."
CONTRAPROVA: "Git real em Core abaixo da raiz: CRLF normalizado aceita, mudança de conteúdo recusa; caminho token default/override/env/ausente somente com dados fictícios; nenhum acesso/set de credenciais reais. Motor e gates intactos."
EVIDENCIA_SHA256: "CentralDark-Core/apps/modulos/HERMES-CORE/plugins/centraldark-runtime-guard/__init__.py=2e7d8082bae2d911c04c1c361cf7e615789c48a4e60b5d4245df3bf670ddfff7; CentralDark-Core/central-horario/python.py=b3fcf46f1cf0ef057252d87b79f0650db2766a3c27bb0c423e743fd2211f7517; CentralDark-Core/scripts/hermes/centraldark-entry.py=b665b502c9304312f07927177b98dff79097bfb1f420650e28f4c0fdccb7814f; CentralDark-Core/scripts/trigger-fabric/centraldark_full_trigger_boot.py=fc8309b1d7aff70864fb934bfaef265cd7a6aaca1d7d7ec7a1402b97ad2852d9; CentralDark-Core/scripts/trigger-fabric/test_centraldark_full_trigger_boot.py=c941f144ed374711230183158e3d6f0ee9525b18d52287d8f828242f7d8383dc"
RECIBO: "https://github.com/ServerVpss/CentralDark/actions/runs/52880762592"
STATUS: "APROVADO focal; CI remoto e lint integral pendentes"
DEPENDENCIAS: "Python 3.12.16, git, Node, Ruff 0.15.22; sem nova dependência."
ULTIMO_PASS: "45 BOOT + 7 checkpoint + self-tests/fixtures; HEAD anterior ac9eb4fa publicado e relido."
NEXT_CURSOR: "Pedir autorização única para lote e preferir publicar quando CI atual iniciar para não cancelar a execução em fila; se CHEFE preferir publicar agora, respeitar a decisão."
FIXED_POINT: "PENDENTE MAIN deste lote e CI integral."
~~~

## CD-SENTINELA-CI-COMPAT-20261230 — Action-lock: checkout limpo

~~~yaml
MISSION_ID: "CD-SENTINELA-CI-COMPAT-20261230"
CHECKPOINT_ID: "HERMES-CORE"
DELTA_ID: "CI-CLEAN-WORKTREE-LOCKED-USES"
FINDING_ID: "PYTHON-SHARD6-CLEAN-WORKTREE"
DATA_ISO: "2026-12-31T02:13:17.963720+00:00"
AGENTE: "DOT/Jarvis"
OWNER: "tests/ci/test_clean_worktree_check.py"
REPO: "ServerVpss/CentralDark"
BRANCH: "Bancada cloud; sem commit"
MAIN_SHA: "e2f11cd1a91d01d64079a9031dc64fdfdb7a9380"
HEAD_SHA: "e2f11cd1a91d01d64079a9031dc64fdfdb7a9380"
BLOB_SHA: "960ac1ab2b3cda51f3a6a7357b8f26dd2a9b1925"
ARQUIVO: "tests/ci/test_clean_worktree_check.py"
LINHA: "USES e comparações de último step e override de mode; fixtures parametrizadas"
DESCOBERTA: "CI shard6 163701738005: 21065 testes PASS, 1 FAIL, 201 skips; 9 jobs são reconhecidos incorretamente porque usam o prefixo local de Actions-lock."
HIPOTESE: "Reconhecer as duas grafias exatas do mesmo action sem alterar proteção ou workflow."
CAUSA: "GitHub Actions-lock migrou 159 referências locais ./ para $/ em ba5fb43a (necessário à proteção). O teste oficial de checkout limpo permaneceu preso à grafia ./."
BASELINE_T0: "Reprodução local: 1 FAIL e 8 PASS no teste original. Tentativa de restaurar referências oficiais ./ em bancada foi descartada: incompatível com proteção lock e testes já migrados. Nenhuma alteração de workflow persistiu."
MENOR_DELTA: "Set com as duas grafias exatas do action; aplicar classificação tanto ao último step como à detecção de override mode. 2 fixtures (grafias) validam 4 violações por variante."
TESTE: "25 PASS: checkout limpo, checks independentes, concorrência CI, graph workflow e Docker concurrency. Ruff arquivo zero. PR 2344 2031 paths auditados, sem conflito."
RESULTADO_T1: "O teste vermelho reproduzido está verde localmente. Nenhuma alteração de workflow/action-lock/motor. CI atual confirmou Ruff 5575, ainda vermelho."
CONTRAPROVA: "Recusa action diferente, if always(), mode off e sparse checkout omitindo action nas duas grafias; 8 negativos. Outro vermelho managed runtime resolução permanece 70 sites/57 arquivos, 55 em skills e 15 nos demais owners do Core, não afrouxar guard."
EVIDENCIA_SHA256: "tests/ci/test_clean_worktree_check.py=de1892f7595f48effc945a4735fc648fffa3fc7085abdf90156a6196eaf52024"
RECIBO: "https://github.com/ServerVpss/CentralDark/actions/runs/52877647731/job/163701738005"
STATUS: "APROVADO focal; aguardando MAIN, CI remoto e restante"
DEPENDENCIAS: "Python 3.14.11 ambiente CI compatível, pytest, ruamel.yaml; nenhum pacote novo."
ULTIMO_PASS: "25/25 e lint focal zero; CI PRE 1 FAIL local e remoto."
NEXT_CURSOR: "Confirmação única do CHEFE para publicar lote; manter lock e investigar sites de resolução por owner sem excluir em bloco."
FIXED_POINT: "PENDENTE publicação e CI global."
~~~

## CD-CASCA-PLUGIN-20261230 — Isolamento do teste de credenciais Vercel

~~~yaml
MISSION_ID: "CD-CASCA-PLUGIN-20261230"
CHECKPOINT_ID: "HERMES-CORE"
DELTA_ID: "CI-UPSTREAM-VERCEL-FINALIZER"
FINDING_ID: "SHARD4-VERCEL-FIXTURE-LIFETIME"
DATA_ISO: "2026-12-31T03:18:00+00:00"
AGENTE: "DOT/Jarvis"
OWNER: "Hermes oficial / tests/terminal_backends"
REPO: "ServerVpss/CentralDark"
BRANCH: "MAIN candidata; autorização pendente"
MAIN_SHA: "7df578e1b29c9380782e108ca580686f7a0a3771"
HEAD_SHA: "7df578e1b29c9380782e108ca580686f7a0a3771"
BLOB_SHA: "aa3d7fe5878ddabd944f7941c36d210fe92d1355"
ARQUIVO: "tests/terminal_backends/test_vercel_sandbox_profile_credentials.py"
LINHA: "test_a_recreated_sandbox_rereads_the_profiles_credentials"
DESCOBERTA: "CI shard4 job 163730315066 falhou na assertiva wire.requests == [] por POST /v1/sandboxes/sbx_4/stop com credenciais fictícias do caso anterior. Teste e implementação idênticos ao Hermes oficial em bd123b4209f0c139b1a0be49cca842ae23abb975."
HIPOTESE: "A finalização assíncrona do sandbox de teste anterior alcançou o recorder HTTP da fixture seguinte."
CAUSA: "O teste de renovação não encerrava explicitamente o ambiente criado. BaseEnvironment.__del__ delega cleanup a worker quando outro perfil está no contexto. Reproduzido com retenção controlada do objeto anterior e drenagem de seu callback real durante a fixture seguinte."
BASELINE_T0: "Blob teste 8c51789178b4a7c0d00fe13706ad534a6bbbba7a; runtime 0a057f58b2b72bbbf5b9efac83b92b156fcd8abe. Suite original normal 14/14; cronograma controlado 5 PASS, 1 FAIL com mesmo método/path/token/team sintéticos do CI."
MENOR_DELTA: "Somente teste: try/finally cleanup explícito enquanto recorder está instalado, no escopo B-rotated; assertiva adicional prova um stop com credencial e time rotacionados. Preserva a recusa e assertiva sem requests do caso seguinte."
TESTE: "Python 3.14.11, Vercel SDK 0.7.2 travado, Ruff focal PASS e diff --check PASS; cronograma controlado 6/6, suíte inteira com cronograma controlado 14/14, suíte normal 14/14. Todos HTTP simulados pela fixture oficial, sem chamar serviço."
RESULTADO_T1: "Mesmo cronograma não contamina o recorder seguinte. Motor e proteções de credenciais inalterados."
CONTRAPROVA: "Git status somente arquivo de teste no clone oficial; blob runtime idêntico 0a057f58b2b72bbbf5b9efac83b92b156fcd8abe. O teste novo continua exigindo recusa sem request. Não usar retry de CI como prova de causa."
EVIDENCIA_SHA256: "teste bcf25c84c87fac9330c09090e9d4b3f2e0d1a9c2080d0c449cf893928a333f49; sonda controlada externa acc4f28c7c4298c77ada07e656f0ad524853ce013acde55547d999eb6057404f"
RECIBO: "https://github.com/ServerVpss/CentralDark/actions/runs/52884768568/job/163730315066; https://github.com/NousResearch/hermes-agent/blob/bd123b4209f0c139b1a0be49cca842ae23abb975/tests/terminal_backends/test_vercel_sandbox_profile_credentials.py"
STATUS: "APROVADO candidato focal; PENDENTE autorização MAIN e novo CI. Lint e resolução de runtime próprios continuam falhos."
DEPENDENCIAS: "pytest 9.1.1 e SDK Vercel 0.7.2 já travados; nenhuma dependência nova."
ULTIMO_PASS: "14/14 normal e 14/14 cronograma controlado; Ruff focal verde; runtime oficial intacto."
NEXT_CURSOR: "Publicar teste e recibo no checkpoint existente após confirmação; reavaliar CI exato, seguir nos demais erros próprios sem isenções genéricas."
FIXED_POINT: "PENDENTE novo CI da MAIN e demais erros."
~~~

## CD-CASCA-PLUGIN-20261230 — Revisão focal de resolução das fixtures e lint

~~~yaml
MISSION_ID: "CD-CASCA-PLUGIN-20261230"
CHECKPOINT_ID: "HERMES-CORE"
DELTA_ID: "CI-RESOLUTION-FIXTURES-3-LINT-2"
FINDING_ID: "FIXTURES-PROPRIAS-PATH-LEGITIMO"
DATA_ISO: "2026-12-31T03:25:00+00:00"
AGENTE: "DOT/Jarvis"
OWNER: "Testes próprios CentralDark / ratchet oficial de resolução"
REPO: "ServerVpss/CentralDark"
BRANCH: "MAIN candidata; autorização pendente"
MAIN_SHA: "bbbbd1ff7e047b55f9d86d2be9ef4d98fbdc126c"
HEAD_SHA: "bbbbd1ff7e047b55f9d86d2be9ef4d98fbdc126c"
BLOB_SHA: "44f1b193c118a5b88d86fcc85c94fd28ef39229b; 2871d8700190aea1509631d682f569c3c456b4a5"
ARQUIVO: "tests/fixtures/resolution_allowlist.json; CentralDark-Core/scripts/vps/centraldark-os-bootstrap-restore.test.py"
LINHA: "3 símbolos: inventory <module>, InventoryTests.setUp, SyncTest.seed_full_package; VaultTests.packet e run_owner"
DESCOBERTA: "CI shard4 anterior listou 70 sites de resolução sem revisão, três são fixtures offline próprias. Lint atual job 163749487157 tem 5575 erros, dois em fixture de restauração."
HIPOTESE: "Para fixtures que exercitam o PATH do próprio ambiente e um Git simulado, escolher runtime gerenciado altera o teste. O guard oficial prevê uma linha específica justificada. Dois achados Ruff em fixture Vault são defaults não declarados."
CAUSA: "O ratchet isenta tests/scripts na raiz, mas nossos testes estão sob CentralDark-Core/scripts; não são subprocessos Hermes nem runtimes gerenciados. O teste Vault não declarava UTF-8 e check=False."
BASELINE_T0: "70 sites globais comprovados no log; 3/3 focalmente detectados pelo visitante AST oficial. Ruff fixture Vault 2 erros; 10 testes offline PASS antes."
MENOR_DELTA: "Adicionar apenas três linhas de revisão exatas, com motivo, preservando todos os registros anteriores e os dois gates. Não isentar diretórios nem código operativo. Declarar encoding UTF-8 e check=False no teste Vault, cujo retorno é validado pelo próprio teste."
TESTE: "3 testes de inventário (flock, recepção e Git sujo), 2 testes de pacote de skills (origin local, drift e backup), 5 testes Vault (checksum, conteúdo adulterado e restauro em diretório temporário): 10/10 antes e 10/10 depois; Python 3.12 sandbox sem rede, git protocol file. Ruff 0.15.22 fixture Vault 2→0. Gate focal 3→0; caso novo de node não revisado recusado pelos dois gates."
RESULTADO_T1: "Três casos legítimos revisados e dois avisos lint eliminados na bancada; projeção global 67 sites e 5573 erros, não medição de CI novo."
CONTRAPROVA: "JSON anterior preservado exatamente, sem alteração do algoritmo do ratchet; todos os arquivos de teste de inventário/sync e scripts operativos byte-idênticos ao MAIN. Nenhum script ofensivo incluído, nenhuma regra removida, sem acesso a VPS/Casa."
EVIDENCIA_SHA256: "allowlist c6f0548f4eb4f45c80b069257ede53f26d38683cced232d121be5ab723bbd6c7; prova focal f1ac0f94903efa6b8542ee8acc7c47b8eb38bf69686a40d6f3f9739feb976f58; Vault test aab6c4caab19eb61e63d4a540b4eca87e1982ec78fed9694004c5a6d96933158"
RECIBO: "https://github.com/ServerVpss/CentralDark/actions/runs/52884768568/job/163730315066; https://github.com/ServerVpss/CentralDark/actions/runs/52892926254/job/163749487157"
STATUS: "APROVADO lote focal; PENDENTE autorização de publicação e CI global. Restantes não dispensados."
DEPENDENCIAS: "Ruff 0.15.22 e ratchet oficial; bash, git e flock do ambiente da fixture, nenhuma dependência nova."
ULTIMO_PASS: "10/10 testes antes/depois, Ruff focal 0, três sites legítimos com revisão individual, contraprova negativa PASS."
NEXT_CURSOR: "Após confirmação publicar somente dois arquivos e checkpoint. Reavaliar CI; continuar casos próprios benignos e preservar gates."
FIXED_POINT: "PENDENTE CI global e demais sites/erros."
~~~
