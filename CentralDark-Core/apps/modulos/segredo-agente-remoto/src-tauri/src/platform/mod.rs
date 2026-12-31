use std::path::PathBuf;

// Explicit, debug-only test profile. Release paths and identifiers stay unchanged.
pub(crate) fn dev_preview_root() -> Option<PathBuf> {
    #[cfg(debug_assertions)]
    {
        std::env::var_os("CENTRALDARK_DEV_PREVIEW_ROOT").map(|raw| {
            let path = PathBuf::from(raw);
            assert!(
                path.is_absolute() && path.is_dir(),
                "DEV_PREVIEW_PROFILE_INVALID"
            );
            let path = path.canonicalize().expect("DEV_PREVIEW_PROFILE_INVALID");
            let marker = std::fs::read_to_string(path.join(".centraldark-dev-preview"))
                .expect("DEV_PREVIEW_PROFILE_INVALID");
            assert_eq!(
                marker.trim(),
                "centraldark-dev-preview-v1",
                "DEV_PREVIEW_PROFILE_INVALID"
            );
            if let Some(local) = dirs::data_local_dir() {
                let prod = local.join("CentralDark").join("AgenteRemoto");
                let prod = prod.canonicalize().unwrap_or(prod);
                assert!(!path.starts_with(prod), "DEV_PREVIEW_PROFILE_INVALID");
            }
            path
        })
    }
    #[cfg(not(debug_assertions))]
    {
        None
    }
}

/// Get the state directory where `state.json` is read from.
pub fn state_dir() -> Option<PathBuf> {
    if let Some(root) = dev_preview_root() {
        return Some(root.join("state"));
    }
    dirs::home_dir().map(|home| {
        let canonical = home.join(".centraldark-halo");
        let legacy = home.join(".codex-halo");
        // Compatibilidade com dados preexistentes (sem migracao cega).
        if canonical.exists() || !legacy.exists() {
            canonical
        } else {
            legacy
        }
    })
}

/// Get the path to the state file.
pub fn state_file_path() -> Option<PathBuf> {
    state_dir().map(|d| d.join("state.json"))
}

/// Codex Desktop writes append-only session event records here. Halo only
/// observes lifecycle record types and never stores their prompt/tool payloads.
pub fn codex_sessions_dir() -> Option<PathBuf> {
    if dev_preview_root().is_some() {
        return None;
    }
    dirs::home_dir().map(|home| home.join(".codex").join("sessions"))
}

/// Get the platform-native application data directory.
pub fn app_data_dir() -> Option<PathBuf> {
    if let Some(root) = dev_preview_root() {
        return Some(root.join("app-data"));
    }
    dirs::data_local_dir().map(|dir| {
        let current = dir.join("CentralDark Halo");
        let legacy = dir.join("Codex Halo");
        if current.exists() || !legacy.exists() {
            current
        } else {
            legacy
        }
    })
}

/// Get the bounded log directory.
pub fn log_dir() -> Option<PathBuf> {
    app_data_dir().map(|dir| dir.join("logs"))
}

/// Open the log directory in the system file explorer.
pub fn open_log_dir() -> Result<(), String> {
    let dir = log_dir().unwrap_or_else(|| PathBuf::from("."));
    std::fs::create_dir_all(&dir).map_err(|error| error.to_string())?;

    #[cfg(target_os = "macos")]
    {
        std::process::Command::new("open")
            .arg(&dir)
            .spawn()
            .map_err(|error| error.to_string())?;
    }
    #[cfg(target_os = "windows")]
    {
        std::process::Command::new("explorer")
            .arg(&dir)
            .spawn()
            .map_err(|error| error.to_string())?;
    }
    Ok(())
}
