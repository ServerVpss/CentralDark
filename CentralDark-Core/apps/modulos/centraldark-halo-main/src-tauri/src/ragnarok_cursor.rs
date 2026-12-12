#[cfg(target_os = "windows")]
mod windows_impl {
    use serde::Deserialize;
    use std::ffi::OsStr;
    use std::fs;
    use std::os::windows::ffi::OsStrExt;
    use std::path::{Path, PathBuf};
    use std::sync::atomic::{AtomicBool, Ordering};
    use std::time::Duration;
    use windows_sys::Win32::Foundation::POINT;
    use windows_sys::Win32::UI::WindowsAndMessaging::{
        DestroyCursor, GetCursorPos, LoadCursorFromFileW, SetSystemCursor,
        SystemParametersInfoW,
    };

    static ACTIVE: AtomicBool = AtomicBool::new(false);
    const SPI_SETCURSORS: u32 = 0x0057;
    // Preserve text selection, resizing, waiting and other native semantics.
    const OCR_NORMAL: u32 = 32512;
    const OCR_HAND: u32 = 32649;

    #[derive(Clone, Copy, Debug, Deserialize)]
    struct Bounds {
        x: i32,
        y: i32,
        width: i32,
        height: i32,
    }

    #[derive(Clone, Copy, Debug, Default, Deserialize)]
    #[serde(rename_all = "snake_case")]
    enum CursorScope {
        #[default]
        Monitor4,
        AllMonitors,
    }

    #[derive(Debug, Deserialize)]
    struct Metadata {
        #[serde(default)]
        cursor_scope: CursorScope,
        monitor4_bounds: Option<Bounds>,
    }

    fn root() -> Result<PathBuf, String> {
        dirs::data_dir()
            .map(|p| p.join("CentralDark").join("assets").join("ragnarok-cursor"))
            .ok_or_else(|| "diretorio de dados indisponivel".to_string())
    }

    fn wide(path: &Path) -> Vec<u16> {
        OsStr::new(path).encode_wide().chain(Some(0)).collect()
    }

    fn load_config() -> Result<(CursorScope, Option<Bounds>, PathBuf), String> {
        let root = root()?;
        let mut metadata_bytes =
            fs::read(root.join("metadata.json")).map_err(|e| e.to_string())?;
        if metadata_bytes.starts_with(&[0xEF, 0xBB, 0xBF]) {
            metadata_bytes.drain(..3);
        }
        let metadata: Metadata =
            serde_json::from_slice(&metadata_bytes).map_err(|e| e.to_string())?;
        let ani = root.join("ragnarok-default-monitor4.ani");
        let bytes = fs::read(&ani).map_err(|e| e.to_string())?;
        if bytes.len() != 2140 || bytes.get(0..4) != Some(b"RIFF") || bytes.get(8..12) != Some(b"ACON") {
            return Err("ANI local inesperado; cursor nao ativado".to_string());
        }
        if matches!(metadata.cursor_scope, CursorScope::Monitor4)
            && !metadata.monitor4_bounds.is_some_and(|b| b.width > 0 && b.height > 0)
        {
            return Err("bounds do Monitor 4 invalidos".to_string());
        }
        Ok((metadata.cursor_scope, metadata.monitor4_bounds, ani))
    }

    fn contains(bounds: Bounds, point: POINT) -> bool {
        point.x >= bounds.x
            && point.x < bounds.x.saturating_add(bounds.width)
            && point.y >= bounds.y
            && point.y < bounds.y.saturating_add(bounds.height)
    }

    unsafe fn apply(ani: &Path) -> Result<(), String> {
        let hand = ani.with_file_name("ragnarok-click.ani");
        let mut mappings = vec![(OCR_NORMAL, ani)];
        if hand.is_file() {
            let bytes = fs::read(&hand).map_err(|e| e.to_string())?;
            if bytes.len() > 512 * 1024 || bytes.get(0..4) != Some(b"RIFF")
                || bytes.get(8..12) != Some(b"ACON") {
                return Err("ANI CLICK local invalido".to_string());
            }
            mappings.push((OCR_HAND, hand.as_path()));
        }
        // Set before the first mutation so a partial failure always restores
        // the user's configured Windows cursor scheme.
        ACTIVE.store(true, Ordering::Release);
        for (id, asset) in mappings {
            let path = wide(asset);
            let cursor = unsafe { LoadCursorFromFileW(path.as_ptr()) };
            if cursor.is_null() {
                restore_system_cursors();
                return Err(format!("LoadCursorFromFileW falhou para id {id}"));
            }
            if unsafe { SetSystemCursor(cursor, id) } == 0 {
                unsafe { DestroyCursor(cursor) };
                restore_system_cursors();
                return Err(format!("SetSystemCursor falhou para id {id}"));
            }
        }
        log::info!("Cursor Ragnarok: NORMAL=original, HAND={}, tipos especiais=nativos",
            if hand.is_file() { "CLICK original" } else { "nativo" });
        Ok(())
    }

    pub fn restore_system_cursors() {
        if ACTIVE.swap(false, Ordering::AcqRel) {
            unsafe {
                let _ = SystemParametersInfoW(SPI_SETCURSORS, 0, std::ptr::null_mut(), 0);
            }
        }
    }

    pub fn spawn_ragnarok_cursor() {
        let (scope, bounds, ani) = match load_config() {
            Ok(value) => value,
            Err(error) => {
                log::warn!("Cursor Ragnarok desativado: {error}");
                return;
            }
        };

        // Windows system cursors are global. In all-monitor mode apply once,
        // without polling or restoring at screen boundaries.
        if matches!(scope, CursorScope::AllMonitors) {
            match unsafe { apply(&ani) } {
                Ok(()) => log::info!("Cursor Ragnarok real ativo em todos os monitores (ALL_MONITORS)"),
                Err(error) => log::warn!("Cursor Ragnarok ALL_MONITORS falhou fechado: {error}"),
            }
            return;
        }
        let Some(bounds) = bounds else { return; };

        std::thread::spawn(move || {
            let mut applied = false;
            loop {
                let mut point = POINT { x: 0, y: 0 };
                let inside = unsafe { GetCursorPos(&mut point) != 0 } && contains(bounds, point);
                if inside && !applied {
                    match unsafe { apply(&ani) } {
                        Ok(()) => {
                            applied = true;
                            log::info!(
                                "Cursor Ragnarok real ativo no Monitor 4 em {},{} {}x{}",
                                bounds.x, bounds.y, bounds.width, bounds.height
                            );
                        }
                        Err(error) => {
                            log::warn!("Cursor Ragnarok Monitor 4 falhou fechado: {error}");
                            return;
                        }
                    }
                } else if !inside && applied {
                    restore_system_cursors();
                    applied = false;
                    log::info!("Cursor do Windows restaurado fora do Monitor 4");
                }
                std::thread::sleep(Duration::from_millis(40));
            }
        });
    }
}

#[cfg(target_os = "windows")]
pub use windows_impl::{restore_system_cursors, spawn_ragnarok_cursor};

#[cfg(not(target_os = "windows"))]
pub fn spawn_ragnarok_cursor() {}

#[cfg(not(target_os = "windows"))]
pub fn restore_system_cursors() {}
