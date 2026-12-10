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

