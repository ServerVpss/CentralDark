# RASTRO

## 🔏 !RASTRO — cadeado executivo

```text
OWNER=AGENTS.md
RESPONSE_WITHOUT_TRACE=INVALID
EVERY_WRITE_CLAIM_TO_CHEFE_CARRIES=COMMIT_SHA+PATH+LINK+READBACK
EVERY_MEMORY_CLAIM_NAMES_WHERE=true
REPOSITORY_RECEIPT_AND_HUD_CURRENT_READBACK_SAME_TURN_AS_DIRECT_MAIN=true
APPLIES_TO_ALL_ENGINES=true
```


```text
CHEFE_INTENT
→ DESTINATION_LOCK
→ MEASURE_MAIN_HEAD
→ READ SOURCE VISUALS/PACKAGE AS MATERIAL
→ HASH/DEDUPE BEFORE DEEP READ
→ SEARCH_CANONICAL_BOOT
→ SEARCH_MULTIBUSSOLA
→ SEARCH_META_LUPA
→ SEARCH_EXISTING_TRIGGER_FABRIC
→ SEARCH_HERMES_CORE + HERMES PROMPT
→ SEARCH_EXISTING_CI/PROMOTION/LABEL OWNERS
→ REUSE_BEFORE_CREATE
→ ABSORB BOT_ENTRY INTO SAME TRIGGER FABRIC
→ ABSORB OUTPUT_GUARD INTO SAME TRIGGER FABRIC
→ ADD ENGINE_BINDING AS REFERENCE, NOT SECOND BRAIN
→ BIND HERMES PROMPT TO CANONICAL CONTRACT
→ EXTEND EXISTING AUTONOMIA PROMOTION JUDGE
→ STRENGTHEN EXISTING PACKAGE WORKFLOW
→ UPDATE CONTRACT/TRIGGERS/ARCHITECTURE
→ UPDATE LIVE_STATE/HISTORY/COUNTERPROOF/RECEIPT
→ BUILD REPRODUCIBLE ZIP
→ HASH
→ EXTRACT FRESH
→ VERIFY
→ OPEN PR
→ LABEL WITH EXISTING TAXONOMY
→ WAIT FOR CI
→ REMEASURE MAIN + PR HEAD
→ COUNTERPROOF
→ RETURN ONLY IF DESTINATION_PROVED OR HUMAN_FRONTIER_PROVED
```

No new brain, dispatcher, MCP, GraphRAG, scheduler, promoter, label taxonomy or equivalent workflow is introduced.

Base `main` remeasured before this delta: `078bf351acaae46091669aa6acdec76ef1d10730` at `2026-08-24T19:12:57.724Z` (`16:12:57 BRT`).

`BASE_HEAD` is provenance. Final current-state claims require remeasurement.



<!-- CENTRALDARK_DAILY_JOURNEY_20261206 -->
## Jornada operacional obrigatória

Decisão CHEFE 06/12/2026. A main contém o contrato e conhecimento consolidado; PRs, commits WIP e comentários preservam a construção; a realidade medida decide CURRENT. O [CHECK-LIST-DIARIO existente](../../BRAIN/00-MAPA-SISTEMA/CHECK-LIST-DIARIO.md) é passagem obrigatória da jornada, não segundo HUD, nem substituto do último PASS.

Em cada início/retomada, mudança material, interrupção, falha, handoff e retorno material:
- CHECK-IN: tempo, ambiente, missão/Goal/owner, executores observados, main/checkout/PR e último PASS. Classificar demais frentes recuperáveis.
- JORNADA: deltas, tentativas, razões técnicas, decisões, descobertas, resultados e lacunas. Não publicar dados privados, segredos ou raciocínio interno.
- CHECKLIST: cada item, estado PASS/FAIL/IN_PROGRESS/PENDING/BLOCKED/UNKNOWN/FUTURE, evidência e cursor.
- CHECKPOINT: preservar WIP publicável por owner no PR existente quando autorizado. Estados WIP_PUBLISHED, VERIFIED, NO_CODE_CHANGE, LOCAL_PENDING, UNKNOWN. Não promover WIP para main nem mover último PASS. Não misturar writers, caches, binários ou escopos.
- CHECKPOINT DE MÓDULO: ler e atualizar o arquivo único em [apps/modulos/checkpoint/](../../../apps/modulos/checkpoint/) pelo mapa do BOOT. Aplicar a [regra de alteração de qualquer arquivo](../../../RULES.md#alterar-arquivos-sem-perder-continuidade): MAIN, PRs, conflito real, escritor, menor delta, teste, contraprova e readback. Preservar roadmap/checklist concluídos na MAIN antes de renovar somente o bloco ativo. O checkpoint não substitui este RASTRO, HUD ou nota diária de proveniência.
- CHECK-OUT: o que mudou, ficou ativo/local/bloqueado, responsável, NEXT_CURSOR por missão.
- APRENDIZADO e RECEITA: reaproveitar owners e registrar delta sobrevivente; candidato não é prova. Se não houver novidade, NO_NEW_LEARNING e/ou NO_NEW_RECIPE. Não inventar.
- PERSISTÊNCIA: comentário cronológico no PR da missão e funil vigente; entrada compacta com links exatos na nota canônica; commit/readback conforme gates e leitura da cópia Obsidian. Sem PR de missão, reutilizar o próprio funil/receipt existente, sem PR diária. Histórico não substitui CURRENT. Main pode registrar fatos sanitizados e links sobre WIP, não promover código WIP.
- FISCAL: validar a jornada antes de declarar o registro completo. Sem acesso ao vault, publicar a perna autorizada, encaminhar pelo owner e manter UNKNOWN/PENDING. Auto-push indiscriminado e notas brutas diretamente na main continuam proibidos.

Reutilizar a reconciliação incremental Hermes existente (5 minutos, dedupe por delta) para recuperar omissões. Não atrasar o registro imediato à espera do tick. Esta obrigação específica da nota CHECK-LIST-DIARIO prevalece sobre espelhos locais genéricos opcionais, sem criar outro owner. Configuração do job não prova execução desta obrigação.

### Fiscal da jornada

    python scripts/trigger-fabric/rastro_fiscal.py --journey-receipt recibo.json --checklist-local-file caminho/CHECK-LIST-DIARIO.md --pretty

O JSON de recibo usa schema centraldark.rastro-journey.v1 e campos journey_id, mission_id, observed_at (com fuso), check_in, journey, checklist (item/state/evidence/next_cursor por item), checkpoint (state/reference e commit_sha se publicado), check_out, next_cursor, learning, recipe, main_sha, checklist_sha256, mission_pr, mission_comment_id, hud_pr, hud_comment_id. A nota contém uma entrada marcada por <!-- CENTRALDARK_DAILY_JOURNEY:ID --> com ID da missão e links dos comentários. Cada comentário contém o mesmo marcador, <!-- CENTRALDARK_HUD_MISSION_ID:ID --> e o cursor.

O fiscal existente compara main medida, hash da nota na main, bytes locais, PRs e comentários exatos, funil dinâmico e existência do commit WIP declarado. PASS significa registro estrutural e readback conferidos, não aprovação da missão, prova semântica de todos os itens, sync futuro ou FIXED_POINT. Ausência local fica UNKNOWN; divergência fica FAIL. O fiscal não escreve nem cria outro runtime. A invocação real em cada consumidor deve ser comprovada.
<!-- /CENTRALDARK_DAILY_JOURNEY_20261206 -->

<!-- CENTRALDARK_COMPACTAR_CONTINUIDADE_20261210 -->
**!COMPACTAR no mesmo fio:** aplicar [RULES — COMPACTAR](../../../RULES.md#compactar). O resumo cumulativo preserva MISSION_ID/INTENT_ID, critérios do CHEFE, owner, decisões, último PASS, checkpoint, provas, pendências, links e NEXT_CURSOR; a jornada detalhada permanece recuperável por referência exata. Não apagar recibos, transformar histórico em CURRENT, mover último PASS, promover WIP ou criar outro ledger. Quando houver registro autorizado, atualizar e reler o mesmo RASTRO/checkpoint; uma síntese em chat não comprova persistência. Handoff recupera o primeiro passo causal pendente.
<!-- /CENTRALDARK_COMPACTAR_CONTINUIDADE_20261210 -->

<!-- CENTRALDARK_HUD_VISUAL_CELULAS_20261210 -->
**!RASTRO / HUD visual — atualização por delta:** aplicar [HUD VISUAL DA MISSAO ATUAL](../../../docs/HUD/README.md#hud-visual-da-missao-atual). Manter os Cnn do mesmo MISSION_ID, estado antes/depois, prova/erro, owner, motivo e ação dos amarelos/vermelhos, último PASS e NEXT_CURSOR no recibo/checkpoint vigente. Mostrar o mesmo quadro no chat quando solicitado e no retorno operacional. Agrupamento por célula ou agente é visão derivada, não outro ledger; não apagar histórico nem selecionar missão por recência. CHEFE PEDIU registra a ordem; SEND, ACK/PONG e execução têm provas próprias. Continuar somente delta necessário autorizado, sem reenvio de ordem entregue, sem promoção de UNKNOWN e sem contornar bloqueio. Ao negar uma rota, guardar fronteira/owner/cursor e preservar frentes independentes permitidas.
<!-- /CENTRALDARK_HUD_VISUAL_CELULAS_20261210 -->



## Fiscal executável

`TRACE_PRESENT != TRACE_VALID`.

Owner continua sendo este arquivo; o fiscal é apenas verificador executável:

- runtime: `scripts/trigger-fabric/rastro_fiscal.py`
- contraprova: `scripts/trigger-fabric/test_rastro_fiscal.py`
- integração estrutural/execução de testes: `scripts/trigger-fabric/verify_repo_contract.py`

Contrato:

```text
INPUT=response|receipt|report
EXTRACT=COMMIT_SHA|PATH|LINK|READBACK|MEMORY_LOCATION|LEDGER_REF|CURRENT_MAIN
VERIFY=GITHUB_REMOTE
VERDICT_PER_CLAIM=PASS|FAIL|UNKNOWN
TRACE_PRESENT != TRACE_VALID
NETWORK_OR_PROVIDER_UNAVAILABLE=UNKNOWN
WRITE_WITHOUT_TRACE=FAIL
MEMORY_WITHOUT_LOCATION=FAIL
DIRECT_MAIN_WITHOUT_REPOSITORY_RECEIPT_OR_HUD_CURRENT_READBACK=FAIL
STALE_CURRENT_MAIN=FAIL
```

O fiscal não cria segundo judge, segundo owner ou segunda verdade. Ele reconstrói a prova citada e devolve evidência para o Reality Judge.

### Gate de conclusão Direct Main — ledger CURRENT no mesmo ciclo

`REPOSITORY_RECEIPT_AND_HUD_CURRENT_READBACK_SAME_TURN_AS_DIRECT_MAIN=true` significa **parte do write**, não tarefa opcional posterior.

```text
COMMIT_REMOTE_PROVEN
→ RESOLVE_CURRENT_LEDGER
→ RECORD_COMMIT_DELTA_PROOF
→ LEDGER_READBACK
→ TRACE_COMPLETE
```

Regras determinísticas:

- receipt versionado no repositório é válido quando o SHA está realmente presente no arquivo lido da `main`;
- PR/funil deve ser resolvido por `CENTRALDARK_HUD_FUNNEL_CONTINUITY` no conjunto **aberto CURRENT**; número histórico não pode ser default do fiscal;
- referência explícita `LEDGER_REF` continua permitida para receipt/PR/comment exato, mas a resposta deve distinguir **proveniência histórica** de **ledger vigente**;
- múltiplos commits materiais da mesma missão exigem cadeia `COMMIT → DELTA → PROVA` e HEAD final, sem esconder commits intermediários;
- `COMMIT_EXISTS=PASS` com `LEDGER_ACTIVE=FAIL|UNKNOWN` resulta em write publicado porém `TRACE_COMPLETE != PASS`; não repetir o commit, recuperar apenas o rastro;
- retorno ao CHEFE antes de `LEDGER_READBACK` é `METHOD_FAILURE`.

`COMMIT_PROVEN != TRACE_COMPLETE`: confirmar o commit publicado prova o write; o rastro só se completa depois de registrar e reler a cadeia `COMMIT → DELTA → PROVA` no ledger CURRENT.

`DIRECT_MAIN_COMMIT != PR_BRANCH_COMMIT` e `COMMIT_READBACK != LEDGER_READBACK`.



## Metadados obrigatórios de nota (delta 2026-10-25)

Extensão do contrato acima: além de `COMMIT_SHA|PATH|LINK|READBACK`, toda nota `.md` tocada no caminho de uma missão carrega estas propriedades. Não cria segundo owner, segundo fiscal nem segunda verdade — é o mesmo RASTRO, aplicado por arquivo.

```text
data_criacao=DATA_ORIGINAL_PRESERVADA_OU_DESCONHECIDA_ATE_PROVA
ultima_atualizacao=DATA_HORA_DA_ULTIMA_ATUALIZACAO_REGISTRADA
ultima_modificacao=DATA_HORA_DA_ULTIMA_MUDANCA_REAL_DE_CONTEUDO
ultima_verificacao=DATA_HORA_DA_ULTIMA_CONFERENCIA_DO_ESTADO_ATUAL
fuso_horario=FUSO_USADO_NOS_REGISTROS
hash_conteudo=HASH_CALCULADO_DO_CONTEUDO_SALVO
rastro=ORIGEM+EVIDENCIA+HISTORICO_DA_ALTERACAO
grupo_notas=GRUPO_01_A_05_ABAIXO
relacionado_a=LIGACAO_COM_LOOP_MESTRE_E_DOCUMENTOS_PERTINENTES
estado_evidencia=PASS|FAIL|UNKNOWN|BLOCKED
```

Invariantes:

```text
VERIFICAR_SEM_ALTERAR_CONTEUDO_NAO_MUDA_ultima_modificacao=true
ultima_verificacao_TEM_REGISTRO_PROPRIO=true
data_criacao_SEM_PROVA_FICA_DESCONHECIDA_ATE_EVIDENCIA=true
HASH_OU_DATA_INVENTADA=FAIL
```

Grupos de nota (classificação, não pasta nova — reusar estrutura existente antes de criar):

```text
GRUPO_01=CABECA_E_INTENCAO  # intenções, fragmentos, contexto, memória, origem da missão
GRUPO_02=LOOP_MESTRE_E_EXECUCAO  # ciclo canônico, responsáveis, Casa, executores, estado operacional
GRUPO_03=EVIDENCIAS_E_CONTRAPROVAS  # testes, hashes, commits, resultados, falhas, limites da prova
GRUPO_04=PENDENCIAS_E_BLOQUEIOS  # itens desconhecidos, causas de bloqueio, responsáveis, próximos passos
GRUPO_05=APRENDIZADOS_E_KAIZEN  # mudanças comprovadas, melhorias reutilizáveis, aprendizado incorporado
```

**Owner continua este arquivo.** O fiscal existente `scripts/trigger-fabric/rastro_fiscal.py` agora valida o bloco YAML de uma nota `.md` tocada pela missão em modo **somente leitura**:

```bash
python scripts/trigger-fabric/rastro_fiscal.py --note-file "CAMINHO/DA/NOTA.md" --pretty
```

Confere presença dos dez campos, datas com fuso explícito, grupo 01–05, estado da evidência e SHA-256. Para evitar hash autorreferente, `hash_conteudo` recebe `sha256:<64 hex>` do UTF-8 salvo **com apenas o valor desse próprio campo vazio**. A gravação real da nota e o momento da conferência continuam separados. O verificador não altera arquivo, datas nem rastro.

`PASS` valida **formato e conteúdo contra o hash**, não comprova sozinho a origem histórica das datas ou autenticidade do rastro. Criação sem prova deve ser `UNKNOWN` e produz estado `UNKNOWN`. Campo ausente/hash divergente produz `FAIL`. Para nota legada encontrada na missão, registrar pendência e reconciliar no owner autorizado; **não fazer reescrita da biblioteca inteira** por rotina.

**Contraprova executada:** `python -B scripts/trigger-fabric/test_rastro_fiscal.py` → **19 testes OK** em 26/10/2026. Testes cobrem metadados válidos, hash divergente, campo ausente e criação desconhecida, além dos testes antigos do fiscal. Esse resultado prova o verificador local, **não** o uso em todos os agentes ou um FIXED_POINT global.


### Ledgers legados #1562/#1757 — lookup de provenance

```text
PR_MOTHER_ROLE=RETIRED
NO_NEW_PR_MOTHER=true
LEGACY_LEDGER_REF_EXACT_COMMENT_FIRST=true
LEGACY_LEDGER_FALLBACK_STARTS_FROM_NEWEST_PAGE=true
LEGACY_LEDGER_FALLBACK_WALKS_BACKWARD_UNTIL_FOUND=true
GITHUB_ISSUE_COMMENTS_DEFAULT_ORDER=OLDEST_FIRST
LEGACY_LEDGER_OVER_100_COMMENTS_MUST_NOT_FALSE_FAIL=true
```

Se uma prova histórica fornecer link/ID de comentário, o fiscal pode consultá-lo diretamente como provenance.
Receipts CURRENT citam caminho exato no repositório e o fechamento exige HUD CURRENT readback.
Comentários de #1562/#1757 não são superfície operacional nem store primário.

### 2026-10-26 ? Invent?rio de salvamento seguro Casa K: / F: / Git

- Confer?ncia: 2026-10-26T18:11:58-03:00 (fuso local expl?cito do host).
- Main inicial: c06e6ad729ac4f4cadd9a0dac52241e3d7f4c873.
- Miss?o: salvar arquivos version?veis e proteger dados de execu??o.
- Altera??es rastreadas K: (21 caminhos):
  - .agents/skills/centraldark-operational-method/SKILL.md [M]
  - .agents/skills/centraldark-operational-method/catalogo/ARQUIVOS-VIVOS.json [M]
  - .agents/skills/centraldark-operational-method/catalogo/CATALOGO.md [M]
  - .agents/skills/centraldark-operational-method/catalogo/ESTADO-AUTOCURA.json [M]
  - .agents/skills/centraldark-operational-method/catalogo/HISTORICO-MUDANCAS.jsonl [M]
  - .agents/skills/centraldark-operational-method/catalogo/INDICE-PESQUISA.md [M]
  - .agents/skills/centraldark-operational-method/catalogo/INDICE-VIVO.md [M]
  - .agents/skills/centraldark-operational-method/catalogo/VALIDACAO-AUTOMATICA.md [M]
  - .agents/skills/centraldark-operational-method/catalogo/skills-integradas/michelin-3-estrelas/SKILL.md [M]
  - .agents/skills/centraldark-operational-method/references/HERMES-KANBAN-RECEITA-UNIVERSAL.md [M]
  - .agents/skills/kaizen-sistema-um/SKILL.md [M]
  - docs/ARQUITETURA/CENTRALDARK-TRIGGER-FABRIC/MASTER-CYCLE.yml [M]
  - docs/BRAIN/Excalidraw/Drawing 2026-09-07 04.53.02.excalidraw.md [D]
  - docs/BRAIN/Excalidraw/Drawing 2026-09-07 07.06.07.excalidraw.md [D]
  - docs/CONSCIENCIA/MAPA-DO-CEREBRO.md [M]
  - docs/CONSCIENCIA/PADRAO-RESPOSTA-SEGREDO-CHEFE.md [M]
  - docs/CONSCIENCIA/PROGRAMAS/KAIZEN-VIVO-INTENCAO-VIVA-20261008.md [M]
  - scripts/lupa/diagram-route-gate.mjs [M]
  - scripts/trigger-fabric/rastro_fiscal.py [M]
  - scripts/trigger-fabric/test_rastro_fiscal.py [M]
- Entradas n?o rastreadas K: (26 agrupamentos):
  - .codeagentswarm/
  - Remote-Tray/
  - WSL/
  - c/
  - centraldark-desktop/
  - core_keys_by_ns.txt
  - core_keys_flat.txt
  - core_keys_raw.txt
  - docs/.claudian/
  - docs/BRAIN/Excalidraw/CENTRALDARK-FIGJAM-OMNI-SOURCE.json
  - gap_keys.txt
  - gap_namespace_matches.txt
  - gate-prova-consolidado-meta-lupa.json
  - k/
  - meta-lupa-gate-exec.json
  - meta-lupa-gate-final.json
  - meta-lupa-gate-lote-final.json
  - meta-lupa-gate-lote2-final.json
  - meta-lupa-gate-v2.json
  - meta-lupa-gate.json
  - orphan_keys.txt
  - orphan_namespace_matches.txt
  - overlap_keys.txt
  - runtime_keys.txt
  - scripts/lupa/diagram-route-excalidraw.mjs
  - source_keys.txt
- N?O enviar ao Git: K:/WSL/ (discos e backup Linux), K:/centraldark-desktop/ (cookies, sess?o/cache), K:/.codeagentswarm/ (banco, estado, snapshots), K:/Remote-Tray/ (bin?rios de build), K:/c/, K:/k/, K:/docs/.claudian/ (configura??o de sess?o), relat?rios de auditoria no root (*_keys*.txt, meta-lupa-*.json, gate-prova-*.json). Todos permanecem no disco Casa.
- Excalidraw gerado permanece em K:/docs/BRAIN/Excalidraw/CENTRALDARK-FIGJAM-ROTAS.excalidraw.md; ignorado por regra existente de .gitignore e regener?vel via scripts/lupa/diagram-route-gate.mjs. Vers?o-fonte: scripts/lupa/diagram-route-excalidraw.mjs e docs/BRAIN/Excalidraw/CENTRALDARK-FIGJAM-OMNI-SOURCE.json.
- F: n?o ? reposit?rio Git na raiz; cont?m worktrees vinculados a K:/.git.
- Worktrees localizados (24):
  - K:
  - C:/root/CentralDark-main-8081
  <!-- no-tmp: ok - historical Windows worktree path -->
  - C:/tmp/wt-base
  - F:/_worktrees/centraldark-builder-ledger-20261025
  - F:/_worktrees/centraldark-pr1880-20261021-072853
  - F:/_worktrees/centraldark-pr1880-20261021-075059
  - F:/_worktrees/centraldark-ssh-learning-20261025
  - F:/_worktrees/cockpit-ui-label-20261021
  - F:/_worktrees/mcp-api-cockpit-20261024
  - F:/_worktrees/pr-1895
  - F:/_worktrees/reconcile-w-skills-main-20261022
  - F:/_worktrees/sec-gitignore-ssh-20261022
  - F:/_worktrees/sol-bidir-sync-20261026
  - F:/_worktrees/sol-centraldark-usina-20261026
  - F:/_worktrees/sol-motor-evolutivo-20261025
  - F:/_worktrees/sol-one-heart-supabase-20261025
  - F:/_worktrees/sol-vscode-pairing-20261025
  - F:/TEMP/CentralDark/cd-wt-015
  - K:/_worktrees/centraldark-remote-name-migration-20261024/repo
  - K:/_worktrees/fixed-point-pr1839
  - K:/_worktrees/reconcile-w-skills
  - K:/_worktrees/sol-aprendizado-220-20261022
  - K:/centraldark-sync-casa-20261018
  <!-- no-tmp: ok - historical Windows worktree path -->
  - K:/tmp/lineage-pr1837
- CLEANUP: worktrees com commits ?nicos, altera??es, arquivos n?o rastreados ou estado UNKNOWN permanecem at? prova de descarte seguro; remover somente duplicatas comprovadamente inativas.
- Testes do escopo: RASTRO 19 PASS; diagram-route-gate 19 PASS; Excalidraw UNCHANGED. Prova GitHub depende de SHA real p?s-push.
- Grupo de notas: 03 Evid?ncias e Contraprovas; 04 Pend?ncias e Bloqueios; 05 Kaizen.

### 2026-10-26 ? Follow-up comprovado: worktrees limpos e checkpoints F:

- Data e fuso de confer?ncia: 2026-10-26T18:24:55-03:00
- Main verificada na Casa e GitHub: fdf8b71b7aedf0e82b7dd6c9adc0f691b0109f72 (readback remoto no ciclo).
- Checkpoint F One Heart: F:/_worktrees/sol-one-heart-supabase-20261025 | branch feat/one-heart-supabase-signal-20261025 | commit 2001da923808c71b171b2e13060348d9d71ae8ea | push e readback PASS | 3 arquivos de c?digo; execu??o em produto UNKNOWN.
- Checkpoint F MCP: F:/_worktrees/mcp-api-cockpit-20261024 | branch feat/mcp-api-cockpit-only-20261024 | commit c40ff15920bbfa2fd150ddc2515bacea973dae49 | push e readback PASS | 3 scripts Python, AST PASS, execu??o real UNKNOWN.
- Worktrees exclu?dos APENAS ap?s estado limpo, zero arquivos ignorados, HEAD ancestral de main e zero processos externos referentes aos diret?rios. Remo??o via git worktree remove SEM force. Branches e commits mantidos:
  - F:/_worktrees/centraldark-builder-ledger-20261025 | feat/centraldark-builder-ledger-clean-20261025 | 93875507079cbf1473b47285b608ff33e7d5330c
  - F:/_worktrees/sol-motor-evolutivo-20261025 | feat/cockpit-supabase-hub-20261025 | be6d855ec94bca960d493cb5731401752be27d61
  - F:/_worktrees/sol-bidir-sync-20261026 | feat/sync-center-ssh-readback-20261026 | 9eec85c919a0dfe73ec99678b1497cf5a3a80a2e
- Retidos deliberadamente: F:/_worktrees/centraldark-ssh-learning-20261025 (17132 dele??es rastreadas; UNKNOWN origem; NUNCA consolidar/remover sem reconcilia??o), F:/_worktrees/pr-1895, os dois F:/_worktrees/centraldark-pr1880-20261021-* e F:/TEMP/CentralDark/cd-wt-015 (dirty/untracked e/ou HEAD n?o incorporado), branches com commits n?o integrados, e worktrees K:/_worktrees com dele??o de skill.
- Retido: F:/_worktrees/sol-centraldark-usina-20261026 (recentemente usado, apesar de HEAD j? ancestral de main).
- Regra: branch commit WIP != merge main; exclus?o segura de checkout != exclus?o de branch; status UNKNOWN n?o ? PASS.
- Grupo 03: provas SHA e checagens. Grupo 04: exclus?es incertas. Grupo 05: Kaizen reuso do gate original.

### 2026-10-26 ? Fechamento da reconcilia??o forense das worktrees K:/F:

- Confer?ncia real: 2026-10-26T18:59:29-03:00.
- Escopo: CentralDark worktrees anexas ao reposit?rio K:/.git. GitHub/main no in?cio: 83244972375f6136f9cfbc31e21965e1d312161f.
- Antes desta passada: 21 worktrees; ap?s: 9. Total removidas: 12.
- REMOVIDAS via git worktree remove com readback f?sico da aus?ncia. S? ap?s provar SHA, status, branch/remote quando aplic?vel, n?o perder commits exclusivos, n?o haver trabalho novo ou depend?ncia compartilhada:
  <!-- no-tmp: ok - historical Windows worktree path -->
  - C:/tmp/wt-base
  - F:/_worktrees/sol-centraldark-usina-20261026
  - F:/_worktrees/centraldark-ssh-learning-20261025
  - F:/_worktrees/mcp-api-cockpit-20261024
  - F:/_worktrees/cockpit-ui-label-20261021
  - F:/_worktrees/reconcile-w-skills-main-20261022
  - K:/_worktrees/sol-aprendizado-220-20261022
  - K:/centraldark-sync-casa-20261018
  - F:/_worktrees/sol-vscode-pairing-20261025
  - F:/_worktrees/sec-gitignore-ssh-20261022
  - K:/_worktrees/centraldark-remote-name-migration-20261024/repo
  - F:/_worktrees/sol-one-heart-supabase-20261025
- CASO 17132 DELE??ES: F:/_worktrees/centraldark-ssh-learning-20261025 foi verificada: HEAD=42c0fa2080fe, ancestral de main; EXATAMENTE 17.132 caminhos deletados, zero untracked, zero ignored, zero processos por linha de comando. Removida a worktree j? inutilizada; n?o houve commit dessas dele??es. Git worktree remove --force foi usado APENAS nesse caso ap?s contraprova.
- JUN??O WINDOWS: a worktree One Heart apontava para K:/apps/instinto-superior/node_modules. Eliminado SOMENTE o ponto de jun??o, n?o o alvo. Hash antes/depois de .package-lock.json no alvo permaneceu c4cc5cd51284181e (prefixo). Branch One Heart preservada em GitHub no SHA 2001da923808c71b171b2e13060348d9d71ae8ea.
- LOG PRESERVADO: F:/QUARANTINE/centraldark-gitignore-ssh-autosync-status-20261022-ac8a5b3b3f8c77b6.json | SHA256 ac8a5b3b3f8c77b6c5f871f77973bc33aeaa6dd62dcba0dfe71447df179357c3; depois a worktree de seguran?a limpa foi retirada.
- Arquivo tempor?rio de ZERO bytes retirado: K:/_worktrees/centraldark-remote-name-migration-20261024/repo/127.0.0.1 (nome terminava em caractere de ponto privado seguido de 9101); branch git preservada.
- Worktrees RETIDAS porque n?o s?o duplicatas limpas da main, com modifica??es locais ou HEAD diferente sem proveni?ncia de publica??o:
  - C:/root/CentralDark-main-8081
  - F:/_worktrees/centraldark-pr1880-20261021-072853
  - F:/_worktrees/centraldark-pr1880-20261021-075059
  - F:/_worktrees/pr-1895
  - F:/TEMP/CentralDark/cd-wt-015
  - K:/_worktrees/fixed-point-pr1839
  - K:/_worktrees/reconcile-w-skills
  <!-- no-tmp: ok - historical Windows worktree path -->
  - K:/tmp/lineage-pr1837
- Nessas oito, foram observados: mudan?as Cockpit, variantes da extens?o VS Code e VSIX de compila??o, arquivo .agents/skills/detecting-fileless-malware-techniques/SKILL.md ausente em duas branches, checkout detached PR1837 com artefatos, e .env.local IGNORADO em c?pias com node_modules. Estado = PROTECTED_WIP; n?o fundir ? main e n?o eliminar at? contraprova por owner.
- CLONES INDEPENDENTES EM F: n?o contam como worktrees: F:/_worktrees/bolt-ai-fix-20261025 (build-logs), F:/_worktrees/Nova pasta/centraldark-mcp-weekly-validation-20261016 (ObservabilidadeCentralDark.tsx), F:/_WORKER/LAB-DESKTOP/_STAGE_ZENDRIVE_VPN (backup e outros). T?m material n?o rastreado; preservados.
- K:/TEMP/cd-wt-015 resolve para F:/TEMP/CentralDark/cd-wt-015; n?o ? reposit?rio adicional. K:/w-skills cont?m gitdir antigo apontando para E:/...; n?o remover sem medir destino.
- Git worktree prune --dry-run --verbose: nenhuma worktree ?rf?. Nenhum git reset --hard, git clean -fdx ou force push.
- Evid?ncia e estado: remo??o de 12 c?pias PASS, integridade hist?rica das 8 restantes PROTECTED_WIP, equival?ncia GitHub/main requer o SHA do pr?ximo push em readback. Grupos 03 Provas; 04 Pend?ncias reais; 05 Kaizen.

## ♻️ !RASTRO — replay determinístico da sessão GitHub (11/11/2026)

**Owner existente:** `scripts/trigger-fabric/rastro_fiscal.py`; contraprova: `scripts/trigger-fabric/test_rastro_fiscal.py`. O comando de replay somente lê commits e arquivos históricos no GitHub. Não executa nova escrita, deleção ou deploy. Não cria outro fiscal, motor, memória ou reconciliador.

**Comandos reproduzíveis, na raiz real do checkout:**

```bash
PYTHONDONTWRITEBYTECODE=1 python3 scripts/trigger-fabric/test_rastro_fiscal.py -q
PYTHONDONTWRITEBYTECODE=1 python3 scripts/trigger-fabric/rastro_fiscal.py --replay-receipt docs/receipts/2026-11-11-mcp-github-write-delete-replay.json --pretty
python3 scripts/trigger-fabric/rebuild_learning_lineage.py --check
```

**Critérios verificados pelo replay:** schema e caminho permitido; quatro SHAs existentes; cadeia de pais `main → create → update → delete`; arquivo ausente na base; conteúdo exato após criação e atualização; ausência depois da exclusão; árvore final igual à base. A saída é ordenada e sem timestamp variável. Erro de rede ou GitHub indisponível retorna `UNKNOWN`, não `PASS`.

**Reconhecimento de diretórios:** o fiscal descobre a raiz por sua própria localização e exige `AGENTS.md` e `scripts/centraldark-inventory-reconcile.sh`. O inventário de pastas continua no reconciliador único. A exibição de pastas no VS Code continua na view `centraldarkWorkspaceFolders` do owner `skills/vs-code-restore/`; não criar outra árvore.

**Clareza nos locais visíveis:** usar MODO CLAREZA — ASD-STE100 | 80%, conforme `docs/CONSCIENCIA/PADRAO-RESPOSTA-SEGREDO-CHEFE.md`. Mostrar nome humano e caminho estável no detalhe: “Pasta de recibos” + `docs/receipts/`; “Arquivo excluído” + SHA; “Não comprovado” + causa técnica. Não trocar IDs, paths, dados ou vereditos por frases vagas.

**Fronteira da prova:** `HISTORICAL_REPLAY != CURRENT_STATE`; `AUTH_OK != WRITE_PASS`; `GITHUB_CONNECTOR_DELETE != CENTRALDARK_MCP_DELETE`; `REGISTERED != CONSUMED`; `DOCUMENTED != EXECUTED`; `SOURCE != RUNNING`. A sessão provou os commits e a exclusão via conector GitHub. O replay não retesta OAuth atual, permissão de escrita atual, a deleção pelo MCP CentralDark nem a sincronização da Casa.

**NEXT_CURSOR:** classificar erros genéricos do GitHub no mesmo owner; testar deleção pelo MCP quando houver ferramenta autorizada; registrar aprendizagem #228 no ledger existente e reconciliar NeuroLink sem renumerar a linhagem.

## ♻️ !RASTRO — saída canônica e metadados separados (11/11/2026)

A revisão do replay distingue o modo `--replay-receipt` do modo `--note-file`. O primeiro **não inclui timestamp** no resultado histórico; o segundo conserva `checked_at` para auditoria de metadados de notas. A existência de `checked_at` em outra rota não invalida o replay.

O mesmo fiscal publica quatro campos explícitos sem quebrar as chaves históricas existentes: `REPLAY_RESULT` (veredito, total de checks e SHA-256 canônico); `EXECUTION_METADATA` (nulo por padrão, ou horário/duração/sistema somente com opt-in); `PROOF_SCOPE` (sempre `HISTORICAL_GITHUB_REPLAY_ONLY`); `UNTESTED_FRONTIERS` (operações presentes ou atuais que não foram medidas pelo replay). O hash cobre apenas a projeção canônica dos fatos e checks, com JSON ordenado, sem hora, SO ou duração.

**Receita reproduzível no mesmo owner e no checkout reconhecido:**

```bash
PYTHONDONTWRITEBYTECODE=1 python3 scripts/trigger-fabric/test_rastro_fiscal.py -q
PYTHONDONTWRITEBYTECODE=1 python3 scripts/trigger-fabric/rastro_fiscal.py --replay-receipt docs/receipts/2026-11-11-mcp-github-write-delete-replay.json --replay-digest
PYTHONDONTWRITEBYTECODE=1 python3 scripts/trigger-fabric/rastro_fiscal.py --replay-receipt docs/receipts/2026-11-11-mcp-github-write-delete-replay.json --pretty
```

Para comparar Linux e Windows, executar os comandos dentro das respectivas raízes `/home/CentralDark-OS/CentralDark/` e `F:\CentralDark\` (no Windows usar `python` se `python3` não estiver disponível). Comparar `REPLAY_SHA256` e `REPLAY_VERDICT`; só considerar ambientes equivalentes quando ambos coincidirem. A prova exige `gh` autenticado, mesmo recibo e acesso aos mesmos SHAs. Sem acesso, o resultado deve ser `UNKNOWN`, nunca `PASS`.

**Metadados opcionais, fora do hash canônico:**

```bash
python3 scripts/trigger-fabric/rastro_fiscal.py --replay-receipt docs/receipts/2026-11-11-mcp-github-write-delete-replay.json --replay-execution-metadata --pretty
```

O replay não verifica escrita atual, OAuth atual nem exclusão pela ferramenta MCP CentralDark. Também não promove `LOCAL_RUNTIME_SYNC` a `PASS`. Os testes unitários simulados protegem a lógica; o replay com `gh api` e os quatro commits publicados é a contraprova histórica real. Nenhum segundo fiscal, serviço ou sistema de inventário foi criado.


## !MCCC — conferência executável dos 29 campos (17/12/2026)

**Mesmo owner e fiscal:** `scripts/trigger-fabric/rastro_fiscal.py` e `test_rastro_fiscal.py`. A regra dos 29 campos já usada pelo Segredo Agente Remoto passa a ser verificável sem outro fiscal, ledger, scheduler, diretório de checkpoints ou dependência. Consultar o checkpoint existente do owner; não confundir preenchimento com prova do resultado. A chamada de testes existente em `verify_repo_contract.py` é preservada.

Em toda descoberta, erro, acerto, correção ou aprendizado material, o executor atualiza o mesmo checkpoint e usa o fiscal antes do retorno/handoff. Em arquivos de checkpoint, executar:

```bash
python scripts/trigger-fabric/rastro_fiscal.py --repo OWNER/REPO --checkpoint-file CAMINHO_EXISTENTE.md --expect-record MISSION_ID CHECKPOINT_ID DELTA_ID FINDING_ID --pretty
```

Os quatro parâmetros de identidade são valores reais do registro atual, não nomes literais. Repetir `--expect-record` para achados independentes no mesmo delta. Sem a opção de identidade, a auditoria do arquivo verifica os registros encontrados; ela não demonstra que toda descoberta nova foi registrada. A ausência do registro esperado é FAIL, mesmo se existirem recibos históricos completos. O fluxo anterior `--text`/`--file` também verifica blocos de recibo !MCCC reconhecidos, sem retirar os gates de proveniência anteriores. Notas/jornadas/replays existentes não mudam.

O contrato escalar é `MCCC_FIELDS` do mesmo fiscal, na ordem exigida pela Skill: 29 nomes exatos, únicos, não vazios; data ISO com fuso; SHA Git integral para o GitHub atual, SHA-256 integral ou pendência/não aplicação justificada; referência direta ao repositório. Blocos YAML de recibo incompletos, fora de ordem, duplicados, extras, sem fechamento ou sem a identidade esperada são FAIL. O formato de recibo aceita valores de texto em uma linha (simples ou entre aspas); não é um interpretador YAML geral. O owner do arquivo permanece responsável por sua atualização.

- `structure_verdict`: estrutura 29/29, não prova efeito.
- `evidence_verdict`: relê os commits históricos MAIN/HEAD no GitHub, o arquivo e seu blob no HEAD quando existe caminho singular resolvível, o vínculo do recibo com o HEAD, e compara SHA-256 com o conteúdo relido quando este coincide. Hash de artefato externo sem vínculo verificável, lista de múltiplos arquivos, pendência justificada ou serviço indisponível permanecem UNKNOWN; divergência de blob/commit/comentário comprovada é FAIL. Não tratar o MAIN histórico de um recibo como HEAD atual.
- Exit 0 = PASS das verificações aplicáveis; 1 = FAIL; 2 = UNKNOWN. O retorno inclui `mission_fixed_point: NOT_EVALUATED`. A verificação não escreve arquivos e não declara aprovação do runtime, deploy, missão ou consumidores. Recibo estruturado não substitui o fiscal de jornada e a contraprova do efeito real.
- Nenhum scan indiscriminado, reescrita de registros antigos ou alteração de gates. Provar invocação efetiva por consumidor; integração universal permanece pendente.

### Prova focal e contraprova — candidato

Bancada Casa (SEGREDO), Python 3.14.7, cópia temporária com bytes conferidos contra os blobs Git, sem tocar o checkout ativo ou a VPS. Baseline `test_rastro_fiscal.py -q`: 38/38, exit 0. Candidato: 48/48, exit 0 (38 antigos + 10 novos, incluindo subtestes de omissão de cada um dos 29 campos, ordem, duplicata, data/SHA inválidos, ausência do achado esperado, UNKNOWN e códigos da CLI). Blob do fiscal `b6e2c0cb6769ba8fcb52af02410d961f5ef7c0ae`, SHA-256 `13aef83ead31d7a852d896ffac028d48431332066c1cdee2caa756f3064c66ad`; blob do teste `abd586a45dd51f1e45f20a47c4a7a93839a9d464`, SHA-256 `7b2886522733345de15258d77a59b50f234b3c6b2a9092c9d305355f42d88313`.

**Piloto GitHub real:** [checkpoint do PR #3 do Centraldark-OS-Bot](https://github.com/ServerVpss/Centraldark-OS-Bot/blob/14d0f4cbbdb5319904850888023cefff3245d92d/docs/centraldark-installer.md#continuidade-do-owner--mccc-checklist-e-rastro), blob `ec74eca0475888f0b0462eebd1f96ac550eb876c`, SHA-256 `94e5d8a575b84921da21faffb1532c2aa31592e7a5b0cf0b498b98adeb610b9e`. O fiscal candidato encontrou duas entradas (linhas 113 e 147), ambas 29/29 na ordem; 4 commits históricos e 2 blobs confirmados, 2 referências do HEAD confirmadas, 1 hash SHA-256 do arquivo confirmado. O hash de evidência da auditoria anterior (linha 147) não foi comprovado: UNKNOWN. Resultado real: `structure_verdict=PASS evidence_verdict=UNKNOWN verdict=UNKNOWN exit=2`. A prova de estrutura não promove o checkpoint inteiro.

NEXT_CURSOR: publicar candidato pelo fluxo autorizado, conferir os blobs, registrar o piloto no mesmo checkpoint do PR #3; integrar a invocação obrigatória com as quatro identidades nos consumidores existentes e provar consumo um a um. FIXED_POINT=PENDENTE; CI/MAIN e aplicação a outros runtimes não comprovadas.


### Continuidade do mesmo owner — registro da evolução

Checklist causal: C01 localizar fiscal e baseline [PASS]; C02 implementar, testar e contraprovar 29 campos [PASS focal]; C03 piloto real [PASS estrutural / UNKNOWN evidência]; C04 publicação e CI do candidato [PENDENTE até readback]; C05 ligação e consumo por superfície [PENDENTE]. Não criar outro checkpoint ou novo fiscal.

```yaml
MISSION_ID: "CD-RASTRO-MCCC-29-20261217"
CHECKPOINT_ID: "CD-RASTRO-FISCAL-OWNER"
DELTA_ID: "D01-FISCAL-MCCC-29"
FINDING_ID: "F01-ESTRUTURA-E-PROVENIENCIA"
DATA_ISO: "2026-12-17T23:02:41.8301214Z"
AGENTE: "ChatGPT"
OWNER: "docs/ARQUITETURA/CENTRALDARK-TRIGGER-FABRIC/RASTRO.md + scripts/trigger-fabric/rastro_fiscal.py"
REPO: "ServerVpss/CentralDark"
BRANCH: "feat/rastro-fiscal-mccc-29-20261217"
MAIN_SHA: "cf9bd4e206642125c646d94b6f2837de20a5a7fe"
HEAD_SHA: "43cbace6e81da73ed935ccfe6b44efa5aa7740de"
BLOB_SHA: "b6e2c0cb6769ba8fcb52af02410d961f5ef7c0ae"
ARQUIVO: "CentralDark-Core/scripts/trigger-fabric/rastro_fiscal.py"
LINHA: "544–757; 1191 e modo CLI"
DESCOBERTA: "Fiscal anterior verificava proveniência, notas, jornada e replay, mas não o contrato integral dos 29 campos do !MCCC."
HIPOTESE: "Estender o mesmo fiscal e a suíte existente permite detectar incompletude sem outro owner."
CAUSA: "Ausência de validação estrutural específica e de exigência da identidade do achado no checkpoint."
BASELINE_T0: "38/38 testes, exit 0, blob 1e45244e5eb165c320efcc4ad48b9f1f3aaf3f0a."
MENOR_DELTA: "Modo --checkpoint-file/--expect-record e reconhecimento de blocos no fiscal normal; teste e documentação no mesmo owner; sem alteração de gates."
TESTE: "Casa Python 3.14.7: python -B test_rastro_fiscal.py -q; candidato 48/48, exit 0; piloto real PR #3 HEAD 14d0f4cbbdb5."
RESULTADO_T1: "Estrutura 2/2 registros, 29/29 cada; proveniência geral UNKNOWN, exit 2, SHA-256 anterior da auditoria não comprovado."
CONTRAPROVA: "Omissão individual de todos os 29 campos, ordem, duplicação, identidade faltante, divergência de blob/commit, link, UNKNOWN e CLI; nenhum verde antigo perdido."
EVIDENCIA_SHA256: "13aef83ead31d7a852d896ffac028d48431332066c1cdee2caa756f3064c66ad"
RECIBO: "https://github.com/ServerVpss/CentralDark/blob/43cbace6e81da73ed935ccfe6b44efa5aa7740de/CentralDark-Core/scripts/trigger-fabric/rastro_fiscal.py#L610 ; https://github.com/ServerVpss/Centraldark-OS-Bot/blob/14d0f4cbbdb5319904850888023cefff3245d92d/docs/centraldark-installer.md#continuidade-do-owner--mccc-checklist-e-rastro"
STATUS: "PASS_TESTE_FOCAL; PENDENTE integração MAIN e consumidores."
DEPENDENCIAS: "CI existente, readback da branch e PR, ligação obrigatória por consumidor com identidades reais; gates preservados."
ULTIMO_PASS: "48/48 testes em cópia isolada na Casa; estrutura do piloto 2/2."
NEXT_CURSOR: "Publicar candidato, conferir fonte e PR, registrar piloto no mesmo checkpoint do Bot e provar consumo nas superfícies autorizadas."
FIXED_POINT: "PENDENTE: MAIN/CI e consumidores não comprovados."
```


### Contraprova incremental — duas lacunas corrigidas no mesmo fiscal

O primeiro candidato aceitou `TESTE: UNKNOWN` sem justificativa, assim como outros campos de prova, e rejeitou uma string escalar válida entre aspas iniciada por `!MCCC`. Dois testes novos executados contra o blob anterior produziram exit 1 (7 falhas de asserção, incluindo subtestes). O menor delta exige motivo para marcadores nus fora de STATUS/FIXED_POINT, mantém UNKNOWN quando TESTE, RESULTADO_T1, CONTRAPROVA, ULTIMO_PASS, CAUSA ou BASELINE_T0 registram falta de prova e distingue conteúdo de string entre aspas de YAML não escalar. Não interpreta ou executa o texto.

T1 na Casa: **50/50 testes**, exit 0. Fiscal blob `32f6621167771369d45f4ee7deabc9f0b14b2c3f` SHA-256 `b3b3148b977f7efe74318f1744d8e62bf6a9b79c04367ea45538c9e45f061512`; testes blob `5301963f74dca34eaabfdff189bc47486ac788c9` SHA-256 `27e5f18570dff1e194f2c88c3295c18b7aa16d5096b4dc3eff40d00dac88b512`. Replay independente do mesmo documento Bot: 2/2 registros, structure PASS, evidence UNKNOWN, exit 2, mesmo SHA-256 pendente na linha 147. Replay do próprio RASTRO anterior `ac2398755dcae9fa0768ca5feb97802b505a31ab`: 1/1 registro, estrutura e proveniência PASS, exit 0. FIXED_POINT da missão não avaliado. [PR do fiscal #2309](https://github.com/ServerVpss/CentralDark/pull/2309). Sem alterações na Contabo.


```yaml
MISSION_ID: "CD-RASTRO-MCCC-29-20261217"
CHECKPOINT_ID: "CD-RASTRO-FISCAL-OWNER"
DELTA_ID: "D02-FISCAL-CONTRAPROVA"
FINDING_ID: "F02-FALSO-VERDE-E-ESCALAR"
DATA_ISO: "2026-12-17T23:06:22.613Z"
AGENTE: "ChatGPT"
OWNER: "scripts/trigger-fabric/rastro_fiscal.py + RASTRO.md"
REPO: "ServerVpss/CentralDark"
BRANCH: "feat/rastro-fiscal-mccc-29-20261217"
MAIN_SHA: "cf9bd4e206642125c646d94b6f2837de20a5a7fe"
HEAD_SHA: "b9d4c0662e7359bf722cb5c5311e33ba25aabdb6"
BLOB_SHA: "32f6621167771369d45f4ee7deabc9f0b14b2c3f"
ARQUIVO: "CentralDark-Core/scripts/trigger-fabric/rastro_fiscal.py"
LINHA: "573–670: interpretação escalar e prova não resolvida"
DESCOBERTA: "Contraprova do primeiro candidato detectou 7 falhas de asserção em dois testes novos."
HIPOTESE: "Exigir motivo de ausência de prova e distinguir string literal de estrutura YAML elimina os dois defeitos."
CAUSA: "Validador inicial aceitava marcadores nus fora de estado e descartava prefixos especiais mesmo em strings citadas."
BASELINE_T0: "48/48 testes originais do candidato; novos testes exit 1, 7 falhas de asserção."
MENOR_DELTA: "Regras focais no mesmo parser/fiscal e dois testes de regressão; nenhum gate removido."
TESTE: "Casa, Python 3.14.7, test_rastro_fiscal.py -q: 50/50, exit 0."
RESULTADO_T1: "Piloto Bot 29/29 x2, exit 2 por evidência histórica pendente; owner RASTRO anterior 29/29 x1, exit 0."
CONTRAPROVA: "Novos testes falharam contra b6e2c0cb6769 e passaram contra o novo blob; regressão completa verde."
EVIDENCIA_SHA256: "b3b3148b977f7efe74318f1744d8e62bf6a9b79c04367ea45538c9e45f061512"
RECIBO: "https://github.com/ServerVpss/CentralDark/blob/b9d4c0662e7359bf722cb5c5311e33ba25aabdb6/CentralDark-Core/scripts/trigger-fabric/rastro_fiscal.py ; https://github.com/ServerVpss/CentralDark/pull/2309"
STATUS: "PASS_FOCAL; PENDENTE CI e consumo obrigatório."
DEPENDENCIAS: "CI vigente, MAIN, prova de chamada nos consumidores e efeito real."
ULTIMO_PASS: "50/50 testes e replay do próprio recibo com exit 0."
NEXT_CURSOR: "Reler PR #2309, registrar piloto no checkpoint Bot, integrar a chamada obrigatória nas superfícies existentes."
FIXED_POINT: "PENDENTE: integração e consumo por superfície não provados."
```


### !MCCC — mesmo registro nos commits materiais e no checkpoint

Decisão do CHEFE: ampliar o padrão `#OBSERVACOES#` já utilizado, mantendo título convencional e **os 29 campos na ordem canônica**, em bloco YAML idêntico ao registro no checkpoint vigente. Um bloco por achado material; não criar outra pasta, ledger ou fiscal. Válido para novos commits materiais próprios da CentralDark, inclusive documentação, código e correções por API/CLI/agent. Commits upstream, sintéticos e históricos não são reescritos. Squash/merge autorizado deve preservar o corpo e vínculo dos recibos aplicáveis; consumidor precisa conferir o resultado real, não presumir preservação automática.

Antes de publicar: executar o fiscal existente com `--repo OWNER/REPO --checkpoint-file CAMINHO_LOCAL --commit-message-file MENSAGEM_LOCAL --expect-record MISSION CHECKPOINT DELTA FINDING`. Depois de publicar: `--repo OWNER/REPO --commit-sha SHA_INTEGRAL --checkpoint-path CAMINHO_GIT --expect-record MISSION CHECKPOINT DELTA FINDING`. A mensagem, marcador único e bloco correspondente no checkpoint no mesmo SHA são comparados. PASS estrutural/consistência não equivale a execução real; UNKNOWN mantém justificativa e não promove resultado. O HEAD_SHA dentro do recibo é a revisão imutável já comprovada, anterior ou referente ao artefato; o SHA do commit portador é conferido de fora depois da publicação para evitar auto-hash impossível. EVIDENCIA_SHA256 identifica o artefato real citado, não a própria mensagem ou documento que contém o hash. Aplicação em cada consumidor e gates de CI ainda exige prova de invocação; nenhum novo workflow ou mudança de proteção.

**Auditoria do legado do PR #2309:** 4/4 mensagens anteriores não contêm o contrato integral; os dois registros históricos completos já existentes permanecem no mesmo documento. Não fabricar testes retrospectivos nem substituir SHAs. Este delta registra a lacuna de todos os commits abaixo.

| Commit original | Assunto | Situação |
| --- | --- | --- |
| [43cbace6e81d](https://github.com/ServerVpss/CentralDark/commit/43cbace6e81da73ed935ccfe6b44efa5aa7740de) | feat(rastro): validar 29 campos !MCCC no fiscal existente | 0/29 na mensagem histórica |
| [b73a939245d0](https://github.com/ServerVpss/CentralDark/commit/b73a939245d05c21db1b5ffc9fd0f9d800d7636a) | docs(rastro): selar contraprova MCCC com os 29 campos | 0/29 na mensagem histórica |
| [b9d4c0662e73](https://github.com/ServerVpss/CentralDark/commit/b9d4c0662e7359bf722cb5c5311e33ba25aabdb6) | fix(rastro): impedir falso verde de prova desconhecida e aceitar texto escalar | 0/29 na mensagem histórica |
| [3a3812594387](https://github.com/ServerVpss/CentralDark/commit/3a3812594387ce9fa99034e180c860a23317e5c2) | docs(rastro): registrar contraprova incremental de 50 testes | 0/29 na mensagem histórica |

A amostra da MAIN pinada `cf9bd4e206642125c646d94b6f2837de20a5a7fe` (100 commits) e os 7 commits anteriores do PR Bot #3 também apresentaram 0 mensagens com 29 campos. Teste focal do fiscal: 56/56, contraprovas registradas no mesmo recibo abaixo. [PR #3 do Bot](https://github.com/ServerVpss/Centraldark-OS-Bot/pull/3).

```yaml
MISSION_ID: "CD-RASTRO-MCCC-29-20261217"
CHECKPOINT_ID: "CD-RASTRO-FISCAL-OWNER"
DELTA_ID: "D03-MCCC-COMMIT-29"
FINDING_ID: "F03-COMMIT-SEM-RECIBO"
DATA_ISO: "2026-12-17T23:14:44.023Z"
AGENTE: "ChatGPT"
OWNER: "scripts/trigger-fabric/rastro_fiscal.py + RASTRO.md"
REPO: "ServerVpss/CentralDark"
BRANCH: "feat/rastro-fiscal-mccc-29-20261217"
MAIN_SHA: "cf9bd4e206642125c646d94b6f2837de20a5a7fe"
HEAD_SHA: "3a3812594387ce9fa99034e180c860a23317e5c2"
BLOB_SHA: "32f6621167771369d45f4ee7deabc9f0b14b2c3f"
ARQUIVO: "CentralDark-Core/scripts/trigger-fabric/rastro_fiscal.py"
LINHA: "544–766 e CLI anterior; arquivo histórico no HEAD declarado"
DESCOBERTA: "Amostra de 100 commits MAIN e 4/4 commits do PR #2309 sem contrato integral na mensagem; PR Bot #3: 7/7 sem os 29 campos."
HIPOTESE: "Reutilizar #OBSERVACOES# e comparar cada bloco do commit com o mesmo checkpoint evita relato incompleto ou divergente."
CAUSA: "O fiscal anterior validava recibo documental, mas não a mensagem do commit nem a igualdade com o checkpoint."
BASELINE_T0: "HEAD anterior e blob declarados; 50/50 testes anteriores. HEAD_SHA referencia a revisão já conhecida, não o hash do próprio commit que será criado."
MENOR_DELTA: "Mesmo fiscal + mesma suíte + mesmo RASTRO: --commit-sha/--checkpoint-path e pré-verificação --commit-message-file; candidato fiscal blob 0493e0afe5ff7d3a93e8abc16b646c1ae49a34a7; testes blob 9508f8b6a7a7558aeef4765d1bb0edf938938eee. Preservar histórico Git e gates."
TESTE: "Casa, Python: test_rastro_fiscal.py -q, 56/56 exit 0. Hash SHA-256 candidato 7eba7228b71f922d871f8446b783dce7b3e0fc54371650d44d29e3ed13dd59b1; testes b78fc3ee99855f3d80b6db3a613218f970eeb8a66d9a10777338db2395431794."
RESULTADO_T1: "56/56 testes PASS; seis novos testes e subtestes cobrem 29 omissões, marcador, igualdade, duplicata conflitante, SHA, caminho e CLI. Readback do novo commit ainda depende da publicação."
CONTRAPROVA: "T0 exit 1 por ausência da função; primeiro candidato aceitou duplicata de mesma identidade com conteúdo diferente (teste exit 1); correção focal e suíte exit 0."
EVIDENCIA_SHA256: "b3b3148b977f7efe74318f1744d8e62bf6a9b79c04367ea45538c9e45f061512"
RECIBO: "https://github.com/ServerVpss/CentralDark/blob/3a3812594387ce9fa99034e180c860a23317e5c2/CentralDark-Core/scripts/trigger-fabric/rastro_fiscal.py ; https://github.com/ServerVpss/CentralDark/pull/2309"
STATUS: "PASS_FOCAL; PENDENTE readback do novo commit, CI/MAIN e consumo universal."
DEPENDENCIAS: "CI vigente; consumidores devem invocar fiscal com identidades e checkpoint correto; não reescrever legado nem impor formato a commits upstream."
ULTIMO_PASS: "56/56 testes locais, incluindo contraprova; evidência histórica do fiscal anterior preservada."
NEXT_CURSOR: "Conferir o novo commit pelo fiscal e o checkpoint no mesmo SHA; aplicar a receita no Bot PR #3; conectar consumidores existentes."
FIXED_POINT: "PENDENTE: CI, MAIN e aplicação obrigatória por todos os consumidores."
```


### Delta !MCCC — fonte única da skill Segredo Agente Remoto (2026-12-26)

```yaml
MISSION_ID: "CD-SEGREDO-MAIN-FIRST-20261226"
CHECKPOINT_ID: "CD-SEGREDO-AGENTE-REMOTO"
DELTA_ID: "D01-FONTE-CANONICA-CONTINUIDADE"
FINDING_ID: "F01-SKILL-DIVERGENTE-ALVO-RECUPERAVEL"
DATA_ISO: "2026-12-26T22:44:03.1871309Z"
AGENTE: "ChatGPT"
OWNER: "CentralDark-Core/.agents/skills/centraldark-operational-method/Skills/segredo-agente-remoto"
REPO: "ServerVpss/CentralDark"
BRANCH: "main"
MAIN_SHA: "2c53bc246a6f1d931e0eed3e4b27267fe02d3b75"
HEAD_SHA: "2c53bc246a6f1d931e0eed3e4b27267fe02d3b75"
BLOB_SHA: "1e9bec10b11b0f9a9fc78de51615ed0960aec0f9"
ARQUIVO: "CentralDark-Core/.agents/skills/centraldark-operational-method/Skills/segredo-agente-remoto/SKILL.md"
LINHA: "Secoes 1 e 2 da revisao base; README Paperclip e owners-e-recibo"
DESCOBERTA: "Biblioteca ChatGPT apontava para owner aposentado; Casa e VPS mantinham espelhos com divergencias. Mudanca recuperavel do titulo interrompeu a tentativa anterior antes de qualquer clique."
HIPOTESE: "MAIN como fonte unica, localizadores de runtime medidos e retomada do alvo sem input duplicado reduzem a divergencia sem mudar os executores."
CAUSA: "Referencias antigas no pacote instalado e tratamento indevido da mudanca de titulo como encerramento da tarefa."
BASELINE_T0: "MAIN 2c53bc246a6f1d931e0eed3e4b27267fe02d3b75; pacote canonico 12 arquivos; entrada ChatGPT 13 arquivos, owner antigo e SVG distinto. Casa possui 30 alteracoes de trabalho fora do escopo, preservadas."
MENOR_DELTA: "Tres documentos da skill existente: SKILL.md, paperclip/README.md, references/owners-e-recibo.md. MAIN-first e revalidacao focal; manter consentimento, limites reais e historico. Sem alterar executores, metadados ou SVG da MAIN."
TESTE: "Candidato local: inventario e Git blobs da base 12/12; verify_evolution.py --self-test 23/23; paperclip/test_catalog.py 9/9; validacao do empacotador e leitura integral do ZIP 12/12."
RESULTADO_T1: "PASS documental e pacote candidato SHA256 2d7c6320b389d75b7f8f93f824af402aef83211ace1b4ec78367e1345f8f5016. Candidato SKILL.md blob 7511db5fa8c4966dcabea5bdd9d6a17e0097981d. Publicacao, espelhos e consumo PENDENTES."
CONTRAPROVA: "9/12 arquivos mantidos byte a byte, inclusive scripts, agents/openai.yaml e assets/icon.svg (XML valido, SHA256 9a9e787bb4f326deef5733aad02d078efd42a0d94a29300a531c730e67c9e2e6); backup do pacote instalado conferido. Nenhum clique, restart ou deploy produzido por este delta."
EVIDENCIA_SHA256: "1c6c4365b08dd7869918886d97b861912103da3269ade3d1782335ea0a813095"
RECIBO: "https://github.com/ServerVpss/CentralDark/blob/2c53bc246a6f1d931e0eed3e4b27267fe02d3b75/CentralDark-Core/.agents/skills/centraldark-operational-method/Skills/segredo-agente-remoto/SKILL.md"
STATUS: "PASS_CANDIDATO; PENDENTE publicacao e sincronizacao integral"
DEPENDENCIAS: "MAIN confirmada, escritor unico, gates vigentes, sincronizador de pacote existente e readback Casa/VPS/ChatGPT."
ULTIMO_PASS: "32 testes locais e pacote 12/12; SVG e metadados canonicos preservados."
NEXT_CURSOR: "Publicar delta, conferir blobs, sincronizar apenas o pacote autorizado com backup e lock, entregar ZIP para a mesma entrada ChatGPT e provar consumo."
FIXED_POINT: "PENDENTE: sincronizacao e consumo nao comprovados."
```


### Delta !MCCC — sincronização MAIN, Casa e VPS (2026-12-26)

```yaml
MISSION_ID: "CD-SEGREDO-MAIN-FIRST-20261226"
CHECKPOINT_ID: "CD-SEGREDO-AGENTE-REMOTO"
DELTA_ID: "D02-READBACK-TRES-AMBIENTES"
FINDING_ID: "F02-SINCRONIZACAO-CONFERIDA"
DATA_ISO: "2026-12-26T22:52:23Z"
AGENTE: "ChatGPT"
OWNER: "CentralDark-Core/.agents/skills/centraldark-operational-method/Skills/segredo-agente-remoto"
REPO: "ServerVpss/CentralDark"
BRANCH: "main"
MAIN_SHA: "06ec445a289ad5a022200e07c3a345df39b8a4b1"
HEAD_SHA: "06ec445a289ad5a022200e07c3a345df39b8a4b1"
BLOB_SHA: "7511db5fa8c4966dcabea5bdd9d6a17e0097981d"
ARQUIVO: "CentralDark-Core/.agents/skills/centraldark-operational-method/Skills/segredo-agente-remoto/SKILL.md"
LINHA: "Pacote integral de 12 arquivos"
DESCOBERTA: "MAIN publicada; Casa e VPS possuíam arquivos legados e divergências nos espelhos."
HIPOTESE: "Recuperar os bytes canônicos sob o lock existente, preservar os legados em backup e conferir projeto e runtime."
CAUSA: "Diferença entre versões instaladas; primeira tentativa de extração na Casa teve BLOB_MISMATCH e primeiro SSH VPS falhou por aspas."
BASELINE_T0: "Commit 06ec445a; runtime Casa com documento antigo de VS Code; runtime VPS com recibo histórico divergente."
MENOR_DELTA: "Reconciliar apenas o pacote autorizado da skill, sem reset global, reinício ou deploy. Arquivos antigos preservados fora da árvore ativa."
TESTE: "Casa PID 31360: PROJECT=PASS e RUNTIME=PASS 12/12. VPS PID 33764: sincronizador canônico --apply --package segredo-agente-remoto, PACKAGE_BACKUP=PASS, PACKAGE_FULL=PASS, PROJECT=PASS e RUNTIME=PASS 12/12, exit 0."
RESULTADO_T1: "MAIN, Casa projeto/runtime e VPS projeto/runtime conferidos contra os mesmos bytes dos 12 blobs. ChatGPT: ZIP entregue; substituição da entrada existente e consumo em sessão nova não comprovados."
CONTRAPROVA: "SHA256 SKILL.md idêntico nos quatro espelhos 0432ce6459ef9fc43a08cc6f03c6887b4811c11234e380a535ebaaea9e9d8f40; SVG idêntico 9a9e787bb4f326deef5733aad02d078efd42a0d94a29300a531c730e67c9e2e6. Backups integrais comparados; sem alteração de SVG ou metadados."
EVIDENCIA_SHA256: "0432ce6459ef9fc43a08cc6f03c6887b4811c11234e380a535ebaaea9e9d8f40"
RECIBO: "https://github.com/ServerVpss/CentralDark/blob/06ec445a289ad5a022200e07c3a345df39b8a4b1/CentralDark-Core/.agents/skills/centraldark-operational-method/Skills/segredo-agente-remoto/SKILL.md"
STATUS: "PASS_MAIN_CASA_VPS; PENDENTE_CHATGPT_CONSUMO"
DEPENDENCIAS: "Atualização manual da mesma entrada ChatGPT; sessão nova e prova de consumo. Fiscal integral não executado neste fechamento."
ULTIMO_PASS: "VPS_SCOPED_SYNC=PASS e CASA_SCOPED_SYNC=PASS; 12/12 em projeto e runtime de cada ambiente."
NEXT_CURSOR: "Substituir pacote na mesma skill ChatGPT usando ZIP SHA256 2d7c6320b389d75b7f8f93f824af402aef83211ace1b4ec78367e1345f8f5016; conferir leitura e testar continuidade autorizada."
FIXED_POINT: "PENDENTE apenas para biblioteca ChatGPT e consumo funcional; os três destinos solicitados estão sincronizados."
```
