use std::collections::{HashMap, HashSet, VecDeque};
use std::fs::{self, File, OpenOptions};
use std::io::{self, Write};
use std::path::PathBuf;
use std::sync::{
    atomic::{AtomicU64, Ordering},
    Mutex, OnceLock,
};
use tauri::{AppHandle, Emitter};

const MAX_LOG_BYTES: u64 = 1_048_576;
const LIVE_HISTORY_LIMIT: usize = 200;
static LIVE_APP: OnceLock<AppHandle> = OnceLock::new();
static LIVE_HISTORY: OnceLock<Mutex<VecDeque<serde_json::Value>>> = OnceLock::new();
static LIVE_SEQUENCE: AtomicU64 = AtomicU64::new(1);
static USED_NONCES: OnceLock<Mutex<HashSet<String>>> = OnceLock::new();

pub(crate) fn attach_live_log_emitter(app: AppHandle) {
    let _ = LIVE_APP.set(app);
}

fn history() -> &'static Mutex<VecDeque<serde_json::Value>> {
    LIVE_HISTORY.get_or_init(|| Mutex::new(VecDeque::new()))
}

pub(crate) fn recent_diagnostics() -> Vec<serde_json::Value> {
    history()
        .lock()
        .map(|items| items.iter().cloned().collect())
        .unwrap_or_default()
}

// Only the existing structured diagnostic API feeds the control panel.
// Raw logger text, HTTP bodies, tokens and external Commander logs stay out.
fn publish_diagnostic(stage: &'static str, state: &str, code: &str, count: Option<u64>) {
    if !matches!(
        state,
        "start" | "ok" | "pending" | "error" | "unpaired" | "missing"
    ) || stage.is_empty()
        || stage.len() > 64
        || !stage
            .bytes()
            .all(|b| b.is_ascii_lowercase() || b.is_ascii_digit() || b == b'_')
        || code.is_empty()
        || code.len() > 80
        || !code
            .bytes()
            .all(|b| b.is_ascii_uppercase() || b.is_ascii_digit() || b == b'_')
    {
        return;
    }
    let mut message = format!("[TAURI] AGENT_DIAG stage={stage} state={state} code={code}");
    if let Some(value) = count {
        message.push_str(&format!(" count={value}"));
    }
    let event = match history().lock() {
        Ok(mut entries) => {
            let event = serde_json::json!({
                "sequence": LIVE_SEQUENCE.fetch_add(1, Ordering::Relaxed),
                "at": crate::state::unix_time_ms(),
                "level": if state == "error" { "error" } else if state == "ok" { "ok" } else { "info" },
                "message": message,
            });
            if entries.len() >= LIVE_HISTORY_LIMIT {
                entries.pop_front();
            }
            entries.push_back(event.clone());
            event
        }
        Err(_) => return,
    };
    if let Some(app) = LIVE_APP.get() {
        let _ = app.emit_to("agent-control", "remote-bridge-log", event);
    }
}

// !RASTRO: diagnostico do Agente Remoto no logger unico ja existente.
// Campos estaticos e allowlisted: sem email, senhas, tokens, device IDs ou payloads.
pub(crate) fn diag(stage: &'static str, state: &str, code: &str) {
    publish_diagnostic(stage, state, code, None);
    match state {
        "error" => log::warn!("AGENT_DIAG stage={stage} state={state} code={code}"),
        _ => log::info!("AGENT_DIAG stage={stage} state={state} code={code}"),
    }
}

// Numeric diagnostics only: never forward raw MCP frames, stderr text or secrets.
pub(crate) fn diag_count(stage: &'static str, state: &str, code: &str, count: u64) {
    publish_diagnostic(stage, state, code, Some(count));
    log::info!("AGENT_DIAG stage={stage} state={state} code={code} count={count}");
}

// Heartbeat e status consultados periodicamente: guardar apenas mudancas.
// Isso evita encher os logs com a mesma falha a cada polling da interface.
pub(crate) fn diag_transition(stage: &'static str, state: &'static str, code: &str) {
    type LastStates = HashMap<&'static str, (&'static str, String)>;
    static LAST: OnceLock<Mutex<LastStates>> = OnceLock::new();
    let last = LAST.get_or_init(|| Mutex::new(HashMap::new()));
    let changed = match last.lock() {
        Ok(mut entries) => {
            if entries
                .get(stage)
                .is_some_and(|previous| previous.0 == state && previous.1 == code)
            {
                false
            } else {
                entries.insert(stage, (state, code.to_owned()));
                true
            }
        }
        Err(_) => true,
    };
    if changed {
        diag(stage, state, code);
    }
}

struct LogWriter {
    file: File,
    mirror_to_stderr: bool,
}

impl Write for LogWriter {
    fn write(&mut self, buffer: &[u8]) -> io::Result<usize> {
        self.file.write_all(buffer)?;
        if self.mirror_to_stderr {
            let _ = io::stderr().write_all(buffer);
        }
        Ok(buffer.len())
    }

    fn flush(&mut self) -> io::Result<()> {
        self.file.flush()
    }
}

pub fn init() -> Result<PathBuf, String> {
    let directory = crate::platform::log_dir().ok_or("Log directory is unavailable")?;
    fs::create_dir_all(&directory).map_err(|error| error.to_string())?;

    let path = directory.join("centraldark-halo.log");
    if path.metadata().map(|metadata| metadata.len()).unwrap_or(0) >= MAX_LOG_BYTES {
        let previous = directory.join("centraldark-halo.previous.log");
        let _ = fs::remove_file(&previous);
        fs::rename(&path, &previous).map_err(|error| error.to_string())?;
    }

    let file = OpenOptions::new()
        .create(true)
        .append(true)
        .open(&path)
        .map_err(|error| error.to_string())?;

    let environment = env_logger::Env::new()
        .filter_or("CODEX_HALO_LOG", "info")
        .write_style_or("CODEX_HALO_LOG_STYLE", "never");
    env_logger::Builder::from_env(environment)
        .format_timestamp_millis()
        .format_target(false)
        .target(env_logger::Target::Pipe(Box::new(LogWriter {
            file,
            mirror_to_stderr: cfg!(debug_assertions)
                && std::env::var_os("CENTRALDARK_DEBUG_CONSOLE").as_deref()
                    == Some(std::ffi::OsStr::new("1")),
        })))
        .try_init()
        .map_err(|error| error.to_string())?;
    Ok(path)
}

/// Check if a nonce has already been used (replay protection).
pub fn is_nonce_used(nonce_key: &str) -> bool {
    USED_NONCES
        .get_or_init(|| Mutex::new(HashSet::new()))
        .lock()
        .map(|nonces| nonces.contains(nonce_key))
        .unwrap_or(false)
}

/// Mark a nonce as used (replay protection).
pub fn mark_nonce_used(nonce_key: &str) {
    USED_NONCES
        .get_or_init(|| Mutex::new(HashSet::new()))
        .lock()
        .map(|mut nonces| {
            nonces.insert(nonce_key.to_owned());
        });
}
