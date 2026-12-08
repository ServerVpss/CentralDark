# API — índice setorial da infraestrutura

Domínio oficial: `https://api.centralldark.com`. A API do cliente MCP também utiliza `https://mcp.centralldark.com`. Este índice aponta para os contratos e owners existentes, sem criar outro servidor nem duplicar implementações. A política e o catálogo detalhado continuam no [owner da API](../../docs/DOMINIOS/API-CENTRALDARK.md) e em [API-ROTAS-PUBLICAS.md](../../docs/ARQUITETURA/API-ROTAS-PUBLICAS.md).

| Setor | Estado da publicação medida em 29/11/2026 |
| --- | --- |
| [mcp](mcp/README.md) | Router positivo; saúde e descoberta verificadas, execução depende da autorização |
| [oauth](oauth/README.md) | Router positivo; escopo administrativo da sessão do conector pendente |
| [device](device/README.md) | Router positivo seletivo; pareamento não implica execução remota |
| [hermes](hermes/README.md) | Motor interno; integração HTTP declarada |
| [webhooks](webhooks/README.md) | Receptor interno; publicação e assinatura pendentes |
| [gateway](gateway/README.md) | Candidato de consolidação |
| [hub](hub/README.md) | Candidato de consolidação |
| [memoria](memoria/README.md) | Contrato documentado; publicação não comprovada |
| [whatsapp](whatsapp/README.md) | Catálogo documentado; publicação não comprovada |
| [telemetria](telemetria/README.md) | Declarada no backend; publicação não comprovada |

O arquivo [Traefik](../easypanel/traefik/centraldark-api.yaml) é a evidência versionada da publicação atual de 15 caminhos; não incluir novas rotas no router sem o teste e a autorização aplicáveis. Rotas administrativas e de observabilidade pertencentes ao MCP ficam no setor MCP, sem abrir uma categoria lateral duplicada.
