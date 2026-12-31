//! Windows branch of the existing Halo notification owner.
//! The Tauri plugin omits AppUserModelID for target/debug and target/release;
//! notify-rust then falls back to PowerShell. Use its same native WinRT backend
//! with our existing bundle ID explicitly, including during local development.
use std::{fs, io};
use winreg::{enums::HKEY_CURRENT_USER, RegKey};

pub const APP_ID: &str = "com.centraldark.halo";
const DISPLAY_NAME: &str = "CentralDark \u{00b7} Agente Remoto";
const TITLE: &str = "Segredo Agente Remoto";
const EYE: &[u8] = include_bytes!("../icons/notification-eye.png");

fn register_identity() -> io::Result<std::path::PathBuf> {
    let folder = dirs::data_local_dir()
        .ok_or_else(|| io::Error::new(io::ErrorKind::NotFound, "LocalAppData unavailable"))?
        .join("CentralDark")
        .join("halo-notifications");
    fs::create_dir_all(&folder)?;
    let icon = folder.join("notification-eye.png");
    if fs::read(&icon).ok().as_deref() != Some(EYE) {
        fs::write(&icon, EYE)?;
    }
    let hkcu = RegKey::predef(HKEY_CURRENT_USER);
    let (key, _) = hkcu.create_subkey(format!(r"Software\Classes\AppUserModelId\{APP_ID}"))?;
    key.set_value("DisplayName", &DISPLAY_NAME)?;
    key.set_value("IconUri", &icon.to_string_lossy().as_ref())?;
    Ok(folder)
}

// A real Start Menu shortcut supplies the Windows shell's name and header icon.
// Reuse the bundle ID, and never overwrite another application's shortcut.
fn ensure_shortcut(folder: &std::path::Path) -> Result<(), String> {
    use windows::{
        core::{Interface, GUID, HSTRING},
        Win32::{
            Foundation::PROPERTYKEY,
            System::Com::{
                CoCreateInstance, CoInitializeEx, CoUninitialize, IPersistFile,
                StructuredStorage::PROPVARIANT, CLSCTX_INPROC_SERVER, COINIT_APARTMENTTHREADED,
                STGM_READ,
            },
            UI::Shell::{IShellLinkW, PropertiesSystem::IPropertyStore, ShellLink},
        },
    };
    const APP_ID_KEY: PROPERTYKEY = PROPERTYKEY {
        fmtid: GUID::from_u128(0x9f4c2855_9f79_4b39_a8d0_e1d42de1d5f3),
        pid: 5,
    };
    let exe = std::env::current_exe().map_err(|e| e.to_string())?;
    let ico = folder.join("notification-eye.ico");
    let bytes = include_bytes!("../icons/notification-eye.ico");
    if fs::read(&ico).ok().as_deref() != Some(bytes.as_slice()) {
        fs::write(&ico, bytes).map_err(|e| e.to_string())?;
    }
    let programs = dirs::data_dir()
        .ok_or("Start Menu unavailable")?
        .join(r"Microsoft\Windows\Start Menu\Programs");
    fs::create_dir_all(&programs).map_err(|e| e.to_string())?;
    let path = programs.join(format!("{DISPLAY_NAME}.lnk"));
    unsafe {
        let init = CoInitializeEx(None, COINIT_APARTMENTTHREADED);
        // RPC_E_CHANGED_MODE: the caller already has a COM apartment.
        if init.is_err() && init.0 as u32 != 0x80010106 {
            return Err(format!("COM initialization failed: {init:?}"));
        }
        struct ComGuard(bool);
        impl Drop for ComGuard {
            fn drop(&mut self) {
                if self.0 {
                    unsafe { CoUninitialize() }
                }
            }
        }
        let _guard = ComGuard(init.is_ok());
        let link: IShellLinkW =
            CoCreateInstance(&ShellLink, None, CLSCTX_INPROC_SERVER).map_err(|e| e.to_string())?;
        let persist: IPersistFile = link.cast().map_err(|e| e.to_string())?;
        let store: IPropertyStore = link.cast().map_err(|e| e.to_string())?;
        let name = HSTRING::from(path.as_os_str());
        if path.exists() {
            persist.Load(&name, STGM_READ).map_err(|e| e.to_string())?;
            let value = store.GetValue(&APP_ID_KEY).map_err(|e| e.to_string())?;
            let existing = value.to_string();
            if existing != APP_ID {
                return Err("Existing shortcut belongs to another application".into());
            }
            // The installer or an existing valid shortcut owns its target.
            return Ok(());
        }
        link.SetPath(&HSTRING::from(exe.as_os_str()))
            .map_err(|e| e.to_string())?;
        if let Some(parent) = exe.parent() {
            link.SetWorkingDirectory(&HSTRING::from(parent.as_os_str()))
                .map_err(|e| e.to_string())?;
        }
        link.SetDescription(&HSTRING::from(DISPLAY_NAME))
            .map_err(|e| e.to_string())?;
        link.SetIconLocation(&HSTRING::from(ico.as_os_str()), 0)
            .map_err(|e| e.to_string())?;
        let value = PROPVARIANT::from(APP_ID);
        store
            .SetValue(&APP_ID_KEY, &value)
            .map_err(|e| e.to_string())?;
        store.Commit().map_err(|e| e.to_string())?;
        persist.Save(&name, true).map_err(|e| e.to_string())?;
    }
    Ok(())
}
pub fn show(app_id: &str, body: &str) -> Result<(), String> {
    if crate::platform::dev_preview_root().is_some() {
        return Err("DEV_PREVIEW_NOTIFICATION_DISABLED".into());
    }
    if app_id != APP_ID {
        return Err("Unexpected notification application identity".into());
    }
    let folder = register_identity().map_err(|err| err.to_string())?;
    ensure_shortcut(&folder)?;
    notify_rust::Notification::new()
        .app_id(APP_ID)
        .summary(TITLE)
        .body(body)
        .show()
        .map(|_| ())
        .map_err(|err| err.to_string())
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn bundle_identity_and_asset_contract() {
        let conf: serde_json::Value =
            serde_json::from_str(include_str!("../tauri.conf.json")).unwrap();
        assert_eq!(conf["identifier"].as_str(), Some(APP_ID));
        assert_eq!(&EYE[..8], b"\x89PNG\r\n\x1a\n");
        assert_ne!(APP_ID, "Microsoft.Windows.PowerShell");
    }
}
