<p align="center">
  <img src="assets/brand/wordmark.svg" alt="CentralDark Halo" width="490">
</p>

<p align="center">
  <strong>CentralDark Halo: live status — know it is working from any window.</strong><br>
  A local-only screen-edge signal for working, waiting, and done.
</p>

<p align="center">
  <a href="docs/RELEASE.md"><img alt="Download for macOS" src="https://img.shields.io/badge/Download_for-macOS-00bfd8?style=for-the-badge"></a>
  <a href="docs/RELEASE.md"><img alt="Download for Windows" src="https://img.shields.io/badge/Download_for-Windows-00bfd8?style=for-the-badge"></a>
  <a href="README_CN.md"><img alt="中文" src="https://img.shields.io/badge/文档-中文-ff5d96?style=for-the-badge"></a>
</p>

<p align="center">
  <a href="demo/hero.html">Hero preview - CentralDark Halo source</a>
</p>

<!-- CENTRALDARK_ROOT_DOCS_SYNC_20261115 -->
## CentralDark Agente Remoto — próximo candidato v0.1.9

LAST_UPDATED_UTC=2026-11-15T04:14:35.517Z
**Estado: desenvolvimento (DRAFT), ainda não publicado.** A versão declarada nos manifests e nas instruções históricas abaixo continua **0.1.8**.

O novo aplicativo de atendimento remoto utiliza a interface React sobre Tauri/Rust com o Halo visual preservado. No Windows, a janela moderna possui os controles nativos de minimizar, maximizar/restaurar, redimensionar e ocultar para a bandeja. O painel adapta cartões e formulários a janelas estreitas. O Bridge Electron original permanece preservado para outro projeto; não faz parte da nova interface leve.

**Segurança:** autenticação da conta não equivale à autorização de pareamento, atendimento ou elevação administrativa. A conexão local, a rede privada e o MCP público são verificados separadamente. O atendimento remoto só pode ser disponibilizado após consentimento e contraprovas reais; a inicialização do motor nativo e a recuperação da sessão após reiniciar ainda estão pendentes.

**Para testar em DEV:** usar o projeto React/Tauri existente. Não instalar o executável de depuração como Release. Consultar docs/ARCHITECTURE.md, docs/INSTALLATION.md e docs/RELEASE.md. O estado da v0.1.9 e seus gates estão em docs/RELEASE_NOTES_v0.1.9.md.

**Nota:** as descrições de sinalização local, privacidade e pacotes 0.1.8 nas seções abaixo são do Halo anterior e não constituem promessas sobre o módulo de atendimento remoto 0.1.9.
<!-- /CENTRALDARK_ROOT_DOCS_SYNC_20261115 -->
## One glance. Zero interruption.

| Operational state | Halo | Meaning |
|---|---|---|
| **Working** | Cyan-blue flow | Your turn is actively running |
| **Needs you** | Amber pulse + notification | A permission decision is waiting |
| **Completed** | Green clockwise sweep | The turn finished |
| **Idle** | Invisible | No overlay and no animation |

The overlay never accepts focus and every mouse click passes through to the app
underneath it. Every connected display gets its own synchronized edge overlay.
When idle, all overlay windows are hidden. Native filesystem events are backed
by a bounded check of only the eight most recent session files.

## Local release packages

| Platform | Package |
|---|---|
| macOS 11+ (Intel + Apple Silicon) | [Download for macOS](docs/RELEASE.md) |
| Windows 10/11 | [Download for Windows](docs/RELEASE.md) |

The first release is unsigned. On macOS, right-click **CentralDark Halo.app** and
choose **Open** the first time. Real-device smoke testing is complete on macOS
Intel; Apple Silicon and Windows packages are built in CI and are explicitly
not presented as real-hardware validation. The macOS package is one app that
contains both Intel `x86_64` and Apple Silicon `arm64` code.

## Install in under a minute

### macOS

1. Download and extract `CentralDark-Halo-macOS-Universal-v0.1.8.zip`.
2. Run **Install CentralDark Halo.command**.
3. Right-click **CentralDark Halo.app** → **Open** on first launch.
4. Use a configured compatible activity source. Halo follows its lifecycle events.
5. Choose **Demo Mode** from the menu-bar icon.

The per-user installer copies the app to `~/Applications`. It does not add a
Codex Hook or ask for a trust confirmation. If an earlier Halo release added
its own marked hooks, the installer removes only those obsolete entries.

### Windows

1. Download and extract `CentralDark-Halo-Windows-x64-v0.1.8.zip`.
2. Run `Install-CentralDark-Halo.ps1` with PowerShell.
3. Use the configured local integration; no additional Hook is required.
4. Choose **Demo Mode** from the tray icon.

No administrator permission or system-level `Program Files` write is required.

## Three personalities

- **Cyber Blue** — cool cyan flow, amber attention, vivid green completion.
- **Sakura** — pink-violet motion with a warmer, softer glow.
- **Minimal** — a restrained top bar for distraction-sensitive setups.

Switch themes, toggle Halo, run Demo Mode, enable Start at Login, or open logs
from the native tray menu. Preferences persist across restarts.

## How it works

```text
Codex Desktop session lifecycle record
       │  task_started / task_complete only
       ▼
native watcher + bounded recent-session fallback
       ▼
Rust state machine ──Tauri event──▶ click-through React/CSS overlay
```

Halo observes only Codex Desktop's local `task_started` and `task_complete`
records. It never parses, stores, or logs prompt/tool payloads. State timeouts
return abandoned states to idle.

There is no HTTP server, WebSocket, cloud service, database, updater, account,
or analytics endpoint.

## Privacy by construction

Halo reads local lifecycle record types only; it never stores prompts, tool
inputs, responses, source code, paths, tokens, or environment variables. Logs
contain operational state transitions and errors only. See
[Privacy](docs/PRIVACY.md) and [Security](SECURITY.md).

## Performance

The performance design is intentionally boring:

- native filesystem notifications plus a 500 ms check limited to eight recent
  session files;
- hidden overlay and no CSS animation in idle;
- transform/opacity-first edge animations;
- one cancellable timeout worker instead of one sleeping thread per event;
- a 197.61 KB production JavaScript bundle (62.21 KB gzip).

The overlay remains hidden with no CSS animation while idle. The fallback reads
file metadata only for a bounded recent set rather than rescanning session
history. Apple Silicon and Windows remain CI-only validation.

## Build

Requirements: Node.js 22.12+, pnpm 9+, stable Rust, and the Tauri 2 platform
prerequisites.

```bash
pnpm install
pnpm check
cargo test --manifest-path src-tauri/Cargo.toml
pnpm tauri dev
```

Release packaging:

```bash
# macOS: real Universal .app, installers, hooks, README, ZIP
bash scripts/release/package-macos.sh 0.1.8

# Windows PowerShell
./scripts/release/package-windows.ps1 0.1.8
```

CI builds and verifies macOS Intel, macOS ARM64, macOS Universal, and Windows
x64 outputs. See [Release guide](docs/RELEASE.md) and
[Architecture](docs/ARCHITECTURE.md).

## Uninstall cleanly

Run the uninstaller included in the ZIP. It removes only Halo's current hook
handlers from the current config, so hooks added by the user after installation
remain intact. It also removes the app and login item; settings/log deletion is
opt-in (`--purge` on macOS or `-Purge` on Windows).

## Contributing

Issues and focused pull requests are welcome. Please read
[CONTRIBUTING.md](CONTRIBUTING.md). Visual changes should include a recording;
state, timeout, hook, and installer changes should include tests.

## Scope

Version 0.1 is multi-monitor, unsigned, and local-only. Signing/notarization,
DMG/MSI packaging, and additional themes belong to future releases.

CentralDark Halo is an independent community project and is not affiliated with or
endorsed by OpenAI. “Codex” is used only to describe compatibility.

## License

[MIT](LICENSE)


<!-- CENTRALDARK_AGENT_WINDOWS_TREE_20261115 -->
## Arvore-alvo Agente Remoto v0.1.9 (ainda DRAFT)
TREE_LAST_UPDATED_UTC=2026-11-15T04:14:35.517Z
O executavel desejado combina React, Tauri e MCP Rust no mesmo
processo; a distribuicao usara NSIS currentUser/perMachine e
dados separados em LocalAppData/CentralDark/AgenteRemoto.
Paths NOMINAIS, mapa CURRENT/TARGET e gates: docs/INSTALLATION.md.
Nenhum motor Rust integrado ou instalador 0.1.9 foi comprovado.
<!-- /CENTRALDARK_AGENT_WINDOWS_TREE_20261115 -->

## Avisos nativos privados no Windows

O canal privado já existente por conta só habilita avisos para o dispositivo autenticado e pareado. A inscrição não reinicia por renderizações do painel; perda de autenticação ou pareamento encerra a inscrição. Os diagnósticos recebem apenas estados conhecidos, sem log de payload. O texto do teste é fixo e não inicia atendimento.

**Recibo CD-NOTIFICACAO-ESTAVEL-20261208.** No pacote de desenvolvimento instalado, o teste neutro de 08/12/2026 registrou: publicação 14:11:03.847Z, recebimento no Agente 14:11:04.909Z e entrada na Central de Notificações até 14:11:06.300Z. Binário instalado SHA-256: cedf88cf3c65be58cb1bc9cbc779188d01f5e68535f5e93de59a46d8ace5b913. A atribuição do Windows usou o nome do produto e o olho oficial. Banner flutuante, recepção offline e distribuição não foram comprovados. A prova de instalação é da bancada; não é prova de instalação deste commit.

**Troca controlada já autorizada.** Confirmar PID, caminho, sessão, atividade e backup; tentar a saída nativa do Agente. Se a saída nativa não estiver acessível e não houver trabalho local a preservar, encerrar somente o PID comprovado, conferir a saída e executar o instalador validado uma vez. Não interromper serviços ou agentes independentes. Confirmar SHA instalado, janela e resultado do teste. Pedir intervenção apenas se a segurança ou a autorização necessária não puder ser estabelecida.
