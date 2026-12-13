//! Hermes Setup — Tauri entrypoint.
//!
//! Spawns a single window pointed at the React frontend (apps/bootstrap-installer/src/).
//! All install-time work lives in `bootstrap.rs` and is invoked through the Tauri
//! commands registered at the bottom of `run()`.
//!
//! The Windows-subsystem strip lives on the binary crate (src/main.rs), not
//! here — a crate-level attribute on a lib doesn't propagate to the linker
//! flags of the executable that consumes it.

mod bootstrap;
mod events;
mod forja;
mod install_script;
mod marker;
mod powershell;
mod paths;
mod presentation;
mod release_inventory;
mod update;

use std::sync::Arc;
use tauri::Manager;
use tokio::sync::Mutex;

/// How the installer was invoked. Resolved once from the process args in
/// `run()` and exposed to the frontend via `get_mode` so it can route to the
/// install flow (first-run onboarding) or the update flow (driven by the
/// desktop app handing off via `Hermes-Setup.exe --update`).
///
/// Bare launch (double-click, first-run) => Install.
/// `--update` (spawned by the desktop's "Update" button) => Update.
#[derive(Debug, Clone, Copy, PartialEq, Eq, serde::Serialize)]
#[serde(rename_all = "lowercase")]
pub enum AppMode {
    Install,
    Update,
    Presentation,
}

fn presentation_port_from_args<I, S>(args: I) -> Result<Option<u16>, String>
where I: IntoIterator<Item=S>, S: AsRef<str> {
    let args: Vec<String> = args.into_iter().map(|a| a.as_ref().to_owned()).collect();
    let mut port = None;
    for arg in &args {
        if let Some(raw) = arg.strip_prefix("--presentation-only=") {
            if port.is_some() { return Err("duplicate presentation mode".into()); }
            let value = raw.parse::<u16>().map_err(|_| "invalid presentation port")?;
            if value == 0 { return Err("invalid presentation port".into()); }
            port = Some(value);
        } else if arg == "--presentation-only" { return Err("presentation mode requires a loopback port".into()); }
    }
    if port.is_some() && args.len() != 1 { return Err("presentation mode cannot be combined with other modes".into()); }
    Ok(port)
}

impl AppMode {
    /// Resolve the mode from an argument iterator. Anything containing the
    /// `--update` flag selects Update; otherwise Install. Kept arg-iterator
    /// generic (not reading `std::env` directly) so it's unit-testable.
    pub fn from_args<I, S>(args: I) -> Self
    where
        I: IntoIterator<Item = S>,
        S: AsRef<str>,
    {
        for a in args {
            if a.as_ref() == "--update" {
                return AppMode::Update;
            }
        }
        AppMode::Install
    }
}

/// Returns true when the args request a forced installer UI (repair/reinstall)
/// via `--reinstall` or `--repair`, which overrides the macOS launcher
/// fast-path so a broken install can be repaired. Arg-iterator generic so it's
/// unit-testable, mirroring `AppMode::from_args`. Independent of mode selection:
/// these flags never flip Install<->Update.
pub fn force_setup_from_args<I, S>(args: I) -> bool
where
    I: IntoIterator<Item = S>,
    S: AsRef<str>,
{
    args.into_iter()
        .any(|a| a.as_ref() == "--reinstall" || a.as_ref() == "--repair")
}

pub(crate) fn ensure_motor_allowed(mode: AppMode) -> Result<(), String> {
    if mode == AppMode::Presentation { Err("update presentation cannot start installer or updater".into()) } else { Ok(()) }
}

/// Whether an already-installed launch must hand off before Tauri/AppKit.
///
/// The runtime's default activation policy is Regular. Entering it registers
/// this bootstrap process as a Dock app even when Info.plist sets
/// `LSUIElement`, and the real desktop is a different bundle id, so that
/// registration is a second Hermes icon. Update, repair, and non-macOS
/// launches still build the installer UI. The installed-on-disk check is I/O
/// and stays with the caller.
pub fn handoff_before_appkit(is_macos: bool, mode: AppMode, force_setup: bool) -> bool {
    is_macos && mode == AppMode::Install && !force_setup
}

/// Process-wide install state, shared across Tauri commands.
///
/// The bootstrap is a one-shot, single-tenant process — we only need one
/// of these per window. `Arc<Mutex<...>>` lets command handlers grab it
/// without lifetime gymnastics.
pub struct AppState {
    pub bootstrap: Mutex<Option<bootstrap::BootstrapHandle>>,
    /// How this process was launched (install vs update). Immutable for the
    /// lifetime of the process; read by the `get_mode` command.
    pub mode: AppMode,
    pub presentation_port: Option<u16>,
}

impl AppState {
    fn new(mode: AppMode, presentation_port: Option<u16>) -> Self {
        Self {
            bootstrap: Mutex::new(None),
            mode,
            presentation_port,
        }
    }
}

#[derive(Debug, serde::Serialize)]
#[serde(rename_all = "camelCase")]
struct RagnarokCursorAsset {
    png: Vec<u8>,
    frame_width: u32,
    frame_height: u32,
    sheet_width: u32,
    frame_ms: u32,
    sequence: Vec<u32>,
}

fn ragnarok_cursor_sheet_path(data_dir: &std::path::Path) -> std::path::PathBuf {
    data_dir
        .join("CentralDark")
        .join("assets")
        .join("ragnarok-cursor")
        .join("cursors-runtime-sheet.png")
}

/// Read the exact cursor sheet materialized from the user's local Ragnarok
/// installation. Proprietary game bytes are intentionally not embedded in the
/// CentralDark repository or installer bundle.
#[tauri::command]
fn get_ragnarok_cursor_asset() -> Result<RagnarokCursorAsset, String> {
    let data_dir = dirs::data_dir().ok_or_else(|| "Diretório de dados do usuário indisponível.".to_string())?;
    let path = ragnarok_cursor_sheet_path(&data_dir);
    let png = std::fs::read(&path)
        .map_err(|_| "Cursor local do Ragnarok não foi materializado nesta máquina.".to_string())?;

    if png.len() != 15_882 || png.get(0..8) != Some(&[137, 80, 78, 71, 13, 10, 26, 10]) {
        return Err("Asset local do cursor não corresponde à folha materializada.".to_string());
    }
    let width = u32::from_be_bytes([png[16], png[17], png[18], png[19]]);
    let height = u32::from_be_bytes([png[20], png[21], png[22], png[23]]);
    if width != 2_200 || height != 50 {
        return Err("Dimensões da folha local do cursor são inesperadas.".to_string());
    }

    Ok(RagnarokCursorAsset {
        png,
        frame_width: 50,
        frame_height: 50,
        sheet_width: 2200,
        frame_ms: 100,
        sequence: vec![0, 1, 2, 3, 4, 5, 0, 0, 0, 0, 0],
    })
}


/// Fixed local evidence; no path or command comes from the renderer.
#[tauri::command]
fn get_release_inventory() -> Vec<release_inventory::InstalledComponent> {
    release_inventory::probe()
}

/// Frontend → Rust: which flow should the UI render?
#[tauri::command]
fn get_mode(state: tauri::State<'_, Arc<AppState>>) -> AppMode {
    state.mode
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    // Tracing → bootstrap-installer.log under HERMES_HOME/logs/ so install
    // failures leave a trail for support. Console output also goes here in
    // debug builds.
    let _guard = paths::init_logging();

    let args: Vec<String> = std::env::args().skip(1).collect();
    let presentation_port = match presentation_port_from_args(&args) { Ok(port) => port, Err(err) => { tracing::error!(%err, "invalid presentation launch"); return; } };
    let mode = if presentation_port.is_some() { AppMode::Presentation } else { AppMode::from_args(&args) };
    // Escape hatch: `--reinstall`/`--repair` forces the installer UI even when
    // Hermes is already installed, so users can re-run setup to repair a broken
    // install instead of the launcher fast path silently relaunching the app.
    let force_setup = force_setup_from_args(std::env::args().skip(1));
    tracing::info!(?mode, force_setup, "Hermes installer starting");

    // Hand off before constructing Tauri/AppKit. The setup callback is too
    // late: by then the process has already been registered as a regular
    // Dock application.
    if handoff_before_appkit(cfg!(target_os = "macos"), mode, force_setup) {
        let install_root = paths::hermes_home().join("hermes-agent");
        if bootstrap::hermes_is_installed(&install_root) {
            match bootstrap::spawn_installed_desktop(&install_root) {
                Ok(()) => {
                    // Brief grace so the spawned app is registered before we
                    // exit (mirrors launch_hermes_desktop).
                    std::thread::sleep(std::time::Duration::from_millis(200));
                    tracing::info!(
                        "hermes already installed — relaunched desktop; exiting installer"
                    );
                    return;
                }
                Err(err) => {
                    tracing::warn!(
                        ?err,
                        "relaunch of installed desktop failed; showing installer UI"
                    );
                }
            }
        }
    }

    tauri::Builder::default()
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_opener::init())
        .plugin(tauri_plugin_process::init())
        .plugin(tauri_plugin_shell::init())
        .manage(Arc::new(AppState::new(mode, presentation_port)))
        // A bandeja nao altera o contrato: X continua encerrando o instalador.
        .on_window_event(|window, event| {
            if window.label() == "main" {
                if let tauri::WindowEvent::CloseRequested { .. } = event {
                    window.app_handle().exit(0);
                }
            }
        })
        .setup(move |app| {
            use tauri::Manager;
            // LSUIElement keeps the launcher hand-off out of the Dock. A
            // visible installer (first run, repair, update) must still be a
            // regular foreground app. The successful fast path returned
            // before Tauri was constructed and cannot reach this callback.
            #[cfg(target_os = "macos")]
            app.set_activation_policy(tauri::ActivationPolicy::Regular);

            // Windows: o mesmo olho dourado na barra de tarefas e na bandeja.
            // Reaproveita o icone nativo embutido, sem nova janela ou executor.
            #[cfg(target_os = "windows")]
            {
                use tauri::menu::{MenuBuilder, MenuItemBuilder};
                use tauri::tray::TrayIconBuilder;

                if let Some(icon) = app.default_window_icon().cloned() {
                    if let Some(win) = app.get_webview_window("main") {
                        if let Err(err) = win.set_icon(icon.clone()) {
                            tracing::warn!(?err, "icone da janela nao atualizado");
                        }
                    }
                    let open = MenuItemBuilder::with_id("show-installer", "Abrir CentralDark-OS")
                        .build(app)?;
                    let quit = MenuItemBuilder::with_id("exit-installer", "Sair do instalador")
                        .build(app)?;
                    let menu = MenuBuilder::new(app)
                        .item(&open)
                        .separator()
                        .item(&quit)
                        .build()?;
                    TrayIconBuilder::with_id("centraldark-os")
                        .icon(icon)
                        .icon_as_template(false)
                        .tooltip("CentralDark-OS")
                        .menu(&menu)
                        .show_menu_on_left_click(true)
                        .on_menu_event(|handle, event| match event.id().as_ref() {
                            "show-installer" => {
                                if let Some(win) = handle.get_webview_window("main") {
                                    let _ = win.show();
                                    let _ = win.set_focus();
                                }
                            }
                            "exit-installer" => handle.exit(0),
                            _ => {}
                        })
                        .build(app)?;
                    tracing::info!("icone do olho registrado na bandeja do CentralDark-OS");
                } else {
                    tracing::warn!("icone nativo do instalador indisponivel");
                }
            }

            // First run / repair install, or Update mode: reveal the UI.
            match app.get_webview_window("main") {
                Some(win) => {
                    if mode == AppMode::Presentation {
                        if let Err(err) = win.set_title("Atualização do CentralDark · OS") {
                            tracing::warn!(?err, "update presentation title was not applied");
                        }
                    }
                    if let Err(err) = win.show() {
                        tracing::error!(?err, "failed to show main installer window");
                    }
                }
                None => {
                    tracing::error!("main installer window not found; installer UI will not appear");
                }
            }
            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            // Mode (install vs update)
            get_mode,
            presentation::presentation_ready,
            presentation::presentation_snapshot,
            presentation::presentation_ack,
            get_ragnarok_cursor_asset,
            forja::forja_info,
            forja::run_forja_section,
            // Bootstrap lifecycle
            bootstrap::start_bootstrap,
            bootstrap::cancel_bootstrap,
            bootstrap::get_bootstrap_status,
            // Update lifecycle
            update::start_update,
            // Hand-off
            bootstrap::launch_hermes_desktop,
            // Diagnostics
            paths::get_log_path,
            paths::get_hermes_home,
            get_release_inventory,
            paths::open_log_dir,
        ])
        .run(tauri::generate_context!())
        .expect("error while running Hermes Setup");
}

#[cfg(test)]
mod tests {
    use super::{ensure_motor_allowed, force_setup_from_args, handoff_before_appkit, presentation_port_from_args, AppMode};

    #[test]
    fn presentation_mode_requires_one_loopback_port_and_blocks_motors() {
        assert_eq!(presentation_port_from_args(["--presentation-only=64893"]), Ok(Some(64893)));
        assert!(presentation_port_from_args(["--presentation-only=0"]).is_err());
        assert!(presentation_port_from_args(["--presentation-only=64893", "--update"]).is_err());
        assert!(presentation_port_from_args(["--presentation-only"]).is_err());
        assert!(ensure_motor_allowed(AppMode::Presentation).is_err());
        assert!(ensure_motor_allowed(AppMode::Install).is_ok());
        assert!(ensure_motor_allowed(AppMode::Update).is_ok());
    }

    #[test]
    fn bare_args_are_install() {
        assert_eq!(AppMode::from_args(Vec::<String>::new()), AppMode::Install);
        assert_eq!(AppMode::from_args(["--foo", "bar"]), AppMode::Install);
    }

    #[test]
    fn update_flag_selects_update() {
        assert_eq!(AppMode::from_args(["--update"]), AppMode::Update);
        assert_eq!(
            AppMode::from_args(["--something", "--update", "--else"]),
            AppMode::Update
        );
    }

    #[test]
    fn reinstall_and_repair_flags_force_setup() {
        assert!(force_setup_from_args(["--reinstall"]));
        assert!(force_setup_from_args(["--repair"]));
        assert!(force_setup_from_args(["--foo", "--repair", "--bar"]));
    }

    #[test]
    fn bare_or_unrelated_args_do_not_force_setup() {
        assert!(!force_setup_from_args(Vec::<String>::new()));
        assert!(!force_setup_from_args(["--foo", "bar"]));
        // --update must not be mistaken for a force-setup flag.
        assert!(!force_setup_from_args(["--update"]));
    }

    #[test]
    fn bare_macos_install_hands_off_before_appkit() {
        assert!(handoff_before_appkit(true, AppMode::Install, false));
    }

    #[test]
    fn repair_update_and_other_platforms_build_installer_ui() {
        assert!(!handoff_before_appkit(true, AppMode::Install, true));
        assert!(!handoff_before_appkit(true, AppMode::Update, false));
        assert!(!handoff_before_appkit(true, AppMode::Update, true));
        assert!(!handoff_before_appkit(false, AppMode::Install, false));
        assert!(!handoff_before_appkit(false, AppMode::Install, true));
        assert!(!handoff_before_appkit(false, AppMode::Update, false));
    }

    #[test]
    fn force_setup_flags_do_not_affect_mode_selection() {
        // The repair flags must never flip Install<->Update.
        assert_eq!(AppMode::from_args(["--reinstall"]), AppMode::Install);
        assert_eq!(AppMode::from_args(["--repair"]), AppMode::Install);
        assert_eq!(
            AppMode::from_args(["--update", "--reinstall"]),
            AppMode::Update
        );
    }
}
