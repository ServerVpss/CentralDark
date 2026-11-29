# Hermes

Owner do motor: [receita de build Docker](../../../../Dockerfile) e [gateway nativo](../../../../gateway/). A integração declarada `POST /integrations/hermes/events` pertence ao [servidor MCP](../../../apps/modulos/mcp/src/index.js), não implica rota pública no domínio oficial. Motor e esteira têm responsabilidades distintas. O [inventário EasyPanel](../../easypanel/README.md) registra o motor ativo e a lacuna de proveniência. Não publicar listeners internos nem criar um motor concorrente.

## Contrato nativo reutilizado — Contabo, 29/11/2026

- Motor ativo observado: `centraldark_centraldark-agent`, API HTTP :8642 na rede interna do EasyPanel. O MCP alcançou `http://centraldark_centraldark-agent:8642/health` com HTTP 200. `/v1/models` e `/v1/capabilities` anônimos: HTTP 401; autenticados a partir do contêiner MCP: HTTP 200, capacidade Runs anunciada. A prova usou credencial de serviço existente apenas em memória dos processos, sem persistência adicional ou exposição de valor.
- A2A :9900: loopback, Agent Card HTTP 200, 32 skills declaradas. Não alargar seu bind para integrar Runs. Webhook :8644 e Dashboard :9119 fechados na medição.
- Contrato nativo: [API server](../../../../website/docs/user-guide/features/api-server.md), [Runs](../../../../gateway/platforms/api_server_runs.py). HTTP 202 significa admissão, nunca efeito; idempotência nativa tem janela de retenção de 24h após a última atualização, não garantia eterna.
- Owner reaproveitado: [hermes_delegar_tarefa.js](../../../apps/modulos/mcp/src/tools/core/hermes_delegar_tarefa.js), registrado no dispatcher `mcp_admin_call`. Mantém o nome; substitui o método A2A legado `tasks/create` pela API nativa. Chamadas diretas MCP continuam independentes de inferência.

### Catálogo e vínculo

| Ação | Contrato | Estado |
| --- | --- | --- |
| `status` | GET /health e /v1/capabilities | Leitura autenticada; não cria run |
| `delegar` | POST /v1/runs | Mutante; classificada no manifesto existente como em revisão, sem aprovação automática |
| `consultar` | GET /v1/runs/:run_id | Recibo autenticado e vinculado ao solicitante; estado não equivale a efeito |

Bindings de serviço no MCP, ainda não persistidos na medição: `CENTRALDARK_HERMES_API_URL=http://centraldark_centraldark-agent:8642` e `CENTRALDARK_HERMES_API_KEY` (referência privada à credencial nativa do Hermes; nunca inserir valor no repositório). O adapter aceita apenas origem interna conhecida, sem redirects ou URLs fornecidas por cliente. Recibos são assinados pelo serviço e deixam de validar após rotação da chave. O identificador estável é obrigatório para delegação; dados do cliente não concedem novas permissões nem callbacks externos.

Testes: [hermes-native.test.mjs](../../../apps/modulos/mcp/tests/hermes-native.test.mjs), 8/8 fonte e 8/8 artefato dist em bancada isolada na Casa com dependências existentes. Nenhum run real foi admitido por esse adapter. `delegar` permanece sujeita ao [manifesto-destrutivas.json](../../../apps/modulos/mcp/manifesto-destrutivas.json); não chamar diretamente o handler para contornar o dispatcher. Não publicar 8642/9900 no Traefik, não criar outro motor ou fila. Próximo passo: vínculo privado persistente e microdeploy do MCP autorizado, validar OAuth/admin e leitura do catálogo, comprovar efeito delimitado antes de liberar a ação mutante.
