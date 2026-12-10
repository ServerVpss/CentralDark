# Panel Edge — candidato reversível

O owner produtivo continua em `/etc/centraldark/panel-edge/proxy.mjs`.
O candidato CSS deve ser aplicado somente no owner existente, preservando
Cloudflare Access, certificados e o tratamento WebSocket atual. A transformação
deriva os assets Inter válidos do CSS recebido, trata plain/gzip/Brotli, `304`,
`ETag` e `Content-Length`, e não edita o bundle EasyPanel.

## Bancada isolada

`node --test CentralDark-Core/infra/easypanel/integration-bench.test.mjs`
exercita o adaptador em HTTP localhost, inclusive validators e Range antigos,
compressão, headers recalculados e 304 de recurso não CSS. A bancada também
verifica backup/hash/rollback em fixture temporária. Ela não é o owner
`proxy.mjs` e não prova efeito em browser ou runtime live.
## Integração no owner vivo

`proxy-css-integration.mjs` é o adaptador de resposta do caminho upstream já
existente. O owner `/etc/centraldark/panel-edge/proxy.mjs` deve usar
`preparePanelEdgeUpstreamRequest` antes do fetch do CSS hashado e chamar
`transformPanelEdgeUpstreamResponse` depois de reunir status, headers e corpo
completos, antes de escrever a resposta. Validators e Range só são removidos
para GET do bundle CSS hashado. Respostas transformadas recalculam
`content-length`, removem `ETag`/`Last-Modified` e usam `Cache-Control: no-cache`.
O proxy deve preservar 304 de recursos fora desse CSS. Browser com resposta
`immutable` ainda fresca pode não requisitar o proxy; esse caso requer expiração,
hard reload ou mudança controlada da URL pelo owner existente. Rollback:
restaurar o arquivo do backup e confirmar seu SHA-256; então validar sintaxe,
HTTP e WebSocket.
