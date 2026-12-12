# Receitas de integração — Contabo / EasyPanel

Ordem dependente, sem duplicação de contêineres:

1. **Panel Edge** — owner `/etc/centraldark/panel-edge/proxy.mjs`; depende de
   certificados, Cloudflare Access e upstream `127.0.0.1:3000`; rollback por
   restauração do backup e readback de SHA; não migrar para outro supervisor.
2. **MCP PROD/DEV** — receitas Compose existentes, portas `9100`/`9102`,
   volumes atuais e rede `easypanel`; validar HTTP/health antes e depois.
3. **Cloudflared PROD/DEV** — supervisão Docker existente, rede `host` e
   tokens read-only; preservar os owners dos túneis.
4. **Instinto Superior Web** — release `.output` read-only; não reconstruir nem
   criar segunda aplicação.
5. **Cockpit DEV** — bind `/workspace`, porta `127.0.0.1:18080`; manter a
   receita de desenvolvimento e seu owner.
6. **Runner Contabo** — supervisor próprio do Actions Runner; não converter em
   serviço EasyPanel sem receita declarada.
7. **stupefied_boyd** — contêiner temporário, rede `none`, sem promoção; apenas
   registrar owner e critério de remoção aprovado.

Cada integração exige: origem, arquivo/linha, owner, dependências, destino,
teste de comportamento, readback e rollback. O inventário não autoriza criação
de duplicatas nem alteração produtiva automática.

Os nomes `runtime` das receitas são os nomes observados no host `vmi3790535`.
Eles não são nomes de novos serviços: servem apenas para readback preciso dos
owners existentes. O runner continua sob
`centraldark-runner-contabo-1.service`; cloudflared, Cockpit e Instinto
Superior continuam sob seus supervisores Docker atuais; `stupefied_boyd`
continua temporário e sem promoção.

## Matriz observada de dependências

| Owner | Imagem | Portas | Redes | Mounts relevantes | Restart |
|---|---|---|---|---|---|
| `centraldark-panel-edge` | `node:22.23.5-bookworm-slim` | host | `host` | `/etc/centraldark/panel-edge` → `/edge`, somente leitura | `unless-stopped` |
| MCP PROD (`centraldark_centraldark-mcp-commander`) | `centraldark/mcp:1cdb8f8-owner-binding` | `127.0.0.1:9100→9100` | Compose + `easypanel` | volume `centraldark-mcp-stage-data` → `/data/mcp`; compose atual em `/etc/easypanel/projects/centraldark/centraldark-mcp-commander/code` | `unless-stopped` |
| MCP DEV (`centraldark_mcp_dev`) | `centraldark/mcp:dev-corepath-c436df97` | `127.0.0.1:9102→9100` | Compose + `easypanel` | volume `centraldark-mcp-dev-data`; source MCP somente leitura; candidato `centraldark-capabilities.js` somente leitura; base original recuperada, SHA `985695ef336216f95d8212d2d213e9b100061e589c7c2bebdf1c6c5e7aa97802`, mas path EasyPanel do label ausente | `unless-stopped` |
| cloudflared PROD | digest `55c7e3e8d89d...` | host, sem publicação | `host` | `/etc/easypanel/centraldark-private/mcp-cloudflared.token` → `/run/mcp-tunnel-token`, somente leitura | `unless-stopped` |
| cloudflared DEV | digest `55c7e3e8d89d` | host, sem publicação | `host` | `/root/.centraldark-mcp-dev-tunnel-token` → `/run/token`, somente leitura | `unless-stopped` |
| Instinto Superior | digest `be979e5523c7...` | sem publicação | `easypanel` | release `.output` → `/app`, somente leitura | `unless-stopped` |
| Cockpit DEV | `centraldark/cockpit-gh-candidate:be979e5523c7` | `127.0.0.1:18080→8080` | `bridge` | `/srv/centraldark/cockpit-dev/CentralDark-Core/apps/instinto-superior` → `/workspace` | `no` |
| Runner Contabo | `ghcr.io/actions/actions-runner@sha256:6d0b2d80d80f...` | nenhuma | `centraldark-runner-net` | nenhum | `no`; supervisor systemd ativo |
| `stupefied_boyd` | `centraldark/mcp:1cdb8f8-owner-binding` | nenhuma | `none` | nenhum | `no` |

Os valores acima são readback do runtime e não autorização de migração. Não
exportar tokens, conteúdo de volumes, certificados ou credenciais. Cockpit e
Runner não devem ser convertidos em serviços EasyPanel apenas porque a
política Docker deles é `restart=no`: seus owners externos continuam sendo a
fonte de reversão.

`centraldark_mcp` em `exited(1)` é um projeto de recovery histórico e não o
MCP PROD atual. A receita base do DEV foi recuperada do checkout fonte e bate
com o arquivo versionado (`SHA-256 985695ef336216f95d8212d2d213e9b100061e589c7c2bebdf1c6c5e7aa97802`). A validação Compose completa
continua pendente porque o env file referenciado pelo path antigo está ausente
e o override externo usa a tag `!override`; não criar um Compose substituto
para preencher o painel.

O inventário de cofres localizou `mcp.env` e `mcp-pairing-public.env` sob
`/etc/easypanel/centraldark-private`, ambos `mode 600` e `root:root`, mas não
localizou `.mcp-session-validator.env`. Os valores dos arquivos não foram
lidos; seus hashes estão registrados no README CURRENT apenas para
reconciliação/rollback.

## Recibo PR #2279 — 11/12/2026

- **Owner/ambiente:** `ServerVpss/CentralDark`, branch
  `codex/easypanel-centralization-20261210`; VPS `vmi3790535`, Panel Edge
  `centraldark-panel-edge`, owner `/etc/centraldark/panel-edge/proxy.mjs`.
  Baseline do PR `03d6cfd677b85c530accfbd90b072a64f0ff2255`;
  `main` observada `0f9e30d7d92fcb305ded64c47cf38fb9155b3f29`.
- **Panel Edge, delta vivo:** backup
  `/etc/centraldark/panel-edge/proxy.mjs.before-pr2279-f55b0ccc` com SHA-256
  `f55b0ccc287ed7eb35996683707295187eeecdbd85a1ce0083f01bc0975c81ee`;
  candidato aplicado no mesmo `proxy.mjs` com SHA-256
  `84a54568c687b192df497b49315525981e0a64d26d5d0681c5f1123a8b999397`.
  Módulos versionados `proxy-css-integration.mjs`, `http-css-transform.mjs` e
  `css-font-rewrite.mjs` foram instalados no mesmo mount. O contêiner reiniciou
  e retornou `running`, `RestartCount=0`; o hash do arquivo vivo foi relido.
- **Prova e limite:** `node --test` no cone EasyPanel: 16/16; `node --check`
  no candidato e nos módulos dentro do contêiner: passou. O smoke do upstream
  real `127.0.0.1:3000` transformou o CSS HTTP 200 de 181099 para 181117 bytes,
  sem referência `./files/inter-latin-wght-normal.woff2` nem `/assets/assets/`.
  HTTP e Upgrade WebSocket sem sessão retornaram 403 no proxy; Cloudflare
  Access redirecionou a requisição pública não autenticada para login (302).
  No Chrome for Testing autenticado, aberto pelo CHEFE na Casa, o DevTools
  registrou `GET /assets/index-BJOzb6jm.css` com `200 OK`, `text/css`,
  `Cache-Control: no-cache` e 181117 caracteres de corpo recebido pelo
  navegador. A leitura integral desse corpo mostrou zero referências
  `/files/inter-(latin|latin-ext)-wght-normal` e duas URLs válidas de cada
  família sob `/assets/`. A interface EasyPanel 2.41.2 carregou no mesmo
  navegador; a aba foi devolvida a `/actions` e a página respondeu. Em novo
  carregamento com cache temporariamente desativado no DevTools, a própria
  página requisitou `index-BJOzb6jm.css` com HTTP 200 e, iniciada por esse
  CSS, `inter-latin-wght-normal-Dx4kXJAl.woff2` com HTTP 200. O controle de
  cache foi restaurado ao estado anterior. A entrega do CSS e da fonte usada
  no consumidor real está comprovada; comparação visual de glifos e Upgrade
  WebSocket com sessão autorizada seguem `UNKNOWN`.
- **Rollback:** confirmar o SHA do backup acima, copiar esse backup sobre
  `/etc/centraldark/panel-edge/proxy.mjs`, reiniciar somente
  `centraldark-panel-edge` e reler hash, HTTP e WebSocket. O rollback da
  transação de bancada foi provado em fixture; rollback produtivo não foi
  executado porque o serviço permanece `running` e atende às provas acima.
- **Monitor Compose:** a imagem EasyPanel observada continua
  `sha256:f4c3c4f2900404cd78590c707e2d8e3a6ce8880da3b5dccd58fece8438012ad9`,
  com o socket Docker apenas no processo EasyPanel. A leitura do artefato
  confirmou `/app/backend.js`, mas não localizou source map ou hook versionável
  para o snapshot `listContainers({all:true})` + `inspect`. O candidato RPC/Dke
  passou nos testes; integração do consumidor real permanece bloqueada nesse
  gate, sem edição do bundle instalado nem expansão de mounts. A API oficial
  consultada documenta [contêineres em execução](https://easypanel.io/docs/api/projects/getDockerContainers),
  [estatísticas em execução](https://easypanel.io/docs/api/legacy-monitoring/getMonitorTableData)
  e [nomes Compose](https://easypanel.io/docs/api/services/compose/getComposeDockerServices),
  sem endpoint de extensão de backend identificado no
  [índice consultado](https://easypanel.io/docs/api/endpoints); isso limita a
  fonte examinada, não prova ausência universal de hook privado.
- **CI:** `pairing` falhou por drift de arquivos `dist` não alterados pelo PR.
  O gate de pacote falhou em quatro contratos fora do cone EasyPanel (linhagem
  global, duas verificações de paridade de superfícies e âncoras SOUL). Esses
  arquivos não diferem de `origin/main` no PR (contraprova de diff = 0);
  não há execução desses workflows na `main` no SHA exato observado, então
  o resultado do gate na `main` permanece `UNKNOWN`. Jobs ainda em fila são
  `UNKNOWN`, não PASS.
- **NEXT_CURSOR:** provar o WebSocket autenticado se houver rota acionada pelo
  EasyPanel; tratar os contratos
  globais de CI nos respectivos owners ou executar os gates na `main` exata;
  obter hook ou fonte versionável oficial do EasyPanel antes de promover o
  monitor Compose.
