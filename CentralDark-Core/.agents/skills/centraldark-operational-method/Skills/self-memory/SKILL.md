---
name: centraldark-self-memory
description: "Metodo 34/40 do META-RSI: Guardar aprendizado no owner. Unicamente na Skill Mae e no Hermes existente."
owner: centraldark-operational-method/Skills/meta-rsi
status: OPERATIONAL_CONTRACT
---

# 34/40 Self-Memory

**Grupo:** aprendizado-evolucao. **Papel operacional:** Guardar aprendizado no owner.

**Entrada:** receipt e fonte; INTENT_PARENT, CURRENT, SOURCE_SHA e autorizacao vigente.

**Acao:** observar a fonte real; executar a avaliacao Self-Memory no escopo vigente; produzir referencia persistente; conferir prova e contraprova; registrar NEXT_CURSOR. Se nao couber mutacao material, avaliar e registrar NOOP_JUSTIFIED.

**Saida:** referencia persistente, fonte, escopo, evidencia, status PASS/PARTIAL/FAIL/UNKNOWN e receipt.

**Gates:** metodo documental nao prova runtime; UNKNOWN nao equivale a PASS; sem segundo agente, nova memoria ou autoelevacao de permissao.

**Memoria nativa Hermes na Casa — prova delimitada (22/12/2026):** o owner tecnico e o [guia da memoria](../../../../../../website/docs/user-guide/features/memory.md). No perfil ativo da Casa, `hermes config get` retornou `true` para `memory.memory_enabled`, `true` para `memory.user_profile_enabled`, `false` para `memory.write_approval` e `true` para `auxiliary.background_review.enabled`. A ferramenta nativa `memory` gravou e consolidou uma preferencia em `USER.md`; a leitura posterior de `USER.md` confirmou o conteudo. `MEMORY.md` foi lido, mas nao recebeu escrita nesse teste. Os dois arquivos permanecem locais ao perfil, fora do Git. O valor `write_approval=false` e **configuracao testada na Casa**, nao uma proposta de alteracao global: o [guia](../../../../../../website/docs/user-guide/features/memory.md#controlling-memory-writes-write_approval) e `hermes_cli/config_defaults.py` ja o declaram padrao; revisar a politica vigente antes de qualquer mudanca futura. A revisao em segundo plano ainda nao foi observada gravando de forma independente, nem a injecao do conteudo numa sessao nova foi testada. `CONFIG=PASS | ESCRITA_USER=PASS | RELEITURA_USER=PASS | NOVA_SESSAO=PENDENTE | REVISAO_BACKGROUND=PENDENTE`. Nao promover esses dois ultimos por configuracao ou por escrita no turno principal.

**Vinculo:** Skill Mae ../../SKILL.md; META-RSI ../meta-rsi/SKILL.md; Kimetsu ../kimetsu-brainstorm/SKILL.md.
