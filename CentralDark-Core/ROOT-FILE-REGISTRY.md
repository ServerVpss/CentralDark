# ROOT-FILE-REGISTRY — Registro Canônico da Raiz

> **Owner:** SOL | **Autoridade:** SEGREDO/CHEFE
> **Enforcement:** pre-commit hook + skill + YAML binding + library-index.json

Todo arquivo na raiz do CentralDark DEVE estar catalogado aqui.
Arquivo novo na raiz sem entrada neste registro é bloqueado pelo pre-commit hook.

## Superfícies vinculadas

| Superfície | Caminho |
|---|---|
| Markdown humano | `ROOT-FILE-REGISTRY.md` (este arquivo) |
| JSON machine | `ROOT-FILE-REGISTRY.json` |
| YAML binding | `root-file-binding.yaml` |
| Skill agente | `.agents/skills/root-file-contract-router/SKILL.md` |
| Git hook | `.githooks/pre-commit-root-contract.sh` |

## Inventário reconciliado da raiz — 23/12/2026

Inventário estrutural: **71 − 26 = 45 arquivos**. Base: `3c0f1c4a558418fd447cb4e4e9c90c1397ebc0b2`. O estado de cada item descreve seu registro no contrato, não uma prova de execução. Arquivos aposentados permanecem apenas no histórico Git.

A porta de entrada obedece ao BOOT vigente; adaptadores por engine apontam para `LEIA-ME-IA.md` e são carregados conforme a superfície. Não duplicar identidade, autoridade, merge policy nem memória. Contagem de linhas não é contrato.

### core

Porta e contratos registrados por ordem de descoberta; leitura conforme o escopo, com adaptadores condicionais.

| Arquivo | Papel registrado | Estado do registro |
|---|---|---|
| `LEIA-ME-IA.md` | canonical_entrypoint | linked |
| `AGENTS.md` | operational_contract | linked |
| `CLAUDE.md` | engine_bridge_adapter | linked |
| `CENTRALDARK_AI_BOOT.yaml` | boot_config_yaml | linked |
| `SOURCES.json` | source_registry | linked |
| `SECOND-BRAIN.yml` | brain_config | linked |
| `ARCHITECTURE.mmd` | architecture_diagram | linked |
| `README.md` | github_readme | standard |
| `ROOT-FILE-REGISTRY.json` | root_file_registry_machine | standard |
| `ROOT-FILE-REGISTRY.md` | root_file_registry_human | standard |
| `RULES.md` | operational_rules | linked |
| `root-file-binding.yaml` | root_file_binding | standard |

### model_routers

Adaptadores finos por engine/modelo. Apontam para LEIA-ME-IA.md. Linhas são medidas no SHA consultado, nunca fixadas neste registro.

| Arquivo | Papel registrado | Estado do registro |
|---|---|---|
| `00-COMECE-AQUI-IA.md` | universal_ia_entrypoint | now-linked |
| `CHATGPT.md` | chatgpt_adapter | now-linked |
| `CODEX.md` | codex_adapter | now-linked |
| `GEMINI.md` | gemini_adapter | now-linked |
| `GROK.md` | grok_adapter | now-linked |
| `.windsurfrules` | windsurf_adapter | now-linked |

### operational_docs

Documentação operacional vigente ou ainda pendente de decisão.

| Arquivo | Papel registrado | Estado do registro |
|---|---|---|
| `CENTRALDARK_HANDOFF.md` | handoff_protocol | now-linked |
| `CONTINGENCY.md` | contingency_plan | now-linked |
| `DELTA-CONTINUO.md` | delta_continuous_protocol | now-linked |

### security_scripts

Scripts de segurança remanescentes; não remover proteções compartilhadas.

| Arquivo | Papel registrado | Estado do registro |
|---|---|---|
| `busca_profunda.sh` | deep_search_security | now-linked |
| `varredura_chaves.sh` | key_sweep | now-linked |
| `varredura_prod.sh` | prod_sweep | now-linked |

### monitoring_scripts

Scripts de monitoramento e visualização de logs.

| Arquivo | Papel registrado | Estado do registro |
|---|---|---|
| `monitor_centraldark.sh` | service_monitor | now-linked |
| `monitor_unificado.sh` | unified_monitor | now-linked |
| `ver_logs.sh` | log_viewer | now-linked |
| `ver_logs_api.sh` | api_log_viewer | now-linked |

### utility_scripts

Scripts utilitários remanescentes, sem inferir execução.

| Arquivo | Papel registrado | Estado do registro |
|---|---|---|
| `analyze_workflows.py` | workflow_analyzer | now-linked |
| `central_horario.py` | scheduling_utility | now-linked |
| `listar_tools_api.sh` | standalone_api_listing | review-pending |

### build_config

Configurações e ferramentas existentes. Frontend Web raiz aposentado na PR #2319; presença não comprova uso atual.

| Arquivo | Papel registrado | Estado do registro |
|---|---|---|
| `ecosystem.config.cjs` | pm2_config_active | standard |
| `package.json` | node_manifest | standard |
| `package-lock.json` | node_lockfile | standard |
| `eslint.config.js` | linter_config | standard |
| `audio-player-sw.js` | duplicate_audio_service_worker | review-pending |
| `audio-player.html` | duplicate_audio_player | review-pending |
| `audio-player.webmanifest` | duplicate_audio_manifest | review-pending |
| `install.sh` | existing_installer_mixed_scope | review-pending |

### ide_config

Configuração de IDEs e ferramentas externas.

| Arquivo | Papel registrado | Estado do registro |
|---|---|---|
| `CentralDark.code-workspace` | vscode_workspace | standard |
| `.coderabbit.yaml` | coderabbit_config | standard |
| `.graphifyignore` | graphify_ignore | standard |
| `.gitattributes` | git_attributes | standard |
| `.gitignore` | git_ignore | standard |
| `CentralDark sshSegredo-VPS.code-workspace` | vscode_remote_workspace | review-pending |

### legacy_backup

Backups e arquivos aposentados: histórico Git, sem entradas ativas nesta revisão.

Sem arquivos ativos.

## Regras

1. **Arquivo novo na raiz** → precisa de entrada neste registro + library-index.json
2. **Model router novo** → DEVE apontar para LEIA-ME-IA.md como core
3. **Core files** → imutáveis sem aprovação do SEGREDO/CHEFE
4. **Legacy files** → scheduled para limpeza; não devem receber código novo
5. **Pre-commit hook** → bloqueia arquivo raiz não registrado

## Gate de integridade cruzada — 5 superfícies + Library Index

Estado esperado:

ROOT_FILE_REGISTRY_MD=PASS
ROOT_FILE_REGISTRY_JSON=PASS
ROOT_FILE_BINDING_YAML=PASS
ROOT_FILE_ROUTER_SKILL=PASS
ROOT_FILE_PRECOMMIT_HOOK=PASS
LIBRARY_INDEX_V1_2_0=PASS

O juiz executável é `.githooks/pre-commit-root-contract.sh`.
Ele valida presença, parse, referências cruzadas, library-index v1.2.0 e bloqueia novo arquivo raiz não registrado.


## Herança global de política

```text
GLOBAL_POLICY_OWNER=docs/GOVERNANCA/REGRA-SECRETS-E-VARIAVEIS.md
ALL_ROOT_FILES_INHERIT_GLOBAL_POLICY=true
ALL_MODEL_ROUTERS_INHERIT_GLOBAL_POLICY=true
ALL_OPERATIONAL_DOCS_INHERIT_GLOBAL_POLICY=true
BUILD_CONFIGS_INHERIT_BY_REGISTRY=true
```
