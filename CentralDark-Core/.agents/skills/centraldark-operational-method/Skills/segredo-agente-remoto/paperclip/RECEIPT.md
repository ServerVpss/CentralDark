# Receipt — setor Paperclip (2026-12-08)

Base CentralDark `392667db9f1d4f1ea2c6c2413d655891044853b9`; BOOT `1685142f42fe41ae5371f1f7ee62da75089a427e`, LEIA `3b5ec5ebe78dc219317755d4d4db1f72fd5d00f4`. Upstream Paperclip e blobs fixados em `catalog.json`.

Observações anteriores (interface real, não teste deste novo executor): Connectors, Search connectors, Connect your own tool, Connect, Connect your own MCP server, MCP server URL, Continue, Check link. `InvokePattern` não suportado pelo botão Connect; clique virtual Cua background abriu o wizard. `SetValue` teve readback inicialmente atrasado; nova leitura confirmou o endereço sem repetir escrita. Check link retornou `Paperclip is temporarily unavailable`; tela de autenticação não abriu. Halo voltou a idle e sessões Cua foram encerradas. Casa e Hermes apresentaram os mesmos quatro hashes da base canônica antes deste delta. Não inferir backend saudável a partir da página.

## Prova do executor candidato na Casa

- Baseline: Casa e Hermes 4/4 arquivos idênticos à base canônica. Backups completos separados, cada um com 4/4 hashes conferidos; nenhuma sobrescrita de destino ativo nesta etapa.
- Validação: catálogo 6/6 testes offline; parser PowerShell Windows PASS; plano de três passos aceito; `connectors.mcp.check` sem autorização explicitamente rejeitado.
- Inventário vivo: rota `/apps`, 176 controles expostos, `truncated=false`, 3646 ms. Controles incluem estados visível/desabilitado e contexto; não inclui elementos ainda não montados.
- Execução real: `connectors.search` → `connectors.custom.open` → `connectors.custom.mcp` → `connectors.mcp.url` → `connectors.mcp.continue`. Resultado `READBACK_OK`, 5/5 ações com despacho único e pós-condição comprovada (dois VALUE_READBACK e três POSTCONDITION_READBACK); duração do executor 32538 ms, processo exit 0 em 34,30 s. A URL oficial foi preenchida e o wizard chegou à etapa Check link. Não acionou Check link, não concedeu OAuth, não criou credenciais, não mudou orçamento ou ferramentas da empresa.
- Cleanup: `OWN_SESSION_AND_HALO_STATE_CLEAN`, Halo voltou a idle e sessão Cua própria encerrada; contagem independente dos overlays e aceite visual humano não medidos. Uma única sessão Halo/Cua por lote.

**Limites:** catálogo upstream não equivale à versão instalada; todos os controles vivos foram listados no documento observado, não em todas as páginas. Sem medição comparativa controlada, não declarar percentual de ganho de latência. `TEST_EXECUTOR=PASS` para este lote, não para todas as operações. Publicação e sincronização devem ser conferidas separadamente; `NEXT_CURSOR=CANONICAL_PROMOTION_AND_SCOPED_SYNC`.

## FAST_FILTER_50MS — padrao aprovado pelo CHEFE (08/12/2026)

Rastro de medicao: [PR #2266, recibo da demonstracao](https://github.com/ServerVpss/CentralDark/pull/2266#issuecomment-7523188375). A escolha de 50 ms e uma preferencia operacional explicita; a comparacao de 50 e 100 ms nao demonstrou ganho material isolado. O ganho de busca vem do filtro nativo UIA, preservando tipo, nome, ancestral, visibilidade, enabled, janela, origem, workspace, hit-test, writer, despacho unico e readback. Prefixos continuam abrangendo todos os roles expostos. `List` preserva inventario integral. Novo ID `settings.back` recupera a navegacao do menu Settings sem chute de coordenadas. Nao foi adotado `run_steps` nem removida verificacao para acelerar.

- Baseline candidato da PR #2266: `5c2dd881c0408009f35d780d94a07651874bb0e4`; backup integral 9/9 conferido na Casa antes do delta. Base ativa Casa/Hermes preservada (backup 4/4 anterior). Delta do runtime transferido e conferido 3/3 SHA-256.
- Executor candidato SHA-256 `40497972d30602dfabaf399a833d7a8af7f57ae976a4620b51ee8180d4c2c4e1`. Testes offline 9/9, parser Windows PASS, plano com settings.back aceito, Check link sem autorizacao rejeitado. Listagem real: 174 controles, sem truncamento.
- Lote de navegacao: Tasks, Settings, Adapters, Back to app, Connectors. `FAST_FILTER_50MS`, `poll_ms=50`, 5/5 despachos e POSTCONDITION_READBACK; 27195 ms total; exit 0. Etapas 4983/4770/4372/4267/4975 ms.
- Lote de formulario: Search, custom.open, custom.mcp, URL, Continue, Back. `FAST_FILTER_50MS`, `poll_ms=50`, 6/6 despachos, dois VALUE_READBACK e quatro POSTCONDITION_READBACK; 29831 ms total; exit 0. Etapas 2912/5791/4991/2725/4619/4910 ms.
- Ambos os lotes: `OWN_SESSION_AND_HALO_STATE_CLEAN`. Total 11/11 efeitos no escopo testado, 57026 ms. Sem Check link, OAuth ou alteracao de contas/permissoes. Aceite da preferencia pelo CHEFE nao certifica pixels/overlays nem todas as operacoes do catalogo. O polling de 50 ms nao significa cliques a cada 50 ms.

`NEXT_CURSOR=GATES_SAME_HEAD_MAIN_AND_SCOPED_SYNC`. Runtime ativo e MAIN devem ser comprovados separadamente; nao confundir candidato validado com publicacao.
