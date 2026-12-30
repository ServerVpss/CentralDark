# infra/caddy — Snippets do Caddy

## CURRENT — Admin no Caddy (30/12/2026)

Runtime Contabo comprovado: `/etc/caddy/Caddyfile` importa `conf.d/*.Caddyfile`. [admin.Caddyfile](admin.Caddyfile) é a configuração atual exata, não o snippet histórico das portas 8098/9400/9100. Caddy 2.6.2 do pacote Ubuntu, binário `/usr/local/bin/caddy`; [unidade systemd](../systemd/caddy.service) ativa/enabled com DynamicUser e LoadCredential do certificado Origin CA Admin atualmente válido. Não publicar a chave; certificado e chave continuam no cofre de arquivos do host (caminhos registrados na unidade). Recarregar usando `systemctl reload caddy` após validação da configuração, sem reiniciar o Hermes. Cloudflare encaminha exclusivamente Admin à porta HTTPS 2087 na origem; [firewall](../easypanel/network/contabo-private.nft) restringe o listener a Cloudflare IPv4, IPv4 público 144.91.114.42 e loopback para prova. Mantém o Traefik nas portas originais dos demais domínios. A política anterior de 29/11 de não ativar Caddy foi substituída exclusivamente para Admin por ordem expressa do CHEFE.

- Web App Hermes: 9119 local; API Gateway: 8642 local; MCP administrativo: 9102 local; sem rotas duplicadas Admin no Traefik.
- Contraprova: Admin raiz 302 login, /api/status e /health 200, /api/mcp e /api/sessions 401 sem sessão; Caddy/Hermes ativos, Caddy habilitado; Gateway antigo preservado.
- Para instalar/reconciliar, preservar TLS e autenticação; validar `caddy validate --config /etc/caddy/Caddyfile --adapter caddyfile` com o diretório de credenciais autorizado. Recovery: backups root-only e regra de origem anterior 2053; restaurar routers e regra somente após reconciliação, nunca reabrir HTTP público indiscriminadamente.


## `landings-centraldark.Caddyfile`
Snippet que adiciona os 3 subdomínios de landing à VPS:

- `whatsapp.centralldark.com`
- `crm.centralldark.com`
- `financeiro.centralldark.com`

Todos servem o **mesmo `dist/`** do TelePainel. A escolha de qual landing
renderizar acontece no React, via `detectHostKind()` em
`src/shared/lib/hostRouting.ts`. A home `centralldark.com` é tratada por outro
snippet (`centraldark-root.Caddyfile`) e **não** está aqui pra evitar conflito
de host duplicado.

## Instalação na VPS
Arquivo copiado pra `/etc/caddy/conf.d/landings-centraldark.Caddyfile` e
importado pelo `/etc/caddy/Caddyfile` principal via `import conf.d/*.Caddyfile`.
Deploy automatizado pelo workflow `vps-ssh-exec.yml` (GitHub Actions).

## Validação rápida
```bash
curl -I https://whatsapp.centralldark.com
curl -I https://crm.centralldark.com
curl -I https://financeiro.centralldark.com
```
Todos devem responder `HTTP/2 200` com certificado Let's Encrypt válido.

## Estado da Contabo — 29/11/2026

Em 29/11/2026, os snippets acima eram referências históricas, não instrução de instalação; esse estado foi atualizado para o Admin em 30/12/2026. O proxy vigente é o Traefik do EasyPanel. A configuração efetiva e a evidência estão em [infra/easypanel](../easypanel/README.md); os contratos da API em [infra/api](../api/README.md). Preservar as receitas históricas e não ativar um segundo proxy ou importar fragmentos candidatos automaticamente.

## CD-ADMIN-HMR-20261230 - Admin em desenvolvimento ao vivo (08h30 Bahia)

Admin unico: https://admin.centralldark.com, Cloudflare -> Caddy TLS :2087 -> Webapp Hermes :9119; Gateway API :8642 e MCP administrativo :9102 sem mudanca. Vite 8.4.1 executa a fonte oficial em /var/lib/hermes-native/hermes-agent/apps/desktop, 127.0.0.1:5174 com Node 26.15.1 gerenciado pelo Hermes. Node 18 do sistema falhou por falta de node:util.styleText. Dependencias reutilizadas via symlink apps/desktop/node_modules -> .build/webapp-workspace/apps/desktop/node_modules; nao e outra instalacao do app. Servico hermes-admin-hmr.service ativo/habilitado; drop-in 91-admin-hmr.conf opt-in HERMES_ADMIN_HMR=1. O HTML vem do Vite pelo bootstrap nativo da Webapp autenticada; se indisponivel, tenta o bundle instalado. Caddy autoriza modulos e socket /__centraldark_hmr com /api/auth/me antes de encaminhar a 5174; sem porta publica nova ou afrouxamento do CSP.

Causa da tela vazia: /electron/transfer-destination.ts voltava HTML do Gateway, em vez de JS do Vite (MIME text/html). Encaminhar /electron/* autenticado; remover Upgrade, Connection e Sec-WebSocket-* apenas na subconsulta forward_auth para nao interferir no handshake original. /api/status e /health HTTP200, fonte sem login 401, arquivo externo ao fs.allow 403, modulo autenticado 200 text/javascript, socket publico conectado; Obsidian renderizou dispositivo VPS conectado apos 1812 recursos sem falha HTTP observada. Browser recebeu [vite] hot updated: /src/styles.css; SHA256 identico antes/depois, Gateway ativo. Primeira carga do Vite pode ser lenta. CSP nativo manteve bloqueio de scripts analytics do Cloudflare.

Rollback: desabilitar HERMES_ADMIN_HMR (retirar somente drop-in 91-admin-hmr.conf), restaurar admin.Caddyfile da revisao anterior, systemctl reload caddy; systemctl daemon-reload; systemctl restart hermes-native; systemctl disable --now hermes-admin-hmr. Conferir status e login. Nao alterar Gateway, Commander ou os demais dominios.

