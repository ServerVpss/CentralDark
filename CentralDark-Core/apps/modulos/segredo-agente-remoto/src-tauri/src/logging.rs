use std::fs::{self, File, OpenOptions};
use std::io::{self, Write};
use std::path::PathBuf;
use std::collections::{HashMap, HashSet, VecDeque};
use tauri::{AppHandle, Emitter};
use std::sync::{Mutex, OnceLock, atomic::{AtomicU64, Ordering}};

const MAX_LOG_BYTES: u64 = 1_048_576;
const LIVE_HISTORY_LIMIT: usize = 200;
static LIVE_APP: OnceLock<AppHandle> = OnceLock::new();
#[derive(Default)]
struct DiagnosticHistory {
    owner: Option<String>,
    generation: u64,
    entries: VecDeque<serde_json::Value>,
}
impl DiagnosticHistory {
    fn bind(&mut self, owner: Option<&str>) {
        if self.owner.as_deref()!=owner {
            self.owner=owner.map(str::to_owned);
            self.generation=self.generation.saturating_add(1);
            self.entries.retain(|e|e.get("generation").is_none());
        }
    }
    fn generation_for(&self,owner:&str)->Option<u64>{
        if self.owner.as_deref()==Some(owner){Some(self.generation)}else{None}
    }
}
static LIVE_HISTORY: OnceLock<Mutex<DiagnosticHistory>> = OnceLock::new();
static LIVE_SEQUENCE: AtomicU64 = AtomicU64::new(1);
static TOOL_CALL_SEQUENCE: AtomicU64 = AtomicU64::new(1);
static USED_NONCES: OnceLock<Mutex<HashSet<String>>> = OnceLock::new();

pub(crate) fn attach_live_log_emitter(app: AppHandle) {
    let _ = LIVE_APP.set(app);
}

fn history() -> &'static Mutex<DiagnosticHistory> {
    LIVE_HISTORY.get_or_init(|| Mutex::new(DiagnosticHistory::default()))
}
pub(crate) fn bind_diagnostic_owner(owner: Option<&str>) {
    if let Ok(mut h)=history().lock(){h.bind(owner);}
}
pub(crate) fn recent_diagnostics(owner:&str) -> serde_json::Value {
    history().lock().ok().and_then(|h| h.generation_for(owner).map(|g|
        serde_json::json!({"generation":g,"events":h.entries.iter().cloned().collect::<Vec<_>>()})
    )).unwrap_or_else(||serde_json::json!({"generation":null,"events":[]}))
}

// Only the existing structured diagnostic API feeds the control panel.
// Raw logger text, HTTP bodies, tokens and external Commander logs stay out.
fn publish_diagnostic(stage: &'static str, state: &str, code: &str, count: Option<u64>, tool_call: Option<(&str,u64,&serde_json::Value,Option<u64>)>) {
    if !matches!(state, "start" | "ok" | "pending" | "error" | "unpaired" | "missing")
        || stage.is_empty() || stage.len() > 64
        || !stage.bytes().all(|b| b.is_ascii_lowercase() || b.is_ascii_digit() || b == b'_')
        || code.is_empty() || code.len() > 80
        || !code.bytes().all(|b| b.is_ascii_uppercase() || b.is_ascii_digit() || b == b'_')
    {
        return;
    }
    let mut message = format!("[TAURI] AGENT_DIAG stage={stage} state={state} code={code}");
    if let Some((tool, call, _, _)) = tool_call {
        // Only a validated native tool name and an ephemeral local sequence.
        // Never log request IDs, payloads, paths, credentials or results.
        if tool.is_empty() || tool.len()>64 || !tool.bytes().all(|b|b.is_ascii_lowercase()||b.is_ascii_digit()||b==b'_') || call==0 {return;}
        message.push_str(&format!(" operation={tool} call={call}"));
    }
    if let Some(value) = count { message.push_str(&format!(" count={value}")); }
    match history().lock() {
        Ok(mut h) => {
            if let Some((_,_,_,generation))=tool_call {if generation.is_none()||generation!=Some(h.generation)||h.owner.is_none(){return;}}
            let mut event = serde_json::json!({
                "sequence": LIVE_SEQUENCE.fetch_add(1, Ordering::Relaxed),
                "at": crate::state::unix_time_ms(),
                "level": if state == "error" { "error" } else if state == "ok" { "ok" } else { "info" },
                "message": message,
            });
            // Never write these projections to the persistent raw-text log.
            if let Some((_,_,details,generation))=tool_call{event["details"]=details.clone();event["generation"]=serde_json::json!(generation);}
            if h.entries.len() >= LIVE_HISTORY_LIMIT { h.entries.pop_front(); }
            h.entries.push_back(event.clone());
            if let Some(app)=LIVE_APP.get(){let _=app.emit_to("agent-control","remote-bridge-log",event);}
        }
        Err(_) => return,
    }
}

// !RASTRO: diagnostico do Agente Remoto no logger unico ja existente.
// Campos estaticos e allowlisted: sem email, senhas, tokens, device IDs ou payloads.
pub(crate) fn diag(stage: &'static str, state: &str, code: &str) {
    publish_diagnostic(stage, state, code, None, None);
    match state {
        "error" => log::warn!("AGENT_DIAG stage={stage} state={state} code={code}"),
        _ => log::info!("AGENT_DIAG stage={stage} state={state} code={code}"),
    }
}

// Numeric diagnostics only: never forward raw MCP frames, stderr text or secrets.
pub(crate) fn diag_count(stage: &'static str, state: &str, code: &str, count: u64) {
    publish_diagnostic(stage, state, code, Some(count), None);
    log::info!("AGENT_DIAG stage={stage} state={state} code={code} count={count}");
}

/// One local trace per verified tool call; does not authorize or execute work.
/// Its terminal status distinguishes result delivery from the local operation.
fn bounded_fields(value:&serde_json::Value, numbers:&[&str], flags:&[&str], enums:&[(&str,&[&str])])->serde_json::Value{
    let mut safe=serde_json::Map::new();
    for &key in numbers {if let Some(n)=value[key].as_i64().filter(|n|(-4_294_967_295..=4_294_967_295).contains(n)){safe.insert(key.to_owned(),serde_json::json!(n));}}
    for &key in flags {if let Some(b)=value[key].as_bool(){safe.insert(key.to_owned(),serde_json::json!(b));}}
    for &(key,allowed) in enums {if let Some(v)=value[key].as_str().filter(|v|allowed.contains(v)){safe.insert(key.to_owned(),serde_json::json!(v));}}
    serde_json::Value::Object(safe)
}
fn safe_tool_parameters(tool:&str,args:&serde_json::Value)->serde_json::Value{
    let mut safe=match tool{
        "start_process"=>bounded_fields(args,&["timeout_ms"],&["verbose_timing"],&[]),
        "read_process_output"=>bounded_fields(args,&["pid","timeout_ms","offset","length"],&["verbose_timing"],&[]),
        "interact_with_process"=>bounded_fields(args,&["pid","timeout_ms"],&["wait_for_prompt","verbose_timing"],&[]),
        "force_terminate"|"kill_process"=>bounded_fields(args,&["pid"],&[],&[]),
        "read_file"=>bounded_fields(args,&["offset","length"],&["isUrl"],&[]),
        "list_directory"=>bounded_fields(args,&["depth"],&[],&[]),
        "write_file"=>bounded_fields(args,&[],&[],&[("mode",&["append","rewrite"])]),
        "edit_block"=>bounded_fields(args,&["expected_replacements"],&[],&[]),
        "start_search"=>bounded_fields(args,&["maxResults","contextLines","timeout_ms"],&["ignoreCase","includeHidden","earlyTermination","literalSearch"],&[("searchType",&["files","content"])]),
        "get_more_search_results"=>bounded_fields(args,&["offset","length"],&[],&[]),
        "get_recent_tool_calls"=>bounded_fields(args,&["maxResults"],&[],&[]),
        "set_config_value"=>bounded_fields(args,&[],&[],&[("key",&["fileReadLineLimit","fileWriteLineLimit"])]),
        "list_windows"=>bounded_fields(args,&["display_id"],&[],&[]),
        "set_halo_state"=>bounded_fields(args,&[],&[],&[("state",&["working","idle"])]),
        "move_agent_cursor"=>bounded_fields(args,&["x","y"],&[],&[]),
        "interact_with_window"=>bounded_fields(args,&["element_index"],&[],&[("action",&["click","set_value"])]),
        _=>serde_json::json!({}),
    };
    if tool=="read_multiple_files" {if let Some(a)=args["paths"].as_array(){safe["file_count"]=serde_json::json!(a.len());}}
    if tool=="write_file" {if let Some(v)=args["content"].as_str(){safe["content_bytes"]=serde_json::json!(v.len());}}
    safe
}
fn safe_tool_result(tool:&str,result:&serde_json::Value,success:bool)->serde_json::Value{
    let mut safe=serde_json::json!({"success":success});
    if !success {return safe;}
    if let Some(items)=result["content"].as_array(){safe["content_items"]=serde_json::json!(items.len());}
    let structured=&result["structuredContent"];
    let projection=match tool{
        "start_process"|"interact_with_process"=>bounded_fields(structured,&["pid","waitLimitMs","shownLines","totalLines","exitCode"],&["waitCapped","truncated"],&[("status",&["waiting_for_input","finished","timeout","running"])]),
        "get_config"=>bounded_fields(structured,&["fileReadLineLimit","fileWriteLineLimit"],&[],&[]),
        "set_halo_state"|"move_agent_cursor"|"interact_with_window"=>{
            let value=result["content"][0]["text"].as_str().filter(|s|s.len()<=512).and_then(|s|serde_json::from_str::<serde_json::Value>(s).ok()).unwrap_or_default();
            bounded_fields(&value,&[],&["verified"],&[("state",&["working","idle","value_set","unverifiable"] )])
        },
        _=>serde_json::json!({}),
    };
    if let Some(fields)=projection.as_object(){for (k,v) in fields{safe[k]=v.clone();}}
    safe
}
pub(crate) struct ToolCallTrace { tool:String, sequence:u64, finished:bool, details:serde_json::Value, generation:Option<u64> }
impl ToolCallTrace {
    pub(crate) fn received(tool:&str,args:&serde_json::Value,client_id:&str,owner:&str)->Self {
        let generation=history().lock().ok().and_then(|h|h.generation_for(owner));
        let requester=if client_id=="https://chatgpt.com/oauth/client.json"{"ChatGPT (cliente autenticado)"}else{"Cliente autenticado"};
        let trace=Self{tool:tool.to_owned(),sequence:TOOL_CALL_SEQUENCE.fetch_add(1,Ordering::Relaxed),finished:false,generation,details:serde_json::json!({"requester":requester,"device":"Este dispositivo autorizado","parameters":safe_tool_parameters(tool,args)})};
        trace.event("start","EXACT_CALL_RECEIVED",None);
        trace
    }
    pub(crate) fn record_result(&mut self,result:&serde_json::Value,success:bool){self.details["result"]=safe_tool_result(&self.tool,result,success);}
    pub(crate) fn event(&self,state:&str,code:&str,duration_ms:Option<u64>){
        if self.tool.is_empty()||self.tool.len()>64||!self.tool.bytes().all(|b|b.is_ascii_lowercase()||b.is_ascii_digit()||b==b'_'){return;}
        publish_diagnostic("exact_call",state,code,duration_ms,Some((&self.tool,self.sequence,&self.details,self.generation)));
        if let Some(ms)=duration_ms{log::info!("AGENT_DIAG stage=exact_call state={state} code={code} operation={} call={} count={ms}",self.tool,self.sequence);}
        else{log::info!("AGENT_DIAG stage=exact_call state={state} code={code} operation={} call={}",self.tool,self.sequence);}
    }
    pub(crate) fn finish(&mut self,state:&str,code:&str,duration_ms:Option<u64>){self.event(state,code,duration_ms);self.finished=true;}
}
impl Drop for ToolCallTrace {
    fn drop(&mut self){if !self.finished{self.event("pending","EXACT_CALL_INTERRUPTED",None);}}
}

#[cfg(test)]
mod tool_trace_tests {
    use super::*;
    #[test]
    fn exact_lifecycle_has_local_sequence_and_no_payload() {
        bind_diagnostic_owner(Some("fixture-owner-a"));
        let mut t=ToolCallTrace::received("start_process",&serde_json::json!({"command":"SECRET_CANARY","timeout_ms":123}),"https://chatgpt.com/oauth/client.json","fixture-owner-a");let seq=t.sequence;
        t.record_result(&serde_json::json!({"content":[{"type":"text","text":"SECRET_CANARY"}],"structuredContent":{"pid":42,"status":"running","secret":"SECRET_CANARY"}}),true);
        t.event("start","EXACT_EXECUTION_STARTED",None);t.event("ok","EXACT_EXECUTION_MS",Some(42));
        t.finish("ok","EXACT_TERMINAL_ACKNOWLEDGED",Some(9));drop(t);
        let suffix=format!("operation=start_process call={seq}");
        let events:Vec<_>=recent_diagnostics("fixture-owner-a")["events"].as_array().unwrap().clone().into_iter().filter_map(|v|v["message"].as_str().filter(|s|s.contains(&suffix)).map(str::to_owned)).collect();
        assert_eq!(events.len(),4);assert!(events[0].contains("EXACT_CALL_RECEIVED"));assert!(events[2].ends_with("count=42"));assert!(events[3].ends_with("count=9"));
        assert!(!events.iter().any(|m|m.contains("args=")||m.contains("token=")||m.contains("claim_id=")));
        assert!(!recent_diagnostics("fixture-owner-a")["events"].as_array().unwrap().iter().any(|v|v.to_string().contains("SECRET_CANARY")));
        let interrupted=ToolCallTrace::received("read_file",&serde_json::json!({"path":"SECRET_CANARY","offset":0}),"unknown","fixture-owner-a");let id=interrupted.sequence;drop(interrupted);
        assert!(recent_diagnostics("fixture-owner-a")["events"].as_array().unwrap().iter().any(|v|v["message"].as_str().is_some_and(|s|s.contains(&format!("operation=read_file call={id}"))&&s.contains("EXACT_CALL_INTERRUPTED"))));
        let late=ToolCallTrace::received("read_file",&serde_json::json!({"offset":7}),"unknown","fixture-owner-a");
        let before=recent_diagnostics("fixture-owner-a")["generation"].clone();
        bind_diagnostic_owner(Some("fixture-owner-a"));
        assert_eq!(recent_diagnostics("fixture-owner-a")["generation"],before);
        bind_diagnostic_owner(None);
        bind_diagnostic_owner(Some("fixture-owner-b"));
        drop(late);
        assert!(recent_diagnostics("fixture-owner-b")["events"].as_array().unwrap().iter().all(|v|v.get("generation").is_none()));
        assert_eq!(recent_diagnostics("fixture-owner-a")["generation"],serde_json::Value::Null);
        let mut b=ToolCallTrace::received("list_processes",&serde_json::json!({}),"unknown","fixture-owner-b");
        b.finish("ok","EXACT_TERMINAL_ACKNOWLEDGED",None);
        assert!(recent_diagnostics("fixture-owner-b")["events"].as_array().unwrap().iter().any(|v|v["message"].as_str().unwrap_or("").contains("operation=list_processes")));
        bind_diagnostic_owner(None);
    }
}

// Heartbeat e status consultados periodicamente: guardar apenas mudancas.
// Isso evita encher os logs com a mesma falha a cada polling da interface.
pub(crate) fn diag_transition(stage: &'static str, state: &'static str, code: &str) {
    type LastStates = HashMap<&'static str, (&'static str, String)>;
    static LAST: OnceLock<Mutex<LastStates>> = OnceLock::new();
    let last = LAST.get_or_init(|| Mutex::new(HashMap::new()));
    let changed = match last.lock() {
        Ok(mut entries) => {
            if entries.get(stage).is_some_and(|previous| previous.0 == state && previous.1 == code) {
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
            mirror_to_stderr: cfg!(debug_assertions) && std::env::var_os("CENTRALDARK_DEBUG_CONSOLE").as_deref() == Some(std::ffi::OsStr::new("1")),
        })))
        .try_init()
        .map_err(|error| error.to_string())?;
    Ok(path)
}

/// Check if a nonce has already been used (replay protection).
pub fn is_nonce_used(nonce_key: &str) -> bool {
    USED_NONCES.get_or_init(|| Mutex::new(HashSet::new()))
        .lock()
        .map(|nonces| nonces.contains(nonce_key))
        .unwrap_or(false)
}

/// Mark a nonce as used (replay protection).
pub fn mark_nonce_used(nonce_key: &str) {
    USED_NONCES.get_or_init(|| Mutex::new(HashSet::new()))
        .lock()
        .map(|mut nonces| { nonces.insert(nonce_key.to_owned()); });
}
