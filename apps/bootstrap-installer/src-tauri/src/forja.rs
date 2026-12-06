//! Bridge to the existing native installer and Core reconciler. No arbitrary shell.
use serde::Serialize;
use std::path::PathBuf;
use std::process::Stdio;
use std::time::Duration;
use tokio::io::AsyncWriteExt;
use tokio::process::Command;

static FORJA_LOCK: tokio::sync::Mutex<()> = tokio::sync::Mutex::const_new(());

#[derive(Serialize)]
pub struct ForjaResult {
    exit_code: Option<i32>,
    output: String,
}

fn checkout() -> Result<PathBuf, String> {
    if !cfg!(target_os = "linux") {
        return Err("Forja gráfica disponível no instalador Linux.".into());
    }
    let root = std::env::var_os("HERMES_SETUP_DEV_REPO_ROOT")
        .map(PathBuf::from)
        .unwrap_or_else(|| crate::paths::hermes_home().join("hermes-agent"));
    let root = root
        .canonicalize()
        .map_err(|_| "Checkout local não localizado.".to_string())?;
    if !root.join("scripts/install.sh").is_file()
        || !root
            .join("CentralDark-Core/scripts/centraldark-inventory-reconcile.sh")
            .is_file()
    {
        return Err("Checkout sem instalador nativo e Core. Nenhuma instalação iniciada.".into());
    }
    Ok(root)
}

fn validate(section: u8, confirmed: bool, question: Option<&str>) -> Result<(), String> {
    match section {
        1..=6 | 8..=14 | 16 if !confirmed && question.is_none() => Ok(()),
        7 if confirmed
            && question.is_some_and(|q| {
                !q.trim().is_empty() && q.len() <= 8192 && !q.contains(['\n', '\r', '\0'])
            }) =>
        {
            Ok(())
        }
        15 if confirmed && question.is_none() => Ok(()),
        _ => Err("Seção inválida ou ação sem confirmação explícita.".into()),
    }
}

#[tauri::command]
pub fn forja_info() -> Result<String, String> {
    checkout().map(|root| root.display().to_string())
}

#[tauri::command]
pub async fn run_forja_section(
    section: u8,
    confirmed: bool,
    question: Option<String>,
) -> Result<ForjaResult, String> {
    validate(section, confirmed, question.as_deref())?;
    let root = checkout()?;
    let _lock = FORJA_LOCK
        .try_lock()
        .map_err(|_| "Outra operação Forja está em curso.".to_string())?;
    let mut command = Command::new("bash");
    command
        .arg(root.join("scripts/install.sh"))
        .args(["--centraldark", "--inventory-section"])
        .arg(section.to_string())
        .current_dir(&root)
        .env("CENTRALDARK_REPO", &root)
        .env("CD_FORCE_COLOR", "0")
        .stdin(if section == 7 {
            Stdio::piped()
        } else {
            Stdio::null()
        })
        .stdout(Stdio::piped())
        .stderr(Stdio::piped())
        // The existing semaforo owns its transaction and rollback. Do not kill
        // an approved reconciliation mid-write when a UI timeout is reached.
        .kill_on_drop(section != 15);
    if confirmed {
        command.arg("--confirm");
    }
    let mut child = command
        .spawn()
        .map_err(|e| format!("Não foi possível iniciar o Core: {e}"))?;
    if section == 7 {
        let mut stdin = child
            .stdin
            .take()
            .ok_or("Entrada da conversa indisponível.")?;
        let input = format!("s\n{}\n", question.as_deref().unwrap_or_default());
        stdin
            .write_all(input.as_bytes())
            .await
            .map_err(|e| e.to_string())?;
        drop(stdin);
    }
    let output = if section == 15 {
        child.wait_with_output().await
    } else {
        tokio::time::timeout(Duration::from_secs(120), child.wait_with_output())
            .await
            .map_err(|_| "Consulta excedeu 120 segundos; efeito não comprovado.".to_string())?
    }
    .map_err(|e| e.to_string())?;
    let mut text = String::from_utf8_lossy(&output.stdout).into_owned();
    if !output.stderr.is_empty() {
        text.push_str("\n");
        text.push_str(&String::from_utf8_lossy(&output.stderr));
    }
    Ok(ForjaResult {
        exit_code: output.status.code(),
        output: text,
    })
}

#[cfg(test)]
mod tests {
    use super::validate;

    #[test]
    fn read_sections_are_exact() {
        for n in 1..=16 {
            assert_eq!(validate(n, false, None).is_ok(), n != 7 && n != 15);
        }
        assert!(validate(0, false, None).is_err());
        assert!(validate(17, false, None).is_err());
    }

    #[test]
    fn actions_require_confirmation_and_valid_input() {
        assert!(validate(7, false, Some("oi")).is_err());
        assert!(validate(7, true, Some("oi")).is_ok());
        assert!(validate(7, true, Some("a\nb")).is_err());
        assert!(validate(7, true, Some(" ")).is_err());
        assert!(validate(15, false, None).is_err());
        assert!(validate(15, true, None).is_ok());
        assert!(validate(15, true, Some("extra")).is_err());
        assert!(validate(1, true, None).is_err());
    }
}
