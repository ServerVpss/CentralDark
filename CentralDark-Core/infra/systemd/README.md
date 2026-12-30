# CentralDark Desktop Commander persistence

## CURRENT — Caddy Admin (30/12/2026)

[caddy.service](caddy.service) corresponde à unidade ativa/enabled Contabo, com DynamicUser, credenciais TLS carregadas do host, configuração [Caddy](../caddy/README.md). Não ocupa 80/443 do Traefik; porta 2087 restrita ao Cloudflare. `systemctl reload caddy` para alteração validada; não reiniciar Hermes por mudança de proxy.


These units keep the VPS Remote Desktop Commander bridge online.

The canonical account model is `MULTI_ACCOUNT_ISOLATED_HOME`: one Remote Desktop Commander process per account profile, each with an isolated `HOME`, device state, systemd unit and watchdog. The profiles share the same CentralDark owner/control plane but never share refresh-token state.

- `centraldark-desktop-commander.service` is the principal profile and runs through `/usr/local/sbin/centraldark-desktop-commander-profile.sh principal /root`.
- `centraldark-desktop-commander-conta2.service` is the second fixed profile and runs through `/usr/local/sbin/centraldark-desktop-commander-profile.sh conta2 /root/.desktop-commander-profiles/conta2`.
- `centraldark-desktop-commander-profile@.service` is the scalable template for additional isolated profiles: `systemctl enable --now centraldark-desktop-commander-profile@<profile>.service`.
- `centraldark-desktop-commander-profile.sh` serializes one canonical process per profile with a profile-specific lock and the pinned package.
- `centraldark-desktop-commander-watchdog.timer` and `centraldark-desktop-commander-conta2-watchdog.timer` run every minute.
- `centraldark-desktop-commander-watchdog.sh` measures `MainPID`, cgroup membership and recent connection state for the selected service.
- `AUTH_PENDING` is observable and does not trigger a restart storm. A stale/used refresh token may fall into device authorization; the service stays alive so the human can complete the one-time provider login.
- Similar Desktop Commander PIDs outside the selected service cgroup are observed but never killed automatically.

Canonical VPS deployment:

```bash
bash scripts/vps/deploy-desktop-commander-multi-account.sh /root/CentralDark
```

Manual equivalent installs the profile runner, watchdog, fixed units and templates into systemd, then enables/restarts the principal and `conta2` bridges.

Proof boundary:

```text
TWO_ACTIVE_ISOLATED_PROCESSES = transport capacity for >=2 profiles
AUTH_REQUIRED                = process healthy, provider login not yet completed
DEVICE_READY                 = provider session authenticated for that profile
TWO_DEVICE_READY_PROFILES    = >=2 authenticated Remote MCP account profiles proven concurrently
SOURCE_PATCH                 != VPS_DEPLOYED
SERVICE_ACTIVE               != DEVICE_READY
UNKNOWN                      != PASS
```


## Receita e readback — 2026-10-17

O mapeamento integral Desktop Commander → auditoria MCP → Tool Call Lens → Cockpit, com os dois perfis systemd, a matriz de owners, a fronteira entre chamada externa e audit interno, testes, botões, PID/CID, gates e rollback, está registrado em [`2026-10-17-TOOL-CALL-LENS-DESKTOP-COMMANDER-RECEITA.md`](../../docs/CONSCIENCIA/RECEIPTS/2026-10-17-TOOL-CALL-LENS-DESKTOP-COMMANDER-RECEITA.md).

SOURCE_COMMITTED nos PRs #1842 e #1838 não é prova de runtime instalado.

## CD-ADMIN-HMR-20261230 - Admin em desenvolvimento ao vivo (08h30 Bahia)

Native systemd: hermes-admin-hmr.service usa Node 26.15.1 do Hermes e Vite 8.4.1, loopback 5174, ativo/habilitado. O drop-in hermes-native.service.d/91-admin-hmr.conf habilita bootstrap HMR so na Webapp autenticada. Arquivos versionados neste diretorio. O motor continua em hermes-native.service 9119/8642. Dependencias do workspace existente, sem nova instalacao. Recuperacao e teste no README da infra.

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
