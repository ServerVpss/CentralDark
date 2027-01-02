// The existing in-app live log is the default diagnostics surface in DEV and release.
#![cfg_attr(target_os = "windows", windows_subsystem = "windows")]

fn main() {
    #[cfg(all(windows, debug_assertions))]
    if std::env::args().nth(1).as_deref() == Some("--preview-notification") {
        std::process::exit(
            if centraldark_halo_lite_lib::preview_notification().is_ok() {
                0
            } else {
                1
            },
        );
    }
    centraldark_halo_lite_lib::run()
}
