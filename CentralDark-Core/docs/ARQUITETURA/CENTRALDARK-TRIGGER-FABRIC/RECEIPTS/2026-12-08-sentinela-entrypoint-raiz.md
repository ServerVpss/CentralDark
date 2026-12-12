# Recibo — reconciliacao da entrada do Sentinela na raiz do GitHub

- Data: 2026-12-08; repositorio: ServerVpss/CentralDark@main
- Intencao autorizada pelo CHEFE: materializar o workflow existente do Sentinela na raiz, com caminhos de execucao e artifacts corretos, sem segundo scheduler ou segundo motor.
- Base MAIN medida: `060a197e5ca0b6038316d8c94ecf21990383e624`.
- Definicao anterior: `CentralDark-Core/.github/workflows/sentinela-divergencias.yml` (blob `4a8efef921bce581dde5f10dcb612e8a611464d1`).
- Definicao reconciliada e entrypoint identicos: `CentralDark-Core/.github/workflows/sentinela-divergencias.yml` e `.github/workflows/sentinela-divergencias.yml` (blob Git `bfc5c662bee63d1b1f5325024833d879ee5cdc34`).
- Delta funcional minimo: `defaults.run.working-directory: CentralDark-Core` para steps `run:`, mais prefixo `CentralDark-Core/` nas duas rotas de artifact, cujas paths em `actions/upload-artifact` sao resolvidas desde o workspace do Git root.
- Preservado: `workflow_dispatch`, `repository_dispatch: centraldark_sentinel_route`, `runs-on: [self-hosted, Linux]`, permissoes existentes, timeout, dry_run, hash/dedupe, motor `system_sentinel.py`, executor `run.mjs`, contrato `SYSTEM-SENTINEL.yml`, secrets por referencia e agendamento externo `MANUAL_PAUSED_BY_CHEFE`. Nenhum `schedule:` novo.
- Provas pre-publicacao: 11/11 invariantes e reversibilidade exata da transformacao na fonte. Ainda nao sao prova de runtime.
- Contraprova: root nao existia em `060a197e5ca0b6038316d8c94ecf21990383e624`; o GitHub Actions marcava o workflow antigo como `deleted`. Modelo pago, credenciais, OIDC e VPS nao foram alterados.
- OIDC/OpenCode: NAO_APLICAVEL_NESTE_DELTA, porque nao existe etapa de IA no workflow deterministico atual. Nao conceder `id-token: write` sem consumidor validado.
- Runner/secret/GitHub Actions runtime: PENDENTE ate execucao manual em `dry_run=true` e readback de job, labels e artifacts. A rota MCP CentralDark para Actions Write retornou HTTP 401, sem dispatch autorizado por esse canal.
- NEXT_CURSOR: conferir materializacao na MAIN e estado ativo pelo GitHub; exercitar o verificador `scripts/trigger-fabric/verify_repo_contract.py --locations`; despachar prova read-only so por canal autorizado; reconciliar elegibilidade de runner caso o job fique na fila.
- FIXED_POINT: SOURCE_ENTRYPOINT_ONLY; nao declarar runtime completo sem run comprovado.

## Delta adicional — vinculo do runner existente
- Prova 08/12/2026: runners de repo `centraldark-casa-1` e `centraldark-hostinger-1` offline; runner org `centraldark-runner-contabo-1` online e ocioso, labels `centraldark,contabo,micro`.
- Grupo da organizacao `centraldark-contabo-trusted` ID 3: visibilidade `selected`; repositorio `ServerVpss/CentralDark` autorizado; `restricted_to_workflows=true`. Antes do delta, apenas `ci.yaml`, `docker.yml`, `dot-runner-proof.yml` e `nix.yml` autorizados, todos na `main`.
- Entrada e definicao do Sentinela devem permanecer byte-identicas, usando `runs-on.group: centraldark-contabo-trusted`, `labels: micro`, guarda no proprio job da identidade Main e runner confiavel (nome, UID, ausencia de Docker socket), antes do checkout.
- Novo blob de workflow: `de47b2683cc3a34e94537d2dc10d9c83594cb39a`.
- ACL do grupo deve incorporar somente `ServerVpss/CentralDark/.github/workflows/sentinela-divergencias.yml@refs/heads/main`, preservando as quatro entradas e controles anteriores. ACL e validacao runtime exigem readback independente; nao declarar aprovadas antes da prova.
- OIDC OpenCode continua NAO_APLICAVEL: nenhuma chamada de IA no Sentinela deterministico.
- NEXT_CURSOR: conferir commit MAIN, ACL do grupo, job `workflow_dispatch(dry_run=true)`, logs e artifact; se falha, corrigir somente a causa verificada.

## Reconciliacao em lote — 08/12/2026
- Base: 8f2dc718c65a9bcfa529a21e687d085aa502d4ae; inventario integral: 62 workflows raiz, 74 Core, 63 sem entrada raiz; nove workflows raiz ainda referenciam self-hosted/Linux.
- Primeiro lote de mesma classe, com jobs de leitura: cors-validator.yml, workflow-dedupe-radar.yml, varredura-branches-orfas.yml. Mesmos eventos, comandos e actions; guard main confiavel, grupo Contabo/micro, working-directory Core e paths de trigger/artifact ajustados. Sem novo cron ou permissao de IA.
- Contraprova local: parse YAML, identidade de jobs e comandos, permissions contents:read, self-test do verificador de localizacao, self-test radar e sintaxe Node do CORS. Fixture de localizacao reconstruida de blobs GitHub: {"antes": {"status": "RECONCILIATION_REQUIRED", "core_only": 63, "required_missing": [".github/workflows/pr-update-branch-deterministic.yml"], "scheduled_missing": 16}, "depois": {"status": "RECONCILIATION_REQUIRED", "core_only": 60, "required_missing": [".github/workflows/pr-update-branch-deterministic.yml"], "scheduled_missing": 13}}.
- Demais rotas: nao materializar automaticamente jobs legados desativados, deploy, SSH, escrita, releases, Windows ou PR nao confiavel no runner de producao. Reconciliar cada owner e runner antes de ativar. O gate obrigatorio PR_UPDATE_BRANCH_DETERMINISTIC ainda requer analise da rota que atualiza todos os PRs automaticamente.
- NEXT_CURSOR: readback MAIN, allowlist restrita e prova real do runner; continuar por familia com o mesmo verificador. FIXED_POINT_GLOBAL=NO.

## Contraprova de workspace limpo e ACL
- ACL do grupo Contabo conferida: 4 -> 8 entradas, quatro anteriores preservadas; restricao por workflow e visibilidade selected mantidas. Sentinela, CORS, Radar e Varredura reconhecidos como active.
- Corrigida a etapa de identidade anterior ao checkout: `working-directory: .` explicitamente, pois o default Core ainda nao existe em workspace limpo. Os demais steps `run` continuam em CentralDark-Core.
- Dry-run do Sentinela agora grava state/events apenas no runner.temp, sem tocar no estado persistente da rota. Execucao real e artefatos continuam sujeitos a prova.

## Reconciliacao do lockfile oficial Actions
- Execucoes 48193741228 (Sentinela), 48193746211 (CORS), 48193722250 (Radar) em 268a7ec60b2457df9da3504d3f5a0af7a1b58d27 falharam antes de atribuir job (startup_failure, jobs=0). PR #2259 documenta a mesma classe de falha por workflow ausente no actions.lock.
- Cobertura anterior: 61 entradas para 65 workflows raiz; ausentes: .github/workflows/cors-validator.yml, .github/workflows/sentinela-divergencias.yml, .github/workflows/varredura-branches-orfas.yml, .github/workflows/workflow-dedupe-radar.yml.
- Regerado pelo owner oficial gh actions-lock v0.5.1, --no-interactive --no-narrow; verify-local aprovado; todos os bytes dos workflows preservados exceto migracao pontual do mesmo owner setup-node24-selfhosted de ./ para $/ em autonomia-promocao, porta-de-entrada e trigger-fabric-package, conforme PR #2259, cobertura 65/65. Sem relaxar protecoes, sem relock de refs existentes.
- NEXT_CURSOR: novo dispatch controlado e leitura do job no runner. FIXED_POINT_RUNTIME=NO ate prova real.

## Radar: contraprova visual de todo o Core
- Run 48194190788 iniciou no runner Contabo, checkout e self-test passaram; falhou no gate visual (21 nomes sem emoji, exit 5). Corrigidos exclusivamente nomes de exibicao no Core e steps equivalentes na raiz, sem renomear checks ativos, alterar triggers, actions, jobs, comandos ou permissoes. Prova: parse YAML com comparacao sem campos name; radar integral 21 -> 0, exit 0. Runtime novo ainda exige run.

## Node 24 no runner isolado: correcao do ENOSPC
- Run CORS 48194238622: checkout e prova runner PASS, setup-node falhou ENOSPC. SSH read-only: disco host 132G livres; tmpfs _work 2G chegou a 100%, noexec, cache incompleto; Node 24.22.1 do proprio runner executa fora do tmpfs. GH CLI ausente e repo host nao montado.
- Reuso opt-in node-only do composite setup-node24-selfhosted, limitado ao runner Contabo comprovado; CORS e Sentinela sem npm. Demais consumidores preservados. Sentinela testa explicitamente gh e repo antes de operar. Nao alterar mounts, memoria, container, credenciais ou seguranca. Lockfile oficial regenerado e verificado; runtime ainda pendente.

## Varredura: checkout esparso com historico integral
- Run 48194475849: checkout integral falhou por Out of diskspace, exit 128. Owner actions/checkout pin 3d3c42e5aac5ba805825da76410c181273ba90b1, src/git-source-provider.ts L184-188, usa filter blob:none automaticamente com sparse-checkout e fetch-depth 0 continua trazendo historico completo. Materializar somente BOOT para preservar working-directory Core. Comandos, triggers, permissoes, refs e lockfile preservados. Contraprova fixture Git full vs sparse: 5/5 consultas identicas. Runtime novo pendente.

## Contraprova de setup do job: evitar download do proprio monorepo
- Run CORS 48195210794 falhou antes do checkout: $/ action local pinada baixa e duplica todo o monorepo no tmpfs. Reutilizar o mesmo owner setup-node24-selfhosted, extrair o detect existente para detect-node24.sh e chamar via bash apos checkout; composite continua chamando a mesma logica. CORS checkout esparso de dois arquivos. Prova real read-only do script exato no container: NODE_HIT=runner-bundled v24, exit 0. Lockfile oficial validado. Radar run 48195385168 success no Contabo; Varredura checkout esparso passou, inventario em curso na ultima leitura. Sem mudar runner, mounts, ACL ou segredos.

## Prova real e correcao do resumo CORS
- Radar 48195385168 e Varredura 48195453539: success no runner centraldark-runner-contabo-1; Varredura checkout esparso, inventario e artifact aprovados.
- Detector Node24 extraido: prova read-only no container NODE_HIT=runner-bundled v24.22.1, exit 0. MAIN 78c201f073db73345e73446e4d1ef6ce2abc9be9, lockfile 65/65 valido.
- Execucao independente do blob CORS c148b03b1736c7a96c8763494ef35c68c9a486cf no runner: 5/5 endpoints opcionais responderam 418 sem ACAO, exit 0 conforme politica anterior. Resumo incorreto 5/5 OK corrigido para contagem real e CORS_STATUS=DEGRADED; politica de falha obrigatoria preservada. Fixture 3/3 PASS/DEGRADED/FAIL. Nenhuma alteracao de API, WAF ou producao.
- Nove workflows raiz ainda dependem de self-hosted/Linux; jobs PR e promocao nao devem ser movidos cegamente ao grupo main-only. Sentinela depende de GH CLI e repo VPS ausentes no runner isolado. FIXED_POINT_GLOBAL=NO.

## Readback de execucao real — 08/12/2026
- RADAR=PASS: run 48195942141 (HEAD 78c201f073db73345e73446e4d1ef6ce2abc9be9), runner Contabo, self-test e gate visual completos.
- VARREDURA=PASS: run 48195453539 (HEAD 7d56e67df902ca87f702da4730bce5f45531430d), checkout esparso, inventario, artifact e finalizacao completos.
- CORS_WORKFLOW=PASS: run 48196290184 (HEAD 1a299a5b57fb5a8eb89f2ce3a97e13cf926521cb), runner Contabo, Node bundled v24.22.1, checkout esparso e script executados. CORS_SERVICE=DEGRADED: 0/5 OK, 5 avisos opcionais, 0 falhas obrigatorias, HTTP 418 sem ACAO. Nao confundir exit 0 com saude da API.
- SENTINELA=BLOCKED: run 48196009519 (HEAD 78c201f073db73345e73446e4d1ef6ce2abc9be9), setup, checkout, Node, testes drift, kernel TIK-TAK e presenca da referencia CENTRALDARK_ROOT passaram. Preflight de dependencia falhou com GitHub CLI ausente no runner isolado; execucao do Sentinela e artifact foram pulados. Host repo nao montado; nao copiar credenciais nem montar producao por inferencia.
- ACL Contabo permanece 8 refs main-only, visibilidade selected, restricted_to_workflows=true. Runner org online; runner Hostinger offline. Nove workflows raiz ainda pedem self-hosted/Linux, com PR/promotion/permissions diferentes. Sessenta definicoes Core sem entrada raiz nao equivalem a 60 workflows que devem ser ativados.
- RASTRO: manter fonte e provas acima; NEXT_CURSOR=resolver owner/runtime autorizado do Sentinela e runner elegivel para PRs sem relaxar isolamento; investigar HTTP 418 separadamente. FIXED_POINT_GLOBAL=NO. Temporarios de fixture descartados pelo contexto; scripts/inventario desta missao em F:/.tmp/cd-workflow-reconcile-20261208-* preservados para revisao de faxina, sem exclusao ampla.

## Roteamento do relogio — 09/12/2026
- Foto/PR #2232: Trigger Fabric run 48197767585 aguardando self-hosted/Linux. Inventario vivo: 813 runs queued, runner Hostinger offline, Contabo online micro com ACL main-only; repo publico. Nao atribuir labels legados em massa nem liberar refs PR no grupo confiavel.
- Clock no mesmo owner trigger-fabric-package: group centraldark-contabo-trusted/micro, checkout esparso, Node24 bundled, input clock_verify para contraprova manual sem dispatch e sem pacote pesado. Pausa automatica preservada (MANUAL_PAUSED_BY_CHEFE), nenhuma nova agenda. Testes do dispatcher e lock oficial aprovados; runtime a medir. PR package pesado e demais rotas legadas exigem runner separado com isolamento e capacidade adequada.

## Clock e rota de autonomia — 09/12/2026
- Clock 48198300239 success no Contabo, 14/14 testes, 74 workflows Core/7 familias/20 capabilities; pacote pesado e dispatch de capabilities skipped conforme modo verify. MAIN 588c6f53583adfbbf14660526d93d6ad7205ed01; ACL 8->9 refs main-only.
- Autonomia: normalizador, juiz e promotor passam a usar grupo main-only/micro e Node24 bundled, checkout esparso Core (527 MiB de blobs na arvore), preservados triggers, permissions, guards, jobs, dependencias e todos os comandos de negocio. Testes do motor sem mutacao real e lock oficial aprovados. Nao redisparar backlog antigo nem forcar promocao.
- PR #2232: ref refs/pull/2232/merge rejeitado pela API de runner group (HTTP 400 exige branch/tag); nenhuma liberacao PR no grupo confiavel. Pacote pesado atual nao tem label run-e2e. Proxima rota: runner PR isolado e descartavel ou runner hospedado autorizado; nao confundir fila antiga com HEAD atual.

### Atualização de identidade — CentralDark - Execução Contabo (12/12/2026)

O CHEFE renomeou o mesmo grupo de runners da organização (ID 3). Nome anterior: `centraldark-contabo-trusted`. A leitura autenticada do GitHub confirmou o nome `CentralDark - Execução Contabo` e o mesmo runner ID 15, `centraldark-runner-contabo-1`, online e livre. Não houve reinstalação, alteração de labels nem expansão de acesso.

**Descrição:** o grupo recebe os jobs Linux x64 autorizados do GitHub Actions e os direciona à VPS PROD CONTABO. O executor técnico `centraldark-runner-contabo-1` executa um job por vez, com labels centraldark, contabo, micro, self-hosted, Linux e X64. O nome técnico permanece inalterado. Windows x64 e jobs isolados compatíveis utilizam runners hospedados.

**Onde trabalha:** repositório `ServerVpss/CentralDark`, exclusivamente os dez workflows autorizados em `refs/heads/main`:

| Workflow | Função |
|---|---|
| autonomia-promocao.yml | Normalizar, avaliar e promover PRs elegíveis. |
| ci.yaml | Coordenar a integração contínua. |
| cors-validator.yml | Verificar políticas CORS. |
| docker.yml | Coordenar build, teste e publicação de imagens. |
| dot-runner-proof.yml | Provar atribuição e execução do runner. |
| nix.yml | Verificar Nix e dependências. |
| sentinela-divergencias.yml | Identificar divergências operacionais. |
| trigger-fabric-package.yml | Executar pacote/relógio do Trigger Fabric conforme a rota autorizada. |
| varredura-branches-orfas.yml | Identificar branches órfãs conforme a política. |
| workflow-dedupe-radar.yml | Identificar duplicações e oportunidades de reuso. |

A lista autorizada não prova que todos os jobs desses workflows usam Contabo. As rotas, os labels e as guardas existentes permanecem válidos. `ci.yaml`, `docker.yml` e `nix.yml` selecionam pelo label `micro` nas condições confiáveis; não renomear o label. Não ampliar acesso ao host persistente nem mudar a autorização de ref. Os recibos anteriores preservam o nome histórico. A promoção na MAIN e a execução posterior à troca de nome exigem readback próprio.
