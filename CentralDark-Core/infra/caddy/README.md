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

## CD-CASCA-PLUGIN-20261230 - base oficial limpa e plugin independente (vigente)

**Estado comprovado em 30/12/2026, apos aceite explicito do CHEFE (13h07 Bahia).** O Admin usa a base oficial NousResearch/hermes-agent `4596b6bd3a1c8cf4a8da0d7a66d4fb112394d178` (arvore `53a1c74ffba214d3875ac4b033175143bc4332b1`), fixada e validada na bancada; nenhum arquivo rastreado do motor ou interface oficial foi modificado. O novo checkout preserva o Core como area propria e o plugin independente em `CentralDark-Core/apps/modulos/HERMES-CORE/plugins/centraldark-visual/`.

- Admin: Cloudflare -> Caddy TLS :2087 -> Webapp oficial :9119; Gateway :8642; MCP administrativo :9102. Dominios, dados, credenciais e portas preservados. HERMES_HOME permanece `/var/lib/hermes-native/data`. Caddy e hermes-native ativos; hermes-native habilitado no boot.
- A instalacao efetiva esta em `/var/lib/hermes-native/upstream-candidate.f373H4K3`, acessivel pelo caminho estavel `/var/lib/hermes-native/hermes-agent`; o nome historico da pasta nao significa ambiente de teste. O drop-in `CentralDark-Core/infra/systemd/hermes-native.service.d/92-official-release.conf` aponta para o executavel e o bundle oficiais. O antigo HMR Vite :5174 foi desligado, desabilitado e a unidade/destino foram retirados. O arquivo `CentralDark-Core/infra/caddy/admin.Caddyfile` confere byte a byte com o runtime.
- Plugin nativo instalado em `/var/lib/hermes-native/data/plugins/centraldark-visual`, metade visual materializada pelo mecanismo oficial em `desktop-plugins/centraldark-visual`; SHA256 do bundle `7833f2cb2e478b230989d6b9d71dd9511471e52b2b4d256f43f922f3b478fbbd`. O interruptor do Hermes Market desliga a Casca e restaura a barra oficial, preservando Kanban, mascote e motor nativos. Grupos agora abrem paginas de navegacao do SDK (aceite do CHEFE), nao flyouts antigos.
- Edicao: compilar somente o plugin e utilizar a paleta nativa **Reload desktop plugins**. O teste alterou temporariamente o titulo no bundle isolado, confirmou a recarga manual sem restart do motor e restaurou o arquivo original; recarga automatica em 12 s nao ocorreu. O fluxo nao depende de Vite customizado.
- Prova: 17/17 testes focais; ensaio OFF/ON/restart; producao /health, /api/status e /login 200; /api/auth/me, /api/sessions e /v1/models anonimos 401. Obsidian real com sessao persistente: client e backend vgit.4596b6b, seis grupos, cursor Ragnarok, Sala CPU/RAM/disco reais, Revisao Noturna com cabecalho aprovado e conversa existente aberta. Market ON -> OFF (somente barra oficial e Kanban) -> ON (seis grupos/cursor retornam). Config comparada antes/depois: somente plugins mudou; Webapp identica.
- Recuperacao: copia privada offline dos bancos/config e checkout anterior preservados em `/var/lib/hermes-native/rollback-casca-20261230-final`, fora da base ativa; nao restaurar bancos automaticamente. Nenhuma dependencia visual do codigo antigo em execucao.
- Atualizacao: rotina existente `.github/workflows/centraldark-hermes-upstream.yml` foi mantida com script/testes proprios em `CentralDark-Core/scripts/auto-sync/` (limites originais; 6 testes deterministas verificados). A MAIN oficial e movel: o snapshot testado e publicado fica fixado; novos commits oficiais exigem nova validacao, nao alteracao do motor para acomodar a Casca. Nao prometer recarga automatica nem merge de toda atualizacao sem teste.
- Escopo: credencial Nous Portal ja revogada antes da troca e aviso do Grafo Vivo 525 preexistente, nao alterados. Nenhuma inferencia real de modelo foi executada nesta missao. Grafo e MCP comercial nao foram migrados ou reiniciados.

Recibos históricos (nomes dos arquivos temporários): `cd-upstream-native-reload-proof.log` SHA256 6f83af05ccc6fe4af14474d2d8dc34f77c48d28af3c385d4c71c72cfc5a2c4b0; `cd-official-cutover-final-proof.log` SHA256 cdab4fac9aef6e9a38186bcef7be35ef12facc125fa6099972eadc7018c296f7; Caddy SHA256 4a108a8fc66e36e589fe957cc98f06db17c52d8836cab319c16f858cb050d2d8; systemd drop-in SHA256 72294b7c0a91da43fb8acf7817ec6af2edca203ecbed2aa256bf93400a652eb1. Rastro: `CentralDark-Core/apps/modulos/checkpoint/HERMES-CORE.md`.

As secoes CD-ADMIN-HMR anteriores registram historico e nao sao a configuracao atual.
