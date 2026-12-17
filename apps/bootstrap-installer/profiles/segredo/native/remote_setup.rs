//! Windows product profile for the existing CentralDark bootstrap.
use std::{
    ffi::OsString,
    fs,
    io::Write,
    os::windows::{fs::MetadataExt, process::CommandExt},
    path::{Path, PathBuf},
    process::Command,
    sync::{atomic::{AtomicBool, Ordering}, Mutex},
};
use sha2::{Digest, Sha256};
use tauri::{Manager, State};
use winreg::{enums::{HKEY_CURRENT_USER, HKEY_LOCAL_MACHINE, KEY_READ, KEY_WOW64_32KEY, KEY_WOW64_64KEY}, RegKey};
use tauri_plugin_dialog::{DialogExt, FilePath};

const APP: &str = "SegredoAgenteRemoto.exe";
const PRODUCT: &str = "Segredo Agente Remoto";
const ENGINE: &[u8] = include_bytes!(env!("CENTRALDARK_REMOTE_NSIS_PAYLOAD"));
const UNINSTALL_KEY: &str = r"Software\Microsoft\Windows\CurrentVersion\Uninstall\Segredo Agente Remoto";
const APP_SHA256: &str = env!("CENTRALDARK_REMOTE_APP_SHA256");
const ENGINE_SHA256: &str = env!("CENTRALDARK_REMOTE_NSIS_SHA256");
const CREATE_NO_WINDOW: u32 = 0x08000000;
#[derive(Default)]
struct SetupState {
    busy: AtomicBool,
    installed: Mutex<Option<PathBuf>>,
}
struct Busy<'a>(&'a AtomicBool);
impl Drop for Busy<'_> {
    fn drop(&mut self) { self.0.store(false, Ordering::Release); }
}
struct Payload(PathBuf);
impl Drop for Payload {
    fn drop(&mut self) {
        let _ = fs::remove_file(self.0.join("payload.exe"));
        let _ = fs::remove_dir(&self.0);
    }
}
fn programs() -> Result<PathBuf, String> {
    Ok(dirs::data_local_dir().ok_or("Pasta do usuário indisponível.")?.join("Programs"))
}
fn previous_install() -> Result<Option<PathBuf>, String> {
    for view in [KEY_WOW64_32KEY, KEY_WOW64_64KEY] {
        match RegKey::predef(HKEY_LOCAL_MACHINE).open_subkey_with_flags(UNINSTALL_KEY, KEY_READ | view) {
            Ok(_) => return Err("Existe uma instalação para todos os usuários. Este perfil não muda o escopo dela.".into()),
            Err(e) if e.kind() == std::io::ErrorKind::NotFound => {},
            Err(_) => return Err("Não consegui confirmar o escopo da instalação anterior.".into()),
        }
    }
    match RegKey::predef(HKEY_CURRENT_USER).open_subkey_with_flags(UNINSTALL_KEY, KEY_READ) {
        Ok(key) => {
            let path: String = key.get_value("InstallLocation")
                .map_err(|_| "A pasta registrada da instalação anterior está indisponível.")?;
            let p = PathBuf::from(path.trim().trim_matches('"'));
            if !p.is_absolute() { return Err("A pasta registrada não é válida.".into()); }
            Ok(Some(p))
        }
        Err(e) if e.kind() == std::io::ErrorKind::NotFound => Ok(None),
        Err(_) => Err("Não consegui ler o destino da instalação anterior.".into()),
    }
}
fn digest(bytes: &[u8]) -> String { format!("{:x}", Sha256::digest(bytes)) }
fn choose_target(parent: Option<PathBuf>) -> Result<PathBuf, String> {
    let base = programs()?;
    fs::create_dir_all(&base).map_err(|_| "Não consegui preparar a pasta de programas.")?;
    let explicit = parent.is_some();
    let previous = previous_install()?;
    let parent = parent.unwrap_or_else(|| base.clone());
    let canon = parent.canonicalize().map_err(|_| "A pasta selecionada não está disponível.")?;
    if !canon.is_dir() || !canon.starts_with(base.canonicalize().map_err(|_| "Pasta padrão indisponível.")?) {
        return Err("Nesta bancada a pasta deve ficar dentro dos Programas do usuário.".into());
    }
    let requested = parent.join(PRODUCT);
    let path = match previous {
        Some(existing) => {
            if explicit && requested.canonicalize().ok() != existing.canonicalize().ok() {
                return Err("A atualização deve manter a pasta da instalação existente.".into());
            }
            let root = base.canonicalize().map_err(|_| "Pasta padrão indisponível.")?;
            if !existing.canonicalize().map_err(|_| "Pasta da instalação anterior indisponível.")?.starts_with(root) {
                return Err("A instalação anterior está fora do local suportado por este perfil.".into());
            }
            existing
        }
        None => requested,
    };
    match path.symlink_metadata() {
        Ok(m) if !m.is_dir() || m.file_attributes() & 0x400 != 0 => {
            return Err("O destino deve ser uma pasta real, sem redirecionamento.".into());
        }
        Ok(_) => {},
        Err(e) if e.kind() == std::io::ErrorKind::NotFound => {},
        Err(_) => return Err("Não consegui validar o destino.".into()),
    }
    Ok(path)
}
fn run_engine(destination: Option<String>) -> Result<PathBuf, String> {
    let target = choose_target(destination.map(PathBuf::from))?;
    if digest(ENGINE) != ENGINE_SHA256 { return Err("O motor embutido falhou na verificação de integridade.".into()); }
    let existing_stdout = Command::new("tasklist.exe").creation_flags(CREATE_NO_WINDOW)
        .args(["/FI", "IMAGENAME eq SegredoAgenteRemoto.exe", "/FO", "CSV", "/NH"])
        .output().map_err(|_| "Não consegui confirmar se o aplicativo está fechado.")?;
    if !existing_stdout.status.success() {
        return Err("Não consegui confirmar se o aplicativo está fechado.".into());
    }
    if String::from_utf8_lossy(&existing_stdout.stdout).contains(APP) {
        return Err("Feche o Segredo Agente Remoto antes de atualizar.".into());
    }
    let temp = dirs::data_local_dir().ok_or("Pasta do usuário indisponível.")?
        .join(format!("CentralDark-Setup-{}", uuid::Uuid::new_v4()));
    fs::create_dir(&temp).map_err(|_| "Não consegui criar a pasta exclusiva do instalador.")?;
    let payload = Payload(temp);
    let executable = payload.0.join("payload.exe");
    let mut handle = fs::OpenOptions::new().write(true).create_new(true).open(&executable)
        .map_err(|_| "Não consegui preparar o motor de instalação.")?;
    handle.write_all(ENGINE).map_err(|_| "Falha ao gravar o motor de instalação.")?;
    handle.sync_all().map_err(|_| "Falha ao conferir a gravação do motor.")?;
    drop(handle);
    let mut arg = OsString::from("/D=");
    arg.push(&target);
    let status = Command::new(&executable)
        .current_dir(&payload.0)
        .creation_flags(CREATE_NO_WINDOW)
        .args(["/S", "/CurrentUser"])
        .raw_arg(arg)
        .status()
        .map_err(|e| format!("O Windows não iniciou o motor de instalação ({}).", e.raw_os_error().unwrap_or(-1)))?;
    if !status.success() {
        return Err(format!("O motor encerrou sem confirmar instalação (código {}).", status.code().unwrap_or(-1)));
    }
    let app = target.join(APP);
    let registered = previous_install()?.and_then(|path| path.canonicalize().ok());
    let actual = target.canonicalize().map_err(|_| "O motor encerrou sem confirmar a pasta de instalação.")?;
    let bytes = fs::read(&app).map_err(|_| "O motor encerrou, mas o executável não está no destino.")?;
    if registered.as_ref() != Some(&actual) || digest(&bytes) != APP_SHA256 || !target.join("uninstall.exe").is_file() {
        return Err("O conteúdo instalado não corresponde ao pacote esperado.".into());
    }
    Ok(app)
}
#[tauri::command]
async fn remote_setup_choose_folder(app: tauri::AppHandle) -> Result<Option<String>, String> {
    tauri::async_runtime::spawn_blocking(move || {
        let base = programs()?;
        let choice = app.dialog().file().set_directory(base).blocking_pick_folder();
        match choice {
            Some(FilePath::Path(path)) => {
                choose_target(Some(path.clone()))?;
                Ok(Some(path.to_string_lossy().into_owned()))
            }
            Some(_) => Err("Escolha uma pasta local.".into()),
            None => Ok(None),
        }
    }).await.map_err(|_| "O seletor de pasta encerrou antes da resposta.")?
}
#[tauri::command]
async fn remote_setup_install(state: State<'_, SetupState>, destination: Option<String>) -> Result<(), String> {
    state.busy.compare_exchange(false, true, Ordering::AcqRel, Ordering::Acquire)
        .map_err(|_| "Uma instalação já está em andamento.")?;
    let _busy = Busy(&state.busy);
    *state.installed.lock().map_err(|_| "Estado da instalação indisponível.")? = None;
    let installed = tauri::async_runtime::spawn_blocking(move || run_engine(destination))
        .await.map_err(|_| "O motor de instalação encerrou antes da resposta.")??;
    *state.installed.lock().map_err(|_| "Estado da instalação indisponível.")? = Some(installed);
    Ok(())
}
#[tauri::command]
fn remote_setup_finish(app: tauri::AppHandle, state: State<'_, SetupState>, launch: bool) -> Result<(), String> {
    let verified = state.installed.lock().map_err(|_| "Estado indisponível.")?;
    let target = verified.as_deref().ok_or("Ainda não existe instalação concluída.")?;
    if launch {
        Command::new(target).current_dir(target.parent().unwrap_or(Path::new(".")))
            .spawn().map_err(|_| "Não consegui abrir o aplicativo instalado.")?;
    }
    drop(verified);
    app.exit(0);
    Ok(())
}
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_dialog::init())
        .manage(SetupState::default())
        .invoke_handler(tauri::generate_handler![remote_setup_choose_folder, remote_setup_install, remote_setup_finish])
        .on_window_event(|window, event| {
            if let tauri::WindowEvent::CloseRequested { api, .. } = event {
                if window.state::<SetupState>().busy.load(Ordering::Acquire) { api.prevent_close(); }
            }
        })
        .setup(|app| {
            if let Some(window) = app.get_webview_window("main") {
                window.show()?;
            }
            Ok(())
        })
        .run(tauri::generate_context!())
        .expect("Falha ao iniciar o perfil Windows do instalador");
}
