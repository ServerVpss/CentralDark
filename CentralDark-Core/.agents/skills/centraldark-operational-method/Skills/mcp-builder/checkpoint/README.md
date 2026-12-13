# Checkpoint unico — mcp-builder

Este e o checkpoint do owner filho `mcp-builder` dentro da Skill Mae CentralDark. Reusar este arquivo; nao criar CHECKLIST-2, ROADMAP-V2 ou ledger concorrente.

```yaml
MISSION_ID: CD-SKILL-FULLSYNC-MCP-BUILDER-20261213
CHECKPOINT_ID: C01-MCP-BUILDER-CHILD
DELTA_ID: D01-MCP-BUILDER-INTO-SKILL-MAE
FINDING_ID: F01
DATA_ISO: 2026-12-13T00:00:00-03:00
AGENTE: SOL
OWNER: CentralDark-Core/.agents/skills/centraldark-operational-method/Skills/mcp-builder
REPO: ServerVpss/CentralDark
BRANCH: fix/centraldark-fullsync-transversal-20261211
MAIN_SHA: c107faa8c5e86fbbd7dc858e42f25d325d5c7760
HEAD_SHA: PENDENTE_ATE_PUBLICACAO_DO_DELTA
BLOB_SHA: PENDENTE_ATE_PUBLICACAO_DO_DELTA
ARQUIVO: Skills/mcp-builder/{SKILL.md,agents/openai.yaml,assets/icon.svg,checkpoint/README.md}
LINHA: NAO_APLICAVEL: pacote novo no owner; linhas resolvidas pelo commit publicado
DESCOBERTA: mcp-builder existia na biblioteca ChatGPT, mas nao era filho canonico da Skill Mae CentralDark.
HIPOTESE: incorporar o pacote real como filho canonico permite owner, catalogo, checkpoint e FULLSYNC sem criar um segundo builder.
CAUSA: ausencia do owner mcp-builder em Skills/ e nos indices canonicos da Skill Mae.
BASELINE_T0: ChatGPT instalado e visualmente aprovado; Git/Casa/Hermes sem owner filho mcp-builder.
MENOR_DELTA: criar o filho com o pacote real, olho CentralDark, registrar catalogo/indice e sincronizar superficies autorizadas.
TESTE: validar pacote completo; readback dos arquivos; comparar hashes Casa/Hermes/ChatGPT quando disponiveis.
RESULTADO_T1: PENDENTE_ATE_FULLSYNC
CONTRAPROVA: nao declarar referencias internas ausentes como presentes; nao declarar runtime MCP criado ou executado.
EVIDENCIA_SHA256: PENDENTE_ATE_PACOTE_VALIDADO
RECIBO: https://github.com/ServerVpss/CentralDark/pull/2280
STATUS: EM_ANDAMENTO
DEPENDENCIAS: Skill Mae; skill-synchronization; biblioteca ChatGPT existente; Hermes/Casa
ULTIMO_PASS: ChatGPT visual — olho dourado confirmado pelo CHEFE
NEXT_CURSOR: PUBLICAR_FILHO_NO_HEAD_2280_E_SINCRONIZAR_CASA_HERMES_CHATGPT
FIXED_POINT: PENDENTE
```

## Roadmap

- [ ] C01 — filho canonico publicado no HEAD do #2280.
- [ ] C02 — Skill Mae e catalogos apontam para o filho.
- [ ] C03 — pacote integral validado e SHA-256 registrado.
- [ ] C04 — Casa recebe o mesmo pacote sem sobrescrever writer alheio.
- [ ] C05 — Hermes descobre/carrega o filho pelo owner existente.
- [x] C06 — biblioteca ChatGPT exibe o olho CentralDark no `mcp builder`.
- [ ] C07 — readback nativo da entrada ChatGPT apos refresh.
- [ ] C08 — MAIN admitida e relida; somente entao FULLSYNC canonico pode fechar.

**NEXT_CURSOR:** `PUBLICAR_FILHO_NO_HEAD_2280_E_SINCRONIZAR_CASA_HERMES_CHATGPT`.


## FULLSYNC manual — 13/12/2026

```yaml
MISSION_ID: CD-SKILL-FULLSYNC-MCP-BUILDER-20261213
CHECKPOINT_ID: C02-FULLSYNC-MANUAL
DELTA_ID: D02-MCP-BUILDER-CHILD-FULLSYNC
FINDING_ID: F02
DATA_ISO: 2026-12-13T00:00:00-03:00
AGENTE: SOL
OWNER: CentralDark-Core/.agents/skills/centraldark-operational-method/Skills/mcp-builder
REPO: ServerVpss/CentralDark
BRANCH: fix/centraldark-fullsync-transversal-20261211
MAIN_SHA: c107faa8c5e86fbbd7dc858e42f25d325d5c7760
HEAD_SHA: b0c1b9cfa48d10c98c8263ecc7dd43354d5637c1
BLOB_SHA: 286d792a9a910be6fb708c18dbdc4212564a0f81
ARQUIVO: Skills/mcp-builder + Skill Mae + catalogo + indice + skill-synchronization + Visual Studio Build icon/checklist
LINHA: NAO_APLICAVEL: delta distribuido em owners existentes
DESCOBERTA: mcp-builder foi incorporado como filho real da Skill Mae e sincronizado manualmente em Casa e Hermes; ChatGPT ja exibe a identidade visual CentralDark.
HIPOTESE: um unico owner filho, catalogado e sincronizado, elimina o drift de identidade sem criar segundo builder.
CAUSA: a entrada ChatGPT existia isolada do catalogo canonico CentralDark.
BASELINE_T0: Git/Casa/Hermes sem owner filho; Visual Studio Build com icone antigo; ChatGPT mcp builder ja visualmente atualizado.
MENOR_DELTA: criar 4 arquivos do filho, registrar ponteiros nos owners existentes, alinhar icone Visual Studio e copiar o mesmo pacote para Casa/Hermes com backup.
TESTE: package_skill.py validou o pacote; 4/4 arquivos Casa/Hermes comparados por SHA-256; backups 6/6 byte-a-byte; readback GitHub dos 4 blobs.
RESULTADO_T1: pacote 4/4 sincronizado Casa/Hermes; Skill Mae/catalogos apontam para o filho; Visual Studio icon alinhado; HEAD #2280 atualizado.
CONTRAPROVA: loader Hermes nao chegou ao skill_view porque o python generico nao possui ruamel.yaml; hermes --help revelou update interrompido e gateway pausado. Nao declarar LOADED/EFFECT_PROVEN. MAIN ainda nao recebeu o delta porque #2280 permanece conflitante.
EVIDENCIA_SHA256: 4e9acf75c797ba09f6b94cb019b91d6515313240d879c29615cc381c165d2e76
RECIBO: https://github.com/ServerVpss/CentralDark/pull/2280
STATUS: LOCAL_DEV_INSTALL_APROVADO; HERMES_BYTES_APROVADO; CHATGPT_VISUAL_APROVADO; MAIN_PENDENTE; HERMES_LOAD_PENDENTE
DEPENDENCIAS: reconciliar #2280 com MAIN; recuperar runtime Hermes sem instalar dependencia por ritual; readback nativo ChatGPT do conteudo instalado
ULTIMO_PASS: Casa/Hermes 4/4 hashes iguais; VS icon SHA256 9a9e787bb4f326deef5733aad02d078efd42a0d94a29300a531c730e67c9e2e6
NEXT_CURSOR: RECONCILIAR_2280_COM_MAIN_THEN_HERMES_LOAD_AND_CHATGPT_CONTENT_READBACK
FIXED_POINT: PENDENTE
```

### Estado do roadmap
- [x] C01 — filho canônico publicado no HEAD do #2280.
- [x] C02 — Skill Mãe, catálogo e índice apontam para o filho.
- [x] C03 — pacote integral validado; SHA-256 `4e9acf75c797ba09f6b94cb019b91d6515313240d879c29615cc381c165d2e76`.
- [x] C04 — Casa recebeu o pacote; arquivos compartilhados editados por âncora com backup preservado.
- [x] C05 — Hermes recebeu 4/4 bytes iguais à Casa; carregamento da sessão permanece PENDENTE.
- [x] C06 — biblioteca ChatGPT exibe o olho CentralDark no `mcp builder`.
- [ ] C07 — readback nativo do conteúdo ChatGPT.
- [ ] C08 — MAIN admitida e relida.


## Reconciliação com MAIN — 13/12/2026

```yaml
MISSION_ID: CD-SKILL-FULLSYNC-MCP-BUILDER-20261213
CHECKPOINT_ID: C03-PR2280-RECONCILIADO
DELTA_ID: D03-PR2280-RECONCILE-MAIN
FINDING_ID: F03
DATA_ISO: 2026-12-13T01:04:29.2087140-03:00
AGENTE: SOL
OWNER: PR #2280 + Skill Mae + mcp-builder
REPO: ServerVpss/CentralDark
BRANCH: fix/centraldark-fullsync-transversal-20261211
MAIN_SHA: c107faa8c5e86fbbd7dc858e42f25d325d5c7760
HEAD_SHA: 8e1bf1109ce636de8914762a3e4602c4000ad1aa
BLOB_SHA: fd82356a6837323a71aa28003e475f48fe13789a
ARQUIVO: CentralDark-Core/.agents/skills/centraldark-operational-method/SKILL.md
LINHA: bloco CENTRALDARK_MCCC_PROPAGACAO_20261212 + catalogo de filhos
DESCOBERTA: Dos 20 arquivos do #2280, somente a Skill Mae havia mudado na MAIN desde a base comum.
HIPOTESE: Merge de duas vias preservando os 19 blobs do PR e reconciliando somente a Skill Mae elimina o conflito sem regressao de owners.
CAUSA: MAIN e #2280 adicionaram o bloco !MCCC no mesmo cone textual com redacao de propagacao parcialmente diferente.
BASELINE_T0: #2280 mergeable=false; branch 19 commits; diverged com MAIN, behind=8.
MENOR_DELTA: Arvore baseada na MAIN atual + 19 blobs intactos do PR + Skill Mae reconciliada; merge commit com dois pais; update_ref fast-forward com expected_sha e force=false.
TESTE: compare MAIN..HEAD; PR metadata; readback Skill Mae.
RESULTADO_T1: compare_status=ahead; ahead=20; behind=0; PR mergeable=true; 20 arquivos; MCCC=true; FULLSYNC=true; owner skill-synchronization=true; mcp-builder child=true.
CONTRAPROVA: Nenhum outro arquivo do PR tinha alteracao concorrente na MAIN; bit executavel de skill-sync-check.sh preservado 100755; branch movida sem force.
EVIDENCIA_SHA256: 099e05645ed650b2e8653b3c79c3b2b6593472e918ec179f5c08e2bb8f86cfb9
RECIBO: https://github.com/ServerVpss/CentralDark/pull/2280
STATUS: PR_RECONCILIADO; MERGEABLE; MAIN_AINDA_PENDENTE
DEPENDENCIAS: gates obrigatorios do novo HEAD; promocao canônica; readback MAIN; HERMES_LOADED; CHATGPT_NATIVE_READBACK
ULTIMO_PASS: HEAD 8e1bf1109ce636de8914762a3e4602c4000ad1aa — ahead=20 behind=0 mergeable=true
NEXT_CURSOR: GATES_HEAD_2280_THEN_PROMOTE_MAIN_READBACK_AND_FINAL_FULLSYNC
FIXED_POINT: PENDENTE
```

- [x] C09 — conflito textual com MAIN reconciliado sem force.
- [ ] C10 — gates do novo HEAD.
- [ ] C11 — promoção canônica e readback MAIN.
- [ ] C12 — readback nativo ChatGPT e carregamento Hermes.

<!-- CENTRALDARK_MCCC_TRANSICAO_FERRAMENTAS_20261213 -->
## !ANTECIPAR — cristal de execução multiferramenta (13/12/2026)

- MISSION_ID: CD-SKILL-FULLSYNC-MCP-BUILDER-20261213; DELTA_ID: D05-MCCC-TRANSICAO-ANTECIPAR; F05. Reusar o mesmo checkpoint e RASTRO.
- A receita [transição e antecipação](../../../references/AUTO-MELHORIA-COM-PROVA.md#cristal-transição-entre-ferramentas-e-antecipação) contém os 17 achados e a matriz de 30 casos. Não marcar FIXED_POINT por documentação.
- T0 HEAD 8bd3b29141dcf86ca66822aa7e8a13506a6aa42a; MAIN c107faa8c5e86fbbd7dc858e42f25d325d5c7760.
- CI: job 150924441801 run 49064785586, queued, self-hosted + Linux, sem runner atribuído; Hostinger offline, Contabo online/idle e restrita a 10 workflows MAIN sem porta-de-entrada. Corrigir pelo owner #2271, sem aumentar trust ou ignorar gates.
- Hermes: seleção PM b04697b3412748739b121527afcaa4a5 tem ruamel/yaml; teste skill_view na geração selecionada expirou 20 s. A hipótese anterior de dependência ausente no runtime efetivo foi refutada. Replay instrumentado: ruamel 0.18.16 importado em 0,079s, skill_view em 9,406s e novo replay em 4,078s, success=true, readiness_status=available, exit=0, path centraldark-operational-method/Skills/mcp-builder/SKILL.md. Busca recursiva de candidatos foi a etapa lenta observada. Descoberta PASS na revisão então instalada; consumo por sessão e nova revisão PENDENTES. Não tocar em update/gateway sem causa e autoridade.
- C13: preservar revisão e hash do novo delta, contraprova dos hunks com PRs abertos, executar casos aplicáveis e rastrear os restantes. Recibo externo no #2280; NEXT_CURSOR=CI_OWNER_2271 + SAME_HEAD_GATE + READBACK_FULLSYNC + HERMES_SESSION_EFFECT.

```yaml
MISSION_ID: "CD-SKILL-FULLSYNC-MCP-BUILDER-20261213"
CHECKPOINT_ID: "C05-MCCC-TRANSICAO-ANTECIPAR"
DELTA_ID: "D05-MCCC-TRANSICAO-ANTECIPAR"
FINDING_ID: "F05"
DATA_ISO: "2026-12-13T01:31:11.636252-03:00"
AGENTE: "SOL"
OWNER: "Skill Mae + owners existentes de runtime, CI e FULLSYNC"
REPO: "ServerVpss/CentralDark"
BRANCH: "fix/centraldark-fullsync-transversal-20261211"
MAIN_SHA: "c107faa8c5e86fbbd7dc858e42f25d325d5c7760"
HEAD_SHA: "8bd3b29141dcf86ca66822aa7e8a13506a6aa42a"
BLOB_SHA: "d8318f98bc02abbc5a9b9d2674be56dfcbe82b3b"
ARQUIVO: "CentralDark-Core/.agents/skills/centraldark-operational-method/Skills/mcp-builder/checkpoint/README.md"
LINHA: "Bloco F05 de antecipacao; linha final no recibo de publicacao"
DESCOBERTA: "Transicao multiferramenta requer preservar prova, resolver efeito incerto e antecipar dependencias. Contabo inegivel para porta-de-entrada; ruamel existe na geracao PM selecionada."
HIPOTESE: "Receita unificada no owner existente evita repeticao, falso verde e espera passiva."
CAUSA: "Rota do job sem runner elegivel; diagnostico anterior usou Python sem ativar dependencias PM; etapa lenta observada foi descoberta recursiva de candidatos."
BASELINE_T0: "F04 #2280; CI queued; prova de save web nao equivale a readback; skill_view nao confirmado."
MENOR_DELTA: "Registrar 17 achados e 30 criterios de replay, apontamentos nos owners e contraprovas; preservar permissoes e gates."
TESTE: "Inventario 57 PRs, comparacao de blobs/hunks, reversibilidade, sondas CI e selecao PM; testes aplicaveis com recibos separados."
RESULTADO_T1: "PENDENTE ate validacao do candidato, publicacao e readback; nao declarar consumo."
CONTRAPROVA: "PM selecionado possui ruamel; primeira sonda expirou 20s; dois replays de skill_view passaram (9.406s e 4.078s), exit 0, available; repo runner offline e grupo Contabo restrito; nenhum gate ignorado."
EVIDENCIA_SHA256: "0185d29ee45c12fe4b4bcf221ff45192ed13501f1d3f81a7c58e14b86aad840e"
RECIBO: "https://github.com/ServerVpss/CentralDark/pull/2280 ; inventario preflight SHA-256 acima"
STATUS: "CANDIDATO; CI_OWNER_2271 pendente, HERMES_DISCOVERY_PASS, SESSION_EFFECT_PENDENTE"
DEPENDENCIAS: "Owner #2271; mesmo HEAD CI; loader PM; readback nativo e FULLSYNC"
ULTIMO_PASS: "F04 pacote Casa/Hermes; preflight 57/57; elegibilidade CI e selecao PM medidas"
NEXT_CURSOR: "CI_OWNER_2271 -> SAME_HEAD_GATE -> MAIN_READBACK -> FULLSYNC -> HERMES_SESSION_EFFECT"
FIXED_POINT: "PENDENTE"
```

**Prova desta rodada:** verificador existente 23/23; SMART_ACK 15/15; matriz nova C01–C30 definida, execução individual ainda pendente. Recibo normalizado externo SHA-256 9ec89122dbec52722379df38386dd52d6f4c4fa0a122f4586263be631fb73bab; RASTRO CI #2271/7665925157.
<!-- /CENTRALDARK_MCCC_TRANSICAO_FERRAMENTAS_20261213 -->
