# MCP

Owner: [servidor MCP](../../../apps/modulos/mcp/src/index.js). Roteamento atual: [Traefik](../../easypanel/traefik/centraldark-api.yaml). Deploy: [Compose existente](../../easypanel/mcp/docker-compose.yml).

Publicação atual: `/api/mcp`, `/mcp/health`, `/api/mcp-info`. A API de ferramentas usa JSON-RPC e autorização por sessão. A resposta HTTP 401 anônima é esperada. Catálogo, status, skills, telemetria e rotas administrativas internas permanecem no servidor existente; não confundir declarações no código com exposição pública. O escopo `admin` exige consentimento legítimo e papel validado. As 164 ferramentas declaradas pelo runtime não equivalem a 164 rotas HTTP.

## One Heart — health por famílias

Owner: [health-families.js](../../../apps/modulos/mcp/src/health-families.js), registrado no [mesmo servidor MCP](../../../apps/modulos/mcp/src/index.js). Contrato `centraldark.health-families.v1`, sem novo relógio ou execução de ferramentas. Reutiliza as respostas HTTP dos owners existentes e consolida solicitações simultâneas. `GET /api/health` é a projeção única candidata no domínio oficial; `/health`, `/mcp/health`, `/health/deep` e `/heartbeat` preservam seus contratos. Não chamar o heartbeat mutante como se fosse sensor de leitura.

| Família | Adaptador | Prova DEV 06/12/2026 |
| --- | --- | --- |
| mcp | MCP loopback /health | HTTP 200, serviço mcp-centraldark |
| hermex | Hermex /api/health interno | HTTP 200 |
| hermes_gateway | Gateway /health interno | HTTP 200, plataforma hermes-agent |

Compatibilidade: `ok`, `version`, `displayVersion`, `commit` e `auth_required` no topo continuam representando o contrato Hermes Desktop. `families` registra os resultados independentes; `aggregateStatus` é a projeção dos adaptadores medidos, não saúde global. HTML, JSON de outro owner e falha de conexão não são prova. Sem dados brutos, credenciais, comandos ou rotas internas na resposta. Dispositivos, Commander Casa e Broadcast ainda precisam de adaptadores vinculados às fontes existentes; não inferir seu estado a partir de HTTP 200 do MCP.

Prova: cinco testes de regressão em Docker isolado, mais GET real `127.0.0.1:9102/api/health`, schema validado, três famílias HTTP 200 (correlation 37885cef-1941-43a5-bc63-c4cc26044e99). Primeiro reload watch não confirmou a rota, rollback restaurado; ativação pelo restart do mesmo DEV passou. Publicação no domínio oficial ainda pendente; configuração Traefik candidata usa o mesmo serviço e prioridade da rota MCP, restrita a GET/HEAD. Próximo: promover apenas o delta, ler de volta o endpoint público e adaptar o Halo a `families.mcp`, sem alterar o pareamento.
