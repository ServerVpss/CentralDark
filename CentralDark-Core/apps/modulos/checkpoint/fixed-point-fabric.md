# Checkpoint único — Fixed Point Fabric

> Owner: fixed-point-fabric. Arquivo único de continuidade deste módulo, não nova governança, segundo ledger ou substituto do RASTRO/HUD canônico. A criação do checkpoint é documental: não redefine missões técnicas em andamento.

## Contrato permanente de continuidade (decisão do CHEFE)

**!COMPACTAR / !CHECKPOINT / !CHECKPOINTS:** consumir [RULES — COMPACTAR](../../../RULES.md#compactar). Este é o checkpoint único do módulo: preservar intenção, critérios, estados do roadmap/checklist, último PASS, provas, recibos, pendências e NEXT_CURSOR na síntese; detalhes materiais permanecem recuperáveis no mesmo RASTRO/owner. Não substituir histórico, alterar missão ativa, criar arquivo concorrente ou declarar conclusão por compactação. Novo chat recupera o mesmo arquivo pelo BOOT e revalida somente estado material alterado. <!-- CENTRALDARK_COMPACTAR_CONTINUIDADE_20261210 -->


1. Usar sempre este mesmo arquivo, na pasta checkpoint, ao lado da pasta fonte deste módulo. Não criar CHECKLIST-2, ROADMAP-V2, arquivos por agente/data/fase ou cópias ativas concorrentes.
2. Na entrada, ler BOOT → LEIA → owner → este checkpoint → RASTRO da missão. Recuperar o último estado comprovado, HEAD, provas e NEXT_CURSOR. Se a missão estiver EM_ANDAMENTO ou PENDENTE, retomá-la sem limpar nem reiniciar o checklist.
3. Um escritor por escopo. Atualizar este arquivo após cada delta material: intenção, ação, motivo, arquivos, comando/versão, exit code, evidência, contraprova, SHA/recibo e próximo passo. Manter roadmap e checklist coerentes; UNKNOWN nunca é PASS.
4. Ao alcançar o FIXED_POINT, concluir todos os critérios obrigatórios e marcar ROADMAP=CONCLUIDO e CHECKLIST=CONCLUIDO. Preservar o estado final completo, com receitas reproduzíveis, limitações resolvidas e links de prova. Commitar pelo fluxo Git vigente, conferir a revisão publicada na MAIN e o readback. Não substituir um snapshot final ainda não preservado.
5. Uma nova arquitetura só inicia após a anterior estar concluída e preservada na fonte da verdade. Registrar o commit final anterior, recuperar a última arquitetura funcional e suas receitas. Reutilizar este MESMO caminho: substituir apenas o bloco da missão corrente por novo GOAL, roadmap e checklist do delta. Manter este contrato, links dos owners e referência ao último snapshot concluído. Não acumular roadmaps antigos no arquivo ativo. O histórico Git preserva as versões anteriores; nunca reescrever ou apagar esse histórico.
6. Consolidar aprendizado e arquitetura funcional nos owners existentes (documentação, testes e receitas pertinentes deste módulo). Cada receita deve indicar propósito, pré-requisitos, revisão, caminho relativo, comando, resultado esperado, prova real, contraprova e rollback. Referenciar a receita, não duplicá-la nem inventar PASS. Não apagar código, dados, provas, receitas ou documentação funcional quando reiniciar o checklist.
7. Em handoff, gravar e reler o mesmo checkpoint e o RASTRO/HUD correspondente. A nova sessão lê o arquivo e continua pela primeira pendência causal; não troca de método por mudança de agente. Se MAIN ou gates estiverem bloqueados, preservar o candidato, registrar a fronteira e manter a missão PENDENTE. A publicação de documento não comprova integração do consumidor nem deploy.


Histórico: a partir da raiz Git, `git log --follow -- CentralDark-Core/apps/modulos/checkpoint/fixed-point-fabric.md` e `git show <SHA-final>:CentralDark-Core/apps/modulos/checkpoint/fixed-point-fabric.md`. Não usar reset destrutivo, force push ou apagar commits para iniciar outro ciclo.

## Missão corrente — continuidade do owner existente

```yaml
INTENT_ID: "RECUPERAR_DO_RASTRO_FIXED_POINT"
GOAL: "Preservar convergência determinística, baseline protegido, verificação independente e rastro sem falso verde"
STATUS: PENDENTE
ROADMAP: EM_ANDAMENTO
CHECKLIST: EM_ANDAMENTO
REPO: ServerVpss/CentralDark
MAIN_BASE: 5737e152d71d65c64ec7703c662c084efa6177ea
BOOT_BLOB: 6d374990c2d143f92a41affded3ea51950d37f69
LEIA_BLOB: bf655a95352755ea97b519cec5a463d9397c31af
OWNER_CURRENT: CentralDark-Core/apps/modulos/fixed-point-fabric
OWNER_TREE: 55dff8363a18d4795e78c92f871f72b2685899f7
PR_RASTRO: "RECUPERAR_PR_EQUIVALENTE_PELO_OWNER"
CHECKPOINT_PATH: CentralDark-Core/apps/modulos/checkpoint/fixed-point-fabric.md
LAST_CLOSED_MAIN_SHA: PENDENTE_RECUPERAR_ULTIMO_VERDE
LAST_RELEVANT_COMMIT: 8d7260ab1ba672772d3e0f90fd4bff5015bb0ee8
CHECKLIST_PROVED: 3/13
FIXED_POINT: PENDENTE
NEXT_CURSOR: "Recuperar o último recibo de fixed point e executar os testes pertinentes ao contrato do HEAD em fixture isolada; reconciliar somente divergência comprovada."
```

Prioridade inicial: 4 commits de desenvolvimento não merge/não atualização automática de dependências na janela de atividade de 02–09/12/2026, medida no levantamento anterior. Atividade Git não é frequência de uso nem prova de execução. Não reiniciar missões técnicas já existentes nem descartar seus verdes; reconciliar seus recibos ao mesmo arquivo.

### Arquitetura atual e raízes

Fonte `CentralDark-Core/apps/modulos/fixed-point-fabric/`: `src/`, `tests/`, `contracts/FIXED-POINT-FABRIC.yml`, `contracts/fixed-point-receipt.schema.json`, `config/`, `scripts/`, `deploy/`, `screenpipe-pipe/`. Pacote Python centraldark-fixed-point-fabric 1.0.0, Python >=3.11, CLI centraldark-fp. README define duas amostras recentes materialmente iguais, Screenpipe sensor read-only, SQLite/WAL e cadeia SHA-256, lease por escopo, webhook autenticado/deduplicado e last_good_state somente leitura. Contrato atual CANDIDATE_REQUIRES_SAME_HEAD_PROOF: estende MEGAZORD/Screenpipe/Fixed Point, Fable read-only, MetaLupa falsificador, MetaGrill teste de premissas, TLC Horn determinístico. MAIN é fonte da verdade; Casa e VPS são planos de execução. O baseline protegido avança somente com fixed point, contraprova e sem regressão material. Não criar segundo ledger, observador ou promotor.

A localização física deve ser resolvida no ambiente autorizado. Na Casa, manter este arquivo na pasta checkpoint irmã do módulo, sincronizado com a revisão canônica. Não criar outra cópia ativa por máquina/agente. Dados persistentes e credenciais ficam fora do Git.

### Roadmap

| Fase | Entrega | Estado |
| --- | --- | --- |
| 01 | Identificar owner, contrato, CLI e suite existente | APROVADO_DOCUMENTAL |
| 02 | Recuperar último estado bom e RASTRO equivalente | PENDENTE |
| 03 | Provar convergência, freshness, lease e cadeia de receipts | PENDENTE |
| 04 | Testar falsos verdes, mutação, regressão e rollback | PENDENTE |
| 05 | Conferir mesmo HEAD, runtime aplicável e snapshot final | FUTURO |

### Checklist cumulativo (3/13 comprovados)

#### Fonte e contrato
- [x] Identificar árvore e pacote Fixed Point Fabric.
- [x] Ler README, pyproject.toml e contrato FIXED-POINT-FABRIC.yml.
- [x] Recuperar mudanças recentes de fixtures MCP, gramática e mapas derivados.
- [ ] Resolver RASTRO/HEAD vigente e último baseline protegido com prova.

#### Provas determinísticas
- [ ] Validar duas amostras independentes, recentes e materialmente iguais.
- [ ] Testar cadeia de receipts, sanitização, lease, concorrência e deduplicação.
- [ ] Testar verificação de schema, hash/manifesto, selo e detecção de alterações.
- [ ] Preservar Screenpipe read-only e não promover UNKNOWN.
- [ ] Provar Fable, MetaLupa, Horn e gates somente no escopo realmente consumido.
- [ ] Testar regressão, mutação e recuperação do último verde.

#### Entrega
- [ ] Executar suite Python e verify-chain no candidato identificado e sem segredos reais.
- [ ] Contraprovar rollback e ausência de regressão antes de avanço de baseline.
- [ ] Conferir MAIN, integrar receipts/receitas ao owner existente e concluir checkpoint.

### Checkpoint técnico recuperável

- [Fixture de backtick](https://github.com/ServerVpss/CentralDark/commit/8d7260ab1ba672772d3e0f90fd4bff5015bb0ee8), [caso negativo de escape](https://github.com/ServerVpss/CentralDark/commit/f2075642b4afc1e742887bacfa5a500283063156), [gramática operacional](https://github.com/ServerVpss/CentralDark/commit/c727833e4389303e64e20ba78563b7cc5c06e19b) e [mapas derivados](https://github.com/ServerVpss/CentralDark/commit/13281ebe2737999022033d42e3559b8496470bce). São mudanças do owner; não são prova de convergência atual.
- Contrato FIXED-POINT-FABRIC.yml blob e979e214a73ddafba93a3e40375ad13ba287880c declara CANDIDATE_REQUIRES_SAME_HEAD_PROOF. Manter gates e não concluir por documentação ou um HTTP 200.

Aprovações acima se referem à leitura de fonte/contrato e recuperação de recibos históricos, não a novos testes de runtime. Nenhum build, deploy, mudança de instalação, credencial, processo ou baseline executado por esta inclusão documental. Resolver intenções e gates no RASTRO antes de editar código.

### Receitas verificáveis e fontes (reusar, evoluir no owner)

- [CentralDark-Core/CENTRALDARK_AI_BOOT.yaml](https://github.com/ServerVpss/CentralDark/blob/5737e152d71d65c64ec7703c662c084efa6177ea/CentralDark-Core/CENTRALDARK_AI_BOOT.yaml)
- [CentralDark-Core/LEIA-ME-IA.md](https://github.com/ServerVpss/CentralDark/blob/5737e152d71d65c64ec7703c662c084efa6177ea/CentralDark-Core/LEIA-ME-IA.md)
- [CentralDark-Core/RULES.md](https://github.com/ServerVpss/CentralDark/blob/5737e152d71d65c64ec7703c662c084efa6177ea/CentralDark-Core/RULES.md)
- [CentralDark-Core/.agents/skills/centraldark-operational-method/SKILL.md](https://github.com/ServerVpss/CentralDark/blob/5737e152d71d65c64ec7703c662c084efa6177ea/CentralDark-Core/.agents/skills/centraldark-operational-method/SKILL.md)
- [CentralDark-Core/docs/BRAIN/00-MAPA-SISTEMA/CHECK-LIST-DIARIO.md](https://github.com/ServerVpss/CentralDark/blob/5737e152d71d65c64ec7703c662c084efa6177ea/CentralDark-Core/docs/BRAIN/00-MAPA-SISTEMA/CHECK-LIST-DIARIO.md)
- [CentralDark-Core/docs/ARQUITETURA/CENTRALDARK-TRIGGER-FABRIC/RASTRO.md](https://github.com/ServerVpss/CentralDark/blob/5737e152d71d65c64ec7703c662c084efa6177ea/CentralDark-Core/docs/ARQUITETURA/CENTRALDARK-TRIGGER-FABRIC/RASTRO.md)
- [CentralDark-Core/apps/modulos/fixed-point-fabric/README.md](https://github.com/ServerVpss/CentralDark/blob/5737e152d71d65c64ec7703c662c084efa6177ea/CentralDark-Core/apps/modulos/fixed-point-fabric/README.md)
- [CentralDark-Core/apps/modulos/fixed-point-fabric/pyproject.toml](https://github.com/ServerVpss/CentralDark/blob/5737e152d71d65c64ec7703c662c084efa6177ea/CentralDark-Core/apps/modulos/fixed-point-fabric/pyproject.toml)
- [CentralDark-Core/apps/modulos/fixed-point-fabric/contracts/FIXED-POINT-FABRIC.yml](https://github.com/ServerVpss/CentralDark/blob/5737e152d71d65c64ec7703c662c084efa6177ea/CentralDark-Core/apps/modulos/fixed-point-fabric/contracts/FIXED-POINT-FABRIC.yml)
- [CentralDark-Core/apps/modulos/fixed-point-fabric/contracts/fixed-point-receipt.schema.json](https://github.com/ServerVpss/CentralDark/blob/5737e152d71d65c64ec7703c662c084efa6177ea/CentralDark-Core/apps/modulos/fixed-point-fabric/contracts/fixed-point-receipt.schema.json)
- [CentralDark-Core/apps/modulos/fixed-point-fabric/tests/test_core.py](https://github.com/ServerVpss/CentralDark/blob/5737e152d71d65c64ec7703c662c084efa6177ea/CentralDark-Core/apps/modulos/fixed-point-fabric/tests/test_core.py)
- [CentralDark-Core/apps/modulos/fixed-point-fabric/tests/test_counterproof.py](https://github.com/ServerVpss/CentralDark/blob/5737e152d71d65c64ec7703c662c084efa6177ea/CentralDark-Core/apps/modulos/fixed-point-fabric/tests/test_counterproof.py)
- [CentralDark-Core/apps/modulos/fixed-point-fabric/tests/test_writer_lease_concurrency.py](https://github.com/ServerVpss/CentralDark/blob/5737e152d71d65c64ec7703c662c084efa6177ea/CentralDark-Core/apps/modulos/fixed-point-fabric/tests/test_writer_lease_concurrency.py)
- [CentralDark-Core/apps/modulos/fixed-point-fabric/tests/test_sol_teaching_grammar.py](https://github.com/ServerVpss/CentralDark/blob/5737e152d71d65c64ec7703c662c084efa6177ea/CentralDark-Core/apps/modulos/fixed-point-fabric/tests/test_sol_teaching_grammar.py)
- [CentralDark-Core/apps/modulos/fixed-point-fabric/tests/test_state_library.py](https://github.com/ServerVpss/CentralDark/blob/5737e152d71d65c64ec7703c662c084efa6177ea/CentralDark-Core/apps/modulos/fixed-point-fabric/tests/test_state_library.py)
- [RASTRO do módulo e missões existentes](https://github.com/ServerVpss/CentralDark/pulls): recuperar PR equivalente pelo owner; preservar o fio vigente e não abrir PR concorrente.

**Receita técnica de referência:** Na raiz do candidato Fixed Point Fabric, Python >=3.11 e pacote resolvido em ambiente isolado: `python -m unittest discover -s tests -v`. A receita do README prevê `centraldark-fp --config config/centraldark.fixed-point.json verify-chain`, com configuração de teste sem segredos e ledger próprio. Verificar schema, exit code, encadeamento, last_good_state e contraprova. `watch` retorna 0 somente em fixed point; exit 3 exige reconciliação. Não iniciar serviços, dashboard, webhook ou alterar baseline vivo nesta rodada. Rollback pela baseline protegida e receipt; exigir readback da restauração.

### Régua do FIXED_POINT

Concluir 100% dos critérios obrigatórios do escopo; preservar suite, cenários positivos, negativos e adversariais, regressão, mutação controlada, contraprova independente e rastreabilidade; mínimo de 30 cenários integrados quando a missão material exigir essa régua do CHEFE. Registrar prova de runtime real quando aplicável, publicação e readback no mesmo HEAD, e rollback comprovado quando houver mudança operacional. Sem falso verde, sem afrouxar gates. Ao concluir, ROADMAP e CHECKLIST ficam CONCLUIDOS e o snapshot final é preservado na MAIN antes de substituir somente o bloco da missão no mesmo arquivo.

## CD-SENTINELA-CI-COMPAT-20261230 — Ruff focal Fixed Point

~~~yaml
MISSION_ID: "CD-SENTINELA-CI-COMPAT-20261230"
CHECKPOINT_ID: "fixed-point-fabric"
DELTA_ID: "CI-FP-RUFF-9"
FINDING_ID: "Ruff-UTC-Regex-Subprocess"
DATA_ISO: "2026-12-31T01:13:02.178095+00:00"
AGENTE: "DOT/Jarvis"
OWNER: "Fixed Point Fabric"
REPO: "ServerVpss/CentralDark"
BRANCH: "Bancada nuvem, sem commit"
MAIN_SHA: "11c165c2c187408569b623560a974f97d639fcba"
HEAD_SHA: "11c165c2c187408569b623560a974f97d639fcba"
BLOB_SHA: "366430633c3688c9c5aa7783e55632d5ce5707cc"
ARQUIVO: "CentralDark-Core/apps/modulos/fixed-point-fabric/src/centraldark_fixed_point/engine.py; CentralDark-Core/apps/modulos/fixed-point-fabric/src/centraldark_fixed_point/models.py; CentralDark-Core/apps/modulos/fixed-point-fabric/src/centraldark_fixed_point/policy.py; CentralDark-Core/apps/modulos/fixed-point-fabric/src/centraldark_fixed_point/probes/screenpipe.py; CentralDark-Core/apps/modulos/fixed-point-fabric/tests/test_grok_build_adapter.py; CentralDark-Core/apps/modulos/fixed-point-fabric/tests/test_history_resilience.py"
LINHA: "9 diagnostics em 6 arquivos"
DESCOBERTA: "Ruff integral 5729; Fixed Point Fabric 9."
HIPOTESE: "Alterações sintáticas locais sem alterar consumidores."
CAUSA: "UTC aliases, re.S, parse ISO, capture_output obsoletos na régua original."
BASELINE_T0: "9 lint, 28 testes focais antes aprovados."
MENOR_DELTA: "datetime.UTC, re.DOTALL, fromisoformat nativo Python >=3.11, capture_output=True."
TESTE: "Ruff 0.15.22 local módulo 0; unittest test_core/history/counterproof/writer_lease/grok 28/28 antes e depois."
RESULTADO_T1: "Ruff total 5729→5720; motor não alterado."
CONTRAPROVA: "UTC Z/+00:00/offset/inválido e Screenpipe mock PASS antes/depois; sem chamada real."
EVIDENCIA_SHA256: "CentralDark-Core/apps/modulos/fixed-point-fabric/src/centraldark_fixed_point/engine.py=52cf8e840846291e79fe670f4c77b09945efbd757fb1ec99921fcc727f0be90e; CentralDark-Core/apps/modulos/fixed-point-fabric/src/centraldark_fixed_point/models.py=c8e95e034c07093dd87e3e624777266df9794ce0bf6c8f85167fc8d83421fc73; CentralDark-Core/apps/modulos/fixed-point-fabric/src/centraldark_fixed_point/policy.py=7756c8a164f43579fc4474d94e77bb348dbfca08f1ece766bc8af692294913bd; CentralDark-Core/apps/modulos/fixed-point-fabric/src/centraldark_fixed_point/probes/screenpipe.py=9be9665fc66215597253337f6695d63d928d7919af69e64236291ad6794991d8; CentralDark-Core/apps/modulos/fixed-point-fabric/tests/test_grok_build_adapter.py=840267b47d14bc69313dc5dc5e53d27e5afb49e24fe45add4366dfea14f9cf66; CentralDark-Core/apps/modulos/fixed-point-fabric/tests/test_history_resilience.py=571bb805f5ae18b5d3dd2809d01c21c57e5def5042b5ed8cba20961a34a7f10e"
RECIBO: "https://github.com/ServerVpss/CentralDark/actions/runs/52872951147/job/163683030977"
STATUS: "APROVADO focal, PENDENTE global/MAIN"
DEPENDENCIAS: "Python >=3.11 do módulo, Ruff 0.15.22, Node self-test local."
ULTIMO_PASS: "28+6 casos focais e lint zero no módulo."
NEXT_CURSOR: "Continuar cone próprio por causa; gates globais permanecem."
FIXED_POINT: "PENDENTE validação global, publicação e runtime."
~~~
