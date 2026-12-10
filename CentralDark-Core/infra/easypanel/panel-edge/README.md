# Panel Edge — candidato reversível

O owner produtivo continua em `/etc/centraldark/panel-edge/proxy.mjs`.
O candidato CSS deve ser aplicado somente no owner existente, preservando
Cloudflare Access, certificados e o tratamento WebSocket atual. A transformação
deriva os assets Inter válidos do CSS recebido, trata plain/gzip/Brotli, `304`,
`ETag` e `Content-Length`, e não edita o bundle EasyPanel.
## Integração no owner vivo

`proxy-css-integration.mjs` é o adaptador de resposta do caminho upstream já
existente. O owner `/etc/centraldark/panel-edge/proxy.mjs` deve chamá-lo depois
de reunir status, headers e corpo completos e antes de escrever a resposta.
Ele não trata `206`, `304`, conteúdo não-CSS ou compressão inválida. Em uma
transformação efetiva, recalcula `content-length` e remove o `ETag` antigo.
Rollback: retirar somente a chamada do adaptador e restaurar o backup do owner;
validar `sha256`, sintaxe Node, HTTP 200/304 e WebSocket antes de promoção.
