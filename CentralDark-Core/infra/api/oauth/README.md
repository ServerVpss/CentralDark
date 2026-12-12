# OAuth

Owner: [index.js](../../../apps/modulos/mcp/src/index.js) e [oauth.js](../../../apps/modulos/mcp/src/oauth.js). Contrato e provas: [API-CENTRALDARK.md](../../../docs/DOMINIOS/API-CENTRALDARK.md).

Rotas encaminhadas: `/.well-known/oauth-authorization-server`, `/.well-known/oauth-protected-resource`, `/authorize`, `/register`, `/token`. Preservar métodos existentes, PKCE, consentimento, escopo e callback. A sessão autenticada com escopo `mcp` não concede catálogo administrativo por si só.
