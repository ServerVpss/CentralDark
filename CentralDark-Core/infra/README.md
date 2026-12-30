# Infraestrutura CentralDark

## CURRENT — 30/12/2026, Bahia — Admin único (migração em curso)

**Decisão CHEFE:** a CentralDark adapta-se ao Hermes nativo. Admin é a entrada única administrativa pretendida, sem cópia do Gateway. Caddy é o proxy do Admin; Traefik/EasyPanel permanece para os outros serviços. A cada mudança real de infraestrutura reconciliar no mesmo commit MAIN configuração, README do setor e da infra, dependências, documentos vigentes, checkpoint, aprendizados e lembranças; distinguir configuração publicada, runtime e prova. Nenhum componente, porta ou serviço adicional sem necessidade e autorização.

| Origem pública | Roteamento vivo | Destino |
| --- | --- | --- |
| `admin.centralldark.com` | Cloudflare HTTPS → Caddy nativo 2087 | Hermes Webapp 127.0.0.1:9119 |
| `admin.centralldark.com/health`, modelos/inferência | Caddy → API Gateway | 127.0.0.1:8642 |
| `admin.centralldark.com/api/mcp` e OAuth MCP já autorizadas | Caddy → MCP administrativo | 127.0.0.1:9102 |
| `gateway.centralldark.com` | Traefik 2053 | Instinto Superior histórico, preservado durante migração |
| `api.centralldark.com` | Traefik 2053, rotas antigas | Aposentadoria pendente de reconciliação; 418 raiz, rotas testadas 400/502 |
| `mcp.centralldark.com` | Serviço comercial independente | Fora do escopo |

**Prova Contabo:** Caddy 2.6.2 pacote Ubuntu 2.6.2-6ubuntu0.24.04.3, `/usr/local/bin/caddy`; serviço `caddy.service` ativo e enabled, DynamicUser, TLS Admin Origin CA existente via LoadCredential, sem publicar credenciais. Portas 80/443/2053 do Traefik intactas; Caddy 2087 HTTPS só Cloudflare IPv4 (defesa persistida no nft existente). A regra Cloudflare de origem exclusivamente Admin mudou 2053→2087; demais regras idênticas. Admin status/health HTTP200, gateway_running=true/overall=ok; raiz 302 login, MCP/sessões/modelos sem credencial 401. Contador nft 23→47 na sonda. Zero routers Admin dedicados no Traefik; definições compartilhadas preservadas. Gateway raiz HTTP200, título CentralDark — Instinto Superior. Login autenticado no Admin e efeito MCP autenticado ainda não comprovados nesta etapa. Não declarar todos os consumidores migrados.

**Arquitetura-alvo:** Admin → Web App único CentralDark (Estação DOT, Grafo Vivo, Gênesis/Revisão Noturna, BRAIN) → Gateway Hermes único → telemetria nativa `/api/status`, `/health/detailed` onde autorizado, sessões, modelos, ferramentas e execuções. Usar `infra/api/` como mapa setorial dos dez setores (hermes, gateway, telemetria, mcp, oauth, device, webhooks, hub, memoria, whatsapp); reutilizar nativo, reconciliar somente lacunas reais. Não ressuscitar PM2 nem criar segunda API para a telemetria. Não desativar domínios legados antes de proveito/consumidores: grafo-proxy Supabase e resolvedor de caminhos VPS merecem verificar referências a API/Gateway. Não houve exclusão DNS. Referência: [Caddy](caddy/README.md) e [checkpoint HERMES-CORE](../apps/modulos/checkpoint/HERMES-CORE.md).


Índice de infraestrutura como código. O código funcional continua em seus owners existentes; este diretório não cria outro backend, proxy ou executor.

## Ambientes

- Casa/Forja: desenvolvimento e teste.
- GitHub `main`: fonte canônica.
- Contabo: checkout de promoção em `/srv/centraldark/source`.
- EasyPanel: gerenciamento da produção; o checkout não é o diretório de um contêiner.

## Árvore

| Owner | Responsabilidade |
| --- | --- |
| [api/](api/README.md) | Índice setorial de contratos HTTP e referências aos owners |
| [easypanel/](easypanel/README.md) | Receitas da Contabo: Traefik, MCP e política de rede |
| [caddy/](caddy/README.md) | Caddy nativo para Admin; receitas históricas preservadas, Traefik dos demais domínios intacto |
| [fail2ban/](fail2ban/README.md) | Configurações existentes |
| [guardiao/](guardiao/README.md) | Observação e classificação |
| [host-audit/](host-audit/README.md) | Auditoria read-only |
| [hub-migrations/](hub-migrations/README.md) | Migrations existentes |
| [mcp/](mcp/README.md) | Núcleo semântico existente, não um segundo servidor MCP |
| [notify/](notify/README.md) | Notificações |
| [systemd/](systemd/README.md) | Unidades de serviços existentes |

`.vscode/` é metadado técnico, não um setor de infraestrutura. Preservar os endereços existentes; dez categorias materiais, sem renomeações cosméticas.

O contrato público permanece em [API-CENTRALDARK.md](../docs/DOMINIOS/API-CENTRALDARK.md). A árvore de URLs não equivale à árvore física. Publicação de arquivo não autoriza implantação. Segredos, estado persistente, certificados/chaves privadas e configurações geradas pelo painel não devem ser copiados para o Git.

Registro: 2026-11-29 UTC; checkout observado `c32d9b50c65cb2611e61a504e0be35133018f653`. Ver provas e limites em [easypanel/](easypanel/README.md).
