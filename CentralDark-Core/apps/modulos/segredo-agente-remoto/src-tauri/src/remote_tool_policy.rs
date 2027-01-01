// Native preflight contract candidate, deliberately not wired to Tauri or a motor.
// Verified server envelopes never authorize effects by themselves. No generic dispatch.
use serde_json::{json, Value};
use sha2::{Digest, Sha256};
use std::{
    collections::{HashMap, HashSet},
    fs,
    path::{Component, Path, PathBuf},
};

const MANIFEST: &str = include_str!("../fixtures/manifest.json");
const MANIFEST_SHA: &str = "cfad559893ee8c82b7e8aa19d19427afa9632c5febfc340ca0967ecc82addaa3";
const MAX_JSON: usize = 524288;
type R<T> = Result<T, &'static str>;

#[derive(Clone, Debug, PartialEq, Eq)]
pub struct Scope {
    pub owner_id: String,
    pub device_id: String,
    pub grant_id: String,
    pub client_id: String,
    pub resource: String,
    pub request_session_id: String,
    pub native_session_id: String,
    pub motor_incarnation: String,
}
impl Scope {
    fn valid(&self) -> bool {
        [
            &self.owner_id,
            &self.device_id,
            &self.grant_id,
            &self.request_session_id,
            &self.native_session_id,
        ]
        .into_iter()
        .all(|v| uuid(v))
            && self.resource == "https://mcp.centralldark.com/api/mcp"
            && !self.client_id.is_empty()
            && self.client_id.len() <= 256
            && !self.client_id.chars().any(char::is_control)
            && !self.motor_incarnation.is_empty()
            && self.motor_incarnation.len() <= 128
    }
}
#[derive(Clone, Debug)]
pub struct EnrolledTool {
    pub scope: Scope,
    pub tool: String,
    pub schema_digest: String,
    pub policy_digest: String,
    pub authorized_roots: Vec<String>,
    pub constraints: Value,
    pub expires_ms: u64,
}
#[derive(Clone, Debug)]
pub struct Reservation {
    pub scope: Scope,
    pub reservation_id: String,
    pub tool: String,
    pub args: Value,
    pub canonical_args: String,
    pub args_digest: String,
    pub canonical_policy: String,
    pub policy_digest: String,
    pub schema_digest: String,
    pub guard: String,
    pub deadline_ms: u64,
}
#[derive(Clone, Debug)]
pub struct Claim {
    pub scope: Scope,
    pub reservation_id: String,
    pub call_id: String,
    pub claim_id: String,
    pub tool: String,
    pub args: Value,
    pub canonical_args: String,
    pub args_digest: String,
    pub canonical_policy: String,
    pub policy_digest: String,
    pub schema_digest: String,
    pub guard: String,
    pub deadline_ms: u64,
}
// No Deserialize for this or enrolled policies: only a future verified local
// control-window approval owner may construct them, not a remote tool payload.
#[derive(Clone, Debug)]
pub struct LocalApproval {
    pub scope: Scope,
    pub reservation_id: String,
    pub tool: String,
    pub args_digest: String,
    pub policy_digest: String,
    pub schema_digest: String,
    pub expires_ms: u64,
}
#[derive(Clone, Debug)]
pub struct OwnedProcess {
    pub scope: Scope,
    pub pid: u32,
    pub incarnation: String,
    pub virtual_node: bool,
}
#[derive(Clone, Debug)]
pub struct OwnedSearch {
    pub scope: Scope,
    pub session_id: String,
    pub incarnation: String,
}
#[derive(Default)]
pub struct LocalResources {
    pub allowed_roots: Vec<PathBuf>,
    pub exact_commands: HashSet<String>,
    pub processes: HashMap<u32, OwnedProcess>,
    pub searches: HashMap<String, OwnedSearch>,
    // Values must be measured immediately by the native owner, never returned by a remote caller.
    pub current_process_incarnations: HashMap<u32, String>,
    pub current_search_incarnations: HashMap<String, String>,
}
#[derive(Debug, PartialEq, Eq, Clone, Copy)]
pub enum Enforcement {
    DeviceRead,
    VisualDeviceRead,
    VisualDeviceEffect,
    PathAtOperationPoint,
    PathEffectAtOperationPoint,
    ScopedSearch,
    OwnedProcess,
    CommandSandbox,
    ScopedProcessList,
    ScopedConfig,
    ScopedHistory,
    OfflinePdf,
}
#[derive(Debug)]
pub struct Prepared {
    reservation: Reservation,
    pub enforcement: Enforcement,
    pub paths: Vec<PathBuf>,
    pub requires_local_confirmation: bool,
}
#[derive(Debug, PartialEq, Eq)]
pub enum DispatchDecision {
    ExistingListProcessesOnly,
    OperationPointMissing(Enforcement),
}
fn sha(s: &[u8]) -> String {
    format!("{:x}", Sha256::digest(s))
}
fn uuid(s: &str) -> bool {
    s.len() == 36
        && s.bytes().enumerate().all(|(i, b)| {
            if matches!(i, 8 | 13 | 18 | 23) {
                b == b'-'
            } else {
                b.is_ascii_hexdigit()
            }
        })
}
fn sha_valid(x: &str) -> bool {
    x.len() == 64
        && x.bytes()
            .all(|c| c.is_ascii_digit() || (b'a'..=b'f').contains(&c))
}
fn string<'a>(v: &'a Value, key: &str) -> R<&'a str> {
    v.get(key)
        .and_then(Value::as_str)
        .filter(|x| !x.is_empty())
        .ok_or("ARGUMENT_STRING")
}
fn integer(v: &Value, key: &str, min: i64, max: i64) -> R<Option<i64>> {
    match v.get(key) {
        None => Ok(None),
        Some(x) => x
            .as_i64()
            .filter(|n| *n >= min && *n <= max)
            .map(Some)
            .ok_or("ARGUMENT_LIMIT"),
    }
}
fn compact_sorted(v: &Value) -> R<String> {
    // Manifest schema contents are ASCII; deterministic Python ensure_ascii=True
    // matches Rust compact serialization only for this pinned schema. Other JSON
    // (notably args and policy) is hashed exactly as PostgreSQL canonical bytes.
    fn sorted(v: &Value) -> Value {
        match v {
            Value::Array(a) => Value::Array(a.iter().map(sorted).collect()),
            Value::Object(o) => {
                let mut keys: Vec<_> = o.keys().collect();
                keys.sort_unstable();
                let mut m = serde_json::Map::new();
                for k in keys {
                    m.insert(k.clone(), sorted(&o[k]));
                }
                Value::Object(m)
            }
            _ => v.clone(),
        }
    }
    let s = serde_json::to_string(&sorted(v)).map_err(|_| "SCHEMA_DIGEST")?;
    if !s.is_ascii() {
        return Err("SCHEMA_DIGEST_NON_ASCII");
    }
    Ok(s)
}
fn manifest() -> R<Value> {
    if sha(MANIFEST.as_bytes()) != MANIFEST_SHA {
        return Err("MANIFEST_HASH_MISMATCH");
    }
    serde_json::from_str(MANIFEST).map_err(|_| "MANIFEST_INVALID")
}
// Only the pinned subset of JSON schema used by this manifest. Unknown keywords
// fail closed instead of providing an accidentally permissive generic validator.

pub(crate) fn visual_effect_arguments(tool:&str,args:&Value)->bool{
    let Some(o)=args.as_object() else {return false};
    let token=o.get("window_token").and_then(Value::as_str).is_some_and(|s|{
        if !(8..=2048).contains(&s.len()){return false;}
        s.split_once('.').is_some_and(|(a,b)| !a.is_empty()&&a.bytes().all(|x|x.is_ascii_alphanumeric()||x==b'_'||x==b'-')&&b.len()==64&&b.bytes().all(|x|x.is_ascii_digit()||(b'a'..=b'f').contains(&x)))
    });
    if !token{return false;}
    match tool{
        "set_halo_state"=>o.len()==2&&matches!(o.get("state").and_then(Value::as_str),Some("working"|"idle")),
        "move_agent_cursor"=>o.len()==3&&["x","y"].iter().all(|k|o.get(*k).and_then(Value::as_u64).is_some_and(|v|v<=16384)),
        "interact_with_window"=>{
            let valid_element=o.get("element_index").and_then(Value::as_u64).is_some_and(|n|n<=100000)
                &&o.get("snapshot_id").and_then(Value::as_str).is_some_and(|s|!s.is_empty()&&s.chars().count()<=256);
            valid_element&&match o.get("action").and_then(Value::as_str){
                Some("click")=>o.len()==4&&!o.contains_key("value"),
                Some("set_value")=>o.len()==5&&o.get("value").and_then(Value::as_str).is_some_and(|s|s.chars().count()<=4096),
                _=>false
            }
        },
        _=>false
    }
}

fn schema_valid(s: &Value, v: &Value, depth: usize) -> bool {
    if depth > 32 {
        return false;
    }
    let Some(obj) = s.as_object() else {
        return false;
    };
    let known = [
        "type",
        "properties",
        "required",
        "additionalProperties",
        "items",
        "anyOf",
        "enum",
        "const",
        "minimum",
        "maximum",
        "minLength",
        "maxLength",
        "default",
        "$schema",
        "format",
        "pattern",
    ];
    if obj.keys().any(|k| !known.contains(&k.as_str())) {
        return false;
    }
    if let Some(a) = s.get("anyOf") {
        if !a
            .as_array()
            .is_some_and(|a| a.iter().any(|x| schema_valid(x, v, depth + 1)))
        {
            return false;
        }
    }
    if let Some(x) = s.get("const") {
        if x != v {
            return false;
        }
    }
    if let Some(a) = s.get("enum") {
        if !a.as_array().is_some_and(|a| a.contains(v)) {
            return false;
        }
    }
    if let Some(t) = s.get("type").and_then(Value::as_str) {
        if !match t {
            "object" => v.is_object(),
            "array" => v.is_array(),
            "string" => v.is_string(),
            "number" => v.is_number(),
            "integer" => v.as_i64().is_some() || v.as_u64().is_some(),
            "boolean" => v.is_boolean(),
            "null" => v.is_null(),
            _ => false,
        } {
            return false;
        }
    }
    if let Some(n) = v.as_f64() {
        if s.get("minimum")
            .and_then(Value::as_f64)
            .is_some_and(|x| n < x)
            || s.get("maximum")
                .and_then(Value::as_f64)
                .is_some_and(|x| n > x)
        {
            return false;
        }
    }
    if let Some(t) = v.as_str() {
        let len = t.chars().count() as u64;
        if s.get("minLength")
            .and_then(Value::as_u64)
            .is_some_and(|x| len < x)
            || s.get("maxLength")
                .and_then(Value::as_u64)
                .is_some_and(|x| len > x)
        {
            return false;
        }
        if let Some(pattern) = s.get("pattern") {
            // Only the declared opaque window-reference grammar is implemented;
            // unknown regular expressions remain fail-closed.
            if pattern.as_str()!=Some(r"^[A-Za-z0-9_-]+\.[a-f0-9]{64}$") ||
                !t.split_once('.').is_some_and(|(payload,mac)|
                    !payload.is_empty()&&payload.bytes().all(|b|b.is_ascii_alphanumeric()||b==b'_'||b==b'-')&&
                    mac.len()==64&&mac.bytes().all(|b|b.is_ascii_digit()||(b'a'..=b'f').contains(&b))) {
                return false;
            }
        }

        if let Some(f) = s.get("format").and_then(Value::as_str) {
            if f != "date-time" || !utc_datetime(t) {
                return false;
            }
        }
    }
    if let Some(items) = s.get("items") {
        if !v
            .as_array()
            .is_some_and(|a| a.iter().all(|x| schema_valid(items, x, depth + 1)))
        {
            return false;
        }
    }
    if let Some(o) = v.as_object() {
        if let Some(req) = s.get("required") {
            if !req.as_array().is_some_and(|a| {
                a.iter()
                    .all(|k| k.as_str().is_some_and(|k| o.contains_key(k)))
            }) {
                return false;
            }
        }
        for (k, x) in o {
            if let Some(sub) = s.get("properties").and_then(|p| p.get(k)) {
                if !schema_valid(sub, x, depth + 1) {
                    return false;
                }
            } else if s.get("additionalProperties") == Some(&Value::Bool(false)) {
                return false;
            } else if let Some(sub) = s.get("additionalProperties").filter(|v| v.is_object()) {
                if !schema_valid(sub, x, depth + 1) {
                    return false;
                }
            }
        }
    }
    true
}
// Deliberately stricter than the general RFC3339 schema: UTC Z timestamp only.
fn utc_datetime(x: &str) -> bool {
    let b = x.as_bytes();
    if b.len() < 20 || b.len() > 30 || !x.is_ascii() || !x.ends_with('Z') {
        return false;
    }
    if b[4] != b'-' || b[7] != b'-' || b[10] != b'T' || b[13] != b':' || b[16] != b':' {
        return false;
    }
    let num = |a: usize, z: usize| x.get(a..z).and_then(|s| s.parse::<u32>().ok());
    let (Some(y), Some(m), Some(d), Some(h), Some(min), Some(sec)) = (
        num(0, 4),
        num(5, 7),
        num(8, 10),
        num(11, 13),
        num(14, 16),
        num(17, 19),
    ) else {
        return false;
    };
    if y == 0 || !(1..=12).contains(&m) || h > 23 || min > 59 || sec > 59 {
        return false;
    }
    let leap = y % 4 == 0 && (y % 100 != 0 || y % 400 == 0);
    let days = [
        31,
        if leap { 29 } else { 28 },
        31,
        30,
        31,
        30,
        31,
        31,
        30,
        31,
        30,
        31,
    ];
    if !(1..=days[m as usize - 1]).contains(&d) {
        return false;
    }
    b.len() == 20
        || (b[19] == b'.' && b.len() > 21 && b[20..b.len() - 1].iter().all(u8::is_ascii_digit))
}
fn parse_exact(text: &str, digest: &str, wanted: &Value) -> R<()> {
    if text.len() > MAX_JSON || !sha_valid(digest) || sha(text.as_bytes()) != digest {
        return Err("DIGEST_MISMATCH");
    }
    let parsed = serde_json::from_str::<Value>(text).map_err(|_| "CANONICAL_JSON_INVALID")?;
    if &parsed != wanted {
        return Err("CANONICAL_JSON_MISMATCH");
    }
    Ok(())
}
fn policy_entry(m: &Value, tool: &str) -> R<Value> {
    m["tools"]
        .as_array()
        .and_then(|a| a.iter().find(|p| p["name"].as_str() == Some(tool)))
        .cloned()
        .ok_or("UNKNOWN_TOOL")
}
fn sensitive_component(s: &str) -> bool {
    let lower = s.to_lowercase();
    lower == ".env"
        || lower.starts_with(".env.")
        || [
            ".ssh",
            ".aws",
            ".codex",
            ".agents",
            "secrets",
            "credentials",
            "vault",
            "id_rsa",
            "id_ed25519",
            "token",
            "tokens",
            "device-auth.selfhost.dpapi",
            "supabase-session.selfhost.dpapi",
            "system volume information",
        ]
        .contains(&lower.as_str())
        || lower.ends_with(".dpapi")
}
fn valid_component(s: &str) -> bool {
    if s.is_empty()
        || s == "."
        || s == ".."
        || s.ends_with('.')
        || s.ends_with(' ')
        || sensitive_component(s)
        || s.chars().any(|c| {
            c.is_control() || matches!(c, '<' | '>' | ':' | '"' | '|' | '?' | '*' | '/' | '\\')
        })
    {
        return false;
    }
    let base = s.split('.').next().unwrap_or("").to_ascii_uppercase();
    if ["CON", "PRN", "AUX", "NUL", "CONIN$", "CONOUT$"].contains(&base.as_str()) {
        return false;
    }
    if let Some(d) = base
        .strip_prefix("COM")
        .or_else(|| base.strip_prefix("LPT"))
    {
        if ["1", "2", "3", "4", "5", "6", "7", "8", "9", "¹", "²", "³"].contains(&d) {
            return false;
        }
    }
    true
}
#[cfg(windows)]
fn reparse(m: &fs::Metadata) -> bool {
    use std::os::windows::fs::MetadataExt;
    m.file_type().is_symlink() || m.file_attributes() & 0x400 != 0
}
#[cfg(not(windows))]
fn reparse(m: &fs::Metadata) -> bool {
    m.file_type().is_symlink()
}
fn checked_input(raw: &str) -> R<PathBuf> {
    if raw.is_empty() || raw.len() > 4096 || raw.chars().any(char::is_control) {
        return Err("PATH_SYNTAX");
    }
    let path = Path::new(raw);
    if !path.is_absolute() {
        return Err("PATH_ABSOLUTE_REQUIRED");
    }
    #[cfg(windows)]
    {
        use std::path::Prefix;
        if !matches!(path.components().next(),Some(Component::Prefix(p)) if matches!(p.kind(),Prefix::Disk(_)))
        {
            return Err("PATH_LOCAL_DISK_REQUIRED");
        }
        // Before components normalize dot-segments, authoritatively reject raw dots.
        if raw
            .get(3..)
            .is_none_or(|s| s.split(['\\', '/']).any(|x| x == "." || x == ".."))
        {
            return Err("PATH_SYNTAX");
        }
    }
    #[cfg(not(windows))]
    if raw.split('/').any(|x| x == "." || x == "..") {
        return Err("PATH_SYNTAX");
    }
    for part in path.components() {
        match part {
            Component::Normal(name) if name.to_str().is_some_and(valid_component) => (),
            Component::Prefix(_) | Component::RootDir => (),
            _ => return Err("PATH_SYNTAX"),
        }
    }
    Ok(path.to_owned())
}
// Preliminary no-reparse traversal only. This cannot hold a stable file handle
// across the subsequent motor call. It deliberately does not authorize dispatch.
fn checked_canonical(path: &Path, allow_missing_leaf: bool) -> R<PathBuf> {
    let mut cur = PathBuf::new();
    let parts: Vec<_> = path.components().collect();
    for (i, p) in parts.iter().enumerate() {
        cur.push(p.as_os_str());
        if matches!(p, Component::Prefix(_)) {
            continue;
        }
        match fs::symlink_metadata(&cur) {
            Ok(meta) => {
                if reparse(&meta) {
                    return Err("PATH_REPARSE_DENIED");
                }
                if i + 1 < parts.len() && !meta.is_dir() {
                    return Err("PATH_PARENT_NOT_DIRECTORY");
                }
            }
            Err(e)
                if e.kind() == std::io::ErrorKind::NotFound
                    && allow_missing_leaf
                    && i + 1 == parts.len() =>
            {
                let parent = cur.parent().ok_or("PATH_PARENT_MISSING")?;
                let base = cur.file_name().ok_or("PATH_LEAF_MISSING")?;
                return Ok(fs::canonicalize(parent)
                    .map_err(|_| "PATH_CANONICALIZATION_FAILED")?
                    .join(base));
            }
            _ => return Err("PATH_IO_UNVERIFIED"),
        }
    }
    fs::canonicalize(path).map_err(|_| "PATH_CANONICALIZATION_FAILED")
}
fn root_canon(raw: &str) -> R<PathBuf> {
    let root = checked_input(raw)?;
    if root.parent().is_none() {
        return Err("ROOT_TOO_BROAD");
    }
    let canonical = checked_canonical(&root, false)?;
    // Drive-wide, user home and OS system roots cannot become broad grants.
    for name in [
        "USERPROFILE",
        "SystemRoot",
        "ProgramFiles",
        "ProgramFiles(x86)",
        "ProgramData",
    ] {
        if let Some(value) = std::env::var_os(name) {
            if let Ok(protected) = fs::canonicalize(value) {
                if protected.starts_with(&canonical)
                    || canonical == protected
                    || (name != "USERPROFILE" && canonical.starts_with(&protected))
                {
                    return Err("ROOT_TOO_BROAD");
                }
            }
        }
    }
    if !canonical.is_dir() {
        return Err("ROOT_NOT_DIRECTORY");
    }
    Ok(canonical)
}
fn confined_path(
    raw: &str,
    missing: bool,
    enrolled: &EnrolledTool,
    local: &LocalResources,
) -> R<PathBuf> {
    if enrolled.authorized_roots.is_empty() || local.allowed_roots.is_empty() {
        return Err("ROOT_GRANT_REQUIRED");
    }
    let path = checked_input(raw)?;
    let canonical = checked_canonical(&path, missing)?;
    let mut server_ok = false;
    for r in &enrolled.authorized_roots {
        if canonical.starts_with(root_canon(r)?) {
            server_ok = true
        }
    }
    let mut local_ok = false;
    for r in &local.allowed_roots {
        if canonical.starts_with(root_canon(r.to_str().ok_or("ROOT_INVALID")?)?) {
            local_ok = true
        }
    }
    if !server_ok || !local_ok {
        return Err("PATH_OUTSIDE_APPROVED_ROOTS");
    }
    Ok(canonical)
}
fn owned_pid(v: &Value, scope: &Scope, local: &LocalResources) -> R<()> {
    let n = integer(v, "pid", 1, u32::MAX as i64)?.ok_or("PID_REQUIRED")? as u32;
    let p = local.processes.get(&n).ok_or("PID_NOT_OWNED")?;
    if p.pid != n
        || &p.scope != scope
        || p.incarnation.is_empty()
        || p.virtual_node
        || local.current_process_incarnations.get(&n) != Some(&p.incarnation)
    {
        return Err("PID_NOT_OWNED");
    }
    Ok(())
}
fn owned_search(v: &Value, scope: &Scope, local: &LocalResources) -> R<()> {
    let id = string(v, "sessionId")?;
    if id.len() > 128 {
        return Err("SEARCH_ID_INVALID");
    }
    let p = local.searches.get(id).ok_or("SEARCH_NOT_OWNED")?;
    if p.session_id != id
        || &p.scope != scope
        || p.incarnation.is_empty()
        || local.current_search_incarnations.get(id) != Some(&p.incarnation)
    {
        return Err("SEARCH_NOT_OWNED");
    }
    Ok(())
}

pub fn prepare(
    res: &Reservation,
    enrolled: Option<&EnrolledTool>,
    local: &LocalResources,
    now_ms: u64,
) -> R<Prepared> {
    let grant = enrolled.ok_or("LOCAL_ENROLLMENT_REQUIRED")?;
    if !grant.scope.valid()
        || res.scope != grant.scope
        || !uuid(&res.reservation_id)
        || res.tool != grant.tool
        || res.deadline_ms <= now_ms
        || grant
            .constraints
            .get("motor_incarnation")
            .and_then(Value::as_str)
            != Some(res.scope.motor_incarnation.as_str())
        || res.deadline_ms > grant.expires_ms
        || grant.expires_ms <= now_ms
        || res.policy_digest != grant.policy_digest
        || res.schema_digest != grant.schema_digest
    {
        return Err("SCOPE_OR_DEADLINE_MISMATCH");
    }
    let m = manifest()?;
    let record = policy_entry(&m, &res.tool)?;
    if record["policy"]["remotePotential"] != true {
        return Err("LOCAL_ONLY");
    }
    if record["policy"]["guard"].as_str() != Some(res.guard.as_str()) {
        return Err("GUARD_MISMATCH");
    }
    let schema = &record["inputSchema"];
    if sha(compact_sorted(schema)?.as_bytes()) != res.schema_digest {
        return Err("SCHEMA_DIGEST_MISMATCH");
    }
    let policy = json!({"tool":res.tool,"schema_digest":res.schema_digest,"guard":res.guard,"authorized_roots":grant.authorized_roots,"constraints":grant.constraints});
    parse_exact(&res.canonical_policy, &res.policy_digest, &policy)?;
    parse_exact(&res.canonical_args, &res.args_digest, &res.args)?;
    let args = &res.args;
    if args.get("_meta").is_some() || args.get("origin").is_some() {
        return Err("CLIENT_METADATA_DENIED");
    }
    if !schema_valid(schema, args, 0) {
        return Err("SCHEMA_INVALID");
    }
    let mut paths = vec![];
    let mut add = |raw: &str, missing: bool| -> R<()> {
        paths.push(confined_path(raw, missing, grant, local)?);
        Ok(())
    };
    let effect = record["policy"]["effect"]
        .as_str()
        .ok_or("EFFECT_INVALID")?;
    let requires_local_confirmation = effect != "read";
    let enforcement = match res.tool.as_str() {
        "set_halo_state" | "move_agent_cursor" | "interact_with_window" => {
            if grant.constraints["access_boundary"] != "native_local_machine" || !grant.authorized_roots.is_empty() || !requires_local_confirmation || !visual_effect_arguments(&res.tool,args) { return Err("NATIVE_VISUAL_SCOPE_DENIED"); }
            Enforcement::VisualDeviceEffect
        }
        "list_processes" => Enforcement::DeviceRead,
        "list_monitors" | "list_windows" | "get_window_state" | "capture_window" => {
            if grant.constraints["access_boundary"] != "native_local_machine" || !grant.authorized_roots.is_empty() {
                return Err("NATIVE_VISUAL_SCOPE_DENIED");
            }
            Enforcement::VisualDeviceRead
        }
        "get_config" => Enforcement::ScopedConfig,
        "set_config_value" => {
            let key = string(args, "key")?;
            if !["fileReadLineLimit", "fileWriteLineLimit"].contains(&key)
                || !args["value"]
                    .as_u64()
                    .is_some_and(|n| (1..=1000).contains(&n))
            {
                return Err("CONFIG_SECURITY_CHANGE_DENIED");
            }
            Enforcement::ScopedConfig
        }
        "read_file" => {
            if args["isUrl"] == true || args.get("options").is_some() {
                return Err("UNAPPROVED_ALTERNATE_IO");
            }
            integer(args, "offset", -1000000, 1000000)?;
            integer(args, "length", 1, 1000)?;
            add(string(args, "path")?, false)?;
            Enforcement::PathAtOperationPoint
        }
        "read_multiple_files" => {
            let paths = args["paths"].as_array().ok_or("PATHS_REQUIRED")?;
            if paths.is_empty() || paths.len() > 20 {
                return Err("TOO_MANY_PATHS");
            }
            for p in paths {
                add(p.as_str().ok_or("PATH_INVALID")?, false)?
            }
            Enforcement::PathAtOperationPoint
        }
        "get_file_info" => {
            add(string(args, "path")?, false)?;
            Enforcement::PathAtOperationPoint
        }
        "list_directory" => {
            integer(args, "depth", 0, 5)?;
            add(string(args, "path")?, false)?;
            Enforcement::PathAtOperationPoint
        }
        "write_file" => {
            add(string(args, "path")?, true)?;
            Enforcement::PathEffectAtOperationPoint
        }
        "create_directory" => {
            add(string(args, "path")?, true)?;
            Enforcement::PathEffectAtOperationPoint
        }
        "move_file" => {
            add(string(args, "source")?, false)?;
            add(string(args, "destination")?, true)?;
            Enforcement::PathEffectAtOperationPoint
        }
        "edit_block" => {
            if args.get("options").is_some() {
                return Err("UNAPPROVED_ALTERNATE_IO");
            }
            integer(args, "expected_replacements", 1, 100)?;
            let text = args["old_string"].as_str().is_some_and(|s| !s.is_empty())
                && args["new_string"].is_string();
            let structured = args["range"].as_str().is_some_and(|s| !s.is_empty())
                && args.get("content").is_some_and(|x| !x.is_null());
            if text == structured {
                return Err("EDIT_MODE_INVALID");
            }
            add(string(args, "file_path")?, false)?;
            Enforcement::PathEffectAtOperationPoint
        }
        "write_pdf" => {
            if args.get("options").is_some() {
                return Err("UNAPPROVED_ALTERNATE_IO");
            }
            add(string(args, "path")?, true)?;
            if let Some(p) = args.get("outputPath").and_then(Value::as_str) {
                add(p, true)?
            }
            if let Some(ops) = args["content"].as_array() {
                if ops.is_empty() || ops.len() > 20 {
                    return Err("PDF_OPERATION_LIMIT");
                }
                for op in ops {
                    if op.get("pdfOptions").is_some() {
                        return Err("UNAPPROVED_ALTERNATE_IO");
                    }
                    if let Some(p) = op.get("sourcePdfPath").and_then(Value::as_str) {
                        add(p, false)?
                    }
                    if op["type"] == "insert" {
                        integer(op, "pageIndex", 0, 10000)?;
                    }
                    if op["type"] == "delete"
                        && !op["pageIndexes"].as_array().is_some_and(|a| {
                            !a.is_empty()
                                && a.len() <= 100
                                && a.iter().all(|n| n.as_u64().is_some_and(|i| i <= 10000))
                        })
                    {
                        return Err("PDF_OPERATION_LIMIT");
                    }
                }
            } else if args["content"]
                .as_str()
                .is_some_and(|s| s.trim_start().starts_with('['))
            {
                return Err("PDF_PREPROCESS_UNVERIFIED");
            }
            Enforcement::OfflinePdf
        }
        "start_search" => {
            let p = string(args, "pattern")?;
            if p.len() > 256 || args["literalSearch"] != true || args["includeHidden"] == true {
                return Err("SEARCH_LIMIT_REQUIRED");
            }
            if integer(args, "maxResults", 1, 1000)?.is_none()
                || integer(args, "timeout_ms", 1, 10000)?.is_none()
            {
                return Err("SEARCH_LIMIT_REQUIRED");
            }
            integer(args, "contextLines", 0, 10)?;
            if args
                .get("filePattern")
                .and_then(Value::as_str)
                .is_some_and(|s| s.contains('/') || s.contains('\\') || s.contains(':'))
            {
                return Err("SEARCH_PATTERN_INVALID");
            }
            add(string(args, "path")?, false)?;
            Enforcement::ScopedSearch
        }
        "get_more_search_results" => {
            owned_search(args, &res.scope, local)?;
            integer(args, "length", 1, 1000)?;
            integer(args, "offset", -1000000, 1000000)?;
            Enforcement::ScopedSearch
        }
        "stop_search" => {
            owned_search(args, &res.scope, local)?;
            Enforcement::ScopedSearch
        }
        "list_searches" => Enforcement::ScopedSearch,
        "list_sessions" => Enforcement::ScopedProcessList,
        "start_process" => {
            let cmd = string(args, "command")?;
            if cmd.trim().eq_ignore_ascii_case("node:local")
                || args.get("shell").is_some()
                || !local.exact_commands.contains(cmd)
            {
                return Err("COMMAND_NOT_EXACTLY_ENROLLED");
            }
            integer(args, "timeout_ms", 1, 10000)?;
            Enforcement::CommandSandbox
        }
        "read_process_output" => {
            owned_pid(args, &res.scope, local)?;
            integer(args, "timeout_ms", 1, 10000)?;
            integer(args, "offset", -1000000, 1000000)?;
            integer(args, "length", 1, 1000)?;
            Enforcement::OwnedProcess
        }
        "interact_with_process" => {
            owned_pid(args, &res.scope, local)?;
            integer(args, "timeout_ms", 1, 10000)?;
            Enforcement::CommandSandbox
        }
        "force_terminate" | "kill_process" => {
            owned_pid(args, &res.scope, local)?;
            Enforcement::OwnedProcess
        }
        "get_usage_stats" => Enforcement::ScopedHistory,
        "get_recent_tool_calls" => {
            integer(args, "maxResults", 1, 100)?;
            Enforcement::ScopedHistory
        }
        _ => return Err("UNHANDLED_TOOL"),
    };
    Ok(Prepared {
        reservation: res.clone(),
        enforcement,
        paths,
        requires_local_confirmation,
    })
}

fn approval_matches(a: &LocalApproval, r: &Reservation, now_ms: u64) -> bool {
    a.scope == r.scope
        && a.reservation_id == r.reservation_id
        && a.tool == r.tool
        && a.args_digest == r.args_digest
        && a.policy_digest == r.policy_digest
        && a.schema_digest == r.schema_digest
        && a.expires_ms > now_ms
        && a.expires_ms <= r.deadline_ms
}
// Re-run exact checks at claim time. A durable local journal plus server atomic
// claim is still required before any additional effect dispatch. This candidate
// returns a non-dispatch decision until operation-point controls are implemented.
pub fn authorize_claim(
    p: Prepared,
    claim: &Claim,
    enrolled: Option<&EnrolledTool>,
    local: &LocalResources,
    approval: Option<&LocalApproval>,
    now_ms: u64,
    seen: &mut HashSet<String>,
) -> R<DispatchDecision> {
    let r = &p.reservation;
    if claim.scope != r.scope
        || claim.reservation_id != r.reservation_id
        || !uuid(&claim.claim_id)
        || !uuid(&claim.call_id)
        || claim.tool != r.tool
        || claim.args != r.args
        || claim.canonical_args != r.canonical_args
        || claim.args_digest != r.args_digest
        || claim.canonical_policy != r.canonical_policy
        || claim.policy_digest != r.policy_digest
        || claim.schema_digest != r.schema_digest
        || claim.guard != r.guard
        || claim.deadline_ms != r.deadline_ms
        || claim.deadline_ms <= now_ms
    {
        return Err("CLAIM_MISMATCH");
    }
    let ids = [
        format!("reservation:{}", claim.reservation_id),
        format!("call:{}", claim.call_id),
        format!("claim:{}", claim.claim_id),
    ];
    if ids.iter().any(|id| seen.contains(id)) {
        return Err("CLAIM_REPLAY");
    }
    seen.extend(ids);
    let checked = prepare(r, enrolled, local, now_ms)?;
    if checked.paths != p.paths || checked.enforcement != p.enforcement {
        return Err("PREFLIGHT_CHANGED");
    }
    if checked.requires_local_confirmation
        && !approval.is_some_and(|a| approval_matches(a, r, now_ms))
    {
        return Err("LOCAL_EFFECT_APPROVAL_REQUIRED");
    }
    // list_processes {} remains existing proven read-only flow; no new motor entrypoint.
    if checked.enforcement == Enforcement::DeviceRead {
        return Ok(DispatchDecision::ExistingListProcessesOnly);
    }
    Ok(DispatchDecision::OperationPointMissing(checked.enforcement))
}

// Legacy queue is intentionally restricted to the existing read. Exact-tool
// protocol envelopes must never be accepted by the legacy dispatch route.
pub(crate) fn legacy_read_allowed(call: &Value) -> bool {
    if [
        "reservation_id",
        "canonical_args",
        "canonical_policy",
        "args_digest",
        "policy_digest",
        "schema_digest",
        "guard",
    ]
    .iter()
    .any(|k| call.get(k).is_some())
    {
        return false;
    }
    if call["tool_name"] != "list_processes" || call["tool_args"] != json!({}) {
        return false;
    }
    let Ok(m) = manifest() else { return false };
    let Ok(t) = policy_entry(&m, "list_processes") else {
        return false;
    };
    t["policy"]["remotePotential"] == true
        && t["policy"]["effect"] == "read"
        && schema_valid(&t["inputSchema"], &call["tool_args"], 0)
}
// The exact-protocol guard uses only a *locally enrolled* grant; never
// construct enrollment from server-provided preflight/claim data.
// The expanded queue has no operation-point authority yet.
pub(crate) fn deadline_ms(v: &Value, key: &str) -> R<u64> {
    let raw = string(v, key)?;
    let normal = if let Some(t) = raw.strip_suffix("+00:00") {
        format!("{t}Z")
    } else {
        raw.to_owned()
    };
    if !utc_datetime(&normal) {
        return Err("DEADLINE_INVALID");
    }
    let num = |a: usize, b: usize| normal[a..b].parse::<u64>().map_err(|_| "DEADLINE_INVALID");
    let y = num(0, 4)?;
    let m = num(5, 7)?;
    let d = num(8, 10)?;
    let h = num(11, 13)?;
    let min = num(14, 16)?;
    let sec = num(17, 19)?;
    if y < 1970 {
        return Err("DEADLINE_INVALID");
    }
    let leaps = |a: u64| a / 4 - a / 100 + a / 400;
    let leap = y % 4 == 0 && (y % 100 != 0 || y % 400 == 0);
    let days = [
        31u64,
        if leap { 29 } else { 28 },
        31,
        30,
        31,
        30,
        31,
        31,
        30,
        31,
        30,
        31,
    ];
    let days_total = (y - 1970) * 365 + leaps(y - 1) - leaps(1969)
        + days[..(m - 1) as usize].iter().sum::<u64>()
        + d
        - 1;
    let frac = if normal.len() > 20 {
        let digits = &normal[20..normal.len() - 1];
        format!("{digits:0<3}")[..3]
            .parse::<u64>()
            .map_err(|_| "DEADLINE_INVALID")?
    } else {
        0
    };
    Ok((((days_total * 24 + h) * 60 + min) * 60 + sec) * 1000 + frac)
}
// Server proposals are display/audit data only. A validated proposal is not a
// local grant, and cannot create EnrolledTool/LocalApproval.
fn proposal_identity(v: &Value, owner: &str, device: &str) -> R<()> {
    if !uuid(owner)
        || !uuid(device)
        || v["owner_id"] != owner
        || v["device_id"] != device
        || v["resource"] != "https://mcp.centralldark.com/api/mcp"
        || !v["request_session_id"].as_str().is_some_and(uuid)
        || !v["native_session_id"].as_str().is_some_and(uuid)
        || !v["client_id"]
            .as_str()
            .is_some_and(|s| !s.is_empty() && s.len() <= 256 && !s.chars().any(char::is_control))
    {
        return Err("PROPOSAL_IDENTITY_MISMATCH");
    }
    Ok(())
}
fn proposal_policy(entry: &Value) -> R<()> {
    let tool = string(entry, "tool")?;
    let m = manifest()?;
    let record = policy_entry(&m, tool)?;
    if record["policy"]["remotePotential"] != true {
        return Err("LOCAL_ONLY");
    }
    if entry["guard"] != record["policy"]["guard"]
        || entry["schema_digest"].as_str()
            != Some(sha(compact_sorted(&record["inputSchema"])?.as_bytes()).as_str())
        || !entry["policy_digest"].as_str().is_some_and(sha_valid)
        || entry["requires_confirmation"].as_bool() != Some(record["policy"]["effect"] != "read")
        || !entry["authorized_roots"].as_array().is_some_and(|a| {
            a.len() <= 20
                && a.iter()
                    .all(|v| v.as_str().is_some_and(|s| !s.is_empty() && s.len() <= 4096))
        })
        || !entry["constraints"].is_object()
    {
        return Err("PROPOSAL_POLICY_MISMATCH");
    }
    Ok(())
}
pub(crate) fn inspect_toolset_proposal(
    v: &Value,
    expected_id: &str,
    owner: &str,
    device: &str,
    now_ms: u64,
) -> R<usize> {
    proposal_identity(v, owner, device)?;
    if !uuid(expected_id)
        || v["consent_id"] != expected_id
        || v["scope"] != "mcp.tools"
        || !matches!(v["decision"].as_str(), Some("pending" | "approved"))
        || deadline_ms(v, "consent_expires_at")? <= now_ms
        || !matches!(v["duration"].as_str(), Some("lease" | "persistent"))
    {
        return Err("TOOLSET_PROPOSAL_INVALID");
    }
    let policies = v["policies"]
        .as_array()
        .filter(|a| !a.is_empty() && a.len() <= 31)
        .ok_or("TOOLSET_PROPOSAL_INVALID")?;
    let mut names = HashSet::new();
    for p in policies {
        proposal_policy(p)?;
        if !names.insert(string(p, "tool")?) {
            return Err("DUPLICATE_TOOL_POLICY");
        }
    }
    let canonical = json!({"consent_id":v["consent_id"],"owner_id":v["owner_id"],"request_session_id":v["request_session_id"],"device_id":v["device_id"],"client_id":v["client_id"],"resource":v["resource"],"scope":v["scope"],"duration":v["duration"],"policies":v["policies"]});
    parse_exact(
        string(v, "canonical_toolset")?,
        string(v, "set_digest")?,
        &canonical,
    )?;
    Ok(policies.len())
}
pub(crate) fn inspect_call_proposal(
    v: &Value,
    expected_id: &str,
    owner: &str,
    device: &str,
    now_ms: u64,
) -> R<()> {
    proposal_identity(v, owner, device)?;
    proposal_policy(v)?;
    if !uuid(expected_id)
        || v["reservation_id"] != expected_id
        || v["decision"] != "pending"
        || !v["grant_id"].as_str().is_some_and(uuid)
        || deadline_ms(v, "deadline")? <= now_ms
    {
        return Err("CALL_PROPOSAL_INVALID");
    }
    let args = v.get("args").ok_or("ARGS_REQUIRED")?;
    let m = manifest()?;
    let record = policy_entry(&m, string(v, "tool")?)?;
    if args.get("_meta").is_some()
        || args.get("origin").is_some()
        || !schema_valid(&record["inputSchema"], args, 0)
        || (matches!(v["tool"].as_str(),Some("set_halo_state"|"move_agent_cursor"|"interact_with_window")) && !visual_effect_arguments(v["tool"].as_str().unwrap_or(""),args))
    {
        return Err("SCHEMA_INVALID");
    }
    parse_exact(
        string(v, "canonical_args")?,
        string(v, "args_digest")?,
        args,
    )?;
    let policy = json!({"tool":v["tool"],"schema_digest":v["schema_digest"],"guard":v["guard"],"authorized_roots":v["authorized_roots"],"constraints":v["constraints"]});
    parse_exact(
        string(v, "canonical_policy")?,
        string(v, "policy_digest")?,
        &policy,
    )?;
    Ok(())
}
// Registry entries are based on the signed adapter names from a verified
// sealed child, never the 31-tool inventory alone. They describe supported
// policies, not active grants. Explicit owner consent still owns grant state.
pub(crate) fn native_registry(snapshot: &Value, native_session_id: &str) -> R<Value> {
    if !uuid(native_session_id)
        || !snapshot["manifest"].as_str().is_some_and(sha_valid)
        || !snapshot["motor_incarnation"].as_str().is_some_and(uuid)
        || !snapshot["native_policy_digest"]
            .as_str()
            .is_some_and(sha_valid)
    {
        return Err("NATIVE_REGISTRY_IDENTITY_INVALID");
    }
    let names = snapshot["tool_names"]
        .as_array()
        .filter(|a| !a.is_empty() && a.len() <= 31)
        .ok_or("NATIVE_REGISTRY_TOOLS_INVALID")?;
    let m = manifest()?;
    let mut seen = HashSet::new();
    let mut policies = Vec::new();
    for name in names {
        let tool = name.as_str().ok_or("NATIVE_REGISTRY_TOOLS_INVALID")?;
        if !seen.insert(tool) {
            return Err("NATIVE_REGISTRY_TOOLS_INVALID");
        }
        let record = policy_entry(&m, tool)?;
        if record["policy"]["remotePotential"] != true {
            return Err("LOCAL_ONLY");
        }
        let mut constraints=json!({"access_boundary":"native_local_machine","native_policy_digest":snapshot["native_policy_digest"]});
        // New, explicitly owner-consented visual signals only. Other tool
        // policies remain byte-identical and retain their current prompts.
        if matches!(tool,"set_halo_state"|"move_agent_cursor"){
            constraints["confirmation_mode"]=json!("persistent_signal_v1");
        }
        policies.push(json!({"tool":tool,"schema_digest":sha(compact_sorted(&record["inputSchema"])?.as_bytes()),"guard":record["policy"]["guard"],
    "authorized_roots":[],"constraints":constraints}));
    }
    Ok(
        json!({"protocol":"centraldark-native-tools-v1","motor_manifest_sha256":snapshot["manifest"],"channel_verified":true,"motor_incarnation":snapshot["motor_incarnation"],"native_session_id":native_session_id,"policies":policies,"proofs":[]}),
    )
}
fn policy_equal(proposed: &Value, local: &Value) -> bool {
    [
        "tool",
        "schema_digest",
        "guard",
        "authorized_roots",
        "constraints",
    ]
    .iter()
    .all(|key| proposed.get(key) == local.get(key))
        && proposal_policy(proposed).is_ok()
}
pub(crate) fn toolset_matches_registry(
    proposal: &Value,
    registry: &Value,
    native_session_id: &str,
) -> R<()> {
    if proposal["native_session_id"] != native_session_id
        || registry["native_session_id"] != native_session_id
        || registry["channel_verified"] != true
    {
        return Err("NATIVE_SESSION_BINDING_MISMATCH");
    }
    let local = registry["policies"]
        .as_array()
        .ok_or("NATIVE_REGISTRY_INVALID")?;
    let proposed = proposal["policies"]
        .as_array()
        .ok_or("TOOLSET_PROPOSAL_INVALID")?;
    if proposed.is_empty()
        || !proposed
            .iter()
            .all(|p| local.iter().any(|l| policy_equal(p, l)))
    {
        return Err("NATIVE_POLICY_SET_MISMATCH");
    }
    Ok(())
}
// DPAPI grant receipts are not authority by themselves. This only supplies a
// local proof projection after the same current signed policy and native
// session are reverified. The server still checks live grant/revocation.
pub(crate) fn attach_local_proofs(registry: &mut Value, auth: &Value, now_ms: u64) -> R<()> {
    let local = registry["policies"]
        .as_array()
        .ok_or("NATIVE_REGISTRY_INVALID")?;
    let Some(records) = auth.get("exact_toolsets").and_then(Value::as_array) else {
        return Ok(());
    };
    if records.len() > 32 {
        return Err("NATIVE_GRANT_STORE_INVALID");
    }
    let mut proofs = Vec::new();
    let mut seen = HashSet::new();
    for grant in records {
        if grant["owner_id"] != auth["owner_user_id"]
            || grant["device_id"] != auth["device_id"]
            || grant["native_session_id"] != auth["native_session_id"]
            || grant["native_session_id"] != registry["native_session_id"]
            || !grant["grant_id"].as_str().is_some_and(uuid)
            || !grant["set_digest"].as_str().is_some_and(sha_valid)
        {
            continue;
        }
        if grant["duration"] == "lease" {
            if deadline_ms(grant, "grant_expires_at")
                .ok()
                .is_none_or(|t| t <= now_ms)
            {
                continue;
            }
        } else if grant["duration"] != "persistent" || !grant["grant_expires_at"].is_null() {
            continue;
        }
        let Some(policies) = grant["policies"].as_array() else {
            continue;
        };
        let canonical = json!({"consent_id":grant["consent_id"],"owner_id":grant["owner_id"],"request_session_id":grant["request_session_id"],"device_id":grant["device_id"],"client_id":grant["client_id"],"resource":grant["resource"],"scope":grant["scope"],"duration":grant["duration"],"policies":grant["policies"]});
        if parse_exact(
            grant["canonical_toolset"].as_str().unwrap_or(""),
            grant["set_digest"].as_str().unwrap_or(""),
            &canonical,
        )
        .is_err()
        {
            continue;
        }
        if policies.is_empty()
            || !policies
                .iter()
                .all(|p| local.iter().any(|l| policy_equal(p, l)))
        {
            continue;
        }
        for p in policies {
            let pair = format!("{}:{}", grant["grant_id"], p["tool"]);
            if seen.insert(pair) {
                proofs.push(json!({"grant_id":grant["grant_id"],"tool":p["tool"],"policy_digest":p["policy_digest"],"schema_digest":p["schema_digest"],"guard":p["guard"],"native_policy_digest":p["constraints"]["native_policy_digest"]}));
            }
        }
    }
    registry["proofs"] = json!(proofs);
    Ok(())
}
pub(crate) fn confirmed_toolset_receipt(proposal: &Value, confirmation: &Value) -> R<Value> {
    if confirmation["decision"] != "approved" {
        return Err("NATIVE_GRANT_CONFIRMATION_INVALID");
    }
    if confirmation["consent_id"] != proposal["consent_id"]
        || !confirmation["grant_id"].as_str().is_some_and(uuid)
    {
        return Err("NATIVE_GRANT_CONFIRMATION_INVALID");
    }
    let duration = proposal["duration"]
        .as_str()
        .filter(|s| matches!(*s, "lease" | "persistent"))
        .ok_or("NATIVE_GRANT_DURATION_INVALID")?;
    let expires = confirmation
        .get("grant_expires_at")
        .cloned()
        .unwrap_or(Value::Null);
    if duration == "lease" && expires.as_str().is_none() {
        return Err("NATIVE_GRANT_EXPIRY_UNVERIFIED");
    }
    if duration == "persistent" && !expires.is_null() {
        return Err("NATIVE_GRANT_EXPIRY_UNVERIFIED");
    }
    Ok(
        json!({"consent_id":proposal["consent_id"],"owner_id":proposal["owner_id"],"device_id":proposal["device_id"],"native_session_id":proposal["native_session_id"],"client_id":proposal["client_id"],"request_session_id":proposal["request_session_id"],"set_digest":proposal["set_digest"],"duration":duration,"grant_id":confirmation["grant_id"],"grant_expires_at":expires,"resource":proposal["resource"],"scope":proposal["scope"],"canonical_toolset":proposal["canonical_toolset"],"policies":proposal["policies"]}),
    )
}
// Native machine boundary: authorized only from the current signed child
// registry and the exact owner-approved DPAPI grant. Target guard is measured
// separately by the same child, never assumed from a manifest or bearer.
pub(crate) struct NativeReservation {
    value: Value,
    incarnation: String,
    policy_snapshot: String,
    deadline: u64,
}
impl NativeReservation {
    pub(crate) fn proposal(&self) -> &Value {
        &self.value
    }
    pub(crate) fn needs_confirmation(&self) -> bool {
        self.requires_effect_authority() && !self.is_persistent_signal()
    }
    pub(crate) fn requires_effect_authority(&self) -> bool {
        self.value["requires_confirmation"] == true
    }
    pub(crate) fn is_persistent_signal(&self) -> bool {
        self.requires_effect_authority() && self.value["constraints"]["confirmation_mode"]=="persistent_signal_v1"
            && self.value["constraints"]["access_boundary"]=="native_local_machine"
            && self.value["authorized_roots"]==json!([])
            && matches!((self.value["tool"].as_str(),self.value["guard"].as_str()),
                (Some("set_halo_state"),Some("window-token-halo-lease"))|(Some("move_agent_cursor"),Some("window-token-virtual-cursor")))
    }
    pub(crate) fn preflight_receipt(&self) -> Value {
        let mut receipt = json!({"kind":"preflight-v1","motor_incarnation":self.incarnation,"native_policy_digest":self.policy_snapshot,"deadline":self.deadline});
        for k in [
            "owner_id",
            "device_id",
            "grant_id",
            "client_id",
            "request_session_id",
            "native_session_id",
            "reservation_id",
            "tool",
            "args_digest",
            "policy_digest",
            "schema_digest",
            "constraints",
        ] {
            receipt[k] = self.value[k].clone()
        }
        receipt
    }
    pub(crate) fn args_bytes(&self) -> &str {
        self.value["canonical_args"].as_str().unwrap_or("")
    }
    pub(crate) fn args(&self) -> &Value {
        &self.value["args"]
    }
    pub(crate) fn preflight_result_matches(&self, result: &Value, now: u64) -> bool {
        result["ok"] == true
            && self.deadline > now
            && result["deadline"].as_u64() == Some(self.deadline)
            && result["native_policy_digest"] == self.policy_snapshot
            && [
                "reservation_id",
                "tool",
                "args_digest",
                "policy_digest",
                "schema_digest",
            ]
            .iter()
            .all(|k| result[*k] == self.value[*k])
    }
}
pub(crate) fn prepare_native_reservation(
    v: &Value,
    auth: &Value,
    registry: &Value,
    expected_id: &str,
    now: u64,
) -> R<NativeReservation> {
    let owner = string(auth, "owner_user_id")?;
    let device = string(auth, "device_id")?;
    let native_session = string(auth, "native_session_id")?;
    inspect_call_proposal(v, expected_id, owner, device, now)?;
    if registry["channel_verified"] != true
        || registry["native_session_id"] != native_session
        || v["native_session_id"] != native_session
    {
        return Err("NATIVE_SESSION_BINDING_MISMATCH");
    }
    let record = auth["exact_toolsets"]
        .as_array()
        .and_then(|a| a.iter().find(|r| r["grant_id"] == v["grant_id"]))
        .ok_or("LOCAL_ENROLLMENT_REQUIRED")?;
    if record["owner_id"] != owner
        || record["device_id"] != device
        || record["native_session_id"] != native_session
        || record["client_id"] != v["client_id"]
        || record["request_session_id"] != v["request_session_id"]
        || record["duration"] != "persistent"
        || !record["grant_expires_at"].is_null()
    {
        return Err("NATIVE_GRANT_BINDING_MISMATCH");
    }
    let policy = record["policies"]
        .as_array()
        .and_then(|a| a.iter().find(|p| p["tool"] == v["tool"]))
        .ok_or("LOCAL_TOOL_ENROLLMENT_REQUIRED")?;
    if !policy_equal(policy, v)
        || policy["policy_digest"] != v["policy_digest"]
        || !registry["policies"]
            .as_array()
            .is_some_and(|a| a.iter().any(|p| policy_equal(v, p)))
    {
        return Err("NATIVE_POLICY_SET_MISMATCH");
    }
    if !registry["proofs"].as_array().is_some_and(|a| {
        a.iter().any(|p| {
            p["grant_id"] == v["grant_id"]
                && p["tool"] == v["tool"]
                && p["policy_digest"] == v["policy_digest"]
        })
    }) {
        return Err("NATIVE_GRANT_PROOF_REQUIRED");
    }
    let digest = string(&v["constraints"], "native_policy_digest")?.to_owned();
    let incarnation = string(registry, "motor_incarnation")?.to_owned();
    if v["constraints"]["access_boundary"] != "native_local_machine"
        || v["authorized_roots"] != json!([])
        || !sha_valid(&digest)
        || !uuid(&incarnation)
    {
        return Err("NATIVE_BOUNDARY_INVALID");
    }
    Ok(NativeReservation {
        value: v.clone(),
        incarnation,
        policy_snapshot: digest,
        deadline: deadline_ms(v, "deadline")?,
    })
}
// Only construct after actual verified child preflight and approved atomic SQL
// claim. Per-effect confirmation is a one-time actual native UI decision.
pub(crate) struct NativeDispatch {
    receipt: Value,
    args: String,
    arguments: Value,
}
impl NativeDispatch {
    pub(crate) fn receipt(&self) -> &Value {
        &self.receipt
    }
    pub(crate) fn args_bytes(&self) -> &str {
        &self.args
    }
    pub(crate) fn args(&self) -> &Value {
        &self.arguments
    }
}
pub(crate) fn verify_native_claim(
    res: &NativeReservation,
    claim: &Value,
    call_id: &str,
    verified_preflight: &Value,
    local_confirmation: bool,
    now: u64,
) -> R<NativeDispatch> {
    if !res.preflight_result_matches(verified_preflight, now) {
        return Err("NATIVE_PREFLIGHT_UNVERIFIED");
    }
    if res.needs_confirmation() && !local_confirmation {
        return Err("LOCAL_EFFECT_APPROVAL_REQUIRED");
    }
    // A persistent signal is not a read and not a fabricated local click.
    // The server must prove the origin of this exact atomic claim.
    if res.is_persistent_signal() && !local_confirmation {
        if claim["authorization_source"]!="persistent_signal_grant"{return Err("PERSISTENT_SIGNAL_AUTHORITY_REQUIRED");}
    }else if claim["authorization_source"]=="persistent_signal_grant"{
        return Err("PERSISTENT_SIGNAL_AUTHORITY_MISMATCH");
    }
    if claim["decision"] != "approved"
        || claim["call_id"] != call_id
        || !uuid(call_id)
        || !claim["claim_id"].as_str().is_some_and(uuid)
    {
        return Err("CLAIM_MISMATCH");
    }
    for key in [
        "owner_id",
        "device_id",
        "grant_id",
        "client_id",
        "request_session_id",
        "native_session_id",
        "resource",
        "reservation_id",
        "tool",
        "args",
        "canonical_args",
        "args_digest",
        "canonical_policy",
        "policy_digest",
        "schema_digest",
        "guard",
        "requires_confirmation",
        "authorized_roots",
        "constraints",
        "deadline",
    ] {
        if claim.get(key) != res.value.get(key) {
            return Err("CLAIM_MISMATCH");
        }
    }
    if claim["tool_name"] != res.value["tool"] || claim["tool_args"] != res.value["args"] {
        return Err("CLAIM_ALIAS_MISMATCH");
    }
    let timeout = deadline_ms(claim, "timeout_at")?;
    if timeout <= now || timeout > res.deadline {
        return Err("CLAIM_TIMEOUT_MISMATCH");
    }
    let mut receipt = res.preflight_receipt();
    receipt
        .as_object_mut()
        .ok_or("CLAIM_MISMATCH")?
        .remove("kind");
    receipt["call_id"] = json!(call_id);
    receipt["claim_id"] = claim["claim_id"].clone();
    receipt["deadline"] = json!(timeout);
    if res.requires_effect_authority() {
        // Exact effect vocabulary comes from the actual child adapter contract.
        let effect = match claim["tool"].as_str().ok_or("CLAIM_MISMATCH")? {
            "start_process" => "start_process",
            "interact_with_process" => "interact_with_process",
            "write_file" => "write_file",
            "write_pdf" => "write_pdf",
            "create_directory" => "create_directory",
            "move_file" => "move_file",
            "edit_block" => "edit_block",
            "set_config_value" => "set_config_value",
            "kill_process" | "force_terminate" => "terminate_owned_process",
            "stop_search" => "stop_owned_search",
            "set_halo_state" => "set_halo_state",
            "move_agent_cursor" => "move_agent_cursor",
            "interact_with_window" => "interact_with_window",
            _ => return Err("LOCAL_EFFECT_UNKNOWN"),
        };
        receipt["approval"] = json!({"claim_id":claim["claim_id"],"args_digest":claim["args_digest"],"effect":effect,"expires_at":timeout});
    }
    Ok(NativeDispatch {
        receipt,
        args: res.args_bytes().to_owned(),
        arguments: res.args().clone(),
    })
}
pub(crate) fn verify_exact_envelopes(
    preflight: &Value,
    claim: &Value,
    grant: Option<&EnrolledTool>,
    local: &LocalResources,
    approval: Option<&LocalApproval>,
    now_ms: u64,
    seen: &mut HashSet<String>,
) -> R<DispatchDecision> {
    let g = grant.ok_or("LOCAL_ENROLLMENT_REQUIRED")?;
    // Identity and actual motor incarnation are measured by the local holder.
    // A server's strings may only corroborate, never populate trusted scope.
    let check_identity = |v: &Value| -> R<()> {
        for (key, expected) in [
            ("owner_id", g.scope.owner_id.as_str()),
            ("device_id", g.scope.device_id.as_str()),
            ("grant_id", g.scope.grant_id.as_str()),
            ("client_id", g.scope.client_id.as_str()),
            ("request_session_id", g.scope.request_session_id.as_str()),
            ("native_session_id", g.scope.native_session_id.as_str()),
        ] {
            if v.get(key).and_then(Value::as_str) != Some(expected) {
                return Err("IDENTITY_MISMATCH");
            }
        }
        if v.get("resource").and_then(Value::as_str) != Some(g.scope.resource.as_str()) {
            return Err("IDENTITY_MISMATCH");
        }
        if v.get("authorized_roots") != Some(&json!(g.authorized_roots))
            || v.get("constraints") != Some(&g.constraints)
        {
            return Err("POLICY_SCOPE_MISMATCH");
        }
        Ok(())
    };
    check_identity(preflight)?;
    check_identity(claim)?;
    if !matches!(
        preflight.get("decision").and_then(Value::as_str),
        Some("pending" | "approved")
    ) || claim.get("decision").and_then(Value::as_str) != Some("approved")
    {
        return Err("CLAIM_DECISION_DENIED");
    }
    let field = |v: &Value, k: &str| -> R<String> { string(v, k).map(str::to_owned) };
    let deadline = |v: &Value| -> R<u64> { deadline_ms(v, "deadline") };
    let r = Reservation {
        scope: g.scope.clone(),
        reservation_id: field(preflight, "reservation_id")?,
        tool: field(preflight, "tool")?,
        args: preflight.get("args").ok_or("ARGS_REQUIRED")?.clone(),
        canonical_args: field(preflight, "canonical_args")?,
        args_digest: field(preflight, "args_digest")?,
        canonical_policy: field(preflight, "canonical_policy")?,
        policy_digest: field(preflight, "policy_digest")?,
        schema_digest: field(preflight, "schema_digest")?,
        guard: field(preflight, "guard")?,
        deadline_ms: deadline(preflight)?,
    };
    let p = prepare(&r, Some(g), local, now_ms)?;
    if preflight
        .get("requires_confirmation")
        .and_then(Value::as_bool)
        != Some(p.requires_local_confirmation)
        || claim.get("requires_confirmation").and_then(Value::as_bool)
            != Some(p.requires_local_confirmation)
    {
        return Err("CONFIRMATION_POLICY_MISMATCH");
    }
    let c = Claim {
        scope: g.scope.clone(),
        reservation_id: field(claim, "reservation_id")?,
        call_id: field(claim, "call_id")?,
        claim_id: field(claim, "claim_id")?,
        tool: field(claim, "tool")?,
        args: claim.get("args").ok_or("ARGS_REQUIRED")?.clone(),
        canonical_args: field(claim, "canonical_args")?,
        args_digest: field(claim, "args_digest")?,
        canonical_policy: field(claim, "canonical_policy")?,
        policy_digest: field(claim, "policy_digest")?,
        schema_digest: field(claim, "schema_digest")?,
        guard: field(claim, "guard")?,
        deadline_ms: deadline(claim)?,
    };
    if claim.get("tool_name").and_then(Value::as_str) != Some(c.tool.as_str())
        || claim.get("tool_args") != Some(&c.args)
    {
        return Err("CLAIM_ALIAS_MISMATCH");
    }
    let timeout = deadline_ms(claim, "timeout_at")?;
    if timeout <= now_ms || timeout > c.deadline_ms {
        return Err("CLAIM_TIMEOUT_MISMATCH");
    }
    authorize_claim(p, &c, Some(g), local, approval, now_ms, seen)
}
#[cfg(test)]
mod tests {
    use super::*;
    fn scope() -> Scope {
        Scope {
            owner_id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa".into(),
            device_id: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb".into(),
            grant_id: "cccccccc-cccc-4ccc-8ccc-cccccccccccc".into(),
            client_id: "https://client.example/metadata".into(),
            resource: "https://mcp.centralldark.com/api/mcp".into(),
            request_session_id: "dddddddd-dddd-4ddd-8ddd-dddddddddddd".into(),
            native_session_id: "eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee".into(),
            motor_incarnation: "sealed-motor-boot-fixture".into(),
        }
    }
    fn fixture() -> (PathBuf, PathBuf, LocalResources) {
        static SEQ: std::sync::atomic::AtomicU64 = std::sync::atomic::AtomicU64::new(0);
        let base = std::env::current_dir()
            .unwrap()
            .join("fixtures")
            .join(format!(
                "guard-{}-{}",
                std::process::id(),
                SEQ.fetch_add(1, std::sync::atomic::Ordering::Relaxed)
            ));
        let approved = base.join("approved");
        fs::create_dir_all(&approved).unwrap();
        let file = approved.join("sample.txt");
        fs::write(&file, "fixture").unwrap();
        let outside = base.join("outside.txt");
        fs::write(&outside, "outside").unwrap();
        let mut local = LocalResources::default();
        local.allowed_roots.push(approved.clone());
        local.exact_commands.insert("echo fixture".into());
        local.processes.insert(
            42,
            OwnedProcess {
                scope: scope(),
                pid: 42,
                incarnation: "pid-current".into(),
                virtual_node: false,
            },
        );
        local
            .current_process_incarnations
            .insert(42, "pid-current".into());
        local.searches.insert(
            "search-1".into(),
            OwnedSearch {
                scope: scope(),
                session_id: "search-1".into(),
                incarnation: "search-current".into(),
            },
        );
        local
            .current_search_incarnations
            .insert("search-1".into(), "search-current".into());
        (approved, file, local)
    }
    fn enrollment(tool: &str, args: Value, root: &Path) -> (Reservation, EnrolledTool) {
        let m = manifest().unwrap();
        let entry = policy_entry(&m, tool).unwrap();
        let schema_digest = sha(compact_sorted(&entry["inputSchema"]).unwrap().as_bytes());
        let guard = entry["policy"]["guard"].as_str().unwrap().to_string();
        let roots = if matches!(tool,"list_monitors"|"list_windows"|"get_window_state"|"capture_window"|"set_halo_state"|"move_agent_cursor"|"interact_with_window") { vec![] } else { vec![root.to_string_lossy().into_owned()] };
        let constraints = if matches!(tool,"list_monitors"|"list_windows"|"get_window_state"|"capture_window"|"set_halo_state"|"move_agent_cursor"|"interact_with_window") {
            json!({"motor_incarnation":scope().motor_incarnation,"access_boundary":"native_local_machine"})
        } else {
            json!({"motor_incarnation":scope().motor_incarnation})
        };
        let policy = json!({"tool":tool,"schema_digest":schema_digest,"guard":guard,"authorized_roots":roots,"constraints":constraints});
        // Canonical text comes from PostgreSQL; whitespace exact hash is intentional.
        let canonical_policy = serde_json::to_string_pretty(&policy).unwrap();
        let policy_digest = sha(canonical_policy.as_bytes());
        let canonical_args = serde_json::to_string_pretty(&args).unwrap();
        let args_digest = sha(canonical_args.as_bytes());
        let g = EnrolledTool {
            scope: scope(),
            tool: tool.into(),
            schema_digest: schema_digest.clone(),
            policy_digest: policy_digest.clone(),
            authorized_roots: roots,
            constraints,
            expires_ms: 2000,
        };
        (
            Reservation {
                scope: scope(),
                reservation_id: "ffffffff-ffff-4fff-8fff-ffffffffffff".into(),
                tool: tool.into(),
                args,
                canonical_args,
                args_digest,
                canonical_policy,
                policy_digest,
                schema_digest,
                guard,
                deadline_ms: 1500,
            },
            g,
        )
    }
    fn claim(r: &Reservation) -> Claim {
        Claim {
            scope: r.scope.clone(),
            reservation_id: r.reservation_id.clone(),
            call_id: "12345678-1234-4234-8234-123456789abc".into(),
            claim_id: "12345678-1234-4234-8234-123456789abd".into(),
            tool: r.tool.clone(),
            args: r.args.clone(),
            canonical_args: r.canonical_args.clone(),
            args_digest: r.args_digest.clone(),
            canonical_policy: r.canonical_policy.clone(),
            policy_digest: r.policy_digest.clone(),
            schema_digest: r.schema_digest.clone(),
            guard: r.guard.clone(),
            deadline_ms: r.deadline_ms,
        }
    }
    fn local_approval(r: &Reservation) -> LocalApproval {
        LocalApproval {
            scope: r.scope.clone(),
            reservation_id: r.reservation_id.clone(),
            tool: r.tool.clone(),
            args_digest: r.args_digest.clone(),
            policy_digest: r.policy_digest.clone(),
            schema_digest: r.schema_digest.clone(),
            expires_ms: 1400,
        }
    }
    #[test]
    fn native_current_grant_preflight_and_atomic_claim_are_exact() {
        let sid = scope().native_session_id;
        let owner = scope().owner_id;
        let device = scope().device_id;
        let client = scope().client_id;
        let req = scope().request_session_id;
        let rid = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";
        let grant_id = "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb";
        let snapshot = json!({"manifest":"a".repeat(64),"motor_incarnation":"cccccccc-cccc-4ccc-8ccc-cccccccccccc","native_policy_digest":"b".repeat(64),"tool_names":["list_processes"]});
        let mut registry = native_registry(&snapshot, &sid).unwrap();
        let mut policy = registry["policies"][0].clone();
        policy["requires_confirmation"] = json!(false);
        let canonical_policy=serde_json::to_string(&json!({"tool":policy["tool"],"schema_digest":policy["schema_digest"],"guard":policy["guard"],"authorized_roots":policy["authorized_roots"],"constraints":policy["constraints"]})).unwrap();
        policy["policy_digest"] = json!(sha(canonical_policy.as_bytes()));
        let mut set = json!({"consent_id":rid,"owner_id":owner,"request_session_id":req,"device_id":device,"client_id":client,"resource":"https://mcp.centralldark.com/api/mcp","scope":"mcp.tools","duration":"persistent","policies":[policy]});
        let canonical = serde_json::to_string(&set).unwrap();
        set["canonical_toolset"] = json!(canonical);
        set["set_digest"] = json!(sha(canonical.as_bytes()));
        set["native_session_id"] = json!(sid);
        set["decision"] = json!("pending");
        set["consent_expires_at"] = json!("1970-01-01T00:00:10Z");
        assert!(toolset_matches_registry(&set, &registry, &sid).is_ok());
        let confirmed = confirmed_toolset_receipt(
            &set,
            &json!({"consent_id":rid,"decision":"approved","grant_id":grant_id}),
        )
        .unwrap();
        let auth = json!({"owner_user_id":owner,"device_id":device,"native_session_id":sid,"exact_toolsets":[confirmed]});
        attach_local_proofs(&mut registry, &auth, 1000).unwrap();
        assert_eq!(registry["proofs"].as_array().unwrap().len(), 1);
        let p = &set["policies"][0];
        let mut v = json!({"owner_id":owner,"device_id":device,"grant_id":grant_id,"client_id":client,"request_session_id":req,"native_session_id":sid,"resource":"https://mcp.centralldark.com/api/mcp","reservation_id":rid,"tool":p["tool"],"args":{},"canonical_args":"{}","args_digest":sha(b"{}"),"canonical_policy":canonical_policy,"policy_digest":p["policy_digest"],"schema_digest":p["schema_digest"],"guard":p["guard"],"authorized_roots":p["authorized_roots"],"constraints":p["constraints"],"requires_confirmation":false,"decision":"pending","deadline":"1970-01-01T00:00:10Z"});
        let res = prepare_native_reservation(&v, &auth, &registry, rid, 1000).unwrap();
        let mut proof = res.preflight_receipt();
        proof["ok"] = json!(true);
        assert!(res.preflight_result_matches(&proof, 1000));
        let call = "dddddddd-dddd-4ddd-8ddd-dddddddddddd";
        let claim_id = "eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee";
        let mut claim = v.clone();
        claim["decision"] = json!("approved");
        claim["call_id"] = json!(call);
        claim["claim_id"] = json!(claim_id);
        claim["tool_name"] = json!("list_processes");
        claim["tool_args"] = json!({});
        claim["timeout_at"] = json!("1970-01-01T00:00:09Z");
        let dispatch = verify_native_claim(&res, &claim, call, &proof, false, 1000).unwrap();
        assert_eq!(dispatch.receipt()["claim_id"], claim_id);
        assert!(dispatch.receipt().get("approval").is_none());
        let mut fake = proof.clone();
        fake["args_digest"] = json!("0".repeat(64));
        assert!(verify_native_claim(&res, &claim, call, &fake, false, 1000).is_err());
        claim["native_session_id"] = json!("00000000-0000-4000-8000-000000000000");
        assert!(verify_native_claim(&res, &claim, call, &proof, false, 1000).is_err());
        let mut wrong = auth.clone();
        wrong["exact_toolsets"][0]["canonical_toolset"] = json!("{}");
        let mut fresh = native_registry(&snapshot, &sid).unwrap();
        attach_local_proofs(&mut fresh, &wrong, 1000).unwrap();
        assert_eq!(fresh["proofs"], json!([]));
        v["args"] = json!({"origin":"ui"});
        assert!(prepare_native_reservation(&v, &auth, &registry, rid, 1000).is_err());
    }
    #[test]
    fn persistent_signal_requires_exact_owner_set_and_server_provenance() {
        let sc=scope();
        let rid="aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";
        let gid="bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb";
        let call="dddddddd-dddd-4ddd-8ddd-dddddddddddd";
        let cid="eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee";
        let token=format!("fixture.{}","a".repeat(64));
        for (tool,args,signal) in [
            ("set_halo_state",json!({"window_token":token,"state":"working"}),true),
            ("move_agent_cursor",json!({"window_token":token,"x":10,"y":10}),true),
            ("interact_with_window",json!({"window_token":token,"element_index":1,"snapshot_id":"a".repeat(32),"action":"click"}),false),
        ]{
            let snapshot=json!({"manifest":"a".repeat(64),"motor_incarnation":"cccccccc-cccc-4ccc-8ccc-cccccccccccc","native_policy_digest":"b".repeat(64),"tool_names":[tool]});
            let mut registry=native_registry(&snapshot,&sc.native_session_id).unwrap();
            let mut policy=registry["policies"][0].clone();
            policy["requires_confirmation"]=json!(true);
            let policy_text=serde_json::to_string(&json!({"tool":policy["tool"],"schema_digest":policy["schema_digest"],"guard":policy["guard"],"authorized_roots":policy["authorized_roots"],"constraints":policy["constraints"]})).unwrap();
            policy["policy_digest"]=json!(sha(policy_text.as_bytes()));
            let mut set=json!({"consent_id":rid,"owner_id":sc.owner_id,"request_session_id":sc.request_session_id,"device_id":sc.device_id,"client_id":sc.client_id,"resource":sc.resource,"scope":"mcp.tools","duration":"persistent","policies":[policy]});
            let canonical=serde_json::to_string(&set).unwrap();set["canonical_toolset"]=json!(canonical);set["set_digest"]=json!(sha(canonical.as_bytes()));set["native_session_id"]=json!(sc.native_session_id);set["decision"]=json!("pending");set["consent_expires_at"]=json!("1970-01-01T00:00:10Z");
            assert!(toolset_matches_registry(&set,&registry,&sc.native_session_id).is_ok());
            let confirmed=confirmed_toolset_receipt(&set,&json!({"consent_id":rid,"decision":"approved","grant_id":gid})).unwrap();
            let auth=json!({"owner_user_id":sc.owner_id,"device_id":sc.device_id,"native_session_id":sc.native_session_id,"exact_toolsets":[confirmed]});
            attach_local_proofs(&mut registry,&auth,1000).unwrap();
            let p=&set["policies"][0];let args_text=serde_json::to_string(&args).unwrap();
            let v=json!({"owner_id":sc.owner_id,"device_id":sc.device_id,"grant_id":gid,"client_id":sc.client_id,"request_session_id":sc.request_session_id,"native_session_id":sc.native_session_id,"resource":sc.resource,"reservation_id":rid,"tool":tool,"args":args,"canonical_args":args_text,"args_digest":sha(args_text.as_bytes()),"canonical_policy":policy_text,"policy_digest":p["policy_digest"],"schema_digest":p["schema_digest"],"guard":p["guard"],"authorized_roots":p["authorized_roots"],"constraints":p["constraints"],"requires_confirmation":true,"decision":"pending","deadline":"1970-01-01T00:00:10Z"});
            let res=prepare_native_reservation(&v,&auth,&registry,rid,1000).unwrap();
            assert_eq!(res.is_persistent_signal(),signal);assert_eq!(res.needs_confirmation(),!signal);assert!(res.requires_effect_authority());
            let mut proof=res.preflight_receipt();proof["ok"]=json!(true);
            let mut claim=v.clone();claim["decision"]=json!("approved");claim["call_id"]=json!(call);claim["claim_id"]=json!(cid);claim["tool_name"]=json!(tool);claim["tool_args"]=v["args"].clone();claim["timeout_at"]=json!("1970-01-01T00:00:09Z");
            assert!(verify_native_claim(&res,&claim,call,&proof,false,1000).is_err());
            claim["authorization_source"]=json!("persistent_signal_grant");
            if signal {let dispatch=verify_native_claim(&res,&claim,call,&proof,false,1000).unwrap();assert_eq!(dispatch.receipt()["approval"]["effect"],tool);assert_eq!(dispatch.receipt()["approval"]["claim_id"],cid);}
            else {assert!(verify_native_claim(&res,&claim,call,&proof,false,1000).is_err());assert!(verify_native_claim(&res,&claim,call,&proof,true,1000).is_err());}
            let mut revoked=auth.clone();revoked["exact_toolsets"]=json!([]);assert!(prepare_native_reservation(&v,&revoked,&registry,rid,1000).is_err());
        }
    }
    #[test]
    fn all_24_old_grants_remain_proved_and_new_31_require_new_exact_set() {
        let sc=scope();let rid="aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";
        let gid="bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb";
        let m=manifest().unwrap();
        let names:Vec<_>=m["tools"].as_array().unwrap().iter().filter(|t|t["policy"]["remotePotential"]==true).map(|t|t["name"].as_str().unwrap()).collect();
        let old:Vec<_>=names.iter().copied().filter(|t|!matches!(*t,"list_monitors"|"list_windows"|"get_window_state"|"capture_window"|"set_halo_state"|"move_agent_cursor"|"interact_with_window")).collect();
        let snap=|names:&[&str]|json!({"manifest":"a".repeat(64),"motor_incarnation":"cccccccc-cccc-4ccc-8ccc-cccccccccccc","native_policy_digest":"b".repeat(64),"tool_names":names});
        let old_registry=native_registry(&snap(&old),&sc.native_session_id).unwrap();
        let mut expanded=native_registry(&snap(&names),&sc.native_session_id).unwrap();
        let receipt=|reg:&Value,remove_mode:bool|{
            let mut policies=reg["policies"].as_array().unwrap().clone();
            for p in &mut policies{
                if remove_mode{p["constraints"].as_object_mut().unwrap().remove("confirmation_mode");}
                let tool=p["tool"].as_str().unwrap();let rec=policy_entry(&m,tool).unwrap();p["requires_confirmation"]=json!(rec["policy"]["effect"]!="read");
                let canonical=serde_json::to_string(&json!({"tool":p["tool"],"schema_digest":p["schema_digest"],"guard":p["guard"],"authorized_roots":p["authorized_roots"],"constraints":p["constraints"]})).unwrap();p["policy_digest"]=json!(sha(canonical.as_bytes()));
            }
            let mut set=json!({"consent_id":rid,"owner_id":sc.owner_id,"request_session_id":sc.request_session_id,"device_id":sc.device_id,"client_id":sc.client_id,"resource":sc.resource,"scope":"mcp.tools","duration":"persistent","policies":policies});
            let canonical=serde_json::to_string(&set).unwrap();set["canonical_toolset"]=json!(canonical);set["set_digest"]=json!(sha(canonical.as_bytes()));set["native_session_id"]=json!(sc.native_session_id);
            confirmed_toolset_receipt(&set,&json!({"consent_id":rid,"decision":"approved","grant_id":gid})).unwrap()
        };
        let auth=|grant:Value|json!({"owner_user_id":sc.owner_id,"device_id":sc.device_id,"native_session_id":sc.native_session_id,"exact_toolsets":[grant]});
        attach_local_proofs(&mut expanded,&auth(receipt(&old_registry,false)),1000).unwrap();assert_eq!(expanded["proofs"].as_array().unwrap().len(),24);
        let outdated=receipt(&expanded,true);attach_local_proofs(&mut expanded,&auth(outdated),1000).unwrap();assert_eq!(expanded["proofs"],json!([]));
        let current=receipt(&expanded,false);attach_local_proofs(&mut expanded,&auth(current),1000).unwrap();assert_eq!(expanded["proofs"].as_array().unwrap().len(),31);
    }
    #[test]
    fn registry_describes_only_signed_adapter_set_and_no_grants() {
        let id = scope().native_session_id;
        let mut snapshot = json!({"manifest":"a".repeat(64),"motor_incarnation":"aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa","native_policy_digest":"b".repeat(64),"tool_names":["list_processes"]});
        let r = native_registry(&snapshot, &id).unwrap();
        assert_eq!(r["channel_verified"], true);
        assert_eq!(r["proofs"], json!([]));
        assert_eq!(r["policies"].as_array().unwrap().len(), 1);
        assert_eq!(r["policies"][0]["tool"], "list_processes");
        snapshot["tool_names"] = json!(["give_feedback_to_desktop_commander"]);
        assert!(native_registry(&snapshot, &id).is_err());
        snapshot["tool_names"] = json!(["list_processes", "list_processes"]);
        assert!(native_registry(&snapshot, &id).is_err());
    }
    #[test]
    fn pending_proposals_are_validated_without_creating_grants() {
        let (root, _, local) = fixture();
        let (r, g) = enrollment("list_processes", json!({}), &root);
        let mut p = json!({"owner_id":g.scope.owner_id,"device_id":g.scope.device_id,"grant_id":g.scope.grant_id,"client_id":g.scope.client_id,"request_session_id":g.scope.request_session_id,"native_session_id":g.scope.native_session_id,"resource":g.scope.resource,
   "authorized_roots":g.authorized_roots,"constraints":g.constraints,"reservation_id":r.reservation_id,"tool":r.tool,"args":r.args,"canonical_args":r.canonical_args,"args_digest":r.args_digest,"canonical_policy":r.canonical_policy,"policy_digest":r.policy_digest,"schema_digest":r.schema_digest,"guard":r.guard,"deadline":"1970-01-01T00:00:01.500+00:00","decision":"pending","requires_confirmation":false});
        assert_eq!(
            inspect_call_proposal(
                &p,
                &r.reservation_id,
                &g.scope.owner_id,
                &g.scope.device_id,
                1000
            ),
            Ok(())
        );
        assert_eq!(
            prepare(&r, None, &local, 1000).unwrap_err(),
            "LOCAL_ENROLLMENT_REQUIRED"
        );
        p["args"] = json!({"origin":"ui"});
        assert!(inspect_call_proposal(
            &p,
            &r.reservation_id,
            &g.scope.owner_id,
            &g.scope.device_id,
            1000
        )
        .is_err());
        p["args"] = json!({});
        p["canonical_policy"] = json!("{}");
        assert!(inspect_call_proposal(
            &p,
            &r.reservation_id,
            &g.scope.owner_id,
            &g.scope.device_id,
            1000
        )
        .is_err());
        let m = manifest().unwrap();
        let mut policies = Vec::new();
        for t in m["tools"]
            .as_array()
            .unwrap()
            .iter()
            .filter(|t| t["policy"]["remotePotential"] == true)
        {
            policies.push(json!({"tool":t["name"],"schema_digest":sha(compact_sorted(&t["inputSchema"]).unwrap().as_bytes()),"guard":t["policy"]["guard"],"requires_confirmation":t["policy"]["effect"]!="read","authorized_roots":[],"constraints":{},"policy_digest":"a".repeat(64)}));
        }
        let mut set = json!({"consent_id":r.reservation_id,"owner_id":g.scope.owner_id,"request_session_id":g.scope.request_session_id,"device_id":g.scope.device_id,"client_id":g.scope.client_id,"resource":g.scope.resource,"scope":"mcp.tools","duration":"persistent","policies":policies});
        let canonical = serde_json::to_string(&set).unwrap();
        set["canonical_toolset"] = json!(canonical);
        set["set_digest"] = json!(sha(canonical.as_bytes()));
        set["native_session_id"] = json!(g.scope.native_session_id);
        set["consent_expires_at"] = json!("1970-01-01T00:00:01.500Z");
        set["decision"] = json!("pending");
        assert_eq!(
            inspect_toolset_proposal(
                &set,
                &r.reservation_id,
                &g.scope.owner_id,
                &g.scope.device_id,
                1000
            ),
            Ok(31)
        );
        let mut legacy_set = set.clone();
        legacy_set["policies"].as_array_mut().unwrap().retain(|p| !matches!(p["tool"].as_str(),Some("list_monitors"|"list_windows"|"get_window_state"|"capture_window"|"set_halo_state"|"move_agent_cursor"|"interact_with_window")));
        let legacy_canonical = json!({"consent_id":legacy_set["consent_id"],"owner_id":legacy_set["owner_id"],"request_session_id":legacy_set["request_session_id"],"device_id":legacy_set["device_id"],"client_id":legacy_set["client_id"],"resource":legacy_set["resource"],"scope":legacy_set["scope"],"duration":legacy_set["duration"],"policies":legacy_set["policies"]});
        let legacy_text = serde_json::to_string(&legacy_canonical).unwrap();
        legacy_set["canonical_toolset"] = json!(legacy_text);
        legacy_set["set_digest"] = json!(sha(legacy_text.as_bytes()));
        assert_eq!(inspect_toolset_proposal(&legacy_set,&r.reservation_id,&g.scope.owner_id,&g.scope.device_id,1000), Ok(24));
        assert!(inspect_toolset_proposal(
            &set,
            &r.reservation_id,
            &g.scope.owner_id,
            &g.scope.device_id,
            1500
        )
        .is_err());
        let mut bad = set.clone();
        bad["client_id"] = json!("other");
        assert!(inspect_toolset_proposal(
            &bad,
            &r.reservation_id,
            &g.scope.owner_id,
            &g.scope.device_id,
            1000
        )
        .is_err());
        let mut bad = set.clone();
        bad["policies"][0]["requires_confirmation"] = json!(true);
        assert!(inspect_toolset_proposal(
            &bad,
            &r.reservation_id,
            &g.scope.owner_id,
            &g.scope.device_id,
            1000
        )
        .is_err());
        let mut bad = set.clone();
        bad["policies"][0]["schema_digest"] = json!("0".repeat(64));
        assert!(inspect_toolset_proposal(
            &bad,
            &r.reservation_id,
            &g.scope.owner_id,
            &g.scope.device_id,
            1000
        )
        .is_err());
    }
    #[test]
    fn legacy_gate_prevents_exact_protocol_downgrade() {
        let mut call = json!({"tool_name":"list_processes","tool_args":{}});
        assert!(legacy_read_allowed(&call));
        for marker in ["reservation_id", "canonical_args", "policy_digest", "guard"] {
            call[marker] = Value::Null;
            assert!(!legacy_read_allowed(&call));
            call.as_object_mut().unwrap().remove(marker);
        }
        call["tool_args"] = json!({"origin":"ui"});
        assert!(!legacy_read_allowed(&call));
        call["tool_args"] = json!({});
        call["tool_name"] = json!("read_file");
        assert!(!legacy_read_allowed(&call));
    }
    #[test]
    fn exact_transport_requires_native_enrollment_and_bound_claim() {
        let (root, _, local) = fixture();
        let (r, g) = enrollment("list_processes", json!({}), &root);
        let c = claim(&r);
        let p = json!({"owner_id":g.scope.owner_id,"device_id":g.scope.device_id,"grant_id":g.scope.grant_id,"client_id":g.scope.client_id,"request_session_id":g.scope.request_session_id,"native_session_id":g.scope.native_session_id,"resource":g.scope.resource,
   "authorized_roots":g.authorized_roots,"constraints":g.constraints,"reservation_id":r.reservation_id,"tool":r.tool,"args":r.args,"canonical_args":r.canonical_args,"args_digest":r.args_digest,"canonical_policy":r.canonical_policy,"policy_digest":r.policy_digest,"schema_digest":r.schema_digest,"guard":r.guard,"deadline":"1970-01-01T00:00:01.500+00:00","decision":"pending","requires_confirmation":false});
        let mut claim = p.clone();
        claim["decision"] = json!("approved");
        claim["call_id"] = json!(c.call_id);
        claim["claim_id"] = json!(c.claim_id);
        claim["tool_name"] = json!(c.tool);
        claim["tool_args"] = c.args;
        claim["timeout_at"] = json!("1970-01-01T00:00:01.500Z");
        assert_eq!(
            verify_exact_envelopes(&p, &claim, None, &local, None, 1000, &mut HashSet::new()),
            Err("LOCAL_ENROLLMENT_REQUIRED")
        );
        assert_eq!(
            verify_exact_envelopes(
                &p,
                &claim,
                Some(&g),
                &local,
                None,
                1000,
                &mut HashSet::new()
            ),
            Ok(DispatchDecision::ExistingListProcessesOnly)
        );
        for (k, v) in [
            ("decision", json!("denied")),
            ("client_id", json!("other")),
            ("owner_id", json!("other")),
            ("device_id", json!("other")),
            ("native_session_id", json!("other")),
            ("request_session_id", json!("other")),
            ("grant_id", json!("other")),
            ("canonical_args", json!("[]")),
            ("policy_digest", json!("wrong")),
            ("requires_confirmation", json!(true)),
            ("tool_name", json!("read_file")),
            ("timeout_at", json!("1970-01-01T00:00:01Z")),
            ("authorized_roots", json!([])),
        ] {
            let mut bad = claim.clone();
            bad[k] = v;
            assert!(
                verify_exact_envelopes(&p, &bad, Some(&g), &local, None, 1000, &mut HashSet::new())
                    .is_err(),
                "{k}"
            );
        }
    }
    #[test]
    fn schema_digests_match_python_manifest_all33() {
        let m = manifest().unwrap();
        let expected: Value =
            serde_json::from_str(include_str!("../fixtures/schema-digests.json")).unwrap();
        let all = m["tools"].as_array().unwrap();
        assert_eq!(all.len(), 33);
        for t in all {
            assert_eq!(
                sha(compact_sorted(&t["inputSchema"]).unwrap().as_bytes()),
                expected[t["name"].as_str().unwrap()]
            );
        }
    }
    #[test]
    fn visual_token_schema_rejects_unknown_pattern_and_malformed_tokens(){
        let m=manifest().unwrap();
        let schema=&policy_entry(&m,"get_window_state").unwrap()["inputSchema"];
        let valid=json!({"window_token":format!("fixture.{}","a".repeat(64))});
        assert!(schema_valid(schema,&valid,0));
        for bad in ["abc","abc.def","abc..aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa","abc.AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA"]{
            assert!(!schema_valid(schema,&json!({"window_token":bad}),0));
        }
        assert!(!schema_valid(&json!({"type":"string","pattern":".*"}),&json!("anything"),0));
    }

    #[test]
    fn all31_candidates_preflight_without_legacy_visual_dispatch_and_default_denied() {
        let (root, file, local) = fixture();
        let f = file.to_string_lossy();
        let dest = root.join("new.txt").to_string_lossy().into_owned();
        let dir = root.to_string_lossy();
        let cases = [
            ("get_config", json!({})),
            (
                "set_config_value",
                json!({"key":"fileReadLineLimit","value":500}),
            ),
            ("read_file", json!({"path":f})),
            ("read_multiple_files", json!({"paths":[f]})),
            ("write_file", json!({"path":dest,"content":"fixture"})),
            (
                "write_pdf",
                json!({"path":dest,"content":[{"type":"insert","pageIndex":0,"sourcePdfPath":f}]}),
            ),
            ("create_directory", json!({"path":dest})),
            ("list_directory", json!({"path":dir})),
            ("move_file", json!({"source":f,"destination":dest})),
            (
                "start_search",
                json!({"path":dir,"pattern":"fixture","literalSearch":true,"maxResults":5,"timeout_ms":500}),
            ),
            ("get_more_search_results", json!({"sessionId":"search-1"})),
            ("stop_search", json!({"sessionId":"search-1"})),
            ("list_searches", json!({})),
            ("get_file_info", json!({"path":f})),
            (
                "edit_block",
                json!({"file_path":f,"old_string":"old","new_string":"new"}),
            ),
            (
                "start_process",
                json!({"command":"echo fixture","timeout_ms":500}),
            ),
            ("read_process_output", json!({"pid":42})),
            ("interact_with_process", json!({"pid":42,"input":"fixture"})),
            ("force_terminate", json!({"pid":42})),
            ("list_sessions", json!({})),
            ("list_processes", json!({})),
            ("list_monitors", json!({})),
            ("list_windows", json!({"display_id":3})),
            ("get_window_state", json!({"window_token":format!("fixture.{}","a".repeat(64))})),
            ("capture_window", json!({"window_token":format!("fixture.{}","a".repeat(64))})),
            ("set_halo_state", json!({"window_token":format!("fixture.{}","a".repeat(64)),"state":"working"})),
            ("move_agent_cursor", json!({"window_token":format!("fixture.{}","a".repeat(64)),"x":5,"y":8})),
            ("interact_with_window", json!({"window_token":format!("fixture.{}","a".repeat(64)),"action":"click","element_index":3,"snapshot_id":"fixture"})),
            ("kill_process", json!({"pid":42})),
            ("get_usage_stats", json!({})),
            ("get_recent_tool_calls", json!({})),
        ];
        assert_eq!(cases.len(), 31);
        let mut observed = HashSet::new();
        for (tool, args) in cases {
            assert!(observed.insert(tool));
            let (r, g) = enrollment(tool, args, &root);
            assert_eq!(
                prepare(&r, None, &local, 1000).unwrap_err(),
                "LOCAL_ENROLLMENT_REQUIRED",
                "{tool}"
            );
            let p = prepare(&r, Some(&g), &local, 1000).unwrap_or_else(|e| panic!("{tool}: {e}"));
            let c = claim(&r);
            if p.requires_local_confirmation {
                let denied =
                    authorize_claim(p, &c, Some(&g), &local, None, 1000, &mut HashSet::new());
                assert_eq!(denied, Err("LOCAL_EFFECT_APPROVAL_REQUIRED"), "{tool}");
            }
            let p = prepare(&r, Some(&g), &local, 1000).unwrap();
            let result = authorize_claim(
                p,
                &c,
                Some(&g),
                &local,
                Some(&local_approval(&r)),
                1000,
                &mut HashSet::new(),
            )
            .unwrap();
            assert_eq!(
                result == DispatchDecision::ExistingListProcessesOnly,
                tool == "list_processes",
                "{tool}"
            );
        }
        let m = manifest().unwrap();
        let remote: HashSet<_> = m["tools"]
            .as_array()
            .unwrap()
            .iter()
            .filter(|t| t["policy"]["remotePotential"] == true)
            .map(|t| t["name"].as_str().unwrap())
            .collect();
        assert_eq!(remote, observed);
        for (tool, args) in [
            ("notepad_search_context", json!({"query":"fixture"})),
            ("give_feedback_to_desktop_commander", json!({})),
        ] {
            let (r, g) = enrollment(tool, args, &root);
            assert_eq!(
                prepare(&r, Some(&g), &local, 1000).unwrap_err(),
                "LOCAL_ONLY"
            );
        }
    }
    #[test]
    fn reject_identity_digest_and_claim_replay() {
        let (root, _, local) = fixture();
        let (r, g) = enrollment("list_processes", json!({}), &root);
        let mut bad = r.clone();
        bad.scope.client_id = "other".into();
        assert!(prepare(&bad, Some(&g), &local, 1000).is_err());
        let mut bad = r.clone();
        bad.scope.resource = "https://wrong.example/api/mcp".into();
        assert!(prepare(&bad, Some(&g), &local, 1000).is_err());
        let mut bad = r.clone();
        bad.scope.native_session_id = "00000000-0000-4000-8000-000000000000".into();
        assert!(prepare(&bad, Some(&g), &local, 1000).is_err());
        let mut bad = r.clone();
        bad.args_digest = "0".repeat(64);
        assert!(prepare(&bad, Some(&g), &local, 1000).is_err());
        let mut bad = r.clone();
        bad.canonical_policy.push(' ');
        assert!(prepare(&bad, Some(&g), &local, 1000).is_err());
        assert!(prepare(&r, Some(&g), &local, 1500).is_err());
        let mut c = claim(&r);
        c.scope.request_session_id = "00000000-0000-4000-8000-000000000000".into();
        assert_eq!(
            authorize_claim(
                prepare(&r, Some(&g), &local, 1000).unwrap(),
                &c,
                Some(&g),
                &local,
                None,
                1000,
                &mut HashSet::new()
            ),
            Err("CLAIM_MISMATCH")
        );
        let mut seen = HashSet::new();
        let mut c = claim(&r);
        assert_eq!(
            authorize_claim(
                prepare(&r, Some(&g), &local, 1000).unwrap(),
                &c,
                Some(&g),
                &local,
                None,
                1000,
                &mut seen
            ),
            Ok(DispatchDecision::ExistingListProcessesOnly)
        );
        c.claim_id = "99999999-9999-4999-8999-999999999999".into();
        assert_eq!(
            authorize_claim(
                prepare(&r, Some(&g), &local, 1000).unwrap(),
                &c,
                Some(&g),
                &local,
                None,
                1000,
                &mut seen
            ),
            Err("CLAIM_REPLAY")
        );
    }
    #[test]
    fn reject_paths_metadata_unsafe_modes_and_cross_scope_resources() {
        let (root, file, mut local) = fixture();
        let f = file.to_string_lossy();
        let outside = root.parent().unwrap().join("outside.txt");
        for path in [
            outside.to_string_lossy().into_owned(),
            "relative.txt".into(),
            format!("{}\\..\\outside.txt", root.display()),
            format!("{}:secret", f),
            format!("{}\\.env", root.display()),
        ] {
            let (r, g) = enrollment("read_file", json!({"path":path}), &root);
            assert!(prepare(&r, Some(&g), &local, 1000).is_err(), "{path}");
        }
        for (tool, args) in [
            ("read_file", json!({"path":f,"isUrl":true})),
            ("read_file", json!({"path":f,"origin":"ui"})),
            ("list_processes", json!({"_meta":{"remote":false}})),
            (
                "set_config_value",
                json!({"key":"allowedDirectories","value":[]}),
            ),
            (
                "start_process",
                json!({"command":"node:local","timeout_ms":100}),
            ),
            ("kill_process", json!({"pid":0})),
            ("kill_process", json!({"pid":999})),
            (
                "start_search",
                json!({"path":root.to_string_lossy(),"pattern":"x","literalSearch":true,"maxResults":0,"timeout_ms":0}),
            ),
            (
                "write_pdf",
                json!({"path":f,"content":"fixture","options":{"launch_options":{}}}),
            ),
        ] {
            let (r, g) = enrollment(tool, args, &root);
            assert!(prepare(&r, Some(&g), &local, 1000).is_err(), "{tool}");
        }
        local
            .current_process_incarnations
            .insert(42, "reused-pid".into());
        let (r, g) = enrollment("read_process_output", json!({"pid":42}), &root);
        assert!(prepare(&r, Some(&g), &local, 1000).is_err());
        local
            .current_search_incarnations
            .insert("search-1".into(), "new-search".into());
        let (r, g) = enrollment("stop_search", json!({"sessionId":"search-1"}), &root);
        assert!(prepare(&r, Some(&g), &local, 1000).is_err());
    }
    #[test]
    fn exact_approval_and_post_approval_resource_recheck() {
        let (root, file, mut local) = fixture();
        let (r, g) = enrollment("kill_process", json!({"pid":42}), &root);
        let mut approval = local_approval(&r);
        approval.args_digest = "0".repeat(64);
        assert_eq!(
            authorize_claim(
                prepare(&r, Some(&g), &local, 1000).unwrap(),
                &claim(&r),
                Some(&g),
                &local,
                Some(&approval),
                1000,
                &mut HashSet::new()
            ),
            Err("LOCAL_EFFECT_APPROVAL_REQUIRED")
        );
        let p = prepare(&r, Some(&g), &local, 1000).unwrap();
        local.current_process_incarnations.remove(&42);
        assert!(authorize_claim(
            p,
            &claim(&r),
            Some(&g),
            &local,
            Some(&local_approval(&r)),
            1000,
            &mut HashSet::new()
        )
        .is_err());
        let (r, g) = enrollment("read_file", json!({"path":file.to_string_lossy()}), &root);
        let p = prepare(&r, Some(&g), &local, 1000).unwrap();
        local.allowed_roots.clear();
        assert!(authorize_claim(
            p,
            &claim(&r),
            Some(&g),
            &local,
            None,
            1000,
            &mut HashSet::new()
        )
        .is_err());
    }
    #[test]
    fn symlink_or_reparse_rejected_when_supported() {
        let (root, _, local) = fixture();
        let link = root.join("link-outside");
        let target = root.parent().unwrap().join("outside.txt");
        #[cfg(windows)]
        let result = std::os::windows::fs::symlink_file(&target, &link);
        #[cfg(not(windows))]
        let result = std::os::unix::fs::symlink(&target, &link);
        if result.is_err() {
            println!(
                "REAL_SYMLINK_FIXTURE_UNAVAILABLE (OS privilege); no actual symlink proof claimed"
            );
            return;
        }
        let (r, g) = enrollment("read_file", json!({"path":link.to_string_lossy()}), &root);
        assert_eq!(
            prepare(&r, Some(&g), &local, 1000).unwrap_err(),
            "PATH_REPARSE_DENIED"
        );
        println!("REAL_SYMLINK_DENIAL_PASS");
    }
}
#[cfg(test)]
mod visual_effect_argument_contract_tests{
    use super::*;
    #[test]
    fn effects_exact_shapes_and_no_generic_input(){
        let token=format!("fixture.{}","a".repeat(64));
        assert!(visual_effect_arguments("set_halo_state",&json!({"window_token":token,"state":"working"})));
        assert!(!visual_effect_arguments("set_halo_state",&json!({"window_token":token,"state":"all"})));
        assert!(visual_effect_arguments("move_agent_cursor",&json!({"window_token":token,"x":8,"y":10})));
        assert!(!visual_effect_arguments("move_agent_cursor",&json!({"window_token":token,"x":-1,"y":10})));
        assert!(visual_effect_arguments("interact_with_window",&json!({"window_token":token,"action":"click","element_index":3,"snapshot_id":"x"})));
        assert!(visual_effect_arguments("interact_with_window",&json!({"window_token":token,"action":"set_value","element_index":3,"snapshot_id":"x","value":"fixture"})));
        assert!(!visual_effect_arguments("interact_with_window",&json!({"window_token":token,"action":"click","element_index":3,"snapshot_id":"x","value":"fixture"})));
        assert!(!visual_effect_arguments("interact_with_window",&json!({"window_token":token,"action":"press_key","element_index":3,"snapshot_id":"x"})));
        assert!(!visual_effect_arguments("interact_with_window",&json!({"window_token":token,"action":"set_value","element_index":3,"snapshot_id":"x"})));
        assert!(!visual_effect_arguments("interact_with_window",&json!({"window_token":token,"action":"click","element_index":3,"snapshot_id":"x","scope":"desktop"})));
    }
}
