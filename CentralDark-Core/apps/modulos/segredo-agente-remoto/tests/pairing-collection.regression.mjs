// Regression for concurrent native pairing status collection.
// Run with Node and Cargo using the toolchain's existing crate cache. Windows: use a Visual Studio developer terminal.
// Optional argument: another session_vault.rs with the C12/C13 contract. For older contracts use their historical fixture.
import { readFileSync, mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { resolve, join } from 'node:path';
import { tmpdir } from 'node:os';
import { spawnSync } from 'node:child_process';

const sourcePath = process.argv[2] ? resolve(process.argv[2]) : new URL('../src-tauri/src/session_vault.rs', import.meta.url);
const source = readFileSync(sourcePath, 'utf8').replaceAll('\r\n', '\n');
function extract(first, last, from = 0) {
  const begin = source.indexOf(first, from);
  const end = source.indexOf(last, begin + first.length);
  if (begin < 0 || end < 0) throw new Error('Pairing source anchor changed: ' + first);
  return source.slice(begin, end);
}
const pairing = extract('struct PendingRemotePair', '\n}') + '\n}';
const mutex = source.includes('static PAIRING_FLOW_LOCK:') ? extract('static PAIRING_FLOW_LOCK:', 'static PENDING_REMOTE_PAIR:') : '';
const state = extract('static PENDING_REMOTE_PAIR:', '\n');
const ipc = extract('async fn remote_pairing_status_impl', '/// !RASTRO: concluir').replace('#[tauri::command]\n', '');
const exactPairingHelpers = [
  extract('fn approved_binding_mode(', '\n}') + '\n}',
  extract('fn logout_is_pending(', '\n}') + '\n}',
  extract('fn native_pair_bearer(', '\n}') + '\n}',
].join('\n');
const fixtures = String.raw`
#![allow(dead_code)]
use serde_json::{json,Value};
use std::sync::{Mutex as PairMutex,atomic::{AtomicUsize,Ordering::SeqCst}};
extern crate self as tauri;
pub mod async_runtime { pub use tokio::sync::Mutex; }
pub struct WebviewWindow(&'static str);
fn require_control_window(w:&WebviewWindow)->Result<(),String>{if w.0=="invalid-window"{Err("FORBIDDEN".into())}else{Ok(())}}
fn native_owner(w:&WebviewWindow)->Result<Value,String>{if w.0.is_empty(){Err("NO_LOGIN".into())}else{Ok(json!({"user":{"id":w.0},"access_token":"fixture-owner-token"}))}}
static N:AtomicUsize=AtomicUsize::new(0);
static SAVES:AtomicUsize=AtomicUsize::new(0);
static FAIL_HEARTBEAT:AtomicUsize=AtomicUsize::new(0);
static MODE:AtomicUsize=AtomicUsize::new(0);
static VAULT:PairMutex<Option<Value>>=PairMutex::new(None);
const DEVICE_REPAIR_REQUIRED:&str="DEVICE_REPAIR_REQUIRED";
mod logging{pub fn diag(_: &str,_: &str,_: &str){} pub fn diag_transition(_: &str,_: &str,_: &str){}}
mod platform{pub fn dev_preview_root()->Option<String>{None}}
mod dev_pairing{
 pub fn status(_: &str)->Result<serde_json::Value,String>{panic!("official fixture entered dev pairing")}
 pub fn prepare(_: &str)->Result<serde_json::Value,String>{panic!("official fixture entered dev pairing")}
}
fn local_dev_auth_enabled()->Result<bool,String>{panic!("official fixture queried dev auth")}
fn official_pairing_in_preview()->Result<bool,String>{panic!("official fixture queried preview")}
fn clear_last_remote_read(){}
fn project_remote_read(_: &mut Value){}
async fn consume_scoped_queue(_: &Value)->Result<(),String>{panic!("pairing fixture must not execute queue")}
async fn inspect_exact_queue(_: &Value)->Result<Value,String>{panic!("pairing fixture must not inspect queue")}
async fn remote_pairing_status(w:WebviewWindow)->Result<Value,String>{remote_pairing_status_impl(w).await}
fn load_device_auth()->Result<Option<Value>,String>{Ok(VAULT.lock().unwrap().clone())}
fn save_device_auth(a:&Value)->Result<(),String>{SAVES.fetch_add(1,SeqCst);*VAULT.lock().unwrap()=Some(a.clone());Ok(())}
async fn verify_native_device(a:Value,persist_new:bool)->Result<Value,String>{
 if FAIL_HEARTBEAT.swap(0,SeqCst)==1{
  // New tokens must remain only in memory until heartbeat owner proof.
  assert!(persist_new);
  assert!(load_device_auth().unwrap().is_none());
  assert_eq!(SAVES.load(SeqCst),0,"unverified token persisted");
  return Err("HEARTBEAT_TRANSIENT".into());
 }
 if persist_new{save_device_auth(&a)?;}
 Ok(json!({"state":"PAIRED_VERIFIED","deviceId":a["device_id"],"queueReady":false}))
}
async fn device_post(path:&str,b:&Value,bearer:Option<&str>)->Result<Value,String>{
 assert_eq!(bearer,Some("fixture-owner-token"),"pairing must use existing session bearer");
 if path=="/pair/start"{return Ok(json!({"ok":true,"pair_id":"p","pair_secret":"fixture","code":"fixture","expires_at":"fixture"}));}
 assert_eq!(path,"/pair/status");assert_eq!(b["id"],"p");
 match MODE.load(SeqCst){1=>return Err("NETWORK".into()),2=>return Ok(json!({"status":"pending"})),3=>return Ok(json!({"status":"approved","owner_binding":"matched"})),4=>return Ok(json!({"status":"approved","token":"fixture","refresh_token":"fixture","device_id":"d1"})),5=>return Ok(json!({"status":"approved","owner_binding":"matched","binding_mode":"persistent","token":"fixture","refresh_token":"fixture","device_id":"d1"})),_=>{}}
 if N.fetch_add(1,SeqCst)==0{
 tokio::time::sleep(std::time::Duration::from_millis(40)).await;
 return Ok(json!({"status":"approved","owner_binding":"matched","binding_mode":"lease","token":"fixture","refresh_token":"fixture","device_id":"d1"}));}
 Ok(json!({"status":"approved","owner_binding":"matched"}))
}
`;
const assertions = String.raw`
#[tokio::main(flavor="current_thread")]
async fn main(){
 assert_eq!(remote_pairing_status_impl(WebviewWindow("invalid-window")).await.unwrap_err(),"FORBIDDEN");
 assert_eq!(start_remote_pairing(WebviewWindow("")).await.unwrap_err(),"NO_LOGIN");
 assert_eq!(start_remote_pairing(WebviewWindow("a")).await.unwrap()["state"],"WAITING_OWNER_CONSENT");
 MODE.store(1,SeqCst);
 assert_eq!(remote_pairing_status_impl(WebviewWindow("a")).await.unwrap_err(),"NETWORK");
 MODE.store(2,SeqCst);
 assert_eq!(remote_pairing_status_impl(WebviewWindow("a")).await.unwrap()["state"],"WAITING_OWNER_CONSENT");
 MODE.store(3,SeqCst);
 assert_eq!(remote_pairing_status_impl(WebviewWindow("a")).await.unwrap_err(),"PAIRING_APPROVED_TOKEN_INCOMPLETE");
 assert!(load_device_auth().unwrap().is_none());
 MODE.store(4,SeqCst);
 assert_eq!(remote_pairing_status_impl(WebviewWindow("a")).await.unwrap_err(),"DEVICE_OWNER_PROOF_UNAVAILABLE");
 assert!(load_device_auth().unwrap().is_none());
 MODE.store(5,SeqCst);
 assert_eq!(remote_pairing_status_impl(WebviewWindow("a")).await.unwrap_err(),"PAIRING_CONSENT_MODE_MISMATCH");
 assert!(load_device_auth().unwrap().is_none());
 MODE.store(0,SeqCst);
 FAIL_HEARTBEAT.store(1,SeqCst);
 let (a,b)=tokio::join!(remote_pairing_status_impl(WebviewWindow("a")),remote_pairing_status_impl(WebviewWindow("a")));
 assert_eq!(a.unwrap()["state"],"TOKEN_COLLECTED_HEARTBEAT_PENDING");
 assert_eq!(N.load(SeqCst),1,"duplicate upstream collection");
 assert_eq!(SAVES.load(SeqCst),1);
 assert_eq!(b.unwrap()["state"],"PAIRED_VERIFIED");
 assert_eq!(load_device_auth().unwrap().unwrap()["device_id"],"d1");
 assert_eq!(remote_pairing_status_impl(WebviewWindow("b")).await.unwrap_err(),"DEVICE_BELONGS_TO_ANOTHER_ACCOUNT");
 assert_eq!(start_remote_pairing(WebviewWindow("a")).await.unwrap()["state"],"PAIRED_VERIFIED");
 assert_eq!(N.load(SeqCst),1);
 println!("PASS: one collection/save, heartbeat recovered by second caller; owner/window denied; vault preserved until owner heartbeat; pending/network/incomplete/owner proof/consent mode distinguished");
}
`;
const sandbox = mkdtempSync(join(tmpdir(), 'centraldark-c15-'));
try {
  writeFileSync(join(sandbox, 'Cargo.toml'), "[package]\nname = \"centraldark-pairing-regression\"\nversion = \"0.0.0\"\nedition = \"2021\"\n[dependencies]\nserde_json = \"1\"\ntokio = { version = \"1\", features = [\"rt\", \"macros\", \"time\", \"sync\"] }\n[[bin]]\nname = \"pairing-regression\"\npath = \"regression.rs\"\n");
  writeFileSync(join(sandbox, 'regression.rs'), [fixtures, exactPairingHelpers, '#[derive(Clone)]', pairing, mutex, state, ipc, assertions].join('\n'));
  const run = spawnSync('cargo', ['run', '--offline', '--quiet'], { cwd: sandbox, stdio: 'inherit', env: { ...process.env, CARGO_TARGET_DIR: join(sandbox, 'target') }, timeout: 180_000 });
  if (run.error) throw run.error;
  process.exitCode = run.status ?? 1;
} finally {
  rmSync(sandbox, { recursive: true, force: true });
}
