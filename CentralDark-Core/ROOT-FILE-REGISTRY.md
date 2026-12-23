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

Inventário estrutural: **45 − 31 = 14 arquivos**. Base: `61fe2e4e6de5f20a193f59c1bc22703f1aa1a4ae`. O estado de cada item descreve seu registro no contrato, não uma prova de execução. Arquivos aposentados permanecem apenas no histórico Git.

A porta de entrada permanece no BOOT, LEIA-ME-IA e AGENTS. Os adaptadores avulsos da raiz foram aposentados por decisão do CHEFE. Não duplicar identidade, autoridade, merge policy nem memória. Contagem de linhas não é contrato.

### core

Porta e contratos canônicos remanescentes; leitura conforme o escopo.

| Arquivo | Papel registrado | Estado do registro |
|---|---|---|
| `LEIA-ME-IA.md` | canonical_entrypoint | linked |
| `AGENTS.md` | operational_contract | linked |
| `CENTRALDARK_AI_BOOT.yaml` | boot_config_yaml | linked |
| `README.md` | github_readme | standard |
| `ROOT-FILE-REGISTRY.json` | root_file_registry_machine | standard |
| `ROOT-FILE-REGISTRY.md` | root_file_registry_human | standard |
| `RULES.md` | operational_rules | linked |
| `root-file-binding.yaml` | root_file_binding | standard |

### model_routers

Sem arquivos ativos na raiz após decisão expressa do CHEFE; histórico preservado no Git.

Sem arquivos ativos.

### operational_docs

Sem arquivos ativos na raiz após decisão expressa do CHEFE; histórico preservado no Git.

Sem arquivos ativos.

### security_scripts

Sem arquivos ativos na raiz após decisão expressa do CHEFE; histórico preservado no Git.

Sem arquivos ativos.

### monitoring_scripts

Sem arquivos ativos na raiz após decisão expressa do CHEFE; histórico preservado no Git.

Sem arquivos ativos.

### utility_scripts

Sem arquivos ativos na raiz após decisão expressa do CHEFE; histórico preservado no Git.

Sem arquivos ativos.

### build_config

Configurações e ferramentas existentes. Frontend Web raiz aposentado na PR #2319; presença não comprova uso atual.

| Arquivo | Papel registrado | Estado do registro |
|---|---|---|
| `audio-player-sw.js` | duplicate_audio_service_worker | review-pending |
| `audio-player.html` | duplicate_audio_player | review-pending |
| `audio-player.webmanifest` | duplicate_audio_manifest | review-pending |

### ide_config

Configuração de IDEs e ferramentas externas.

| Arquivo | Papel registrado | Estado do registro |
|---|---|---|
| `.coderabbit.yaml` | coderabbit_config | standard |
| `.gitattributes` | git_attributes | standard |
| `.gitignore` | git_ignore | standard |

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
