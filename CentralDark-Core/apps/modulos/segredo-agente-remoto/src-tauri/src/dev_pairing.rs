//! Developer-only native adapter for the existing DesktopCommanderMCP proof.
//! This never persists device credentials or enables remote execution.
use serde_json::{json, Value};
use std::{
    io::{BufRead, BufReader, Read},
    path::PathBuf,
    process::{Command, Stdio},
    sync::Mutex,
    time::{Duration, Instant},
};

const WORKER: &str = include_str!("../../scripts/dev-pairing-worker.mjs");
const FLAG: &str = "--centraldark-dev-pairing-v1";
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
enum Phase {
    Ready,
    Running,
    Passed,
    Failed,
}
impl Phase {
    fn state(self) -> &'static str {
        match self {
            Self::Ready => "DEV_PAIR_TEST_READY",
            Self::Running => "DEV_PAIR_TEST_RUNNING",
            Self::Passed => "DEV_PAIR_TEST_PASSED",
            Self::Failed => "DEV_PAIR_TEST_FAILED",
        }
    }
}
struct TestRun {
    owner: String,
    phase: Phase,
    code: Option<String>,
    code_deadline: Option<Instant>,
    allow_code: bool,
}
// The existing motor bounds the preview proof to 120 seconds.
const CODE_MAX_AGE: Duration = Duration::from_secs(120);
static RUN: Mutex<Option<TestRun>> = Mutex::new(None);

fn result(phase: Option<Phase>) -> Value {
    json!({"state": phase.map(Phase::state).unwrap_or("DEV_PAIR_TEST_IDLE"),
           "engine": "PENDING", "testOnly": true})
}

fn run_result(run: &mut TestRun) -> Value {
    let mut value = result(Some(run.phase));
    let ttl = run
        .code_deadline
        .and_then(|d| d.checked_duration_since(Instant::now()));
    if run.allow_code && run.phase == Phase::Running && ttl.is_some_and(|d| !d.is_zero()) {
        if let Some(code) = &run.code {
            value["code"] = json!(code);
            value["codeTtlMs"] = json!(ttl.unwrap().as_millis() as u64);
        }
    } else {
        run.code = None;
    }
    value
}

fn parse_code_record(record: &[u8]) -> Option<String> {
    let code = std::str::from_utf8(record)
        .ok()?
        .strip_prefix("CD_DEV_PAIR_CODE=")?
        .strip_suffix('\n')?;
    let bytes = code.as_bytes();
    if bytes.len() != 9 || bytes[4] != b'-' {
        return None;
    }
    if !bytes
        .iter()
        .enumerate()
        .all(|(i, b)| i == 4 || b.is_ascii_digit() || (b'A'..=b'F').contains(b))
    {
        return None;
    }
    Some(code.to_owned())
}

// Hide on logout without stopping the existing check/revoke proof.
pub(super) fn hide_code() {
    if let Ok(mut slot) = RUN.lock() {
        if let Some(run) = slot.as_mut() {
            run.allow_code = false;
            run.code = None;
        }
    }
}

fn resolve_engine() -> Result<(PathBuf, PathBuf), String> {
    let profile = crate::platform::dev_preview_root().ok_or("DEV_PAIR_TEST_DISABLED")?;
    let root = std::env::var_os("CENTRALDARK_MCP_ENGINE_ROOT")
        .map(PathBuf::from)
        .or_else(|| {
            std::fs::read_to_string(profile.join("mcp-engine-root.txt"))
                .ok()
                .map(|s| PathBuf::from(s.trim()))
        })
        .unwrap_or_else(|| {
            PathBuf::from(env!("CARGO_MANIFEST_DIR"))
                .join("../../mcp/CentralDark-DesktopCommanderMCP")
        });
    if !root.is_absolute() {
        return Err("DEV_PAIR_TEST_ENGINE_UNAVAILABLE".into());
    }
    let root = root
        .canonicalize()
        .map_err(|_| "DEV_PAIR_TEST_ENGINE_UNAVAILABLE")?;
    let pkg: Value = serde_json::from_str(
        &std::fs::read_to_string(root.join("package.json"))
            .map_err(|_| "DEV_PAIR_TEST_ENGINE_UNAVAILABLE")?,
    )
    .map_err(|_| "DEV_PAIR_TEST_ENGINE_UNAVAILABLE")?;
    if pkg["name"].as_str() != Some("@centraldark/desktop-commander")
        || pkg["version"].as_str() != Some("0.3.3")
        || !root.join("centraldark/pairing-test.mjs").is_file()
    {
        return Err("DEV_PAIR_TEST_ENGINE_UNAVAILABLE".into());
    }
    let node = std::env::var_os("CENTRALDARK_MCP_NODE_EXE")
        .map(PathBuf::from)
        .unwrap_or_else(|| {
            #[cfg(windows)]
            {
                PathBuf::from(
                    std::env::var_os("ProgramFiles").unwrap_or_else(|| r"C:\Program Files".into()),
                )
                .join("nodejs/node.exe")
            }
            #[cfg(not(windows))]
            {
                PathBuf::from("/usr/bin/node")
            }
        });
    if !node.is_absolute() || !node.is_file() {
        return Err("DEV_PAIR_TEST_ENGINE_UNAVAILABLE".into());
    }
    Ok((root, node))
}

pub(super) fn status(owner: &str) -> Result<Value, String> {
    let mut slot = RUN.lock().map_err(|_| "PAIRING_LOCK_FAILED")?;
    if let Some(run) = slot.as_mut() {
        if run.owner == owner {
            return Ok(run_result(run));
        }
        if run.phase == Phase::Running {
            return Err("PAIRING_BELONGS_TO_ANOTHER_ACCOUNT".into());
        }
    }
    Ok(result(None))
}

pub(super) fn prepare(owner: &str) -> Result<Value, String> {
    let mut slot = RUN.lock().map_err(|_| "PAIRING_LOCK_FAILED")?;
    if let Some(run) = slot.as_ref() {
        if run.phase == Phase::Running {
            return if run.owner == owner {
                Ok(result(Some(run.phase)))
            } else {
                Err("PAIRING_BELONGS_TO_ANOTHER_ACCOUNT".into())
            };
        }
    }
    resolve_engine()?;
    *slot = Some(TestRun {
        owner: owner.to_owned(),
        phase: Phase::Ready,
        code: None,
        code_deadline: None,
        allow_code: true,
    });
    crate::logging::diag("dev_pair_test", "pending", "DEV_PAIR_TEST_READY");
    Ok(result(Some(Phase::Ready)))
}

pub(super) fn approve(owner: &str) -> Result<Value, String> {
    let mut slot = RUN.lock().map_err(|_| "PAIRING_LOCK_FAILED")?;
    let run = slot.as_mut().ok_or("PAIRING_NOT_PENDING")?;
    if run.owner != owner {
        return Err("PAIRING_BELONGS_TO_ANOTHER_ACCOUNT".into());
    }
    if run.phase != Phase::Ready {
        return Ok(run_result(run));
    }
    let (root, node) = resolve_engine()?;
    run.phase = Phase::Running;
    run.code = None;
    run.code_deadline = Some(Instant::now() + CODE_MAX_AGE);
    let run_owner = run.owner.clone();
    crate::logging::diag("dev_pair_test", "start", "DEV_PAIR_TEST_RUNNING");
    // Bounded existing proof: challenge, human consent, check, revoke, 401.
    // Fixed arguments only, no credentials, no shell; private bounded code IPC.
    tauri::async_runtime::spawn_blocking(move || {
        let mut command = Command::new(node);
        command
            .args(["--input-type=module", "-e", WORKER, "--", FLAG])
            .arg(root)
            .stdin(Stdio::null())
            .stdout(Stdio::piped())
            .stderr(Stdio::null());
        command.env_clear();
        for key in [
            "PATH",
            "SystemRoot",
            "WINDIR",
            "TEMP",
            "TMP",
            "USERPROFILE",
            "LOCALAPPDATA",
            "APPDATA",
            "HOMEDRIVE",
            "HOMEPATH",
            "HOME",
            "DISPLAY",
            "XDG_RUNTIME_DIR",
            "DBUS_SESSION_BUS_ADDRESS",
            "COMSPEC",
        ] {
            if let Some(value) = std::env::var_os(key) {
                command.env(key, value);
            }
        }
        #[cfg(windows)]
        {
            use std::os::windows::process::CommandExt;
            command.creation_flags(0x08000000);
        }
        let passed = match command.spawn() {
            Ok(mut child) => {
                if let Some(stdout) = child.stdout.take() {
                    // The known worker emits one bounded record; never log it.
                    let mut record = Vec::with_capacity(64);
                    let mut reader = BufReader::new(stdout).take(64);
                    if reader.read_until(b'\n', &mut record).is_ok() {
                        if let Some(code) = parse_code_record(&record) {
                            if let Ok(mut slot) = RUN.lock() {
                                if let Some(run) = slot.as_mut() {
                                    if run.owner == run_owner
                                        && run.phase == Phase::Running
                                        && run.allow_code
                                        && run.code_deadline.is_some_and(|d| Instant::now() < d)
                                    {
                                        run.code = Some(code);
                                    }
                                }
                            }
                        }
                    }
                }
                child.wait().is_ok_and(|status| status.success())
            }
            Err(_) => false,
        };
        let phase = if passed { Phase::Passed } else { Phase::Failed };
        if let Ok(mut slot) = RUN.lock() {
            if let Some(run) = slot.as_mut() {
                if run.owner == run_owner && run.phase == Phase::Running {
                    run.phase = phase;
                    run.code = None;
                    run.code_deadline = None;
                    run.allow_code = false;
                }
            }
        }
        crate::logging::diag(
            "dev_pair_test",
            if passed { "ok" } else { "error" },
            phase.state(),
        );
    });
    Ok(result(Some(Phase::Running)))
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn bounded_code_record_rejects_other_output() {
        assert_eq!(
            parse_code_record(b"CD_DEV_PAIR_CODE=ABCD-1234\n").as_deref(),
            Some("ABCD-1234")
        );
        for invalid in [
            b"CD_DEV_PAIR_CODE=abcd-1234\n".as_slice(),
            b"CD_DEV_PAIR_CODE=ABCD-1234".as_slice(),
            b"CD_DEV_PAIR_CODE=ABCD-1234-extra\n".as_slice(),
            b"token=ABCD-1234\n".as_slice(),
            b"CD_DEV_PAIR_CODE=GGGG-1234\n".as_slice(),
        ] {
            assert!(parse_code_record(invalid).is_none());
        }
    }
    #[test]
    fn code_only_visible_during_valid_running_state() {
        let mut run = TestRun {
            owner: "fixture".into(),
            phase: Phase::Running,
            code: Some("ABCD-1234".into()),
            code_deadline: Some(Instant::now() + CODE_MAX_AGE),
            allow_code: true,
        };
        assert_eq!(run_result(&mut run)["code"], "ABCD-1234");
        run.allow_code = false;
        assert!(run_result(&mut run).get("code").is_none());
        assert!(run.code.is_none());
        run.allow_code = true;
        run.code = Some("ABCD-1234".into());
        run.code_deadline = Some(Instant::now());
        assert!(run_result(&mut run).get("code").is_none());
        for phase in [Phase::Ready, Phase::Passed, Phase::Failed] {
            run.phase = phase;
            run.code = Some("ABCD-1234".into());
            run.code_deadline = Some(Instant::now() + CODE_MAX_AGE);
            assert!(run_result(&mut run).get("code").is_none());
            assert!(run.code.is_none());
        }
    }
    #[test]
    fn proof_never_grants_device_pairing_or_execution() {
        for phase in [
            None,
            Some(Phase::Ready),
            Some(Phase::Running),
            Some(Phase::Passed),
            Some(Phase::Failed),
        ] {
            let value = result(phase);
            assert!(value["testOnly"] == true);
            assert_eq!(value["engine"], "PENDING");
            assert_ne!(value["state"], "PAIRED_VERIFIED");
            assert!(value.get("deviceId").is_none());
            assert!(value.get("token").is_none());
        }
    }
}
