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
