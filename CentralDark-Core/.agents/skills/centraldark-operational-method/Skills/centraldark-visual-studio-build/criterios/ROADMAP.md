# Roadmap — CentralDark Developer

Objetivo: evoluir a Skill existente, sem duplicar arquitetura, com receitas testadas e evidências na própria Skill. Usar os IDs do [checklist](CHECKLIST.md); não iniciar outro projeto nem outra governança.

| Marco | Escopo | Critérios | Entrega / gate de saída | Estado inicial |
|---|---|---|---|---|
| M01 | Recuperar arquitetura | A01-A04, G04-G06, F02 | Owner vigente, baseline, seis receitas, identidade e checkpoint preservados | PARCIAL: fontes localizadas; teste de preservação desta alteração a verificar |
| M02 | Mapear executores | B01-B06 | Inventário por GUID e rotas reais; testes mínimos; seleção por alvo; nenhuma duplicação de build | PARCIAL: inventário histórico 14 registros/12 nomes; preflight x64 comprovado em 08/12; GUIDs, seleção automática e demais rotas pendentes |
| M03 | Diagnóstico e pesquisa | C01-C06 | Incidentes rastreáveis, causa, antirreceita, fonte oficial/upstream, EVOLVE | PARCIAL: levantamento inicial; cobertura e prova pendentes |
| M04 | Implementar Developer | D01-D07, F01 | Índice, resolvedor, receitas especializadas e comandos reproduzíveis; preservar as seis receitas | PENDENTE |
| M05 | Integrar superfícies | D05-D08, B06, E07 | Visual Studio, Forja, Desktop, Hermes, GitHub e Mini TUI existentes, com readback pertinente | PARCIAL: loader Hermes comprovado no baseline; execução integrada e Mini TUI pendentes |
| M06 | Testar equivalência e regressão | A05, E01-E04, E06-E07 | Testes mínimos positivos/negativos, mesmos alvos, logs, exit, hashes e contraprovas | PENDENTE |
| M07 | Cristalizar | E05, C05-C06, G02-G03, G06, G08-G10 | Cada receita aprovada com teste, evidência, anti-receita, limites e próximo cursor dentro da Skill | PENDENTE |
| M08 | Aceitar e preparar instalação | F03-F06, E08, G01, G07, G10 | 100% aplicável comprovado, FIXED_POINT conforme gate canônico; em cada evolução material desta Skill, confirmar MAIN, Casa/Hermes N/N, backup e reempacotar integralmente; provar consumo no ChatGPT após instalação autorizada | PENDENTE: aceite global e consumo ChatGPT; não bloqueia o reempacotamento obrigatório |

## Fluxo de continuidade

M01 → M02 → M03 → M04 → M05 → M06 → M07 → M08. Reutilizar evidências ainda válidas; não repetir fases aprovadas. Leituras independentes podem ser paralelas; uma escrita por escopo. Em falha, voltar ao menor cone causal, aplicar !SELF-CORRECTION e !EVOLVE, retestar e registrar no mesmo owner. Reempacotar a `centraldark-visual-studio-build` completa a cada evolução material, conforme [contrato exclusivo](../SKILL.md#contrato-obrigatório-de-evolução--paridade-main-casa-e-hermes), inclusive como candidato quando houver bloqueio. Não estender a outras Skills nem confundir a obrigação de empacotar com autorização de instalar/publicar.

NEXT_CURSOR: preservar preflight e loader comprovados no [checklist](CHECKLIST.md#evidência-focal--08122026); reconciliar inventário dos perfis por GUID e validar o resolvedor de executores existente; localizar o owner real de eventos do Mini TUI antes de integrar ou testar D08. Este roadmap não altera o estado vivo de build, runtime ou CI.

## Continuacao apos cada uso

Atualizar marcos afetados com IDs do checklist, recibo, resultado e NEXT_CURSOR. Reutilizar provas validas; sem delta registrar NOOP_JUSTIFIED; sem acesso BLOCKED. Reconciliar ganho comprovado com a Mae.

## Reconciliacao integrada — funil CURRENT (08/12/2026)

Base de leitura: f687601cc70a4b2498bf76389fcaa6c31870d298. Varredura Casa por gh pr list: 43 PRs abertos, sete com arquivo da Skill Mae (quatro no Core, tres em caminho legado). Nenhum hunk com alteracao da ancora da filha foi observado nos seis patches disponiveis; #1962 patch grande indisponivel, nao presumir cobertura. Estes sao estados observados, nao autorizacao de merge integral. Relacionar as capacidades aos owners atuais e preservar os gates das demais mudancas.

| PR | HEAD observado | Merge / checks observados | Owner de integracao | Tratamento |
|---|---|---|---|---|
| [#2252](https://github.com/ServerVpss/CentralDark/pull/2252) | 40f68750c61e | DIRTY / 10 queued; 4 skipped | [Promocao DEV](../../../../../../RULES.md) | Referencia canônica integrada; PR integral nao promovido |
| [#2236](https://github.com/ServerVpss/CentralDark/pull/2236) | 5bd9780ec582 | CLEAN / 1 skipped; nenhum PASS observado | [Ponte Casa / Cua](../../../../../../scripts/remote-bridge/CENTRALDARK-CASA-COMMANDER.md) | Referencia canônica integrada; PR integral nao promovido |
| [#2171](https://github.com/ServerVpss/CentralDark/pull/2171) | bf91f5cb87cc | DIRTY / 3 cancelled; 22 skipped; 1 queued | [BOOT e HUD](../../../../../../docs/CONSCIENCIA/PADRAO-RESPOSTA-SEGREDO-CHEFE.md) | Referencia canônica integrada; PR integral nao promovido |
| [#1977](https://github.com/ServerVpss/CentralDark/pull/1977) | c16605ea12a3 | UNSTABLE / 3 queued; 1 skipped | [Funil / HUD](../../../../../../docs/HUD/README.md) | Referencia canônica integrada; PR integral nao promovido |
| [#1962](https://github.com/ServerVpss/CentralDark/pull/1962) | dd29ba9e0361 | DIRTY / 1 success; 1 skipped; patch da Mae indisponivel | [Metacognicao](../../../../../../docs/CONSCIENCIA/METACOGNICAO-OPERACIONAL.md) | Referencia canônica integrada; PR integral nao promovido |
| [#1931](https://github.com/ServerVpss/CentralDark/pull/1931) | 8a26ef53bd62 | DIRTY / 1 success; 1 skipped | [Diagnostico CI e runner](../../../../devops/github-actions-runner-diagnostics/SKILL.md) | Referencia canônica integrada; PR integral nao promovido |
| [#1900](https://github.com/ServerVpss/CentralDark/pull/1900) | 4a4ce2dbf64d | DIRTY / 1 skipped | [Catalogo SSH/PID e Hermes](../../centraldark-hermes-operations/SKILL.md) | Referencia canônica integrada; PR integral nao promovido |

NEXT_CURSOR: validar cada cone de codigo no proprio HEAD e reconciliar conflitos antes de promover PR integral; manter o funil aberto e nao criar PR sucessor artificial. Esta integracao documental nao prova CI, runtime, empacotamento ou instalacao no ChatGPT.
