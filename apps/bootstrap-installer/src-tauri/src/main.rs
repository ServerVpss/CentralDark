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

// Keep WSLg-specific renderer decisions in this existing entrypoint.
// The legacy path is retained for X11/older WebKit or unavailable Wayland.
// User-selected renderer flags always take precedence.
#[cfg(target_os = "linux")]
#[derive(Debug, PartialEq, Eq)]
enum WslgRenderer {
    Unchanged,
    Legacy,
    SharedMemory { select_wayland: bool, select_d3d12: bool },
}

#[cfg(target_os = "linux")]
fn choose_wslg_renderer(
    wslg: bool,
    explicit_renderer: bool,
    wayland_socket: bool,
    webkit_shm_supported: bool,
    backend: Option<&str>,
    d3d12_libraries: bool,
    explicit_gpu: bool,
) -> WslgRenderer {
    if !wslg || explicit_renderer {
        return WslgRenderer::Unchanged;
    }
    if !wayland_socket
        || !webkit_shm_supported
        || !matches!(backend, None | Some("wayland"))
    {
        return WslgRenderer::Legacy;
    }
    WslgRenderer::SharedMemory {
        select_wayland: backend.is_none(),
        select_d3d12: d3d12_libraries && !explicit_gpu,
    }
}

#[cfg(target_os = "linux")]
fn prepare_wslg_renderer() {
    use std::{env, os::unix::fs::FileTypeExt, path::{Path, PathBuf}};

    let wslg = env::var_os("WSL_DISTRO_NAME").is_some()
        && Path::new("/mnt/wslg").is_dir()
        && (env::var_os("WAYLAND_DISPLAY").is_some()
            || env::var_os("DISPLAY").is_some());
    let explicit_renderer = [
        "WEBKIT_DISABLE_DMABUF_RENDERER",
        "WEBKIT_DISABLE_COMPOSITING_MODE",
        "WEBKIT_DMABUF_RENDERER_FORCE_SHM",
    ].iter().any(|key| env::var_os(key).is_some());
    if !wslg || explicit_renderer {
        return;
    }

    // These version calls do not initialize GTK or create a webview.
    #[link(name = "webkit2gtk-4.1")]
    unsafe extern "C" {
        fn webkit_get_major_version() -> u32;
        fn webkit_get_minor_version() -> u32;
    }
    let webkit_shm_supported = unsafe {
        let major = webkit_get_major_version();
        let minor = webkit_get_minor_version();
        major > 2 || (major == 2 && minor >= 44)
    };
    let wayland_socket = env::var_os("WAYLAND_DISPLAY")
        .filter(|name| !name.is_empty())
        .map(|name| {
            let name = PathBuf::from(name);
            if name.is_absolute() {
                name
            } else {
                env::var_os("XDG_RUNTIME_DIR")
                    .map(PathBuf::from)
                    .unwrap_or_else(|| PathBuf::from("/mnt/wslg/runtime-dir"))
                    .join(name)
            }
        })
        .and_then(|path| std::fs::metadata(path).ok())
        .is_some_and(|meta| meta.file_type().is_socket());
    let d3d12_libraries = [
        "/dev/dxg",
        "/usr/lib/wsl/lib/libd3d12.so",
        "/usr/lib/wsl/lib/libdxcore.so",
    ].iter().all(|p| Path::new(p).exists()) && [
        "/usr/lib/x86_64-linux-gnu/dri/d3d12_dri.so",
        "/usr/lib/aarch64-linux-gnu/dri/d3d12_dri.so",
        "/usr/lib64/dri/d3d12_dri.so",
        "/usr/lib/dri/d3d12_dri.so",
    ].iter().any(|p| Path::new(p).is_file());
    let explicit_gpu = [
        "MESA_LOADER_DRIVER_OVERRIDE", "GALLIUM_DRIVER",
        "LIBGL_ALWAYS_SOFTWARE", "GDK_GL", "DRI_PRIME",
    ].iter().any(|key| env::var_os(key).is_some());
    let backend = env::var("GDK_BACKEND").ok();
    let profile = choose_wslg_renderer(
        wslg, explicit_renderer, wayland_socket, webkit_shm_supported,
        backend.as_deref(), d3d12_libraries, explicit_gpu,
    );
    // Only change this process, before GTK/WebKit starts threads.
    match profile {
        WslgRenderer::Unchanged => {}
        WslgRenderer::Legacy => env::set_var("WEBKIT_DISABLE_DMABUF_RENDERER", "1"),
        WslgRenderer::SharedMemory { select_wayland, select_d3d12 } => {
            if select_wayland {
                env::set_var("GDK_BACKEND", "wayland");
            }
            if select_d3d12 {
                env::set_var("MESA_LOADER_DRIVER_OVERRIDE", "d3d12");
                env::set_var("GALLIUM_DRIVER", "d3d12");
            }
            env::set_var("WEBKIT_DMABUF_RENDERER_FORCE_SHM", "1");
        }
    }
    eprintln!("CENTRALDARK_WSLG_RENDERER={profile:?}");
}

#[cfg(all(test, target_os = "linux"))]
mod renderer_tests {
    use super::*;
    #[test]
    fn native_linux_and_explicit_webkit_are_untouched() {
        assert_eq!(choose_wslg_renderer(false, false, true, true, None, true, false), WslgRenderer::Unchanged);
        assert_eq!(choose_wslg_renderer(true, true, true, true, None, true, false), WslgRenderer::Unchanged);
    }
    #[test]
    fn wayland_with_d3d12_prefers_shared_memory() {
        assert_eq!(choose_wslg_renderer(true, false, true, true, None, true, false),
            WslgRenderer::SharedMemory { select_wayland: true, select_d3d12: true });
    }
    #[test]
    fn respects_explicit_wayland_and_gpu_overrides() {
        assert_eq!(choose_wslg_renderer(true, false, true, true, Some("wayland"), true, true),
            WslgRenderer::SharedMemory { select_wayland: false, select_d3d12: false });
    }
    #[test]
    fn no_d3d12_does_not_force_a_gpu() {
        assert_eq!(choose_wslg_renderer(true, false, true, true, None, false, false),
            WslgRenderer::SharedMemory { select_wayland: true, select_d3d12: false });
    }
    #[test]
    fn explicit_x11_or_missing_socket_retains_legacy() {
        assert_eq!(choose_wslg_renderer(true, false, true, true, Some("x11"), true, false), WslgRenderer::Legacy);
        assert_eq!(choose_wslg_renderer(true, false, false, true, None, true, false), WslgRenderer::Legacy);
    }
    #[test]
    fn older_webkit_retains_legacy() {
        assert_eq!(choose_wslg_renderer(true, false, true, false, None, true, false), WslgRenderer::Legacy);
    }
}

fn main() {
    #[cfg(target_os = "linux")]
    prepare_wslg_renderer();
    hermes_bootstrap_lib::run()
}
