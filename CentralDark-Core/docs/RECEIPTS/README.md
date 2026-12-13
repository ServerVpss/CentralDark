---
title: "🫀 RECEIPTS — índice vivo"
status: "ATIVO_RECONCILIADO"
date: 2026-09-10
updated: 2026-09-10
owner: "docs/RECEIPTS/README.md"
truth_scope: "RECEIPTS_STRUCTURE_AND_GRAPH"
canonical: true
tags:
  - centraldark
  - receipts
  - grafo-vivo
  - obsidian
  - propriedades
  - links
  - tags
related:
  - "[[CENTRALDARK_ZENDRIVE_OBSIDIAN_AUTOMACOES]]"
  - "[[CENTRALDARK_FONTES_GITHUB_DRIVE_RECONCILIATION]]"
  - "[[PDF_CC2003_MAIN_FIXED_POINT]]"
  - "[[PADRAO-GRAFO-VIVO-MARKDOWN]]"
  - "[[PADRAO-RESPOSTA-SEGREDO-CHEFE]]"
links:
  - "docs/CONSCIENCIA/PADRAO-GRAFO-VIVO-MARKDOWN.md"
  - "docs/CONSCIENCIA/PADRAO-RESPOSTA-SEGREDO-CHEFE.md"
  - "docs/CONSCIENCIA/PADRAO-EMOJIS.md"
  - "docs/SEGURANCA/ADM-GATILHOS-OPERACIONAIS.json"
---

# 🫀 RECEIPTS — índice vivo

## 📚 CentralDark · Biblioteca Viva de Provas

Este índice é a entrada de consulta da **CENTRALDARK_BIBLIOTECA_VIVA_DE_PROVAS**. Os arquivos ficam nos owners atuais. A entrada operacional continua sendo [BOOT](../../CENTRALDARK_AI_BOOT.yaml) → [LEIA](../../LEIA-ME-IA.md); para pesquisar por intenção, use o [índice da Skill Mãe](../../.agents/skills/centraldark-operational-method/catalogo/INDICE-PESQUISA.md). A [Biblioteca Cognitiva](../BRAIN/03-DOCUMENTACAO/02-BIBLIOTECA/README.md) e seu catálogo mantêm seu próprio escopo de fontes e proveniência.

### 01 · CONTRATOS

O que deve ser cumprido. Consulte o [contrato canônico do Trigger Fabric](../ARQUITETURA/CENTRALDARK-TRIGGER-FABRIC/CONTRACT.yml) ou o contrato do owner específico.

### 02 · ROV

Como verificar o cumprimento. A [ROV de reconciliação de PR](../ARQUITETURA/CENTRALDARK-TRIGGER-FABRIC/PR-MERGE-RECONCILIATION-ROV.yml) é um exemplo com critérios próprios; não se aplica automaticamente a outro escopo.

### 03 · CLAIMS

Afirmações registradas com prova. Consulte o [registro PROVEN-CLAIMS](../ARQUITETURA/CENTRALDARK-TRIGGER-FABRIC/PROVEN-CLAIMS.lock.json). Um teste parcial não cria um novo selo ou substitui os critérios do registro.

### 04 · RECEITAS

Métodos reproduzíveis no owner que os mantém. Comece pela [pesquisa por intenção](../../.agents/skills/centraldark-operational-method/catalogo/INDICE-PESQUISA.md) e siga a receita correspondente, como o [preflight x64 do Visual Studio](../../.agents/skills/centraldark-operational-method/Skills/centraldark-visual-studio-build/SKILL.md#preflight-do-compilador-x64-somente-o-ambiente-do-processo).

### 05 · RECEIPTS

Evidência de uma execução identificada por ambiente, revisão, data e efeito. Use a hierarquia viva abaixo e o rastro do owner; exemplo: [recibo Main Pulse](../ARQUITETURA/CENTRALDARK-TRIGGER-FABRIC/RECEIPTS/2026-09-28-main-pulse-live-proof.md). Prova histórica não é uma medição atual.

### 06 · CRISTAIS

Aprendizados reutilizáveis com prova e limites preservados. Consulte [APRENDIZADOS](../CONSCIENCIA/APRENDIZADOS.md) e, no escopo Trigger Fabric, [Autocorreção cristalizada](../ARQUITETURA/CENTRALDARK-TRIGGER-FABRIC/AUTOCORRECAO-CRISTALIZADA.md).

### Como consultar e manter

Siga **intenção → owner → contrato → ROV → claim → receipt → receita → cristal**. Volte do receipt ao seu owner quando houver vínculo no rastro; deixe a lacuna como **PENDENTE** quando a ligação não existir. Preserve caminhos relativos e verifique referências na revisão publicada. Não replique o catálogo, o motor nem o arquivo de origem. Antes de qualquer movimentação, confira dependências de leitura e escrita e compare caminhos completos e blobs nas duas plataformas.

### Primeira verificação: preflight x64 da Casa

A intenção “verificar compilador Visual Studio x64” levou da pesquisa na Skill Mãe à receita e aos [critérios B02/B04 e evidência histórica](../../.agents/skills/centraldark-operational-method/Skills/centraldark-visual-studio-build/criterios/CHECKLIST.md) do mesmo owner. Em 08/12/2026, a Casa reexecutou o bloco de preflight da Skill (blob `2ba192e9090d` na MAIN `9fa28237af17`) em processo efêmero `amd64`. Foram encontrados `MSBuild.exe`, `cl.exe` e `link.exe` no host/alvo x64; MSVC `14.51.36231`, Windows SDK `10.0.26100.0`, saída 0. Essa contraprova atual é de **descoberta do ambiente**, não de compilação, linkedição ou carregamento pelo Hermes. Não foi criado claim selado.

## 🧠 Regra da Casa

Os recibos **atuais** usam nome estável. A data fica nas propriedades do cabeçalho, não no nome do arquivo vivo.

Exemplo certo: `CENTRALDARK_ZENDRIVE_OBSIDIAN_AUTOMACOES.md`.

A regra geral de todos os Markdown está em [[PADRAO-GRAFO-VIVO-MARKDOWN]].

## 🧬 Estrutura mínima

Cada recibo vivo tocado ou criado deve convergir para:

- 🧠 `title`
- ⚖️ `status`
- 📅 `date` ou `updated`
- 👑 `owner`
- 🔎 `truth_scope`
- 🫀 `canonical`
- 🏷️ `tags`
- 🔗 `related`
- 🔗 `links`

## 🔗 Sangue do grafo

`related` liga notas pelo nome no Obsidian.

`links` aponta para arquivos, regras, testes e motores reais do GitHub.

`tags` aproxima famílias de conhecimento sem criar arquitetura paralela.

Emojis dentro do Markdown são pistas visuais da Casa. Emoji não substitui prova.

## 🧱 Hierarquia viva desta pasta

### 🏠 Casa / automação / memória

- [[CENTRALDARK_ZENDRIVE_OBSIDIAN_AUTOMACOES]]

### 📚 Fontes / GitHub / Drive

- [[CENTRALDARK_FONTES_GITHUB_DRIVE_RECONCILIATION]]

### 📜 Prova / conformidade

- [[PDF_CC2003_MAIN_FIXED_POINT]]

## 🕰️ Legado

O histórico continua no Git.

Quando um arquivo datado era somente sombra/ponte de um dono estável e não havia consumidor real, ele **não permanece nesta pasta viva**. O nome antigo pode ficar em `aliases` do dono atual.

Arquivo datado só deve existir na árvore corrente quando a data for parte da identidade histórica real, como snapshot, handoff, relatório ou auditoria. Nesse caso ele precisa declarar que é histórico e apontar para o dono atual quando houver.

Regra simples:

**história preservada ≠ duplicata viva preservada.**

## 🎨 Emojis

Os gatilhos e seus emojis vêm de `docs/SEGURANCA/ADM-GATILHOS-OPERACIONAIS.json`.

Não usar mapa antigo que contradiga o registry atual.

## ⚖️ Leis

- ❓ UNKNOWN != PASS
- 🧾 ACTION != PROOF
- 📄 DOCUMENTED != EXECUTED
- 🚀 MERGED != DEPLOYED
- 🕰️ HISTORY != CURRENT_STATE
- ⚖️ REALIDADE É O JUIZ

## 🧭 Migração

Ao tocar em recibo antigo desta pasta:

1. 🧿 medir estado e referências;
2. 🔎 descobrir se é vivo, histórico real ou sombra;
3. 🔄 localizar o dono atual;
4. 🫀 manter nó vivo com nome estável;
5. 🏷️ colocar tempo/estado nas propriedades;
6. 🔗 conectar `tags`, `related` e `links`;
7. 🎨 reconciliar emojis com o registry atual;
8. 🧹 remover da pasta viva sombra datada sem consumidor, preservando o histórico no Git;
9. 🚫 não criar família `v1`, `v2`, `v3`, `FINAL`, `NOVO` ou `COPY` para o mesmo assunto.