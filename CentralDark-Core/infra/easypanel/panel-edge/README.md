# Panel Edge — candidato reversível

O owner produtivo continua em `/etc/centraldark/panel-edge/proxy.mjs`.
O candidato CSS deve ser aplicado somente no owner existente, preservando
Cloudflare Access, certificados e o tratamento WebSocket atual. A transformação
deriva os assets Inter válidos do CSS recebido, trata plain/gzip/Brotli, `304`,
`ETag` e `Content-Length`, e não edita o bundle EasyPanel.
