//! Read-only component evidence for release triage, not an updater.
use serde::Serialize;
use std::{fs::File, io::Read, path::{Path, PathBuf}};

#[derive(Debug, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct InstalledComponent {
    component: &'static str,
    version: Option<String>,
    commit: Option<String>,
    source: &'static str,
    state: &'static str,
    configured_feed: Option<String>,
    stamp_dirty: Option<bool>,
}

impl InstalledComponent {
    fn unknown(component: &'static str, state: &'static str, source: &'static str) -> Self {
        Self { component, version: None, commit: None, source, state, configured_feed: None, stamp_dirty: None }
    }
}

fn read_metadata(path: &Path) -> Option<String> {
    const LIMIT: u64 = 128 * 1024;
    let mut bytes = Vec::new();
    File::open(path).ok()?.take(LIMIT + 1).read_to_end(&mut bytes).ok()?;
    if bytes.len() as u64 > LIMIT { return None; }
    let body = bytes.strip_prefix(b"\xEF\xBB\xBF").unwrap_or(&bytes);
    std::str::from_utf8(body).ok().map(str::to_owned)
}

fn valid_sha(sha: &str) -> bool {
    sha.len() == 40 && sha.bytes().all(|b| matches!(b, b'0'..=b'9' | b'a'..=b'f')) && sha.bytes().any(|b| b != b'0')
}

fn hermes_evidence(root: &Path) -> InstalledComponent {
    let mut row = InstalledComponent::unknown("hermes", "unknown", "install-stamp");
    if !root.is_dir() {
        row.state = "not-detected";
        return row;
    }
    let Some(raw) = read_metadata(&root.join("install-stamp.json")) else { return row; };
    let Ok(stamp) = serde_json::from_str::<serde_json::Value>(&raw) else { return row; };
    let Some(commit) = stamp["commit"].as_str().filter(|s| valid_sha(s)) else { return row; };
    if !matches!(stamp["updateMechanism"].as_str(), Some("self" | "app-installer" | "electron-updater" | "external" | "microsoft-store"))
        || stamp["payload"].as_str() == Some("light") { return row; }
    if root.join(".git").exists() && crate::bootstrap::read_checkout_head(root).as_deref() != Some(commit) {
        row.source = "stamp-head-mismatch";
        return row;
    }
    let Some(version) = stamp["baseVersion"].as_str().filter(|s| !s.is_empty() && *s != "unknown" && s.len() <= 128) else { return row; };
    row.version = Some(version.to_owned());
    row.commit = Some(commit.to_owned());
    row.stamp_dirty = stamp["dirty"].as_bool();
    row.state = "observed";
    row
}

// Configuration alone is NOT proof of the binary's origin.
fn configured_feed(raw: &str) -> Option<String> {
    let mut provider = None;
    let mut owner = None;
    let mut repo = None;
    for line in raw.lines() {
        if line.starts_with(char::is_whitespace) { continue; }
        let Some((key, value)) = line.split_once(':') else { continue; };
        let target = match key {
            "provider" => &mut provider, "owner" => &mut owner, "repo" => &mut repo,
            _ => continue,
        };
        if target.replace(value.trim()).is_some() { return None; }
    }
    if provider != Some("github") { return None; }
    let value = format!("{}/{}", owner?, repo?);
    ["nightly-labs/openbot", "ServerVpss/Centraldark-OS-Bot"].into_iter()
        .find(|known| known.eq_ignore_ascii_case(&value)).map(str::to_owned)
}

#[cfg(windows)]
fn openbot_product_version(path: &Path) -> Option<String> {
    use std::os::windows::ffi::OsStrExt;
    use windows_sys::Win32::Storage::FileSystem::{
        GetFileVersionInfoSizeW, GetFileVersionInfoW, VerQueryValueW, VS_FIXEDFILEINFO,
    };
    let name: Vec<u16> = path.as_os_str().encode_wide().chain(Some(0)).collect();
    let mut handle = 0;
    // SAFETY: name and query are NUL-terminated; the version buffer remains alive.
    let bytes = unsafe { GetFileVersionInfoSizeW(name.as_ptr(), &mut handle) };
    if bytes == 0 || bytes > 1024 * 1024 { return None; }
    let mut data = vec![0u32; (bytes as usize + 3) / 4];
    if unsafe { GetFileVersionInfoW(name.as_ptr(), 0, bytes, data.as_mut_ptr().cast()) } == 0 { return None; }
    let query = [b'\\' as u16, 0];
    let mut value = std::ptr::null_mut();
    let mut len = 0;
    if unsafe { VerQueryValueW(data.as_ptr().cast(), query.as_ptr(), &mut value, &mut len) } == 0
        || value.is_null() || (len as usize) < std::mem::size_of::<VS_FIXEDFILEINFO>() { return None; }
    let start = data.as_ptr() as usize;
    let addr = value as usize;
    if addr < start || addr.checked_add(std::mem::size_of::<VS_FIXEDFILEINFO>())? > start.checked_add(bytes as usize)? { return None; }
    let info = unsafe { std::ptr::read_unaligned(value.cast::<VS_FIXEDFILEINFO>()) };
    if info.dwSignature != 0xFEEF04BD { return None; }
    let parts = [info.dwProductVersionMS >> 16, info.dwProductVersionMS & 0xffff, info.dwProductVersionLS >> 16, info.dwProductVersionLS & 0xffff];
    if parts == [0; 4] { return None; }
    let [major, minor, patch, revision] = parts;
    Some(if revision == 0 { format!("{major}.{minor}.{patch}") } else { format!("{major}.{minor}.{patch}.{revision}") })
}

#[cfg(not(windows))]
fn openbot_product_version(_path: &Path) -> Option<String> { None }

fn openbot_evidence(root: Option<&Path>) -> InstalledComponent {
    let mut row = InstalledComponent::unknown("openbot", "unknown", "product-metadata");
    if !cfg!(windows) { row.source = "platform-not-measured"; return row; }
    let Some(root) = root else { row.state = "not-detected"; return row; };
    let exe = root.join("OpenBot.exe");
    if !exe.is_file() { row.state = "not-detected"; return row; }
    row.configured_feed = read_metadata(&root.join("resources").join("app-update.yml"))
        .as_deref().and_then(configured_feed);
    row.version = openbot_product_version(&exe);
    if row.version.is_some() { row.state = "observed"; }
    row
}

pub(crate) fn probe() -> Vec<InstalledComponent> {
    let root = crate::paths::hermes_home().join("hermes-agent");
    let bot = std::env::var_os("CENTRALDARK_OPENBOT_ROOT").filter(|v| !v.is_empty())
        .map(PathBuf::from).or_else(|| std::env::var_os("LOCALAPPDATA").map(|p| PathBuf::from(p).join("Programs").join("OpenBot")));
    vec![hermes_evidence(&root), openbot_evidence(bot.as_deref())]
}

#[cfg(test)]
mod tests {
    use super::*;
    struct Fixture(PathBuf);
    impl Fixture {
        fn new() -> Self {
            let p = std::env::temp_dir().join(format!("cd-release-inventory-{}", uuid::Uuid::new_v4()));
            std::fs::create_dir_all(&p).unwrap();
            Self(p)
        }
    }
    impl Drop for Fixture { fn drop(&mut self) { let _ = std::fs::remove_dir_all(&self.0); } }

    #[test]
    fn missing_and_invalid_metadata_never_claim_version() {
        let dir = Fixture::new();
        assert_eq!(hermes_evidence(&dir.0.join("missing")).state, "not-detected");
        std::fs::write(dir.0.join("install-stamp.json"), "{bad").unwrap();
        assert!(hermes_evidence(&dir.0).version.is_none());
        std::fs::write(dir.0.join("install-stamp.json"), r#"{"commit":"0000000000000000000000000000000000000000","baseVersion":"9.9.9","updateMechanism":"self"}"#).unwrap();
        assert!(hermes_evidence(&dir.0).version.is_none());
    }

    #[test]
    fn observes_stamp_and_refuses_mismatch_without_writing() {
        let dir = Fixture::new();
        let sha = "a".repeat(40);
        let stamp = serde_json::json!({"commit": sha, "baseVersion":"0.23.1", "source":"git", "dirty":true, "updateMechanism":"self"}).to_string();
        let stamp_path = dir.0.join("install-stamp.json");
        std::fs::write(&stamp_path, &stamp).unwrap();
        std::fs::create_dir(dir.0.join(".git")).unwrap();
        let head = dir.0.join(".git").join("HEAD");
        std::fs::write(&head, &sha).unwrap();
        let observed = hermes_evidence(&dir.0);
        assert_eq!(observed.version.as_deref(), Some("0.23.1"));
        assert_eq!(observed.stamp_dirty, Some(true));
        std::fs::write(&head, "b".repeat(40)).unwrap();
        let mismatch = hermes_evidence(&dir.0);
        assert_eq!(mismatch.source, "stamp-head-mismatch");
        assert!(mismatch.version.is_none());
        assert_eq!(std::fs::read_to_string(stamp_path).unwrap(), stamp);
    }

    #[test]
    fn feed_is_only_a_known_configuration_hint() {
        assert_eq!(configured_feed("provider: github\nowner: nightly-labs\nrepo: openbot\n").as_deref(), Some("nightly-labs/openbot"));
        assert!(configured_feed("provider: github\nowner: nightly-labs\nrepo: openbot\nrepo: other").is_none());
        assert!(configured_feed("provider: generic\nowner: nightly-labs\nrepo: openbot").is_none());
        assert!(configured_feed("provider: github\nowner: unknown\nrepo: openbot").is_none());
    }

    #[test]
    fn real_probe_is_read_only_and_returns_both_components() {
        let rows = probe();
        assert_eq!(rows.len(), 2);
        println!("NATIVE_INVENTORY={}", serde_json::to_string(&rows).unwrap());
    }
}