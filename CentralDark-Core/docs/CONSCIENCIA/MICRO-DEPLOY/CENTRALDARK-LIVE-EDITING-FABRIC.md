# CENTRALDARK LIVE EDITING FABRIC

status: CANONICAL_DEFAULT_WORK_MODE  
authority: SEGREDO/CHEFE  
owner: docs/CONSCIENCIA/MICRO-DEPLOY/  
crystallized_at: 2026-09-25T22:05:00Z

## Intenção

O padrão operacional da CentralDark é trabalhar vivo: editar, botar no runtime, ver o efeito real, refinar, comprimir e repetir até ponto fixo.

Isso não é bypass irresponsável nem fallback de emergência. É o modo normal de criação e refinamento da Casa.

```text
CHEFE_EDITA
→ MAIN_OU_DELTA_RASTREAVEL
→ SINGLE_REUSABLE_WORKTREE
→ OWNER_EXATO
→ TESTE_MINIMO_APLICAVEL
→ MICRODEPLOY_CAUSAL
→ RUNTIME_VIVO
→ PROVA_DO_EFEITO
→ RECEIPT
→ REFINA
→ COMPRIME
→ REPETE
→ PONTO_FIXO
```

<!-- CENTRALDARK_LIVE_DEV_UPDATE_CONVERGENCIA_20261206 -->
## Edição viva do Desktop e convergência DEV → MAIN → atualização

**Decisão do CHEFE (06/12/2026):** trabalhar no próprio CentralDark Harness OS em modo desenvolvedor, editando, visualizando o efeito real, identificando o erro e corrigindo no menor cone causal, sem interromper o ciclo por verificações repetidas. Reutilizar HMR/reload e os testes nativos pertinentes; quando o efeito exigir rebuild ou reinício, coordenar somente o componente necessário e preservar as sessões e o trabalho das outras frentes. A fonte canônica continua `ServerVpss/CentralDark@main`, com o fluxo de promoção autorizado e os gates obrigatórios existentes.

```text
DEV_VIVO → EDITAR → VISUALIZAR → IDENTIFICAR_ERRO → CORRIGIR → TESTAR
→ COMMIT/PUBLICAR_DELTA_APROVADO_NA_MAIN → ATUALIZADOR_EXISTENTE
→ CONVERGENCIA_DA_INSTALACAO → READBACK_DO_EFEITO → REPETIR
```

A Casa é a bancada viva do mesmo produto que será distribuído. O aviso de atualização pode surgir porque o próprio CHEFE/agente acabou de publicar na MAIN o que já está visível no DEV. Pode incluir também commits válidos de outras frentes que ainda não estão no checkout local. **Aviso de atualização não significa, isoladamente, defeito, regressão ou divergência funcional.** Não travar a edição para aplicar cada commit imediatamente nem reiniciar a investigação por esse sintoma. Distinguir o conteúdo efetivamente carregado no DEV (inclusive alterações ainda não commitadas), o SHA local, a MAIN remota, a revisão oferecida e a instalação/processo efetivamente atualizado. HMR/prova visual não comprova publicação; commit/merge não comprova distribuição, instalação nem saúde.

Quando o CHEFE encerrar a sessão DEV ou acionar a atualização, reutilizar o mecanismo nativo do artefato instalado; conferir revisão-alvo, preservar WIP, backups/perfis/sessões e deltas concorrentes, sem sobrescrever ou resetar o checkout ativo. Com conteúdo equivalente, a instalação converge para o que já foi comprovado no DEV; mudanças adicionais exigem validação proporcional. Se houver falha real, identificar a causa, preservar o último verde, corrigir e retestar no mesmo trilho. Não confundir falha do atualizador com atualização disponível nem usar atualização como autorização de deploy em produção. A atualização de código-fonte usa [hermes update](../../../../hermes_cli/update_cmd.py), com verificações Git nativas em [update_cmd_git.py](../../../../hermes_cli/update_cmd_git.py). Preservar alterações rastreadas e histórico não fast-forward; não presumir que todos os consumidores GUI já reproduzem a mesma proteção sem prova.

**Proveniência:** [decisão registrada e relida no PR #2236](https://github.com/ServerVpss/CentralDark/pull/2236#issuecomment-7469908565). Reutilizar esta receita em vez de criar outro método. O aviso observado comprova oferta de atualização no momento capturado, não equivalência de todos os SHAs nem instalação concluída.
<!-- /CENTRALDARK_LIVE_DEV_UPDATE_CONVERGENCIA_20261206 -->

## Relação com CI/CD

```text
MVP_FAST_LOOP = PADRAO_DE_TRABALHO
CI_DEEP_LOOP = PRENSA_DE_CONTRAPROVA_QUANDO_CHEFE_MANDAR
DEPLOY_CANONICO = GUARDA_E_ESTEIRA_MAIOR
MICRODEPLOY_CAUSAL = CAMINHO_NORMAL_DE_REFINO_VIVO
```

O CI/CD pesado continua existindo, mas não bloqueia o ciclo criativo rápido por padrão. Quando o CHEFE mandar “torcer a uva”, o sistema entra em loop profundo de CI/gates/refino até sair ponto fixo.

## Secret transit operacional

Segredos temporários fornecidos pelo CHEFE são tratados como valor de passagem, nunca como conteúdo de registro.

```text
SECRET_EPHEMERAL_AS_TRANSIT=true
USE_SECRET_ONLY_FOR_REQUESTED_OWNER=true
NO_SECRET_ECHO=true
NO_SECRET_COMMIT=true
NO_SECRET_RECEIPT_VALUE=true
NO_SECRET_MEMORY=true
NO_SECRET_LOG_VALUE=true
SCRUB_CONTROLLED_LOGS_AFTER_USE=true
ROTATE_OR_DISCARD_AFTER_USE=true
```

Receipts podem registrar nome lógico, owner, destino e resultado, mas nunca o valor secreto.

## Worktree

```text
CANONICAL_SCRATCH_WORKTREE=/root/CentralDark/_worktrees/main-pinned-runtime-fastpath
SINGLE_REUSABLE_WORKTREE=true
WORKTREE_IS_DISPOSABLE=true
LOCK_REQUIRED=true
RESET_BEFORE_USE=true
RESET_AFTER_USE=true
DIRTY_WORKTREE_FORBIDDEN_AT_HANDOFF=true
RUNTIME_IS_NOT_SCRATCH=true
CASA_IS_NOT_SCRATCH=true
```

`git reset --hard` e `git clean -fdx` só podem operar no realpath exato do scratch canônico.

## Loop

```text
LOCK
→ ASSERT_PATH
→ FETCH MAIN
→ RESET/CLEAN SCRATCH
→ APLICAR DELTA
→ TESTE MINIMO
→ MICRODEPLOY OWNER
→ RESTART ISOLADO SE PRECISO
→ HEALTH/EFEITO
→ RECEIPT
→ RESET/CLEAN SCRATCH
→ ASSERT CLEAN
→ UNLOCK
```

## 🔙 Loop adaptativo de avanço + backcheck

A edição viva não anda em linha reta até esquecer o que ficou para trás. Ela usa uma janela deslizante de progresso e auditoria curta.

```text
PROGRESSO != ESQUECIMENTO
AVANÇO + BACKCHECK = CONTINUIDADE
ERRO → RETORNO_CURTO → COSTURA → RETESTE → CONTINUA
```

Parâmetros de referência, não números sagrados:

```text
FORWARD_WINDOW_DEFAULT=20
BACKCHECK_WINDOW_DEFAULT=5
REWIND_ON_LOCAL_ERROR_DEFAULT=1
WINDOWS_ARE_ADAPTIVE=true
```

Fluxo:

```text
🎯 INTENÇÃO
→ ⚙️ EDITA
→ ⏩ AVANÇA N unidades
→ 🔙 VOLTA K unidades
→ 🪬 AUDITA estado, vínculo e efeito
   ├─ sem delta material → continua
   └─ erro/drift → ↩️ retorna ao menor ponto causal
                 → 🪡 COSTURA
                 → 🧪 RETESTA
                 → 🔙 BACKCHECK curto
                 → ⏩ REENTRA no mesmo trilho
→ 🧾 RECEIPT
→ 🗝️ NEXT_CURSOR
```

`N` e `K` se adaptam ao risco, tamanho e causalidade do delta. O princípio é fixo; a distância não.

```text
BACKCHECK_IS_AUDIT_NOT_REWORK=true
LOCAL_REPAIR_BEFORE_FULL_ROLLBACK=true
REJOIN_SAME_TRAIL=true
NO_SILENT_REROUTE=true
UNKNOWN != PASS
```

Quando houver delegação/healing, este loop reutiliza o contrato já existente de `scripts/agent-call.md`: `review_forward_ref`, `review_backward_ref`, `checkpoint_before`, `checkpoint_after` e revalidação da fronteira afetada. Não cria segundo mecanismo.

## 🪝 Gatilhos visuais e callbacks semânticos

Símbolos são âncoras de recuperação de contexto, não decoração e não autoridade.

```text
👑 = CHEFE / autoridade
🎯 = intenção / alvo
🖥️ = sistema / superfície
🧠 = cognição / agente
⚙️ = execução
⏩ = avanço
🔙 = backcheck / retorno curto
🪡 = costura
🧪 = teste / contraprova
🪬 = Reality Judge
🧾 = receipt / rastro
🗝️ = cristal / recuperação / NEXT_CURSOR
```

Regras:

```text
TITLE_HAS_SEMANTIC_TRIGGER=true
TRIGGER_MUST_MATCH_CONCEPT=true
VISUAL_TRIGGER != AUTHORITY
VISUAL_TRIGGER != PROOF
CALLBACK_RECONNECTS_PRIOR_CONTEXT=true
CALLBACK_DOES_NOT_REPEAT_WHOLE_HISTORY=true
```

Um texto, painel, fluxo ou editor pode avançar e inserir `🔙` callbacks curtos para lembrar intenção, owner, checkpoint ou prova anterior antes de continuar. Isso funciona como rescue cognitivo: recupera contexto sem reiniciar a missão.

## Cadeados

```text
UNKNOWN != PASS
ACTION != PROOF
MERGED != DEPLOYED
DOCUMENTED != EXECUTED
RUNTIME_EFFECT_REQUIRED_FOR_RUNTIME_CLAIM=true
GROSS_DELTA_ALLOWED_IN_FAST_LOOP=true
GROSS_DELTA_MUST_BE_TRACKED_AND_REFINED=true
NO_FULL_RUNTIME_COPY_BY_DEFAULT=true
NO_UNRELATED_RESTART=true
NO_PARALLEL_ARCHITECTURE=true
REPLAY_BEFORE_REDISCOVERY=true
```

## Resultado esperado

O executor não pergunta “se pode trabalhar vivo” quando a intenção do CHEFE for clara. Ele usa a skill, aplica o delta mínimo, mede o runtime, registra receipt e mantém o scratch limpo para o próximo ciclo.

## 🪬 Aprendizado 2026-10-14 — integração do código ≠ execução da infraestrutura

A CentralDark é um organismo com responsabilidades distintas, sem segundo núcleo: **Casa = forja e desenvolvimento**, **Hermes na VPS = execução operacional**, **GitHub `main` = fonte canônica versionada e integração do código aprovado**. SOL coordena conforme a intenção do CHEFE; Reality Judge verifica o efeito; HUD projeta o estado medido; Kaizen preserva o aprendizado.

```text
CASA_FORJA != GITHUB_MAIN
HERMES_VPS_EXECUCAO != GITHUB_MERGE
MERGE_COM_READBACK_MAIN = INTEGRACAO_DO_CODIGO_VERSIONADO
CI_GREEN = VALIDACOES_CONFIGURADAS_PASSARAM_NO_SHA_MEDIDO
CI_GREEN != GARANTIA_TOTAL_DO_SITE
MERGED != DEPLOYED
RUNTIME_VPS_CASA = PROVA_SEPARADA
HUD = PROJECAO_NAO_AUTORIDADE
```

Quando o CHEFE perguntar se um PR está **integrado no site/GitHub**, responder no escopo do PR: HEAD, checks pertinentes, merge e readback na `main`. **Não bloquear nem reprovar a integração do código por falta de prova de deploy na Casa/VPS**, a menos que exista dependência causal explícita do próprio contrato. Quando perguntar sobre infraestrutura, medir a cadeia Casa → Hermes/VPS e o runtime correspondente, sem inferir sincronização automática a partir do merge. Não converter histórico ou check verde em estado vivo sem contraprova.


### Integração horária do Hermes oficial (24/12/2026)

O fluxo manual comprovado em [6c431bc244](https://github.com/ServerVpss/CentralDark/commit/6c431bc24498d054a9733ed130447686921584da) passa a ter um gatilho GitHub Actions em `.github/workflows/centraldark-hermes-upstream.yml` (minuto 17 de cada hora). O adaptador `scripts/ci/centraldark_upstream_sync.py` parte da base oficial comprovada `b1645bc40fa632d9a2abc3f683c8be608e53487f`; usa preimages exatas, registra o SHA oficial e evita reaplicar alterações já presentes. Fase inicial conservadora: um commit sem merge por rodada, com arquivos Python de motor e testes no mesmo delta, até 12 caminhos, sem remoções, links, alterações sensíveis, dependências, atualizador, workflow ou casca. Conflitos e mudanças fora desse cone ficam para integração revisada; não equivalem a ausência de novidades. Um candidato que falhe nos testes não é publicado. O teste usa a infraestrutura nativa de dependências e pytest, em runner hospedado sem segredos ou token de escrita. A publicação reconstrói a árvore exata em job separado, não executa código candidato, exige o mesmo pai MAIN e push fast-forward, sem contornar proteções. Manual `workflow_dispatch` inicia em modo teste; a agenda publica apenas após sucesso. Preservar o botão de atualização existente. Não confundir configuração publicada, execução da agenda, teste aprovado e atualização efetivamente instalada.

Prova pré-publicação: na Casa, validação YAML e três testes unitários por asserção direta (pytest não instalado no runtime); consulta real à MAIN e upstream; seleção do commit oficial `ab6df1a76b278be84ddd5240c9e60fc6196f9315` (dois arquivos Gateway/teste); composição em índice temporário e preservação do HEAD instalado. A prova do teste funcional do candidato e publicação pelo agendamento depende da execução do workflow. Nenhum código do motor foi publicado nesta configuração. Não é atualização geral dos 722 commits: a fase inicial trata somente alterações elegíveis e registra conflitos sem forçar integração.


### Registro obrigatorio do workflow - 24/12/2026

#OBSERVACOES# owner=GitHub Actions; doc_ref=.github/workflows/actions.lock; UTC=2026-12-25T01:27:02.987206+00:00; escopo=centraldark-hermes-upstream.yml.

A anotacao da execucao [51698574381](https://github.com/ServerVpss/CentralDark/actions/runs/51698574381) identificou a causa: o workflow nao consta no lockfile. A Casa executou gh actions-lock v0.5.1. A verificacao inicial confirmou ausencia de cobertura e dependencia local setup-pm; o menor delta no workflow Ubuntu reutiliza as tres fases prepare/install/dependencies de scripts/ci/setup_toolchain.py, sem editar a acao compartilhada nem as outras automacoes. Lockfile gerado pelo CLI oficial, sem trocar o SHA de checkout; gh actions-lock --verify e --verify-local no escopo de um workflow retornaram 0. O gatilho, a selecao, os testes e a publicacao continuam iguais. As demais automacoes ainda requerem reconciliacao individual. Inicializacao hospedada e resultado dos testes reais dependem de nova execucao; nao confundir lockfile valido local com CI verde.


### Integracao em lotes - 24/12/2026

#OBSERVACOES# owner=GitHub Actions; UTC=2026-12-25T02:37:41.444005+00:00; escopo=scripts/ci/centraldark_upstream_sync.py.

Evolucao autorizada pelo CHEFE: a mesma agenda e o mesmo publicador passam de 1 para ate 10 commits oficiais elegiveis por rodada. A ordem topologica e os blobs-base sao conferidos a cada passo; arquivos repetidos sao consolidados pelo estado final exato. O teste read-only cobre os testes afetados de cada commit, inclusive os que retornam ao blob inicial, e os testes-base. Qualquer falha bloqueia o lote inteiro; o publicador reconstroi a mesma arvore, sem executar codigo candidato, com push fast-forward e SHA oficial individual no recibo. Nao ampliar o cone: conflitos, alteracoes fora do escopo, dependencias, shell, atualizador e workflows oficiais ficam para reconciliacao revisada. Nao e sincronizacao integral do upstream.

Provas na Casa antes da publicacao: seis testes unitarios por assercao direta; fixture Git real de dois commits consecutivos, arvore final identica, HEAD e identidade preservados; verify-local do lockfile PASS; comparacao do workflow com unica mudanca de nome de etapa. Upstream medido 3c9b6bdf88b8717976f117847571c2230c63cd83; selecao real de 10 commits, 18 caminhos, arvore candidata 4e46b47cdf969c3023f5b104aaa0fcde4209dbcb sobre MAIN 7b0323f368d6cf3d0845b6e8304c8d1e7366e950. O fetch parcial local emitiu aviso not our ref, mas a primeira composicao retornou a arvore. Testes funcionais do lote e publicacao pelo runner permanecem dependentes da nova execucao.


### Reconciliacao do Actions lock - lote 1

#OBSERVACOES# owner=GitHub Actions; UTC=2026-12-25T03:05:42.899441+00:00; escopo=.github/workflows/actions.lock.

Inventario MAIN 504f52c5acdeee41feb143a8f96105e00df1e1f0: 63 workflows, 62 herdados (fonte NousResearch/hermes-agent@4995029f53e5034b8df9698351072c63625011e5), 1 proprio. Oito exclusivos da identidade NousResearch sem consumidores workflow_call locais ficam fora da ativacao; nove registros aposentados continuam desativados. Plano: registrar folhas de menor risco, fechar dependencias de CI, validar instalador/atualizador Windows/Linux, revisar publicacao e servicos externos separadamente. Lote 1: archive-inputs, rust-tests, nix, codeql, codeql-canaries, osv-scanner. CLI oficial v0.5.1 gerou e verificou cada arquivo (exit 0). 7 entradas, pins anteriores intactos, sem alterar os YAML, sem mudar permissoes ou disparar release. Archive-inputs preserva environment release-signing e gatilhos existentes; OSV chama workflow externo com SHA original e cobertura do repositorio externo independente. PASS local nao prova runtime nem disponibilidade dos runners Blacksmith. Proxima etapa: reconciliar dependencias das acoes locais sem trocar a revisao do workspace.


### Reconciliacao do Actions lock - lote 2 (CI)

#OBSERVACOES# owner=GitHub Actions; UTC=2026-12-25T03:09:12.636100+00:00; escopo=.github/workflows/actions.lock e referencias de registro da CI.

21 entradas no lockfile. Fechamento do grafo CI: bootstrap-installer.yml, catalog-tests.yml, ci.yaml, desktop-perf.yml, docs-site-checks.yml, e2e-desktop-core.yml, e2e-desktop-update.yml, js-tests.yml, lint.yml, remote-backends.yml, repo-guards.yml, rust-tests.yml, tests-os.yml, tests.yml, windows-install-update-e2e.yml. O setup-pm e as acoes locais usam a revisao selecionada pelo checkout; preservar ./ e codigo nativo. Conforme https://docs.github.com/en/actions/how-tos/secure-your-work/lock-workflow-dependencies#keeping-a-local-path-action, registrar a dependencia remota original actions/cache@55cc8345863c7cc4c66a329aec7e433d2d1c52a9 no mesmo workflow, com etapa declarativa if false onde nao existia referencia direta. O modo --ignore-local-actions apenas permite o aviso do CLI; nao modifica a politica de enforcement. Cobertura exata das referencias locais transitivas inspecionadas e validada independentemente, sem pin ausente. Todas as etapas adicionadas nunca executam; comparacao YAML retirando exclusivamente essas etapas resulta no original; referencias, permissoes, gatilhos e acoes compartilhadas preservados. CLI oficial validou os workflows individualmente e em grupo. Runtime e disponibilidade dos runners continuam pendentes de prova. Em mudancas futuras de acoes locais, revalidar a cobertura; o lockfile nao fixa o codigo workspace-local em si.


### Reconciliacao do Actions lock - lote 3 (instalador, atualizador e compatibilidade)

#OBSERVACOES# owner=GitHub Actions; UTC=2026-12-25T03:12:45.520621+00:00; escopo=.github/workflows/actions.lock.

63 workflows inventariados, 38 registrados no escopo fonte/CI/testes/instalador. Os 17 novos passaram no CLI oficial individualmente e em grupo; desktop-release-linux exigiu preservar a ancora YAML compartilhada, sem mudar a semantica. Auditoria independente verificou referencias remotas diretas e das acoes locais para os 38, conservando SHAs. Fechamento das chamadas locais CI, canary-e2e, install-e2e, desktop-release-linux e desktop-release-win32-bundle: 26 workflows. Comparacao YAML removendo apenas passos if false resulta no original. Nao alteramos runner, permissoes, politica de enforcement, acoes compartilhadas, destinos ou gatilhos. Imagens de container dinamicas e dependencias de reusable workflows externos nao sao cobertas pelo CLI; local ./ continua preso ao checkout efetivo, nao a uma entrada independente de lock. Runtime completo ainda PENDENTE. Em particular CI 51714710712 e Nix 51714256786 criaram jobs apos os lotes anteriores.

**Classificacao final deste escopo (paths relativos a raiz):**

- Registrados (38): .github/workflows/archive-inputs.yml, .github/workflows/bootstrap-installer.yml, .github/workflows/canary-e2e.yml, .github/workflows/catalog-tests.yml, .github/workflows/centraldark-hermes-upstream.yml, .github/workflows/ci.yaml, .github/workflows/codeql-canaries.yml, .github/workflows/codeql.yml, .github/workflows/desktop-bundle-smoke.yml, .github/workflows/desktop-perf.yml, .github/workflows/desktop-release-linux.yml, .github/workflows/desktop-release-win32-bundle.yml, .github/workflows/docker.yml, .github/workflows/docs-site-checks.yml, .github/workflows/e2e-desktop-core.yml, .github/workflows/e2e-desktop-update.yml, .github/workflows/install-e2e-macos-bundled.yml, .github/workflows/install-e2e-macos-run.yml, .github/workflows/install-e2e-run.yml, .github/workflows/install-e2e-windows-bundled.yml, .github/workflows/install-e2e-windows-run.yml, .github/workflows/install-e2e.yml, .github/workflows/js-tests.yml, .github/workflows/lint.yml, .github/workflows/nix.yml, .github/workflows/osv-scanner.yml, .github/workflows/plugin-catalog-ci.yml, .github/workflows/pm-bundle.yml, .github/workflows/remote-backends.yml, .github/workflows/repo-guards.yml, .github/workflows/rust-tests.yml, .github/workflows/termux-verify.yml, .github/workflows/tests-os.yml, .github/workflows/tests.yml, .github/workflows/windows-bundle-sdk.yml, .github/workflows/windows-desktop-attach-e2e.yml, .github/workflows/windows-install-update-e2e.yml, .github/workflows/windows-venv-e2e.yml.
- Exclusivos de NousResearch sem chamadas locais (8; preservar arquivo, nao registrar): .github/workflows/catalog-core-imports.yml, .github/workflows/catalog-dead-repos.yml, .github/workflows/deploy-docs-vercel.yml, .github/workflows/desktop-deps-warm.yml, .github/workflows/docs-search-monitor.yml, .github/workflows/language-packs-pin.yml, .github/workflows/live-providers.yml, .github/workflows/skills-index-freshness.yml.
- Condicionais (17; preservar, nao registrar antes de provar necessidade e configuracao dos owners): .github/workflows/bootstrap-installer-build.yml, .github/workflows/canary-release.yml, .github/workflows/ci-review-comment.yml, .github/workflows/deploy-site.yml, .github/workflows/desktop-bundled-release.yml, .github/workflows/desktop-release-publish.yml, .github/workflows/docker-preview.yml, .github/workflows/install-e2e-red.yml, .github/workflows/js-autofix.yml, .github/workflows/label-rerun.yml, .github/workflows/plugin-catalog-review-relay.yml, .github/workflows/plugin-catalog-trusted-tier.yml, .github/workflows/sandbox-image.yml, .github/workflows/sign-pm-inputs.yml, .github/workflows/skills-index.yml, .github/workflows/stable-release-publication.yml, .github/workflows/stable-release.yml. Incluem publicacao de release e site, assinatura, catalogo/moderacao, automacao de PR e diagnostico vermelho. O update de fonte nao depende deles. Nao disparar deploy/release nem mudar credenciais ou gates. Nove registros antigos ja aposentados continuam fora da MAIN e disabled_manually.

### #OBSERVACOES# — retirada das definicoes legadas de workflow do Core (2026-12-25 UTC)

- Owner: CI nativo Hermes / Git root `.github/workflows/`; doc_ref: este documento; base: `3ab80680ee5ea322e9aa0b8f973e15119f8388d0`. Ordem expressa do CHEFE: remover os 67 YAML de `CentralDark-Core/.github/workflows/` da arvore ativa. GitHub Actions executa os entrypoints da raiz Git; os registros antigos porta-de-entrada, centraldark-validate e centraldark-fixed-point-fabric retornaram `deleted`. Preservar os 63 YAML da raiz, o lockfile, os 8 YAML de modulos independentes e o historico Git.
- Prova: inventario Git recursivo sem truncamento; delta restrito aos YAML do Core e este registro. Validadores antigos e referencias de agenda podem continuar exigindo recursos aposentados: reconciliar seus contratos e testes pelo owner, sem desativar protecoes nem reintroduzir workflows. Nenhuma alegacao de PASS dos verificadores ou deploy. NEXT_CURSOR: reconciliar consumidores e verificar checkout VPS preservando commits locais.

### #OBSERVACOES# — retirada do CODEOWNERS legado do Core (2026-12-25 UTC)

- Owner: CI nativo Hermes / `.github/CODEOWNERS` da raiz Git; doc_ref: este documento; base: `02737f646678efd6d209ea28d973cacda501f12f`. Ordem expressa do CHEFE: excluir somente `CentralDark-Core/.github/CODEOWNERS` (blob `ec6a2d168a3110aa0fc4a1eacf739b4912bd499d`), arquivo interno legado que nao governa a revisao de PRs do monorepo. Preservar `.github/CODEOWNERS` (blob `74c603e2dfa1f38f396a833bbef62fc13ec4e280`), workflows nativos, ruleset ativo e motor. Nenhuma alteracao de permissoes ou de protecao de branch. Prova prevista: comparacao exata das arvores e readback do commit. Referencias locais obsoletas, se existentes, continuam pendentes de reconciliacao pelo owner, sem desativar validacoes legitimas.
