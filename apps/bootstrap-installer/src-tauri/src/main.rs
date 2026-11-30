// Hermes Setup — process entrypoint. All logic lives in lib.rs so it can
// be unit-tested as a library; this file just calls into it.
//
// The windows_subsystem attribute MUST live here on the binary crate
// (not lib.rs) — placing it on the lib was the bug that left a stray
// cmd window behind Hermes-Setup.exe on release builds.
//
// `windows_subsystem = "windows"` strips the console allocation that
// the default `windows_subsystem = "console"` would do, so double-clicking
// the .exe gives you ONLY the Tauri window.
//
// On Windows, both Debug and Release must be GUI-only: no extra console
// window when the CentralDark-OS installer opens. Logging remains on disk.

#![cfg_attr(target_os = "windows", windows_subsystem = "windows")]

// WSLg/WebKitGTK can open a white window when the guest GPU does not
// support DMA-BUF import. Keep the workaround scoped to WSLg and honor
// explicit renderer choices. Set it before GTK/WebKit starts any threads.
#[cfg(target_os = "linux")]
fn prepare_wslg_renderer() {
    let wslg = std::env::var_os("WSL_DISTRO_NAME").is_some()
        && std::path::Path::new("/mnt/wslg").is_dir()
        && (std::env::var_os("WAYLAND_DISPLAY").is_some()
            || std::env::var_os("DISPLAY").is_some());
    let explicit_renderer = [
        "WEBKIT_DISABLE_DMABUF_RENDERER",
        "WEBKIT_DISABLE_COMPOSITING_MODE",
        "WEBKIT_DMABUF_RENDERER_FORCE_SHM",
    ]
    .iter()
    .any(|key| std::env::var_os(key).is_some());
    if wslg && !explicit_renderer {
        std::env::set_var("WEBKIT_DISABLE_DMABUF_RENDERER", "1");
    }
}

fn main() {
    #[cfg(target_os = "linux")]
    prepare_wslg_renderer();
    hermes_bootstrap_lib::run()
}
