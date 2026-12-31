//! Primitive for reaping only a child owned by this app.
//! No remote transport or release start path is enabled here.
use std::process::{Child, ExitStatus};
use std::sync::{Arc, Condvar, Mutex};
use std::thread;
use std::time::{Duration, Instant};

/// Bounded stderr capture with incremental updates and synchronization.
/// Max 64KB to prevent unbounded growth.
const MAX_STDERR_CAPTURE: usize = 65536;

pub struct StderrCapture {
    buffer: Mutex<Vec<u8>>,
    complete: Mutex<bool>,
    condvar: Condvar,
}

impl StderrCapture {
    pub fn new() -> Arc<Self> {
        Arc::new(Self {
            buffer: Mutex::new(Vec::with_capacity(MAX_STDERR_CAPTURE)),
            complete: Mutex::new(false),
            condvar: Condvar::new(),
        })
    }

    /// Append data to the buffer, respecting the bound.
    pub fn append(&self, data: &[u8]) {
        let mut buffer = self.buffer.lock().unwrap();
        let available = MAX_STDERR_CAPTURE.saturating_sub(buffer.len());
        if available > 0 {
            let to_append = &data[..data.len().min(available)];
            buffer.extend_from_slice(to_append);
        }
    }

    /// Mark capture as complete and notify waiters.
    pub fn mark_complete(&self) {
        let mut complete = self.complete.lock().unwrap();
        *complete = true;
        self.condvar.notify_all();
    }

    /// Wait for capture to complete with timeout and return the collected data.
    /// Returns captured data even if timeout occurs (sanitized, bounded).
    pub fn wait_and_take(&self) -> Vec<u8> {
        let mut complete = self.complete.lock().unwrap();
        let deadline = Instant::now() + Duration::from_secs(5);
        while !*complete {
            let remaining = deadline.saturating_duration_since(Instant::now());
            if remaining.is_zero() {
                break;
            }
            let (new_complete, _) = self.condvar.wait_timeout(complete, remaining).unwrap();
            complete = new_complete;
        }
        let mut buffer = self.buffer.lock().unwrap();
        std::mem::take(&mut *buffer)
    }

    /// Try to take the current buffer without waiting (for periodic diagnostics).
    pub fn try_take_snapshot(&self) -> Option<Vec<u8>> {
        let complete = self.complete.lock().unwrap();
        if *complete {
            let mut buffer = self.buffer.lock().unwrap();
            Some(std::mem::take(&mut *buffer))
        } else {
            None
        }
    }
}

pub struct OwnedMotorChild {
    child: Option<Child>,
    stderr_capture: Option<Arc<StderrCapture>>,
}

impl OwnedMotorChild {
    pub fn from_spawned(child: Child) -> Self {
        Self {
            child: Some(child),
            stderr_capture: None,
        }
    }

    pub fn from_spawned_with_stderr(child: Child, stderr_capture: Arc<StderrCapture>) -> Self {
        Self {
            child: Some(child),
            stderr_capture: Some(stderr_capture),
        }
    }

    pub fn child_mut(&mut self) -> Option<&mut Child> {
        self.child.as_mut()
    }

    /// Take the complete stderr capture after the reader thread has finished.
    pub fn take_stderr(&mut self) -> Option<Vec<u8>> {
        self.stderr_capture
            .take()
            .map(|capture| capture.wait_and_take())
    }

    /// Try to get a snapshot of current stderr (for periodic reporting).
    pub fn try_stderr_snapshot(&self) -> Option<Vec<u8>> {
        self.stderr_capture
            .as_ref()
            .and_then(|c| c.try_take_snapshot())
    }

    /// Wait briefly for an already-failing child to exit so the caller can
    /// report its real exit code instead of a generic handshake timeout.
    /// Returns None when the child is still alive after `grace`.
    pub fn wait_exit(&mut self, grace: Duration) -> Option<ExitStatus> {
        let child = self.child.as_mut()?;
        let deadline = Instant::now() + grace;
        loop {
            match child.try_wait() {
                Ok(Some(status)) => return Some(status),
                Ok(None) if Instant::now() < deadline => thread::sleep(Duration::from_millis(25)),
                _ => return None,
            }
        }
    }

    pub fn is_running(&mut self) -> std::io::Result<bool> {
        let Some(child) = self.child.as_mut() else {
            return Ok(false);
        };
        match child.try_wait()? {
            Some(_) => {
                self.child.take();
                Ok(false)
            }
            None => Ok(true),
        }
    }

    pub fn stop(&mut self, grace: Duration) -> std::io::Result<Option<ExitStatus>> {
        let Some(child) = self.child.as_mut() else {
            return Ok(None);
        };
        child.stdin.take();
        let deadline = Instant::now() + grace;
        loop {
            if let Some(status) = child.try_wait()? {
                self.child.take();
                return Ok(Some(status));
            }
            if Instant::now() >= deadline {
                if let Err(kill_error) = child.kill() {
                    if let Some(status) = child.try_wait()? {
                        self.child.take();
                        return Ok(Some(status));
                    }
                    return Err(kill_error);
                }
                let status = child.wait()?;
                self.child.take();
                return Ok(Some(status));
            }
            thread::sleep(Duration::from_millis(10));
        }
    }
}

impl Drop for OwnedMotorChild {
    fn drop(&mut self) {
        let _ = self.stop(Duration::from_millis(100));
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::process::{Command, Stdio};

    #[test]
    fn fixture_child() {
        if std::env::var_os("CD_A02_FIXTURE_CHILD").is_some() {
            thread::sleep(Duration::from_secs(10));
        }
    }

    fn spawn_fixture(sleep: bool) -> Child {
        let mut command = Command::new(std::env::current_exe().unwrap());
        command
            .arg("--exact")
            .arg(format!("{}::fixture_child", module_path!()))
            .arg("--nocapture")
            .stdin(Stdio::piped())
            .stdout(Stdio::null())
            .stderr(Stdio::null());
        if sleep {
            command.env("CD_A02_FIXTURE_CHILD", "1");
        }
        #[cfg(windows)]
        {
            use std::os::windows::process::CommandExt;
            command.creation_flags(0x08000000);
        }
        command.spawn().unwrap()
    }

    #[test]
    fn graceful_exit_is_reaped() {
        let mut owned = OwnedMotorChild::from_spawned(spawn_fixture(false));
        assert!(owned.stop(Duration::from_secs(2)).unwrap().is_some());
        assert!(!owned.is_running().unwrap());
        assert!(owned.stop(Duration::ZERO).unwrap().is_none());
    }

    #[test]
    fn timeout_kills_and_reaps_only_owned_child() {
        let mut owned = OwnedMotorChild::from_spawned(spawn_fixture(true));
        let mut foreign = spawn_fixture(true);
        assert!(owned.stop(Duration::from_millis(20)).unwrap().is_some());
        assert!(!owned.is_running().unwrap());
        assert!(foreign.try_wait().unwrap().is_none());
        foreign.kill().unwrap();
        foreign.wait().unwrap();
    }

    #[test]
    fn stderr_capture_bounded_and_complete() {
        let capture = StderrCapture::new();
        let large_data = vec![b'x'; 100000];
        capture.append(&large_data);
        assert_eq!(capture.wait_and_take().len(), MAX_STDERR_CAPTURE);
    }
}
