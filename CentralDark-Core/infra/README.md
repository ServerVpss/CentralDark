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

## CD-ADMIN-HMR-20261230 - Admin em desenvolvimento ao vivo (08h30 Bahia)

Admin unico: https://admin.centralldark.com, Cloudflare -> Caddy TLS :2087 -> Webapp Hermes :9119; Gateway API :8642 e MCP administrativo :9102 sem mudanca. Vite 8.4.1 executa a fonte oficial em /var/lib/hermes-native/hermes-agent/apps/desktop, 127.0.0.1:5174 com Node 26.15.1 gerenciado pelo Hermes. Node 18 do sistema falhou por falta de node:util.styleText. Dependencias reutilizadas via symlink apps/desktop/node_modules -> .build/webapp-workspace/apps/desktop/node_modules; nao e outra instalacao do app. Servico hermes-admin-hmr.service ativo/habilitado; drop-in 91-admin-hmr.conf opt-in HERMES_ADMIN_HMR=1. O HTML vem do Vite pelo bootstrap nativo da Webapp autenticada; se indisponivel, tenta o bundle instalado. Caddy autoriza modulos e socket /__centraldark_hmr com /api/auth/me antes de encaminhar a 5174; sem porta publica nova ou afrouxamento do CSP.

Causa da tela vazia: /electron/transfer-destination.ts voltava HTML do Gateway, em vez de JS do Vite (MIME text/html). Encaminhar /electron/* autenticado; remover Upgrade, Connection e Sec-WebSocket-* apenas na subconsulta forward_auth para nao interferir no handshake original. /api/status e /health HTTP200, fonte sem login 401, arquivo externo ao fs.allow 403, modulo autenticado 200 text/javascript, socket publico conectado; Obsidian renderizou dispositivo VPS conectado apos 1812 recursos sem falha HTTP observada. Browser recebeu [vite] hot updated: /src/styles.css; SHA256 identico antes/depois, Gateway ativo. Primeira carga do Vite pode ser lenta. CSP nativo manteve bloqueio de scripts analytics do Cloudflare.

Rollback: desabilitar HERMES_ADMIN_HMR (retirar somente drop-in 91-admin-hmr.conf), restaurar admin.Caddyfile da revisao anterior, systemctl reload caddy; systemctl daemon-reload; systemctl restart hermes-native; systemctl disable --now hermes-admin-hmr. Conferir status e login. Nao alterar Gateway, Commander ou os demais dominios.

Plugin Obsidian CentralDark abre https://admin.centralldark.com/ na aba propria, com webview isolada e sessao persistente. Verifica /api/status (gateway_running true); preserva Estacao DOT offline quando indisponivel. Source e bundle compilado no BRAIN, SHA256 c1df2a12ebb6b4998d2f228bea6017b29f53054213dcfbfc70d7c2887cbf89fe. Vite Casa encerrado; Gateway local 9120 preservado. Grafo separado ainda usa https://grafo.centralldark.com/api/graph?mode=vivo e ?mode=full, 525; integracao pendente.

## CD-ADMIN-HMR-BOOT100-20261230 - Webapp aberta, modal eliminado

Causa confirmada: useFirstRunOnboarding pula o check local de primeiro uso no browser e marca a decisao, mas DesktopOnboardingOverlay continuava montando Preparing com configured=null, mesmo com Gateway aberto e progresso 100%. Ajuste no mesmo componente: somente browser host, enabled, configured=null, fluxo idle e sem manual/requested/freeTierReady; retornar null. Preserva onboarding Desktop, seletor manual, solicitacao real de provedor, free-tier, login e API. Prova na sessao autenticada do Obsidian: [vite] hot updated /src/components/onboarding/index.tsx as 12:37:03 CET; a barra de progresso desapareceu e interface Conversas visivel com JARVIS/SOL/HERMES, dispositivo conectado. CHEFE confirmou em voz. Nenhum reinicio, compilacao ou alteracao de credencial. O alerta Nous Portal expirado permaneceu visivel; nao foi mascarado. Grafo separado 525 continua pendente.
