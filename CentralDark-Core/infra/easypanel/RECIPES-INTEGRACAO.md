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
