---
title: "ESCOLA HERMES CASA"
date: 2026-08-27
tags: ["consciencia"]
updated: 2026-08-27
---

# Escola Hermes Casa — aprendizado local, ouro canônico

## Fonte da verdade

A Escola não é um segundo sistema. Ela usa os arquivos já existentes:

- laboratório local: `CASA-VAULT/20-INBOX-HERMES`;
- aprendizado canônico: `docs/CONSCIENCIA/APRENDIZADOS.md`;
- comportamento geral: `LEIA-ME-IA.md`, `AGENTS.md` e `.agents/skills/`.

## Fluxo

```text
Hermes aprende durante uma tarefa
→ cria candidato no Inbox local
→ remove informação privada
→ registra problema, regra, prova e teste
→ promove com scripts/casa/promover-aprendizado-hermes.ps1
→ atualiza APRENDIZADOS.md
→ commit/PR
→ CI e revisão
→ merge
→ Casa faz pull e Hermes recarrega
```

## Regra de promoção

Um candidato só entra no canônico quando tiver:

- `LESSON_ID` único;
- problema observado;
- aprendizado reutilizável;
- prova reproduzível;
- teste ou forma objetiva de validação;
- `PRIVADO=NAO`.

O promotor rejeita palavras e formatos típicos de segredo. Ele nunca lê `.env`, cookies, sessões, chaves ou arquivos fora do candidato informado.

## O que permanece local

- memória pessoal;
- conversa;
- rotina da Casa;
- anexos privados;
- descobertas ainda não provadas;
- candidatos marcados como privados.

## Resultado

A Casa ensina. O GitHub consolida o aprendizado aprovado. A disponibilidade na fonte canônica permite a herança, mas não comprova aplicação por nenhuma IA.

## Fiscalização da adoção

O Guardião da Memória, como fiscal independente dos executores, usa a [receita !EVOLVE da Skill Mãe](../../.agents/skills/centraldark-operational-method/references/AUTO-MELHORIA-COM-PROVA.md#evolve), o relógio e os rastros existentes. A Escola separa lição publicada, recuperação em bancada e adoção comprovada em operação. Cada consumidor é avaliado no próprio ambiente: versão da lição (ref/SHA), caso, horário da evidência, ação ou decisão observada e contraprova. Um recibo não aprova outro consumidor.

Sem prova suficiente, manter pendente com responsável e condição objetiva de retomada. Sem mudança material, não repetir alerta. Cristalizar somente o aprendizado validado no responsável existente; não criar outro painel, relógio ou memória.

---

## Conexões Rápidas

- [[00-LEIA-PRIMEIRO]] — portão de entrada
- [[MAPA-DO-CEREBRO]] — visão geral
- [[CONSCIENCIA]] — documento mestre
