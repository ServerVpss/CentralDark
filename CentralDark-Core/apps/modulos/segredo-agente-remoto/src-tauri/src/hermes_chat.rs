//! Native text-only bridge to the existing, per-user Hermes installation.
#[cfg(windows)]
use std::os::windows::process::CommandExt;
use std::{
    fs,
    io::Read,
    path::{Path, PathBuf},
    process::{Command, Stdio},
    sync::{
        atomic::{AtomicBool, Ordering},
        mpsc,
    },
    time::{Duration, Instant},
};
use tauri::{path::BaseDirectory, Emitter, Manager, WebviewWindow};

const CONTROL: &str = "agent-control";
const RESOURCE: &str = "resources/hermes-chat.json";
static ACTIVE: AtomicBool = AtomicBool::new(false);
static TYPED: AtomicBool = AtomicBool::new(false);

fn allowed(window: &WebviewWindow) -> Result<(), String> {
    if crate::platform::dev_preview_root().is_some() {
        return Err("DEV_PREVIEW_HERMES_DISABLED".into());
    }
    if window.label() == CONTROL {
        Ok(())
    } else {
        Err("HERMES_CHAT_WINDOW_DENIED".into())
    }
}
fn local_hermes(root: &Path) -> Option<PathBuf> {
    #[cfg(windows)]
    let candidate = root.join("hermes").join("bin").join("hermes.exe");
    #[cfg(not(windows))]
    let candidate = root.join("hermes").join("bin").join("hermes");
    candidate.is_file().then_some(candidate)
}
fn configured_profile(window: &WebviewWindow) -> Result<(), String> {
    let location = window
        .path()
        .resolve(RESOURCE, BaseDirectory::Resource)
        .map_err(|_| "Perfil de conversa nativa indisponível.")?;
    let bytes = fs::File::open(location)
        .map_err(|_| "Recurso de conversa nativa ausente nesta instalação.")?
        .take(4096);
    let profile: serde_json::Value =
        serde_json::from_reader(bytes).map_err(|_| "Recurso de conversa nativa inválido.")?;
    if profile["schema"].as_u64() == Some(1)
        && profile["owner"].as_str() == Some("hermes-local")
        && profile["toolset"].as_str() == Some("bot_room")
        && profile["recipes"].as_bool() == Some(false)
    {
        Ok(())
    } else {
        Err("Perfil de conversa nativa fora do contrato autorizado.".into())
    }
}
fn send_log(window: &WebviewWindow, level: &str, message: &'static str) {
    let _ = window.emit_to(
        CONTROL,
        "remote-bridge-log",
        serde_json::json!({
            "at": crate::state::unix_time_ms(), "level": level, "message": message
        }),
    );
}

fn typed_reply(prompt: &str, engine_present: bool) -> Option<String> {
    let normalized = prompt.trim().to_ascii_lowercase();
    match normalized.as_str() {
        "/hton" => {
            TYPED.store(true, Ordering::Release);
            Some("Hermes Tipado ligado. Execução de receitas desativada nesta interface.".into())
        }
        "/htoff" => {
            TYPED.store(false, Ordering::Release);
            Some("Hermes Tipado desligado.".into())
        }
        "/htstatus" => Some(format!("Hermes Tipado: {}. Receitas desativadas.",
            if TYPED.load(Ordering::Acquire) { "ligado" } else { "desligado" })),
        "/htprobe" => Some(if engine_present {
            "Executável do Hermes local encontrado. A autenticação e a execução de receitas não foram testadas."
        } else {
            "Hermes local não encontrado. Nenhum comando ou receita foi executado."
        }.into()),
        _ if normalized.starts_with("/ht") => Some("Comando não reconhecido. Use /hton, /htoff, /htstatus ou /htprobe.".into()),
        _ => None,
    }
}
struct Release;
impl Drop for Release {
    fn drop(&mut self) {
        ACTIVE.store(false, Ordering::Release);
    }
}
fn native_turn(executable: PathBuf, prompt: &str) -> Result<String, String> {
    let mut cmd = Command::new(executable);
    cmd.args(["--toolsets", "bot_room", "--reasoning", "minimal", "-z"])
        .arg(prompt)
        .current_dir(std::env::temp_dir())
        .stdin(Stdio::null())
        .stdout(Stdio::piped())
        .stderr(Stdio::null());
    #[cfg(windows)]
    cmd.creation_flags(0x08000000);
    let mut child = cmd.spawn().map_err(|_| "O Hermes local não iniciou.")?;
    let Some(mut stream) = child.stdout.take() else {
        let _ = child.kill();
        let _ = child.wait();
        return Err("O Hermes local iniciou sem o canal de resposta.".into());
    };
    let (tx, rx) = mpsc::sync_channel(1);
    std::thread::spawn(move || {
        let mut output = Vec::new();
        let mut chunk = [0u8; 4096];
        loop {
            match stream.read(&mut chunk) {
                Ok(0) => {
                    let _ = tx.send(Ok(output));
                    break;
                }
                Ok(n) => output.extend_from_slice(&chunk[..n.min(65_536 - output.len())]),
                Err(_) => {
                    let _ = tx.send(Err(()));
                    break;
                }
            }
        }
    });
    let began = Instant::now();
    let status = loop {
        match child.try_wait() {
            Ok(Some(status)) => break status,
            Ok(None) if began.elapsed() < Duration::from_secs(100) => {
                std::thread::sleep(Duration::from_millis(150))
            }
            _ => {
                let _ = child.kill();
                let _ = child.wait();
                return Err("O Hermes local não confirmou resposta no prazo.".into());
            }
        }
    };
    if !status.success() {
        return Err("O Hermes local falhou. Confira o modelo e a sessão do Hermes.".into());
    }
    let bytes = rx
        .recv_timeout(Duration::from_secs(2))
        .map_err(|_| "O canal do Hermes não encerrou.")?
        .map_err(|_| "Não consegui ler a resposta do Hermes local.")?;
    let text = String::from_utf8_lossy(&bytes).trim().to_string();
    if text.is_empty() {
        Err("O Hermes local não devolveu texto.".into())
    } else {
        Ok(text)
    }
}

#[tauri::command]
pub(crate) fn hermes_typed_mode(
    window: WebviewWindow,
    enabled: Option<bool>,
) -> Result<bool, String> {
    allowed(&window)?;
    if let Some(next) = enabled {
        if ACTIVE.load(Ordering::Acquire) {
            return Err("Hermes já está respondendo.".into());
        }
        TYPED.store(next, Ordering::Release);
    }
    Ok(TYPED.load(Ordering::Acquire))
}

#[tauri::command]
pub(crate) async fn hermes_chat_reply(
    window: WebviewWindow,
    message: String,
) -> Result<String, String> {
    allowed(&window)?;
    let prompt = message.trim();
    if prompt.is_empty() || prompt.chars().count() > 1800 || prompt.len() > 6500 {
        return Err("Mensagem vazia ou acima do limite da conversa.".into());
    }
    if ACTIVE
        .compare_exchange(false, true, Ordering::AcqRel, Ordering::Acquire)
        .is_err()
    {
        return Err("Hermes já está respondendo.".into());
    }
    let guard = Release;
    let executable = window
        .path()
        .local_data_dir()
        .ok()
        .as_deref()
        .and_then(local_hermes);
    if let Some(reply) = typed_reply(prompt, executable.is_some()) {
        return Ok(reply);
    }
    let executable = executable.ok_or("Hermes local não está instalado para este usuário. As demais funções do Agente Remoto continuam disponíveis.")?;
    configured_profile(&window)?;
    let prompt = prompt.to_owned();
    send_log(&window, "info", "[Hermes] Turno de texto iniciado.");
    let reply = tauri::async_runtime::spawn_blocking(move || {
        let _guard = guard;
        native_turn(executable, &prompt)
    })
    .await
    .map_err(|_| "A tarefa do Hermes não devolveu resultado.")?;
    match &reply {
        Ok(_) => send_log(&window, "info", "[Hermes] Resposta de texto recebida."),
        Err(_) => send_log(
            &window,
            "error",
            "[Hermes] Turno encerrado sem resposta confirmada.",
        ),
    }
    reply
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn missing_runtime_is_optional_and_probe_does_not_execute() {
        let nonexistent = std::env::temp_dir().join(format!(
            "centraldark-test-nonexistent-{}",
            std::process::id()
        ));
        assert!(local_hermes(&nonexistent).is_none());
        assert!(typed_reply("/htprobe", false)
            .unwrap()
            .contains("não encontrado"));
        assert!(typed_reply("/htprobe", true)
            .unwrap()
            .contains("não foram testadas"));
        assert!(typed_reply("Uma pergunta comum", false).is_none());
    }
}
