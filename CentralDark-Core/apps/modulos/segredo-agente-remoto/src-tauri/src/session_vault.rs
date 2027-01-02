//! CentralDark Agente Remoto — encrypted session vault for the signed-in Windows user.
//! Uses Windows DPAPI (CryptProtectData/CryptUnprotectData), not a second auth provider.
//! Stores only a Supabase session; NEVER a password or service-role credential.
use serde_json::Value;
use std::{fs, path::PathBuf};
static LIVE_SESSION_TRANSITION: std::sync::Mutex<()> = std::sync::Mutex::new(());

#[cfg(windows)]
mod dpapi {
    use std::{ffi::c_void, ptr};

    #[repr(C)]
    struct DataBlob {
        len: u32,
        data: *mut u8,
    }

    #[link(name = "Crypt32")]
    extern "system" {
        fn CryptProtectData(
            input: *mut DataBlob,
            description: *const u16,
            entropy: *mut DataBlob,
            reserved: *mut c_void,
            prompt: *mut c_void,
            flags: u32,
            output: *mut DataBlob,
        ) -> i32;
        fn CryptUnprotectData(
            input: *mut DataBlob,
            description: *mut *mut u16,
            entropy: *mut DataBlob,
            reserved: *mut c_void,
            prompt: *mut c_void,
            flags: u32,
            output: *mut DataBlob,
        ) -> i32;
    }
    #[link(name = "Kernel32")]
    extern "system" {
        fn LocalFree(ptr: *mut c_void) -> *mut c_void;
    }
    const CRYPTPROTECT_UI_FORBIDDEN: u32 = 0x1;

    fn transform(input: &[u8], encrypt: bool) -> Result<Vec<u8>, String> {
        let len = u32::try_from(input.len()).map_err(|_| "SESSION_TOO_LARGE")?;
        let mut input_blob = DataBlob {
            len,
            data: input.as_ptr() as *mut u8,
        };
        let mut output_blob = DataBlob {
            len: 0,
            data: ptr::null_mut(),
        };
        // DPAPI protects data for the current Windows user. No admin privileges required.
        let ok = unsafe {
            if encrypt {
                CryptProtectData(
                    &mut input_blob,
                    ptr::null(),
                    ptr::null_mut(),
                    ptr::null_mut(),
                    ptr::null_mut(),
                    CRYPTPROTECT_UI_FORBIDDEN,
                    &mut output_blob,
                )
            } else {
                CryptUnprotectData(
                    &mut input_blob,
                    ptr::null_mut(),
                    ptr::null_mut(),
                    ptr::null_mut(),
                    ptr::null_mut(),
                    CRYPTPROTECT_UI_FORBIDDEN,
                    &mut output_blob,
                )
            }
        };
        if ok == 0 {
            return Err("WINDOWS_DPAPI_UNAVAILABLE".into());
        }
        if output_blob.data.is_null() {
            return Err("WINDOWS_DPAPI_EMPTY".into());
        }
        let bytes = unsafe {
            let copy =
                std::slice::from_raw_parts(output_blob.data, output_blob.len as usize).to_vec();
            LocalFree(output_blob.data.cast());
            copy
        };
        Ok(bytes)
    }

    pub fn protect(input: &[u8]) -> Result<Vec<u8>, String> {
        transform(input, true)
    }
    pub fn unprotect(input: &[u8]) -> Result<Vec<u8>, String> {
        transform(input, false)
    }
}

#[cfg(windows)]
fn replace_existing(target: &std::path::Path, replacement: &std::path::Path) -> Result<(), String> {
    use std::os::windows::ffi::OsStrExt;
    #[link(name = "Kernel32")]
    extern "system" {
        fn ReplaceFileW(
            replaced: *const u16,
            replacement: *const u16,
            backup: *const u16,
            flags: u32,
            exclude: *mut std::ffi::c_void,
            reserved: *mut std::ffi::c_void,
        ) -> i32;
    }
    let old: Vec<u16> = target.as_os_str().encode_wide().chain(Some(0)).collect();
    let new: Vec<u16> = replacement
        .as_os_str()
        .encode_wide()
        .chain(Some(0))
        .collect();
    let ok = unsafe {
        ReplaceFileW(
            old.as_ptr(),
            new.as_ptr(),
            std::ptr::null(),
            0,
            std::ptr::null_mut(),
            std::ptr::null_mut(),
        )
    };
    if ok == 0 {
        Err("SESSION_ATOMIC_REPLACE_FAILED".into())
    } else {
        Ok(())
    }
}
/// !RASTRO: barreira de label na entrada de comandos com dados da conta.
/// POR_QUE: renderer overlay-* nao pode consultar nem alterar tokens DPAPI.
/// INVARIANTE: somente agent-control e aceito, mesmo se renderer invocar comando.
pub(crate) fn require_control_window(window: &tauri::WebviewWindow) -> Result<(), String> {
    if window.label() != "agent-control" {
        return Err("AUTH_VAULT_FORBIDDEN_FOR_WINDOW".into());
    }
    Ok(())
}
// Explicit developer-only routing; pin one origin for the process lifetime.
// Never retry credentials or refresh tokens against a different authority.
// The Contabo Supabase (custom domain) is the ONLY authoritative auth origin.
// The raw Supabase Cloud URL is NOT accepted — no equivalence proven.
const OFFICIAL_AUTH_ORIGIN: &str = "https://supabase.centralldark.com";

fn is_official_origin(url: &str) -> bool {
    url == OFFICIAL_AUTH_ORIGIN
}
const DEV_LOCAL_AUTH_ORIGIN: &str = "http://127.0.0.1:54321";

fn resolve_auth_public_config() -> Result<Value, String> {
    #[cfg(debug_assertions)]
    if let Some(flag) = std::env::var_os("CENTRALDARK_DEV_LOCAL_AUTH") {
        if flag != "1" {
            return Err("DEV_LOCAL_AUTH_CONFIG_INVALID".into());
        }
        let root = crate::platform::dev_preview_root().ok_or("DEV_LOCAL_AUTH_PROFILE_REQUIRED")?;
        let text = fs::read_to_string(root.join("local-auth-public.json"))
            .map_err(|_| "DEV_LOCAL_AUTH_CONFIG_INVALID")?;
        let config: Value =
            serde_json::from_str(&text).map_err(|_| "DEV_LOCAL_AUTH_CONFIG_INVALID")?;
        let key = config
            .get("publishableKey")
            .and_then(Value::as_str)
            .filter(|k| {
                k.starts_with("sb_publishable_")
                    && k.len() > "sb_publishable_".len()
                    && k.bytes()
                        .all(|b| b.is_ascii_alphanumeric() || b == b'_' || b == b'-')
            })
            .ok_or("SUPABASE_AUTH_PUBLIC_KEY_MISSING")?;
        if config.get("url").and_then(Value::as_str) != Some(DEV_LOCAL_AUTH_ORIGIN) {
            return Err("SUPABASE_AUTH_ORIGIN_INVALID".into());
        }
        return Ok(
            json!({"url": DEV_LOCAL_AUTH_ORIGIN, "publishableKey": key, "mode": "dev-local"}),
        );
    }
    let config: Value = serde_json::from_str(include_str!(concat!(
        env!("CARGO_MANIFEST_DIR"),
        "/../public/centraldark-auth-public.json"
    )))
    .map_err(|_| "SUPABASE_AUTH_CONFIG_INVALID")?;
    if !is_official_origin(config.get("url").and_then(Value::as_str).unwrap_or("")) {
        return Err("SUPABASE_AUTH_ORIGIN_INVALID".into());
    }
    let key = config
        .get("publishableKey")
        .and_then(Value::as_str)
        .filter(|key| key.starts_with("sb_publishable_") || key.starts_with("eyJ"))
        .ok_or("SUPABASE_AUTH_PUBLIC_KEY_MISSING")?;
    Ok(json!({"url": OFFICIAL_AUTH_ORIGIN, "publishableKey": key, "mode": "official"}))
}

fn auth_public_config() -> Result<Value, String> {
    static CONFIG: std::sync::OnceLock<Result<Value, String>> = std::sync::OnceLock::new();
    CONFIG.get_or_init(resolve_auth_public_config).clone()
}

fn local_dev_auth_enabled() -> Result<bool, String> {
    Ok(auth_public_config()?.get("mode").and_then(Value::as_str) == Some("dev-local"))
}

#[tauri::command]
pub(crate) fn agent_supabase_public_config(window: tauri::WebviewWindow) -> Result<Value, String> {
    require_control_window(&window)?;
    auth_public_config()
}

fn session_file() -> Result<PathBuf, String> {
    if let Some(root) = crate::platform::dev_preview_root() {
        let name = if local_dev_auth_enabled()? {
            "supabase-session.local.dpapi"
        } else {
            "supabase-session.selfhost.dpapi"
        };
        return Ok(root.join("vault").join(name));
    }
    let mut path = dirs::data_local_dir().ok_or("LOCAL_DATA_UNAVAILABLE")?;
    path.push("CentralDark");
    path.push("AgenteRemoto");
    path.push("supabase-session.selfhost.dpapi");
    Ok(path)
}

/// !RASTRO: verifica presenca do formato minimo de sessao Supabase.
/// LIMITE: formato valido nao significa token ainda autentico; refresh e obrigatorio.
fn valid_session(value: &Value) -> bool {
    value
        .get("access_token")
        .and_then(Value::as_str)
        .is_some_and(|s| !s.is_empty())
        && value
            .get("refresh_token")
            .and_then(Value::as_str)
            .is_some_and(|s| !s.is_empty())
        && value
            .pointer("/user/id")
            .and_then(Value::as_str)
            .is_some_and(|s| !s.is_empty())
}

/// !RASTRO: salva somente sessao validada sob DPAPI do usuario Windows.
/// POR_QUE: persistir login sem senha nem token em texto claro.
/// INVARIANTES: agent-control, gravacao atomica e rollback de arquivo temporario.
/// PROVA: salvar, reiniciar, recuperar/refresh e limpar cofre.
#[tauri::command]
pub(crate) fn save_agent_session(
    window: tauri::WebviewWindow,
    session: Value,
) -> Result<(), String> {
    require_control_window(&window)?;
    let _transition=LIVE_SESSION_TRANSITION.lock().map_err(|_|"SESSION_TRANSITION_LOCK_FAILED")?;
    if !valid_session(&session) {
        crate::logging::diag("vault", "error", "INVALID_SUPABASE_SESSION");
        return Err("INVALID_SUPABASE_SESSION".into());
    }
    let file = session_file()?;
    let parent = file.parent().ok_or("SESSION_PATH_INVALID")?;
    fs::create_dir_all(parent).map_err(|_| "SESSION_DIRECTORY_UNAVAILABLE")?;
    let raw = serde_json::to_vec(&session).map_err(|_| "SESSION_SERIALIZATION_FAILED")?;
    #[cfg(windows)]
    let encrypted = dpapi::protect(&raw)?;
    #[cfg(not(windows))]
    return Err("WINDOWS_DPAPI_REQUIRED".into());
    #[cfg(windows)]
    {
        let tmp = file.with_extension("tmp");
        fs::write(&tmp, encrypted).map_err(|_| "SESSION_WRITE_FAILED")?;
        let committed = if file.exists() {
            replace_existing(&file, &tmp)
        } else {
            fs::rename(&tmp, &file).map_err(|_| "SESSION_ATOMIC_RENAME_FAILED".to_string())
        };
        if committed.is_err() {
            let _ = fs::remove_file(&tmp);
            return Err("SESSION_ATOMIC_RENAME_FAILED".into());
        }
        crate::logging::bind_diagnostic_owner(session.pointer("/user/id").and_then(Value::as_str));
        crate::logging::diag("vault", "ok", "SESSION_DPAPI_SAVED");
        Ok(())
    }
}

/// !RASTRO: recupera blob protegido para renovar sessao com Supabase.
/// POR_QUE: nao pedir senha outra vez se o usuario ativou persistencia.
/// LIMITE: descriptografia nao e autenticacao; o React valida refresh antes do painel.
#[tauri::command]
pub(crate) fn load_agent_session(window: tauri::WebviewWindow) -> Result<Option<Value>, String> {
    require_control_window(&window)?;
    let _transition=LIVE_SESSION_TRANSITION.lock().map_err(|_|"SESSION_TRANSITION_LOCK_FAILED")?;
    let file = session_file()?;
    if !file.exists() {
        crate::logging::bind_diagnostic_owner(None);
        crate::logging::diag_transition("vault", "missing", "SESSION_NOT_FOUND");
        return Ok(None);
    }
    let encrypted = fs::read(file).map_err(|_| {
        crate::logging::diag("vault", "error", "SESSION_READ_FAILED");
        "SESSION_READ_FAILED"
    })?;
    #[cfg(windows)]
    let plain = dpapi::unprotect(&encrypted)?;
    #[cfg(not(windows))]
    return Err("WINDOWS_DPAPI_REQUIRED".into());
    #[cfg(windows)]
    {
        let session: Value = serde_json::from_slice(&plain).map_err(|_| "SESSION_CORRUPT")?;
        if !valid_session(&session) {
            crate::logging::diag("vault", "error", "INVALID_SUPABASE_SESSION");
            return Err("INVALID_SUPABASE_SESSION".into());
        }
        crate::logging::bind_diagnostic_owner(session.pointer("/user/id").and_then(Value::as_str));
        crate::logging::diag_transition("vault", "ok", "SESSION_DPAPI_LOADED");
        Ok(Some(session))
    }
}

/// !RASTRO: apaga sessao local em logout explicito, somente na agent-control.
/// INVARIANTE: erro nao pode ser reportado como logout concluido.
#[tauri::command]
pub(crate) fn clear_agent_session(window: tauri::WebviewWindow) -> Result<(), String> {
    require_control_window(&window)?;
    let _transition=LIVE_SESSION_TRANSITION.lock().map_err(|_|"SESSION_TRANSITION_LOCK_FAILED")?;
    let file = session_file()?;
    if file.exists() {
        fs::remove_file(file).map_err(|_| "SESSION_CLEAR_FAILED")?;
    }
    #[cfg(debug_assertions)]
    crate::dev_pairing::hide_code();
    crate::logging::bind_diagnostic_owner(None);
    crate::logging::diag("vault", "ok", "SESSION_SIGNED_OUT");
    Ok(())
}

// Pareamento nativo do mesmo Agente Remoto. Nao cria servidor, executor ou
// janela paralela: reutiliza o OAuth e as rotas /device do MCP CentralDark.
// Credenciais de dispositivo ficam no mesmo cofre DPAPI da sessao Supabase.
use serde_json::json;
use std::sync::Mutex as PairMutex;
use std::time::Duration;

const MCP_ORIGIN: &str = "https://mcp.centralldark.com";
const DEV_MCP_CONFIG: &str = "local-mcp-public.json";

fn parse_dev_mcp_origin(raw: &str) -> Option<String> {
    let url = reqwest::Url::parse(raw).ok()?;
    if url.scheme() != "http"
        || url.host_str() != Some("127.0.0.1")
        || url.port().is_none()
        || url.path() != "/"
        || url.query().is_some()
        || url.fragment().is_some()
        || !url.username().is_empty()
        || url.password().is_some()
    {
        return None;
    }
    Some(url.origin().ascii_serialization())
}

#[cfg(debug_assertions)]
fn official_pairing_mode(flag: Option<&str>, local_auth: bool) -> Result<bool, String> {
    match flag {
        None => Ok(false),
        Some("1") if !local_auth => Ok(true),
        _ => Err("OFFICIAL_PAIRING_PROFILE_INVALID".into()),
    }
}

#[cfg(debug_assertions)]
fn official_pairing_in_preview() -> Result<bool, String> {
    let flag = std::env::var("CENTRALDARK_DEV_OFFICIAL_PAIRING").ok();
    official_pairing_mode(flag.as_deref(), local_dev_auth_enabled()?)
}

fn selected_mcp_origin() -> Result<String, String> {
    #[cfg(debug_assertions)]
    if let Some(root) = crate::platform::dev_preview_root() {
        if official_pairing_in_preview()? {
            return Ok(MCP_ORIGIN.into());
        }
        if !local_dev_auth_enabled()? {
            return Err("DEV_PAIRING_ENV_NOT_READY".into());
        }
        let config: Value = serde_json::from_str(
            &fs::read_to_string(root.join(DEV_MCP_CONFIG))
                .map_err(|_| "DEV_PAIRING_ENV_NOT_READY")?,
        )
        .map_err(|_| "DEV_PAIRING_ENV_NOT_READY")?;
        let raw = config
            .get("url")
            .and_then(Value::as_str)
            .ok_or("DEV_PAIRING_ENV_NOT_READY")?;
        return parse_dev_mcp_origin(raw).ok_or("DEV_PAIRING_ENV_NOT_READY".into());
    }
    Ok(MCP_ORIGIN.into())
}

async fn checked_mcp_origin() -> Result<String, String> {
    let origin = selected_mcp_origin()?;
    #[cfg(debug_assertions)]
    if crate::platform::dev_preview_root().is_some() && origin != MCP_ORIGIN {
        let response = mcp_client_for(&origin)?
            .get(format!("{origin}/health"))
            .send()
            .await
            .map_err(|_| "DEV_MCP_HEALTH_UNVERIFIED")?;
        if !response.status().is_success() {
            return Err("DEV_MCP_HEALTH_UNVERIFIED".into());
        }
        let health: Value = response
            .json()
            .await
            .map_err(|_| "DEV_MCP_HEALTH_UNVERIFIED")?;
        if health.get("ok").and_then(Value::as_bool) != Some(true)
            || health.get("service").and_then(Value::as_str) != Some("mcp-centraldark")
        {
            return Err("DEV_MCP_HEALTH_UNVERIFIED".into());
        }
    }
    // Production authority must match before any pairing request or credential is sent.
    if origin == MCP_ORIGIN {
        let response = mcp_client_for(&origin)?
            .get(format!("{origin}/api/mcp-info"))
            .send()
            .await
            .map_err(|_| "MCP_AUTHORITY_UNVERIFIED")?;
        if !response.status().is_success() {
            return Err("MCP_AUTHORITY_UNVERIFIED".into());
        }
        let info: Value = response
            .json()
            .await
            .map_err(|_| "MCP_AUTHORITY_UNVERIFIED")?;
        let supabase_url = info.get("supabaseUrl").and_then(Value::as_str);
        if supabase_url.is_none() || !is_official_origin(supabase_url.unwrap()) {
            return Err("MCP_AUTHORITY_MISMATCH".into());
        }
    }
    Ok(origin)
}
#[cfg(test)]
const MCP_PAIR_CONSENT_PATH: &str = "/mcp-autorizar";

#[cfg(test)]
fn is_mcp_pair_consent(url: &reqwest::Url, origin: &str) -> bool {
    url.origin().ascii_serialization() == origin
        && url.path() == MCP_PAIR_CONSENT_PATH
        && url.username().is_empty()
        && url.password().is_none()
        && url.fragment().is_none()
}

#[cfg(test)]
mod mcp_pair_consent_tests {
    use super::{is_mcp_pair_consent, parse_dev_mcp_origin, MCP_ORIGIN};

    #[test]
    fn pairing_consent_is_only_on_the_mcp_origin() {
        let base = reqwest::Url::parse(MCP_ORIGIN).unwrap();
        assert!(is_mcp_pair_consent(
            &base.join("/mcp-autorizar?success=1").unwrap(),
            MCP_ORIGIN
        ));
        assert!(!is_mcp_pair_consent(
            &reqwest::Url::parse("https://admin.centralldark.com/mcp-autorizar").unwrap(),
            MCP_ORIGIN
        ));
        assert!(!is_mcp_pair_consent(
            &base.join("/authorize").unwrap(),
            MCP_ORIGIN
        ));
        assert!(!is_mcp_pair_consent(
            &base.join("/mcp-autorizar#fragment").unwrap(),
            MCP_ORIGIN
        ));
    }

    #[cfg(debug_assertions)]
    #[test]
    fn official_pairing_preview_requires_explicit_opt_in_and_official_auth() {
        use super::official_pairing_mode;
        assert_eq!(official_pairing_mode(None, false), Ok(false));
        assert_eq!(official_pairing_mode(None, true), Ok(false));
        assert_eq!(official_pairing_mode(Some("1"), false), Ok(true));
        assert!(official_pairing_mode(Some("1"), true).is_err());
        assert!(official_pairing_mode(Some("0"), false).is_err());
        assert!(official_pairing_mode(Some("https://other.example"), false).is_err());
    }

    #[test]
    fn dev_origin_requires_exact_loopback_http_origin() {
        assert_eq!(
            parse_dev_mcp_origin("http://127.0.0.1:19100"),
            Some("http://127.0.0.1:19100".into())
        );
        for bad in [
            "https://127.0.0.1:19100",
            "http://localhost:19100",
            "http://127.0.0.1",
            "http://127.0.0.1:19100/device",
            "http://127.0.0.1:19100?x=1",
            "http://127.0.0.1:19100#x",
            "http://user@127.0.0.1:19100",
            "http://127.0.0.1.evil:19100",
        ] {
            assert!(parse_dev_mcp_origin(bad).is_none(), "{bad}");
        }
    }
}
#[cfg(test)]
const PAIR_CLIENT: &str = "centraldark.remote-bridge";

// @rastro Same contract as centraldark/pairing-test.mjs in DesktopCommanderMCP.
// A browser receives only the public consent parameters, never a code or secret.
#[cfg(test)]
fn mcp_browser_consent_matches(url: &reqwest::Url, pair_id: &str, origin: &str) -> bool {
    if !is_mcp_pair_consent(url, origin) || url.as_str().len() > 4096 {
        return false;
    }
    let mut fields = std::collections::HashMap::new();
    for (key, value) in url.query_pairs() {
        if !matches!(
            key.as_ref(),
            "client_id" | "client_name" | "scope" | "pair_id" | "pair_nonce" | "auth_method"
        ) || fields
            .insert(key.into_owned(), value.into_owned())
            .is_some()
        {
            return false;
        }
    }
    fields.get("client_id").map(String::as_str) == Some(PAIR_CLIENT)
        && fields.get("pair_id").map(String::as_str) == Some(pair_id)
        && fields.get("scope").map(String::as_str) == Some("mcp")
        && fields.get("auth_method").map(String::as_str) == Some("code")
        && fields.get("pair_nonce").is_some_and(|v| {
            (32..=128).contains(&v.len())
                && v.bytes()
                    .all(|b| b.is_ascii_alphanumeric() || b == b'_' || b == b'-')
        })
}

#[cfg(test)]
#[test]
fn mcp_browser_consent_preserves_only_the_live_challenge() {
    let raw = format!("{MCP_ORIGIN}/mcp-autorizar?client_id={PAIR_CLIENT}&pair_id=fixture&scope=mcp&auth_method=code&pair_nonce=abcdefghijklmnopqrstuvwxyz012345");
    let valid = reqwest::Url::parse(&raw).unwrap();
    assert!(mcp_browser_consent_matches(&valid, "fixture", MCP_ORIGIN));
    assert!(!mcp_browser_consent_matches(&valid, "other", MCP_ORIGIN));
    for suffix in [
        "&pair_secret=secret",
        "&pair_code=AAAA-BBBB",
        "&access_token=secret",
        "&pair_id=fixture",
        "#fragment",
    ] {
        assert!(!mcp_browser_consent_matches(
            &reqwest::Url::parse(&(raw.clone() + suffix)).unwrap(),
            "fixture",
            MCP_ORIGIN
        ));
    }
    for bad in [
        raw.replace(MCP_ORIGIN, "https://admin.centralldark.com"),
        raw.replace("scope=mcp", "scope=admin"),
        raw.replace("auth_method=code", "auth_method=password"),
        raw.replace("abcdefghijklmnopqrstuvwxyz012345", "short"),
    ] {
        assert!(!mcp_browser_consent_matches(
            &reqwest::Url::parse(&bad).unwrap(),
            "fixture",
            MCP_ORIGIN
        ));
    }
}

const DEVICE_REPAIR_REQUIRED: &str = "DEVICE_REPAIR_REQUIRED";

fn device_owner_binding_error(route: &str, status: u16, body: &Value) -> Option<&'static str> {
    if !matches!(route, "/heartbeat" | "/token/refresh")
        || body.get("ok").and_then(Value::as_bool) != Some(false)
    {
        return None;
    }
    match (status, body.get("error").and_then(Value::as_str)) {
        (409, Some("device_owner_unbound")) => Some(DEVICE_REPAIR_REQUIRED),
        (403, Some("device_owner_mismatch")) => Some("DEVICE_BELONGS_TO_ANOTHER_ACCOUNT"),
        (403, Some("device_owner_proof_required")) => Some("DEVICE_OWNER_PROOF_UNAVAILABLE"),
        (403, Some("device_id_mismatch")) => Some("DEVICE_HEARTBEAT_UNVERIFIED"),
        _ => None,
    }
}

fn validate_native_heartbeat(auth: &Value, result: &Value) -> Result<(), &'static str> {
    let id = auth
        .get("device_id")
        .and_then(Value::as_str)
        .filter(|id| !id.is_empty())
        .ok_or("DEVICE_HEARTBEAT_UNVERIFIED")?;
    if result.get("ok").and_then(Value::as_bool) != Some(true)
        || result.get("device_id").and_then(Value::as_str) != Some(id)
    {
        return Err("DEVICE_HEARTBEAT_UNVERIFIED");
    }
    if result.get("owner_binding").and_then(Value::as_str) != Some("matched") {
        return Err("DEVICE_OWNER_PROOF_UNAVAILABLE");
    }
    Ok(())
}

#[cfg(test)]
#[test]
fn owner_proof_rejects_unbound_or_wrong_device() {
    let auth = json!({"device_id":"d1"});
    assert!(validate_native_heartbeat(
        &auth,
        &json!({"ok":true,"device_id":"d1","owner_binding":"matched"})
    )
    .is_ok());
    assert_eq!(
        validate_native_heartbeat(&auth, &json!({"ok":true,"device_id":"d1"})),
        Err("DEVICE_OWNER_PROOF_UNAVAILABLE")
    );
    assert_eq!(
        validate_native_heartbeat(
            &auth,
            &json!({"ok":true,"device_id":"d2","owner_binding":"matched"})
        ),
        Err("DEVICE_HEARTBEAT_UNVERIFIED")
    );
    assert_eq!(
        device_owner_binding_error(
            "/heartbeat",
            409,
            &json!({"ok":false,"error":"device_owner_unbound"})
        ),
        Some(DEVICE_REPAIR_REQUIRED)
    );
    assert_eq!(
        device_owner_binding_error(
            "/heartbeat",
            403,
            &json!({"ok":false,"error":"device_owner_mismatch"})
        ),
        Some("DEVICE_BELONGS_TO_ANOTHER_ACCOUNT")
    );
    assert_eq!(
        device_owner_binding_error(
            "/heartbeat",
            503,
            &json!({"ok":false,"error":"device_owner_unbound"})
        ),
        None
    );
}

fn is_invalid_device_refresh(route: &str, status: u16, body: &Value) -> bool {
    route == "/token/refresh"
        && status == 401
        && body.get("ok").and_then(Value::as_bool) == Some(false)
        && body.get("error").and_then(Value::as_str) == Some("invalid_refresh_token")
}

#[cfg(test)]
#[test]
fn only_definitively_invalid_refresh_allows_repair() {
    let invalid = json!({"ok":false,"error":"invalid_refresh_token"});
    assert!(is_invalid_device_refresh("/token/refresh", 401, &invalid));
    assert!(!is_invalid_device_refresh("/heartbeat", 401, &invalid));
    assert!(!is_invalid_device_refresh("/token/refresh", 403, &invalid));
    assert!(!is_invalid_device_refresh("/token/refresh", 503, &invalid));
    assert!(!is_invalid_device_refresh(
        "/token/refresh",
        401,
        &json!({"error":"unauthorized"})
    ));
}

// Pairing lifetime is independent of tool permissions. Require an exact server
// marker for persistent consent; a legacy response can only be a short lease.
fn approved_binding_mode(requested: Option<bool>, result: &Value) -> Result<&'static str, String> {
    match (
        requested,
        result.get("binding_mode").and_then(Value::as_str),
    ) {
        (Some(true), Some("persistent")) => Ok("persistent"),
        (Some(false) | None, Some("lease") | None) => Ok("lease"),
        _ => Err("PAIRING_CONSENT_MODE_MISMATCH".into()),
    }
}

fn logout_is_pending(auth: &Value) -> bool {
    auth.get("logout_pending").and_then(Value::as_bool) == Some(true)
}

#[derive(Clone)]
struct PendingRemotePair {
    owner_user_id: String,
    id: String,
    secret: String,
    code: String,
    expires_at: String,
    collected_auth: Option<Value>,
    requested_persistent: Option<bool>,
}
// Serialize o ciclo do pareamento antes de ler o estado local. O MCP entrega os tokens uma unica vez.
static PAIRING_FLOW_LOCK: std::sync::LazyLock<tauri::async_runtime::Mutex<()>> =
    std::sync::LazyLock::new(|| tauri::async_runtime::Mutex::new(()));

static PENDING_REMOTE_PAIR: PairMutex<Option<PendingRemotePair>> = PairMutex::new(None);

fn device_auth_file() -> Result<PathBuf, String> {
    if let Some(root) = crate::platform::dev_preview_root() {
        let name = if local_dev_auth_enabled()? {
            "device-auth.local.dpapi"
        } else {
            "device-auth.selfhost.dpapi"
        };
        return Ok(root.join("vault").join(name));
    }
    let mut path = dirs::data_local_dir().ok_or("LOCAL_DATA_UNAVAILABLE")?;
    path.push("CentralDark");
    path.push("AgenteRemoto");
    path.push("device-auth.selfhost.dpapi");
    Ok(path)
}

fn load_device_auth() -> Result<Option<Value>, String> {
    let file = device_auth_file()?;
    if !file.exists() {
        crate::logging::diag_transition("device_vault", "missing", "DEVICE_AUTH_NOT_FOUND");
        return Ok(None);
    }
    let encrypted = fs::read(file).map_err(|_| "DEVICE_AUTH_READ_FAILED")?;
    #[cfg(windows)]
    {
        let raw = dpapi::unprotect(&encrypted)?;
        let value: Value = serde_json::from_slice(&raw).map_err(|_| "DEVICE_AUTH_CORRUPT")?;
        if value.get("token").and_then(Value::as_str).is_none()
            || value.get("refresh_token").and_then(Value::as_str).is_none()
            || value.get("device_id").and_then(Value::as_str).is_none()
            || value.get("owner_user_id").and_then(Value::as_str).is_none()
        {
            crate::logging::diag_transition("device_vault", "error", "DEVICE_AUTH_INVALID");
            return Err("DEVICE_AUTH_INVALID".into());
        }
        crate::logging::diag_transition("device_vault", "ok", "DEVICE_AUTH_DPAPI_LOADED");
        Ok(Some(value))
    }
    #[cfg(not(windows))]
    {
        let _ = encrypted;
        Err("WINDOWS_DPAPI_REQUIRED".into())
    }
}

fn save_device_auth(value: &Value) -> Result<(), String> {
    let file = device_auth_file()?;
    let parent = file.parent().ok_or("DEVICE_AUTH_PATH_INVALID")?;
    fs::create_dir_all(parent).map_err(|_| "DEVICE_AUTH_DIRECTORY_UNAVAILABLE")?;
    let raw = serde_json::to_vec(value).map_err(|_| "DEVICE_AUTH_SERIALIZATION_FAILED")?;
    #[cfg(windows)]
    {
        let protected = dpapi::protect(&raw)?;
        let tmp = file.with_extension("tmp");
        fs::write(&tmp, protected).map_err(|_| "DEVICE_AUTH_WRITE_FAILED")?;
        let result = if file.exists() {
            replace_existing(&file, &tmp)
        } else {
            fs::rename(&tmp, &file).map_err(|_| "DEVICE_AUTH_RENAME_FAILED".to_string())
        };
        if result.is_err() {
            let _ = fs::remove_file(&tmp);
            crate::logging::diag_transition("device_vault", "error", "DEVICE_AUTH_WRITE_FAILED");
        } else {
            crate::logging::diag_transition("device_vault", "ok", "DEVICE_AUTH_DPAPI_SAVED");
        }
        result
    }
    #[cfg(not(windows))]
    {
        let _ = raw;
        Err("WINDOWS_DPAPI_REQUIRED".into())
    }
}

fn mcp_client_for(origin: &str) -> Result<reqwest::Client, String> {
    let mut builder = reqwest::Client::builder();
    if origin.starts_with("http://127.0.0.1:") {
        builder = builder.no_proxy();
    }
    builder
        .timeout(Duration::from_secs(12))
        .redirect(reqwest::redirect::Policy::none())
        .build()
        .map_err(|_| "MCP_HTTP_CLIENT_UNAVAILABLE".into())
}

fn mcp_client() -> Result<reqwest::Client, String> {
    mcp_client_for(MCP_ORIGIN)
}

// !RASTRO: usar o cliente HTTPS Rust existente para a autenticacao Supabase no .exe.
// POR_QUE: falha de fetch no WebView2 mesmo quando a rede/TLS foi confirmada.
// OWNER: sessao e pareamento continuam neste modulo; nao criar outro provedor.
// SEGURANCA: host/config publica fixa no build, rotas allowlisted, sem logs de senhas,
// tokens ou respostas de erro brutas, sem seguir redirecionamentos.
#[tauri::command]
pub(crate) async fn agent_supabase_auth_request(
    window: tauri::WebviewWindow,
    route: String,
    payload: Value,
) -> Result<Value, String> {
    require_control_window(&window)?;
    if !matches!(
        route.as_str(),
        "signup" | "token?grant_type=password" | "token?grant_type=refresh_token"
    ) {
        crate::logging::diag("supabase_auth", "error", "ROUTE_NOT_ALLOWED");
        return Err("SUPABASE_AUTH_ROUTE_NOT_ALLOWED".into());
    }
    let operation = match route.as_str() {
        "signup" => "signup",
        "token?grant_type=password" => "login",
        _ => "refresh",
    };
    // Nunca registrar email, senha, refresh token ou payload.
    log::info!("AGENT_DIAG stage=supabase_auth state=start operation={operation}");
    if !payload.is_object() {
        return Err("SUPABASE_AUTH_INPUT_INVALID".into());
    }
    let public_config = auth_public_config()?;
    let origin = public_config
        .get("url")
        .and_then(Value::as_str)
        .ok_or("SUPABASE_AUTH_ORIGIN_INVALID")?;
    let public_key = public_config
        .get("publishableKey")
        .and_then(Value::as_str)
        .ok_or("SUPABASE_AUTH_PUBLIC_KEY_MISSING")?;
    let mut builder = reqwest::Client::builder()
        .timeout(Duration::from_secs(15))
        .redirect(reqwest::redirect::Policy::none());
    if origin == DEV_LOCAL_AUTH_ORIGIN {
        builder = builder.no_proxy();
    }
    let client = builder
        .build()
        .map_err(|_| "SUPABASE_AUTH_CLIENT_UNAVAILABLE")?;
    let response = client
        .post(format!("{origin}/auth/v1/{route}"))
        .header("apikey", public_key)
        .json(&payload)
        .send()
        .await
        .map_err(|error| {
            if error.is_timeout() {
                crate::logging::diag("supabase_auth", "error", "HTTPS_TIMEOUT");
                "SUPABASE_AUTH_TIMEOUT".to_owned()
            } else {
                crate::logging::diag("supabase_auth", "error", "HTTPS_NETWORK_UNAVAILABLE");
                "SUPABASE_AUTH_NETWORK_UNAVAILABLE".to_owned()
            }
        })?;
    let status = response.status();
    let result: Value = response.json().await.map_err(|_| {
        crate::logging::diag("supabase_auth", "error", "INVALID_JSON");
        "SUPABASE_AUTH_INVALID_RESPONSE"
    })?;
    if !status.is_success() {
        log::warn!(
            "AGENT_DIAG stage=supabase_auth state=error operation={operation} http_status={}",
            status.as_u16()
        );
        let code = result
            .get("code")
            .or_else(|| result.get("error_code"))
            .and_then(Value::as_str)
            .filter(|s| {
                s.len() <= 64
                    && s.bytes()
                        .all(|b| b.is_ascii_lowercase() || b.is_ascii_digit() || b == b'_')
            })
            .unwrap_or("unknown");
        return Err(code.to_owned());
    }
    log::info!("AGENT_DIAG stage=supabase_auth state=ok operation={operation}");
    Ok(result)
}

async fn device_post(route: &str, value: &Value, bearer: Option<&str>) -> Result<Value, String> {
    // Every DEV request requires a healthy MCP at the pinned loopback origin.
    let origin = checked_mcp_origin().await?;
    // Cada rota pertence ao owner existente; nunca gravar value nem bearer.
    let stage = match route {
        "/heartbeat" => "mcp_heartbeat",
        "/pair/start" => "mcp_pair_start",
        "/pair/status" => "mcp_pair_status",
        "/pair/approve" => "mcp_pair_approve",
        "/token/refresh" => "mcp_token_refresh",
        _ => "mcp_device",
    };
    let mut req = mcp_client_for(&origin)?
        .post(format!("{origin}/device{route}"))
        .json(value);
    if let Some(token) = bearer {
        req = req.bearer_auth(token);
    }
    let res = req.send().await.map_err(|_| {
        crate::logging::diag_transition(stage, "error", "HTTP_REQUEST_UNAVAILABLE");
        "MCP_DEVICE_REQUEST_UNAVAILABLE"
    })?;
    let status = res.status();
    if !status.is_success() {
        let code = match status.as_u16() {
            400 => "HTTP_400",
            401 => "HTTP_401",
            403 => "HTTP_403",
            404 => "HTTP_404",
            409 => "HTTP_409",
            429 => "HTTP_429",
            500..=599 => "HTTP_5XX",
            _ => "HTTP_REJECTED",
        };
        crate::logging::diag_transition(stage, "error", code);
        if matches!(route, "/heartbeat" | "/token/refresh") && matches!(status.as_u16(), 403 | 409)
        {
            let http_status = status.as_u16();
            if let Ok(body) = res.json::<Value>().await {
                if let Some(error) = device_owner_binding_error(route, http_status, &body) {
                    return Err(error.into());
                }
            }
        } else if route == "/token/refresh" && status.as_u16() == 401 {
            if let Ok(body) = res.json::<Value>().await {
                if is_invalid_device_refresh(route, status.as_u16(), &body) {
                    return Err(DEVICE_REPAIR_REQUIRED.into());
                }
            }
        }
        return Err(format!("MCP_DEVICE_HTTP_{}", status.as_u16()));
    }
    let response = res.json::<Value>().await.map_err(|_| {
        crate::logging::diag_transition(stage, "error", "INVALID_JSON");
        "MCP_DEVICE_INVALID_JSON"
    })?;
    crate::logging::diag_transition(stage, "ok", "HTTP_2XX");
    Ok(response)
}

/// !RASTRO: exige sessao do dono antes de consultar pareamento.
/// LIMITE: token local nao concede por si so aprovacao do dispositivo/acao remota.
// History uses only the local diagnostic stream and the same control-window
// owner check as pairing. No external process or raw log file is read.
#[tauri::command]
pub(crate) fn recent_remote_bridge_logs(
    window: tauri::WebviewWindow,
) -> Result<Value, String> {
    require_control_window(&window)?;
    let owner = native_owner(&window)?;
    Ok(crate::logging::recent_diagnostics(owner.pointer("/user/id").and_then(Value::as_str).ok_or("SUPABASE_SESSION_INVALID")?))
}

fn native_pair_bearer(owner: &Value) -> Result<&str, String> {
    owner
        .get("access_token")
        .and_then(Value::as_str)
        .filter(|token| !token.is_empty())
        .ok_or("SUPABASE_ACCESS_TOKEN_MISSING".into())
}

#[cfg(test)]
#[test]
fn native_pair_uses_only_existing_session_bearer() {
    assert_eq!(
        native_pair_bearer(&json!({"access_token":"fixture-only"})),
        Ok("fixture-only")
    );
    assert!(native_pair_bearer(&json!({"user":{"id":"fixture"}})).is_err());
    assert!(native_pair_bearer(&json!({"access_token":""})).is_err());
}
fn native_owner(window: &tauri::WebviewWindow) -> Result<Value, String> {
    let session = load_agent_session(window.clone())?.ok_or("SUPABASE_SESSION_REQUIRED")?;
    if session
        .pointer("/user/id")
        .and_then(Value::as_str)
        .is_none()
        || session
            .get("access_token")
            .and_then(Value::as_str)
            .is_none()
    {
        return Err("SUPABASE_SESSION_INVALID".into());
    }
    Ok(session)
}

/// !RASTRO: confirmar vinculo pelo heartbeat remoto e renovar token se preciso.
/// POR_QUE: somente um retorno verificado pode anunciar PAIRED_VERIFIED.
/// INVARIANTE: conferir device_id antes de gravar refresh; motor ainda pendente.
// !RASTRO @owner: segredo-agente-remoto/session_vault @doc_ref: docs/RELEASE.md @last_updated: 2026-12-11T08:44:43.143Z
async fn native_queue_supported() -> bool {
    let origin = match checked_mcp_origin().await {
        Ok(value) => value,
        Err(_) => return false,
    };
    if origin != MCP_ORIGIN {
        return false;
    }
    let client = match mcp_client_for(&origin) {
        Ok(value) => value,
        Err(_) => return false,
    };
    match client.get(format!("{origin}/api/mcp-info")).send().await {
        Ok(r) if r.status().is_success() => r
            .json::<Value>()
            .await
            .is_ok_and(|v| v.get("deviceQueue").and_then(Value::as_bool) == Some(true)),
        _ => false,
    }
}

fn valid_queue_uuid(value: &str) -> bool {
    value.len() == 36
        && value.bytes().enumerate().all(|(i, b)| {
            if matches!(i, 8 | 13 | 18 | 23) {
                b == b'-'
            } else {
                b.is_ascii_hexdigit()
            }
        })
}

fn validate_queue_claim(call: &Value, device: &str, now_ms: u64) -> bool {
    crate::remote_tool_policy::legacy_read_allowed(call)
        && call
            .get("id")
            .and_then(Value::as_str)
            .is_some_and(valid_queue_uuid)
        && call
            .get("claim_id")
            .and_then(Value::as_str)
            .is_some_and(valid_queue_uuid)
        && call.get("device_id").and_then(Value::as_str) == Some(device)
        && call.get("tool_name").and_then(Value::as_str) == Some("list_processes")
        && call.get("tool_args") == Some(&json!({}))
        && call
            .get("timeout_epoch_ms")
            .and_then(Value::as_u64)
            .is_some_and(|deadline| deadline > now_ms)
}

#[cfg(test)]
#[test]
fn queue_claim_is_scoped_and_unexpired() {
    let good = json!({"id":"aaaaaaaa-aaaa-4aaa-aaaa-aaaaaaaaaaaa",
        "claim_id":"bbbbbbbb-bbbb-4bbb-bbbb-bbbbbbbbbbbb",
        "device_id":"cccccccc-cccc-4ccc-cccc-cccccccccccc",
        "tool_name":"list_processes","tool_args":{},"timeout_epoch_ms":1000});
    let device = "cccccccc-cccc-4ccc-cccc-cccccccccccc";
    assert!(validate_queue_claim(&good, device, 999));
    assert!(!validate_queue_claim(&good, device, 1000));
    assert!(!validate_queue_claim(&good, "foreign", 999));
    let mut bad = good.clone();
    bad["tool_name"] = json!("read_file");
    assert!(!validate_queue_claim(&bad, device, 999));
    let mut bad = good.clone();
    bad["claim_id"] = json!("../../unexpected");
    assert!(!validate_queue_claim(&bad, device, 999));
}

// In-memory read proof only. An app restart or changed child incarnation
// invalidates it. Never store raw process results or expose remote credentials.
#[derive(Clone, Debug)]
struct LastRemoteReadReceipt {
    owner: String,
    device: String,
    incarnation: crate::managed_motor_tauri::MotorIncarnation,
}
static LAST_REMOTE_READ: PairMutex<Option<LastRemoteReadReceipt>> = PairMutex::new(None);
fn clear_last_remote_read() {
    if let Ok(mut entry) = LAST_REMOTE_READ.lock() {
        *entry = None;
    }
}
fn successful_process_read(result: &Value) -> bool {
    // Exact motor tool result: no MCP error, bounded payload and an actual
    // process list row; empty or invented success does not prove the read.
    if !result.is_object()
        || result
            .get("isError")
            .is_some_and(|v| v.as_bool() != Some(false))
        || !serde_json::to_vec(result).is_ok_and(|bytes| bytes.len() <= 524288)
    {
        return false;
    }
    let Some(content) = result["content"].as_array().filter(|a| a.len() == 1) else {
        return false;
    };
    if content[0]["type"] != "text" {
        return false;
    }
    content[0]["text"].as_str().is_some_and(|s| {
        s.lines().any(|line| {
            line.strip_prefix("PID: ")
                .and_then(|line| line.split_once(", Command: "))
                .is_some_and(|(pid, command)| {
                    pid.parse::<u32>().is_ok_and(|pid| pid > 0) && !command.trim().is_empty()
                })
        })
    })
}
fn receipt_matches(
    receipt: &LastRemoteReadReceipt,
    owner: &str,
    device: &str,
    incarnation: Option<crate::managed_motor_tauri::MotorIncarnation>,
    verified_binding: bool,
    heartbeat_verified: bool,
    queue_ready: bool,
) -> bool {
    verified_binding
        && heartbeat_verified
        && queue_ready
        && receipt.owner == owner
        && receipt.device == device
        && incarnation == Some(receipt.incarnation)
}
fn project_remote_read(result: &mut Value) {
    let owner = result
        .get("ownerUserId")
        .and_then(Value::as_str)
        .unwrap_or("");
    let device = result.get("deviceId").and_then(Value::as_str).unwrap_or("");
    let incarnation = crate::managed_motor_tauri::managed_current_incarnation();
    let ok = LAST_REMOTE_READ
        .lock()
        .ok()
        .and_then(|receipt| receipt.as_ref().cloned())
        .is_some_and(|receipt| {
            receipt_matches(
                &receipt,
                owner,
                device,
                incarnation,
                result["state"] == "PAIRED_VERIFIED",
                result["heartbeatVerified"] == true,
                result["queueReady"] == true,
            )
        });
    result["last_read_receipt_verified"] = json!(ok);
    result["last_read_receipt_motor_incarnation"] = if ok {
        json!(incarnation.map(|i| i.generation.to_string()))
    } else {
        Value::Null
    };
    if ok {
        result["engine"] = json!("READ_RECEIPT_VERIFIED")
    }
}

// Expanded protocol inspection uses existing verified heartbeat/owner,
// opaque bearer and pairing lock. No grant or effect is synthesized.
// Static allowlist only; never log remote arguments, paths, IDs, or tokens.
fn exact_http_code(status: u16) -> &'static str {
    match status {
        400 => "EXACT_QUEUE_HTTP_400",
        401 => "EXACT_QUEUE_HTTP_401",
        403 => "EXACT_QUEUE_HTTP_403",
        404 => "EXACT_QUEUE_HTTP_404",
        409 => "EXACT_QUEUE_HTTP_409",
        410 => "EXACT_QUEUE_HTTP_410",
        429 => "EXACT_QUEUE_HTTP_429",
        500..=599 => "EXACT_QUEUE_HTTP_5XX",
        _ => "EXACT_QUEUE_HTTP_REJECTED",
    }
}
fn safe_exact_queue_code(code: &str) -> &str {
    match code {
        "EXACT_QUEUE_UNAVAILABLE"
        | "EXACT_QUEUE_INVALID"
        | "EXACT_QUEUE_RESPONSE_TOO_LARGE"
        | "EXACT_QUEUE_HTTP_400"
        | "EXACT_QUEUE_HTTP_401"
        | "EXACT_QUEUE_HTTP_403"
        | "EXACT_QUEUE_HTTP_404"
        | "EXACT_QUEUE_HTTP_409"
        | "EXACT_QUEUE_HTTP_410"
        | "EXACT_QUEUE_HTTP_429"
        | "EXACT_QUEUE_HTTP_5XX"
        | "EXACT_QUEUE_HTTP_REJECTED"
        | "EXACT_QUEUE_NOT_READY"
        | "EXACT_QUEUE_ID_INVALID"
        | "EXACT_QUEUE_TOOL_MISMATCH"
        | "EXACT_QUEUE_IDENTITY_MISMATCH"
        | "EXACT_QUEUE_CLOCK_INVALID"
        | "EXACT_CONFIRM_UNCERTAIN"
        | "EXACT_CALL_UNCERTAIN"
        | "EXACT_DECISION_UNVERIFIED"
        | "NATIVE_GRANT_DURATION_INVALID"
        | "NATIVE_GRANT_BINDING_MISMATCH"
        | "NATIVE_SESSION_BINDING_MISMATCH"
        | "NATIVE_CHANNEL_UNVERIFIED"
        | "NATIVE_POLICY_SET_MISMATCH"
        | "NATIVE_GRANT_PROOF_REQUIRED"
        | "NATIVE_BOUNDARY_INVALID"
        | "LOCAL_ENROLLMENT_REQUIRED"
        | "LOCAL_TOOL_ENROLLMENT_REQUIRED"
        | "PROPOSAL_IDENTITY_MISMATCH"
        | "PROPOSAL_POLICY_MISMATCH"
        | "CALL_PROPOSAL_INVALID"
        | "TOOLSET_PROPOSAL_INVALID"
        | "DIGEST_MISMATCH"
        | "CANONICAL_JSON_INVALID"
        | "CANONICAL_JSON_MISMATCH"
        | "SCHEMA_INVALID"
        | "NATIVE_PREFLIGHT_DENIED"
        | "NATIVE_PREFLIGHT_UNVERIFIED"
        | "NATIVE_TARGET_DENIED"
        | "NATIVE_PREFLIGHT_BINDING_INVALID"
        | "NATIVE_PREFLIGHT_MAC_INVALID"
        | "NATIVE_PREFLIGHT_RESPONSE_INVALID"
        | "NATIVE_PREFLIGHT_INVALID"
        | "NATIVE_RECEIPT_BINDING_INVALID"
        | "MOTOR_RPC_TASK_FAILED"
        | "MOTOR_RPC_NOT_READY"
        | "MOTOR_HANDSHAKE_REJECTED"
        | "MOTOR_HANDSHAKE_TIMEOUT"
        | "MOTOR_HANDSHAKE_NO_RESPONSE"
        | "DEVICE_TOKEN_MISSING"
        | "DEVICE_OWNER_PROOF_UNAVAILABLE"
        | "DEVICE_ID_MISSING"
        | "MCP_AUTHORITY_UNVERIFIED"
        | "MCP_HTTP_CLIENT_UNAVAILABLE"
        | "REMOTE_QUEUE_REQUEST_UNAVAILABLE"
        | "REMOTE_QUEUE_NOT_READY"
        | "REMOTE_QUEUE_RESPONSE_INVALID"
        | "REMOTE_QUEUE_CLOCK_INVALID"
        | "REMOTE_QUEUE_CLAIM_INVALID"
        | "REMOTE_TERMINAL_RECEIPT_UNCERTAIN"
        | "URL_POLICY_REQUIRED"
        | "EXACT_TEXT_EDIT_REQUIRED"
        | "PDF_LOCAL_MODIFICATION_REQUIRED"
        | "PDF_LOCAL_SOURCE_REQUIRED"
        | "CONFIG_FIELD_DENIED"
        | "SESSION_NOT_OWNED"
        | "VIRTUAL_NODE_DENIED"
        | "COMMAND_POLICY_DENIED"
        | "INPUT_POLICY_DENIED"
        | "OPERATION_NOT_READY" => code,
        _ => "EXACT_QUEUE_UNCLASSIFIED",
    }
}
fn signed_target_denial(proof: &Value) -> &'static str {
    match proof.get("reason").and_then(Value::as_str) {
        Some("SCHEMA_INVALID") => "SCHEMA_INVALID",
        Some("URL_POLICY_REQUIRED") => "URL_POLICY_REQUIRED",
        Some("EXACT_TEXT_EDIT_REQUIRED") => "EXACT_TEXT_EDIT_REQUIRED",
        Some("PDF_LOCAL_MODIFICATION_REQUIRED") => "PDF_LOCAL_MODIFICATION_REQUIRED",
        Some("PDF_LOCAL_SOURCE_REQUIRED") => "PDF_LOCAL_SOURCE_REQUIRED",
        Some("CONFIG_FIELD_DENIED") => "CONFIG_FIELD_DENIED",
        Some("SESSION_NOT_OWNED") => "SESSION_NOT_OWNED",
        Some("VIRTUAL_NODE_DENIED") => "VIRTUAL_NODE_DENIED",
        Some("COMMAND_POLICY_DENIED") => "COMMAND_POLICY_DENIED",
        Some("INPUT_POLICY_DENIED") => "INPUT_POLICY_DENIED",
        Some("OPERATION_NOT_READY") => "OPERATION_NOT_READY",
        _ => "NATIVE_TARGET_DENIED",
    }
}
#[cfg(test)]
#[test]
fn exact_queue_diagnostic_is_static_and_bounded() {
    assert_eq!(exact_http_code(403), "EXACT_QUEUE_HTTP_403");
    assert_eq!(exact_http_code(503), "EXACT_QUEUE_HTTP_5XX");
    assert_eq!(
        safe_exact_queue_code("NATIVE_PREFLIGHT_DENIED"),
        "NATIVE_PREFLIGHT_DENIED"
    );
    assert_eq!(
        safe_exact_queue_code("C:\\secret\\token"),
        "EXACT_QUEUE_UNCLASSIFIED"
    );
    assert_eq!(
        signed_target_denial(&json!({"reason":"COMMAND_POLICY_DENIED"})),
        "COMMAND_POLICY_DENIED"
    );
    assert_eq!(
        signed_target_denial(&json!({"reason":"C:\\secret\\token"})),
        "NATIVE_TARGET_DENIED"
    );
}
async fn exact_device_get(
    client: &reqwest::Client,
    origin: &str,
    token: &str,
    route: &str,
) -> Result<Value, String> {
    if origin != MCP_ORIGIN {
        return Err("MCP_AUTHORITY_UNVERIFIED".into());
    }
    let mut response = client
        .get(format!("{origin}/device{route}"))
        .bearer_auth(token)
        .timeout(Duration::from_secs(3))
        .send()
        .await
        .map_err(|_| "EXACT_QUEUE_UNAVAILABLE")?;
    if !response.status().is_success() {
        return Err(exact_http_code(response.status().as_u16()).into());
    }
    let mut bytes = Vec::new();
    while let Some(chunk) = response.chunk().await.map_err(|_| "EXACT_QUEUE_INVALID")? {
        if bytes.len().saturating_add(chunk.len()) > 524288 {
            return Err("EXACT_QUEUE_RESPONSE_TOO_LARGE".into());
        }
        bytes.extend_from_slice(&chunk);
    }
    let body: Value = serde_json::from_slice(&bytes).map_err(|_| "EXACT_QUEUE_INVALID")?;
    if body["ok"] != true {
        return Err("EXACT_QUEUE_INVALID".into());
    }
    body.get("data")
        .cloned()
        .ok_or("EXACT_QUEUE_INVALID".into())
}
// Only a browser-owner-consented pending toolset with exact current native
// policy reaches confirmation. Existing device token is the only bearer.
async fn exact_confirm_toolset(
    client: &reqwest::Client,
    origin: &str,
    token: &str,
    id: &str,
    digest: &str,
) -> Result<Value, String> {
    if origin != MCP_ORIGIN
        || !valid_queue_uuid(id)
        || digest.len() != 64
        || !digest
            .bytes()
            .all(|b| b.is_ascii_digit() || (b'a'..=b'f').contains(&b))
    {
        return Err("EXACT_QUEUE_ID_INVALID".into());
    }
    let mut response = client
        .post(format!("{origin}/device/toolsets/{id}/confirm"))
        .bearer_auth(token)
        .json(&json!({"set_digest":digest,"confirm":true,"local_policy_ok":true}))
        .timeout(Duration::from_secs(3))
        .send()
        .await
        .map_err(|_| "EXACT_CONFIRM_UNCERTAIN")?;
    if !response.status().is_success() {
        return Err("EXACT_CONFIRM_UNCERTAIN".into());
    }
    let mut bytes = Vec::new();
    while let Some(chunk) = response
        .chunk()
        .await
        .map_err(|_| "EXACT_CONFIRM_UNCERTAIN")?
    {
        if bytes.len().saturating_add(chunk.len()) > 524288 {
            return Err("EXACT_CONFIRM_UNCERTAIN".into());
        }
        bytes.extend_from_slice(&chunk);
    }
    let body: Value = serde_json::from_slice(&bytes).map_err(|_| "EXACT_CONFIRM_UNCERTAIN")?;
    if body["ok"] != true {
        return Err("EXACT_CONFIRM_UNCERTAIN".into());
    }
    body.get("data")
        .cloned()
        .ok_or("EXACT_CONFIRM_UNCERTAIN".into())
}
fn exact_now() -> Result<u64, String> {
    Ok(std::time::SystemTime::now()
        .duration_since(std::time::UNIX_EPOCH)
        .map_err(|_| "EXACT_QUEUE_CLOCK_INVALID")?
        .as_millis()
        .min(u64::MAX as u128) as u64)
}
async fn exact_call_post(
    client: &reqwest::Client,
    origin: &str,
    token: &str,
    id: &str,
    action: &str,
    body: &Value,
) -> Result<Value, String> {
    if origin != MCP_ORIGIN
        || !valid_queue_uuid(id)
        || !matches!(action, "decide" | "claim" | "finish")
    {
        return Err("EXACT_QUEUE_ID_INVALID".into());
    }
    let mut response = client
        .post(format!("{origin}/device/calls/{id}/{action}"))
        .bearer_auth(token)
        .json(body)
        .timeout(Duration::from_secs(5))
        .send()
        .await
        .map_err(|_| "EXACT_CALL_UNCERTAIN")?;
    if !response.status().is_success() {
        return Err("EXACT_CALL_UNCERTAIN".into());
    }
    let mut bytes = Vec::new();
    while let Some(chunk) = response.chunk().await.map_err(|_| "EXACT_CALL_UNCERTAIN")? {
        if bytes.len().saturating_add(chunk.len()) > 524288 {
            return Err("EXACT_CALL_UNCERTAIN".into());
        }
        bytes.extend_from_slice(&chunk);
    }
    let reply: Value = serde_json::from_slice(&bytes).map_err(|_| "EXACT_CALL_UNCERTAIN")?;
    if reply["ok"] != true {
        return Err("EXACT_CALL_UNCERTAIN".into());
    }
    reply
        .get("data")
        .cloned()
        .ok_or("EXACT_CALL_UNCERTAIN".into())
}
async fn prepare_exact_call(
    auth: &Value,
    proposal: &Value,
    id: &str,
) -> Result<(crate::remote_tool_policy::NativeReservation, Value), String> {
    let session = auth["native_session_id"]
        .as_str()
        .filter(|s| valid_queue_uuid(s))
        .ok_or("NATIVE_SESSION_BINDING_MISMATCH")?;
    let snapshot =
        tauri::async_runtime::spawn_blocking(crate::managed_motor_tauri::managed_exact_snapshot)
            .await
            .map_err(|_| "MOTOR_RPC_TASK_FAILED")??
            .ok_or("NATIVE_CHANNEL_UNVERIFIED")?;
    let mut registry = crate::remote_tool_policy::native_registry(&snapshot, session)?;
    let now = exact_now()?;
    crate::remote_tool_policy::attach_local_proofs(&mut registry, auth, now)?;
    let res =
        crate::remote_tool_policy::prepare_native_reservation(proposal, auth, &registry, id, now)?;
    let (res, proof) = tauri::async_runtime::spawn_blocking(move || {
        let proof = crate::managed_motor_tauri::managed_exact_preflight(&res)?;
        Ok::<_, String>((res, proof))
    })
    .await
    .map_err(|_| "MOTOR_RPC_TASK_FAILED")??;
    if proof["ok"] == false {
        return Err(signed_target_denial(&proof).into());
    }
    if !res.preflight_result_matches(&proof, exact_now()?) {
        return Err("NATIVE_PREFLIGHT_DENIED".into());
    }
    Ok((res, proof))
}
fn terminal_exact_success(value: &Value) -> bool {
    value.is_object()
        && value
            .get("isError")
            .map_or(true, |v| v.as_bool() == Some(false))
        && value.get("content").and_then(Value::as_array).is_some()
        && serde_json::to_vec(value).is_ok_and(|b| b.len() <= 524288)
}
// Only a successful read with an acknowledged terminal result from the same
// live child boot may project a new read receipt. Claim/heartbeat alone never
// proves execution; a write or a stale/error/uncertain result cannot set it.
fn accepted_same_read_boot<T: Copy + Eq>(
    read_effect: bool,
    terminal_ack: bool,
    completed: Option<T>,
    current: Option<T>,
) -> Option<T> {
    if read_effect && terminal_ack && completed.is_some() && completed == current {
        completed
    } else {
        None
    }
}

#[cfg(test)]
#[test]
fn exact_read_receipt_requires_terminal_ack_and_current_boot() {
    assert_eq!(
        accepted_same_read_boot(true, true, Some(1u64), Some(1)),
        Some(1)
    );
    assert_eq!(
        accepted_same_read_boot(true, false, Some(1u64), Some(1)),
        None
    );
    assert_eq!(
        accepted_same_read_boot(false, true, Some(1u64), Some(1)),
        None
    );
    assert_eq!(
        accepted_same_read_boot(true, true, None::<u64>, Some(1)),
        None
    );
    assert_eq!(
        accepted_same_read_boot(true, true, Some(1u64), Some(2)),
        None
    );
    assert_eq!(accepted_same_read_boot(true, true, Some(1u64), None), None);
}
// Record a measured native dispatch in the existing terminal receipt only.
// A suspended/overbound sample is kept in the local log, never clamped or invented.
fn native_dispatch_receipt(elapsed_ms: u128, status: &Value) -> Option<Value> {
    let terminal = status.as_str()?;
    if elapsed_ms > 45_000 || !matches!(terminal, "completed" | "failed") {
        return None;
    }
    Some(json!({
        "version": "native_dispatch_v1",
        "native_dispatch_elapsed_ms": elapsed_ms as u64,
        "terminal": terminal
    }))
}

#[cfg(test)]
#[test]
fn native_dispatch_receipt_is_measured_bounded_and_terminal_only() {
    assert_eq!(native_dispatch_receipt(0,&json!("completed")).unwrap(),
        json!({"version":"native_dispatch_v1","native_dispatch_elapsed_ms":0,"terminal":"completed"}));
    assert_eq!(native_dispatch_receipt(45_000,&json!("failed")).unwrap()["native_dispatch_elapsed_ms"],45_000);
    assert!(native_dispatch_receipt(45_001,&json!("completed")).is_none());
    assert!(native_dispatch_receipt(u128::MAX,&json!("failed")).is_none());
    assert!(native_dispatch_receipt(1,&json!("executing")).is_none());
    assert!(native_dispatch_receipt(1,&Value::Null).is_none());
}

async fn execute_exact_call(
    app: tauri::AppHandle,
    auth: &Value,
    client: &reqwest::Client,
    origin: &str,
    res: crate::remote_tool_policy::NativeReservation,
    proof: Value,
    approve: bool,
    local_confirmation: bool,
) -> Result<Value, String> {
    let token = auth["token"].as_str().ok_or("DEVICE_TOKEN_MISSING")?;
    let read_effect = !res.requires_effect_authority();
    let persistent_signal = res.is_persistent_signal() && !local_confirmation;
    let proposal = res.proposal();
    let id = proposal["reservation_id"]
        .as_str()
        .ok_or("EXACT_QUEUE_ID_INVALID")?;
    let args_digest = &proposal["args_digest"];
    let policy_digest = &proposal["policy_digest"];
    if !res.preflight_result_matches(&proof, exact_now()?) {
        return Err("NATIVE_PREFLIGHT_UNVERIFIED".into());
    }
    let tool=proposal["tool"].as_str().ok_or("EXACT_TOOL_INVALID")?;
    let mut trace=crate::logging::ToolCallTrace::received(tool,&proposal["args"],proposal["client_id"].as_str().unwrap_or(""),auth["owner_user_id"].as_str().ok_or("DEVICE_OWNER_MISSING")?);
    if approve && res.needs_confirmation() && !local_confirmation {
        return Err("LOCAL_EFFECT_APPROVAL_REQUIRED".into());
    }
    let decided=exact_call_post(client,origin,token,id,"decide",&json!({"args_digest":args_digest,"policy_digest":policy_digest,"approve":approve,"guard_ok":approve,"local_confirmation":approve&&local_confirmation})).await?;
    if decided["reservation_id"] != id {
        return Err("EXACT_DECISION_UNVERIFIED".into());
    }
    if !approve {
        if decided["decision"] != "denied" {
            return Err("EXACT_DECISION_UNVERIFIED".into());
        }
        trace.finish("pending","EXACT_CALL_DENIED",None);
        return Ok(json!({"status":"DENIED"}));
    }
    let call = decided["call_id"]
        .as_str()
        .filter(|s| valid_queue_uuid(s))
        .ok_or("EXACT_DECISION_UNVERIFIED")?;
    if decided["decision"] != "approved" {
        return Err("EXACT_DECISION_UNVERIFIED".into());
    }
    let claim = exact_call_post(
        client,
        origin,
        token,
        id,
        "claim",
        &json!({"args_digest":args_digest,"policy_digest":policy_digest}),
    )
    .await?;
    let dispatch = crate::remote_tool_policy::verify_native_claim(
        &res,
        &claim,
        call,
        &proof,
        local_confirmation,
        exact_now()?,
    )?;
    let claim_id = claim["claim_id"].as_str().ok_or("CLAIM_MISMATCH")?;
    if persistent_signal {trace.event("ok","EXACT_PERSISTENT_SIGNAL_CONSENT_VERIFIED",None);}
    trace.event("ok","EXACT_CLAIM_VERIFIED",None);
    // Persist one-use execution marker before the process sends the real RPC.
    // Never retry uncertain effects, even after app restart.
    let mut saved = auth.clone();
    let mut journal = saved["exact_claim_journal"]
        .as_array()
        .cloned()
        .unwrap_or_default();
    if journal
        .iter()
        .any(|j| j["reservation_id"] == id || j["call_id"] == call || j["claim_id"] == claim_id)
    {
        return Err("CLAIM_REPLAY".into());
    }
    if journal.len() >= 256 {
        return Err("EXACT_CLAIM_JOURNAL_FULL".into());
    }
    journal.push(json!({"reservation_id":id,"call_id":call,"claim_id":claim_id,"state":"claimed"}));
    saved["exact_claim_journal"] = json!(journal);
    save_device_auth(&saved)?;
    if read_effect {
        clear_last_remote_read();
    }
    let execution_start = std::time::Instant::now();
    trace.event("start","EXACT_EXECUTION_STARTED",None);
    let effect = tauri::async_runtime::spawn_blocking(move || {
        crate::managed_motor_tauri::managed_exact_dispatch(&dispatch, &app)
    })
    .await;
    let execution_elapsed_ms=execution_start.elapsed().as_millis();
    let (mut terminal, completed_incarnation) = match effect {
        Ok(Ok((value, incarnation))) if terminal_exact_success(&value) => (
            json!({"claim_id":claim_id,"status":"completed","result":value}),
            Some(incarnation),
        ),
        _ => (
            json!({"claim_id":claim_id,"status":"failed","result":Value::Null}),
            None,
        ),
    };
    let succeeded = terminal["status"] == "completed";
    trace.record_result(&terminal["result"],succeeded);
    // A successful tool response or ACK is not evidence that a cursor was
    // painted or a click had its intended semantic effect.
    let visual_effect=matches!(tool,"set_halo_state"|"move_agent_cursor"|"interact_with_window");
    let effect_verified=if succeeded&&visual_effect{
        Some(terminal["result"]["content"][0]["text"].as_str().and_then(|text|serde_json::from_str::<Value>(text).ok()).is_some_and(|value|value["verified"]==true))
    }else{None};
    trace.event(
        if succeeded { "ok" } else { "error" },
        if succeeded {
            "EXACT_EXECUTION_MS"
        } else {
            "EXACT_EXECUTION_FAILED_MS"
        },
        Some(execution_elapsed_ms.min(u64::MAX as u128) as u64),
    );
    if let Some(receipt)=native_dispatch_receipt(execution_elapsed_ms,&terminal["status"]){
        terminal["native_receipt"]=receipt;
    }
    let mut accepted = false;
    let ack_started=std::time::Instant::now();
    for _ in 0..2 {
        if exact_call_post(client, origin, token, id, "finish", &terminal)
            .await
            .is_ok_and(|ack| ack == true)
        {
            accepted = true;
            break;
        }
    }
    if !accepted {
        trace.finish("pending","REMOTE_TERMINAL_RECEIPT_UNCERTAIN",Some(ack_started.elapsed().as_millis().min(u64::MAX as u128) as u64));
        return Err("REMOTE_TERMINAL_RECEIPT_UNCERTAIN".into());
    }
    trace.finish(if succeeded {"ok"} else {"error"},if succeeded {"EXACT_TERMINAL_ACKNOWLEDGED"} else {"EXACT_TERMINAL_FAILURE_ACKNOWLEDGED"},Some(ack_started.elapsed().as_millis().min(u64::MAX as u128) as u64));
    if effect_verified==Some(false){trace.event("pending","EXACT_VISUAL_EFFECT_UNVERIFIABLE",None);}
    // Server terminal ack makes this claim forever nonexecutable; remove only the
    // exact acknowledged journal marker. The atomic SQL claim also rejects replay.
    if let Some(j) = saved["exact_claim_journal"].as_array_mut() {
        j.retain(|e| e["claim_id"] != claim_id);
    }
    save_device_auth(&saved)?;
    if let Some(incarnation) = accepted_same_read_boot(
        read_effect,
        accepted,
        completed_incarnation,
        crate::managed_motor_tauri::managed_current_incarnation(),
    ) {
        if let (Some(owner), Some(device)) = (
            auth["owner_user_id"]
                .as_str()
                .filter(|id| valid_queue_uuid(id)),
            auth["device_id"].as_str().filter(|id| valid_queue_uuid(id)),
        ) {
            if let Ok(mut entry) = LAST_REMOTE_READ.lock() {
                *entry = Some(LastRemoteReadReceipt {
                    owner: owner.to_owned(),
                    device: device.to_owned(),
                    incarnation,
                });
            }
            crate::logging::diag("remote_executor", "ok", "TERMINAL_RECEIPT_ACCEPTED");
        }
    }
    Ok(json!({"status":if terminal["status"]=="completed"{"COMPLETED"}else{"FAILED"},"effect_kind":if read_effect{"read"}else if persistent_signal{"signal"}else{"effect"},"effect_verified":effect_verified}))
}
#[tauri::command]
pub(crate) async fn confirm_exact_action(
    window: tauri::WebviewWindow,
    reservation_id: String,
    args_digest: String,
    policy_digest: String,
    approve: bool,
) -> Result<Value, String> {
    require_control_window(&window)?;
    let _lock = PAIRING_FLOW_LOCK.lock().await;
    let owner = native_owner(&window)?;
    let owner_id = owner.pointer("/user/id").and_then(Value::as_str);
    let auth = load_device_auth()?.ok_or("DEVICE_TOKEN_MISSING")?;
    if logout_is_pending(&auth)
        || auth["owner_user_id"].as_str() != owner_id
        || !valid_queue_uuid(&reservation_id)
    {
        return Err("NATIVE_CONFIRMATION_UNVERIFIED".into());
    }
    let state = verify_owned_device(auth, owner_id).await?;
    if state["state"] != "PAIRED_VERIFIED" || state["heartbeatVerified"] != true {
        return Err("NATIVE_CONFIRMATION_UNVERIFIED".into());
    }
    let auth = load_device_auth()?.ok_or("DEVICE_TOKEN_MISSING")?;
    let token = auth["token"].as_str().ok_or("DEVICE_TOKEN_MISSING")?;
    let origin = checked_mcp_origin().await?;
    let client = mcp_client_for(&origin)?;
    let proposal = exact_device_get(
        &client,
        &origin,
        token,
        &format!("/calls/{reservation_id}/preflight"),
    )
    .await?;
    if proposal["args_digest"] != args_digest
        || proposal["policy_digest"] != policy_digest
        || proposal["requires_confirmation"] != true
    {
        return Err("NATIVE_CONFIRMATION_MISMATCH".into());
    }
    if !approve {
        let owner_id = auth["owner_user_id"]
            .as_str()
            .ok_or("DEVICE_OWNER_PROOF_UNAVAILABLE")?;
        let device = auth["device_id"].as_str().ok_or("DEVICE_ID_MISSING")?;
        crate::remote_tool_policy::inspect_call_proposal(
            &proposal,
            &reservation_id,
            owner_id,
            device,
            exact_now()?,
        )?;
        let decision=exact_call_post(&client,&origin,token,&reservation_id,"decide",&json!({"args_digest":args_digest,"policy_digest":policy_digest,"approve":false,"guard_ok":false,"local_confirmation":false})).await?;
        if decision["reservation_id"] != reservation_id || decision["decision"] != "denied" {
            return Err("EXACT_DECISION_UNVERIFIED".into());
        }
        return Ok(json!({"status":"DENIED"}));
    }
    let (res, proof) = prepare_exact_call(&auth, &proposal, &reservation_id).await?;
    execute_exact_call(tauri::Manager::app_handle(&window).clone(), &auth, &client, &origin, res, proof, true, true).await
}
async fn confirm_prepared_toolset(
    auth: &Value,
    client: &reqwest::Client,
    origin: &str,
    token: &str,
    proposal: &Value,
    replay: bool,
) -> Result<bool, String> {
    let owner = auth["owner_user_id"]
        .as_str()
        .ok_or("DEVICE_OWNER_PROOF_UNAVAILABLE")?;
    let device = auth["device_id"].as_str().ok_or("DEVICE_ID_MISSING")?;
    let id = proposal["consent_id"]
        .as_str()
        .filter(|s| valid_queue_uuid(s))
        .ok_or("EXACT_QUEUE_ID_INVALID")?;
    if proposal["duration"] != "persistent" || (!replay && proposal["decision"] != "pending") {
        return Err("NATIVE_GRANT_DURATION_INVALID".into());
    }
    crate::remote_tool_policy::inspect_toolset_proposal(proposal, id, owner, device, exact_now()?)?;
    let native_session = auth["native_session_id"]
        .as_str()
        .filter(|s| valid_queue_uuid(s))
        .ok_or("NATIVE_SESSION_BINDING_MISMATCH")?;
    let snapshot =
        tauri::async_runtime::spawn_blocking(crate::managed_motor_tauri::managed_exact_snapshot)
            .await
            .map_err(|_| "MOTOR_RPC_TASK_FAILED")??
            .ok_or("NATIVE_CHANNEL_UNVERIFIED")?;
    let registry = crate::remote_tool_policy::native_registry(&snapshot, native_session)?;
    crate::remote_tool_policy::toolset_matches_registry(proposal, &registry, native_session)?;
    let mut saved = auth.clone();
    let records = saved["exact_toolsets"]
        .as_array()
        .cloned()
        .unwrap_or_default();
    if records.len() >= 32 {
        return Err("NATIVE_GRANT_STORE_FULL".into());
    }
    if let Some(pending) = saved.get("exact_pending_toolset") {
        if !replay
            || pending["consent_id"] != id
            || pending["set_digest"] != proposal["set_digest"]
            || pending["canonical_toolset"] != proposal["canonical_toolset"]
        {
            return Err("EXACT_CONFIRM_UNCERTAIN".into());
        }
    } else if replay {
        return Err("EXACT_CONFIRM_UNCERTAIN".into());
    }
    // Save the exact pre-confirm intent before the idempotent request. Only
    // server-confirmed actual grant ID becomes proof.
    saved["exact_pending_toolset"] = json!({"consent_id":id,"set_digest":proposal["set_digest"],"canonical_toolset":proposal["canonical_toolset"]});
    save_device_auth(&saved)?;
    let confirmation = exact_confirm_toolset(
        client,
        origin,
        token,
        id,
        proposal["set_digest"]
            .as_str()
            .ok_or("EXACT_CONFIRM_UNCERTAIN")?,
    )
    .await?;
    let receipt = crate::remote_tool_policy::confirmed_toolset_receipt(proposal, &confirmation)?;
    let mut records = records;
    records.retain(|g| g["consent_id"] != id);
    records.push(receipt);
    saved["exact_toolsets"] = json!(records);
    saved
        .as_object_mut()
        .ok_or("DEVICE_AUTH_INVALID")?
        .remove("exact_pending_toolset");
    save_device_auth(&saved)?;
    Ok(true)
}
async fn inspect_exact_queue(app: tauri::AppHandle, auth: &Value) -> Result<Value, String> {
    let token = auth["token"]
        .as_str()
        .filter(|s| !s.is_empty())
        .ok_or("DEVICE_TOKEN_MISSING")?;
    let owner = auth["owner_user_id"]
        .as_str()
        .filter(|s| valid_queue_uuid(s))
        .ok_or("DEVICE_OWNER_PROOF_UNAVAILABLE")?;
    let device = auth["device_id"]
        .as_str()
        .filter(|s| valid_queue_uuid(s))
        .ok_or("DEVICE_ID_MISSING")?;
    if logout_is_pending(auth) || !crate::managed_motor_tauri::managed_queue_ready() {
        return Err("EXACT_QUEUE_NOT_READY".into());
    }
    let origin = checked_mcp_origin().await?;
    let client = mcp_client_for(&origin)?;
    let mut tool_count = 0;
    let mut toolset_confirmed = false;
    // Separate uncertain/expired toolset reconciliation from existing grants.
    // Preserve saved intent; do not approve a different consent behind it.
    let toolsets = match exact_device_get(&client, &origin, token, "/toolsets/pending").await {
        Ok(v) => match v.as_array().filter(|a| a.len() <= 100) {
            Some(a) => a.clone(),
            None => {
                crate::logging::diag_transition(
                    "exact_toolset_poll",
                    "pending",
                    "EXACT_QUEUE_INVALID",
                );
                Vec::new()
            }
        },
        Err(error) => {
            crate::logging::diag_transition(
                "exact_toolset_poll",
                "pending",
                safe_exact_queue_code(&error),
            );
            Vec::new()
        }
    };
    if let Some(pending) = auth.get("exact_pending_toolset") {
        let reconciliation: Result<bool, String> = async {
            let id = pending["consent_id"]
                .as_str()
                .filter(|s| valid_queue_uuid(s))
                .ok_or("EXACT_CONFIRM_UNCERTAIN")?;
            let proposal = exact_device_get(
                &client,
                &origin,
                token,
                &format!("/toolsets/{id}/preflight"),
            )
            .await?;
            confirm_prepared_toolset(auth, &client, &origin, token, &proposal, true).await
        }
        .await;
        match reconciliation {
            Ok(confirmed) => {
                toolset_confirmed = confirmed;
                crate::logging::diag_transition(
                    "exact_toolset_poll",
                    "ok",
                    "EXACT_TOOLSET_CONFIRMED",
                );
            }
            Err(error) => crate::logging::diag_transition(
                "exact_toolset_poll",
                "pending",
                safe_exact_queue_code(&error),
            ),
        }
    } else if let Some(first) = toolsets.first() {
        let proposed: Result<usize, String> = async {
            let id = first["consent_id"]
                .as_str()
                .filter(|s| valid_queue_uuid(s))
                .ok_or("EXACT_QUEUE_ID_INVALID")?;
            let proposal = exact_device_get(
                &client,
                &origin,
                token,
                &format!("/toolsets/{id}/preflight"),
            )
            .await?;
            if proposal["client_id"] != first["client_id"] {
                return Err("EXACT_QUEUE_IDENTITY_MISMATCH".into());
            }
            let count = crate::remote_tool_policy::inspect_toolset_proposal(
                &proposal,
                id,
                owner,
                device,
                exact_now()?,
            )?;
            if proposal["duration"] == "persistent" {
                toolset_confirmed =
                    confirm_prepared_toolset(auth, &client, &origin, token, &proposal, false)
                        .await?;
            }
            Ok(count)
        }
        .await;
        match proposed {
            Ok(count) => {
                tool_count = count;
                crate::logging::diag_transition(
                    "exact_toolset_poll",
                    "ok",
                    "EXACT_TOOLSET_CHECKED",
                );
            }
            Err(error) => crate::logging::diag_transition(
                "exact_toolset_poll",
                "pending",
                safe_exact_queue_code(&error),
            ),
        }
    }
    let pending = exact_device_get(&client, &origin, token, "/calls/approvals").await?;
    let mut pending_action = Value::Null;
    let mut execution = Value::Null;
    let mut invalid_count = 0usize;
    let calls = pending
        .as_array()
        .filter(|a| a.len() <= 100)
        .ok_or("EXACT_QUEUE_INVALID")?;
    // SQL bounds the returned list to 16. Attempt only one verified operation
    // per poll. Skip invalid/expired/denied prechecks without any decision.
    // An uncertain actual claim or effect still aborts; never retry blindly.
    let scan_start = std::time::Instant::now();
    for first in calls.iter().take(16) {
        if scan_start.elapsed() > Duration::from_secs(5) {
            break;
        }
        let prepared: Result<_, String> = async {
            let id = first["reservation_id"]
                .as_str()
                .filter(|s| valid_queue_uuid(s))
                .ok_or("EXACT_QUEUE_ID_INVALID")?;
            let proposal =
                exact_device_get(&client, &origin, token, &format!("/calls/{id}/preflight"))
                    .await?;
            if proposal["tool"] != first["tool"] {
                return Err("EXACT_QUEUE_TOOL_MISMATCH".into());
            }
            crate::remote_tool_policy::inspect_call_proposal(
                &proposal,
                id,
                owner,
                device,
                exact_now()?,
            )?;
            let current = load_device_auth()?.ok_or("DEVICE_TOKEN_MISSING")?;
            let (res, proof) = prepare_exact_call(&current, &proposal, id).await?;
            Ok((id.to_owned(), proposal, current, res, proof))
        }
        .await;
        let (id, proposal, current, res, proof) = match prepared {
            Ok(value) => value,
            Err(error) => {
                invalid_count += 1;
                crate::logging::diag_transition(
                    "exact_call_preflight",
                    "pending",
                    safe_exact_queue_code(&error),
                );
                continue;
            }
        };
        crate::logging::diag_transition(
            "exact_call_preflight",
            "ok",
            "EXACT_CALL_PREFLIGHT_VERIFIED",
        );
        if res.needs_confirmation() {
            pending_action = json!({"reservationId":id,"tool":proposal["tool"],"arguments":proposal["args"],"argsDigest":proposal["args_digest"],"policyDigest":proposal["policy_digest"],"deadline":proposal["deadline"]});
        } else {
            execution =
                execute_exact_call(app.clone(), &current, &client, &origin, res, proof, true, false).await?;
        }
        break;
    }
    // Never extend the legacy list_processes proof to the expanded toolset or
    // expose raw arguments/identity details to the renderer.
    let status = if !pending_action.is_null() {
        "AWAITING_LOCAL_ACTION"
    } else if execution["status"] == "COMPLETED" {
        if execution["effect_verified"]==false {if execution["effect_kind"]=="signal" {"EXACT_SIGNAL_UNVERIFIABLE"} else {"EXACT_EFFECT_UNVERIFIABLE"}}
        else if execution["effect_kind"]=="signal" {"EXACT_SIGNAL_COMPLETED"}
        else if execution["effect_kind"]=="read" {"EXACT_READ_COMPLETED"}
        else {"EXACT_EFFECT_COMPLETED"}
    } else if execution["status"] == "FAILED" {
        "EXACT_CALL_FAILED"
    } else if invalid_count > 0 {
        "EXACT_PRECHECK_BLOCKED"
    } else if toolset_confirmed {
        "EXACT_TOOLSET_CONFIRMED"
    } else {
        "EXACT_PRECHECK_PENDING"
    };
    Ok(
        json!({"status":status,"pendingToolsets":toolsets.len(),"firstToolsetPolicyCount":tool_count,"toolsetConfirmed":toolset_confirmed,"pendingCalls":calls.len(),"invalidPreflights":invalid_count,"pendingAction":pending_action,"execution":execution,"expandedExecutionReady":false}),
    )
}

async fn consume_scoped_queue(auth: &Value) -> Result<(), String> {
    let token = auth
        .get("token")
        .and_then(Value::as_str)
        .ok_or("DEVICE_TOKEN_MISSING")?;
    let device = auth
        .get("device_id")
        .and_then(Value::as_str)
        .ok_or("DEVICE_ID_MISSING")?;
    let owner = auth
        .get("owner_user_id")
        .and_then(Value::as_str)
        .filter(|id| valid_queue_uuid(id))
        .ok_or("DEVICE_OWNER_PROOF_UNAVAILABLE")?;
    if !valid_queue_uuid(device) || !crate::managed_motor_tauri::managed_queue_ready() {
        return Err("MOTOR_RPC_NOT_READY".into());
    }
    let origin = checked_mcp_origin().await?;
    if origin != MCP_ORIGIN {
        return Err("MCP_AUTHORITY_UNVERIFIED".into());
    }
    let client = mcp_client_for(&origin)?;
    let response = client
        .get(format!("{origin}/device/calls/pending"))
        .bearer_auth(token)
        .send()
        .await
        .map_err(|_| "REMOTE_QUEUE_REQUEST_UNAVAILABLE")?;
    if !response.status().is_success() {
        return Err("REMOTE_QUEUE_NOT_READY".into());
    }
    let value: Value = response
        .json()
        .await
        .map_err(|_| "REMOTE_QUEUE_RESPONSE_INVALID")?;
    let calls = value
        .get("calls")
        .and_then(Value::as_array)
        .ok_or("REMOTE_QUEUE_RESPONSE_INVALID")?;
    if calls.is_empty() {
        return Ok(());
    }
    if calls.len() != 1 {
        return Err("REMOTE_QUEUE_RESPONSE_INVALID".into());
    }
    let call = &calls[0];
    let now_ms = std::time::SystemTime::now()
        .duration_since(std::time::UNIX_EPOCH)
        .map_err(|_| "REMOTE_QUEUE_CLOCK_INVALID")?
        .as_millis()
        .min(u64::MAX as u128) as u64;
    if !validate_queue_claim(call, device, now_ms) {
        return Err("REMOTE_QUEUE_CLAIM_INVALID".into());
    }
    let call_id = call["id"].as_str().ok_or("REMOTE_QUEUE_CLAIM_INVALID")?;
    let claim_id = call["claim_id"]
        .as_str()
        .ok_or("REMOTE_QUEUE_CLAIM_INVALID")?;
    // The server already claimed the UUID atomically; never execute an uncertain claim again.
    // A new claimed read supersedes prior proof until its result is acknowledged.
    clear_last_remote_read();
    let deadline = call["timeout_epoch_ms"]
        .as_u64()
        .ok_or("REMOTE_QUEUE_CLAIM_INVALID")?;
    let identity = (
        owner.to_owned(),
        device.to_owned(),
        call_id.to_owned(),
        claim_id.to_owned(),
    );
    let result = tauri::async_runtime::spawn_blocking(move || {
        crate::managed_motor_tauri::managed_legacy_queue_rpc(
            &identity.0,
            &identity.1,
            &identity.2,
            &identity.3,
            deadline,
        )
    })
    .await
    .map_err(|_| "MOTOR_RPC_TASK_FAILED");
    let (terminal, completed_incarnation) = match result {
        Ok(Ok((value, incarnation))) if successful_process_read(&value) => (
            json!({"claim_id":claim_id,"status":"completed","result":value}),
            Some(incarnation),
        ),
        _ => (json!({"claim_id":claim_id,"status":"failed"}), None),
    };
    let route = format!("/calls/{call_id}/result");
    // Retry only the exact terminal response; no re-execution.
    for _ in 0..2 {
        if device_post(&route, &terminal, Some(token))
            .await
            .is_ok_and(|ack| ack.get("ok").and_then(Value::as_bool) == Some(true))
        {
            if let Some(incarnation) = completed_incarnation {
                // A child can stop while HTTP is in flight. Do not resurrect proof
                // for that incarnation or mislabel a terminal failure as a read.
                if crate::managed_motor_tauri::managed_current_incarnation() == Some(incarnation) {
                    if let Ok(mut entry) = LAST_REMOTE_READ.lock() {
                        *entry = Some(LastRemoteReadReceipt {
                            owner: owner.to_owned(),
                            device: device.to_owned(),
                            incarnation,
                        });
                    }
                }
                crate::logging::diag("remote_executor", "ok", "TERMINAL_RECEIPT_ACCEPTED");
            } else {
                crate::logging::diag("remote_executor", "error", "TERMINAL_FAILURE_ACCEPTED");
            }
            return Ok(());
        }
    }
    Err("REMOTE_TERMINAL_RECEIPT_UNCERTAIN".into())
}
// The server's existing verified expiry is advisory for renewal timing only.
const DEVICE_REFRESH_LEAD_MS: u64 = 30_000;
fn device_refresh_due(auth: &Value, now_ms: u64) -> bool {
    crate::remote_tool_policy::deadline_ms(auth, "token_expires_at")
        .is_ok_and(|expiry| expiry <= now_ms.saturating_add(DEVICE_REFRESH_LEAD_MS))
}

#[cfg(test)]
#[test]
fn proactive_device_refresh_uses_verified_utc_expiry_only() {
    let now = 1_000_000;
    for (expiry, due) in [
        ("1970-01-01T00:16:40Z", true),
        ("1970-01-01T00:17:10+00:00", true),
        ("1970-01-01T00:17:10.001Z", false),
        ("1970-01-01T00:17:30Z", false),
        ("1970-01-01T00:00:01Z", true),
        ("invalid", false),
        ("1970-02-30T00:16:40Z", false),
    ] {
        assert_eq!(
            device_refresh_due(&json!({"token_expires_at": expiry}), now),
            due
        );
    }
    assert!(!device_refresh_due(&json!({}), now));
    assert!(!device_refresh_due(
        &json!({"token_expires_at": 1000000}),
        now
    ));
}
async fn rotate_native_device(
    auth: &mut Value,
    expected_owner: &str,
    persist_new: bool,
) -> Result<(), String> {
    let refresh = auth
        .get("refresh_token")
        .and_then(Value::as_str)
        .ok_or("DEVICE_REFRESH_MISSING")?;
    let new_auth = device_post(
        "/token/refresh",
        &json!({"expected_owner_user_id": expected_owner, "device_id":auth["device_id"]}),
        Some(refresh),
    )
    .await?;
    validate_native_heartbeat(auth, &new_auth)?;
    let old_id = auth.get("device_id").and_then(Value::as_str);
    if new_auth.get("device_id").and_then(Value::as_str) != old_id {
        return Err("DEVICE_REFRESH_ID_MISMATCH".into());
    }
    let new_token = new_auth
        .get("token")
        .and_then(Value::as_str)
        .filter(|v| !v.is_empty())
        .ok_or("DEVICE_REFRESH_INVALID")?;
    let new_refresh = new_auth
        .get("refresh_token")
        .and_then(Value::as_str)
        .filter(|v| !v.is_empty())
        .ok_or("DEVICE_REFRESH_INVALID")?;
    auth["token"] = json!(new_token);
    auth["refresh_token"] = json!(new_refresh);
    auth["token_expires_at"] = new_auth["token_expires_at"].clone();
    // Rotation invalidates both previous credentials; preserve the verified replacement.
    if persist_new {
        if let Some(pending) = PENDING_REMOTE_PAIR
            .lock()
            .map_err(|_| "PAIRING_LOCK_FAILED")?
            .as_mut()
        {
            pending.collected_auth = Some(auth.clone());
        }
    } else {
        save_device_auth(auth)?;
    }

    Ok(())
}

async fn verify_native_device(mut auth: Value, persist_new: bool) -> Result<Value, String> {
    if logout_is_pending(&auth) {
        return Err("LOGOUT_REVOKE_PENDING".into());
    }
    auth.get("token")
        .and_then(Value::as_str)
        .ok_or("DEVICE_TOKEN_MISSING")?;
    let expected_owner = auth
        .get("owner_user_id")
        .and_then(Value::as_str)
        .filter(|id| !id.is_empty())
        .ok_or("DEVICE_OWNER_PROOF_UNAVAILABLE")?
        .to_owned();
    let queue_ready = !persist_new
        && crate::managed_motor_tauri::managed_queue_ready()
        && native_queue_supported().await;
    let mut body = json!({"expected_owner_user_id": expected_owner, "device_id": auth["device_id"], "capabilities": {
        "runtime": "tauri-rust",
        "halo_glow": true,
        "remote_execution": "not_verified",
        "motor_handshake_verified": queue_ready, "tools_list_verified": queue_ready,
        "queue_consumer_ready": queue_ready, "granted_tool": "list_processes"
    }});
    // A legacy device/session or an unpinned/unverified channel cannot
    // advertise an exact registry. The prior server-authenticated session ID
    // is only corroborated again by the next successful heartbeat.
    if queue_ready {
        if let Some(session_id) = auth["native_session_id"]
            .as_str()
            .filter(|s| valid_queue_uuid(s))
        {
            if let Ok(Ok(Some(snapshot))) = tauri::async_runtime::spawn_blocking(
                crate::managed_motor_tauri::managed_exact_snapshot,
            )
            .await
            {
                if let Ok(mut registry) =
                    crate::remote_tool_policy::native_registry(&snapshot, session_id)
                {
                    let now = std::time::SystemTime::now()
                        .duration_since(std::time::UNIX_EPOCH)
                        .ok()
                        .map(|t| t.as_millis().min(u64::MAX as u128) as u64);
                    if now.is_some_and(|t| {
                        crate::remote_tool_policy::attach_local_proofs(&mut registry, &auth, t)
                            .is_ok()
                    }) {
                        body["capabilities"]["exact_native"] = registry;
                    }
                }
            }
        }
    }
    let mut refreshed = false;
    // The caller already serializes native pairing and queue access. Renew
    // once before the request when the current server-issued token is about
    // to expire; keep the 401 fallback for missing/old expiry or clock skew.
    let now = std::time::SystemTime::now()
        .duration_since(std::time::UNIX_EPOCH)
        .ok()
        .and_then(|t| u64::try_from(t.as_millis()).ok());
    if !persist_new && now.is_some_and(|t| device_refresh_due(&auth, t)) {
        crate::logging::diag_transition("mcp_heartbeat_auth", "pending", "TOKEN_REFRESH_DUE");
        rotate_native_device(&mut auth, &expected_owner, persist_new).await?;
        refreshed = true;
    }
    let token = auth["token"].as_str().ok_or("DEVICE_TOKEN_MISSING")?;
    let first = device_post("/heartbeat", &body, Some(token)).await;
    let result = match first {
        Ok(value) => value,
        Err(error) if !refreshed && error == "MCP_DEVICE_HTTP_401" => {
            crate::logging::diag_transition(
                "mcp_heartbeat_auth",
                "pending",
                "TOKEN_REFRESH_REQUIRED",
            );
            rotate_native_device(&mut auth, &expected_owner, persist_new).await?;
            refreshed = true;
            let token = auth["token"].as_str().ok_or("DEVICE_TOKEN_MISSING")?;
            device_post("/heartbeat", &body, Some(token)).await?
        }
        Err(error) => return Err(error),
    };
    validate_native_heartbeat(&auth, &result)?;
    let mut native_session_changed = false;
    if let Some(session_id) = result
        .get("native_session_id")
        .and_then(Value::as_str)
        .filter(|s| valid_queue_uuid(s))
    {
        if auth["native_session_id"]
            .as_str()
            .is_some_and(|old| old != session_id)
        {
            // Do not carry an old exact grant across a server-bound session
            // change. The native device remains paired, but exact authority
            // must be recovered through an explicit authenticated toolset.
            auth.as_object_mut()
                .ok_or("DEVICE_AUTH_INVALID")?
                .remove("exact_toolsets");
            auth.as_object_mut()
                .ok_or("DEVICE_AUTH_INVALID")?
                .remove("exact_pending_toolset");
        }
        if auth["native_session_id"].as_str() != Some(session_id) {
            auth["native_session_id"] = json!(session_id);
            native_session_changed = true;
        }
    } else if auth.get("native_session_id").is_some() {
        auth.as_object_mut()
            .ok_or("DEVICE_AUTH_INVALID")?
            .remove("native_session_id");
        auth.as_object_mut()
            .ok_or("DEVICE_AUTH_INVALID")?
            .remove("exact_toolsets");
        auth.as_object_mut()
            .ok_or("DEVICE_AUTH_INVALID")?
            .remove("exact_pending_toolset");
        native_session_changed = true;
    }
    if persist_new || refreshed || native_session_changed {
        save_device_auth(&auth)?;
    }
    Ok(
        json!({"state":"PAIRED_VERIFIED","deviceId":auth["device_id"],"ownerUserId":expected_owner,
        "bindingStored":true,"bindingMode":auth.get("binding_mode").and_then(Value::as_str).unwrap_or("unconfirmed"),
        "heartbeatVerified":true,"queueReady":result.get("queue_ready").and_then(Value::as_bool)==Some(true),"engine":"PENDING_EXECUTION_PROOF"}),
    )
}

/// !RASTRO: resolver status de pareamento sem inventar confirmacao.
/// CONTRATO: dono autenticado; pending requer consentimento; approved salva DPAPI;
/// so heartbeat confirmado gera PAIRED_VERIFIED, nunca prova motor remoto.
/// EFEITO: pode renovar o token do dispositivo e limpar pending verificado.
#[tauri::command]
pub(crate) async fn remote_pairing_status(window: tauri::WebviewWindow) -> Result<Value, String> {
    let result = remote_pairing_status_impl(window).await;
    let (state, code) = match &result {
        Ok(value) => match value.get("state").and_then(Value::as_str) {
            Some("UNPAIRED") => ("unpaired", "NO_DEVICE_AUTH"),
            Some("WAITING_OWNER_CONSENT") => ("pending", "OWNER_CONSENT_WAIT"),
            Some("PAIRED_VERIFIED") => ("ok", "DEVICE_HEARTBEAT_VERIFIED"),
            Some("LOCAL_TOKEN_UNVERIFIED") => ("error", "LOCAL_TOKEN_UNVERIFIED"),
            Some("LOGOUT_REVOKE_PENDING") => ("pending", "LOGOUT_REVOKE_PENDING"),
            Some("DEVICE_REPAIR_REQUIRED") => ("pending", "DEVICE_REPAIR_REQUIRED"),
            Some("TOKEN_COLLECTED_HEARTBEAT_PENDING") => ("pending", "DEVICE_HEARTBEAT_PENDING"),
            Some("PAIRING_EXPIRED") => ("error", "PAIRING_EXPIRED"),
            Some("PAIRING_DENIED") => ("error", "PAIRING_DENIED"),
            Some("DEV_PAIR_TEST_IDLE") => ("unpaired", "DEV_PAIR_TEST_IDLE"),
            Some("DEV_PAIR_TEST_READY") => ("pending", "DEV_PAIR_TEST_READY"),
            Some("DEV_PAIR_TEST_RUNNING") => ("pending", "DEV_PAIR_TEST_RUNNING"),
            Some("DEV_PAIR_TEST_PASSED") => ("ok", "DEV_PAIR_TEST_PASSED"),
            Some("DEV_PAIR_TEST_FAILED") => ("error", "DEV_PAIR_TEST_FAILED"),
            _ => ("pending", "PAIRING_STATE_OTHER"),
        },
        Err(error) => ("error", safe_action_failure(error)),
    };
    crate::logging::diag_transition("pairing", state, code);
    result
}

async fn remote_pairing_status_impl(window: tauri::WebviewWindow) -> Result<Value, String> {
    require_control_window(&window)?;
    let _pairing_guard = PAIRING_FLOW_LOCK.lock().await;
    let owner = native_owner(&window)?;
    let owner_id = owner.pointer("/user/id").and_then(Value::as_str);
    #[cfg(debug_assertions)]
    if crate::platform::dev_preview_root().is_some() {
        if !local_dev_auth_enabled()? && !official_pairing_in_preview()? {
            return crate::dev_pairing::status(owner_id.ok_or("SUPABASE_SESSION_INVALID")?);
        }
    }
    let stored_auth = load_device_auth()?;
    if let Some(ref saved) = stored_auth {
        if logout_is_pending(saved) {
            if saved.get("owner_user_id").and_then(Value::as_str) != owner_id {
                return Err("DEVICE_BELONGS_TO_ANOTHER_ACCOUNT".into());
            }
            return Ok(
                json!({"state":"LOGOUT_REVOKE_PENDING","bindingStored":true,"heartbeatVerified":false,"queueReady":false,"engine":"PENDING"}),
            );
        }
    }
    // Liberar o MutexGuard antes de qualquer await (Tauri exige Future: Send).
    let pending_pair = {
        PENDING_REMOTE_PAIR
            .lock()
            .map_err(|_| "PAIRING_LOCK_FAILED")?
            .clone()
    };
    if let Some(mut pending) = pending_pair {
        if Some(pending.owner_user_id.as_str()) != owner_id {
            return Err("PAIRING_BELONGS_TO_ANOTHER_ACCOUNT".into());
        }
        if let Some(auth) = pending.collected_auth.clone() {
            return finish_collected_pair(auth).await;
        }
        let result = device_post("/pair/status",
            &json!({"id":pending.id,"secret":pending.secret,"expected_owner_user_id":pending.owner_user_id}), Some(native_pair_bearer(&owner)?)).await?;
        match result.get("status").and_then(Value::as_str) {
            Some("pending") => {
                return Ok(json!({"state":"WAITING_OWNER_CONSENT",
                "code":pending.code,"expiresAt":pending.expires_at}))
            }
            Some("approved") => {
                // Server compares the persisted owner before delivering the token.
                // Heartbeat independently confirms the same owner/device before DPAPI.
                if result.get("owner_binding").and_then(Value::as_str) != Some("matched") {
                    return Err("DEVICE_OWNER_PROOF_UNAVAILABLE".into());
                }
                let token = result.get("token").and_then(Value::as_str);
                let refresh = result.get("refresh_token").and_then(Value::as_str);
                let device_id = result.get("device_id").and_then(Value::as_str);
                if let (Some(token), Some(refresh), Some(device_id)) = (token, refresh, device_id) {
                    let mode = approved_binding_mode(pending.requested_persistent, &result)?;
                    let auth = json!({"token":token,"refresh_token":refresh,
                        "token_expires_at":result["token_expires_at"],
                        "device_id":device_id,"owner_user_id":owner_id,"binding_mode":mode});
                    pending.collected_auth = Some(auth.clone());
                    *PENDING_REMOTE_PAIR
                        .lock()
                        .map_err(|_| "PAIRING_LOCK_FAILED")? = Some(pending);
                    return finish_collected_pair(auth).await;
                }
                return Err("PAIRING_APPROVED_TOKEN_INCOMPLETE".into());
            }
            Some(status) => {
                *PENDING_REMOTE_PAIR
                    .lock()
                    .map_err(|_| "PAIRING_LOCK_FAILED")? = None;
                return Ok(json!({"state":format!("PAIRING_{}",status.to_uppercase())}));
            }
            None => return Err("PAIRING_RESPONSE_INVALID".into()),
        }
    }
    if let Some(auth) = stored_auth {
        return match verify_owned_device(auth, owner_id).await {
            Ok(mut result) => {
                if result.get("queueReady").and_then(Value::as_bool) == Some(true) {
                    if let Some(current) = load_device_auth()? {
                        let legacy_ok = match consume_scoped_queue(&current).await {
                            Ok(()) => {
                                crate::logging::diag_transition(
                                    "legacy_queue",
                                    "ok",
                                    "LEGACY_QUEUE_CHECKED",
                                );
                                true
                            }
                            Err(error) => {
                                crate::logging::diag_transition(
                                    "legacy_queue",
                                    "pending",
                                    safe_exact_queue_code(&error),
                                );
                                false
                            }
                        };
                        let exact_ok = match inspect_exact_queue(tauri::Manager::app_handle(&window).clone(), &current).await {
                            Ok(exact) => {
                                result["exactToolset"] = exact;
                                crate::logging::diag_transition(
                                    "exact_queue",
                                    "ok",
                                    "EXACT_QUEUE_CHECKED",
                                );
                                true
                            }
                            Err(error) => {
                                crate::logging::diag_transition(
                                    "exact_queue",
                                    "pending",
                                    safe_exact_queue_code(&error),
                                );
                                result["exactToolset"] = json!({"status":if current.get("exact_pending_toolset").is_some(){"EXACT_CONFIRM_UNCERTAIN"}else{"EXACT_PROTOCOL_UNAVAILABLE"},"expandedExecutionReady":false});
                                false
                            }
                        };
                        if !legacy_ok && !exact_ok {
                            result["queueReady"] = json!(false);
                        }
                    } else {
                        result["queueReady"] = json!(false);
                    }
                }
                project_remote_read(&mut result);
                Ok(result)
            }
            Err(err) if err == DEVICE_REPAIR_REQUIRED => Ok(
                json!({"state":DEVICE_REPAIR_REQUIRED,"bindingStored":true,"heartbeatVerified":false,"queueReady":false,"engine":"PENDING"}),
            ),
            Err(err) if err == "LOGOUT_REVOKE_PENDING" => Ok(
                json!({"state":"LOGOUT_REVOKE_PENDING","bindingStored":true,"heartbeatVerified":false,"queueReady":false,"engine":"PENDING"}),
            ),
            Err(err) if err == "DEVICE_BELONGS_TO_ANOTHER_ACCOUNT" => Err(err),
            Err(_) => Ok(
                json!({"state":"LOCAL_TOKEN_UNVERIFIED","bindingStored":true,"heartbeatVerified":false,"queueReady":false,"engine":"PENDING"}),
            ),
        };
    }
    Ok(json!({"state":"UNPAIRED","engine":"PENDING"}))
}

async fn finish_collected_pair(auth: Value) -> Result<Value, String> {
    clear_last_remote_read();
    // Caller holds PAIRING_FLOW_LOCK, so no concurrent collection or repair.
    match verify_native_device(auth, true).await {
        Ok(value) => {
            *PENDING_REMOTE_PAIR
                .lock()
                .map_err(|_| "PAIRING_LOCK_FAILED")? = None;
            Ok(value)
        }
        Err(err) if err == DEVICE_REPAIR_REQUIRED => {
            *PENDING_REMOTE_PAIR
                .lock()
                .map_err(|_| "PAIRING_LOCK_FAILED")? = None;
            Ok(json!({"state":DEVICE_REPAIR_REQUIRED,"engine":"PENDING"}))
        }
        Err(err) if err == "DEVICE_BELONGS_TO_ANOTHER_ACCOUNT" => {
            *PENDING_REMOTE_PAIR
                .lock()
                .map_err(|_| "PAIRING_LOCK_FAILED")? = None;
            Err(err)
        }
        // Transient failure: keep the once-delivered candidate only in memory.
        Err(_) => Ok(json!({"state":"TOKEN_COLLECTED_HEARTBEAT_PENDING","engine":"PENDING"})),
    }
}

async fn verify_owned_device(auth: Value, owner_id: Option<&str>) -> Result<Value, String> {
    if owner_id.is_none() || auth.get("owner_user_id").and_then(Value::as_str) != owner_id {
        return Err("DEVICE_BELONGS_TO_ANOTHER_ACCOUNT".into());
    }
    verify_native_device(auth, false).await
}

/// !RASTRO: iniciar desafio do MESMO dispositivo, idempotente enquanto pending.
/// POR_QUE: mostrar codigo ao dono sem criar um pareamento paralelo.
/// INVARIANTE: login necessario e nenhuma operacao remota concedida ao iniciar.
#[tauri::command]
pub(crate) async fn start_remote_pairing(window: tauri::WebviewWindow) -> Result<Value, String> {
    crate::logging::diag("pairing_start", "start", "REQUESTED");
    require_control_window(&window)?;
    let _pairing_guard = PAIRING_FLOW_LOCK.lock().await;
    let owner = native_owner(&window)?;
    let owner_id = owner.pointer("/user/id").and_then(Value::as_str);
    #[cfg(debug_assertions)]
    if crate::platform::dev_preview_root().is_some() {
        if !local_dev_auth_enabled()? && !official_pairing_in_preview()? {
            return crate::dev_pairing::prepare(owner_id.ok_or("SUPABASE_SESSION_INVALID")?);
        }
    }
    let stored_auth = load_device_auth()?;
    if let Some(ref saved) = stored_auth {
        if logout_is_pending(saved) {
            if saved.get("owner_user_id").and_then(Value::as_str) != owner_id {
                return Err("DEVICE_BELONGS_TO_ANOTHER_ACCOUNT".into());
            }
            return Ok(
                json!({"state":"LOGOUT_REVOKE_PENDING","bindingStored":true,"heartbeatVerified":false,"queueReady":false,"engine":"PENDING"}),
            );
        }
    }
    // Serializar cliques: nunca abrir dois desafios para o mesmo dispositivo.
    static START_LOCK: std::sync::LazyLock<tauri::async_runtime::Mutex<()>> =
        std::sync::LazyLock::new(|| tauri::async_runtime::Mutex::new(()));
    let _start_guard = START_LOCK.lock().await;
    let pending_pair = {
        PENDING_REMOTE_PAIR
            .lock()
            .map_err(|_| "PAIRING_LOCK_FAILED")?
            .clone()
    };
    if let Some(p) = pending_pair {
        if Some(p.owner_user_id.as_str()) != owner_id {
            return Err("PAIRING_BELONGS_TO_ANOTHER_ACCOUNT".into());
        }
        if let Some(auth) = p.collected_auth.clone() {
            return finish_collected_pair(auth).await;
        }
        return Ok(json!({"state":"WAITING_OWNER_CONSENT","code":p.code,"expiresAt":p.expires_at}));
    }
    if let Some(auth) = stored_auth {
        match verify_owned_device(auth, owner_id).await {
            Ok(result) => return Ok(result),
            Err(err) if err == DEVICE_REPAIR_REQUIRED => {
                crate::logging::diag("pairing_start", "pending", "REPAIR_CONFIRMED_BY_MCP");
                // O desafio novo não apaga o vínculo antigo: só a aprovação o substitui.
            }
            Err(err) => return Err(err),
        }
    }
    let result = device_post(
        "/pair/start",
        &json!({
            "device_name":std::env::var("COMPUTERNAME").unwrap_or_else(|_| "SEGREDO".into()),
            "executor":"remote-bridge","surface":"tauri-windows-tray"
        }),
        Some(native_pair_bearer(&owner)?),
    )
    .await?;
    if result.get("ok").and_then(Value::as_bool) != Some(true) {
        return Err("PAIRING_START_REJECTED".into());
    }
    let p = PendingRemotePair {
        owner_user_id: owner_id.ok_or("SUPABASE_SESSION_INVALID")?.to_owned(),
        id: result
            .get("pair_id")
            .and_then(Value::as_str)
            .ok_or("PAIRING_ID_MISSING")?
            .to_owned(),
        secret: result
            .get("pair_secret")
            .and_then(Value::as_str)
            .ok_or("PAIRING_SECRET_MISSING")?
            .to_owned(),
        code: result
            .get("code")
            .and_then(Value::as_str)
            .ok_or("PAIRING_CODE_MISSING")?
            .to_owned(),
        expires_at: result
            .get("expires_at")
            .and_then(Value::as_str)
            .ok_or("PAIRING_EXPIRY_MISSING")?
            .to_owned(),
        collected_auth: None,
        requested_persistent: None,
    };
    *PENDING_REMOTE_PAIR
        .lock()
        .map_err(|_| "PAIRING_LOCK_FAILED")? = Some(p.clone());
    crate::logging::diag("pairing_start", "ok", "CHALLENGE_CREATED");
    // Keep the existing explicit confirmation button; no automatic approval.
    Ok(json!({"state":"WAITING_OWNER_CONSENT","code":p.code,"expiresAt":p.expires_at}))
}

/// !RASTRO: concluir a aprovacao do dono em desafio autenticado.
/// POR_QUE: parear sem senha extra mas nunca sem autorizacao explicita.
/// INVARIANTES: validar origin, nonce, codigo e pair_id; nao seguir redirect
/// arbitrario nem confundir conta Supabase com acesso ao motor remoto.
// Only fixed codes or a fixed HTTP prefix plus a real status can reach the log.
fn safe_action_failure(code: &str) -> &str {
    match code {
        "AUTH_VAULT_FORBIDDEN_FOR_WINDOW"
        | "SUPABASE_SESSION_REQUIRED"
        | "SUPABASE_SESSION_INVALID"
        | "SUPABASE_ACCESS_TOKEN_MISSING"
        | "MCP_URL_INVALID"
        | "MCP_HTTP_CLIENT_UNAVAILABLE"
        | "PAIRING_LOCK_FAILED"
        | "PAIRING_NOT_PENDING"
        | "PAIRING_BELONGS_TO_ANOTHER_ACCOUNT"
        | "PAIRING_START_REJECTED"
        | "PAIRING_ID_MISSING"
        | "PAIRING_SECRET_MISSING"
        | "PAIRING_CODE_MISSING"
        | "PAIRING_EXPIRY_MISSING"
        | "PAIRING_CHALLENGE_UNAVAILABLE"
        | "PAIRING_CHALLENGE_LOCATION_MISSING"
        | "PAIRING_REDIRECT_INVALID"
        | "PAIRING_CHALLENGE_ORIGIN_MISMATCH"
        | "PAIRING_NONCE_MISSING"
        | "PAIRING_CHALLENGE_ID_MISMATCH"
        | "PAIRING_OWNER_APPROVAL_UNAVAILABLE"
        | "PAIRING_APPROVAL_REDIRECT_MISSING"
        | "PAIRING_APPROVAL_REDIRECT_INVALID"
        | "PAIRING_OWNER_APPROVAL_UNVERIFIED"
        | "DEVICE_BELONGS_TO_ANOTHER_ACCOUNT"
        | "DEV_PAIRING_ENV_NOT_READY"
        | "DEV_MCP_HEALTH_UNVERIFIED"
        | "DEV_PAIR_TEST_DISABLED"
        | "DEV_PAIR_TEST_ENGINE_UNAVAILABLE"
        | "DEVICE_HEARTBEAT_UNVERIFIED"
        | "DEVICE_OWNER_PROOF_UNAVAILABLE"
        | "DEVICE_REPAIR_REQUIRED"
        | "PAIRING_BROWSER_LAUNCH_FAILED"
        | "PAREAMENTO_REQUER_TAURI_E_COFRE_NATIVO"
        | "AUTORIZACAO_REQUER_TAURI_E_COFRE_NATIVO"
        | "MOTOR_REMOTO_AINDA_NAO_VINCULADO"
        | "INVALID_REFRESH_SESSION"
        | "MISSING_SESSION"
        | "VAULT_NOT_READY"
        | "EXACT_CALL_FAILED"
        | "EXACT_CALL_UNCERTAIN"
        | "EXACT_CONFIRM_UNCERTAIN"
        | "NATIVE_CONFIRMATION_MISMATCH"
        | "NATIVE_PREFLIGHT_DENIED"
        | "LOCAL_EFFECT_APPROVAL_REQUIRED"
        | "SIGNUP_NAME_INVALID"
        | "SIGNUP_PASSWORD_TOO_SHORT"
        | "SUPABASE_AUTH_TIMEOUT"
        | "SUPABASE_AUTH_NETWORK_UNAVAILABLE"
        | "SUPABASE_AUTH_NATIVE_UNAVAILABLE"
        | "SUPABASE_AUTH_CLIENT_UNAVAILABLE"
        | "SUPABASE_AUTH_INVALID_RESPONSE"
        | "SUPABASE_AUTH_CONFIG_INVALID"
        | "SUPABASE_AUTH_ORIGIN_INVALID"
        | "SUPABASE_AUTH_PUBLIC_KEY_MISSING"
        | "MCP_DEVICE_REQUEST_UNAVAILABLE"
        | "MCP_DEVICE_INVALID_JSON"
        | "PAIRING_RESPONSE_INVALID"
        | "PAIRING_APPROVED_TOKEN_INCOMPLETE"
        | "COCKPIT_BROWSER_LAUNCH_FAILED"
        | "COCKPIT_BROWSER_WINDOWS_ONLY"
        | "SESSION_DPAPI_DECRYPT_FAILED"
        | "SESSION_DPAPI_WRITE_FAILED"
        | "SESSION_CLEAR_FAILED"
        | "SESSION_DPAPI_ENCRYPT_FAILED"
        | "SESSION_CORRUPT"
        | "SESSION_READ_FAILED"
        | "SESSION_WRITE_FAILED"
        | "SESSION_DIRECTORY_UNAVAILABLE"
        | "SESSION_PATH_INVALID"
        | "SESSION_ATOMIC_RENAME_FAILED"
        | "SESSION_ATOMIC_REPLACE_FAILED"
        | "SESSION_TOO_LARGE"
        | "SESSION_SERIALIZATION_FAILED"
        | "INVALID_SUPABASE_SESSION"
        | "WINDOWS_DPAPI_EMPTY"
        | "WINDOWS_DPAPI_REQUIRED"
        | "WINDOWS_DPAPI_UNAVAILABLE"
        | "CASA_COMMANDER_UNAVAILABLE"
        | "CASA_COMMANDER_INVALID_JSON"
        | "JS_UNCAUGHT_ERROR"
        | "JS_UNHANDLED_REJECTION"
        | "REACT_RENDER_ERROR"
        | "REACT_RECOVERABLE_ERROR"
        | "WINDOW_CONTROL_FAILED" => code,
        "invalid_credentials" => "INVALID_CREDENTIALS",
        "email_not_confirmed" => "EMAIL_NOT_CONFIRMED",
        "email_exists" | "user_already_exists" => "ACCOUNT_ALREADY_EXISTS",
        "signup_disabled" => "SIGNUP_DISABLED",
        "weak_password" => "WEAK_PASSWORD",
        "over_email_send_rate_limit" | "over_request_rate_limit" => "AUTH_RATE_LIMIT",
        "refresh_token_not_found" | "refresh_token_already_used" => "REFRESH_TOKEN_REJECTED",
        _ if [
            "PAIRING_CHALLENGE_HTTP_",
            "PAIRING_OWNER_APPROVAL_HTTP_",
            "MCP_DEVICE_HTTP_",
            "CASA_COMMANDER_HTTP_",
        ]
        .iter()
        .any(|prefix| {
            code.strip_prefix(*prefix).is_some_and(|status| {
                status.len() == 3
                    && status.bytes().all(|b| b.is_ascii_digit())
                    && status
                        .parse::<u16>()
                        .is_ok_and(|n| (100..=599).contains(&n))
            })
        }) =>
        {
            code
        }
        _ if safe_exact_queue_code(code) != "EXACT_QUEUE_UNCLASSIFIED" => {
            safe_exact_queue_code(code)
        }
        _ => "ACTION_FAILURE_UNCLASSIFIED",
    }
}

#[tauri::command]
pub(crate) fn record_remote_diagnostic(
    window: tauri::WebviewWindow,
    action: &str,
    state: &str,
    code: &str,
    trace_id: Option<String>,
) -> Result<Option<String>, String> {
    require_control_window(&window)?;
    let safe_code = write_remote_diagnostic(action, state, code)?;
    if (action, state, code) == ("realtime-probe", "ok", "EVENT_RECEIVED") {
        crate::notify(
            tauri::Manager::app_handle(&window),
            "Notificação de teste recebida. Nenhum atendimento foi iniciado.",
        );
    }
    if let (Some(trace), Some(error_code)) = (
        trace_id.as_deref().filter(|id| valid_support_trace(id)),
        safe_code.as_deref(),
    ) {
        log::warn!("AGENT_DIAG component=agente-remoto stage=ui_action action={action} state=error code={error_code} trace_id={trace} reference=CD-{trace}");
    }
    Ok(safe_code)
}

fn valid_support_trace(value: &str) -> bool {
    value.len() == 32
        && value
            .bytes()
            .all(|b| b.is_ascii_digit() || (b'a'..=b'f').contains(&b))
}

// No free-form text, session identifiers, topic or payload crosses the log boundary.
fn broadcast_diagnostic(
    action: &str,
    state: &str,
    code: &str,
) -> Option<(&'static str, &'static str, &'static str)> {
    match (action, state, code) {
        ("realtime", "pending", "CONNECTING") => Some(("realtime", "pending", "CONNECTING")),
        ("realtime", "ok", "SUBSCRIBED") => Some(("realtime", "ok", "SUBSCRIBED")),
        ("realtime", "error", "CHANNEL_ERROR") => Some(("realtime", "error", "CHANNEL_ERROR")),
        ("realtime", "error", "TIMED_OUT") => Some(("realtime", "error", "TIMED_OUT")),
        ("realtime", "pending", "CLOSED") => Some(("realtime", "pending", "CLOSED")),
        ("realtime", "error", "CONFIG_UNAVAILABLE") => {
            Some(("realtime", "error", "CONFIG_UNAVAILABLE"))
        }
        ("realtime", "error", "SESSION_UNAVAILABLE") => {
            Some(("realtime", "error", "SESSION_UNAVAILABLE"))
        }
        ("realtime", "error", "CHANNEL_UNAVAILABLE") => {
            Some(("realtime", "error", "CHANNEL_UNAVAILABLE"))
        }
        ("realtime-broadcast", "ok", "EVENT_RECEIVED") => {
            Some(("realtime_broadcast", "ok", "EVENT_RECEIVED"))
        }
        ("realtime-probe", "ok", "EVENT_RECEIVED") => {
            Some(("realtime_probe", "ok", "EVENT_RECEIVED"))
        }
        _ => None,
    }
}

fn write_remote_diagnostic(
    action: &str,
    state: &str,
    code: &str,
) -> Result<Option<String>, String> {
    if matches!(action, "realtime" | "realtime-broadcast" | "realtime-probe") {
        let (stage, safe_state, safe_code) =
            broadcast_diagnostic(action, state, code).ok_or("ACTION_DIAGNOSTIC_UNKNOWN")?;
        if stage == "realtime" {
            crate::logging::diag_transition(stage, safe_state, safe_code);
        } else {
            crate::logging::diag(stage, safe_state, safe_code);
        }
        // Never associate Broadcast diagnostics with user-supplied trace text.
        return Ok(None);
    }

    let stage = match action {
        "pair" => "pairing_start",
        "confirmar-codigo" => "pairing_approval",
        "confirmar-acao" => "exact_action_approval",
        "start" => "engine_start",
        "login" => "login",
        "signup" => "signup",
        "restore" => "session_restore",
        "logout" => "logout",
        "open-panel" => "open_panel",
        "refresh" => "manual_refresh",
        "monitor" => "status_monitor",
        "monitor-refresh" => "status_refresh",
        "vault-ipc" => "vault_ipc",
        "bridge-ipc" => "local_bridge_ipc",
        "network-ipc" => "remote_network_ipc",
        "pairing-ipc" => "pairing_ipc",
        "frontend" => "frontend",
        "window-listener" => "window_listener",
        "window-status" => "window_status",
        "window-minimize" => "window_minimize",
        "window-maximize" => "window_maximize",
        "window-hide" => "window_hide",
        "window-resize" => "window_resize",
        _ => return Err("ACTION_DIAGNOSTIC_UNKNOWN".into()),
    };
    let periodic = matches!(
        action,
        "monitor"
            | "monitor-refresh"
            | "vault-ipc"
            | "bridge-ipc"
            | "network-ipc"
            | "pairing-ipc"
            | "frontend"
            | "window-listener"
            | "window-status"
    );
    let state = match state {
        "start" if !periodic => "start",
        "ok" => "ok",
        "pending" => "pending",
        "error" => "error",
        _ => return Err("ACTION_DIAGNOSTIC_UNKNOWN".into()),
    };
    let safe_code = match (state, code) {
        ("error", _) => safe_action_failure(code),
        ("start", _) => "REQUESTED",
        ("pending", "SESSION_NOT_FOUND") => "SESSION_NOT_FOUND",
        ("pending", "STATUS_STALE") => "STATUS_STALE",
        ("pending", "WAITING_OWNER_CONSENT") => "WAITING_OWNER_CONSENT",
        ("pending", "AUTH_RESULT_PENDING") => "AUTH_RESULT_PENDING",
        ("pending", "LOCAL_TOKEN_UNVERIFIED") => "LOCAL_TOKEN_UNVERIFIED",
        ("ok", _) => "COMPLETED",
        _ => "WAITING",
    };
    if periodic {
        // Dynamic input passed through the allowlist above. De-dup per source, not globally.
        crate::logging::diag_transition(stage, state, safe_code);
    } else if state == "error" {
        log::warn!("AGENT_DIAG stage={stage} state={state} code={safe_code}");
    } else {
        log::info!("AGENT_DIAG stage={stage} state={state} code={safe_code}");
    }
    Ok((state == "error").then(|| safe_code.to_owned()))
}

#[cfg(test)]
#[test]
fn action_failure_log_accepts_only_fixed_codes_and_http_statuses() {
    assert_eq!(
        safe_action_failure("PAIRING_OWNER_APPROVAL_HTTP_403"),
        "PAIRING_OWNER_APPROVAL_HTTP_403"
    );
    assert_eq!(
        safe_action_failure("PAIRING_CHALLENGE_ORIGIN_MISMATCH"),
        "PAIRING_CHALLENGE_ORIGIN_MISMATCH"
    );
    assert_eq!(
        safe_action_failure("invalid_credentials"),
        "INVALID_CREDENTIALS"
    );
    assert!(valid_support_trace("0123456789abcdef0123456789abcdef"));
    assert!(!valid_support_trace("0123456789abcdef0123456789abcdef\n"));
    assert!(!valid_support_trace("0123456789abcdef0123456789abcdeX"));
    assert_eq!(
        safe_action_failure("JS_UNHANDLED_REJECTION"),
        "JS_UNHANDLED_REJECTION"
    );
    assert!(
        write_remote_diagnostic("arbitrary-action", "error", "JS_UNHANDLED_REJECTION").is_err()
    );
    assert!(write_remote_diagnostic("login", "arbitrary-state", "JS_UNHANDLED_REJECTION").is_err());
    assert_eq!(
        write_remote_diagnostic("login", "error", "invalid_credentials"),
        Ok(Some("INVALID_CREDENTIALS".into()))
    );
    for rejected in [
        "PAIRING_OWNER_APPROVAL_HTTP_999",
        "PAIRING_OWNER_APPROVAL_HTTP_401 secret",
        "PAIRING_CHALLENGE_HTTP_403\nBearer secret",
        "Bearer secret",
        "user@example.test",
    ] {
        assert_eq!(safe_action_failure(rejected), "ACTION_FAILURE_UNCLASSIFIED");
    }
}

#[tauri::command]
pub(crate) async fn approve_remote_pairing(
    window: tauri::WebviewWindow,
    trace_id: String,
    persistent_binding: Option<bool>,
) -> Result<Value, String> {
    require_control_window(&window)?;
    let _pairing_guard = PAIRING_FLOW_LOCK.lock().await;
    if !valid_support_trace(&trace_id) {
        return Err("ACTION_DIAGNOSTIC_UNKNOWN".into());
    }
    crate::logging::diag("pairing_approval", "start", "OWNER_APPROVAL_REQUESTED");
    let owner = native_owner(&window)?;
    #[cfg(debug_assertions)]
    if crate::platform::dev_preview_root().is_some() {
        if !local_dev_auth_enabled()? && !official_pairing_in_preview()? {
            return crate::dev_pairing::approve(
                owner
                    .pointer("/user/id")
                    .and_then(Value::as_str)
                    .ok_or("SUPABASE_SESSION_INVALID")?,
            );
        }
    }
    if load_device_auth()?.as_ref().is_some_and(logout_is_pending) {
        return Err("LOGOUT_REVOKE_PENDING".into());
    }
    let mut pending = PENDING_REMOTE_PAIR
        .lock()
        .map_err(|_| "PAIRING_LOCK_FAILED")?
        .clone()
        .ok_or("PAIRING_NOT_PENDING")?;
    if owner.pointer("/user/id").and_then(Value::as_str) != Some(pending.owner_user_id.as_str()) {
        return Err("PAIRING_BELONGS_TO_ANOTHER_ACCOUNT".into());
    }
    let persistent = persistent_binding == Some(true);
    if pending
        .requested_persistent
        .is_some_and(|previous| previous != persistent)
    {
        return Err("PAIRING_CONSENT_MODE_MISMATCH".into());
    }
    pending.requested_persistent = Some(persistent);
    // Record explicit choice before the network request; no lost response can
    // silently turn a lease into a persistent binding or vice versa.
    *PENDING_REMOTE_PAIR
        .lock()
        .map_err(|_| "PAIRING_LOCK_FAILED")? = Some(pending.clone());
    if let Some(auth) = pending.collected_auth.clone() {
        return finish_collected_pair(auth).await;
    }
    let result = device_post(
        "/pair/approve",
        &json!({
            "id": pending.id, "secret": pending.secret, "code": pending.code,
            "expected_owner_user_id": pending.owner_user_id,
            "binding_mode": if persistent { "persistent" } else { "lease" }
        }),
        Some(native_pair_bearer(&owner)?),
    )
    .await?;
    if result.get("ok").and_then(Value::as_bool) != Some(true)
        || result.get("owner_binding").and_then(Value::as_str) != Some("matched")
    {
        return Err("PAIRING_OWNER_APPROVAL_UNVERIFIED".into());
    }
    let token = result
        .get("token")
        .and_then(Value::as_str)
        .filter(|v| !v.is_empty())
        .ok_or("PAIRING_APPROVED_TOKEN_INCOMPLETE")?;
    let refresh = result
        .get("refresh_token")
        .and_then(Value::as_str)
        .filter(|v| !v.is_empty())
        .ok_or("PAIRING_APPROVED_TOKEN_INCOMPLETE")?;
    let device_id = result
        .get("device_id")
        .and_then(Value::as_str)
        .filter(|v| !v.is_empty())
        .ok_or("PAIRING_APPROVED_TOKEN_INCOMPLETE")?;
    let mode = approved_binding_mode(pending.requested_persistent, &result)?;
    let auth = json!({"token":token,"refresh_token":refresh,
        "token_expires_at":result["token_expires_at"],"device_id":device_id,
        "owner_user_id":pending.owner_user_id,"binding_mode":mode});
    pending.collected_auth = Some(auth.clone());
    *PENDING_REMOTE_PAIR
        .lock()
        .map_err(|_| "PAIRING_LOCK_FAILED")? = Some(pending);
    finish_collected_pair(auth).await
}

// Explicit sign-out is not the same as clearing an unremembered login.
// Stop new queue claims under the pairing lock before revoking. If the remote
// outcome is uncertain, keep only the encrypted revocation-pending credential
// and deny all queue execution; never report logout/revocation as complete.
#[tauri::command]
pub(crate) async fn logout_agent_and_revoke_device(
    window: tauri::WebviewWindow,
) -> Result<(), String> {
    require_control_window(&window)?;
    let _guard = PAIRING_FLOW_LOCK.lock().await;
    clear_last_remote_read();
    let stored = load_device_auth()?;
    let pending = {
        PENDING_REMOTE_PAIR
            .lock()
            .map_err(|_| "PAIRING_LOCK_FAILED")?
            .clone()
    };
    let collected = pending.as_ref().and_then(|p| p.collected_auth.clone());
    if stored.is_some() || collected.is_some() {
        let owner = native_owner(&window)?;
        let expected = owner
            .pointer("/user/id")
            .and_then(Value::as_str)
            .filter(|v| !v.is_empty())
            .ok_or("SUPABASE_SESSION_INVALID")?;
        if [stored.as_ref(), collected.as_ref()]
            .into_iter()
            .flatten()
            .any(|auth| auth.get("owner_user_id").and_then(Value::as_str) != Some(expected))
        {
            return Err("DEVICE_BELONGS_TO_ANOTHER_ACCOUNT".into());
        }
    }
    let mut auth = match (stored, collected) {
        (Some(a), Some(b)) if a["device_id"] != b["device_id"] => {
            // Never discard either credential or claim a completed logout; this
            // rare condition must be reconciled by the existing pairing flow.
            let mut a = a;
            a["logout_pending"] = json!(true);
            save_device_auth(&a)?;
            return Err("LOGOUT_PAIRING_CONFLICT".into());
        }
        (Some(a), _) | (_, Some(a)) => Some(a),
        (None, None) => None,
    };
    if let Some(ref mut auth) = auth {
        let owner = native_owner(&window)?;
        let expected = owner
            .pointer("/user/id")
            .and_then(Value::as_str)
            .filter(|v| !v.is_empty())
            .ok_or("SUPABASE_SESSION_INVALID")?
            .to_owned();
        if auth.get("owner_user_id").and_then(Value::as_str) != Some(expected.as_str()) {
            return Err("DEVICE_BELONGS_TO_ANOTHER_ACCOUNT".into());
        }
        let id = auth
            .get("device_id")
            .and_then(Value::as_str)
            .filter(|id| valid_queue_uuid(id))
            .ok_or("DEVICE_ID_MISSING")?
            .to_owned();
        auth["logout_pending"] = json!(true);
        save_device_auth(auth)?;
        if auth.get("logout_revoked").and_then(Value::as_bool) != Some(true) {
            let body = json!({"device_id":id,"expected_owner_user_id":expected});
            let token = auth
                .get("token")
                .and_then(Value::as_str)
                .ok_or("DEVICE_TOKEN_MISSING")?;
            let result = match device_post("/devices/self/revoke", &body, Some(token)).await {
                Ok(result) => result,
                Err(err) if err == "MCP_DEVICE_HTTP_401" => {
                    let refresh = auth
                        .get("refresh_token")
                        .and_then(Value::as_str)
                        .ok_or("DEVICE_REFRESH_MISSING")?;
                    let next = device_post("/token/refresh", &body, Some(refresh))
                        .await
                        .map_err(|_| "LOGOUT_REVOKE_PENDING")?;
                    validate_native_heartbeat(auth, &next)?;
                    let token = next
                        .get("token")
                        .and_then(Value::as_str)
                        .filter(|v| !v.is_empty())
                        .ok_or("DEVICE_REFRESH_INVALID")?
                        .to_owned();
                    let refresh = next
                        .get("refresh_token")
                        .and_then(Value::as_str)
                        .filter(|v| !v.is_empty())
                        .ok_or("DEVICE_REFRESH_INVALID")?
                        .to_owned();
                    auth["token"] = json!(token);
                    auth["refresh_token"] = json!(refresh);
                    auth["token_expires_at"] = next["token_expires_at"].clone();
                    save_device_auth(auth)?;
                    device_post("/devices/self/revoke", &body, Some(&token))
                        .await
                        .map_err(|_| "LOGOUT_REVOKE_PENDING")?
                }
                Err(_) => return Err("LOGOUT_REVOKE_PENDING".into()),
            };
            validate_native_heartbeat(auth, &result).map_err(|_| "LOGOUT_REVOKE_PENDING")?;
            auth["logout_revoked"] = json!(true);
            save_device_auth(auth)?;
        }
        // Remote acknowledgement is verified; no credential reaches the UI.
        let path = device_auth_file()?;
        if path.exists() {
            fs::remove_file(path).map_err(|_| "DEVICE_AUTH_CLEAR_FAILED")?;
        }
    }
    *PENDING_REMOTE_PAIR
        .lock()
        .map_err(|_| "PAIRING_LOCK_FAILED")? = None;
    clear_agent_session(window)?;
    crate::logging::diag("device_vault", "ok", "EXPLICIT_DEVICE_LOGOUT_COMPLETE");
    Ok(())
}

// Public Hermes gateway probe, reusing the existing restricted HTTPS client.
#[tauri::command]
pub(crate) async fn hermes_remote_gateway_status(
    window: tauri::WebviewWindow,
) -> Result<Value, String> {
    require_control_window(&window)?;
    const ORIGIN: &str = "https://api.centralldark.com";
    let response = mcp_client_for(ORIGIN)?
        .get(format!("{ORIGIN}/api/status"))
        .send()
        .await
        .map_err(|_| "HERMES_GATEWAY_UNREACHABLE")?;
    if !response.status().is_success() {
        return Err(format!(
            "HERMES_GATEWAY_HTTP_{}",
            response.status().as_u16()
        ));
    }
    let payload = response
        .json::<Value>()
        .await
        .map_err(|_| "HERMES_GATEWAY_INVALID_STATUS")?;
    let auth_required = payload
        .get("auth_required")
        .and_then(Value::as_bool)
        .ok_or("HERMES_GATEWAY_INVALID_STATUS")?;
    let native_pkce = payload
        .get("auth_flows")
        .and_then(Value::as_array)
        .map(|flows| {
            flows
                .iter()
                .any(|flow| flow.as_str() == Some("native_pkce"))
        })
        .unwrap_or(false);
    Ok(json!({"reachable": true, "authRequired": auth_required, "nativePkce": native_pkce}))
}

// CentralDark: query only the existing central MCP API. Local readiness comes from the owned motor IPC.
#[tauri::command]
pub(crate) async fn remote_network_status(window: tauri::WebviewWindow) -> Result<Value, String> {
    require_control_window(&window)?;

    let mcp = match mcp_client_for(MCP_ORIGIN)?
        .get(format!("{MCP_ORIGIN}/api/mcp-info"))
        .send()
        .await
    {
        Ok(response) if response.status().is_success() => match response.json::<Value>().await {
            Ok(payload) => json!({
                "reachable": payload.get("protocol").and_then(Value::as_str) == Some("centraldark-device-v1")
                    && payload.get("supabaseUrl").and_then(Value::as_str).is_some_and(is_official_origin),
                "pairingOnly": payload.get("pairingOnly").and_then(Value::as_bool).unwrap_or(true),
                "deviceQueue": payload.get("deviceQueue").and_then(Value::as_bool).unwrap_or(false),
            }),
            Err(_) => json!({"reachable": false, "diag":"HEALTH_INVALID_JSON"}),
        },
        Ok(response) => {
            json!({"reachable": false, "diag":format!("HEALTH_HTTP_{}", response.status().as_u16())})
        }
        Err(error) if error.is_timeout() => json!({"reachable": false, "diag":"HEALTH_TIMEOUT"}),
        Err(_) => json!({"reachable": false, "diag":"HEALTH_NETWORK_UNAVAILABLE"}),
    };

    if mcp.get("reachable").and_then(Value::as_bool) == Some(true) {
        crate::logging::diag_transition("mcp_public", "ok", "HEALTH_VERIFIED");
    } else if let Some(code) = mcp.get("diag").and_then(Value::as_str) {
        crate::logging::diag_transition("mcp_public", "error", code);
    } else {
        crate::logging::diag_transition("mcp_public", "error", "HEALTH_NOT_READY");
    }
    Ok(
        json!({"deviceName": std::env::var("COMPUTERNAME").ok().filter(|name| !name.is_empty() && name.len() <= 128), "mcp": mcp}),
    )
}

// Abre somente a URL fixa do Cockpit no navegador padrao.
// Nao cria outro WebView nem amplia permissoes de controle remoto.
/// !RASTRO: abrir URL fixa do painel mediante clique na agent-control.
/// CONTRATO: nao aceitar URL arbitraria nem criar outra janela WebView.
#[tauri::command]
pub(crate) fn open_cockpit_in_browser(window: tauri::WebviewWindow) -> Result<Value, String> {
    require_control_window(&window)?;
    #[cfg(target_os = "windows")]
    {
        use std::os::windows::process::CommandExt;
        std::process::Command::new("explorer.exe")
            .arg("https://admin.centralldark.com")
            .creation_flags(0x0800_0000)
            .spawn()
            .map_err(|_| "COCKPIT_BROWSER_LAUNCH_FAILED")?;
        Ok(json!({"requested": true}))
    }
    #[cfg(not(target_os = "windows"))]
    {
        Err("COCKPIT_BROWSER_WINDOWS_ONLY".into())
    }
}
