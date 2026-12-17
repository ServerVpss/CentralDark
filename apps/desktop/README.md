# Hermes Desktop ☤

<p align="center">
  <a href="https://github.com/NousResearch/hermes-agent/releases"><img src="https://img.shields.io/badge/Download-macOS%20%C2%B7%20Windows%20%C2%B7%20Linux-FFD700?style=for-the-badge" alt="Download"></a>
  <a href="https://hermes-agent.nousresearch.com/docs/"><img src="https://img.shields.io/badge/Docs-hermes--agent.nousresearch.com-FFD700?style=for-the-badge" alt="Documentation"></a>
  <a href="https://discord.gg/NousResearch"><img src="https://img.shields.io/badge/Discord-5865F2?style=for-the-badge&logo=discord&logoColor=white" alt="Discord"></a>
  <a href="https://github.com/NousResearch/hermes-agent/blob/main/LICENSE"><img src="https://img.shields.io/badge/License-MIT-green?style=for-the-badge" alt="License: MIT"></a>
</p>

**The native desktop app for [Hermes Agent](../../README.md) — the self-improving AI agent from [Nous Research](https://nousresearch.com).** Same agent, same skills, same memory as the CLI and gateway, in a polished native window — chat with streaming tool output, side-by-side previews, a file browser, voice, and settings, no terminal required. Available for **macOS, Windows, and Linux**.

> **Intel Macs:** the `Hermes-Setup.dmg` bootstrap installer is built for
> Apple Silicon (arm64) only, so on an Intel Mac it reports "not supported on
> this Mac". No release builds a native `darwin-x64` bundle; install the
> [CLI](../../README.md) and run `hermes desktop`. See
> [Platform Support](../../website/docs/getting-started/platform-support.md#build-targets-and-support-priority).

<table>
<tr><td><b>Chat with the full agent</b></td><td>Streaming responses, live tool activity, structured tool summaries, and the same conversation history as every other Hermes surface.</td></tr>
<tr><td><b>Side-by-side previews</b></td><td>Render web pages, files, and tool outputs in a right-hand pane while you keep chatting.</td></tr>
<tr><td><b>File browser</b></td><td>Explore and preview the working directory without leaving the app.</td></tr>
<tr><td><b>Voice</b></td><td>Talk to Hermes and hear it back.</td></tr>
<tr><td><b>Settings & onboarding</b></td><td>Manage providers, models, tools, and credentials from a real UI. First-run setup gets you to your first message in seconds.</td></tr>
<tr><td><b>Stays current</b></td><td>Built-in updates pull the latest agent and rebuild the app in place.</td></tr>
</table>

---

## Install

### Install with Hermes (recommended)

Already have the Hermes CLI? Just run:

```bash
hermes desktop
```

It builds and launches the GUI against your existing install — same config, keys, sessions, and skills. If Desktop cannot find a usable runtime or saved remote connection, first launch lets you connect to an existing Hermes gateway or install Hermes locally. Local onboarding then walks you through choosing a provider and model.

### Prebuilt installers

Prebuilt installers are built and distributed via [the Hermes Desktop website.](https://hermes-agent.nousresearch.com/).

---

## Updating

Update through the owner of the installed artifact: Windows App Installer for
sideload MSIX, Microsoft Store for Store packages, and `electron-updater` for
macOS bundles. Source-built apps use the checkout update handoff.

`hermes update` updates managed source checkouts; it does not rewrite a bundled
payload. See [BUILDING.md](BUILDING.md) for package and release contracts.

---

## Screenshot shortcut (macOS)

Enable **Settings → Keyboard Shortcuts → Screenshot shortcut**, then press the
left and right Command keys together in any app. Hermes captures that app's
frontmost window and attaches the image to the last-active Hermes composer,
including split-pane chats. It does not send the draft or capture the whole
screen. Release both keys before taking another screenshot.

The shortcut is off by default and saved only on this Mac. macOS requires
**Input Monitoring** and **Screen & System Audio Recording** permission; the
settings row links to the relevant system pane and offers Retry. If macOS asks
to restart the app after granting access, do so before retrying. Review the
attachment before sending, especially when the captured window is sensitive.

## Requirements

Bundled packages provide Python 3.14 and their supported dependencies.
Source/bootstrap builds have a separate preparation path. Platform-native
requirements, including system Git on POSIX, are described in [BUILDING.md](BUILDING.md).
macOS source builds also require Xcode Command Line Tools to compile the native
shortcut helper. Prebuilt installers include it; no compiler is needed at runtime.

---

## Development

Want to hack on the app itself? Install workspace deps from the repo root once, then run the dev server from this directory:

```bash
pnpm install         # from repo root — links apps/desktop, web, apps/shared
cd apps/desktop
pnpm run dev         # Vite renderer + Electron, which boots the Python backend
```

`just desktop` runs the same dev server from the repository root.

On Windows x64, the first `pnpm run dev` (and `profile:main`) fetches `get-windows`' native binding into `node_modules`, because the dependency install skips its script; if that fails or takes over two minutes, dev starts without `read_window_below` and retries next time. That fetch reads a mirror or proxy only from the environment (`npm_config_node_get_windows_binary_host_mirror`, `HTTP_PROXY` or `npm_config_proxy`), not from `.npmrc`.

Point the app at a specific source checkout, or sandbox it away from your real config:

```bash
# throwaway HERMES_HOME, separate Electron userData, distinct app name to avoid the single-instance lock
../../scripts/dev-sandbox.sh pnpm run dev
HERMES_DESKTOP_HERMES_ROOT=/path/to/clone pnpm run dev
HERMES_HOME=$HOME/.hermes/cache/scratch/throwaway pnpm run dev
pnpm run dev:fake-boot   # exercise the startup overlay with deterministic delays
```

### Building installers

```bash
pnpm run dist:mac     # DMG + zip
pnpm run dist:win     # MSIX
pnpm run dist:linux   # AppImage + deb + rpm
pnpm run pack         # unpacked app under release/ (no installer)
```

These are ordinary packaging commands, not complete tagged payload builds.
Use [BUILDING.md](BUILDING.md) for the native bundled builder, Azure/Apple
signing, R2 artifact publication, and release gates. The current release matrix
publishes Windows and macOS packages; Linux AppImages build on canary tags as
unpublished diagnostic artifacts.

### How it works

The bundled app carries the Electron shell, native React chat surface, and
local agent payload. It runs the payload directly from resources. User data
lives in `HERMES_HOME` outside the app. Bootstrap builds instead provision a
source installation. A remote-only Light variant exists as a build target but
is not published.

The app has three boundaries:

- **Electron** resolves and validates a runnable backend, owns native
  filesystem/git/window capabilities, and exposes a narrow preload bridge.
- **React** owns the Desktop routes, panes, interaction state, and
  `@assistant-ui/react` transcript.
- **Hermes Agent** runs as a headless `hermes serve` process and exposes the
  `tui_gateway` JSON-RPC/WebSocket API. The renderer connects through
  [`apps/shared`](../shared/), which is also used by the browser dashboard.

A bundled artifact uses its payload. If that payload is unusable, the app
reports damage rather than installing a second checkout. It does not adopt
an arbitrary `hermes` command on PATH or a system Python installation.

Non-bundled builds can use the explicit source-root override, development
checkout, completed managed install, or `HERMES_DESKTOP_HERMES` deployment
override before offering bootstrap. Candidates are probed before use.
A runtime that predates `serve` falls back to headless
`dashboard --no-open`. This is compatibility for the backend command only and
does not launch or embed the dashboard UI.

The Electron orchestration entry point is `electron/main.ts`; pure resolution,
probe, hardening, and platform policies live in focused modules beside it. The
renderer is under `src/`, with shared atoms in `src/store` and transport/native
adapters in `src/lib`.

Before changing the app, read:

- [`AGENTS.md`](./AGENTS.md): architecture, state ownership, resolver/fallback,
  transport, performance, and testing rules.
- [`DESIGN.md`](./DESIGN.md): visual system, information architecture, motion,
  direct manipulation, and keyboard behavior.

### Connections, projects, and switching

Desktop supports a managed local backend, explicit remote gateways, and Hermes
Cloud connections. Remote and cloud modes use the same remote-capability path;
authentication and discovery differ, not the renderer feature model.

When no usable local runtime or saved remote connection exists, the first-run
screen offers **Connect to existing Hermes** before starting the local installer.
Desktop probes the gateway to discover token or OAuth authentication, requires a
successful HTTP and WebSocket connection test, and saves the connection using
the same encrypted Desktop configuration used by Settings. A saved remote
connection bypasses this choice on later launches. The regular Desktop build
still includes the local-install option; this is a remote operating mode, not a
separate client-only application.

In remote mode the gateway host is the execution boundary: agent tools,
terminal commands, and file operations run against the remote Hermes host, not
the computer displaying the Desktop UI.

Remote gateways that sit behind an access proxy may require extra headers on
every HTTP and WebSocket request. Configure them per connection in Settings →
Connections (Extra gateway headers), or add a `headers` object to Desktop's
Electron `userData/connection.json` remote block:

```json
{
  "mode": "remote",
  "remote": {
    "url": "https://hermes.example.com",
    "authMode": "token",
    "token": { "encoding": "safeStorage", "value": "..." },
    "headers": {
      "CF-Access-Client-Id": { "encoding": "safeStorage", "value": "..." },
      "CF-Access-Client-Secret": { "encoding": "safeStorage", "value": "..." }
    }
  }
}
```

Per-profile remote entries under `profiles[name].headers` use the same shape.
Desktop applies these headers only to matching remote gateway requests, treats
`https` and `wss` as the same gateway origin for WebSocket upgrades, and drops
transport- or Hermes-managed header names such as `Authorization`, `Cookie`,
`Host`, `Origin`, `Referer`, and `X-Hermes-Session-Token`.

Projects are the workspace abstraction. A project may own multiple folders,
repositories, worktrees, and sessions; a bare new chat remains detached unless
the user enters a project or configures a default project directory. Use the
Projects UI rather than adding a second per-session folder-picker workflow.

Changing profiles or connection modes is a soft workspace switch, not another
cold boot. The shell and current management overlay remain mounted while
gateway-bound nanostores are wiped, query-backed data is invalidated, and the
new connection repopulates skeletons. This prevents rows or transcripts from
the previous gateway bleeding into the next one. Switching changes only the
foreground view and request route: it does not cancel turns or stop a backend,
and retained background sockets continue receiving events from running jobs.

### Verification

Run before opening a PR (lint may surface pre-existing warnings but must exit cleanly):

```bash
pnpm run fix
pnpm run typecheck
pnpm run lint
pnpm run test:ui
pnpm run test:desktop:platforms
```

Run `pnpm run test:desktop:all` for install, boot, update, packaging, or other
release-path changes.

### Troubleshooting

Boot logs land in `HERMES_HOME/logs/desktop.log` (includes backend output and recent Python tracebacks) — check it first if the app reports a boot failure.

**macOS / Linux:**

```bash
# Force a clean first-launch setup
rm "$HOME/.hermes/hermes-agent/.hermes-bootstrap-complete"
# Rebuild a broken Python venv
rm -rf "$HOME/.hermes/hermes-agent/venv"
# Reset a stuck macOS microphone prompt (macOS only)
tccutil reset Microphone com.nousresearch.hermes
```

**Windows (PowerShell):**

```powershell
# Force a clean first-launch setup
Remove-Item "$env:LOCALAPPDATA\hermes\hermes-agent\.hermes-bootstrap-complete"
# Rebuild a broken Python venv
Remove-Item -Recurse -Force "$env:LOCALAPPDATA\hermes\hermes-agent\venv"
```

> The default Hermes home on Windows is `%LOCALAPPDATA%\hermes`. Set the `HERMES_HOME` env var if you've relocated it.

---

## Community

- 💬 [Discord](https://discord.gg/NousResearch)
- 📖 [Documentation](https://hermes-agent.nousresearch.com/docs/)
- 🐛 [Issues](https://github.com/NousResearch/hermes-agent/issues)

---

## License

MIT — see [LICENSE](../../LICENSE).

Built by [Nous Research](https://nousresearch.com).

## Forja integrada ao Desktop CentralDark

Em Windows (WSL) e Linux, a página **Forja** reutiliza as telas do
`apps/bootstrap-installer` sem iniciar outra janela Tauri. O IPC encaminha
somente consultas e planejamento ao owner `scripts/install.sh --centraldark`.

**Decisão vigente do CHEFE (16/12/2026):** openKylin WSL2 da Casa foi aposentado e removido definitivamente. Não iniciar, reinstalar ou restaurar essa distribuição por referências antigas. O Linux local próprio da CentralDark (base Ubuntu 24.04 LTS, família `CentralDark-Minimal`) deve ser integrado ao instalador existente e ao Harness, conforme necessidade: terminal interno ou aplicações/interface gráfica integrada quando homologada, sem exigir desktop Linux completo. Windows continua superfície nativa; Linux local é opcional para perfis que não o necessitem. Na medição pós-exclusão, `CentralDark-Minimal-Clean` (padrão WSL), `CentralDark-Minimal` e `docker-desktop` estavam registrados e parados. Resolver a distribuição e o owner reais antes de executar; não iniciar automaticamente nem presumir equivalência dos dois Minimal. A embalagem do instalador, o uso visual e a paridade funcional ainda exigem prova. Trabalhos Linux podem usar o workspace autorizado do Hermes na Contabo, em bancada isolada, sem alterar produção. Sem novo instalador, Harness, motor ou serviço paralelo. [Recibo da decisão e exclusão](https://github.com/ServerVpss/CentralDark/pull/2199#issuecomment-7770590742).

- `CENTRALDARK_FORJA_DISTRO`: distribuição WSL existente, resolvida pelo instalador/inventário. **Divergência de implementação:** na MAIN de 16/12, `electron/forja-local-ipc.ts` e `electron/infrastructure-telemetry.ts` ainda têm fallback literal `openKylin`. Esse binding está aposentado; corrigir no owner com teste, sem reinstalar a distro. Este ajuste documental não muda o código.
- `CENTRALDARK_FORJA_CHECKOUT`: caminho absoluto Linux do checkout existente;
  padrão `$HOME/.hermes/hermes-agent` no ambiente de execução.
- `CENTRALDARK_FORJA_EXPECTED_HEAD`: revisão Git opcional exigida para um
  ensaio fixado. O adaptador verifica origem, HEAD e alterações dos arquivos
  do instalador antes de executar o Core.

Não baixa uma distribuição, não executa comandos arbitrários recebidos do
renderer e não aplica alterações automaticamente. **Planejar instalação**
executa `--forja-deps-plan`; instalação efetiva e ações confirmadas continuam
no instalador nativo existente. O Bridge de autenticação/telemetria da Casa
é um owner separado: sem vínculo real, métricas permanecem indisponíveis.



### Composição do motor da cápsula operacional — instalador unificado

<!-- CENTRALDARK_INSTALLER_ENGINE_ANATOMY_20261206 -->
**Missão:** `FORJA_DESKTOP_INTEGRATION_LOCAL` · continuidade do [PR #2199](https://github.com/ServerVpss/CentralDark/pull/2199) no [PR #2243](https://github.com/ServerVpss/CentralDark/pull/2243). **Owner:** `apps/bootstrap-installer`. Registro de 06/12/2026.

**Anatomia histórica (06/12/2026):** a cápsula operacional então era a instalação do openKylin no WSL2 da Casa, com o instalador gráfico Linux apresentado em uma janela Windows via WSLg. A distro foi removida em 16/12; esta anatomia preserva a prova anterior, não descreve um runtime ativo. A interface do CentralDark é a casca de operação; não é um segundo sistema Linux, um kernel próprio do CentralDark nem um container Docker.

| Camada | Composição | Responsabilidade |
|---|---|---|
| Sistema hospedeiro | Windows + WSL2 | Hospedar o ambiente Linux e integrar recursos da Casa. |
| Base operacional | Kernel Linux do WSL2 + openKylin (referência histórica 3.0) | Processos, memória, arquivos, rede, pacotes e serviços Linux; aferir versão e kernel vivos pelo grupo Sistema. |
| Motor nativo do instalador | Rust, executável `Hermes-Setup` | Orquestrar comandos, instalação, atualização, inventário, eventos e diagnósticos. |
| Execução assíncrona | Tokio 1 | Processos filhos, entrada/saída, exclusão mútua e limites de tempo. |
| Operações reais | Bash + CentralDark Core | Executar receitas, checagens, inventário e reconciliação existentes; não duplicar os comandos na interface. |
| Ponte gráfica | Tauri 2, IPC, WebKitGTK no Linux; WSLg para apresentação no Windows | Hospedar a interface e encaminhar comandos tipados ao Rust. |
| Casca visual | React, TypeScript e CSS | Menus, submenus, controles e apresentação dos resultados; não constitui motor operacional. |

O motor Rust está organizado em `src-tauri/src/lib.rs` (entrada e registro dos comandos), `bootstrap.rs` (ciclo de instalação), `update.rs` (atualização), `forja.rs` (ponte para o Core), `release_inventory.rs` (inventário instalado), além de `events.rs`, `paths.rs`, `marker.rs`, `install_script.rs` e `powershell.rs`. O manifesto Rust também declara Serde/serde_json para serialização, reqwest/rustls para HTTP e tracing para logs. Dependência declarada não prova uso por todos os comandos.

Fluxo do inventário: **submenu React/TypeScript → IPC Tauri → Rust `run_forja_section` → Tokio → Bash `scripts/install.sh --centraldark --inventory-section N` → `CentralDark-Core/scripts/centraldark-inventory-reconcile.sh` → utilitários e serviços Linux → resultado e código de saída → interface.** O bridge valida os IDs, exige confirmação nas seções 7 e 15 e preserva o lock do executor. Não aceita shell arbitrário vindo da interface. KylinBot, KyTensor e outros serviços são componentes consultados/operados pelo instalador, não substituem esse motor.

Em DEV, Vite pode atualizar React/TypeScript/CSS em tempo real quando a janela Tauri estiver ligada ao servidor de desenvolvimento. A porta padrão é 5175, conforme `package.json`; não confundir com listener ativo. Alterações no Rust normalmente exigem recompilação/reinício do binário. Alterações em Bash e no Core dependem do arquivo efetivamente consumido pelo executor; não exigem, por si, recompilação do Rust. O binário Debug isolado não comprova hot reload.

**Fontes conferidas:** [Cargo.toml](../bootstrap-installer/src-tauri/Cargo.toml) blob `c1dbc25aacd96808157f1b0c9aa6e8869a46e356`; [lib.rs](../bootstrap-installer/src-tauri/src/lib.rs) blob `d26a7933a7e39942b3fb8f1211b65b3e86790eb2`; [forja.rs](../bootstrap-installer/src-tauri/src/forja.rs) blob `c1d458d6a4f45decdc401ccadeba5d8f43a9f705`; [package.json](../bootstrap-installer/package.json) blob `6ccdd30eecca2e67ffba324981a6d2d50f99f992`. Identidade visual: [DESIGN.md](DESIGN.md#inventário--forja-submenus-do-instalador-unificado), sem segundo Design System.

**Limite:** anatomia confirmada no código versionado; não comprova versão efetivamente carregada por todos os runtimes nem nova compilação. Nenhum serviço, kernel, pacote, configuração ou binário alterado neste registro. Preservar o mesmo GOAL, owners e checkpoints; FIXED_POINT global permanece pendente.

#### Padrão de edição viva do instalador na Forja (06/12/2026)

Decisão do CHEFE: durante customização, abrir sempre o instalador em **DEV com Vite/HMR e Tauri nativo**, reutilizando a mesma janela e o Core existente. Empacotamento integral somente quando solicitado, em ambiente separado, depois de encerrar a sessão DEV de forma controlada. Não confundir iniciar o instalador com inicialização automática do Windows.

- Entrada versionada: [`apps/bootstrap-installer/scripts/dev-forja.sh`](../bootstrap-installer/scripts/dev-forja.sh). Executa o `pnpm run tauri:dev` já existente, que chama o Vite pelo `beforeDevCommand` da configuração Tauri. Não cria outro motor, roteador ou instalador.
- **Histórico de 06/12, não executar após remoção:** na Casa, o checkout de edição era `/home/openkylin/CentralDark-DEV`, na branch da missão #2243; a árvore ativa do Hermes continua sendo o Core consumido pelo IPC (variável `HERMES_SETUP_DEV_REPO_ROOT`). Não usar a cópia empacotada de 29/11 como fonte atual nem resetar checkouts alheios. A fonte DEV então era acessada no Windows por `\\wsl.localhost\openKylin\home\openkylin\CentralDark-DEV`. Resolver novo checkout Linux próprio ou bancada remota autorizada antes de retomar.
- O Vite escuta somente em `http://127.0.0.1:5175` dentro da distribuição; não publicar na LAN nem VPS. Alterações de frontend usam HMR; Rust depende de recompilação quando necessário. A primeira compilação DEV pode exigir dependências ainda ausentes do cache.
- O atalho local **CentralDark - Instalador DEV** usa `dev-forja.sh --detach <Core existente>`. O próprio launcher usa a unidade transitória de usuário `centraldark-installer-dev.service`, sem restart automático ou autostart no login. A unidade e o lock evitam duplicidade; o lançamento não depende de uma sessão remota permanecer aberta. Logs: `journalctl --user -u centraldark-installer-dev.service`.
- A toolchain usa a receita `--forja-deps-path` e a versão do pnpm fixada em `pm/lock.json` (12.15.0 nesta revisão). Dependências Linux foram materializadas pelo lockfile vigente e pela mesma política congelada do owner `scripts/build/node-deps.mjs`; não afrouxar a política de resolução nem alterar a toolchain global. O cache de compilação Debug histórico da Forja foi reaproveitado neste host, com cópia verificada do binário anterior. `HERMES_HOME` da sessão DEV está isolado em `~/.local/state/centraldark/installer-dev/hermes`.
- Para encerrar o modo vivo, usar `systemctl --user stop centraldark-installer-dev.service` após conferir que não há operação de instalação/reconciliação ativa. Confirmar ausência do listener 5175 e dos processos da unidade. Para empacotar, usar o fluxo existente `pnpm run tauri:build` em checkout/target de release separado, revisão fixada e sem servidor DEV; não reaproveitar binário Debug como release. Não instalar ou promover automaticamente.

Provas nesta rodada: fonte DEV conferida, pnpm pin e dependências instalados, Vite HTTP e cliente HMR acessíveis em loopback, sessão persistente via systemd e relançamento idempotente; atalho Windows criado e relido. O primeiro lançamento por nohup sofreu SIGHUP, resolvido pela unidade transitória. O pacote anterior foi preservado; confirmação visual da nova janela e HMR dentro do WebView exigem prova específica da execução nativa, não apenas HTTP.

<!-- /CENTRALDARK_INSTALLER_ENGINE_ANATOMY_20261206 -->


### Ocorrência 2026-11-30 — identidade visual do atualizador

**Missão:** `FORJA_DESKTOP_INTEGRATION_LOCAL` · [PR #2199](https://github.com/ServerVpss/CentralDark/pull/2199) · [HUD #1977](https://github.com/ServerVpss/CentralDark/pull/1977).
**Estado:** ocorrência comprovada; modernização e contraprova ainda pendentes.
**Registro:** 30/11/2026, 14:59 BRT (UTC−03:00).
**Fonte canônica:** BOOT `8552647ecbca812b675ea32db1caf4774929e76c` → LEIA-ME-IA `805929672365128c0c43b87b1025402c6a66538b`.

#### Evidência da ocorrência

- Captura do executor: janela independente de atualização com fundo branco, texto cinza e loader neutro, enquanto a casca CentralDark · OS utiliza identidade escura e dourada. A tela exibia “Baixando atualizações”, 54 segundos decorridos. Não há evidência de falha do download nessa captura.
- Leitura real do log `HERMES_HOME/logs/desktop-update-handoff.log`: às 14:58:35 o hand-off adotou o marcador do Desktop PID 30764; às 14:58:37 abriu a janela de navegador em modo app; às 14:58:38 o Desktop encerrou; às 14:58:41 delegou ao Python PID 18548; às 14:58:53 entrou em `Downloading updates`. Bot PID 26772 e gateway PID 15232 ainda respondendo na leitura das 14:58:59. Perfil original do Bot e snapshot SQLite permaneciam presentes.
- O aviso anterior `Hermes backend start was superseded by a newer connection attempt` foi observado na casca. A atualização não é prova de que esse erro foi corrigido.
- Owner visual atual: `scripts/desktop-update/ui.html` (blob `3bb46376e26a13cac9028210abdb0963576ae3a6`): tema claro `#ffffff`, escuro neutro `#232323`, loader Fourier Flow herdado; `scripts/desktop-update/windows.ps1` (blob `f57ba2ce15a55904be5c5492cffd983524e50961`) fornece também fallback WinForms. A aparência não é reconciliada com os tokens CentralDark da casca.
- Referência visual existente: `apps/desktop/src/app/native-os/native-shell.css` (blob `71866d95e547ac6ef2f5d5fd3412c0285c1e0b3e`), com `--cdos-bg: #101113`, `--cdos-panel: #191a1d`, `--cdos-ink: #f1efec`, `--cdos-muted: #a3a4ab`, `--cdos-gold: #e6bd75`. Marca vetorial existente: `apps/desktop/src/components/brand-mark.tsx` (blob `8d4cc0eb698c911f1cfc6d1fcb53f2d5a9e227e1`), `CentralDarkEye` / `CentralDarkBrandMark`.

#### Delta de modernização — critérios de aceitação

- [ ] Reutilizar os tokens e a marca SVG existentes na janela de preparação, no shim HTML Windows/POSIX e no fallback nativo, sem segunda identidade visual nem novo atualizador.
- [ ] Preservar o loader existente, modernizando cor, tipografia, espaçamento, contraste, título e estados em PT-BR. Renderização deve continuar independente do processo Electron que encerra durante a atualização.
- [ ] Preservar contrato de `/progress`, tempo decorrido fornecido pelo owner, sinais reais de sucesso/erro/desconexão e relançamento automático. Não fabricar porcentagem quando o owner não fornecer progresso mensurável.
- [ ] Verificar tema e identidade em Windows, fallback e POSIX; provar estados preparação, download, instalação, conclusão, falha e desconexão, incluindo acessibilidade e legibilidade.
- [ ] Executar a suíte de atualização/boot existente e contraprova real em ciclo controlado; preservar perfis, estado, Bot, autenticação e rotinas. Não introduzir um segundo executor.
- [ ] Reconciliar o resultado e registrar a revisão efetivamente carregada, distinguindo código versionado de execução real.

**Limites:** não editar os arquivos da instalação que está sob atualização, não reiniciar serviços, não remover o perfil original. A modernização é um delta próprio, não condição para declarar o download bem-sucedido. O backup de emergência automático do Hermes estava desabilitado conforme log de 14:58:34; verificar política de backup em delta separado, sem alterar durante a atualização.

**Rastro anterior:** [contraprova física DISPLAY4](https://github.com/ServerVpss/CentralDark/pull/2199#issuecomment-7287081065), [recuperação ativa 0.81.2](https://github.com/ServerVpss/CentralDark/pull/2199#issuecomment-7286618948), [candidato estabilidade](https://github.com/ServerVpss/CentralDark/pull/2199#issuecomment-7286816268).

`FIXED_POINT=PENDENTE` — ocorrência registrada; implementação visual, testes e confirmação da atualização real ainda não executados.

### Central de releases — primeiro delta da triagem unificada

@code_ref: `apps/bootstrap-installer/src/lib/release-catalog.ts`, `src/routes/release-catalog.tsx`, `src/app.tsx`, `src/routes/welcome.tsx`, `src-tauri/tauri.conf.json`, `tests/release-catalog.test.mjs` (relativos a apps/bootstrap-installer).
@last_updated: 2026-11-30T18:49:59.139Z
Owner: instalador Tauri existente · missão FORJA_DESKTOP_INTEGRATION_LOCAL · PR #2199.

Intenção do CHEFE: uma entrada para triagem de instalações e atualizações Hermes/OpenBot e futuras superfícies; releases próprios e upstream visíveis separadamente. RO3Emu v1.0.38 (530c924fd6d223fd21bd285a620a4c6694bf2384) é referência de apresentação/empacotamento, não segundo instalador nem novo motor. O SDK .NET 11 não foi instalado: o delta utiliza o Tauri/React e o Design System existentes.

- Novo acesso **Central de releases** na tela inicial do instalador. Consulta somente leitura, cinco origens fixas (CentralDark, Centraldark-OS-Bot, CentralDarkDesktopCommanderMCP, NousResearch/hermes-agent, nightly-labs/openbot), até cinco publicações recentes por origem. Sem credenciais, sem download de assets, sem instalação ou atualização. Diferencia release estável/pré-release, fonte indisponível e lista vazia. Upstream é referência, não atualização autorizada. A CSP ganha somente o host HTTPS api.github.com.
- Mantém Forja, tela de progresso, IPC, contratos e botões de instalação anteriores. Reutiliza o CSS compartilhado e HackeryButton. Nenhum novo serviço, motor ou instalador. Compatibilidade e versões instaladas ainda não integram esta tela; não mostrar upgrade disponível sem prova.
- Prova Casa: fonte em `F:\tmp\centraldark-installer-unified-20261129\release-triage-lab\apps\bootstrap-installer`; testes Node 4/4 PASS (PID 18036); TypeScript passou antes do Vite; Vite inicialmente falhou por ausência do CSS compartilhado no laboratório. Restaurado o caminho a partir do owner GitHub (CSS do Desktop blob 8858e82e0f56947fd157fc26c4763039ce7a7624 e fontes existentes); reteste Vite PID 40068 exit 0, build em 2,91 s. Preview anterior PID 41420 substituído somente pelo Vite DEV PID 7280 na mesma porta 5175; HTTP 200, solicitação de abertura da janela executada, Bot PID26772 e RO3Emu PID19728 respondendo. Arquivos de fonte do delta conferidos por git hash-object: src/app.tsx 42519567e76ba9b8ac047112e87718a441b4d8c2; src/routes/welcome.tsx 198a1035d083e05c54c0416013f49d41f1ad9230; src-tauri/tauri.conf.json 25d10ac04ca402f342543183a31d5769012cb220; src/lib/release-catalog.ts b6e87ae6272945ff13098ccac0853873f945727a; src/routes/release-catalog.tsx c38aec71efae875832aa9a25bbf16499da3781d4; tests/release-catalog.test.mjs 721480d0f681900c0905e9e44154b347d176ee5b.
- Hermes fonte atual local bf485fb16247703702030b9cb49f0541d9a8c61d, handoff terminou 15:23 e relançou; reconexão e estabilidade não comprovadas. Bot 0.81.2, checkout 72fee0a57e734e783a104d2c339c55c589ff8761. Não alterar os perfis originais ou atualizar o fork a partir do feed oficial. O `electron-builder.yml` da main do fork Bot ainda referencia nightly-labs/openbot; reconciliar no owner apropriado após triagem.

**Próximo passo:** validar navegação/consulta real na janela DEV; integrar inventário nativo usando a raiz Hermes existente e CENTRALDARK_OPENBOT_ROOT; reconhecer instalação fonte/pacote e comparar versão/origem/hash/compatibilidade. Encaminhar os dois botões de atualização à central somente depois de teste da exclusão mútua, preservação de estado, rollback e relançamento. Nenhum release, merge, build nativo ou deploy novo autorizado neste delta.
FIXED_POINT_GLOBAL=PENDENTE.

### Casca do instalador — News / Hero / Dock (30/11/2026)

**Owner:** apps/bootstrap-installer · missão FORJA_DESKTOP_INTEGRATION_LOCAL, PR #2199. Base 847037ec09f90a63801c7469cc2ccafd68454caf. Intenção: reproduzir a organização do launcher RO3Emu v1.0.38 usando React/TypeScript/Tauri e os tokens/BrandMark/HackeryButton existentes. Referência visual e funcional, sem copiar código, arte GPLv3 ou migrar para C#/WPF. Sem dependência nova. Mantém a tela Welcome embutida no Desktop, os handlers, IPC, scripts, motores e o caminho de instalação.

- Abertura standalone: News à esquerda, identidade/ações no hero à direita, rodapé com ambiente, resultado das consultas e inventário ainda a validar. Fundo de ondas e luz em CSS; estados reais de consulta, sem notícias fabricadas. Seleção de uma publicação por origem (estável quando houver), forks primeiro, upstream referência; sem promoção automática. Prévia web sem execução nativa mantém Instalar desabilitado, exceto simulação DEV explícita `?fake=install`.
- Casa: PID2372, Node 5/5 e TypeScript/Vite passaram, mas o comando acessório Get-FileHash falhou. Primeira prova browser PID39768 identificou corte/sobreposição no rodapé e ajuste de layout estreito. Correção limitada ao grid/min-height/overflow e rodapé do instalador. Contraprova Playwright em Chrome PID42336: quatro viewports 880x620, 720x520, 1280x720 e 480x720; três ações contidas no hero, sem overflow horizontal, rodapé sem sobreposição. Navegação Catálogo, Forja (sem IPC nativo) e instalação simulada PASS; erros de página 0. Consulta real 5/5 origens respondidas. TypeScript e Vite retestados, exit 0; dist/index.html SHA256 14ee60b45e133e294c00575b86597828aeeb909cd5185d0b730b31bdb6efa62a. Captura visual real do browser `launcher-news-880.png`, SHA256 ff3d2041834a759b297bc2271a784f372a890d06764f3cb5db71c0bfa803d277, no laboratório de triagem.
- DEV existente PID7280, HTTP200; janela Chrome PID18032 HWND49682994 aberta com simulação explicitamente selecionada, título CENTRALDARK-OS. Bot PID26772 e RO3Emu PID19728 respondendo. Nenhum instalador produtivo, perfil ou motor alterado. PDF Gate CC2003 e Horn verificados no planejamento anterior (PID20192; EXTEND_MINIMALLY; não equivale a prova de runtime).
- Arquivos conferidos na Casa: src/routes/welcome.tsx a3fb80fae9458c194c93e43cbd54083843692f5b; src/lib/release-catalog.ts 4d89ee33673b4e84d9159ded8272d0f5702aeaf3; src/styles.css 0a2237dd01d4f09715ecfee30a0450b753a34a02; tests/release-catalog.test.mjs 58284aff1decefc1bd7710b86fc773ce46e8473f.

**Próximo passo:** validação visual do CHEFE, prova binário Tauri/IPC, integrar inventário e coordenar atualizadores Hermes/OpenBot sem concorrência, preservar dados e verificar rollback/relaunch. Sem merge ou release neste delta. FIXED_POINT global PENDENTE.

### Cursor game do instalador (30/11/2026)

**Owner:** apps/bootstrap-installer · GOAL_ID FORJA_DESKTOP_INTEGRATION_LOCAL · PR #2199. Base 832ac0997fbd9e4d823d0a652e68d4eb524669b0. Referência conferida: primeiro Ragnarok Offline, checkout local D:\Ragnarok\ragnarokoffline.app, Flux159/ragnarokoffline.app@20dafe55416937c9b89401d20ac135d18576a3ed, docs/MODDING.md (Cursor packs) e electron/ui-skin.js. A técnica separa imagens do sprite (cursors.spr), ações (cursors.act) e renderização da posição do mouse. roBrowserLegacy pin 85e03aaa7f3391e1bb94a7ea94cb64abab948521. Nenhum gráfico do jogo nem código GPL copiado; quadros SVG próprios CentralDark, inspirados na mão de game. Não é reprodução exata dos arquivos binários de Ragnarok.

- Componente GameCursor: seta dourada, mão pixelada nas ações, brilho em passos e pose pressionada, hotspot (3,3) constante; posição por eventos passivos, transform direto, sem render React por movimento, sem mouse sintético, sem novos processos/dependências. Overlay pointer-events:none, escopo restrito ao corpo do instalador, distinto do CUA/Halo. Cursor nativo preservado em edição de texto, titlebar/redimensionamento, redução de movimento, alto contraste, perda de foco, teclado e saída do ponteiro. Cleanup ao trocar tela e desmontar. Instalação, atualizador, dados e motores intactos.
- Provas: Node 5/5 do catálogo (PID31524), TypeScript/Vite aprovados. Primeiro teste browser detectou premissa de teste inadequada (pointerover automático após navegar pode reapresentar cursor); teste corrigido para exigir liberação da pose pressionada. Segundo teste detectou corrida no retorno de reduced-motion; corrigido handler para esconder somente quando preferência acessível ativa. Reteste Playwright PID29568 PASS, zero erros JS, build PASS. Repetição isolada PID27516 com fixtures de consulta vazia, sem depender do GitHub: ARROW_HOTSPOT, HAND_ANIMATION, PRESSED_NATIVE_CLICK_ROUTE, TEXT_INPUT_NATIVE, LEAVE_KEYBOARD_REDUCED_MOTION_BLUR PASS. Captura real launcher-cursor-hand.png no laboratório SHA256 ab8ec1b02cdcfef3aced79bd3ad6c08f976178970500c780fde4049896e2e2d6 (fixtures de notícias vazias); na primeira captura a consulta externa estava indisponível 0/5, não atribuir isso ao cursor. DEV PID7280 HTTP200; Bot PID26772 e RO3Emu PID19728 respondendo.
- Arquivos verificados na Casa: src/app.tsx aae66d8747a3622b50120166436734d0379fa85a; src/components/game-cursor.tsx 85f0d21fc6b4384527e85aa4ede809cc00e02b23; src/components/game-cursor.css aa7d75313c8923497a868d84bb16dfe40b0dadb1; tests/game-cursor.browser.mjs 49867e0f6f20ab13193b46660f6a35e214feae22.

**Limites:** teste em Chrome/preview DEV; Tauri nativo, validação visual do CHEFE e prova de alto contraste real permanecem pendentes. Não alterar cursor do Windows ou do Ragnarok. Próximo: validação visual e continuidade da triagem/inventário e coordenação única. FIXED_POINT global PENDENTE.

### Cursor game — órbita 32 px / 1000 ms (30/11/2026)

**Owner:** `apps/bootstrap-installer` · missão `FORJA_DESKTOP_INTEGRATION_LOCAL` · PR #2199. Base `74b2a0bf7b9ff6151c5c29a814d60f499c3f73b3`. Intenção do CHEFE: manter o cursor no mesmo diâmetro visual e adicionar loop de giro contínuo, fluido e com aparência nativa de game, sem alterar React/TypeScript/Tauri/Rust nem o hotspot.

- Cursor total permanece 32×32 px. O elemento visual que gira é apenas o grupo interno `.centraldark-cursor-orbit-rotor`; a caixa externa do cursor não é rotacionada. Isso evita a expansão geométrica da bounding box causada pela rotação de um quadrado e preserva o hotspot (3,3).
- Animação: `centraldark-cursor-orbit-spin 1000ms linear infinite`, 0→360°, `transform-origin: 16px 16px`, `transform-box: view-box`. A seta/mão permanecem legíveis; somente o aro com marcadores gira. `prefers-reduced-motion` e `forced-colors` desativam a animação.
- Contraprova: primeira versão girava o SVG externo e o teste encontrou bounding box ≈33,89 px durante a rotação. O rotor foi movido para um `<g>` interno. Reteste PID34804: TypeScript/Vite PASS; Playwright `ORBIT_32PX_1000MS_LINEAR_INFINITE=PASS`, hotspot, mão, clique/rota, input nativo, saída/teclado/reduced-motion/blur PASS, zero page errors.
- Medição temporal independente PID22736: em 250 ms o rotor avançou 91,25°, coerente com 360°/s; `ROTATION_PROGRESS=PASS`. DEV HTTP 200. Captura `launcher-cursor-hand.png` no laboratório SHA256 `d31560f05c3929125d33f183adea824ac192abac5de7ad70d5e14f787ff6ad33`.
- O valor de 1000 ms é a parametrização solicitada pelo CHEFE nesta missão; não está sendo alegado como métrica extraída dos arquivos binários `cursors.spr/cursors.act` do Ragnarok. A arquitetura de referência do Ragnarok Offline foi confirmada anteriormente, mas nenhum asset do jogo foi copiado.

Arquivos locais verificados: `src/app.tsx` aae66d8747a3622b50120166436734d0379fa85a; `src/components/game-cursor.tsx` f022e154736e4dd63224f6d36b9613922548814c; `src/components/game-cursor.css` 04aa100cda780c5805cf0bb35629bfaecdbb081b; `tests/game-cursor.browser.mjs` d4d7b0aa416ac3b096832bc5bf150ac0d10c709b.

**Limites:** prova atual em Chrome/preview DEV; compilação e interação Tauri nativas ainda pendentes. FIXED_POINT global PENDENTE.

### Correção visual com Ragnarok Offline vivo (30/11/2026)

**Owner:** `apps/bootstrap-installer` · missão `FORJA_DESKTOP_INTEGRATION_LOCAL` · PR #2199. Base `7a75a8e573f03f6f26fc7beef730329269f28ad1`.

O primeiro Ragnarok Offline foi aberto como referência viva em `D:\Ragnarok\RagnarokOffline-runtime\app\Ragnarok Offline.exe`. A instância principal PID 18968 chegou à tela jogável do roBrowserLegacy; UI Automation confirmou personagem `centealdark`, Novice, nível 3. Captura local `D:\Ragnarok\ragnarok-live-reference.png` SHA256 `793cc664bf1989623f19609fea4140567d04e4d2fd85daeeb7058310ed5f5115`. O jogo permanece aberto; nenhum estado de jogo foi modificado por este delta.

A foto do CHEFE revelou três defeitos no instalador DEV: marca opticamente desalinhada, olho estático e `CENTRALDARK-OS` quebrando em duas linhas.

- **Marca:** `BrandMark` foi refeito com geometria simétrica em torno de (16,16), separando retícula, pálpebra e gaze. A moldura interna herdada foi neutralizada apenas no hero. Contraprova Playwright: centros geométricos do container, marca e SVG coincidem.
- **Olho:** no hero standalone a retícula gira continuamente em 4,2 s linear e a gaze se desloca em 2,6 s ease-in-out, com glow respirando em 2,2 s. Titlebar e usos embutidos permanecem sem essa animação. `prefers-reduced-motion` e `forced-colors` desligam as animações.
- **Nome:** `CENTRALDARK-OS` agora usa `white-space: nowrap`, sem quebra por palavra, com `font-size: clamp(28px, 4.2vw, 37px)`. Prova em 880×620, 720×520, 1280×720 e 480×720: uma linha, sem overflow.
- **Regressão:** catálogo Node 5/5, TypeScript e Vite PASS. Cursor game anterior passou novamente: hotspot, mão, órbita 32 px/1000 ms, clique/rota, input nativo, teclado, reduced-motion e blur; zero erros de página. Screenshot de QA `launcher-logo-eye-fixed.png` criado no laboratório.
- Primeira prova do alinhamento detectou deslocamento de 1 px do SVG devido à moldura interna herdada; a moldura foi removida somente no hero. Uma prova posterior falhou por seletor ambíguo (dois olhos: titlebar + hero); o teste foi restringido ao hero. Outra contraprova detectou crescimento excessivo do título em 1280 px; o teto foi reduzido de 46 px para 37 px e todos os viewports passaram.

Arquivos verificados na Casa: `src/components/brand-mark.tsx` 18243bff49a7a39aaf8e16324121879c1b1e3233; `src/styles.css` 636099de5656b2a77bccfc55ff7bf732d853087a.

**Limites:** prova visual atual é Chrome/DEV; Tauri nativo continua pendente. O Ragnarok Offline é referência de comportamento/qualidade, não dependência do instalador. FIXED_POINT global PENDENTE.

### Cursor Ragnarok real — asset local, renderer versionado (30/11/2026)

**Owner:** `apps/bootstrap-installer` · missão `FORJA_DESKTOP_INTEGRATION_LOCAL` · PR #2199.

O cursor não é mais uma aproximação SVG. O Monitor 4 real foi conferido com o Ragnarok Offline aberto. O servidor de assets local entregou os binários usados pelo roBrowser: `data/sprite/cursors.spr` (15.259 bytes, SHA256 `e7ef9996db5f46acf6e9ebea9c35e8cb3ca72ce05df15148e20ea20532d63d3b`) e `cursors.act` (13.420 bytes, SHA256 `6b8ccda1939f47930044d349c5e6e42ebf1b25ee64f42b45edbacfb9f62fd743`). O próprio roBrowser decodificou os arquivos e a folha de sprites foi exportada por canvas: 2.200×50, 44 células de 50×50, 15.882 bytes, SHA256 `e40df97a6c34719e7593573aa0093404e729cf3cc1c773b1999412530b340a82`.

O ACT v2.5 foi lido integralmente (13.420/13.420 bytes). A ação DEFAULT contém 11 slots, delay-base 50 ms e o CursorManager aplica multiplicador 2×; sequência visual observada pelo runtime: `[0,1,2,3,4,5,0,0,0,0,0]` em 100 ms por slot, ciclo 1.100 ms. O renderer do instalador usa exatamente essa folha/grade/tempo. Nenhum SPR, ACT, PNG ou ANI proprietário é versionado ou empacotado: a Casa materializa os bytes em `%APPDATA%\CentralDark\assets\ragnarok-cursor`; se o asset não existir ou falhar na validação, o cursor nativo permanece.

Provas locais: TypeScript e Vite PASS; `cargo check` do instalador PASS; DEV confirmou `50px × 50px`, `background-size: 2200px 50px`, posição real e mudança de frame. O comando Tauri valida PNG, tamanho e dimensões antes de fornecer a folha ao React.

**Monitor 4:** a materialização também gerou `ragnarok-default-monitor4.ani` local a partir dos mesmos seis frames distintos, sequência de 11 passos e 6 jiffies (100 ms) por passo. SHA256 local `43381697cf0b70c57b2b7b3c9601510607489937e4f453fbd54cefba5dbdd5ff`; `LoadCursorFromFileW` PASS. A ativação monitor-aware pertence ao owner Halo e é provada separadamente.

**Limite:** os assets vêm dos arquivos de jogo do próprio usuário; este repositório contém apenas integração e fallback. FIXED_POINT global continua pendente até a prova do Halo/Monitor 4 e Tauri nativo visual.

### Cursor CLICK original — mão animada nos menus (30/11/2026)

**Owner:** `apps/bootstrap-installer` · PR #2199 · continuidade FORJA_DESKTOP_INTEGRATION_LOCAL.

O ACT local v2.5 foi lido integralmente (13.420/13.420 bytes). A ação CLICK tem três slots com índices SPR 7,8,8 e delay-base 100 ms. O CursorManager usa multiplicador DEFAULT 2 para esta ação. A folha compilada pelo roBrowser exibiu os quadros 13,14,14 em 200/400 ms (ciclo 600 ms), e quadro 14 ao pressionar. O instalador usa estes mesmos quadros, hotspot (0,0), sem redesenho. Botões/links/menus semânticos: seta → mão → pressionado → seta; campos de edição e controles especiais mantêm cursor nativo. Reduced motion mantém o primeiro quadro da pose; teclado, blur e ausência do asset restauram o cursor nativo.

Provas: catálogo 5/5; TypeScript e Vite build PASS (PID22532). Playwright PID10444 leu o asset local via DEV e comparou byte a byte com a folha de SHA256 `e40df97a6c34719e7593573aa0093404e729cf3cc1c773b1999412530b340a82`. Hover real sobre Central de releases: alterações em 185,585,785,1185 ms, coerentes com 200/400 ms. `ARROW_HAND_PRESSED_EXIT_REDUCED_KEYBOARD=PASS`; `MISSING_ASSET_NATIVE_FALLBACK=PASS`; zero page errors. O teste de fixture sintética para execução sem asset existe, mas a rodada desta Casa usou exclusivamente o asset original.

A cópia de laboratório anteriormente em public/ foi retirada para backup local; a rota Vite DEV agora serve o arquivo somente via loopback e nunca o inclui em dist/. `NO_GAME_ASSET_IN_DIST=PASS`. CSP Tauri permite `blob:` em img-src para o renderer local. Nenhum byte do jogo foi publicado no Git. Tauri nativo visual ainda precisa de prova. DEV reiniciado após ECONNREFUSED; HTTP200. Halo nativo tem prova separada no owner docs/RELEASE.md.

<!-- CENTRALDARK_RO3EMU_PATCHER_REUSE_20261130 -->
### Atualizador unificado — absorção de capacidades RO3Emu (30/11/2026)

**GOAL_ID:** FORJA_DESKTOP_INTEGRATION_LOCAL · **PR:** #2199 · **Owner:** apps/bootstrap-installer (orquestração), hermes_cli/update_cmd_zip.py (ZIP), pm/downloader.py (transporte existente).

Referência fixada: aethai/ro3emu-server@530c924fd6d223fd21bd285a620a4c6694bf2384, `docs/guide/launcher.md` (65e31222dd72397c9377965fa21c089869d65b76), `src/Ro3Emu.Patcher/Ro3Emu.Patcher.csproj` (1f970f012b4e2153ac7006d388048760418a42af). Licença upstream GPLv3 (2a000655e93f84c8d458d702e13a0f682a45cf45); CentralDark MIT (75410e73319c72cd3e991a501c5455eb78f38375). Reutilização por capacidade/arquitetura; nenhum código ou asset do RO3Emu foi importado.

**REUSE:** `pm/downloader.py` (31669d3da287e1fdfe4929db640748c1c3780a76) já possui download paralelo, Range, sidecar durável, trava por URL, SHA256 quando disponível e publicação atômica. `hermes_cli/update_cmd_zip.py` e `_early_recovery_zip.py` já possuem staging na mesma unidade, journal, exclusão mútua, preservação de entradas e recuperação. O updater Rust chama o CLI existente; não criar segundo motor.

**EXTEND realizado:** `_download_and_swap_zip` substitui urlretrieve de rede por `_fetch_update_zip` → PM Download, com retomada condicional a Range e identidade forte. Mantém o caminho file:// dos fixtures locais, a verificação de commit do ZIP antes de staging e toda a cadeia transacional já existente. Logs de progresso por faixa de 10%. O endpoint ZIP atual não fornece SHA256 pinado neste fluxo; a identidade do commit e o ETag não equivalem a uma assinatura criptográfica do artefato.

**Prova da Casa:** laboratório isolado `F:\tmp\centraldark-installer-unified-20261129\ro3emu-patch-lab`, fontes do HEAD fixado via GitHub, Python 3.11.16 do runtime existente (sem alteração do runtime). PID23312, exit 0: unittest 5/5, 2,954 s. Servidor loopback real, ZIP de 5.243.076 bytes: pausa após 2.097.152 bytes duráveis e retomada dos 3.145.924 restantes, sem requisitar faixa já gravada; conteúdo final idêntico e commit do arquivo conferido. Mudança de ETag recomeça integralmente, servidor sem Range faz download completo, HTTP não autorizado preserva destino anterior, arquivo local continua suportado. PID23824: análise sintática dos quatro arquivos de teste e encadeamento do helper com extração/identidade/journal PASS. `pytest` não instalado no Python da Casa: a suíte anterior de swap/fallback não foi executada integralmente; mocks existentes foram redirecionados para o limite novo e tiveram sintaxe conferida. Nenhum update de produção foi executado; não há benchmark de CDN real.

**Continuidade no mesmo PR e owner, não criar outro daemon:**
1. Inventário e escolha explícita de versões dos componentes Hermes/OpenBot, reutilizar inventário Core e adaptadores existentes.
2. Reconciliar downloads binários incrementais por componente: primeiro conferir Git incremental e blockmap/differential do electron-updater, então avaliar FastCDC/Zstandard + manifesto imutável + chunks com hash para artefatos próprios que não tenham mecanismo adequado. O publisher deve materializar chunks/manifestos antes de anunciar o canal. Provar instalação/reparo/retomada, deduplicação e redução de bytes com fixtures; não confundir teste ZIP/Range com patch diferencial entre versões.
3. Conectar o mecanismo escolhido à coordenação única do updater Rust/IPC e às ações da Central de Releases; preservar dados, contas, conversas, plugins e configuração.
4. Reutilizar o handoff nativo e comprovar autoatualização do instalador, rollback, relaunch e recuperação em Windows e Linux/Forja. Sem publicar release ou merge antes de contraprova aplicável.

**FIXED_POINT:** transporte ZIP em laboratório aprovado; patch diferencial FastCDC/Zstd, distribuição/publisher, integração OpenBot, autoatualização e prova integral Tauri permanecem PENDENTES. FIXED_POINT global PENDENTE.
<!-- /CENTRALDARK_RO3EMU_PATCHER_REUSE_20261130 -->

### Central de Releases no Cockpit — catálogo único (30/11/2026)

Owner: missão FORJA_DESKTOP_INTEGRATION_LOCAL, PR #2199. A descoberta de releases do instalador passa a compartilhar a implementação em `CentralDark-Core/apps/instinto-superior/src/lib/release-catalog.ts`; o caminho anterior do instalador é um reexport de compatibilidade. `CentralReleases.tsx` projeta esse catálogo no cabeçalho autenticado do Cockpit, junto ao sininho existente. Consulta inicial após 12 s, periódica a cada hora, consulta manual e popup para publicação estável mais recente que a primeira observação bem-sucedida da sessão. Falhas parciais não apagam a baseline; pré-release não dispara popup. A lista separa fork candidato de fornecedor de referência. Não compara ainda a versão instalada nem autoriza download, instalação, promoção, merge ou reinício.

Decisão do CHEFE: OpenBot tem preferência operacional para automações/Work e interação visual pelo Halo existente, não exclusividade de capacidades. CentralDark coordena a aprovação e distribuição; Hermes preserva o motor técnico; sem orquestrador, Halo ou updater paralelo. Integração funcional OpenBot/Halo ainda requer contraprova própria. Hermes (Casa PID 29176, exit 0) identificou contratos de blockmap em OpenBot `scripts/verify-update-artifacts.ts` e `.github/workflows/release.yml`, e em Hermes `scripts/bundles/channel_artifacts.py` e `.github/workflows/desktop-bundled-release.yml`. O feed do fork Bot não possui release localizada; não instalar a partir do upstream. Reusar os atualizadores nativos e avaliar FastCDC/Zstd somente para lacunas dos artefatos próprios.

Prova Casa: laboratório isolado `F:\\tmp\\centraldark-installer-unified-20261129\\cockpit-release-lab`, base `3e57351e91281438bff049a3fa5995a1d26fbba0`. PID 4988 exit 0: Node 7/7, TypeScript do componente PASS. PID 30496 exit 0: Vite 8.3.8, build do componente isolado 11,92 s, 1827 módulos; sintaxe CockpitShell PASS e cinco blobs de código locais iguais aos objetos publicados no GitHub. Não é build integral do Cockpit ou instalador, nem prova visual/nativa. Produção e perfis preservados. Popup é somente leitura; seleção de novidades via PR/issue e integração IPC com inventário/atualizadores ficam pendentes no owner existente. FIXED_POINT global PENDENTE.

### Inventário local de releases e contraprova do popup (30/11/2026)

Mesmo owner e PR #2199. O comando Tauri fixo `get_release_inventory` lê evidências locais, sem aceitar caminho ou comando do renderer: stamp Hermes, commit do checkout quando disponível e metadados de produto OpenBot no Windows, com feed configurado tratado apenas como informação. Stamp ausente, inválido, divergente do HEAD ou plataforma não medida permanecem desconhecidos; não executar aplicativo nem atualizar. A Central de Releases do instalador apresenta ambas as observações e compara somente versões estáveis numéricas das referências upstream, nunca equipara tag a identidade do código, compatibilidade ou autorização de instalação. A comparação é compartilhada no catálogo único.

Prova Casa, laboratório isolado `F:\\tmp\\centraldark-installer-unified-20261129\\cockpit-release-lab`: popup Chrome com fixtures PID 22668 exit 0, 15 consultas interceptadas, baseline sem aviso, abertura automática, ausência de duplicação, upstream distinto e zero erros JS; captura SHA256 506ccc1c12b8cc327caecdb432b1281e4daff199dece97a725657b8ff89a558b. Node PID 25548 8/8 exit 0. Rust/Tauri PID 27872 4/4 exit 0, 109 testes fora do filtro: Hermes 0.23.1, stamp dirty, commit bf485fb16247703702030b9cb49f0541d9a8c61d; OpenBot 0.81.2, feed nightly-labs/openbot. TypeScript PID 11008 PASS; Vite PID 30520 exit 0, 1872 módulos, 2,93 s. Corrigidos somente no laboratório: limites do comando Windows, junções PNPM relativas, fixture Rust ausente e CSS/fontes compartilhados do Desktop (blobs conferidos). Sete blobs de código locais publicados e verificados PID 30624 exit 0. Sem instalação de dependências, alteração dos perfis ou atualização de produção. O build Rust avisou que não há pin resolvido para execução do binário sem parâmetros DEV; teste unitário não prova a janela nativa nem o IPC ponta a ponta. Build integral do Cockpit e prova visual instalada continuam pendentes, assim como seleção upstream via PR/issue, canais próprios, coordenação de atualização e FastCDC/Zstd para lacunas reais. FIXED_POINT global PENDENTE.

### Triagem seletiva upstream e prova da janela nativa (01/12/2026 UTC)

O catálogo único oferece links de leitura da release, busca de Issue e PR existentes e rascunho de avaliação por publicação upstream. O registro usa o funil de Issues de ServerVpss/CentralDark (has_issues=true; no fork Bot, false), sem alterar settings. A integração futura pertence ao fork correspondente. O rascunho inclui fonte, canal, destino e seleção manual de melhorias e exclusões, dependências, testes e SHA; não cria automaticamente Issue, PR, merge ou instalação. Tags e origens são limitadas. Cockpit e instalador reutilizam o mesmo gerador de links; o instalador usa o plugin opener existente em Tauri. Correção pontual: o inicializador não registra eventos IPC em prévia web sem Tauri.

Provas Casa: PID 8464 Node 10/10; PID 12512 TypeScript e build isolado Cockpit PASS; PID 33380 TypeScript e Vite integral do instalador PASS, Chrome verificou links em ambas as superfícies com releases fixture, zero erros JS e sem navegação externa. PID 1976 conferiu cinco blobs de código. As falhas iniciais de teste (nome acessível com colchetes e tentativa de registrar IPC em navegador comum) foram corrigidas.

Prova nativa do inventário do HEAD anterior 05b9d3bf7681a2716057ee19bc752a5876d298a8: PID 14672 cargo build offline bin Hermes-Setup com tauri/custom-protocol, identificador de laboratório separado e frontendDist dist-lab; executável blob eb7f17e4d8fc653d9a0d459f4da9ad3c08784979, exit 0. CDP indisponível; UIA inicial selecionou janela auxiliar, segunda leitura separou nomes/versões em elementos distintos. Reteste PID 33120 exit 0, janela Tauri visível HWND 31133914, processo 33476, acionamento do botão Central de releases, UI real confirmou Hermes 0.23.1 / stamp bf485fb16247703702030b9cb49f0541d9a8c61d e OpenBot 0.81.2 / feed nightly-labs/openbot. Processo de laboratório encerrado. Prova IPC do inventário nativo anterior válida: Rust inalterado neste delta. O novo acionamento do opener no binário Tauri não foi testado ponta a ponta; Chrome verificou a URL sem abrir GitHub. Build integral do Cockpit, feed próprio Bot, criação efetiva de Issue/PR, seletor por commit, instalação/update, coordenação e diferencial para lacunas próprias permanecem pendentes. Sem merge/deploy/alteração dos perfis produtivos. O HEAD avançou em paralelo para 80d622b2d4a6f914fbe77bab62c96eadb6626105; BOOT e LEIA revalidados, Skill Mãe atualizada preservada, seis blobs de base do delta idênticos. FIXED_POINT global PENDENTE.
