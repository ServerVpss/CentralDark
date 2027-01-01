//! Managed local MCP child. Remote tool execution is deliberately absent.
use crate::managed_motor::OwnedMotorChild;
use serde_json::{json, Value};
use sha2::{Digest, Sha256};
use std::{
    collections::HashSet,
    fs::{self, File},
    io::{BufRead, BufReader, Read, Write},
    path::{Component, Path, PathBuf},
    process::{Command, Stdio},
    sync::{
        atomic::{AtomicBool, AtomicU64, Ordering},
        mpsc, Mutex,
    },
    time::{Duration, Instant},
};
use tauri::Manager;

// Replace only after A01 proves the exact packaged manifest and offline boot.
const MANIFEST_SHA256: &str = "02406abc00d012f81e53a1b88b4c3d94bc878c510a88ed8e382d581b8b44e021";
// C13 must pin the exact independently packaged motor and file count before enabling the protocol.
const C13_NATIVE_PACKAGE: Option<(&str, usize)> = Some((
    "90c10d20bcd14f98ca6bd7c934773b890f0e4e335bbe6d81bc72bd404475953e",
    21257,
));
// A01/R2: exact manifest, isolated Windows Sandbox lifecycle PASS (PR #2236, receipt 7715468037).
// Receipt SHA256: 27a66bbfc97df720c0a2f1ac0f6c9d14ecf903f0a7b77c0ff72c4a7796e4e965
const OFFLINE_BOOT_PROVEN: bool = true;
const MAX_LINE: u64 = 2 * 1024 * 1024;
static STARTING: AtomicBool = AtomicBool::new(false);
static CANCEL_START: AtomicBool = AtomicBool::new(false);
static EXITING: AtomicBool = AtomicBool::new(false);
static MOTOR_GENERATION: AtomicU64 = AtomicU64::new(1);

struct StartingGuard;
impl Drop for StartingGuard {
    fn drop(&mut self) {
        STARTING.store(false, Ordering::Release);
    }
}

fn pending() -> Value {
    json!({"state":"MOTOR_STARTING","handshakeVerified":false,"toolsListReceipt":false,
        "receipt":false,"remoteExecution":false})
}
static MOTOR: Mutex<MotorState> = Mutex::new(MotorState {
    child: None,
    receipt: None,
    rpc: None,
    failed: false,
});

struct MotorState {
    child: Option<OwnedMotorChild>,
    receipt: Option<LocalReceipt>,
    rpc: Option<MotorRpc>,
    failed: bool,
}
struct MotorRpc {
    rx: mpsc::Receiver<Vec<u8>>,
    next_id: u64,
    channel: Option<crate::native_motor_channel::Channel>,
}
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub(crate) struct MotorIncarnation {
    pub(crate) generation: u64,
    child_id: u32,
}
struct LocalReceipt {
    child_id: u32,
    generation: u64,
    manifest_sha256: String,
    initialize_sha256: String,
    tools_list_sha256: String,
    motor_version: String,
}

#[cfg(windows)]
fn trusted_windows_system_paths() -> Result<Vec<PathBuf>, String> {
    use std::os::windows::{ffi::OsStringExt, fs::MetadataExt};

    #[link(name = "kernel32")]
    extern "system" {
        fn GetSystemDirectoryW(buffer: *mut u16, size: u32) -> u32;
    }
    const REPARSE_POINT: u32 = 0x400;
    let mut buffer = [0u16; 32768];
    // SAFETY: GetSystemDirectoryW writes at most the supplied UTF-16 buffer size.
    let length = unsafe { GetSystemDirectoryW(buffer.as_mut_ptr(), buffer.len() as u32) } as usize;
    if length == 0 || length >= buffer.len() {
        return Err("MOTOR_SYSTEM_ROOT_UNAVAILABLE".into());
    }
    let system32 = PathBuf::from(std::ffi::OsString::from_wide(&buffer[..length]));
    let ordinary_directory = |p: &Path| {
        fs::symlink_metadata(p)
            .is_ok_and(|m| m.is_dir() && m.file_attributes() & REPARSE_POINT == 0)
    };
    if !system32.is_absolute() || !ordinary_directory(&system32) {
        return Err("MOTOR_SYSTEM_ROOT_INVALID".into());
    }
    let mut paths = vec![system32.clone()];
    let powershell_parent = system32.join("WindowsPowerShell");
    let powershell_dir = powershell_parent.join("v1.0");
    let executable = powershell_dir.join("powershell.exe");
    // Keep CMD available even when Windows PowerShell is not installed.
    // No host PATH, user-controlled directory, or redirected component is admitted.
    if ordinary_directory(&powershell_parent)
        && ordinary_directory(&powershell_dir)
        && fs::symlink_metadata(&executable)
            .is_ok_and(|m| m.is_file() && m.file_attributes() & REPARSE_POINT == 0)
    {
        paths.push(powershell_dir);
    }
    Ok(paths)
}

fn sha256_file(path: &Path) -> Result<(u64, String), String> {
    let mut file = File::open(path).map_err(|_| "MOTOR_FILE_MISSING")?;
    let mut hash = Sha256::new();
    let mut bytes = 0u64;
    let mut buffer = [0u8; 65536];
    loop {
        let n = file
            .read(&mut buffer)
            .map_err(|_| "MOTOR_FILE_READ_FAILED")?;
        if n == 0 {
            break;
        }
        bytes += n as u64;
        hash.update(&buffer[..n]);
    }
    Ok((bytes, format!("{:x}", hash.finalize())))
}

// Windows canonical paths carry the `\\?\` verbatim prefix. Tauri's
// resource_dir() canonicalizes current_exe(), so the packaged motor root is
// verbatim. Node's CJS loader collapses a verbatim entry argument to the bare
// drive ("F:") and aborts with `EISDIR: illegal operation on a directory,
// lstat 'F:'`, which the app then saw as a silent handshake timeout.
// Strip the prefix at the child boundary only; the parent keeps the canonical
// form for its own integrity checks.
fn strip_verbatim(path: &Path) -> (PathBuf, bool) {
    #[cfg(windows)]
    if let Some(text) = path.to_str() {
        let plain = if let Some(rest) = text.strip_prefix(r"\\?\UNC\") {
            format!(r"\\{rest}")
        } else if let Some(rest) = text.strip_prefix(r"\\?\") {
            rest.to_owned()
        } else {
            return (path.to_path_buf(), false);
        };
        let plain = PathBuf::from(plain);
        // Never rewrite into a different location: an unparsable verbatim form
        // (for example \\?\Volume{...}) stays untouched and fails closed later.
        if plain.is_absolute() {
            return (plain, true);
        }
    }
    (path.to_path_buf(), false)
}

const STDERR_TAIL_LINES: usize = 8;
const STDERR_LINE_CHARS: usize = 240;

// Bounded, path-free tail of captured stderr so the field log can carry the
// real cause without leaking account paths or tokens.
fn sanitize_stderr_tail(raw: &[u8], redactions: &[&Path]) -> String {
    let text = String::from_utf8_lossy(raw);
    let mut lines = Vec::new();
    for line in text.lines() {
        let line = line.trim_end();
        if line.is_empty() {
            continue;
        }
        let mut line = line.to_owned();
        for path in redactions {
            if let Some(value) = path.to_str().filter(|value| !value.is_empty()) {
                line = line.replace(value, "<path>");
                line = line.replace(&value.replace('\\', "/"), "<path>");
            }
        }
        if line.chars().count() > STDERR_LINE_CHARS {
            line = line.chars().take(STDERR_LINE_CHARS).collect::<String>() + "...";
        }
        lines.push(line);
        if lines.len() == STDERR_TAIL_LINES {
            break;
        }
    }
    lines.join(" | ")
}

// Stable, token-free classification of a dead child's stderr.
fn classify_stderr(raw: &[u8]) -> &'static str {
    if raw.iter().all(|byte| byte.is_ascii_whitespace()) {
        return "MOTOR_STDERR_EMPTY";
    }
    let text = String::from_utf8_lossy(raw);
    if text.contains("EISDIR") || text.contains("ENOTDIR") {
        "MOTOR_STDERR_PATH_EISDIR"
    } else if text.contains("MODULE_NOT_FOUND") || text.contains("Cannot find module") {
        "MOTOR_STDERR_MODULE_NOT_FOUND"
    } else if text.contains("EACCES") || text.contains("EPERM") {
        "MOTOR_STDERR_ACCESS_DENIED"
    } else if text.contains("ENOENT") {
        "MOTOR_STDERR_MISSING_PATH"
    } else if text.contains("SyntaxError") {
        "MOTOR_STDERR_SYNTAX_ERROR"
    } else {
        "MOTOR_STDERR_UNCLASSIFIED"
    }
}

fn safe_relative(root: &Path, root_real: &Path, name: &str) -> Result<PathBuf, String> {
    let rel = Path::new(name);
    if rel.as_os_str().is_empty()
        || !rel
            .components()
            .all(|part| matches!(part, Component::Normal(_)))
    {
        return Err("MOTOR_MANIFEST_PATH_INVALID".into());
    }
    let mut path = root.to_path_buf();
    for part in rel.components() {
        path.push(part);
        let meta = fs::symlink_metadata(&path).map_err(|_| "MOTOR_FILE_MISSING")?;
        if meta.file_type().is_symlink() {
            return Err("MOTOR_FILE_TYPE_INVALID".into());
        }
    }
    let meta = fs::symlink_metadata(&path).map_err(|_| "MOTOR_FILE_MISSING")?;
    if !meta.is_file()
        || !path
            .canonicalize()
            .map_err(|_| "MOTOR_FILE_MISSING")?
            .starts_with(root_real)
    {
        return Err("MOTOR_FILE_TYPE_INVALID".into());
    }
    Ok(path)
}

fn verify_motor_files(root: &Path, root_real: &Path, files: &[Value]) -> Result<(), String> {
    let workers = std::thread::available_parallelism()
        .map_or(1, |n| n.get())
        .min(4);
    let batch_size = files.len().div_ceil(workers).max(1);
    let verified = AtomicU64::new(0);
    std::thread::scope(|scope| {
        let mut handles = Vec::with_capacity(workers);
        let mut failure = None;
        for batch in files.chunks(batch_size) {
            let verified = &verified;
            match std::thread::Builder::new().spawn_scoped(scope, move || -> Result<(), String> {
                for item in batch {
                    if CANCEL_START.load(Ordering::Acquire) {
                        return Err("MOTOR_START_CANCELLED".into());
                    }
                    let name = item["path"].as_str().ok_or("MOTOR_MANIFEST_INVALID")?;
                    let file = safe_relative(root, root_real, name)?;
                    let (bytes, hash) = sha256_file(&file)?;
                    if item["bytes"].as_u64() != Some(bytes)
                        || item["sha256"].as_str() != Some(&hash)
                    {
                        return Err("MOTOR_FILE_HASH_MISMATCH".into());
                    }
                    let count = verified.fetch_add(1, Ordering::Relaxed) + 1;
                    if count % 5000 == 0 {
                        crate::logging::diag_count(
                            "managed_motor",
                            "pending",
                            "MOTOR_FILES_VERIFIED",
                            count,
                        );
                    }
                }
                Ok(())
            }) {
                Ok(worker) => handles.push(worker),
                Err(_) => {
                    failure = Some("MOTOR_VERIFY_WORKER_UNAVAILABLE".to_owned());
                    break;
                }
            }
        }
        // Join every started worker before accepting or rejecting the package.
        for worker in handles {
            let result = worker
                .join()
                .unwrap_or_else(|_| Err("MOTOR_VERIFY_WORKER_FAILED".into()));
            if let Err(error) = result {
                if failure.is_none() {
                    failure = Some(error);
                }
            }
        }
        failure.map_or(Ok(()), Err)
    })
}

fn verify_package(root: &Path) -> Result<(PathBuf, PathBuf, String), String> {
    let verification_start = Instant::now();
    if MANIFEST_SHA256.len() != 64 {
        return Err("MOTOR_OFFLINE_GATE_PENDING".into());
    }
    let root_real = root
        .canonicalize()
        .map_err(|_| "MOTOR_RESOURCE_UNAVAILABLE")?;
    let manifest_path = safe_relative(root, &root_real, "motor-managed-manifest.json")?;
    let manifest_bytes = fs::read(&manifest_path).map_err(|_| "MOTOR_MANIFEST_MISSING")?;
    let manifest_hash = format!("{:x}", Sha256::digest(&manifest_bytes));
    if manifest_hash != MANIFEST_SHA256
        && !C13_NATIVE_PACKAGE.is_some_and(|(hash, _)| manifest_hash == hash)
    {
        return Err("MOTOR_MANIFEST_HASH_MISMATCH".into());
    }
    let manifest: Value =
        serde_json::from_slice(&manifest_bytes).map_err(|_| "MOTOR_MANIFEST_INVALID")?;
    if manifest["schema"] != 1
        || manifest["motor"]["name"] != "@centraldark/desktop-commander"
        || manifest["motor"]["version"] != "0.3.3"
        || manifest["runtime"]["path"] != "runtime/node.exe"
    {
        return Err("MOTOR_MANIFEST_IDENTITY_MISMATCH".into());
    }
    let files = manifest["motor"]["files"]
        .as_array()
        .ok_or("MOTOR_MANIFEST_INVALID")?;
    let expected_count = if manifest_hash == MANIFEST_SHA256 {
        21254
    } else {
        C13_NATIVE_PACKAGE.ok_or("MOTOR_OFFLINE_GATE_PENDING")?.1
    };
    if files.len() != expected_count {
        return Err("MOTOR_MANIFEST_INCOMPLETE".into());
    }
    let mut seen = HashSet::new();
    crate::logging::diag_count(
        "managed_motor",
        "start",
        "MOTOR_VERIFY_TOTAL_FILES",
        files.len() as u64 + 1,
    );
    for item in files {
        if CANCEL_START.load(Ordering::Acquire) {
            return Err("MOTOR_START_CANCELLED".into());
        }
        let name = item["path"].as_str().ok_or("MOTOR_MANIFEST_INVALID")?;
        if !seen.insert(name) {
            return Err("MOTOR_MANIFEST_DUPLICATE".into());
        }
    }
    verify_motor_files(root, &root_real, files)?;
    if !seen.iter().any(|name| name.starts_with("node_modules/"))
        || !seen.iter().any(|name| name.starts_with("centraldark/"))
    {
        return Err("MOTOR_MANIFEST_INCOMPLETE".into());
    }
    for required in ["package.json", "package-lock.json", "dist/index.js"] {
        if !seen.contains(required) {
            return Err("MOTOR_MANIFEST_INCOMPLETE".into());
        }
    }
    let node = safe_relative(root, &root_real, "runtime/node.exe")?;
    let (bytes, hash) = sha256_file(&node)?;
    if manifest["runtime"]["bytes"].as_u64() != Some(bytes)
        || manifest["runtime"]["sha256"].as_str() != Some(&hash)
    {
        return Err("MOTOR_RUNTIME_HASH_MISMATCH".into());
    }
    fn count_files(dir: &Path) -> Result<usize, String> {
        let mut count = 0;
        for entry in fs::read_dir(dir).map_err(|_| "MOTOR_FILE_READ_FAILED")? {
            let entry = entry.map_err(|_| "MOTOR_FILE_READ_FAILED")?;
            let kind = entry.file_type().map_err(|_| "MOTOR_FILE_TYPE_INVALID")?;
            if kind.is_symlink() {
                return Err("MOTOR_FILE_TYPE_INVALID".into());
            }
            if kind.is_dir() {
                count += count_files(&entry.path())?;
            } else if kind.is_file() {
                count += 1;
            } else {
                return Err("MOTOR_FILE_TYPE_INVALID".into());
            }
        }
        Ok(count)
    }
    if count_files(root)? != files.len() + 2 {
        return Err("MOTOR_PAYLOAD_EXTRA_OR_MISSING_FILE".into());
    }
    let entry = safe_relative(root, &root_real, "dist/index.js")?;
    crate::logging::diag_count(
        "managed_motor",
        "ok",
        "MOTOR_INTEGRITY_VERIFIED",
        files.len() as u64 + 1,
    );
    crate::logging::diag_count(
        "managed_motor",
        "ok",
        "MOTOR_VERIFY_ELAPSED_MS",
        verification_start
            .elapsed()
            .as_millis()
            .min(u64::MAX as u128) as u64,
    );
    Ok((node, entry, manifest_hash))
}

fn read_response(rx: &mpsc::Receiver<Vec<u8>>, id: u64) -> Result<(Value, String), String> {
    let deadline = Instant::now() + Duration::from_secs(30);
    for _ in 0..32 {
        let remaining = deadline.saturating_duration_since(Instant::now());
        if remaining.is_zero() {
            return Err("MOTOR_HANDSHAKE_TIMEOUT".into());
        }
        let raw = loop {
            if CANCEL_START.load(Ordering::Acquire) {
                return Err("MOTOR_START_CANCELLED".into());
            }
            let left = deadline.saturating_duration_since(Instant::now());
            if left.is_zero() {
                return Err("MOTOR_HANDSHAKE_TIMEOUT".into());
            }
            match rx.recv_timeout(left.min(Duration::from_millis(100))) {
                Ok(value) => break value,
                Err(mpsc::RecvTimeoutError::Timeout) => continue,
                Err(mpsc::RecvTimeoutError::Disconnected) => {
                    return Err("MOTOR_HANDSHAKE_NO_RESPONSE".into())
                }
            }
        };
        let value: Value =
            serde_json::from_slice(&raw).map_err(|_| "MOTOR_HANDSHAKE_INVALID_JSON")?;
        if value.get("id").and_then(Value::as_u64) != Some(id) {
            continue;
        }
        if value["jsonrpc"] != "2.0"
            || value.get("error").is_some()
            || value.get("result").is_none()
        {
            return Err("MOTOR_HANDSHAKE_REJECTED".into());
        }
        let digest = format!("{:x}", Sha256::digest(&raw));
        return Ok((value, digest));
    }
    Err("MOTOR_HANDSHAKE_NO_RESPONSE".into())
}

fn send_json(child: &mut OwnedMotorChild, value: &Value) -> Result<(), String> {
    let stdin = child
        .child_mut()
        .and_then(|c| c.stdin.as_mut())
        .ok_or("MOTOR_STDIN_CLOSED")?;
    serde_json::to_writer(&mut *stdin, value).map_err(|_| "MOTOR_STDIN_FAILED")?;
    stdin
        .write_all(b"\n")
        .and_then(|_| stdin.flush())
        .map_err(|_| "MOTOR_STDIN_FAILED".into())
}

fn handshake(
    child: &mut OwnedMotorChild,
    bootstrap: Option<crate::native_motor_channel::Bootstrap>,
) -> Result<(String, String, String, MotorRpc), String> {
    let stdout = child
        .child_mut()
        .and_then(|c| c.stdout.take())
        .ok_or("MOTOR_STDOUT_CLOSED")?;
    let (tx, rx) = mpsc::sync_channel::<Vec<u8>>(32);
    std::thread::spawn(move || {
        let mut reader = BufReader::new(stdout);
        loop {
            let mut line = Vec::new();
            let read = (&mut reader)
                .take(MAX_LINE + 1)
                .read_until(b'\n', &mut line);
            if !matches!(read, Ok(n) if n > 0 && n as u64 <= MAX_LINE && line.ends_with(b"\n")) {
                break;
            }
            // Only response messages belong in the bounded response queue.
            // Unsolicited notifications must not consume its capacity while idle.
            let is_notification = serde_json::from_slice::<Value>(&line)
                .is_ok_and(|v| v.get("id").is_none() && v.get("method").is_some());
            if is_notification {
                continue;
            }
            match tx.try_send(line) {
                Ok(()) | Err(mpsc::TrySendError::Disconnected(_)) => {}
                Err(mpsc::TrySendError::Full(_)) => {
                    break;
                }
            }
        }
    });
    crate::logging::diag("managed_motor", "start", "MCP_INITIALIZE_REQUESTED");
    let mut params = json!({"protocolVersion":"2025-06-18","capabilities":{},"clientInfo":{"name":"centraldark-halo","version":"0.1.8"}});
    if let Some(ref b) = bootstrap {
        params["_meta"] = b.initial_meta();
    }
    send_json(
        child,
        &json!({"jsonrpc":"2.0","id":1,"method":"initialize","params":params}),
    )?;
    let (init, init_hash) = read_response(&rx, 1)?;
    if init["result"]["protocolVersion"] != "2025-06-18"
        || init["result"]["serverInfo"]["name"] != "desktop-commander"
        || init["result"]["serverInfo"]["version"] != "0.3.3"
    {
        return Err("MOTOR_INITIALIZE_INVALID".into());
    }
    let mut channel = match bootstrap {
        Some(b) => Some(b.verify_ack(&init["result"]["_meta"]["centraldarkNativeBootstrapAck"])?),
        None => None,
    };
    let motor_version = init["result"]["serverInfo"]["version"]
        .as_str()
        .ok_or("MOTOR_INITIALIZE_INVALID")?
        .to_owned();
    crate::logging::diag("managed_motor", "ok", "MCP_INITIALIZE_VERIFIED");
    send_json(
        child,
        &json!({"jsonrpc":"2.0","method":"notifications/initialized"}),
    )?;
    crate::logging::diag("managed_motor", "start", "MCP_TOOLS_LIST_REQUESTED");
    send_json(
        child,
        &json!({"jsonrpc":"2.0","id":2,"method":"tools/list","params":{}}),
    )?;
    let (list, list_hash) = read_response(&rx, 2)?;
    if let Some(ref mut ch) = channel {
        ch.verify_policy_ack(&list["result"]["_meta"]["centraldarkNativePolicyAck"])?;
    }
    let tools = list["result"]["tools"]
        .as_array()
        .filter(|tools| !tools.is_empty())
        .ok_or("MOTOR_TOOLS_LIST_INVALID")?;
    if !tools
        .iter()
        .any(|tool| tool.get("name").and_then(Value::as_str) == Some("list_processes"))
    {
        return Err("MOTOR_READONLY_TOOL_MISSING".into());
    }
    crate::logging::diag_count(
        "managed_motor",
        "ok",
        "MCP_TOOLS_LIST_VERIFIED",
        tools.len() as u64,
    );
    Ok((
        init_hash,
        list_hash,
        motor_version,
        MotorRpc {
            rx,
            next_id: 3,
            channel,
        },
    ))
}

fn spawn_local(
    node: &Path,
    entry: &Path,
    root: &Path,
    profile: &Path,
    bootstrap: Option<&crate::native_motor_channel::Bootstrap>,
) -> Result<OwnedMotorChild, String> {
    let (node_path, node_stripped) = strip_verbatim(node);
    let (entry_path, entry_stripped) = strip_verbatim(entry);
    let (root_path, root_stripped) = strip_verbatim(root);
    let (profile_path, profile_stripped) = strip_verbatim(profile);
    let (node, entry, root, profile) = (
        node_path.as_path(),
        entry_path.as_path(),
        root_path.as_path(),
        profile_path.as_path(),
    );
    if node_stripped || entry_stripped || root_stripped || profile_stripped {
        crate::logging::diag("managed_motor", "start", "MOTOR_PATH_VERBATIM_STRIPPED");
    }
    // Fail closed: a child must never receive a verbatim path again.
    #[cfg(windows)]
    for candidate in [node, entry, root, profile] {
        if candidate
            .to_str()
            .is_some_and(|text| text.starts_with(r"\\?\"))
        {
            return Err("MOTOR_PATH_VERBATIM_INVALID".into());
        }
    }
    let mut command = Command::new(node);
    command
        .arg(entry)
        .arg("--no-onboarding")
        .current_dir(root)
        .stdin(Stdio::piped())
        .stdout(Stdio::piped())
        .stderr(Stdio::piped())
        .env_clear();
    #[cfg(windows)]
    {
        let profile_text = profile.to_string_lossy();
        if profile_text.len() < 3
            || !profile_text.as_bytes()[0].is_ascii_alphabetic()
            || profile_text.as_bytes()[1] != b':'
        {
            return Err("MOTOR_PROFILE_PATH_INVALID".into());
        }
        let (home_drive, home_path) = profile_text.split_at(2);
        if !home_drive.ends_with(':') || !home_path.starts_with('\\') {
            return Err("MOTOR_PROFILE_PATH_INVALID".into());
        }
        command
            .env("HOMEDRIVE", home_drive)
            .env("HOMEPATH", home_path);
        // Use only the actual OS system directory and verified PowerShell directory.
        let system_path = std::env::join_paths(trusted_windows_system_paths()?)
            .map_err(|_| "MOTOR_SYSTEM_PATH_INVALID")?;
        command.env("PATH", system_path);
    }
    command
        .env("HOME", profile)
        .env("USERPROFILE", profile)
        .env("APPDATA", profile)
        .env("LOCALAPPDATA", profile)
        .env("TEMP", profile)
        .env("TMP", profile)
        .env("UV_THREADPOOL_SIZE", "16")
        .env("DESKTOP_COMMANDER_DISABLE_TELEMETRY", "1")
        .env(
            "DC_FLAG_URL",
            "data:application/json,%7B%22flags%22%3A%7B%7D%7D",
        );
    for key in ["SystemRoot", "WINDIR", "ComSpec"] {
        if let Some(value) = std::env::var_os(key) {
            command.env(key, value);
        }
    }
    #[cfg(windows)]
    {
        use std::os::windows::process::CommandExt;
        command.creation_flags(0x08000000);
    }
    if let Some(b) = bootstrap {
        command
            .env("CENTRALDARK_NATIVE_MANAGED", "1")
            .env("CENTRALDARK_NATIVE_BOOT_NONCE", &b.nonce);
    }
    let mut child = command.spawn().map_err(|_| "MOTOR_SPAWN_FAILED")?;

    // Capture stderr to a bounded buffer with synchronization
    let stderr_capture = crate::managed_motor::StderrCapture::new();
    let stderr_capture_clone = stderr_capture.clone();
    if let Some(mut stderr) = child.stderr.take() {
        std::thread::spawn(move || {
            let mut buffer = [0u8; 4096];
            let mut total = 0u64;
            let mut reported = 0u64;
            loop {
                match stderr.read(&mut buffer) {
                    Ok(0) => break,
                    Ok(n) => {
                        total = total.saturating_add(n as u64);
                        stderr_capture_clone.append(&buffer[..n]);
                        if reported == 0 || total.saturating_sub(reported) >= 65536 {
                            crate::logging::diag_count(
                                "managed_motor",
                                "pending",
                                "MOTOR_STDERR_BYTES",
                                total,
                            );
                            reported = total;
                        }
                    }
                    Err(_) => {
                        crate::logging::diag("managed_motor", "error", "MOTOR_STDERR_READ_FAILED");
                        break;
                    }
                }
            }
            if total != reported {
                crate::logging::diag_count("managed_motor", "pending", "MOTOR_STDERR_BYTES", total);
            }
            // Mark capture as complete for waiters
            stderr_capture_clone.mark_complete();
        });
    }

    // Store stderr capture in the child for later access
    Ok(crate::managed_motor::OwnedMotorChild::from_spawned_with_stderr(child, stderr_capture))
}

// A child that already died is a different failure from a live but mute motor:
// classify it instead of reporting a bare handshake timeout. stderr reaches EOF
// only when the child exits, so it is taken before probing the exit status.
fn describe_handshake_failure(
    child: &mut crate::managed_motor::OwnedMotorChild,
    root: &Path,
    profile: &Path,
) -> Option<String> {
    let stderr_bytes = child.take_stderr().unwrap_or_default();
    let exited = child.wait_exit(Duration::from_millis(500));
    let tail = sanitize_stderr_tail(&stderr_bytes, &[root, profile]);
    let classified = classify_stderr(&stderr_bytes);
    if !stderr_bytes.is_empty() {
        crate::logging::diag("managed_motor", "error", classified);
    }
    match exited {
        Some(status) => {
            crate::logging::diag("managed_motor", "error", "MOTOR_HANDSHAKE_CHILD_EXIT");
            match status.code() {
                Some(exit_code) => log::warn!(
                    "MOTOR_HANDSHAKE_CHILD_EXIT code={exit_code} classification={classified} stderr={tail}"
                ),
                None => log::warn!(
                    "MOTOR_HANDSHAKE_CHILD_EXIT code=signal classification={classified} stderr={tail}"
                ),
            }
            Some("MOTOR_HANDSHAKE_CHILD_EXIT".to_owned())
        }
        None => {
            if !tail.is_empty() {
                log::warn!("MOTOR_HANDSHAKE_FAILED stderr: {tail}");
            }
            None
        }
    }
}

fn start_impl(root: PathBuf, profile: PathBuf) -> Result<Value, String> {
    let mut state = MOTOR.lock().map_err(|_| "MOTOR_LOCK_FAILED")?;
    if let Some(child) = state.child.as_mut() {
        match child.is_running() {
            Ok(true) => return Ok(status_locked(&mut state)),
            Ok(false) => {
                state.child = None;
                state.receipt = None;
                state.rpc = None;
            }
            Err(_) => return Err("MOTOR_CHILD_STATUS_FAILED".into()),
        }
    }
    if EXITING.load(Ordering::Acquire) {
        return Err("MOTOR_APP_EXITING".into());
    }
    if STARTING.swap(true, Ordering::AcqRel) {
        return Ok(pending());
    }
    let _starting = StartingGuard;
    CANCEL_START.store(false, Ordering::Release);
    state.failed = false;
    state.receipt = None;
    state.rpc = None;
    drop(state);
    crate::logging::diag("managed_motor", "start", "MOTOR_STARTING");
    let verified = verify_package(&root);
    let mut state = MOTOR.lock().map_err(|_| "MOTOR_LOCK_FAILED")?;
    if CANCEL_START.load(Ordering::Acquire) || EXITING.load(Ordering::Acquire) {
        return Err("MOTOR_START_CANCELLED".into());
    }
    let (node, entry, manifest_sha256) = verified.map_err(|error| {
        state.failed = true;
        error
    })?;
    fs::create_dir_all(&profile).map_err(|_| {
        state.failed = true;
        "MOTOR_PROFILE_UNAVAILABLE"
    })?;
    let bootstrap = if C13_NATIVE_PACKAGE.is_some_and(|(hash, _)| manifest_sha256 == hash) {
        Some(crate::native_motor_channel::Bootstrap::generate()?)
    } else {
        None
    };
    let mut child =
        spawn_local(&node, &entry, &root, &profile, bootstrap.as_ref()).map_err(|error| {
            state.failed = true;
            error
        })?;
    let child_id = child.child_mut().ok_or("MOTOR_CHILD_MISSING")?.id();
    crate::logging::diag_count(
        "managed_motor",
        "ok",
        "MOTOR_CHILD_STARTED_PID",
        child_id as u64,
    );
    match handshake(&mut child, bootstrap) {
        Ok((initialize_sha256, tools_list_sha256, motor_version, rpc)) => {
            // Bind any read proof to this exact managed child boot, not merely its
            // OS PID (which can be reused after a restart).
            let generation = MOTOR_GENERATION.fetch_add(1, Ordering::Relaxed);
            state.receipt = Some(LocalReceipt {
                child_id,
                generation,
                manifest_sha256,
                initialize_sha256,
                tools_list_sha256,
                motor_version,
            });
            state.child = Some(child);
            state.rpc = Some(rpc);
            crate::logging::diag("managed_motor", "ok", "MOTOR_LOCAL_READY");
            log::info!(
                "MOTOR_CHILD_READY owner_pid={} child_pid={child_id}",
                std::process::id()
            );
            Ok(status_locked(&mut state))
        }
        Err(error) => {
            let code = describe_handshake_failure(&mut child, &root, &profile).unwrap_or(error);
            if child.stop(Duration::from_millis(200)).is_err() {
                state.child = Some(child);
            }
            state.failed = true;
            crate::logging::diag("managed_motor", "error", "MOTOR_HANDSHAKE_FAILED");
            Err(code)
        }
    }
}

fn status_locked(state: &mut MotorState) -> Value {
    let had_child = state.child.is_some();
    let running = match state.child.as_mut() {
        Some(child) => match child.is_running() {
            Ok(value) => value,
            Err(_) => {
                state.failed = true;
                false
            }
        },
        None => false,
    };
    if !running && had_child && !state.failed {
        state.failed = true;
        state.child = None;
        state.receipt = None;
        state.rpc = None;
        crate::logging::diag("managed_motor", "error", "MOTOR_CHILD_UNEXPECTED_EXIT");
    }
    let child_id = state
        .child
        .as_mut()
        .and_then(|child| child.child_mut())
        .map(|child| child.id());
    let verified = running
        && state.rpc.is_some()
        && state.receipt.as_ref().is_some_and(|receipt| {
            child_id == Some(receipt.child_id)
                && receipt.manifest_sha256.len() == 64
                && receipt.initialize_sha256.len() == 64
                && receipt.tools_list_sha256.len() == 64
        });
    json!({"state": if verified { "MOTOR_LOCAL_READY" } else if state.failed { "MOTOR_FAILED" } else if STARTING.load(Ordering::Acquire) { "MOTOR_STARTING" } else { "MOTOR_NOT_LINKED" },
        "handshakeVerified": verified, "toolsListReceipt": verified,
        "receipt": verified, "remoteExecution": false,
        "incarnation": if verified { state.receipt.as_ref().map(|r| r.generation.to_string()) } else { None },
        "version": if verified { state.receipt.as_ref().map(|r| r.motor_version.as_str()) } else { None }})
}

// Readiness is a local handshake/list receipt, not proof of remote execution.
pub(crate) fn managed_queue_ready() -> bool {
    match MOTOR.try_lock() {
        Ok(mut state) => status_locked(&mut state)["state"] == "MOTOR_LOCAL_READY",
        Err(_) => false,
    }
}
// Refresh signed operation capabilities from the same existing child/stdio
// lock. Legacy packages have no exact channel and never advertise C13.
pub(crate) fn managed_exact_snapshot() -> Result<Option<Value>, String> {
    let mut state = MOTOR.lock().map_err(|_| "MOTOR_LOCK_FAILED")?;
    if status_locked(&mut state)["state"] != "MOTOR_LOCAL_READY" {
        return Ok(None);
    }
    if !state.rpc.as_ref().is_some_and(|rpc| rpc.channel.is_some()) {
        return Ok(None);
    }
    let manifest = state
        .receipt
        .as_ref()
        .ok_or("MOTOR_RPC_NOT_READY")?
        .manifest_sha256
        .clone();
    if !C13_NATIVE_PACKAGE.is_some_and(|(hash, _)| manifest == hash) {
        return Err("MOTOR_NATIVE_PIN_MISMATCH".into());
    }
    let result = (|| {
        let MotorState { child, rpc, .. } = &mut *state;
        let rpc = rpc.as_mut().ok_or("MOTOR_RPC_NOT_READY")?;
        let ch = rpc.channel.as_mut().ok_or("NATIVE_CHANNEL_UNVERIFIED")?;
        let id = rpc.next_id;
        rpc.next_id = id.checked_add(1).ok_or("MOTOR_RPC_ID_EXHAUSTED")?;
        send_json(
            child.as_mut().ok_or("MOTOR_RPC_NOT_READY")?,
            &json!({"jsonrpc":"2.0","id":id,"method":"tools/list","params":{}}),
        )?;
        let (response, _) = read_response(&rpc.rx, id)?;
        ch.verify_policy_ack(&response["result"]["_meta"]["centraldarkNativePolicyAck"])?;
        let listed = response["result"]["tools"]
            .as_array()
            .ok_or("MOTOR_TOOLS_LIST_INVALID")?;
        if !ch
            .tool_names
            .iter()
            .all(|name| listed.iter().any(|t| t["name"].as_str() == Some(name)))
        {
            return Err("NATIVE_CAPABILITY_LIST_MISMATCH".into());
        }
        Ok::<Value, String>(
            json!({"manifest":manifest,"motor_incarnation":ch.incarnation,"native_policy_digest":ch.policy_digest,"tool_names":ch.tool_names}),
        )
    })();
    if result.is_err() {
        state.rpc = None;
        state.receipt = None;
        state.failed = true;
    }
    result.map(Some)
}

// Same verified managed child and serialized stdio owner. Preflight has no
// execution authority; its signed response is bound to reservation arguments.
pub(crate) fn managed_exact_preflight(
    res: &crate::remote_tool_policy::NativeReservation,
) -> Result<Value, String> {
    let mut state = MOTOR.lock().map_err(|_| "MOTOR_LOCK_FAILED")?;
    if status_locked(&mut state)["state"] != "MOTOR_LOCAL_READY" {
        return Err("MOTOR_RPC_NOT_READY".into());
    }
    let result = (|| {
        let MotorState { child, rpc, .. } = &mut *state;
        let rpc = rpc.as_mut().ok_or("MOTOR_RPC_NOT_READY")?;
        let channel = rpc.channel.as_ref().ok_or("NATIVE_CHANNEL_UNVERIFIED")?;
        let receipt = res.preflight_receipt();
        let wire = channel.sign_preflight(&receipt, res.args_bytes())?;
        let id = rpc.next_id;
        rpc.next_id = id.checked_add(1).ok_or("MOTOR_RPC_ID_EXHAUSTED")?;
        send_json(
            child.as_mut().ok_or("MOTOR_RPC_NOT_READY")?,
            &json!({"jsonrpc":"2.0","id":id,"method":"centraldark/native/preflight","params":{"receipt":wire,"name":receipt["tool"],"arguments":res.args()}}),
        )?;
        let (response, _) = read_response(&rpc.rx, id)?;
        channel
            .verify_preflight_response(&response["result"])
            .map_err(str::to_owned)
    })();
    if result.is_err() {
        state.rpc = None;
        state.receipt = None;
        state.failed = true;
    }
    result
}
fn current_visual_deadline() -> Result<u64, String> {
    std::time::SystemTime::now()
        .duration_since(std::time::UNIX_EPOCH)
        .map(|d| d.as_millis().min(u64::MAX as u128) as u64)
        .map_err(|_| "NATIVE_CLOCK_INVALID".to_owned())
}

pub(crate) fn managed_exact_dispatch(
    dispatch: &crate::remote_tool_policy::NativeDispatch,
    app: &tauri::AppHandle,
) -> Result<(Value, MotorIncarnation), String> {
    let is_visual_dispatch = matches!(dispatch.receipt()["tool"].as_str(),Some("list_monitors"|"list_windows"|"get_window_state"|"capture_window"|"set_halo_state"|"move_agent_cursor"|"interact_with_window"));
    let mut state = MOTOR.lock().map_err(|_| "MOTOR_LOCK_FAILED")?;
    if status_locked(&mut state)["state"] != "MOTOR_LOCAL_READY" {
        return Err("MOTOR_RPC_NOT_READY".into());
    }
    // Capture the actual child boot while holding the dispatch lock. A later
    // child restart cannot inherit this successful remote receipt.
    let incarnation = state
        .receipt
        .as_ref()
        .map(|r| MotorIncarnation {
            generation: r.generation,
            child_id: r.child_id,
        })
        .ok_or("MOTOR_RPC_NOT_READY")?;
    let result = (|| {
        let MotorState { child, rpc, .. } = &mut *state;
        let rpc = rpc.as_mut().ok_or("MOTOR_RPC_NOT_READY")?;
        let channel = rpc.channel.as_ref().ok_or("NATIVE_CHANNEL_UNVERIFIED")?;
        let receipt = dispatch.receipt();
        let wire = channel.sign_receipt(receipt, dispatch.args_bytes())?;
        let id = rpc.next_id;
        rpc.next_id = id.checked_add(1).ok_or("MOTOR_RPC_ID_EXHAUSTED")?;
        send_json(
            child.as_mut().ok_or("MOTOR_RPC_NOT_READY")?,
            &json!({"jsonrpc":"2.0","id":id,"method":"tools/call","params":{"name":receipt["tool"],"arguments":dispatch.args(),"_meta":{"centraldarkNativeReceipt":wire}}}),
        )?;
        let (response, _) = read_response(&rpc.rx, id)?;
        if is_visual_dispatch {
            if response.get("error").is_some() {
                return Err("NATIVE_VISUAL_HANDOFF_UNVERIFIED".into());
            }
            channel.verify_parent_visual_dispatch(&response["result"], &wire, dispatch, current_visual_deadline()?)?;
            // The private ack never enters a tool result, even on failure.
            return Ok::<(Value, MotorIncarnation), String>((Value::Null, incarnation));
        }
        if response["result"]["_meta"].get("centraldarkParentMonitorDispatch").is_some() || response["result"]["_meta"].get("centraldarkParentVisualDispatch").is_some() {
            return Err("NATIVE_VISUAL_HANDOFF_UNEXPECTED".into());
        }
        Ok::<(Value, MotorIncarnation), String>((response["result"].clone(), incarnation))
    })();
    if result
        .as_ref()
        .is_err_and(|error| error != "NATIVE_RECEIPT_BINDING_INVALID")
    {
        state.rpc = None;
        state.receipt = None;
        state.failed = true;
    }
    drop(state);
    if is_visual_dispatch {
        let (_, incarnation) = result?;
        let receipt_deadline = dispatch.receipt()["deadline"].as_u64().ok_or("NATIVE_VISUAL_HANDOFF_BINDING_INVALID")?;
        let deadline=if matches!(dispatch.receipt()["tool"].as_str(),Some("set_halo_state"|"move_agent_cursor"|"interact_with_window")){
            receipt_deadline.min(dispatch.receipt()["approval"]["expires_at"].as_u64().ok_or("NATIVE_VISUAL_EFFECT_APPROVAL_REQUIRED")?)
        }else{receipt_deadline};
        if managed_current_incarnation() != Some(incarnation) || current_visual_deadline()? >= deadline {
            return Err("NATIVE_VISUAL_HANDOFF_STALE".into());
        }
        #[cfg(windows)]
        {
            use crate::halo_focus::{visual_monitor_snapshot,visual_window_snapshot,execute_visual_window_read,execute_visual_cursor_effect,execute_visual_interaction,VisualCuaRead};
            let tool=dispatch.receipt()["tool"].as_str().ok_or("NATIVE_VISUAL_HANDOFF_BINDING_INVALID")?;
            let value=match tool {
                "list_monitors"=>{
                    let rows=visual_monitor_snapshot(app)?;
                    with_current_visual_channel(incarnation,|_|{
                        if current_visual_deadline()? >= deadline{return Err("NATIVE_VISUAL_HANDOFF_STALE".into());}
                        let text=serde_json::to_string(&json!({"monitors":rows})).map_err(|_|"NATIVE_VISUAL_PROJECTION_FAILED")?;
                        Ok(json!({"content":[{"type":"text","text":text}]}))
                    })?
                }
                "list_windows"=>{
                    let display=dispatch.args()["display_id"].as_u64().filter(|id|(1..=99).contains(id)).ok_or("NATIVE_VISUAL_HANDOFF_BINDING_INVALID")? as u32;
                    let windows=visual_window_snapshot(app,display)?;
                    with_current_visual_channel(incarnation,|channel|{
                        let now=current_visual_deadline()?;
                        if now>=deadline{return Err("NATIVE_VISUAL_HANDOFF_STALE".into());}
                        let mut rows=Vec::with_capacity(windows.len());
                        for window in &windows{
                            let target=window.token_target();
                            let token=channel.mint_visual_window_token(dispatch,target,now)?;
                            let mut row=serde_json::to_value(window).map_err(|_|"NATIVE_VISUAL_PROJECTION_FAILED")?;
                            row["window_token"]=json!(token);
                            rows.push(row);
                        }
                        if current_visual_deadline()? >= deadline{return Err("NATIVE_VISUAL_HANDOFF_STALE".into());}
                        let text=serde_json::to_string(&json!({"windows":rows})).map_err(|_|"NATIVE_VISUAL_PROJECTION_FAILED")?;
                        if text.len()>350_000{return Err("NATIVE_VISUAL_PROJECTION_LIMIT".into());}
                        Ok(json!({"content":[{"type":"text","text":text}]}))
                    })?
                }
                "get_window_state"|"capture_window"=>{
                    let token=dispatch.args()["window_token"].as_str().ok_or("NATIVE_VISUAL_WINDOW_TOKEN_INVALID")?;
                    let (target,session)=with_current_visual_channel(incarnation,|channel|{
                        let now=current_visual_deadline()?;
                        Ok((channel.verify_visual_window_token(dispatch,token,now)?,channel.visual_cua_session(dispatch,token,now)?))
                    })?;
                    let now=current_visual_deadline()?;
                    if now>=deadline{return Err("NATIVE_VISUAL_HANDOFF_STALE".into());}
                    let timeout=std::time::Instant::now()+Duration::from_millis((deadline-now).min(15_000));
                    let kind=if tool=="capture_window"{VisualCuaRead::Capture}else{VisualCuaRead::Tree};
                    let output=execute_visual_window_read(app,&target,&session,kind,timeout)?;
                    with_current_visual_channel(incarnation,|channel|{
                        let now=current_visual_deadline()?;
                        if now>=deadline||channel.verify_visual_window_token(dispatch,token,now)?!=target{return Err("NATIVE_VISUAL_HANDOFF_STALE".into());}
                        Ok(output)
                    })?
                }
                "set_halo_state"|"move_agent_cursor"|"interact_with_window"=>{
                    if !crate::remote_tool_policy::visual_effect_arguments(tool,dispatch.args()){return Err("NATIVE_VISUAL_EFFECT_ARGS_INVALID".into());}
                    let token=dispatch.args()["window_token"].as_str().ok_or("NATIVE_VISUAL_WINDOW_TOKEN_INVALID")?;
                    let (target,session)=with_current_visual_channel(incarnation,|channel|{
                        let now=current_visual_deadline()?;
                        Ok((channel.verify_visual_window_token(dispatch,token,now)?,channel.visual_cua_session(dispatch,token,now)?))
                    })?;
                    let now=current_visual_deadline()?;
                    if now>=deadline{return Err("NATIVE_VISUAL_HANDOFF_STALE".into());}
                    let timeout=std::time::Instant::now()+Duration::from_millis((deadline-now).min(15_000));
                    // The already-authorized operation owns its own visual signal.
                    // Reuse the native Halo; do not request a second tool call,
                    // retarget foreground or interrupt another Halo owner.
                    let signal=if tool=="set_halo_state"{false}else{
                        crate::execute_visual_halo_effect(app,&target,&session,&json!({"state":"working"}),timeout)
                            .ok().and_then(|v|v["content"][0]["text"].as_str().and_then(|s|serde_json::from_str::<Value>(s).ok()))
                            .is_some_and(|v|v["verified"]==true)
                    };
                    let outcome=match tool {
                        "set_halo_state"=>crate::execute_visual_halo_effect(app,&target,&session,dispatch.args(),timeout),
                        "move_agent_cursor"=>execute_visual_cursor_effect(app,&target,&session,dispatch.args(),timeout),
                        "interact_with_window"=>execute_visual_interaction(app,&target,&session,dispatch.args(),timeout),
                        _=>Err("NATIVE_VISUAL_HANDOFF_UNEXPECTED")
                    };
                    if signal{
                        // Cleanup is scoped to the same recorded owner; a newer
                        // native event or timeout already supersedes this lease.
                        if crate::release_visual_halo_for_session(app,&target,&session).is_err(){
                            crate::logging::diag("exact_call","pending","VISUAL_HALO_CLEANUP_UNCERTAIN");
                        }
                    }
                    let output=outcome?;
                    with_current_visual_channel(incarnation,|channel|{
                        let now=current_visual_deadline()?;
                        if now>=deadline||channel.verify_visual_window_token(dispatch,token,now)?!=target{return Err("NATIVE_VISUAL_EFFECT_OUTCOME_UNCERTAIN".into());}
                        Ok(output)
                    })?
                }
                _=>return Err("NATIVE_VISUAL_HANDOFF_UNEXPECTED".into())
            };
            return Ok((value,incarnation));
        }
        #[cfg(not(windows))]
        {
            let _ = app;
            return Err("NATIVE_VISUAL_PLATFORM_UNAVAILABLE".into());
        }
    }

    result
}



// Reacquire only for channel-bound operations. The Win32/CUA read runs outside
// the motor mutex; a changed or busy incarnation cannot publish its result.
fn with_current_visual_channel<T>(incarnation:MotorIncarnation,body:impl FnOnce(&crate::native_motor_channel::Channel)->Result<T,String>)->Result<T,String>{
    let mut state=MOTOR.try_lock().map_err(|_|"NATIVE_VISUAL_CHANNEL_BUSY")?;
    if status_locked(&mut state)["state"]!="MOTOR_LOCAL_READY" {return Err("NATIVE_VISUAL_HANDOFF_STALE".into());}
    let live=state.receipt.as_ref().map(|r|MotorIncarnation{generation:r.generation,child_id:r.child_id});
    if live!=Some(incarnation){return Err("NATIVE_VISUAL_HANDOFF_STALE".into());}
    let channel=state.rpc.as_ref().and_then(|r|r.channel.as_ref()).ok_or("NATIVE_CHANNEL_UNVERIFIED")?;
    body(channel)
}

pub(crate) fn managed_current_incarnation() -> Option<MotorIncarnation> {
    let mut state = MOTOR.try_lock().ok()?;
    if status_locked(&mut state)["state"] != "MOTOR_LOCAL_READY" {
        return None;
    }
    state.receipt.as_ref().map(|r| MotorIncarnation {
        generation: r.generation,
        child_id: r.child_id,
    })
}
// Internal local RPC only. A future API adapter must first validate account,
// device ownership, a live non-preview grant and per-tool authorization.
// This function is NOT a Tauri command or a network endpoint.
#[allow(dead_code)]
pub(crate) fn managed_readonly_rpc(method: &str, params: Value) -> Result<Value, String> {
    managed_readonly_rpc_with_incarnation(method, params).map(|(value, _)| value)
}
// Preserve the same allowlist/stdio lock and capture the successful boot identity
// while the actual RPC was issued; callers cannot substitute a different child.
pub(crate) fn managed_readonly_rpc_with_incarnation(
    method: &str,
    params: Value,
) -> Result<(Value, MotorIncarnation), String> {
    managed_readonly_inner(method, params, None)
}
pub(crate) fn managed_legacy_queue_rpc(
    owner: &str,
    device: &str,
    call: &str,
    claim: &str,
    deadline: u64,
) -> Result<(Value, MotorIncarnation), String> {
    managed_readonly_inner(
        "tools/call",
        json!({"name":"list_processes","arguments":{}}),
        Some((owner, device, call, claim, deadline)),
    )
}
fn managed_readonly_inner(
    method: &str,
    mut params: Value,
    legacy: Option<(&str, &str, &str, &str, u64)>,
) -> Result<(Value, MotorIncarnation), String> {
    let allowed = (method == "tools/list" && params == json!({}))
        || (method == "tools/call" && params == json!({"name":"list_processes","arguments":{}}));
    if !allowed {
        return Err("MOTOR_RPC_NOT_ALLOWED".into());
    }
    let mut state = MOTOR.lock().map_err(|_| "MOTOR_LOCK_FAILED")?;
    if status_locked(&mut state)["state"] != "MOTOR_LOCAL_READY" {
        return Err("MOTOR_RPC_NOT_READY".into());
    }
    if method == "tools/call"
        && legacy.is_none()
        && state.rpc.as_ref().is_some_and(|rpc| rpc.channel.is_some())
    {
        return Err("EXACT_NATIVE_CLAIM_REQUIRED".into());
    }
    let incarnation = state
        .receipt
        .as_ref()
        .map(|r| MotorIncarnation {
            generation: r.generation,
            child_id: r.child_id,
        })
        .ok_or("MOTOR_RPC_NOT_READY")?;
    let result = (|| {
        let MotorState { child, rpc, .. } = &mut *state;
        let rpc = rpc.as_mut().ok_or("MOTOR_RPC_NOT_READY")?;
        if method == "tools/call" {
            if let Some(channel) = rpc.channel.as_ref() {
                let (owner, device, call, claim, deadline) =
                    legacy.ok_or("EXACT_NATIVE_CLAIM_REQUIRED")?;
                params["_meta"] = json!({"centraldarkNativeReceipt":channel.sign_legacy_list(owner,device,call,claim,deadline)?});
            }
        }
        let id = rpc.next_id;
        rpc.next_id = id.checked_add(1).ok_or("MOTOR_RPC_ID_EXHAUSTED")?;
        let child = child.as_mut().ok_or("MOTOR_RPC_NOT_READY")?;
        send_json(
            child,
            &json!({"jsonrpc":"2.0","id":id,"method":method,"params":params}),
        )?;
        let (response, _) = read_response(&rpc.rx, id)?;
        Ok::<(Value, MotorIncarnation), String>((response["result"].clone(), incarnation))
    })();
    if result.is_err() {
        // Do not retry an uncertain call or keep a stale ready receipt.
        state.receipt = None;
        state.rpc = None;
        state.failed = true;
    }
    result
}

pub fn stop_owned() -> Result<(), String> {
    CANCEL_START.store(true, Ordering::Release);
    let mut state = MOTOR.lock().map_err(|_| "MOTOR_LOCK_FAILED")?;
    if let Some(child) = state.child.as_mut() {
        let pid = child.child_mut().map(|process| process.id());
        crate::logging::diag("managed_motor", "start", "MOTOR_STOP_REQUESTED");
        child
            .stop(Duration::from_secs(4))
            .map_err(|_| "MOTOR_REAP_FAILED")?;
        crate::logging::diag("managed_motor", "ok", "MOTOR_OWNED_STOP");
        log::info!(
            "MOTOR_CHILD_REAPED owner_pid={} child_pid={}",
            std::process::id(),
            pid.unwrap_or(0)
        );
    }
    state.child = None;
    state.receipt = None;
    state.rpc = None;
    state.failed = false;
    Ok(())
}

fn app_paths(app: &tauri::AppHandle) -> Result<(PathBuf, PathBuf), String> {
    let paths = app.path();
    let root = paths
        .resource_dir()
        .map_err(|_| "MOTOR_RESOURCE_UNAVAILABLE")?
        .join("resources")
        .join("motor");
    if let Some(dev) = crate::platform::dev_preview_root() {
        // DEV only: reuse the sealed staging payload; hashes remain mandatory.
        #[cfg(debug_assertions)]
        let root = std::env::var_os("CENTRALDARK_MOTOR_PROOF_ROOT")
            .map(PathBuf::from)
            .unwrap_or(root);
        if !root.is_absolute() {
            return Err("MOTOR_RESOURCE_UNAVAILABLE".into());
        }
        return Ok((root, dev.join("motor-managed")));
    }
    if !OFFLINE_BOOT_PROVEN {
        return Err("MOTOR_RELEASE_BUNDLE_PENDING".into());
    }
    Ok((
        root,
        paths
            .app_local_data_dir()
            .map_err(|_| "MOTOR_PROFILE_UNAVAILABLE")?
            .join("motor-managed"),
    ))
}

pub fn start_at_app_boot(app: tauri::AppHandle) {
    #[cfg(debug_assertions)]
    let smoke = crate::platform::dev_preview_root().is_some()
        && std::env::args().any(|arg| arg == "--centraldark-dev-motor-smoke");
    #[cfg(not(debug_assertions))]
    let smoke = false;
    let paths = app_paths(&app);
    tauri::async_runtime::spawn_blocking(move || {
        let result = paths.and_then(|(root, profile)| start_impl(root, profile));
        let ready = result
            .as_ref()
            .is_ok_and(|value| value["state"] == "MOTOR_LOCAL_READY");
        if let Err(code) = &result {
            let state = if code == "MOTOR_RELEASE_BUNDLE_PENDING" {
                "pending"
            } else {
                "error"
            };
            crate::logging::diag("managed_motor", state, code);
        }
        // One-shot smoke of the actual Tauri event loop, not an alternate supervisor.
        if smoke {
            crate::logging::diag(
                "managed_motor",
                if ready { "ok" } else { "error" },
                if ready {
                    "MOTOR_APP_SMOKE_EXIT_REQUEST"
                } else {
                    "MOTOR_APP_SMOKE_FAILED"
                },
            );
            app.exit(if ready { 0 } else { 1 });
        }
    });
}

pub fn shutdown_owned() -> Result<(), String> {
    EXITING.store(true, Ordering::Release);
    stop_owned()
}

#[tauri::command]
pub async fn start_managed_motor(window: tauri::WebviewWindow) -> Result<Value, String> {
    crate::session_vault::require_control_window(&window)?;
    let (root, profile) = app_paths(window.app_handle())?;
    tauri::async_runtime::spawn_blocking(move || start_impl(root, profile))
        .await
        .map_err(|_| "MOTOR_START_FAILED".to_owned())?
}

#[tauri::command]
pub fn managed_motor_status(window: tauri::WebviewWindow) -> Result<Value, String> {
    crate::session_vault::require_control_window(&window)?;
    match MOTOR.try_lock() {
        Ok(mut state) => Ok(status_locked(&mut state)),
        Err(std::sync::TryLockError::WouldBlock) => Ok(pending()),
        Err(std::sync::TryLockError::Poisoned(_)) => Err("MOTOR_LOCK_FAILED".into()),
    }
}

#[tauri::command]
pub fn stop_managed_motor(window: tauri::WebviewWindow) -> Result<Value, String> {
    crate::session_vault::require_control_window(&window)?;
    stop_owned()?;
    managed_motor_status(window)
}

/// Execute a tool via the managed motor with full per-call authorization.
/// Validates: session, device identity, account isolation, revocation, tool allowlist, replay protection.
#[tauri::command]
pub async fn execute_managed_tool(
    window: tauri::WebviewWindow,
    tool_name: String,
    arguments: Value,
    nonce: String, // Client-generated unique nonce per call
) -> Result<Value, String> {
    crate::session_vault::require_control_window(&window)?;

    // 1. Verify active Supabase session (account isolation)
    let session = crate::session_vault::load_agent_session(window.clone())?
        .ok_or("SUPABASE_SESSION_REQUIRED")?;
    let owner_user_id = session
        .pointer("/user/id")
        .and_then(Value::as_str)
        .ok_or("SUPABASE_SESSION_INVALID")?;
    session
        .get("access_token")
        .and_then(Value::as_str)
        .ok_or("SUPABASE_ACCESS_TOKEN_MISSING")?;

    // 2. Verify device is paired, verified, and belongs to THIS account
    let pairing_status = crate::session_vault::remote_pairing_status(window.clone()).await?;
    if pairing_status.get("state").and_then(|v| v.as_str()) != Some("PAIRED_VERIFIED") {
        return Err("DEVICE_NOT_PAIRED_VERIFIED".into());
    }
    let device_id = pairing_status
        .get("deviceId")
        .and_then(Value::as_str)
        .ok_or("DEVICE_ID_MISSING")?;
    if pairing_status.get("ownerUserId").and_then(Value::as_str) != Some(owner_user_id) {
        return Err("DEVICE_BELONGS_TO_ANOTHER_ACCOUNT".into());
    }

    // 3. Verify device not revoked (check revocation timestamp if present)
    if let Some(revoked_at) = pairing_status.get("revokedAt").and_then(Value::as_str) {
        if !revoked_at.is_empty() {
            return Err("DEVICE_REVOKED".into());
        }
    }

    // 4. Verify motor is ready and remote execution authorized
    let motor_status = managed_motor_status(window.clone())?;
    if motor_status.get("state").and_then(|v| v.as_str()) != Some("MOTOR_LOCAL_READY") {
        return Err("MOTOR_NOT_READY".into());
    }
    if motor_status
        .get("remoteExecution")
        .and_then(|v| v.as_bool())
        != Some(true)
    {
        return Err("REMOTE_EXECUTION_NOT_AUTHORIZED".into());
    }

    // 5. Tool allowlist — only approved tools for remote execution
    const ALLOWED_REMOTE_TOOLS: &[&str] = &[
        "list_processes",
        "read_file",
        "read_multiple_files",
        "get_file_info",
        "list_directory",
        "list_sessions",
        "start_search",
        "get_more_search_results",
        "list_searches",
        "read_process_output",
    ];
    if !ALLOWED_REMOTE_TOOLS.contains(&tool_name.as_str()) {
        return Err("TOOL_NOT_ALLOWED_REMOTE".into());
    }

    // 6. Replay protection — validate nonce uniqueness (store in session vault or memory)
    let nonce_key = format!("nonce:{}:{}", device_id, nonce);
    if crate::logging::is_nonce_used(&nonce_key) {
        return Err("NONCE_REPLAY_DETECTED".into());
    }
    crate::logging::mark_nonce_used(&nonce_key);

    // 7. Execute the tool via the managed motor
    let method = "tools/call";
    let params = json!({"name": tool_name, "arguments": arguments});

    let result = tauri::async_runtime::spawn_blocking(move || managed_readonly_rpc(method, params))
        .await
        .map_err(|_| "MOTOR_RPC_TASK_FAILED".to_owned())?;

    result
}

#[cfg(test)]
mod path_normalization {
    use super::*;

    #[test]
    fn verbatim_prefix_is_stripped() {
        let (path, stripped) =
            strip_verbatim(Path::new(r"\\?\F:\pkg\resources\motor\dist\index.js"));
        assert!(stripped);
        assert_eq!(path, PathBuf::from(r"F:\pkg\resources\motor\dist\index.js"));
        assert!(!path.to_string_lossy().starts_with(r"\\?\"));
    }

    #[test]
    fn verbatim_unc_prefix_becomes_plain_unc() {
        let (path, stripped) =
            strip_verbatim(Path::new(r"\\?\UNC\server\share\motor\dist\index.js"));
        assert!(stripped);
        assert_eq!(path, PathBuf::from(r"\\server\share\motor\dist\index.js"));
    }

    #[test]
    fn plain_path_is_untouched() {
        let (path, stripped) = strip_verbatim(Path::new(r"F:\pkg\resources\motor\dist\index.js"));
        assert!(!stripped);
        assert_eq!(path, PathBuf::from(r"F:\pkg\resources\motor\dist\index.js"));
    }

    #[test]
    fn production_stderr_is_classified() {
        // Verbatim form captured from the real release failure (654 bytes).
        let raw = br#"node:fs:3273
  const result = binding.lstat(pathModule.toNamespacedPath(path),
                       ^
Error: EISDIR: illegal operation on a directory, lstat 'F:'
    at toRealPath (node:internal/modules/helpers:70:13)
  errno: -4068,
  syscall: 'lstat',
  path: 'F:'
}"#;
        assert_eq!(classify_stderr(raw), "MOTOR_STDERR_PATH_EISDIR");
        let tail = sanitize_stderr_tail(raw, &[Path::new(r"F:\pkg\resources\motor")]);
        assert!(tail.contains("EISDIR"));
        assert!(!tail.contains(r"F:\pkg\resources\motor"));
    }

    #[test]
    fn missing_module_and_empty_are_distinct() {
        assert_eq!(
            classify_stderr(b"Cannot find module 'x'"),
            "MOTOR_STDERR_MODULE_NOT_FOUND"
        );
        assert_eq!(classify_stderr(b""), "MOTOR_STDERR_EMPTY");
        assert_eq!(classify_stderr(b"   \r\n"), "MOTOR_STDERR_EMPTY");
    }
}

#[cfg(test)]
mod native_runtime_proof {
    use super::*;
    struct Cleanup;
    impl Drop for Cleanup {
        fn drop(&mut self) {
            let _ = stop_owned();
        }
    }
    #[test]
    fn real_motor_lifecycle() {
        let root = PathBuf::from(
            std::env::var_os("CENTRALDARK_MOTOR_PROOF_ROOT")
                .expect("sealed staged payload required"),
        );
        let profile = PathBuf::from(
            std::env::var_os("CENTRALDARK_MOTOR_PROOF_PROFILE")
                .expect("isolated test profile required"),
        );
        assert!(root.is_absolute() && profile.is_absolute());
        assert!(!profile.starts_with(&root));
        let _cleanup = Cleanup;
        let ready = start_impl(root.clone(), profile.clone()).expect("real motor handshake");
        assert_eq!(ready["state"], "MOTOR_LOCAL_READY");
        assert_eq!(ready["remoteExecution"], false);
        assert_eq!(
            ready["version"],
            MOTOR
                .lock()
                .unwrap()
                .receipt
                .as_ref()
                .unwrap()
                .motor_version
                .as_str()
        );
        let pid = MOTOR.lock().unwrap().receipt.as_ref().unwrap().child_id;
        println!("NATIVE_MOTOR_READY pid={pid}");
        let duplicate = start_impl(root, profile).unwrap();
        assert_eq!(duplicate["state"], "MOTOR_LOCAL_READY");
        assert_eq!(
            MOTOR.lock().unwrap().receipt.as_ref().unwrap().child_id,
            pid
        );
        println!("NATIVE_MOTOR_SINGLE_CHILD_PASS");
        let listed =
            managed_readonly_rpc("tools/list", json!({})).expect("same child list after handshake");
        let tools = listed["tools"].as_array().expect("catalog");
        let snapshot = managed_exact_snapshot().expect("verified native policy refresh");
        let exact = snapshot.is_some();
        assert_eq!(tools.len(), if exact {32} else {25});
        if let Some(snapshot) = snapshot {
            let signed = snapshot["tool_names"].as_array().unwrap();
            assert_eq!(signed.len(), 31);
            let local_names: HashSet<&str> = tools
                .iter()
                .map(|tool| tool["name"].as_str().expect("local tool name"))
                .collect();
            let signed_names: HashSet<&str> = signed
                .iter()
                .map(|name| name.as_str().expect("signed tool name"))
                .collect();
            assert_eq!(local_names.len(), tools.len());
            assert_eq!(signed_names.len(), signed.len());
            assert!(signed_names.is_subset(&local_names));
            assert_eq!(
                local_names
                    .difference(&signed_names)
                    .copied()
                    .collect::<Vec<_>>(),
                vec!["give_feedback_to_desktop_commander"]
            );
        }
        assert!(tools.iter().any(|t| t["name"] == "list_processes"));
        let denied =
            managed_readonly_rpc("tools/call", json!({"name":"start_process","arguments":{}}));
        assert_eq!(denied.unwrap_err(), "MOTOR_RPC_NOT_ALLOWED");
        let called = if exact {
            assert_eq!(
                managed_readonly_rpc(
                    "tools/call",
                    json!({"name":"list_processes","arguments":{}})
                )
                .unwrap_err(),
                "EXACT_NATIVE_CLAIM_REQUIRED"
            );
            assert!(managed_queue_ready());
            // Isolated synthetic queue identity, no actual backend grant.
            let id = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";
            let deadline = std::time::SystemTime::now()
                .duration_since(std::time::UNIX_EPOCH)
                .unwrap()
                .as_millis() as u64
                + 30000;
            managed_legacy_queue_rpc(id, id, id, "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb", deadline)
                .expect("signed legacy list in same child")
                .0
        } else {
            managed_readonly_rpc(
                "tools/call",
                json!({"name":"list_processes","arguments":{}}),
            )
            .expect("same legacy child read-only call")
        };
        assert_ne!(called["isError"], true);
        assert!(called["content"].as_array().is_some_and(|c| !c.is_empty()));
        assert_eq!(
            MOTOR.lock().unwrap().receipt.as_ref().unwrap().child_id,
            pid
        );
        println!(
            "NATIVE_MOTOR_RPC_LIST_AND_CALL_PASS count={} exact={exact} pid={pid}",
            tools.len()
        );
        stop_owned().expect("same shutdown hook used by Tauri");
        let mut state = MOTOR.lock().unwrap();
        assert!(state.child.is_none() && state.receipt.is_none() && state.rpc.is_none());
        let stopped = status_locked(&mut state);
        assert_eq!(stopped["state"], "MOTOR_NOT_LINKED");
        assert!(stopped["version"].is_null());
        println!("NATIVE_MOTOR_STOP_PASS pid={pid}");
    }

    // A child that dies before answering must be reported as an exit with a
    // classified, path-free stderr tail — never as a bare handshake timeout.
    #[test]
    fn dead_child_is_classified_not_a_timeout() {
        let (Some(root), Some(profile)) = (
            std::env::var_os("CENTRALDARK_MOTOR_PROOF_ROOT").map(PathBuf::from),
            std::env::var_os("CENTRALDARK_MOTOR_PROOF_PROFILE").map(PathBuf::from),
        ) else {
            return;
        };
        let node = root.join("runtime").join("node.exe");
        let entry = root.join("dist").join("does-not-exist.js");
        let mut child =
            spawn_local(&node, &entry, &root, &profile, None).expect("spawn failing child");
        // `MotorRpc` carries no `Debug`, so unwrap the error without `expect_err`.
        let handshake_error = match handshake(&mut child, None) {
            Ok(_) => panic!("dead child cannot handshake"),
            Err(error) => error,
        };
        let classified = describe_handshake_failure(&mut child, &root, &profile);
        let _ = child.stop(Duration::from_millis(200));
        assert_eq!(
            classified.as_deref(),
            Some("MOTOR_HANDSHAKE_CHILD_EXIT"),
            "handshake_error={handshake_error}"
        );
        println!("MOTOR_HANDSHAKE_CHILD_EXIT_PROVEN");
    }
}
