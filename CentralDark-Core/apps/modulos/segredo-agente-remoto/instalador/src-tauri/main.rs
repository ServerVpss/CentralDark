// Segredo Agente Remoto: one fixed, embedded native NSIS payload.
// The React shell does not expose a shell, filesystem or remote-control API.
use std::{ffi::c_void, fs::{self, OpenOptions}, io::{Read, Write}, os::windows::{ffi::OsStrExt, fs::OpenOptionsExt}, path::Path, sync::atomic::{AtomicBool, Ordering}, time::{SystemTime, UNIX_EPOCH}};
use tauri::{Manager, State, WebviewWindow};

static PAYLOAD: &[u8] = include_bytes!(env!("CENTRALDARK_INSTALLER_PAYLOAD"));
const PAYLOAD_SHA256: &str = env!("CENTRALDARK_INSTALLER_PAYLOAD_SHA256");

#[derive(Clone, Copy, serde::Deserialize)]
#[serde(rename_all = "camelCase")]
enum Scope { CurrentUser, PerMachine }
impl Scope {
    fn argument(self) -> &'static str {
        match self { Self::CurrentUser => "/CurrentUser", Self::PerMachine => "/AllUsers" }
    }
}

#[repr(C)]
struct ShellExecuteInfo {
    size: u32, mask: u32, hwnd: *mut c_void, verb: *const u16, file: *const u16,
    parameters: *const u16, directory: *const u16, show: i32, instance: *mut c_void,
    id_list: *mut c_void, class: *const u16, class_key: *mut c_void, hotkey: u32,
    icon_or_monitor: *mut c_void, process: *mut c_void,
}
#[link(name = "shell32")]
extern "system" { fn ShellExecuteExW(info: *mut ShellExecuteInfo) -> i32; }
#[link(name = "kernel32")]
extern "system" {
    fn WaitForSingleObject(handle: *mut c_void, milliseconds: u32) -> u32;
    fn GetExitCodeProcess(handle: *mut c_void, code: *mut u32) -> i32;
    fn CloseHandle(handle: *mut c_void) -> i32;
}
#[link(name = "ole32")]
extern "system" { fn CoInitializeEx(reserved: *mut c_void, flags: u32) -> i32; fn CoUninitialize(); }

fn wide(value: &std::ffi::OsStr) -> Vec<u16> { value.encode_wide().chain(Some(0)).collect() }
fn launch_native(path: &Path, scope: Scope) -> Result<u32, String> {
    let file = wide(path.as_os_str());
    let verb = wide(std::ffi::OsStr::new("open"));
    let args = wide(std::ffi::OsStr::new(scope.argument()));
    let working = wide(path.parent().ok_or("Diretorio invalido")?.as_os_str());
    // SEE_MASK_NOCLOSEPROCESS | SEE_MASK_NOASYNC. Normal shell launch retains Windows UAC.
    let mut info: ShellExecuteInfo = unsafe { std::mem::zeroed() };
    info.size = std::mem::size_of::<ShellExecuteInfo>() as u32;
    info.mask = 0x40 | 0x100; info.verb = verb.as_ptr(); info.file = file.as_ptr();
    info.parameters = args.as_ptr(); info.directory = working.as_ptr(); info.show = 1;
    let com = unsafe { CoInitializeEx(std::ptr::null_mut(), 2 | 4) };
    let result = unsafe { ShellExecuteExW(&mut info) };
    let error = std::io::Error::last_os_error();
    if com >= 0 { unsafe { CoUninitialize() }; }
    if result == 0 || info.process.is_null() { return Err(format!("Assistente nativo nao iniciado: {error}")); }
    let mut code = 0u32;
    let wait = unsafe { WaitForSingleObject(info.process, u32::MAX) };
    let got = if wait == 0 { unsafe { GetExitCodeProcess(info.process, &mut code) } } else { 0 };
    unsafe { CloseHandle(info.process); }
    if got == 0 { return Err("Nao foi possivel confirmar a conclusao do assistente nativo.".into()); }
    Ok(code)
}

fn install(scope: Scope) -> Result<u32, String> {
    if PAYLOAD.len() < 1024 || !PAYLOAD.starts_with(b"MZ") || PAYLOAD_SHA256.len() != 64 {
        return Err("Pacote interno invalido.".into());
    }
    // New exclusive directory, never use an existing arbitrary executable or a user-supplied path.
    let stamp = SystemTime::now().duration_since(UNIX_EPOCH).map_err(|e| e.to_string())?.as_nanos();
    let dir = std::env::temp_dir().join(format!("CentralDark-install-{}-{stamp}", std::process::id()));
    fs::create_dir(&dir).map_err(|e| e.to_string())?;
    let path = dir.join("Segredo Agente Remoto Setup.exe");
    let result = (|| {
        let mut f = OpenOptions::new().create_new(true).write(true).open(&path).map_err(|e| e.to_string())?;
        f.write_all(PAYLOAD).map_err(|e| e.to_string())?;
        f.sync_all().map_err(|e| e.to_string())?;
        drop(f);
        let mut guard = OpenOptions::new().read(true).share_mode(1).open(&path).map_err(|e| e.to_string())?;
        let mut verified = Vec::with_capacity(PAYLOAD.len());
        guard.read_to_end(&mut verified).map_err(|e| e.to_string())?;
        if verified.as_slice() != PAYLOAD {
            return Err("Integridade do pacote interno divergente.".into());
        }
        let result = launch_native(&path, scope);
        drop(guard);
        result
    })();
    // Delete only the exact owned file and empty directory. Never recurse through a user directory.
    let _ = fs::remove_file(&path);
    let _ = fs::remove_dir(&dir);
    result
}

struct InstallBusy(AtomicBool);
#[tauri::command]
async fn install_native(window: WebviewWindow, busy: State<'_, InstallBusy>, scope: Scope, confirmed: bool) -> Result<u32, String> {
    if window.label() != "installer" || !confirmed { return Err("Confirme a instalacao na janela do instalador.".into()); }
    if busy.0.compare_exchange(false, true, Ordering::AcqRel, Ordering::Acquire).is_err() {
        return Err("Ja existe uma instalacao em andamento.".into());
    }
    let result = tauri::async_runtime::spawn_blocking(move || install(scope)).await;
    busy.0.store(false, Ordering::Release);
    result.map_err(|e| e.to_string())?
}

fn main() {
    let context = tauri::generate_context!("../instalador/src-tauri/tauri.conf.json");
    assert_eq!(context.config().identifier, "com.centraldark.segredo.installer");
    tauri::Builder::default()
        .manage(InstallBusy(AtomicBool::new(false)))
        .invoke_handler(tauri::generate_handler![install_native])
        .on_window_event(|window,event| {
            if let tauri::WindowEvent::CloseRequested { api, .. } = event {
                if window.state::<InstallBusy>().0.load(Ordering::Acquire) { api.prevent_close(); }
            }
        })
        .setup(|app| {
            app.get_webview_window("installer").ok_or("installer window missing")?.show()?;
            Ok(())
        })
        .run(context).expect("CentralDark installer");
}
