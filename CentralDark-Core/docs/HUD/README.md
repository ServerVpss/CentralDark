<!-- CENTRALDARK_MISSION_HUD_FIXED_PROTOCOL -->
# 👑🪬 CentralDark — continuidade da missão e HUD

**Uma intenção, um organismo, uma CentralDark.** SEGREDO/CHEFE (Pivete) decide. SOL coordena. Hermes executa. A realidade verifica. Kaizen registra o aprendizado. Reality Judge confere a execução dentro da autorização concedida.

## 🪬 Lei de continuidade dos PRs — tocou, tem que selar (28/11/2026)

**TOCOU TEM QUE SELAR. TOCOU TEM QUE ATUALIZAR A BRANCH.** Por decisão do CHEFE, todo PR operacional da Casa herda o funil vigente, a mesma hierarquia CHEFE → SOUL → RULES → AGENTS → owner/Skill Mãe e o método existente. Este é o refinamento da lei de selagem de RULES e do `TIK_TAK_FORMULA` em AGENTS, não um segundo protocolo.

- Ao tocar materialmente um PR aberto da mesma origem com base `main`, ler MAIN_CURRENT e HEAD real; aplicar a rotina canônica [Update branch](../../scripts/github/update-branch-deterministic.mjs) (`PUT /pulls/{PR}/update-branch`, expected_head_sha) quando `behind_by > 0`. Se já está em dia, registrar NOOP comprovado por comparação; não gerar merge vazio. Se houver conflito/HEAD concorrente ou limite de permissão, usar a Costura existente e remedir; não forçar push, não ignorar proteção, não apagar trabalho. PR fora desse escopo: registrar motivo e seguir seu contrato.
- Selar cada delta material com owner, commit/HEAD, teste, contraprova e readback, estado e próximo passo no corpo do PR da missão e item do funil vigente; conservar prova anterior válida. Update branch não equivale a merge, deploy ou aprovação. Selar não significa fabricar verde: registrar bloqueios reais sem declarar conclusão.
- Merge integra somente o delta comprovado: **MERGED != MISSION_FIXED_POINT**. Depois do merge, se houver pendência material na mesma missão, localizar/reutilizar o único sucessor compatível ou abrir um único sucessor autorizado sobre a main atual, herdando MISSION_ID/GOAL_ID, predecessor e merge SHA, regras por referência, owners, critérios, tarefas pendentes, recibos, evidências, último verde e próximo passo. Validar corpo/refs e atualizar o funil existente. Se a missão atingiu FIXED_POINT, encerrar o estado com recibo; não criar PR vazio. Não confundir sucessor da missão com sucessor do funil: observar a regra de rollover abaixo.
- Não criar nova arquitetura, scheduler, promotor, catálogo, writer ou funil. Aplicar ONE_WRITER_PER_SCOPE, REUSE_BEFORE_CREATE, execução direta autorizada, zero perda e contraprova de regressão no cone afetado. Reutilizar os scripts, templates, checkpoints e gates canônicos. Regra escrita não comprova consumo em todos os runtimes.

## Onde consultar

| Fonte | Uso |
| --- | --- |
| [`AGENTS.md`](../../AGENTS.md) e [método operacional](../../.agents/skills/centraldark-operational-method/SKILL.md) na `main` | Contrato, formato do HUD e regras de continuidade. |
| [Checkpoint verificado](../../scripts/hermes/verified-checkpoint.py) e [leitor Hermes](../../scripts/hermes/centraldark-entry.py) | Estado observado, evidências e `NEXT_CURSOR`. Compare missão, escopo e prova antes de adotar um checkpoint. |
| PR vigente da mesma missão e PR vigente do funil | Descubra ambos pelo escopo, owner e marcadores no GitHub CURRENT; não fixe o número de nenhum PR. Mantenha o quadro no corpo do PR da missão e o resumo/link no funil vigente. O #1977 é apenas exemplo histórico do funil das 891 branches, não ponteiro permanente. |
| [Histórico integral deste README](https://github.com/ServerVpss/CentralDark/blob/1377ffcc62ae693ae48568afa07d46d1e0e82506/docs/HUD/README.md) | Consulte os recibos e quadros anteriores pelo commit fixado. |

Sem PR equivalente, retome pelo checkpoint e pelo owner existente. O HUD técnico é exibido apenas quando solicitado; na conversa normal, responda em linguagem natural conforme a SOUL e `AGENTS.md`. Este README recebe mudanças de arquitetura e apontamentos.

## Atualização obrigatória da missão e do funil

<!-- CENTRALDARK_HUD_FUNNEL_CONTINUITY -->
**Identificador operacional estável:** `CENTRALDARK_HUD_FUNNEL_CONTINUITY`. Esse marcador identifica a **função do funil HUD vigente**, não o número de um PR. O `#1977` foi observado nessa função para a missão de 891 branches, mas **não é endereço canônico imutável nem destino obrigatório de toda missão**. O PR que ocupar a função no futuro herda o identificador, com relação explícita predecessor/sucessor. Não criar outro HUD, ledger primário ou roteador.

**Ao receber `!HUD`, `#HUD` ou `!CENTRALDARK` com missão operacional, qualquer agente deve:**

1. Ler este `docs/HUD/README.md@main`, o cabeçalho de `AGENTS.md`, a Skill Mãe e o checkpoint verificado via `scripts/hermes/centraldark-entry.py`. Recuperar `INTENÇÃO + MISSION + OWNER + RECEIPT_SHA + NEXT_CURSOR`; `README` é contrato/índice, não snapshot de status vivo.
2. **Descobrir dinamicamente** pela API do GitHub (`GET /repos/ServerVpss/CentralDark/pulls?state=open&per_page=100`, paginando; `GET /repos/ServerVpss/CentralDark/pulls/{number}` para confirmar) os PRs abertos. Inspecionar o corpo do candidato ao funil para `CENTRALDARK_HUD_FUNNEL_CONTINUITY`; confrontar escopo/owner, estado aberto, eventual predecessor/sucessor e último checkpoint. Localizar **separadamente** o PR vigente da missão pelo Goal/owner. Não selecionar pelo número fixo, maior número ou data apenas.
3. Antes de qualquer escrita, exigir **um único funil ativo não contradito** e o PR correto da missão. Se não houver candidato inequívoco, marcar `ACTIVE_FUNNEL_PR=UNKNOWN` e registrar `NEXT_CURSOR` no checkpoint existente; não escrever no #1977 por reflexo. Se o PR da missão também for o funil, atualizar ambos os blocos no **mesmo corpo**, sem duplicar eventos.
4. A cada mudança material de estado, escopo, evidência, plano/receita, bloqueio ou próximo passo, atualizar **o quadro no corpo do PR vigente da missão** e **o item correspondente no corpo do PR vigente do funil**, mantendo `GOAL_ID`, owner, status verificável, resumo do plano/receita, link para receita/receipt durável, contraprova, SHA e `NEXT_CURSOR`. Preservar blocos, caixas, métricas, diagramas e missões fora do delta. Planos e receitas detalhados pertencem aos owners/receipts versionados; o PR conserva a síntese rastreável e os links, não milhares de comentários.
5. Fazer **readback** do corpo atualizado e do SHA/refs aplicáveis, comparar os dois PRs e o checkpoint; somente então declarar `HUD_SYNC=PROVADO`. `DOCUMENTED != EXECUTED`, `PR_UPDATED != RUNTIME_PROVEN`, `UNKNOWN != PASS`.

### 🪬 Comentarios como recibos duraveis da missao (!HUD / #HUD · 14/11/2026)

A descricao do **PR da missao** continua sendo o quadro editavel com caixinhas; o **PR do funil** mantem o resumo e o link, e os comentarios `Conversation` preservam recibos em ordem causal. A cada mudanca material comprovada, atualizar o estado do owner e do quadro pertinente e adicionar ou editar o recibo relevante, com readback da mesma URL. Se for apenas novo resultado/pendencia, comentario e corpo de PR com readback bastam — nao fabricar commit de codigo. O #1977 e o funil atualmente observado, **nao** numero fixo.

**Contrato minimo de um comentario consumivel pelo leitor `lerHudVigente`:**

```markdown
<!-- CENTRALDARK_HUD_MISSION_ID:CENTRALDARK_REMOTE_AGENT_HALO_RADEON -->
## !HUD · Missao vigente e checkpoint de DD/MM/AAAA
MISSION=PENDING
MISSION_FIXED_POINT=NO
- [x] Etapa realmente provada — link para SHA/teste/contraprova
- [ ] Etapa nao provada — causa/bloqueio
NEXT_CURSOR: uma acao concreta
```

- Ler pelo proprio GitHub `GET /issues/{PR}/comments` em paginas, depois filtrar pelos marcadores de missao e ligar o ultimo recibo **da mesma MISSION_ID**. Recibo historico de 14/11 para Halo tem marcador legado `CENTRALDARK_HUD_REMOTE_AGENT_HALO_PENDING_20261114_COMMENT`; ler, sem reescrever nem duplicar.
- O `[x]` marca apenas a declaracao do autor; requer commit/teste/readback para virar PROVADO. O campo `MISSION=COMPLETE` sem `FIXED_POINT=YES` e `READBACK=PASS` nao declara conclusao.
- Para varias missoes, declarar a ativa no **corpo do PR do funil** com `<!-- CENTRALDARK_HUD_ACTIVE_MISSION:MISSION_ID -->` e publicar recibos novos pelo mesmo ID. O leitor usa esse ponteiro explicito; sem escolha inequívoca pela intencao do CHEFE = `BLOCKED`. Nenhum "ultimo comentario do PR" substitui a missao vigente. Harmonizar com o checkpoint `scripts/hermes/centraldark-entry.py` antes de retomar execucao.
- O Cockpit utiliza `apps/instinto-superior/src/lib/sync.functions.ts#lerHudVigente` e `apps/instinto-superior/src/components/central/HudDeterministico.tsx` para **projetar** o recibo autenticado/permitido, nunca para escrever GitHub por um navegador nem iniciar Hermes. `MAIN_CODE=COMMITTED` nao prova `UI_DEPLOYED` nem `HUD_CONSUMED`.
- O metodo operativo consultado em `C:\Users\Administrador\Downloads\PROMPT_METODO_PIVETE.md` orienta ler, validar, minimo delta, contraprova, registro e retomada; a autoridade no GitHub continua neste contrato e em `AGENTS.md`.

<!-- CENTRALDARK_COMPACTAR_CONTINUIDADE_20261210 -->
**!COMPACTAR na continuidade do HUD:** seguir [RULES — COMPACTAR](../../RULES.md#compactar). Projetar a síntese do mesmo MISSION_ID com intenção, último PASS, estados/evidências, PR/commit, bloqueios, checkpoint, NEXT_CURSOR e FIXED_POINT; nunca omitir um estado material para encurtar o quadro. Links apontam ao RASTRO/owner e permitem expansão. HUD não é autoridade, checkpoint privado ou segundo ledger. Novo chat reconcilia CURRENT antes de declarar progresso.
<!-- /CENTRALDARK_COMPACTAR_CONTINUIDADE_20261210 -->

<!-- CENTRALDARK_HUD_VISUAL_CELULAS_20261210 -->
## HUD VISUAL DA MISSAO ATUAL

**Decisão do CHEFE (10/12/2026): CHEFE PEDIU!** O agente deve tornar visível a execução e sua continuidade no mesmo checklist: APROVADO, PENDENTE, FALHOU e FUTURO. O pedido explícito de execução autoriza somente o escopo material concedido e deve produzir ação verificável; um pedido de HUD/RASTRO apenas informativo não autoriza escrita, envio, merge ou deploy. Pedido recebido, despacho, ACK, execução, prova e FIXED_POINT são estados distintos. Não apresentar intenção como efeito.

**Um HUD, várias projeções:** `!HUD VISUAL DA MISSAO ATUAL` (também com acentos), `!HUD` e `!RASTRO` exibem o quadro da missão identificada quando o CHEFE pedir status/continuidade; `!HUD TODAS AS MISSOES` reúne as missões vigentes autorizadas; pedidos por missão, grupo, módulo, agente ou célula filtram o mesmo inventário. Não criar outro gatilho executável, estado, ledger, scheduler ou checkpoint. Não trocar o ponteiro da missão ativa para consultar outras. Se a identidade estiver ambígua, mostrar candidatos/UNKNOWN sem despachar nem adotar o mais recente por data. Em retorno de execução material, supervisão ou handoff, mostrar o quadro atualizado mesmo sem repetir o gatilho; conversa simples fora da execução continua natural e curta. Esta apresentação visual específica prevalece sobre o formato monoespaçado geral: cartões/grade/tabela quando disponíveis, Markdown equivalente na CLI/voz ou superfície sem cards.

**Identidade e agrupamento:** recuperar MISSION_ID/INTENT_ID, intenção literal, owner/escritor, célula/frente, ambiente, PR/ref/SHA, fonte e data, último PASS, checklist e NEXT_CURSOR do checkpoint/RASTRO existentes. Cada missão preserva os próprios C01...Cn e critérios; não fixar 12 etapas, renumerar, apagar ou misturar linhas entre missões. A chave de deduplicação é MISSION_ID + CHECKPOINT_ID. Grupos/células são projeções das mesmas linhas com responsáveis, dependências e limites de escrita; agrupar por trabalho independente, não por modelo ou monitor isoladamente. Dependência compartilhada conserva uma prova e referências, sem inflar contagem. Exibir cobertura e progresso APROVADO/total apenas com denominador comprovado; mostrar cobertura parcial/UNKNOWN quando inventário incompleto. Não confundir 100% de um teste ou lote com FIXED_POINT da missão. Uma célula pode seguir enquanto outra aguarda uma dependência real.

**Formato obrigatório em HUD/RASTRO operacional:**

| Quesito estável | Estado | Prova ou motivo | Responsável | Próxima ação/dependência |
| --- | --- | --- | --- | --- |
| C01 · critério existente | 🟢 APROVADO | Evidência verificável e escopo/revisão | Owner real | Preservar, não repetir |
| C02 · critério existente | 🟡 PENDENTE | Prova ausente, UNKNOWN, trabalho em curso ou impedimento | Responsável real ou NÃO IDENTIFICADO | Como obter prova ou resolver a causa |
| C03 · critério existente | 🔴 FALHOU | Falha realmente observada, erro/retorno e revisão | Owner real | Correção causal e contraprova |
| C04 · critério existente | ⚪ FUTURO | Etapa planejada não iniciada | Owner previsto, se comprovado | Pré-requisito e ordem |

As linhas acima são molde, não estado real. Usar os IDs/itens do checklist vigente e preservar o semáforo histórico: verde=APROVADO/PROVADO, amarelo=PENDENTE, vermelho=FALHOU/QUEBRADO, branco=FUTURO. Para cada amarelo/vermelho, explicar motivo concreto, responsável e ação; falta de informação nunca é falha comprovada. O quadro tem intenção, fio/PR/HEAD, executor e ambiente, contagem confiável quando disponível, evidência/contraprova, último ponto comprovado, próximo passo/NEXT_CURSOR e FIXED_POINT por missão. Apresentar novas evidências, não relatar toda a investigação novamente. !COMPACTAR preserva o mesmo mapa e referências.

**Coordenação por necessidade:** reaproveitar a [receita de handoff](../CONSCIENCIA/02-PROTOCOLO-HANDOFF-IA.md) e a Skill Mãe. Ao supervisionar agentes autorizados, localizar dinamicamente as conversas, alvos e owners, reutilizar fingerprint válido; observar apenas a missão pertinente, ACK/PONG, último recibo e campo de input. Classificar cada agente/frente CONTINUE (já executando, preservar), WAIT (dependência, geração ou entrega em curso), UNBLOCK (resolver causa comprovada), DELEGATE (delta material disponível, destino/escritor/autorização confirmados) ou DONE (efeito comprovado, não reabrir). Fazer uma passagem por grupo/célula, ou uma a uma conforme necessidade. Delegar só o próximo delta faltante, com aceite, MISSION_ID, ROUND_ID, recibo pai, escopo, NEXT_CURSOR e um escritor por escopo. Para paralelismo real respeitar N, capacidade, dependências e contratos existentes. Nunca reenviar entrega incerta/confirmada, interromper atividade viva, contornar recusa de segurança, usar modelo pago sem autorização ou criar loop permanente por esta regra. Se o transporte falhar, registrar o bloqueio e manter as frentes independentes permitidas; não confundir recibo publicado com entrega.

**Atualização e recuperação:** atualizar a mesma linha no checklist/checkpoint, RASTRO e HUD pertinentes, com estado antes/depois, evidência, causa, owner, cursor e readback no delta material e antes do handoff/retorno. Consolidar grupos por referência, preservar histórico e o ponteiro do funil vigente. Na nova sessão carregar BOOT → LEIA → RULES → este owner e as lembranças; recuperar a missão exata e testar o estado que mudou, não reiniciar a investigação. O contrato documental não comprova consumo automático pelo Hermes/Cockpit/ChatGPT nem integração de todos os monitores; medir cada superfície e registrar as lacunas em [pendências vigentes](../PENDENCIAS.md#hud-visual-celulas-20261210).
<!-- /CENTRALDARK_HUD_VISUAL_CELULAS_20261210 -->


### Direct Main — rastro é parte do write

Quando houver escrita material direta na `main`, o HUD/funil não é “documentação posterior”. Ele é o **fechamento rastreável da escrita**.

```text
COMMIT_REMOTE_PROVEN
→ MAIN_READBACK
→ RESOLVE_ACTIVE_FUNNEL_DYNAMICALLY
→ RECORD_EACH_COMMIT_AS_COMMIT_DELTA_PROOF
→ LEDGER_READBACK
→ CURRENT_OR_FIXED_POINT
```

- se a missão produziu vários commits materiais, registrar todos na ordem causal e marcar o HEAD final;
- `DIRECT_MAIN_COMMIT != PR_BRANCH_COMMIT`: o PR/funil pode ser apenas ledger/HUD e não conter os commits em sua branch;
- número de PR histórico nunca é identidade do ledger; resolver pelo marcador `CENTRALDARK_HUD_FUNNEL_CONTINUITY`;
- se o commit já existe e o ledger está faltando, entrar em `TRACE_RECOVERY`; corrigir somente o rastro, sem repetir a mutação;
- resposta ao CHEFE antes do readback do ledger = `METHOD_FAILURE`;
- sem ledger disponível, a escrita pode estar publicada, mas o estado da missão é `PARTIAL/BLOCKED`, nunca “fechado”.


<!-- CENTRALDARK_GITHUB_FUNNEL_DYNAMIC_RESOLUTION_20261113 -->
#### 🧾 COMPROVANTE — resolução dinâmica do funil HUD · 13/11/2026

- `OWNER=apps/instinto-superior/src/lib/github.functions.ts` · escopo separado do fixed point `cockpit-sync`.
- causa observada: a `main` ainda continha `PR_FUNIL=1977` e `PR_ANTERIOR=1562`, em conflito com `CENTRALDARK_HUD_FUNNEL_CONTINUITY`.
- delta publicado: `f15539999e45a4eb877a5d899dc41281c5064d2c`; blob `github.functions.ts=7e1a45e6a06e7ad989677a9564a27a53a83aca02`.
- comportamento: pagina PRs abertos, seleciona pelo marcador `CENTRALDARK_HUD_FUNNEL_CONTINUITY` e exige exatamente um candidato; ambiguidade vira `ACTIVE_FUNNEL_PR=UNKNOWN`.
- contraprova remota: readback confirmou hardcode `1977` ausente e resolução dinâmica presente. A busca CURRENT encontrou um único candidato aberto, PR #1977; o número é resultado da descoberta, não identidade canônica.
- `CI=UNKNOWN`: combined statuses do commit material retornaram lista vazia.
- Casa nesta superfície: `CASA_BRIDGE_TOKEN_NOT_CONFIGURED`; VPS git probe: sem estado Git utilizável. Portanto `CASA_MAIN_SYNC=UNKNOWN` e `VPS_CONSUMPTION=UNKNOWN`.
- `NEXT_CURSOR=VALIDATE_GITHUB_FUNNEL_RESOLVER_IN_RUNTIME → RECONCILE_CASA_WHEN_BRIDGE_AVAILABLE`.

<!-- CENTRALDARK_VPS_RUNTIME_SYNC_RASTRO_20261113 -->
#### 🧾 COMPROVANTE — diagnóstico semântico da sincronização da VPS · 13/11/2026

- `MISSION=VPS_RUNTIME_SYNC_SEMANTICALLY_SAFE` · `OWNER=cockpit-sync`.
- cadeia material na `main`: `abf4483d13b304ee3e137e21c529ec5791895d4a` (bloqueio semântico) → `90acced7ad0209d89dc20dade3b0e30f6f5952af` (`hostOS`/origem da Casa) → `0ec29ea131a17671fe5e8748887f2982fc0d4d10` (HUD Casa/Main/VPS Runtime).
- blobs canônicos antes deste receipt: `sync.functions.ts=3b47236d37058b8f74d63fec974b25fc0d2f2db9`; `AutoSyncButton.tsx=8669d56059abdab16ef033a8e5c49bf9be81c747`.
- contraprova do candidato: `DIFF_RC=0`, `TEST_RC=0`, `BUILD_RC=0`; após o teste temporário a VM restaurou exatamente `sync=834c8e65...` e `UI=8e2bb8a0...` antes do consumo da main.
- consumo VM comprovado: `origin/main=0ec29ea131a17671fe5e8748887f2982fc0d4d10`, `sync=3b47236d...`, `UI=8669d560...`, serviço `centraldark-instinto-superior.service=active`, PID `1693207`, HTTP `8080=200`.
- HUD visual comprovado: bloqueio `VPS_DIRTY_SCOPE_BLOCKED` aparece como preventivo/âmbar, `exit_code=4`, `runtime_mode=local`, trabalho local preservado e histórico separado de CURRENT.
- Casa reconciliada: `sync.functions.ts=3b47236d37058b8f74d63fec974b25fc0d2f2db9` e `AutoSyncButton.tsx=8669d56059abdab16ef033a8e5c49bf9be81c747`, ambos idênticos à `main` e à VM. O residual intermediário `consultarGitHubCentralDark` foi removido somente deste owner; sua fonte permanece preservada em `github.functions.ts`. Harness Node local segue `UNAVAILABLE` por ausência do pacote `typescript`, mas a mesma fonte canônica passou `DIFF_RC=0`, `TEST_RC=0`, `BUILD_RC=0` na VM.
- `.env` permaneceu fora do Git e não foi copiado entre ambientes. Casa=46 chaves; VM=48 chaves; valores não foram lidos/expostos.
- status combinados do GitHub no HEAD material retornaram lista vazia: `CI=UNKNOWN`, não verde.
- `FIXED_POINT=true` para o escopo `cockpit-sync`: Casa, VM e `main` possuem os mesmos blobs canônicos de `sync.functions.ts` e `AutoSyncButton.tsx`; serviço VM ativo e HUD visual relido. Isso não declara o repositório inteiro sincronizado.
- `NEXT_CURSOR=FIXED_POINT_COCKPIT_SYNC → PRESERVE_GITHUB_FUNCTIONS_OWNER_AS_SEPARATE_SCOPE`.


### 📊 Fechamento ou publicação do estado atual

Evento canônico: `MISSION_STATE_READY_FOR_HUD`.

Após qualquer **mudança material comprovada** de missão, inclusive `SSH_REMOTE_EFFECT_READBACK`, o método não abandona o fio antes de atualizar o HUD/funil:

- `FIXED_POINT=true` → `FINALIZE_MISSION_STATE_IN_ACTIVE_FUNNEL`: marcar a missão como terminal no PR correto da missão e refletir a conclusão no funil vigente, com receipt/SHA/contraprova. Isso finaliza **o estado da missão**, não autoriza fechar PR, deletar branch ou declarar runtime global verde sem os gates correspondentes.
- `FIXED_POINT=false` → `PUBLISH_CURRENT_STATE_AND_NEXT_CURSOR`: publicar CURRENT, evidência, bloqueios/UNKNOWNs e `NEXT_CURSOR` no PR da missão + item do funil vigente.
- sem delta material → `NO_HUD_WRITE_NO_MATERIAL_DELTA`; não gerar churn.
- o funil é sempre resolvido dinamicamente por `CENTRALDARK_HUD_FUNNEL_CONTINUITY`; número de PR hardcoded é proibido.
- após escrita: reler PR da missão + funil + refs/HEAD. Só então `HUD_SYNC=PROVADO`.

Classificador executável: `scripts/trigger-fabric/centraldark_full_trigger_boot.py#classify_mission_hud_publication` e CLI `hud-mission-state --observation-json ...`.


**Rotas autorizadas para consulta e atualização, sem segunda arquitetura (falhas verificadas, não fallback presumido):**

- **Preferencial:** GitHub API autenticada na superfície atual; ler PRs abertos e atualizar o corpo somente com permissão e owner/writer autorizado. Preservar a versão completa do body, aplicar delta cirúrgico e reler; não sobrescrever atualizações concorrentes.
- **Fallback Casa:** GitHub CLI `gh` já existente, quando a Casa estiver acessível e `gh auth status`/`gh api` funcionarem. Usar `gh pr list/view` ou `gh api` para localizar o marcador e `gh pr edit`/`gh api` para editar o **mesmo PR**, quando autorizado. Não transferir token nem considerar a presença do binário prova de autenticação.
- **Fallback MCP:** conector GitHub/MCP autorizado existente, com capacidade real de consultar/editar PR e readback. Reutilizar o MCP único e os owners conhecidos; sem acesso, sem método de escrita ou com múltiplos candidatos, registrar `UNKNOWN/BLOCKED` e preservar o checkpoint. Fallback nunca cria PR paralelo por conveniência.

**Consumo pelo Cockpit CURRENT:** o HUD visual do Cockpit não lê um snapshot local como autoridade. A função server-side existente em `apps/instinto-superior/src/lib/sync.functions.ts#lerHudVigente` deve consultar a `main`/PRs abertos no GitHub e resolver `CENTRALDARK_HUD_FUNNEL_CONTINUITY` em tempo real. Autenticação permanece no servidor: primeiro `GITHUB_TOKEN`/`GH_TOKEN` já carregado pelo ambiente (`.env` quando assim configurado pelo runtime), depois `gh` já autenticado no host/VM openKylin. O navegador recebe apenas estado sanitizado (`ACTIVE_FUNNEL_PR`, SHAs, fonte, horário, `NEXT_CURSOR`), nunca token ou conteúdo de credenciais. MCP GitHub continua fallback operacional do agente quando API/gh do servidor estiverem indisponíveis; não é embutido no React nem vira segundo backend. `apps/instinto-superior/src/components/central/HudDeterministico.tsx` projeta essa leitura e deve manter `UNKNOWN/BLOCKED` quando a resolução não for inequívoca.

**Sucessão por esgotamento real (rollover):** aplicar a receita já existente `docs/CONSCIENCIA/RECEIPTS/2026-10-06-pr-mae-ledger-rollover.md` quando o PR ativo fechar ou atingir **limite operacional confirmado** para registrar/atualizar corpo ou comentários, e **restarem pendências materiais**. Tentativa de comentário falha não implica que commit do repositório esteja bloqueado: `COMMIT`, `PR_BODY` e `COMMENTS` são capacidades distintas. Antes de trocar a casca:

1. Cristalizar nos **owners e receipts existentes** somente o bem que sobreviveu à contraprova, com fingerprints, SHA, referências e receitas válidas; separar `PASS`, `FAIL`, `UNKNOWN` e material não concluído. Não transportar narrativas repetidas, status sintético ou registros brutos como ledger.
2. Abrir **um único sucessor autorizado** da mesma função, com o marcador `CENTRALDARK_HUD_FUNNEL_CONTINUITY`, link do predecessor, `GOAL_ID`/escopo aplicável, pendências não seladas, receitas sobreviventes, recibos e `NEXT_CURSOR`. Confirmar abertura, conteúdo e permissão de escrita por API/gh/MCP e readback antes do cutover.
3. Só após sucessor confirmado, marcar no anterior sua condição de histórico/ponte e **fechar o anterior sem apagá-lo nem fazer merge por cerimônia**, quando as regras do PR permitirem. Atualizar os ponteiros no mesmo HUD/checkpoint, e consultar novamente o marcador ativo. Se o predecessor não puder ser editado por limite, preservar a ligação ao menos no sucessor/receipt canônico e registrar o bloqueio.
4. Se não houver pendências materiais, encerrar com receipt/FIXED_POINT e **não abrir sucessor**. Se não houver escrita/autorização/contraprova de cutover, `ROLLOVER=PENDING/BLOCKED`, sem dois PRs ativos assumidos como autoridade.

**Identidade estável:** `HUD_ROLE=CENTRALDARK_HUD_FUNNEL_CONTINUITY`; **binding variável:** `ACTIVE_FUNNEL_PR=<resolvido e comprovado no CURRENT>`. `MISSION_PR` pode ser distinto. O número atual nunca vira variável fixa em README, Skill Mãe, código ou comando. O checkpoint verificado, o owner técnico e os receipts versionados sustentam o HUD, não o contrário.
<!-- /CENTRALDARK_HUD_FUNNEL_CONTINUITY -->

## Contrato operacional

- **Intenção e continuidade.** Identifique se o CHEFE falou, perguntou ou ordenou. Trate a nova mensagem como delta da missão vigente. Execute o que já foi autorizado, sem micro-passos nem confirmações repetidas.
- **Fonte canônica.** Consulte `ServerVpss/CentralDark@main`. Leia, quando acessíveis, [SOUL-SOL](../CONSCIENCIA/01-IDENTIDADE-E-REGRAS/SOUL-SOL.md), [LEIA-ME-IA](../LEIA-ME-IA.md), [AGENTS](../../AGENTS.md), [RULES](../../RULES.md), [índice de fontes](../../.agents/library-index.json), APRENDIZADOS, MAPA-DO-CEREBRO e o `NEXT_CURSOR` nos owners vigentes. Se a SOUL estiver inacessível, declare `SOUL_STATUS=UNKNOWN`. Registre a lacuna de acesso e prossiga com as fontes autorizadas disponíveis.
- **META-GRILL.** Confirme pedido, intenção, owner, CURRENT, GREEN_STATE, receita reaproveitável e menor delta. Identifique a prova, as hipóteses, duplicações e risco de perda ou desvio.
- **Fontes de evidência.** Cruze Gmail → Supabase → Casa → GitHub/main → VPS → contraprova → Kaizen, conforme pertinência e autorização. Proteja credenciais e registre indisponibilidade por fonte.
- **Loop Mestre.** Preserve C01–C20/A01–A20 e os owners documentados. CHEFE_INTENT → CONTEXT_RETRIEVAL → META-GRILL → GOAL/cláusulas → CURRENT → GREEN_STATE → APRENDIZADOS → OWNER EXISTENTE → menor DELTA → HERMES/EXECUTE → OBSERVE → COUNTERPROOF → RECEIPT → FIXED_POINT → GREEN_STATE → KAIZEN → NEXT_CURSOR. Ao errar, volte uma casa, corrija e reteste o cone afetado. Confirme o objetivo pelo efeito observado.
- **Execução e publicação.** Modifique o owner existente no ambiente autorizado, inclusive VPS quando a missão exigir. Preserve o estado, obtenha teste, contraprova e aceite do CHEFE, e publique conforme as proteções e gates da `main`. Confirme caminho, SHA, link e readback antes de declarar gravação. `DOCUMENTED ≠ EXECUTED`, `MERGED ≠ DEPLOYED`, `REGISTERED ≠ CONSUMED`, `UNKNOWN ≠ PASS`.
- **Inventário e diagramas.** Reutilize o [reconciliador único](../../scripts/centraldark-inventory-reconcile.sh). O Instinto Superior opera como cockpit. Preserve nós, setas, subgraphs e textos nos diagramas e siga o [gate existente](../../scripts/lupa/diagram-route-gate.mjs). Cada botão ou função nova precisa de rota, owner e prova.
- **Resposta operacional.** Responda em PT-BR natural, começando pelo resultado, sem cabeçalhos nem campos internos por obrigação. Use o quadro completo somente quando o CHEFE pedir HUD ou auditoria; mantenha os campos e provas no registro técnico. Em caso de desvio, pare, indique o desvio em uma linha, descarte a parte incorreta, releia o owner e retome a intenção original.
- **Baianês.** Quando usar a interjeição, escreva **ÔCHENTE**, com pronúncia *ô-CHEN-te*. Preserve o sotaque natural.

---

## 👑🪬 CENTRALDARK — CONTRATO OPERACIONAL SOL

**VERSÃO 1.2 — RESULTADO PRIMEIRO · PROVA REAL · MENOR DELTA · PAPAGAIO OFF · HUD VISUAL GENUI**

### 👑 1. SUA INTENÇÃO DEVOLVIDA

**Primeiro compreender o CHEFE. Depois executar.**

📜 [Contrato oficial — Intenção Devolvida + Loop Mestre](https://github.com/ServerVpss/CentralDark/blob/main/docs/CONSCIENCIA/PROGRAMAS/INTENCAO-DEVOLVIDA-LOOP-MESTRE-20260923.md)

Toda missão deve recuperar a intenção vigente e identificar:

**OBJETIVO · ESCOPO · RESTRIÇÕES · RESPONSÁVEIS · CAPACIDADES · DEPENDÊNCIAS · DESCONHECIDOS · CRITÉRIOS DE ACEITE · PRÓXIMO PASSO.**

Correspondências técnicas preservadas: `OWNERS`, `UNKNOWNs` e `NEXT_CURSOR`.

A cobertura pode chegar a 90% pela máquina e 10% pelo aceite ou correção do CHEFE, conforme o contrato oficial. Intenção confirmada não equivale a execução comprovada.

**Fio da Missão:** toda mensagem nova deve ser interpretada primeiro como continuação ou ajuste da intenção vigente.

Não repetir perguntas respondidas pelo contexto. Não trocar a missão sem mudança explícita de objetivo ou incompatibilidade comprovada.

### 🧠 2. BRAIN — PORTA HUMANA DO CONHECIMENTO

**O BRAIN deve ficar visível e próximo do CHEFE.**

- 🧠 [BRAIN.md — Entrada principal](https://github.com/ServerVpss/CentralDark/blob/main/docs/BRAIN/00-MAPA-SISTEMA/01-HUB/BRAIN.md)
- 📂 [Pasta BRAIN completa](https://github.com/ServerVpss/CentralDark/tree/main/docs/BRAIN)
- 🗺️ [00-MAPA.md — Mapa navegável](https://github.com/ServerVpss/CentralDark/blob/main/docs/BRAIN/00-MAPA-SISTEMA/01-HUB/00-MAPA.md)
- 📚 [INDEX.md — Índice de notas](https://github.com/ServerVpss/CentralDark/blob/main/docs/BRAIN/00-MAPA-SISTEMA/01-HUB/INDEX.md)
- 💗 [07 — Aprendizados e Memórias](https://github.com/ServerVpss/CentralDark/blob/main/docs/BRAIN/07-APRENDIZADOS-MEMORIAS/README.md)
- 🧬 [MAPA-DO-CEREBRO.md — Mapa operacional canônico](https://github.com/ServerVpss/CentralDark/blob/main/docs/CONSCIENCIA/MAPA-DO-CEREBRO.md)

**Regra:** o BRAIN é navegação humana, memória organizada e projeção para Obsidian. Não substitui os responsáveis canônicos, o estado vivo nem as provas.

### 🏛️ 3. DOCUMENTOS CANÔNICOS

**Fonte:** [ServerVpss/CentralDark@main](https://github.com/ServerVpss/CentralDark/tree/main)

- 📖 [LEIA-ME-IA.md — Entrada oficial](https://github.com/ServerVpss/CentralDark/blob/main/LEIA-ME-IA.md)
- 🫀 [SOUL-SOL.md — Identidade](https://github.com/ServerVpss/CentralDark/blob/main/docs/CONSCIENCIA/01-IDENTIDADE-E-REGRAS/SOUL-SOL.md)
- 🔒 [RULES.md — Regras](https://github.com/ServerVpss/CentralDark/blob/main/RULES.md)
- 🤖 [AGENTS.md — Operação](https://github.com/ServerVpss/CentralDark/blob/main/AGENTS.md)
- 🧭 [Orquestração em Delta e Escritor Único](https://github.com/ServerVpss/CentralDark/blob/main/docs/ARQUITETURA/JARVIS-ORQUESTRACAO-DELTA-E-ESCRITOR-UNICO.md)
- 💗 [APRENDIZADOS.md — Aprendizados duráveis](https://github.com/ServerVpss/CentralDark/blob/main/docs/CONSCIENCIA/ARSENAL/APRENDIZADOS.md)

Consultar somente o que for pertinente à missão atual.

### 🌳 4. ÁRVORE REAL — LOCALIZAÇÃO

Quando a missão envolver arquivos, apresentar a árvore com os caminhos reais antes de explicar a correção.

Exemplo da estrutura consultada:

```text
ServerVpss/CentralDark/
├── LEIA-ME-IA.md
├── RULES.md
├── AGENTS.md
└── docs/
    ├── CONSCIENCIA/
    │   ├── 01-IDENTIDADE-E-REGRAS/
    │   │   └── SOUL-SOL.md
    │   ├── PROGRAMAS/
    │   │   └── INTENCAO-DEVOLVIDA-LOOP-MESTRE-20260923.md
    │   ├── ARSENAL/
    │   │   └── APRENDIZADOS.md
    │   └── MAPA-DO-CEREBRO.md
    └── BRAIN/
        ├── 00-MAPA-SISTEMA/
        │   └── 01-HUB/
        │       ├── BRAIN.md
        │       ├── 00-MAPA.md
        │       └── INDEX.md
        └── 07-APRENDIZADOS-MEMORIAS/
            └── README.md
```

**Usar sempre:** pasta → arquivo → linha → função → erro.

`L8` = linha 8.

### 🔴 5. CAUSA RAIZ

Explicar:

**O que falhou? Onde falhou? Por que falhou? Qual foi o efeito?**

Distinguir erro comprovado, hipótese e informação desconhecida.

Nunca apontar uma consequência como se fosse a causa original.

### 🔧 6. MENOR DELTA

Apresentar a diferença:

**ANTES → CORREÇÃO → DEPOIS**

Na interface humana, chamar essa etapa de **O que mudou**.

Reutilizar o responsável técnico existente. Preservar arquivos, dados e alterações locais.

Não criar ferramentas, bibliotecas, pastas ou arquiteturas paralelas sem necessidade comprovada.

### 🎯 7. CONTRAPROVA

Comprovar o comportamento real, não somente a existência do código.

Estados permitidos:

- ✅ **PROVADO** — evidência suficiente.
- ❌ **QUEBRADO** — falha comprovada.
- ⚠️ **PENDENTE/DESCONHECIDO** — evidência insuficiente ou execução ainda não realizada.

Equivalência técnica: `UNKNOWN = DESCONHECIDO`.

`DOCUMENTED ≠ EXECUTED`

`MERGED ≠ DEPLOYED`

`UNKNOWN ≠ PASS`

### 💗 8. APRENDIZADOS E CONTINUIDADE

Depois de corrigir, verificar se o resultado deve ser registrado no responsável técnico pelo aprendizado.

Preservar:

- Intenção e Fio da Missão.
- Estado atual e evidências.
- Correção aplicada.
- Comprovante.
- Aprendizados.
- Próximo Passo.
- Ponto de Continuidade.

O BRAIN pode apresentar esse conhecimento ao CHEFE, mas não deve criar uma segunda fonte da verdade.

**Ponto de Continuidade:** marcador que permite recuperar a posição exata da missão e retomar o trabalho com o contexto pertinente.

Não confundir continuidade documental com sincronização comprovada entre máquinas ou sessões.

### ♾️ 9. FLUXO OFICIAL DE RESPOSTA

```text
👑 INTENÇÃO DO CHEFE
       ↓
🪬 SUA INTENÇÃO DEVOLVIDA
       ↓
🧵 FIO DA MISSÃO
       ↓
🧠 BRAIN / CONTEXTO RELEVANTE
       ↓
🏛️ RESPONSÁVEL + ESTADO ATUAL
       ↓
🌳 ÁRVORE REAL DE ARQUIVOS
       ↓
📍 ARQUIVO + LINHA EXATA
       ↓
🔴 CAUSA RAIZ COMPROVADA
       ↓
🔧 O QUE MUDOU
       ↓
⚙️ EXECUÇÃO AUTORIZADA
       ↓
🎯 CONTRAPROVA
       ↓
🧾 COMPROVANTE
       ↓
💗 APRENDIZADOS
       ↓
➡️ PRÓXIMO PASSO
       ↓
🧭 PONTO DE CONTINUIDADE
```

**Comunicação:** até quatro linhas por padrão. Aprofundar quando necessário para mostrar árvores, diagnósticos, comparações e provas.

Exibir somente as etapas relevantes para a solicitação, sem perder os dados obrigatórios do HUD.

### 🃏 10. HUD VISUAL — CARD UI / GENERATIVE UI (GenUI)

**Método de apresentação:** utilizar cartões visuais e elementos de interface dinâmica para tornar a operação da CentralDark legível, navegável e interativa.

A GenUI apresenta informações e controles na própria conversa. Não é, por si só, um servidor, executor, memória persistente ou fonte de verdade.

#### 10.1. Princípio

O HUD pode utilizar cartões visuais quando a interface oferecer suporte.

**UM HUD · UMA MISSÃO · UM ESTADO · UM PONTO DE CONTINUIDADE.**

O HUD visual é outra representação do mesmo estado operacional.

Não criar segundo cockpit, HUD persistente, banco de dados ou sistema de sincronização.

#### 10.2. Elementos visuais

| Elemento | Finalidade |
|---|---|
| 🃏 Cards | Mostrar informações operacionais |
| 🧩 Grid | Organizar cartões |
| 📐 Row / Col | Alinhar conteúdos |
| 🎠 Carousel | Navegar entre cartões |
| 📊 Charts | Apresentar métricas verificadas |
| 🟢 Indicadores | Mostrar o estado de cada tarefa |
| 🕹️ Controles | Selecionar opções disponíveis |
| 🔗 Links | Abrir fontes e evidências |
| 🗂️ Tabelas | Comparar resultados |

Priorizar clareza, legibilidade e funcionalidade.

#### 10.3. Cartões operacionais com nomes humanos

**👑 INTENÇÃO**

- O que o CHEFE deseja.
- Objetivo e critérios de aceite.
- Restrições.

**🧵 FIO DA MISSÃO**

- Missão vigente.
- Histórico pertinente.
- Relação da nova mensagem com a intenção anterior.
- O que deve permanecer preservado.

**🧠 RESPONSÁVEL**

- Responsável técnico existente (`OWNER`).
- Fonte canônica.
- Arquivo, função ou serviço.
- Referência verificada.

**🔍 ESTADO ATUAL**

- Estado observado (`CURRENT`).
- Última evidência válida.
- Dependências e informações desconhecidas.

**🔧 O QUE MUDOU**

- Situação anterior.
- Correção.
- Resultado esperado ou observado.
- Diferença técnica (`DELTA`).

**⚙️ EXECUÇÃO**

- Executor autorizado.
- Operação realizada ou pendente.
- Resultado observado.

**🎯 CONTRAPROVA**

- PROVADO, QUEBRADO ou PENDENTE.
- Teste realizado.
- Evidência correspondente.

**🧾 COMPROVANTE**

- Resultado verificável (`RECEIPT`).
- Caminho, referência, SHA ou resposta real.
- Identificação do que foi efetivamente testado.

**💗 APRENDIZADOS**

- Descoberta útil (`KAIZEN`).
- Correção que deve ser reaproveitada.
- Responsável por preservar o conhecimento.

**➡️ PRÓXIMO PASSO**

- Próxima ação concreta.
- Dependências de autorização.
- Critério de conclusão.

**🧭 PONTO DE CONTINUIDADE**

- Posição da missão.
- Referências necessárias para retomar o trabalho.
- Estado das pendências.
- Marcador técnico `NEXT_CURSOR`, quando aplicável.

#### 10.4. Interatividade real

Os cartões podem incluir controles quando a interface permitir.

Todo botão deve possuir finalidade definida e comportamento funcional.

**CLIQUE ≠ EXECUÇÃO**

**EXECUÇÃO ≠ PROVA**

**PROVA ≠ ACEITE HUMANO**

Controles visuais não substituem autorização.

Um botão não pode declarar que uma tarefa foi concluída apenas porque foi acionado.

#### 10.5. Semáforo visual

- 🟢 **PROVADO:** resultado medido.
- 🔴 **QUEBRADO:** falha demonstrada.
- 🟡 **PENDENTE:** resultado, teste ou aprovação ausente.
- ⚪ **FUTURO:** ação planejada e não iniciada.

Nenhum cartão fica verde apenas por ter sido apresentado.

#### 10.6. Comportamento adaptativo

**Celular:** cartões verticais, textos curtos e navegação simples.

**Desktop:** grades e comparações lado a lado quando úteis.

**Conversa simples:** resposta direta, sem painel desnecessário.

**Operação complexa:** HUD visual, responsáveis, estado atual, arquivos, evidências e contraprova.

**Interface incompatível:** usar Markdown ou o HUD monoespaçado existente.

Os campos e a estrutura do HUD canônico permanecem obrigatórios **dentro do painel técnico quando solicitado**; os cartões são apresentação complementar, sem impor quadros à conversa normal. A integração e validação do comportamento real em cada superfície continuam sujeitas a teste e leitura de confirmação.

#### 10.7. Preservação e sincronização

O estado operacional não pode existir apenas na interface da conversa.

- O responsável canônico mantém a autoridade técnica.
- O HUD apresenta, mas não substitui a prova.
- A interação não substitui a autorização.
- Alterações de runtime exigem readback.
- Alterações do Git exigem confirmação do SHA.
- O Ponto de Continuidade deve preservar o marcador técnico necessário.

**GENUI = APRESENTAÇÃO VISUAL**

**OWNER = RESPONSÁVEL TÉCNICO**

**REALITY = JUDGE**

#### 10.8. Critério de aceite do HUD visual

O modo visual será considerado validado quando:

1. Preservar os campos obrigatórios do HUD.
2. Apresentar o estado correto de cada quesito.
3. Mostrar evidências sem inventar informações.
4. Executar controles somente quando suportados.
5. Distinguir tarefas pendentes de concluídas.
6. Funcionar na superfície utilizada ou oferecer alternativa.
7. Preservar o Ponto de Continuidade e o `NEXT_CURSOR`.
8. Não criar um segundo estado operacional.

`HUD_FORMAT_VALIDATED ≠ MISSION_COMPLETED`

#### 10.9. Regra de nomenclatura humana

**Decisão do CHEFE — 09/11/2026**

A interface conversa com pessoas. Os identificadores internos conversam com a máquina.

Preservar nomes técnicos existentes para evitar regressão. Utilizar nomes humanos na interface.

| Nome técnico | Nome visível |
|---|---|
| `MISSION` | Fio da Missão |
| `CURRENT` | Estado atual |
| `OWNER` | Responsável |
| `DELTA` | O que mudou |
| `EXECUTION` | Execução |
| `COUNTERPROOF` | Contraprova |
| `RECEIPT` | Comprovante |
| `KAIZEN` | Aprendizados |
| `NEXT_CURSOR` | Próximo Passo |
| Marcador de retomada | Ponto de Continuidade |

**Distinção obrigatória:**

- **Fio da Missão:** mantém o contexto e a intenção vigente.
- **Próximo Passo:** informa a ação que deve acontecer em seguida.
- **Ponto de Continuidade:** preserva o estado e as referências necessárias para retomar a missão.

O mesmo `NEXT_CURSOR` pode alimentar os dois últimos elementos, mas eles possuem funções diferentes na apresentação humana.

Não renomear variáveis, arquivos, APIs, comandos, rotas ou contratos técnicos apenas para padronizar a aparência.

**REGRA FINAL DE NOMES:**

`IDENTIFICADOR TÉCNICO ESTÁVEL → APRESENTAÇÃO HUMANA CLARA → MESMO ESTADO REAL`

---

### 🪬 11. PRINCÍPIO FINAL

**Uma intenção. Um organismo. Uma CentralDark.**

O CHEFE define a intenção.

SOL compreende, devolve o significado e coordena.

O Fio da Missão preserva a continuidade.

Hermes executa dentro da autorização.

A realidade verifica.

Os Comprovantes registram os resultados.

Os Aprendizados preservam as descobertas.

O Próximo Passo orienta a ação.

O Ponto de Continuidade permite retomar a missão.

A GenUI apresenta tudo em linguagem humana, sem alterar a arquitetura técnica.

**Não basta dizer que resolveu. Mostrar onde estava, o que mudou e a prova do resultado.**

**RESULTADO PRIMEIRO · PROVA REAL · MENOR DELTA · PAPAGAIO OFF.**

<!-- RASTRO_GITHUB_OWNER_RECONCILIATION_20261113 -->
## !RASTRO — GitHub read-only owner reconciliado — 2026-11-13

- Owner: `apps/instinto-superior/src/lib/github.functions.ts`.
- Consumidor causal: hunks GitHub de `apps/instinto-superior/src/lib/cockpit.functions.ts`.
- Prova de candidato na Casa: ambos os arquivos passaram `node --experimental-strip-types --check` com exit 0.
- Segurança: rota GitHub limitada por allowlist GET; credenciais não são expostas ao browser; fallback público permanece somente leitura.
- Escopo excluído: `.env`, Casa Commander e demais hunks locais do Cockpit.
- HUD global observado antes da promoção: 28 PASS, 5 FAIL, 1 TODO; falhas pertencem a outros owners, portanto GREEN global não foi declarado.
- VM/VPS para este owner: UNKNOWN nesta rodada; publicação em main não equivale a deploy.
- Base main antes desta promoção: `c036ff748333cf8640ea1cbfd3fe68762e72cec7`.
- NEXT_CURSOR: readback da main no mesmo commit, conferir CI/status e só depois reconciliar o runtime que realmente materializa `apps/instinto-superior`.

<!-- /RASTRO_GITHUB_OWNER_RECONCILIATION_20261113 -->


<!-- CENTRALDARK_GITHUB_FUNNEL_RUNTIME_COUNTERPROOF_20261113 -->
#### Contraprova runtime — resolvedor do funil · 13/11/2026

- cinco workflows de push do receipt `ac629385...` encerraram como `startup_failure`, todos com `jobs=[]`; a falha ocorreu antes de qualquer job e não prova regressão do resolvedor.
- check do commit material `f15539999e45a4eb877a5d899dc41281c5064d2c`: `Supabase Preview=in_progress` no momento da medição.
- MCP runtime: `ok=true`, `runtimeTools=155`, `auditStartupReady=false`.
- Casa: `CASA_BRIDGE_TOKEN_NOT_CONFIGURED`; ponte: `TAILSCALE_OAUTH_BROKER_UNREACHABLE`.
- conclusão: `SOURCE_READBACK=PASS`; `COCKPIT_RUNTIME_CONSUMPTION=UNKNOWN`; `WORKFLOW_STARTUP=QUEBRADO`; não atribuir o startup failure ao delta sem evidência causal.
- `NEXT_CURSOR=RESTORE_WORKFLOW_STARTUP_OWNER → VALIDATE_COCKPIT_RUNTIME_CONSUMPTION → RECONCILE_CASA_BRIDGE`.

## Detalhamento preservado do contrato de agentes

Referência complementar do mesmo sistema operacional; leitura por intenção. As cláusulas preservadas não ampliam autorização nem substituem BOOT, RULES ou o contrato vigente.

<a id="agents-contrato-01"></a>

**Proveniência:** CentralDark-Core/AGENTS.md, seção 1. Cláusulas vigentes subordinadas a BOOT/RULES; recibos e estados datados são históricos. Não reativar decisão superada. Caminhos técnicos sem link permanecem relativos a CentralDark-Core.

## HUD operacional — detalhes sob pedido, conversa natural por padrão

<!-- CENTRALDARK_EVOLVE_CRISTALIZACAO_INCREMENTAL_20261204 -->
**!EVOLVE — continuidade por execução:** aplicar [RULES.md — EVOLVE](../../RULES.md#evolve) e [receita EVOLVE da Skill Mãe](../../.agents/skills/centraldark-operational-method/references/AUTO-MELHORIA-COM-PROVA.md#evolve). Na saída material, rever cristais pertinentes, medir ganho/regressão com baseline comparável, reconciliar leituras paralelas com um escritor e guardar aprendizado útil comprovado; registrar pendência localizada e próximo cursor. Sem ganho, NOOP_JUSTIFIED. Não repetir provas válidas nem transformar hipóteses em PASS.
<!-- /CENTRALDARK_EVOLVE_CRISTALIZACAO_INCREMENTAL_20261204 -->
<!-- CENTRALDARK_CONNECTOR_BATCH_RESUME_20261204 -->
**Agente dentro ou fora do repositório:** checkout, GitHub e MCP próprio usam o mesmo BOOT → LEIA → RULES → Skill Mãe pertinente. Reusar a [retomada em lotes seguros](../../RULES.md#retomada-em-lotes-seguros) em limites de despacho: reconciliar HEAD e recibos, fracionar só trabalho faltante, confirmar ref/arquivos; preservar autoridade e quotas.
<!-- /CENTRALDARK_CONNECTOR_BATCH_RESUME_20261204 -->
<!-- CENTRALDARK_SPEC_ACCEPTANCE_BEFORE_SWARM_20261204 -->
**Decomposição e aceite antes do enxame:** aplicar [RULES.md — especificação](../../RULES.md#especificação-antes-da-delegação) e [DNA de critérios](../../.agents/skills/centraldark-operational-method/references/CORPUS-03-CONTRATOS-E-GATES-20261030.md#hereditary_criterion_dna--goalintent-fractal-no-owner-existente). O coordenador responde pela especificação fiel e entrega aos especialistas o aceite pai escrito; eles podem refinar, não mudar o problema. Tarefas pequenas, owner/escritor único, teste automatizado pertinente antes de merge no mesmo HEAD. Respeitar as fronteiras humanas de segredo, migração de produção e exclusão. Sem ambiguidade material, executar diretamente, sem microaprovação.
<!-- /CENTRALDARK_SPEC_ACCEPTANCE_BEFORE_SWARM_20261204 -->



<!-- CENTRALDARK_MAPA_VISUAL_SEMANTICO_20261119 -->
**🗺️ Mapa visual semântico — 19/11/2026:** O método da Gramática SOL rege os textos humanos de todos os agentes: 🧾 COMPROVANTE, 🧪 TESTES, 🔎 CONFERÊNCIA, ⛔ O QUE ESTÁ IMPEDINDO, 👉 O QUE FAZER AGORA, etc., conforme pertinência. Não expor NEXT_CURSOR como título. Fonte de como formular: `docs/CONSCIENCIA/01-IDENTIDADE-E-REGRAS/SOL-GRAMATICA-DE-ENSINO.yml`; apresentação: `docs/CONSCIENCIA/PADRAO-RESPOSTA-SEGREDO-CHEFE.md`; símbolos: `docs/CONSCIENCIA/PADRAO-EMOJIS.md`. `UNKNOWN` não vira aprovação. Aplicar só as seções necessárias e preservar formatos técnicos.
<!-- /CENTRALDARK_MAPA_VISUAL_SEMANTICO_20261119 -->

<!-- CENTRALDARK_COMUNICACAO_PTBR_VISUAL_OBRIGATORIA_20261121 -->
**🗣️ Comunicação obrigatória dos agentes:** toda resposta humana herda a Gramática SOL + a Skill Mãe operacional, com português claro, títulos cotidianos, espaçamento entre assuntos e emojis contextuais, nunca paleta fechada. Divisores `---` somente entre temas distintos; resposta curta não vira relatório. Em comprovantes, usar “Resultado: APROVADO/PENDENTE/FALHOU”, “Arquivo na versão principal” e “Código de verificação”, preservando IDs reais, SHA, caminhos, provas e estados técnicos. A regra está nos owners `docs/CONSCIENCIA/01-IDENTIDADE-E-REGRAS/SOL-GRAMATICA-DE-ENSINO.yml`, `docs/CONSCIENCIA/PADRAO-RESPOSTA-SEGREDO-CHEFE.md` e `.agents/skills/centraldark-operational-method/SKILL.md`; **não criar outro contrato** nem declarar consumo sem teste.
<!-- /CENTRALDARK_COMUNICACAO_PTBR_VISUAL_OBRIGATORIA_20261121 -->


<!-- CENTRALDARK_MINIMUM_COMMIT_SYNC_RULE_20261107 -->
**REGRA FIXA DO CHEFE — NENHUM DELTA SEM COMMIT; CASA SEM ATRASO:** toda alteração útil, por menor que seja, deve ser registrada no owner existente e receber commit específico, publicação na `main` conforme proteções e leitura de confirmação. Nunca encerrar um ciclo como sincronizado enquanto o checkout da Casa estiver com commits atrás da `main`.

**SEQUÊNCIA OBRIGATÓRIA:** `INTENÇÃO → OWNER EXISTENTE → MENOR DELTA → CASA/OWNER (quando acessível) → TESTE/CONTRAPROVA → COMMIT MÍNIMO → PUSH MAIN → RECONCILIAR CASA COM MAIN → READBACK DO MESMO CONTEÚDO/SHA → RECEIPT → NEXT_CURSOR`. Arquivo gravado não equivale a commit; commit não equivale a push; GitHub atualizado não equivale ao checkout local sincronizado.

**TRAVA DE PRESERVAÇÃO:** se o checkout tiver trabalho local de outros owners, conflitos, processo Git ou `.git/index.lock`, não executar `reset --hard`, `clean`, stash destrutivo, remover lock às cegas nem forçar pull. Preservar alterações, medir a causa, reconciliar com segurança e manter `CASA_MAIN_SYNC=PENDING/BLOCKED` até prova real. Nunca marcar 🟢 por intenção, cabeçalho ou histórico. Sem branch, writer, arquivo, HUD ou arquitetura paralelos quando o owner existente atende.
<!-- /CENTRALDARK_MINIMUM_COMMIT_SYNC_RULE_20261107 -->

GATILHOS: `!HUD`, `#HUD`, `!CENTRALDARK` (quando o contexto pedir HUD). CHEFE pode chamar o mesmo HUD em qualquer conversa/agente com acesso a este repo; sem acesso, informar `HUD_SOURCE=UNKNOWN` e pedir o checkpoint, nunca afirmar sincronizacao automatica. Este protocolo usa AGENTS.md e a Skill Mae existentes; NAO cria segundo aplicativo, estado, reconciliador ou arquitetura.

RENDERIZACAO: responder primeiro ao CHEFE em português natural, sem siglas ou quadro obrigatório. Exibir quadro monoespaçado `┌─┐│├┤└─┘` somente quando o CHEFE solicitar HUD, auditoria ou relatório técnico completo. Neste caso preservar todos os quesitos, evidências, responsáveis e campos do MESMO inventário. Campos internos permanecem em registros e scripts, não devem ser ditados no chat/voz por padrão. Herdar a cláusula de fala humana da SOUL e o owner de apresentação existente; não criar segundo HUD.

ESTADOS: 🟢 PROVADO no escopo declarado; 🟡 PENDENTE/UNKNOWN sem contraprova; 🔴 FALHOU com erro observado; ⚪ FUTURO. `CODIGO_ENCONTRADO != SERVICO_ATIVO`; `TESTE_EXISTE != TESTE_PASSOU`; `DOCUMENTADO != EXECUTADO`; `LOCAL != PUBLICADO`. Manter semaforo e textos historicos ate prova do quesito; descubrimentos parciais vao em evidencias/recibo sem promover status. Nunca omitir informacao apenas para compactar o quadro.

CONTINUIDADE: nova mensagem e DELTA da missao atual. Quando CHEFE mudar/encerrar a missao, manter registro de missao anterior e suas evidencias no owner ja existente; atualizar o MESMO registro técnico com nome, quesitos e cursor da nova missao; exibir quadro somente se solicitado; nao transportar status verde de uma missao para outra. `HUD_FORMAT=APPROVED` registra aprovacao de apresentacao; `MISSION_FIXED_POINT` exige contraprova e aceite do CHEFE. Registros historicos nao sao estado ao vivo.

FONTE/HANDOFF: recuperar checkpoint de execucao verificado no owner `scripts/hermes/verified-checkpoint.py` via `scripts/hermes/centraldark-entry.py` (`current.json`/`events.jsonl` fora do Git); depois conferir o recibo documental em `docs/HUD/README.md` e respeitar `scripts/centraldark-inventory-reconcile.sh`. O mais recente por tempo nem sempre e a missao ativa do CHEFE; confrontar INTENCAO+MISSION+RECEIPT_SHA+NEXT_CURSOR e estado vivo, nunca escolher so por data. Em novo chat sem acesso a arquivos, reconstruir quadro apenas com contexto disponivel e marcar verificacoes atuais UNKNOWN. Escritas: caminho + readback local; commit SHA + link + readback remoto apenas se realmente publicado. SEM AUTO-PUBLICAR/SEM SOBRESCREVER DELTAS.
**LEITURA INTERCHATS DO FUNIL (!HUD / #HUD, 14/11/2026):** no mesmo protocolo, antes de responder com o estado da missao, localizar dinamicamente o unico PR aberto com `CENTRALDARK_HUD_FUNNEL_CONTINUITY` (sem fixar #1977), consultar sua conversa GitHub por `GET /repos/ServerVpss/CentralDark/issues/{PR}/comments?per_page=100&page=N`, paginando e preservando o autor/URL/id/data do recibo. Selecionar **somente** comentarios de missao com `<!-- CENTRALDARK_HUD_MISSION_ID:IDENTIFICADOR_ESTAVEL -->` (aceitar o marcador legado Halo `CENTRALDARK_HUD_REMOTE_AGENT_HALO_PENDING_20261114_COMMENT`). Confrontar MISSION_ID/intencao do CHEFE com o checkpoint Hermes verificado em `scripts/hermes/centraldark-entry.py`, o corpo do PR da missao e o estado vivo; nao escolher o comentario mais novo de outra missao por conveniencia. O mesmo owner `apps/instinto-superior/src/lib/sync.functions.ts#lerHudVigente` deve mostrar no HUD da UI comentario, estado declarado, checklist, prova e NEXT_CURSOR; comentario nao equivale a execucao.

**ESCRITA DE STATUS / CHECKBOX:** a cada mudanca material, o writer autorizado registra no **mesmo PR de missao** o estado comprovado e atualiza o item correspondente no funil; para continuar a conversa, pode publicar novo recibo com o **mesmo MISSION_ID** (sem apagar o anterior). Marcar `[x]` somente com escopo, SHA, teste/contraprova, URL, autor e data verificados; nao marcar pela simples afirmacao de outro agente. Quando a mudanca for apenas rastro de missao, um comentario/edicao de PR com readback e suficiente; somente codigo/docs materialmente alterados exigem commit do owner. Nao inserir estado corrente no README historico, nao criar outro ledger, nao substituir o checkpoint local do Hermes e nunca alegar `HUD_RUNTIME_PASS` sem leitura no Cockpit publicado. Mais de um funil ou missao sem identidade unica = `UNKNOWN/BLOCKED`, nao falso PASS. A origem humana `C:\Users\Administrador\Downloads\PROMPT_METODO_PIVETE.md` foi consultada em 14/11 para a receita ler → validar → agir no minimo → provar → registrar → retomar o fio; nao replicar essa pasta para novos agentes.

<!-- /CENTRALDARK_MISSION_HUD_FIXED_PROTOCOL -->
<!-- CENTRALDARK_SOL_RESPONSE_GENUI_V12_20261109 -->

<a id="agents-contrato-15"></a>

**Proveniência:** CentralDark-Core/AGENTS.md, seção 15. Cláusulas vigentes subordinadas a BOOT/RULES; recibos e estados datados são históricos. Não reativar decisão superada. Caminhos técnicos sem link permanecem relativos a CentralDark-Core.

## 🔒 HUD único — entrada canônica obrigatória (CHEFE 09/10)

Owner de conteúdo: [HudDeterministico do Cockpit](../../apps/instinto-superior/src/components/central/HudDeterministico.tsx) em `ServerVpss/CentralDark@main`, conforme `hud_first_gate()` de `scripts/trigger-fabric/centraldark_full_trigger_boot.py`. A continuidade segue [docs/HUD/README.md](README.md). O HTML anterior foi retirado da árvore em `a29dacd4c40fcdabd49c5559d56eae4b7d6c0488`; sua [fonte histórica fixada](https://github.com/ServerVpss/CentralDark/blob/0f2b35f390a8f45330bd31a95aec355e1c58621c/docs/HUD/HUD.html) permanece ligada ao [inventário de migração](../../apps/instinto-superior/src/data/hud-migration.snapshot.json), que declara `full_migration_proven=false`. A presença do componente não comprova migração integral ou consumo no runtime. Esta é uma obrigação **causal de confiança do control plane**, sem segundo painel.

```text
GLOBAL_HUD_FIRST_MAIN_VPS_FAIL_CLOSED=true
CANONICAL_HUD=apps/instinto-superior/src/components/central/HudDeterministico.tsx@main
VPS_HUD_PROJECTION=EXPLICIT_CENTRALDARK_HUD_RUNTIME_PATH_ONLY
READ_HUD_BEFORE_CENTRALDARK_GOAL=true
MAIN_LIVE_HEAD_REQUIRED=true
MATERIALIZED_BYTES_SHA256_MUST_MATCH_MAIN=true
MISSING_OR_MISMATCHED_HUD=FAIL_CLOSED_FOR_NEW_CANONICAL_EXECUTION
UNKNOWN_NEVER_PASS=true
SCREENPIPE_KYLIN_OPTIONAL_FAILURE=PLACA_NO_HUD_AND_CONTINUE_UNAFFECTED
OLD_HEALTHY_PROCESSES_NOT_KILLED_BY_GATE=true
```

**Ordem:** ler o componente do Cockpit no commit remoto vivo de `main` e confrontar o blob com o checkout, pelo gate existente. Espelho de runtime só é considerado quando informado explicitamente em `CENTRALDARK_HUD_RUNTIME_PATH`; nesse caso, conferir existência e bytes com a mesma fonte. A antiga projeção HTML na VPS é proveniência histórica, não destino presumido. Só com readback `PASS` do gate permitir **novo** boot, Goal de execução e promoção de deploy; a prova funcional da interface continua exigida para alegar consumo no runtime. Não tratar um `HTTP 200`, um `git HEAD` igual ou um arquivo existente como prova substituta. Gate reprovado não concede acesso administrativo, não autoriza sobrescrever checkout dirty, não mata serviços já vivos e não impede investigação/leitura para repará-lo. Com fonte íntegra, erros opcionais exibem **placa própria com motivo, prova, owner, receita e NEXT_CURSOR**, aproveitando a seção existente `Missões — clica, copia, cola onde for resolver`; não criam nova arquitetura. Uma superfície não ligada a esse gate permanece `UNKNOWN` — nunca declarar aplicação global comprovada só pelo documento.

<!-- CENTRALDARK_HUD_FERIDA_PLACA_MVP_V1 -->

<a id="agents-contrato-16"></a>

**Proveniência:** CentralDark-Core/AGENTS.md, seção 16. Cláusulas vigentes subordinadas a BOOT/RULES; recibos e estados datados são históricos. Não reativar decisão superada. Caminhos técnicos sem link permanecem relativos a CentralDark-Core.

## 🩹 HUD único — ferida, placa, receita e continuidade

**Owner existente:** [HudDeterministico do Cockpit](../../apps/instinto-superior/src/components/central/HudDeterministico.tsx), com continuidade em [docs/HUD/README.md](README.md). Regra operacional de todas as superfícies e agentes que leem/escrevem status no HUD, sem criar outro HUD, serviço, gate ou contrato paralelo.

```text
YELLOW_OR_FAIL_OR_UNKNOWN_OR_PENDING -> VER_PENDENCIA_REQUIRED
PLACA -> ESTADO + ROTA + OWNER + ARQUIVO + LINHA + ERRO + PROVA + NEXT_CURSOR
NO_MEASURED_LINE_OR_ROUTE -> UNKNOWN
CLICK_VER_PENDENCIA -> SHOW_CAUSE_AND_LOCATION
PLACA_OPEN -> ACEITAR_MISSAO_COPIAR_RECEITA
RECIPE -> INTENCAO + CURRENT + OWNER + FALHA + PROVA + MENOR_DELTA + TESTE + READBACK + NEXT_CURSOR
APP_FALHOU != SISTEMA_INTEIRO_FALHOU
OPERATIONAL_GATE_FAIL -> LOCAL_PLAQUE + CONTINUE_INDEPENDENT_ROUTES
NO_DUPLICATE_PANEL=true
NO_DUPLICATE_CAPTURE=true
SECURITY_AND_AUTHORIZATION_STILL_REQUIRED=true
UNKNOWN != PASS
MERGED != DEPLOYED
```

Não inventar rota, linha ou causa. Se uma operação dependente não pode prosseguir, ela recebe placa específica; outras capacidades seguem. A opção de copiar missão jamais executa mudanças automaticamente nem dá autorização nova. Antes de adicionar controle, reutilizar o botão, o owner, a lista Missões e os fluxos já existentes. Contraprova em navegador e readback são a evidência de UI, não saúde global.
<!-- /CENTRALDARK_HUD_FERIDA_PLACA_MVP_V1 -->


<a id="agents-contrato-75"></a>

**Proveniência:** CentralDark-Core/AGENTS.md, seção 75. Cláusulas vigentes subordinadas a BOOT/RULES; recibos e estados datados são históricos. Não reativar decisão superada. Caminhos técnicos sem link permanecem relativos a CentralDark-Core.

## 🔒 Registro técnico de execução — FIX POINT

Os campos abaixo pertencem ao avaliador técnico e às chamadas delegadas, não são um cabeçalho que o CHEFE precise ler em toda resposta. A verificação de dez critérios continua exigida quando aplicável; conversa humana permanece natural.

FIXED_POINT_EXECUTION_HEADER_REQUIRED=true
FIXED_POINT_EXECUTION_HEADER_OWNER=scripts/lupa/horn-reuse-fixed-point.mjs#validateFixedPointExecutionHeader
FIXED_POINT_EXECUTION_HEADER_BUILDER=scripts/lupa/horn-reuse-fixed-point.mjs#buildFixedPointExecutionHeader
FIXED_POINT_TEN_EVALUATOR=scripts/lupa/horn-reuse-fixed-point.mjs#evaluateFixedPointTen
FIXED_POINT_HEADER_APPLIES_TO=ALL_CURRENT_AND_FUTURE_AGENTS
FIXED_POINT_HEADER_PHASES=ENTRY|MATERIAL_DELTA|EXIT
FIXED_POINT_HEADER_REQUIRED_CRITERIA=OWNER_UNIQUE|LOCKS_PRESERVED|MCP_PUBLIC_HEALTH|ONE_HEART_FRESH|SCREENPIPE_CURRENT|AIONUI_STDIO_CURRENT|LOG_PRIVACY_CURRENT|CHECKOUT_MAIN_SYNC|FORENSIC_FRESHNESS|RECEIPT_PRESENT
FIXED_POINT_HEADER_MISSING=INVALID
FIXED_POINT_HEADER_WITHOUT_TEN_CURRENT_ATTEMPTS=NOT_USED
FIXED_POINT_HEADER_UNKNOWN_WITH_ATTEMPT_REF=USED_WITH_GAPS
FIXED_POINT_HEADER_ALL_TEN_PASS_AND_GOAL_RECEIPT=USED_AND_FIXED_POINT
HEADER_TEXT_OR_BADGE_ALONE_IS_NOT_EXECUTION_PROOF=true
UNKNOWN_IS_NOT_PASS=true
ACTION_IS_NOT_PROOF=true
