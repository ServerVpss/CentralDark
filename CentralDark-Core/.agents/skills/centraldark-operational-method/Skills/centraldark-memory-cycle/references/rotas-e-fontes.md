# Rotas, mecanismos e fontes

## Terminologia e limites

O vocabulário MEMORY, DREAMING, CONTEXT RETRIEVAL, MEMORY REVIEW e ZERO REGRESSION foi escolhido pelo CHEFE para uso na metodologia CentralDark. É um vocabulário operacional, não uma especificação de APIs públicas universais. O ciclo é composto por etapas distintas, que podem ocorrer em momentos diferentes.

| Superfície / destino | Operação | Capacidade a descobrir no runtime | Limite |
|---|---|---|---|
| ChatGPT / memória pessoal | Solicitar registro/atualização | `bio.update` (rótulo informado na conversa) ou capacidade nativa equivalente | Solicitação não comprova consolidação, não é leitura nem API pública. |
| ChatGPT / contexto pessoal | Recuperação | `personal_context.search` (rótulo informado na conversa) ou capacidade nativa equivalente | Busca pertinente, não exportação completa nem garantia de cobertura. |
| ChatGPT | Consolidação | Memory / Dreaming, quando disponível | Sem API de disparo presumida; sem promessa de versão, periodicidade ou propagação entre contas. |
| CentralDark / ledger privado | Recuperação | `personal_context_search` | Proveniência/confiança/hash; não prova estado vivo. |
| CentralDark / ledger privado | Registro | `personal_context_remember` | Registro sanitizado; não promove regra à MAIN. |
| CentralDark / ledger privado | Integridade | `personal_context_stats` | Métricas do ledger; não prova que uma regra específica foi lida. |
| CentralDark / memória observacional | Preferências | `brain_query`, `brain_feedback`, `brain_apply_evidence`, se realmente disponíveis | Consultar tópico antes de registrar; respeitar owner brain-memory. |
| CentralDark / lembranças | Busca | `consultar_memoria_reserva` | Ler apenas o tema pertinente. |
| CentralDark / consolidação | Dream Review | owner `scripts/memory-linker/` | Código disponível não prova scheduler ativo. |
| CentralDark / canônico | Registrar regra/procedimento | Conector GitHub ou rota Git autorizada do owner | Preservar escritor único, proteção, escopo, testes e readback. |

Descobrir o nome qualificado e schema reais do conector no momento de uso. Os nomes acima são aliases de capacidade; não colar uma chamada literal a ferramentas ausentes. Não instalar serviços ou usar ferramentas alternativas para contornar recusa de segurança. Não copiar o registro para um segundo destino por conveniência. Se o usuário pedir memória pessoal no ChatGPT, não enviar para CentralDark sem autorização de destino.

### Exemplos de consultas autocontidas

- "Recupere a última decisão do CHEFE sobre identidade visual do CentralDark Bot, incluindo o que não pode mudar e a referência publicada, se disponível."
- "Recupere a preferência do CHEFE sobre Painel de Decisão Interativo; quais situações justificam seleção e confirmação?"
- "Localize a intenção, owner, último PASS e NEXT_CURSOR da missão X; não misture outra sessão nem presuma estado vivo."

### Ledger CentralDark (schema observado; verificar no runtime)

Para busca, preencher conforme schema real: `query`, `session_id`, `conversation_id`, `exclude_current_session`, `sources`, `memory_kinds`, `limit`, `max_context_chars`. Usar identificadores reais; se desconhecidos, seguir sentinela do owner (`UNKNOWN_SESSION` etc.) ou omitir se o schema permitir. Não fabricar sessão para obter diversidade. Usar `exclude_current_session` quando o alvo for outra sessão; desativar só para readback intencional no mesmo registro, se suportado. Não pressupor que lista vazia prova ausência.

Para registro, preencher conforme schema real: `source`, `channel`, `conversation_id`, `session_id`, `message_id`, `role`, `memory_kind`, `memory_key`, `content`, `tags`, `trust`, `confidence`, `retention_days`, `supersede_previous`. Origem e confiança precisam corresponder a prova. Aplicar retenção e privacidade do owner. `supersede_previous=false` por padrão; `true` apenas quando a correção realmente substituir a mesma chave, autorizada. Uma correção pode preservar histórico permitido; esquecimento/exclusão não segue a regra de retenção histórica. Não gravar credenciais, raciocínio privado ou texto bruto desnecessário.

Para readback, recuperar pela chave/termo exato, escopo e origem, comparar conteúdo/hash/identificador observado e guardar somente metadados necessários. Se ainda indisponível, `PENDING` (não regravar por reflexo). `personal_context_stats` complementa, mas não substitui readback individual.

### Brain Memory (preferências)

O owner existente pede `brain_query` pelo tópico estável antes de `brain_feedback`: `topic`, `signal` positivo/negativo, `principle`, `agent`, `scope`, `source`, `raw` se apropriado e sanitizado. `brain_apply_evidence`: `pref_id`, `artifact`, `result`, `agent`, `note`. Não inventar disponibilidade, preferências, artefatos, evidência nem ampliar o escopo. O skill owner documenta o CLI `o2b brain feedback` e `o2b brain apply-evidence` como fallback; só usar se instalado, autorizado e efetivamente vinculado à mesma memória.

## Fontes canônicas CentralDark

Recuperadas no GitHub em 30/12/2026; resolver a revisão atual antes de qualquer uso operacional. Os identificadores abaixo são blobs observados, não garantia de que permanecem CURRENT.

- [BOOT](https://github.com/ServerVpss/CentralDark/blob/main/CentralDark-Core/CENTRALDARK_AI_BOOT.yaml) — blob `240374de45674bece4b1381aa6ddad9384de6fae`; mapa de entrada e `memory_when_relevant`.
- [LEIA-ME-IA](https://github.com/ServerVpss/CentralDark/blob/main/CentralDark-Core/LEIA-ME-IA.md) — blob `63aa1df0330fd86c2a03febbd6879e63aa55f76c`; leitura da fonte, não confiança em memória como prova.
- [Brain Memory](https://github.com/ServerVpss/CentralDark/blob/main/CentralDark-Core/.agents/skills/brain-memory/SKILL.md) — blob `466b591a7e4355ca5b28fa93c8aeb31ef093c02b`; owner de preferências e evidência de aplicação.
- [LEMBRANCAS/README](https://github.com/ServerVpss/CentralDark/blob/main/CentralDark-Core/docs/CONSCIENCIA/LEMBRANCAS/README.md) — blob `ac4789e5fd6c5ca44a80be1e1cb58e9d753969a2`; Personal Context, Dream Review, privacidade e ferramentas.
- [RULES](https://github.com/ServerVpss/CentralDark/blob/main/CentralDark-Core/RULES.md) e [Skill Mãe](https://github.com/ServerVpss/CentralDark/blob/main/CentralDark-Core/.agents/skills/centraldark-operational-method/SKILL.md) — execução, reuso, testes e !EVOLVE.
- [APRENDIZADOS](https://github.com/ServerVpss/CentralDark/blob/main/CentralDark-Core/docs/CONSCIENCIA/APRENDIZADOS.md), [LEMBRANCAS](https://github.com/ServerVpss/CentralDark/blob/main/CentralDark-Core/docs/CONSCIENCIA/LEMBRANCAS/README.md) e [Design System — casca visual e motor preservado](https://github.com/ServerVpss/CentralDark/blob/main/CentralDark-Core/docs/CONSCIENCIA/ARQUITETURA/DESIGN-SISTEMA.md#centraldark-casca-visual-motor-preservado) — exemplos de owner, aprendizado e índice separados.
- Implementação documentada: `CentralDark-Core/apps/modulos/mcp/src/lib/personal-context-store.js`, `CentralDark-Core/apps/modulos/mcp/src/tools/cognitivo/cognitivo.js`, `CentralDark-Core/scripts/memory-linker/dream-review.mjs`, `dream-review-run.mjs`, `pattern-discovery.mjs`, `pattern-library.mjs`. Conferir caminhos e runtime CURRENT.

A memória do provedor é contexto auxiliar, o ledger privado é registro de contexto compartilhado entre adaptadores conectados, e o repositório canônico é fonte de regras publicadas. Não são intercambiáveis. A disponibilidade de memória em outro chat, modelo, agente ou conta depende da plataforma, permissões, integração e contexto efetivamente recuperado. Para controles ChatGPT, consultar a documentação atual no [Help Center](https://help.openai.com/) e a configuração de Personalização/Memória; não presumir nomes de telas legadas nem capacidade de apagar via ferramenta.
