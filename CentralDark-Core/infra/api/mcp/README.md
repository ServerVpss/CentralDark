# MCP

Owner: [servidor MCP](../../../apps/modulos/mcp/src/index.js). Roteamento atual: [Traefik](../../easypanel/traefik/centraldark-api.yaml). Deploy: [Compose existente](../../easypanel/mcp/docker-compose.yml).

Publicação atual: `/api/mcp`, `/mcp/health`, `/api/mcp-info`. A API de ferramentas usa JSON-RPC e autorização por sessão. A resposta HTTP 401 anônima é esperada. Catálogo, status, skills, telemetria e rotas administrativas internas permanecem no servidor existente; não confundir declarações no código com exposição pública. O escopo `admin` exige consentimento legítimo e papel validado. As 164 ferramentas declaradas pelo runtime não equivalem a 164 rotas HTTP.
