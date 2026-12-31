# Commander MCP próprio — receitas operacionais C13

**Fonte e corte de referência:** 31/12/2026. Repositório comercial [CentralDarkDesktopCommanderMCP](https://github.com/ServerVpss/CentralDarkDesktopCommanderMCP); [manifesto nativo](https://github.com/ServerVpss/CentralDarkDesktopCommanderMCP/blob/main/src/commander-tool-manifest.json), blob observado `1c3796613b64bb001bfdb34d44586316fe9235f6`; [transporte público](https://github.com/ServerVpss/CentralDarkDesktopCommanderMCP/blob/main/src/mcp-public-transport.ts); [servidor e descrições](https://github.com/ServerVpss/CentralDarkDesktopCommanderMCP/blob/main/src/server.ts); [checkpoint comercial](https://github.com/ServerVpss/CentralDarkDesktopCommanderMCP/blob/main/checkpoint/README.md). Core MAIN observado `7a2bceb3a98afcb24ca7ec25ef9a42ea72c5838e`. Revalidar catálogo vivo, owner e autorização quando houver mudança. Não fixar identificadores efêmeros.

O catálogo deste documento foi confrontado com os 24 descritores do conector ativo no ChatGPT e com as políticas do manifesto. A projeção pública não recebe campos internos de autoridade, como `origin`. O JSON anexo é uma referência de entradas públicas e exemplos, não um manifesto de produção nem uma lista de permissões concedidas. As restrições reais do backend, do dispositivo e do cliente vencem este guia.

## Índice

1. Entrada, seleção e recibos
2. Configuração e auditoria (4)
3. Arquivos e diretórios (9)
4. Pesquisa paginada (4)
5. Terminal e processos (7)
6. Receitas repetíveis e testes de efeito
7. Sessão, falhas e integração visual
8. Evidências e limites

## 1. Entrada, seleção e recibos

1. Identificar objetivo, operação, dispositivo já autorizado, caminho/controle alvo, owner e último estado bom. Para trabalho CentralDark, BOOT → LEIA → checkpoint existente; não repetir inventário se o fingerprint permanece válido. O conector próprio é a rota remota preferencial. Uma pergunta não autoriza mutação.
2. Escolher a ferramenta mais específica do catálogo vivo. Consultar o esquema atual (tipos, campos e limites) antes de executar; preencher apenas campos públicos necessários. Os exemplos usam `ROOT` para a raiz autorizada resolvida em tempo real, `FIXTURE` para arquivo descartável, `SEARCH_ID` e `PID` para valores retornados na sessão atual. Substituir os marcadores, nunca enviá-los literalmente como alvo real. JSON com caminho Windows usa barras invertidas escapadas.
3. Aplicar o grant, a aprovação nativa da ação quando exigida e as guardas de escopo. `grant` na tabela significa que a política do manifesto exige concessão válida, não que o usuário já autorizou todo efeito. `approval` significa aprovação específica adicional. O frontend ou cliente pode exigir confirmação adicional. Para efeitos de escrita e comando, ler T0, verificar owner/escritor, preparar menor delta reversível e usar a autorização exata. Não automatizar confirmação humana.
4. Fazer a chamada uma vez; guardar resultado, `call_id`/recibo e identidade da operação quando fornecidos. Resposta `isError`, transporte HTTP ou ausência de recibo não é prova de efeito; não reexecutar automaticamente mutação. Conferir T1 por leitura independente, PID/resultado, existência/hash de arquivo, ou recibo nativo. Para consulta, conferir conteúdo e paginação/omissões.
5. Encerrar somente o recurso temporário da própria operação, quando autorizado; nunca encerrar sessão, busca, processo ou cursor de terceiro. Conservar RASTRO e próximo cursor sem gravar segredos, tokens, conteúdo privado desnecessário ou dumps de configuração.

**Seleção rápida:** listar = `list_directory`/`list_processes`/`list_sessions`; ler = `read_file`/`read_multiple_files`; localizar = `start_search` → `get_more_search_results`; editar = `edit_block`; escrever = `write_file`; comando = `start_process` → `read_process_output`; inspecionar uso = `get_usage_stats`/`get_recent_tool_calls`. Não usar shell para substituir uma ferramenta recusada ou para acesso visual que exige aprovação própria.

## 2. Configuração e auditoria — 4

| Ferramenta | Entradas públicas | Método e verificação |
|---|---|---|
| `get_config` | `{}` | Consultar antes de depender de limites, shell ou raiz permitida. Ler só campos pertinentes; saída redigida conforme política. Não expor segredos. |
| `set_config_value` | `key`, `value` (string, número, booleano, lista de strings ou null) | Aprovação específica; ler valor anterior, alterar só a chave autorizada e reler. Não ampliar diretórios permitidos, permissões, bloqueios, telemetria ou política remota para resolver recusa. Em teste usar chave inofensiva admitida, preservar e restaurar sob autorização. |
| `get_usage_stats` | `{}` | Obter estatística do chamador; distinguir métricas agregadas de provas de efeito. Não atribuir contagens a outros dispositivos/contas. |
| `get_recent_tool_calls` | `maxResults?` (1–1000, padrão 50), `toolName?`, `since?` (data/hora ISO 8601) | Filtrar janela e ferramenta; recuperar recibo sanitizado em erro/incerteza. Não copiar argumentos, tokens ou conteúdo de terceiros. |

## 3. Arquivos e diretórios — 9

| Ferramenta | Entradas públicas | Método e verificação |
|---|---|---|
| `list_directory` | `path`, `depth?` (padrão 2) | Listar raiz autorizada, preferir depth 1, ampliar só se necessário. Não seguir caminhos fora do escopo. |
| `get_file_info` | `path` | Conferir tipo, tamanho e demais metadados retornados; não inferir hash/versão se a ferramenta não os devolve. |
| `read_file` | `path`, `isUrl?` (false), `offset?` (0), `length?` (1000), `sheet?`, `range?`, `options?` | Leitura local: `offset` 0-based, negativo = últimas N linhas; respeitar limite efetivo da configuração e paginação. URL só quando solicitada, autorizada e admitida pelo guard de rede. PDF pode devolver texto/imagens; não prometer fidelidade visual sem inspeção. |
| `read_multiple_files` | `paths` (lista de strings) | Usar lote pequeno de caminhos explícitos e autorizados. Conferir retorno individual, separar ausências/falhas; não marcar lote inteiro como PASS por uma leitura. |
| `create_directory` | `path` | Usar só alvo autorizado e ausente, conferir pai e existência depois. Grant de escrita não equivale a autorização de qualquer pasta. |
| `write_file` | `path`, `content`, `mode?` (`rewrite`/`append`, padrão rewrite) | Backup/fixture, leitura T0, operação aprovada, leitura T1. Conferir `fileWriteLineLimit` efetivo (relatado 50 no teste C13). Em lote maior, aplicar sequência autorizada, verificar cada trecho e evitar append repetido após timeout. |
| `edit_block` | `file_path`, `old_string?`, `new_string?`, `expected_replacements?` (1), `range?`, `content?`, `options?` | Texto: trecho antigo exato com contexto suficiente, esperado 1; releitura e diff. Planilha: range no formato `SheetName!A1:C10` e conteúdo 2D; confirmar célula/aba, preservar fórmulas não envolvidas. Não combinar modos ou editar ocorrência ambígua. |
| `move_file` | `source`, `destination` | Conferir ambas as rotas e colisão antes da ação aprovada; depois provar origem ausente e destino presente/íntegro. Não sobrescrever por suposição. |
| `write_pdf` | `path`, `content` (Markdown ou lista de operações), `outputPath?`, `options?` | Para criar, fornecer destino novo explícito conforme descrição operacional; para modificar, usar `outputPath` diferente do original. Operações `insert` com `pageIndex`, `markdown?` ou `sourcePdfPath?`, `pdfOptions?`; `delete` com `pageIndexes`. Conferir convenção de índices na documentação viva antes de alterar página. Preservar fonte, renderizar/inspecionar resultado e confirmar páginas e conteúdo. |

## 4. Pesquisa paginada — 4

| Ferramenta | Entradas públicas | Método e verificação |
|---|---|---|
| `start_search` | `path`, `pattern`, `searchType?` (`files`/`content`), `filePattern?`, `ignoreCase?`, `maxResults?`, `includeHidden?`, `contextLines?`, `timeout_ms?`, `earlyTermination?`, `literalSearch?` | Definir raiz, tipo, filtro e limite; começar restrito. Para texto literal, usar `literalSearch:true` quando adequado. Não procurar credenciais nem incluir ocultos sem necessidade/autorização. Guardar `sessionId` retornado. |
| `get_more_search_results` | `sessionId`, `offset?` (0), `length?` (100, mínimo 1) | Ler páginas pelo índice real da busca. Offset positivo = início 0-based; negativo = últimos N resultados, length ignorado conforme descrição. Avançar pela quantidade efetivamente devolvida; distinguir busca ainda ativa de fim. |
| `list_searches` | `{}` | Consultar somente buscas próprias; recuperar sessão depois de reconexão, conferir propriedade. |
| `stop_search` | `sessionId` | Interromper exclusivamente a busca própria, quando autorizado e necessário. Conferir estado final com `list_searches` ou retorno nativo. É controle com efeito, não consulta. |

## 5. Terminal e processos — 7

| Ferramenta | Entradas públicas | Método e verificação |
|---|---|---|
| `list_processes` | `{}` | Inventário do dispositivo autorizado. PID é efêmero; se ação depender de identidade, reconfirmar antes. Informar contagem e omissões reais. |
| `list_sessions` | `{}` | Listar sessões de terminal próprias. Diferenciar PID do sistema e sessão gerenciada; não presumir propriedade a partir de nome. |
| `start_process` | `command`, `timeout_ms`, `shell?`, `verbose_timing?` | Comando mínimo aprovado, ambiente/shell permitido, efeito e destino explícitos. Guardar PID/status/saída. Usar fixture inofensiva em teste, sem lançar comando oculto, persistente ou fora da política. Timeout não prova que o processo não iniciou. |
| `read_process_output` | `pid`, `timeout_ms?`, `offset?`, `length?`, `verbose_timing?` | PID próprio retornado. `offset:0` lê saída nova, positivo lê posição absoluta, negativo lê cauda. Conferir estado/exit code se devolvido, não usar ausência de nova linha como prova de conclusão. |
| `interact_with_process` | `pid`, `input`, `timeout_ms?`, `wait_for_prompt?`, `verbose_timing?` | Entrada aprovada em processo próprio; conferir prompt e estado. Enviar uma vez, ler retorno, não repetir por timeout. Não usar console para escapar de políticas. |
| `force_terminate` | `pid` | Aprovação específica para terminar sessão gerenciada própria quando não houver encerramento normal adequado; verificar estado e ausência da sessão. Não atuar em sessão alheia. |
| `kill_process` | `pid` | Ação crítica no processo do dispositivo. Exigir PID positivo, identidade viva e impacto conhecido, aprovação específica; provar ausência do PID original. Não matar sistema, serviços ou aplicações de terceiros por rotina. |

## 6. Receitas repetíveis e testes de efeito

Use os exemplos estruturados em `commander-mcp-catalog.json`; eles são exemplos não executados, com caminhos/PIDs de fixture. Não executar todas as ferramentas por ritual nem produzir escrita real para testar um catálogo. As sequências abaixo mantêm dependências e distinguem leitura, efeito e contraprova.

- **Inspeção rápida do repositório:** `get_config` se limites desconhecidos → `list_directory` depth 1 → `get_file_info` se necessário → `read_file` em trechos ou `read_multiple_files` em lote restrito. Preservar diretório identificado e o último cursor de leitura. Se só a lista de processos foi pedida, executar uma única `list_processes`.
- **Busca de código/log:** resolver raiz → `start_search` literal/com filtro → salvar `sessionId` → `get_more_search_results` com offset real → ler apenas arquivos/linhas relevantes → `stop_search` quando necessário/permitido → `list_searches` para conferir cleanup. Não reiniciar busca a cada página.
- **Edição pontual:** T0 por `read_file`, conferir owner/estado e trecho único → `edit_block` com `expected_replacements:1` após autorização → T1 por `read_file` e diff da região. Se houver dúvida sobre efeito, consultar histórico/recibo antes de qualquer repetição.
- **Fixture de arquivos:** raiz descartável previamente autorizada → confirmar ausência → `create_directory` → `write_file` conteúdo sintético curto → `read_file` ou `read_multiple_files` → `edit_block` e releitura → `move_file` e verificação de ambas as rotas, quando cada ação estiver aprovada. PDF em arquivo descartável e saída distinta. Remover somente fixtures se e quando a limpeza específica for autorizada; o catálogo não expõe ferramenta dedicada de delete.
- **Comando isolado:** `start_process` de um comando inofensivo admitido (por exemplo `echo CD_MCP_FIXTURE` em shell permitido) → guardar PID → `read_process_output` se necessário → conferir marcador e término. Sessão interativa só quando requerida: `list_sessions`, `interact_with_process` após autorização do input, readback, encerramento normal; `force_terminate` só se necessário e aprovado. Não usar `kill_process` por conveniência; teste separado em PID descartável identificado.
- **Configuração:** `get_config` → alteração de chave permitida de baixo impacto aprovada → `get_config` → restauração aprovada quando aplicável → leitura final. Nenhum ajuste de segurança, escopo ou telemetria por rotina; usar verificação offline quando não houver fixture/configuração isolada.
- **Auditoria/contraprova:** `get_recent_tool_calls` com ferramenta e janela curta → correlacionar recibo, identidade e status, sem expor dados → conferir efeito por leitura específica. `get_usage_stats` serve como evidência complementar. Se houver execução incerta, recuperar somente o recibo/efeito, não repetir a mutação.

Paralelizar leituras independentes apenas quando a sessão estiver estável e a política admitir; se houver conflito OAuth, serializar. Usar ONE_WRITER por escopo e não disputar o DOT/HERMES. Não confundir chamada iniciada com concluída, sintético local com remoto, operação com contraprova ou documentação com implantação.

## 7. Sessão, falhas e integração visual

| Sintoma | Recuperação mínima autorizada |
|---|---|
| `OAuthRefreshConflict` / 409 antes de invocar | Evitar chamadas simultâneas durante renovação, deixar o fluxo OAuth nativo reconciliar. Uma consulta isolada pode ser repetida se ainda autorizada. Para mutação, exigir ausência de efeito confirmada antes de repetir. |
| `session_limit_reached` | Recuperar estado/recibo da sessão e verificar a política de gerenciamento do backend; não abrir sessões em rajada ou desconectar sessão alheia. |
| `insufficient_scope`, 401, 403, autorização expirada/revogada | Conferir mesma conta/dispositivo e ferramenta. Usar somente o cartão oficial para a autorização exata, quando necessário. Não usar outra conta, token, shell ou rota para contornar negativa. Vínculo permanente não é acesso perpétuo. |
| Timeout/resultado indisponível depois da reserva | Consultar recibo/efeito existente. C13.3 conserva a identidade exata da reserva durante renovação; C13.4 cancela apenas reserva não reivindicada. Não reenviar chamada de efeito incerto. |
| Metadados de protocolo recusados | Usar descritores públicos atuais; não fornecer `origin` ou outras alegações internas de autoridade. Não editar schema/ACL para executar operação negada. |
| Aprovação de janela expirada | Aprovar o cartão correto quando o usuário desejar a ação. Não é novo pareamento. Não simular clique de autorização nem usar terminal para evitar a aprovação. |
| Erro 5 / CUA daemon ativo | Aplicar receita local da skill e o owner visual; conferir contexto interativo autorizado. Não elevar permanentemente, alterar ACL/UAC ou substituir driver. |

**Visual:** as ferramentas `list_monitors`, `list_windows`, `get_window_state`, `capture_window`, `set_halo_state`, `move_agent_cursor` e `interact_with_window` foram propostas, não estão anunciadas no catálogo remoto verificado. O aplicativo já possui `halo_focus.rs`, `ragnarok_cursor.rs`, `lib.rs`, `session_vault.rs` e `remote_tool_policy.rs`. Usar as receitas Halo/CUA/monitores existentes somente na superfície autorizada, sem converter hipótese de integração em ferramenta disponível. O futuro encaixe deve preservar o mesmo app, transporte, vínculo, fila, autorização exata e provas; nenhum motor novo. O SVG do olho dourado permanece a identidade da skill; não redesenhar nem trocar por ícone genérico.

## 8. Evidências e limites

- **Catálogo:** 26 definições estáticas; 25 locais padrão; 24 remotas. `notepad_search_context` é opt-in local; `give_feedback_to_desktop_commander` requer consentimento e permanece fora da superfície remota. Não criar ferramentas artificiais só para completar a contagem.
- **Checkpoint comercial C13.2/C13.3:** 11 retornos reais — `get_config`, `get_file_info`, `get_recent_tool_calls`, `get_usage_stats`, `list_directory`, `list_processes`, `list_searches`, `list_sessions`, `read_file`, `read_multiple_files`, `write_file` (fixture com autorização pontual e verificação local). C13.4 registra reparo de busca/rg e continuidade da autorização. No relatório do CHEFE/DOT às 07h28 Bahia em 31/12, `start_search` e `get_more_search_results` também passaram: 13 relatadas. O relatório não substitui os recibos individuais; não há declaração de 24/24 remotas neste pacote.
- **Provas distintas:** o checkpoint do Core relata 24 efeitos sintéticos em bancada e 24 políticas/grants após autorização, mas não equivalem a 24 chamadas do ChatGPT comum. Nesta conversa, `list_processes` retornou 434 processos, zero omitidos (recibo `5fa7dcb7-bc38-47bf-9e90-579ffecb4365`); `read_file` retornou 12 linhas de `package.json` após o ajuste, sem novo pareamento solicitado. Também foram observadas recusas e conflito de OAuth; preservar essa história.
- **Este pacote:** referência documental e verificadores offline; nenhum novo teste de escrita/comando foi disparado durante sua preparação. Os casos restantes exigem a operação aprovada, efeito, contraprova, recusa correta e replay sem duplicação quando aplicável. Preservar checkpoint de produto e registrar novo resultado no owner existente, não em uma segunda memória.
