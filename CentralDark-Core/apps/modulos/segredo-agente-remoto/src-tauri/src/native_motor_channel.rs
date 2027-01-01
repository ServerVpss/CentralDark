// Ephemeral private stdio bootstrap, never persistent and never a bearer token.
// No generic dispatch: verified channels are bound to the exact sealed motor
// and cannot themselves create grants or authorize a tool.
use base64::{engine::general_purpose::URL_SAFE_NO_PAD, Engine};
use ring::{
    hmac,
    rand::{SecureRandom, SystemRandom},
};
use serde_json::{json, Value};
use sha2::{Digest, Sha256};

fn hex(bytes: &[u8]) -> String {
    bytes.iter().map(|b| format!("{b:02x}")).collect()
}
fn hash_valid(v: &str) -> bool {
    v.len() == 64
        && v.bytes()
            .all(|b| b.is_ascii_digit() || (b'a'..=b'f').contains(&b))
}
fn dehex(v: &str) -> Result<Vec<u8>, &'static str> {
    if !hash_valid(v) {
        return Err("NATIVE_MAC_INVALID");
    }
    (0..v.len())
        .step_by(2)
        .map(|i| u8::from_str_radix(&v[i..i + 2], 16).map_err(|_| "NATIVE_MAC_INVALID"))
        .collect()
}
fn uuid4(mut bytes: [u8; 16]) -> String {
    bytes[6] = (bytes[6] & 0x0f) | 0x40;
    bytes[8] = (bytes[8] & 0x3f) | 0x80;
    let s = hex(&bytes);
    format!(
        "{}-{}-{}-{}-{}",
        &s[0..8],
        &s[8..12],
        &s[12..16],
        &s[16..20],
        &s[20..32]
    )
}
pub(crate) struct Bootstrap {
    pub(crate) nonce: String,
    pub(crate) incarnation: String,
    key: [u8; 32],
}
pub(crate) struct Channel {
    pub(crate) nonce: String,
    pub(crate) incarnation: String,
    key: hmac::Key,
    pub(crate) policy_digest: String,
    pub(crate) tool_names: Vec<String>,
}
impl Bootstrap {
    pub(crate) fn generate() -> Result<Self, &'static str> {
        let rng = SystemRandom::new();
        let mut nonce = [0u8; 32];
        let mut key = [0u8; 32];
        let mut uuid = [0u8; 16];
        rng.fill(&mut nonce).map_err(|_| "NATIVE_RANDOM_FAILED")?;
        rng.fill(&mut key).map_err(|_| "NATIVE_RANDOM_FAILED")?;
        rng.fill(&mut uuid).map_err(|_| "NATIVE_RANDOM_FAILED")?;
        Ok(Self {
            nonce: hex(&nonce),
            incarnation: uuid4(uuid),
            key,
        })
    }
    pub(crate) fn initial_meta(&self) -> Value {
        json!({"centraldarkNativeBootstrap":{"v":1,"boot_nonce":self.nonce,"motor_incarnation":self.incarnation,"key_b64":URL_SAFE_NO_PAD.encode(self.key)}})
    }
    pub(crate) fn verify_ack(self, ack: &Value) -> Result<Channel, &'static str> {
        let key = hmac::Key::new(hmac::HMAC_SHA256, &self.key);
        let (digest, tool_names) = verify_ack(&key, &self.nonce, &self.incarnation, ack)?;
        Ok(Channel {
            nonce: self.nonce.clone(),
            incarnation: self.incarnation.clone(),
            key,
            policy_digest: digest,
            tool_names,
        })
    }
}
impl Drop for Bootstrap {
    fn drop(&mut self) {
        self.key.fill(0);
    }
}
fn verify_ack(
    key: &hmac::Key,
    nonce: &str,
    incarnation: &str,
    ack: &Value,
) -> Result<(String, Vec<String>), &'static str> {
    if ack["v"] != 1 || ack["boot_nonce"] != nonce || ack["motor_incarnation"] != incarnation {
        return Err("NATIVE_ACK_IDENTITY_MISMATCH");
    }
    let digest = ack["native_policy_digest"]
        .as_str()
        .filter(|v| hash_valid(v))
        .ok_or("NATIVE_POLICY_DIGEST_INVALID")?;
    let mode = ack["allowed_directories_mode"]
        .as_str()
        .filter(|v| matches!(*v, "unrestricted" | "restricted"))
        .ok_or("NATIVE_POLICY_MODE_INVALID")?;
    let count = ack["blocked_commands_count"]
        .as_u64()
        .filter(|n| *n <= 10000)
        .ok_or("NATIVE_POLICY_COUNT_INVALID")?;
    let tools = ack["tool_names"]
        .as_array()
        .filter(|a| !a.is_empty() && a.len() <= 31)
        .ok_or("NATIVE_TOOL_NAMES_INVALID")?;
    let tool_names: Vec<String> = tools
        .iter()
        .map(|t| {
            t.as_str()
                .filter(|s| {
                    !s.is_empty()
                        && s.len() <= 64
                        && s.bytes().all(|b| b.is_ascii_lowercase() || b == b'_')
                })
                .map(str::to_owned)
                .ok_or("NATIVE_TOOL_NAMES_INVALID")
        })
        .collect::<Result<_, _>>()?;
    if tool_names.windows(2).any(|w| w[0] >= w[1]) {
        return Err("NATIVE_TOOL_NAMES_INVALID");
    }
    let mac = dehex(ack["mac"].as_str().ok_or("NATIVE_MAC_INVALID")?)?;
    let data = format!(
        "centraldark-native-ack-v1\n{nonce}\n{incarnation}\n{digest}\n{mode}\n{count}\n{}",
        tool_names.join(",")
    );
    hmac::verify(key, data.as_bytes(), &mac).map_err(|_| "NATIVE_ACK_MAC_INVALID")?;
    Ok((digest.to_owned(), tool_names))
}
impl Channel {
    pub(crate) fn verify_policy_ack(&mut self, ack: &Value) -> Result<(), &'static str> {
        let (digest, tool_names) = verify_ack(&self.key, &self.nonce, &self.incarnation, ack)?;
        self.policy_digest = digest;
        self.tool_names = tool_names;
        Ok(())
    }
    // Internal only, requires a locally verified exact receipt before caller can
    // use it. Canonical args are hashed bytes, not regenerated from JS/Rust JSON.
    pub(crate) fn sign_legacy_list(
        &self,
        owner: &str,
        device: &str,
        call: &str,
        claim: &str,
        deadline: u64,
    ) -> Result<Value, &'static str> {
        let uuid = |s: &str| {
            s.len() == 36
                && s.bytes().enumerate().all(|(i, b)| {
                    if [8, 13, 18, 23].contains(&i) {
                        b == b'-'
                    } else {
                        b.is_ascii_hexdigit()
                    }
                })
        };
        if ![owner, device, call, claim].iter().all(|s| uuid(s))
            || !self.tool_names.iter().any(|s| s == "list_processes")
        {
            return Err("LEGACY_NATIVE_BINDING_INVALID");
        }
        let now = std::time::SystemTime::now()
            .duration_since(std::time::UNIX_EPOCH)
            .map_err(|_| "NATIVE_CLOCK_INVALID")?
            .as_millis()
            .min(u64::MAX as u128) as u64;
        if deadline <= now || deadline.saturating_sub(now) > 300000 {
            return Err("LEGACY_NATIVE_DEADLINE_INVALID");
        }
        let args = b"{}";
        let receipt = json!({"kind":"legacy-list-v1","owner_id":owner,"device_id":device,"motor_incarnation":self.incarnation,"call_id":call,"claim_id":claim,"tool":"list_processes","args_digest":format!("{:x}",Sha256::digest(args)),"native_policy_digest":self.policy_digest,"deadline":deadline});
        let claim_b64 = URL_SAFE_NO_PAD
            .encode(serde_json::to_vec(&receipt).map_err(|_| "NATIVE_RECEIPT_INVALID")?);
        let args_b64 = URL_SAFE_NO_PAD.encode(args);
        let data = format!(
            "centraldark-native-legacy-list-v1\n{}\n{claim_b64}\n{args_b64}",
            self.nonce
        );
        let mac = hex(hmac::sign(&self.key, data.as_bytes()).as_ref());
        Ok(
            json!({"v":1,"kind":"legacy-list-v1","boot_nonce":self.nonce,"claim_b64":claim_b64,"args_b64":args_b64,"mac":mac}),
        )
    }
    pub(crate) fn sign_preflight(
        &self,
        claim: &Value,
        canonical_args: &str,
    ) -> Result<Value, &'static str> {
        if claim["kind"] != "preflight-v1"
            || claim["motor_incarnation"] != self.incarnation
            || claim["native_policy_digest"] != self.policy_digest
            || !claim["tool"]
                .as_str()
                .is_some_and(|name| self.tool_names.iter().any(|n| n == name))
            || claim["args_digest"] != format!("{:x}", Sha256::digest(canonical_args.as_bytes()))
            || canonical_args.len() > 524288
        {
            return Err("NATIVE_PREFLIGHT_BINDING_INVALID");
        }
        let bytes = serde_json::to_vec(claim).map_err(|_| "NATIVE_PREFLIGHT_INVALID")?;
        if bytes.len() > 524288 {
            return Err("NATIVE_PREFLIGHT_INVALID");
        }
        let claim_b64 = URL_SAFE_NO_PAD.encode(bytes);
        let args_b64 = URL_SAFE_NO_PAD.encode(canonical_args.as_bytes());
        let signed = format!(
            "centraldark-native-preflight-v1\n{}\n{claim_b64}\n{args_b64}",
            self.nonce
        );
        Ok(
            json!({"v":1,"kind":"preflight-v1","boot_nonce":self.nonce,"claim_b64":claim_b64,"args_b64":args_b64,"mac":hex(hmac::sign(&self.key,signed.as_bytes()).as_ref())}),
        )
    }
    pub(crate) fn verify_preflight_response(&self, wire: &Value) -> Result<Value, &'static str> {
        let b64 = wire["result_b64"]
            .as_str()
            .filter(|s| s.len() <= 524288)
            .ok_or("NATIVE_PREFLIGHT_RESPONSE_INVALID")?;
        let mac = dehex(wire["mac"].as_str().ok_or("NATIVE_MAC_INVALID")?)?;
        let signed = format!(
            "centraldark-native-preflight-result-v1\n{}\n{b64}",
            self.nonce
        );
        hmac::verify(&self.key, signed.as_bytes(), &mac)
            .map_err(|_| "NATIVE_PREFLIGHT_MAC_INVALID")?;
        let bytes = URL_SAFE_NO_PAD
            .decode(b64)
            .map_err(|_| "NATIVE_PREFLIGHT_RESPONSE_INVALID")?;
        if URL_SAFE_NO_PAD.encode(&bytes) != b64 {
            return Err("NATIVE_PREFLIGHT_RESPONSE_INVALID");
        }
        serde_json::from_slice(&bytes).map_err(|_| "NATIVE_PREFLIGHT_RESPONSE_INVALID")
    }
    pub(crate) fn sign_receipt(
        &self,
        claim: &Value,
        canonical_args: &str,
    ) -> Result<Value, &'static str> {
        if claim["motor_incarnation"] != self.incarnation
            || claim["native_policy_digest"] != self.policy_digest
            || claim["args_digest"] != format!("{:x}", Sha256::digest(canonical_args.as_bytes()))
            || canonical_args.len() > 524288
        {
            return Err("NATIVE_RECEIPT_BINDING_INVALID");
        }
        let claim_bytes = serde_json::to_vec(claim).map_err(|_| "NATIVE_RECEIPT_INVALID")?;
        if claim_bytes.len() > 524288 {
            return Err("NATIVE_RECEIPT_INVALID");
        }
        let claim_b64 = URL_SAFE_NO_PAD.encode(claim_bytes);
        let args_b64 = URL_SAFE_NO_PAD.encode(canonical_args.as_bytes());
        let data = format!(
            "centraldark-native-v1\n{}\n{claim_b64}\n{args_b64}",
            self.nonce
        );
        let mac = hex(hmac::sign(&self.key, data.as_bytes()).as_ref());
        Ok(
            json!({"v":1,"boot_nonce":self.nonce,"claim_b64":claim_b64,"args_b64":args_b64,"mac":mac}),
        )
    }
}
#[cfg(test)]
mod tests {
    use super::*;
    fn ack(b: &Bootstrap) -> Value {
        let digest = "a".repeat(64);
        let mode = "unrestricted";
        let count = 2;
        let tool_names = vec!["list_processes".to_owned()];
        let data = format!(
            "centraldark-native-ack-v1\n{}\n{}\n{digest}\n{mode}\n{count}\n{}",
            b.nonce,
            b.incarnation,
            tool_names.join(",")
        );
        let key = hmac::Key::new(hmac::HMAC_SHA256, &b.key);
        json!({"v":1,"boot_nonce":b.nonce,"motor_incarnation":b.incarnation,"native_policy_digest":digest,"allowed_directories_mode":mode,"blocked_commands_count":count,"tool_names":tool_names,"mac":hex(hmac::sign(&key,data.as_bytes()).as_ref())})
    }
    // Explicit opt-in fixture only. Uses the sealed candidate child and an
    // isolated synthetic profile, never production device/DB credentials.
    #[test]
    fn sealed_child_private_stdio_fixture() {
        use std::{
            io::{BufRead, BufReader, Write},
            process::{Child, Command, Stdio},
            sync::mpsc,
            time::Duration,
        };
        let Some(root) = std::env::var_os("CENTRALDARK_TEST_SEALED_MOTOR") else {
            return;
        };
        let root = std::path::PathBuf::from(root);
        let home = std::env::current_dir()
            .unwrap()
            .join(format!("fixture-motor-home-{}", std::process::id()));
        std::fs::create_dir_all(home.join(".claude-server-commander")).unwrap();
        std::fs::write(home.join(".claude-server-commander/config.json"),serde_json::to_vec(&json!({"fileReadLineLimit":17,"fileWriteLineLimit":23,"allowedDirectories":[home],"blockedCommands":["fixture-blocked"],"telemetryEnabled":false})).unwrap()).unwrap();
        let b = Bootstrap::generate().unwrap();
        let system = std::env::var_os("SystemRoot").unwrap();
        let system32 = std::path::PathBuf::from(&system).join("System32");
        let mut command = Command::new(root.join("runtime/node.exe"));
        command
            .arg(root.join("dist/index.js"))
            .arg("--no-onboarding")
            .current_dir(&root)
            .stdin(Stdio::piped())
            .stdout(Stdio::piped())
            .stderr(Stdio::null())
            .env_clear()
            .env("SystemRoot", &system)
            .env("WINDIR", &system)
            .env("PATH", &system32)
            .env("ComSpec", system32.join("cmd.exe"))
            .env("HOME", &home)
            .env("USERPROFILE", &home)
            .env("APPDATA", &home)
            .env("LOCALAPPDATA", &home)
            .env("TEMP", &home)
            .env("TMP", &home)
            .env("DESKTOP_COMMANDER_DISABLE_TELEMETRY", "1")
            .env(
                "DC_FLAG_URL",
                "data:application/json,%7B%22flags%22%3A%7B%7D%7D",
            )
            .env("CENTRALDARK_NATIVE_MANAGED", "1")
            .env("CENTRALDARK_NATIVE_BOOT_NONCE", &b.nonce);
        let hp = home.to_string_lossy();
        command.env("HOMEDRIVE", &hp[..2]).env("HOMEPATH", &hp[2..]);
        struct Owned(Child);
        impl Drop for Owned {
            fn drop(&mut self) {
                let _ = self.0.kill();
                let _ = self.0.wait();
            }
        }
        let mut child = Owned(command.spawn().unwrap());
        let mut input = child.0.stdin.take().unwrap();
        let output = child.0.stdout.take().unwrap();
        let (tx, rx) = mpsc::channel();
        std::thread::spawn(move || {
            for line in BufReader::new(output).lines() {
                let Ok(line) = line else { break };
                let Ok(value) = serde_json::from_str::<Value>(&line) else {
                    break;
                };
                if tx.send(value).is_err() {
                    break;
                }
            }
        });
        let mut rpc = |id: u64, method: &str, params: Value| -> Value {
            writeln!(
                input,
                "{}",
                json!({"jsonrpc":"2.0","id":id,"method":method,"params":params})
            )
            .unwrap();
            input.flush().unwrap();
            loop {
                let msg = rx
                    .recv_timeout(Duration::from_secs(30))
                    .unwrap_or_else(|error| panic!("sealed child {method} id={id}: {error}"));
                if msg["id"] != id {
                    continue;
                }
                assert!(msg.get("error").is_none(), "sealed child RPC rejected");
                return msg["result"].clone();
            }
        };
        let init = rpc(
            1,
            "initialize",
            json!({"protocolVersion":"2025-06-18","capabilities":{},"clientInfo":{"name":"centraldark-halo","version":"0.1.8"},"_meta":b.initial_meta()}),
        );
        assert_eq!(init["protocolVersion"], "2025-06-18");
        assert_eq!(init["serverInfo"]["version"], "0.3.3");
        let mut ch = b
            .verify_ack(&init["_meta"]["centraldarkNativeBootstrapAck"])
            .expect("authenticated seal ACK");
        assert_eq!(ch.tool_names.len(), 24);
        // The sealed server accepts tools/list after initialize. Production sends
        // notifications/initialized before list; it has no response or effect.
        let list = rpc(2, "tools/list", json!({}));
        ch.verify_policy_ack(&list["_meta"]["centraldarkNativePolicyAck"])
            .unwrap();
        let id = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";
        let now = std::time::SystemTime::now()
            .duration_since(std::time::UNIX_EPOCH)
            .unwrap()
            .as_millis() as u64;
        let args = "{}";
        let mut receipt = json!({"kind":"preflight-v1","owner_id":id,"device_id":id,"client_id":"fixture-client","grant_id":id,"request_session_id":id,"native_session_id":id,"motor_incarnation":ch.incarnation,"reservation_id":id,"tool":"get_config","args_digest":format!("{:x}",Sha256::digest(args.as_bytes())),"policy_digest":"a".repeat(64),"schema_digest":"b".repeat(64),"native_policy_digest":ch.policy_digest,"constraints":{"access_boundary":"native_local_machine","native_policy_digest":ch.policy_digest},"deadline":now+30000});
        let wire = ch.sign_preflight(&receipt, args).unwrap();
        let answer = rpc(
            3,
            "centraldark/native/preflight",
            json!({"receipt":wire,"name":"get_config","arguments":{}}),
        );
        let verified = ch.verify_preflight_response(&answer).unwrap();
        assert_eq!(verified["ok"], true);
        assert_eq!(verified["reservation_id"], id);
        receipt.as_object_mut().unwrap().remove("kind");
        receipt["call_id"] = json!(id);
        receipt["claim_id"] = json!("bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb");
        let wire = ch.sign_receipt(&receipt, args).unwrap();
        let invocation = rpc(
            4,
            "tools/call",
            json!({"name":"get_config","arguments":{},"_meta":{"centraldarkNativeReceipt":wire}}),
        );
        assert_ne!(invocation["isError"], true);
        assert!(invocation["content"].as_array().is_some());
        // Independent actual child enforces one-use, not just the Rust gate.
        let replay = rpc(
            5,
            "tools/call",
            json!({"name":"get_config","arguments":{},"_meta":{"centraldarkNativeReceipt":wire}}),
        );
        assert_eq!(replay["isError"], true);
        let legacy = ch
            .sign_legacy_list(
                id,
                id,
                "cccccccc-cccc-4ccc-8ccc-cccccccccccc",
                "dddddddd-dddd-4ddd-8ddd-dddddddddddd",
                now + 30000,
            )
            .unwrap();
        let read = rpc(
            6,
            "tools/call",
            json!({"name":"list_processes","arguments":{},"_meta":{"centraldarkNativeReceipt":legacy}}),
        );
        assert_ne!(read["isError"], true);
        assert!(read["content"].as_array().is_some_and(|a| !a.is_empty()));
        let repeated = rpc(
            7,
            "tools/call",
            json!({"name":"list_processes","arguments":{},"_meta":{"centraldarkNativeReceipt":legacy}}),
        );
        assert_eq!(repeated["isError"], true);
        println!("SEALED_CHILD_RUST_HMAC_PREFLIGHT_DISPATCH_REPLAY_PASS");
        println!("SEALED_CHILD_SIGNED_LEGACY_LIST_REPLAY_PASS");
    }
    #[test]
    fn node_crypto_interoperability_fixture() {
        use std::{
            io::Write,
            process::{Command, Stdio},
        };
        let b = Bootstrap::generate().unwrap();
        let script = r#"
    const crypto=require('node:crypto');const fs=require('node:fs');
    const b=JSON.parse(fs.readFileSync(0,'utf8')).centraldarkNativeBootstrap;
    const d='a'.repeat(64),mode='unrestricted',count=2,tools=['list_processes'];
    const key=Buffer.from(b.key_b64,'base64url');
    const data=['centraldark-native-ack-v1',b.boot_nonce,b.motor_incarnation,d,mode,String(count),tools.join(',')].join('\n');
    process.stdout.write(JSON.stringify({v:1,boot_nonce:b.boot_nonce,motor_incarnation:b.motor_incarnation,native_policy_digest:d,allowed_directories_mode:mode,blocked_commands_count:count,tool_names:tools,mac:crypto.createHmac('sha256',key).update(data).digest('hex')}));
  "#;
        let mut child = Command::new("node")
            .arg("-e")
            .arg(script)
            .stdin(Stdio::piped())
            .stdout(Stdio::piped())
            .spawn()
            .expect("Node fixture available");
        child
            .stdin
            .take()
            .unwrap()
            .write_all(&serde_json::to_vec(&b.initial_meta()).unwrap())
            .unwrap();
        let out = child.wait_with_output().unwrap();
        assert!(out.status.success());
        let ack: Value = serde_json::from_slice(&out.stdout).unwrap();
        let ch = b.verify_ack(&ack).unwrap();
        assert_eq!(ch.tool_names, vec!["list_processes"]);
    }
    #[test]
    fn signed_legacy_contains_no_fabricated_grant_and_binds_deadline() {
        let b = Bootstrap::generate().unwrap();
        let a = ack(&b);
        let ch = b.verify_ack(&a).unwrap();
        let id = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";
        let now = std::time::SystemTime::now()
            .duration_since(std::time::UNIX_EPOCH)
            .unwrap()
            .as_millis() as u64;
        let wire = ch.sign_legacy_list(id, id, id, id, now + 1000).unwrap();
        assert_eq!(wire["kind"], "legacy-list-v1");
        let raw = URL_SAFE_NO_PAD
            .decode(wire["claim_b64"].as_str().unwrap())
            .unwrap();
        let p: Value = serde_json::from_slice(&raw).unwrap();
        assert_eq!(p["owner_id"], id);
        assert_eq!(p["motor_incarnation"], ch.incarnation);
        assert_eq!(p["tool"], "list_processes");
        assert!(
            p.get("grant_id").is_none()
                && p.get("client_id").is_none()
                && p.get("native_session_id").is_none()
        );
        assert_eq!(wire["args_b64"], "e30");
        let signed = format!(
            "centraldark-native-legacy-list-v1\n{}\n{}\n{}",
            ch.nonce,
            wire["claim_b64"].as_str().unwrap(),
            wire["args_b64"].as_str().unwrap()
        );
        assert!(hmac::verify(
            &ch.key,
            signed.as_bytes(),
            &dehex(wire["mac"].as_str().unwrap()).unwrap()
        )
        .is_ok());
        assert!(ch.sign_legacy_list(id, id, id, id, now).is_err());
        assert!(ch.sign_legacy_list("bad", id, id, id, now + 1000).is_err());
    }
    #[test]
    fn ephemeral_channel_ack_tamper_and_receipt() {
        let b = Bootstrap::generate().unwrap();
        let b2 = Bootstrap::generate().unwrap();
        assert_ne!(b.nonce, b2.nonce);
        assert_ne!(b.incarnation, b2.incarnation);
        let mut bad = ack(&b);
        bad["native_policy_digest"] = json!("b".repeat(64));
        assert!(b.verify_ack(&bad).is_err());
        let good = ack(&b2);
        let channel = b2.verify_ack(&good).unwrap();
        let args = "{}";
        let claim = json!({"tool":"list_processes","motor_incarnation":channel.incarnation,"native_policy_digest":channel.policy_digest,"args_digest":format!("{:x}",Sha256::digest(args.as_bytes()))});
        let wire = channel.sign_receipt(&claim, args).unwrap();
        let data = format!(
            "centraldark-native-v1\n{}\n{}\n{}",
            channel.nonce,
            wire["claim_b64"].as_str().unwrap(),
            wire["args_b64"].as_str().unwrap()
        );
        assert!(hmac::verify(
            &channel.key,
            data.as_bytes(),
            &dehex(wire["mac"].as_str().unwrap()).unwrap()
        )
        .is_ok());
        assert!(channel.sign_receipt(&claim, "{ }").is_err());
    }
}

/* C13.6 candidate: private, exact child-to-parent acknowledgment. This does
 * not register a new capability or grant access to the visual owner. */
impl Channel {
    pub(crate) fn verify_parent_monitor_dispatch(
        &self,
        response: &Value,
        original_wire: &Value,
        dispatch: &crate::remote_tool_policy::NativeDispatch,
        now_ms: u64,
    ) -> Result<(), &'static str> {
        if dispatch.args() != &json!({}) {
            return Err("NATIVE_VISUAL_HANDOFF_BINDING_INVALID");
        }
        self.verify_monitor_handoff(response, original_wire, dispatch.receipt(), dispatch.args_bytes(), now_ms)
    }

    fn verify_monitor_handoff(
        &self,
        response: &Value,
        wire: &Value,
        receipt: &Value,
        canonical_args: &str,
        now_ms: u64,
    ) -> Result<(), &'static str> {
        let binding_invalid = "NATIVE_VISUAL_HANDOFF_BINDING_INVALID";
        if receipt["tool"] != "list_monitors"
            || canonical_args != "{}"
            || !self.tool_names.iter().any(|name| name == "list_monitors")
            || !receipt["deadline"].as_u64().is_some_and(|deadline| now_ms < deadline && deadline - now_ms <= 300_000)
            || self.sign_receipt(receipt, canonical_args)? != *wire
        {
            return Err(binding_invalid);
        }
        let response = response.as_object().filter(|o| o.len()==2 && o.get("content")==Some(&json!([]))).ok_or(binding_invalid)?;
        let meta = response.get("_meta").and_then(Value::as_object).filter(|o| o.len()==1).ok_or(binding_invalid)?;
        let ack = meta.get("centraldarkParentMonitorDispatch").and_then(Value::as_object)
            .filter(|o| o.len()==2 && o.get("v")==Some(&json!(1))).ok_or(binding_invalid)?;
        let mac = dehex(ack.get("mac").and_then(Value::as_str).ok_or(binding_invalid)?)?;
        let claim_b64 = wire["claim_b64"].as_str().ok_or(binding_invalid)?;
        let args_b64 = wire["args_b64"].as_str().ok_or(binding_invalid)?;
        let signed = format!("centraldark-parent-monitor-dispatch-v1\n{}\n{claim_b64}\n{args_b64}", self.nonce);
        hmac::verify(&self.key, signed.as_bytes(), &mac).map_err(|_| "NATIVE_VISUAL_HANDOFF_MAC_INVALID")
    }
}

#[cfg(test)]
mod visual_handoff_tests {
    use super::*;
    fn fixture() -> (Channel, Value) {
        let channel = Channel {
            nonce: "a".repeat(64), incarnation: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb".into(),
            key: hmac::Key::new(hmac::HMAC_SHA256, &[7u8;32]), policy_digest: "c".repeat(64),
            tool_names: vec!["list_monitors".into(), "list_processes".into()],
        };
        let receipt=json!({"tool":"list_monitors","owner_id":"aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
            "device_id":"aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa","call_id":"aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
            "claim_id":"cccccccc-cccc-4ccc-8ccc-cccccccccccc",
            "motor_incarnation":channel.incarnation,"native_policy_digest":channel.policy_digest,
            "args_digest":format!("{:x}",Sha256::digest(b"{}")),"deadline":2000});
        (channel,receipt)
    }
    fn ack(ch:&Channel,wire:&Value)->Value {
        let data=format!("centraldark-parent-monitor-dispatch-v1\n{}\n{}\n{}",ch.nonce,
            wire["claim_b64"].as_str().unwrap(),wire["args_b64"].as_str().unwrap());
        json!({"content":[],"_meta":{"centraldarkParentMonitorDispatch":{"v":1,"mac":hex(hmac::sign(&ch.key,data.as_bytes()).as_ref())}}})
    }
    #[test]
    fn exact_ack_accepts_only_known_visual_tool() {
        let (ch,receipt)=fixture();let wire=ch.sign_receipt(&receipt,"{}").unwrap();
        assert!(ch.verify_monitor_handoff(&ack(&ch,&wire),&wire,&receipt,"{}",1000).is_ok());
        let mut old=receipt.clone();old["tool"]=json!("list_processes");
        let old_wire=ch.sign_receipt(&old,"{}").unwrap();
        assert!(ch.verify_monitor_handoff(&ack(&ch,&old_wire),&old_wire,&old,"{}",1000).is_err());
    }
    #[test]
    fn rejects_cross_claim_or_device_or_stale_deadline() {
        let (ch,r)=fixture();let w=ch.sign_receipt(&r,"{}").unwrap();let a=ack(&ch,&w);
        for field in ["claim_id","device_id","owner_id","call_id"] {
            let mut other=r.clone();other[field]=json!("dddddddd-dddd-4ddd-8ddd-dddddddddddd");
            let other_wire=ch.sign_receipt(&other,"{}").unwrap();
            assert!(ch.verify_monitor_handoff(&a,&other_wire,&other,"{}",1000).is_err());
        }
        assert!(ch.verify_monitor_handoff(&a,&w,&r,"{}",2000).is_err());
        assert!(ch.verify_monitor_handoff(&a,&w,&r,"{ }",1000).is_err());
    }
    #[test]
    fn rejects_parent_mac_hybrid_marker_and_unknown_capability() {
        let (mut ch,r)=fixture();let w=ch.sign_receipt(&r,"{}").unwrap();let a=ack(&ch,&w);
        let mut forged=a.clone();
        forged["_meta"]["centraldarkParentMonitorDispatch"]["mac"]=w["mac"].clone();
        assert!(ch.verify_monitor_handoff(&forged,&w,&r,"{}",1000).is_err());
        let mut hybrid=a.clone();hybrid["content"]=json!([{"type":"text","text":"forbidden"}]);
        assert!(ch.verify_monitor_handoff(&hybrid,&w,&r,"{}",1000).is_err());
        let mut extra=a.clone();extra["_meta"]["centraldarkParentMonitorDispatch"]["purpose"]=json!("extra");
        assert!(ch.verify_monitor_handoff(&extra,&w,&r,"{}",1000).is_err());
        ch.tool_names=vec!["list_processes".into()];
        assert!(ch.verify_monitor_handoff(&a,&w,&r,"{}",1000).is_err());
    }
}


// Candidate for the next visual slice: a window reference is not authority.
// A separate verified native claim is still required for every tool. The
// opaque token binds the exact desktop target to the current verified child,
// owner, device, OAuth grant, client and both native/request sessions.
#[derive(Clone, Debug, PartialEq, Eq, serde::Serialize, serde::Deserialize)]
#[serde(deny_unknown_fields)]
pub(crate) struct VisualWindowTarget {
    pub display_id: u32,
    pub pid: u32,
    pub hwnd: String,
    pub process_start_ticks: u64,
    pub x: i32,
    pub y: i32,
    pub width: u32,
    pub height: u32,
}

impl VisualWindowTarget {
    fn valid(&self) -> bool {
        (1..=99).contains(&self.display_id)
            && self.pid > 0
            && self.hwnd.parse::<u64>().is_ok_and(|v| v > 0 && v.to_string() == self.hwnd)
            && self.process_start_ticks > 0
            && self.width > 0
            && self.height > 0
    }
}

#[derive(serde::Serialize, serde::Deserialize)]
#[serde(deny_unknown_fields)]
struct VisualWindowToken {
    v: u8,
    target: VisualWindowTarget,
    expires_at: u64,
}

impl Channel {
    const WINDOW_TOKEN_TTL_MS: u64 = 90_000;

    fn visual_window_context(&self, receipt: &Value, now_ms: u64) -> Result<String, &'static str> {
        let error = "NATIVE_VISUAL_WINDOW_CONTEXT_INVALID";
        if receipt["motor_incarnation"] != self.incarnation
            || receipt["native_policy_digest"] != self.policy_digest
            || receipt["constraints"]["access_boundary"] != "native_local_machine"
            || !receipt["deadline"].as_u64().is_some_and(|d| now_ms < d && d - now_ms <= 300_000)
        {
            return Err(error);
        }
        let mut values = Vec::new();
        for field in ["owner_id","device_id","grant_id","client_id","request_session_id","native_session_id"] {
            values.push(receipt[field].as_str().filter(|s| !s.is_empty()&&s.len()<=512&&!s.chars().any(char::is_control)).ok_or(error)?);
        }
        values.push(&self.incarnation);
        values.push(&self.policy_digest);
        let bytes=serde_json::to_vec(&values).map_err(|_|error)?;
        Ok(URL_SAFE_NO_PAD.encode(bytes))
    }

    fn mint_visual_target(&self, receipt:&Value, target:VisualWindowTarget, now_ms:u64)->Result<String,&'static str>{
        let error="NATIVE_VISUAL_WINDOW_TOKEN_INVALID";
        if receipt["tool"]!="list_windows"||!target.valid()||!self.tool_names.iter().any(|t|t=="list_windows"){
            return Err(error);
        }
        let context=self.visual_window_context(receipt,now_ms)?;
        let payload=VisualWindowToken{v:1,target,expires_at:now_ms.checked_add(Self::WINDOW_TOKEN_TTL_MS).ok_or(error)?};
        let bytes=serde_json::to_vec(&payload).map_err(|_|error)?;
        let encoded=URL_SAFE_NO_PAD.encode(bytes);
        let message=format!("centraldark-visual-window-v1\n{}\n{context}\n{encoded}",self.nonce);
        Ok(format!("{encoded}.{}",hex(hmac::sign(&self.key,message.as_bytes()).as_ref())))
    }

    fn check_visual_target(&self,receipt:&Value,token:&str,now_ms:u64)->Result<VisualWindowTarget,&'static str>{
        let error="NATIVE_VISUAL_WINDOW_TOKEN_INVALID";
        let tool=receipt["tool"].as_str().ok_or(error)?;
        if !matches!(tool,"get_window_state"|"capture_window"|"move_agent_cursor"|"interact_with_window"|"set_halo_state")
            || !self.tool_names.iter().any(|t|t==tool) || token.len()>2048 {return Err(error);}
        let context=self.visual_window_context(receipt,now_ms)?;
        let (encoded,mac)=token.split_once('.').ok_or(error)?;
        let mac=dehex(mac).map_err(|_|error)?;
        let message=format!("centraldark-visual-window-v1\n{}\n{context}\n{encoded}",self.nonce);
        hmac::verify(&self.key,message.as_bytes(),&mac).map_err(|_|error)?;
        let bytes=URL_SAFE_NO_PAD.decode(encoded).map_err(|_|error)?;
        if URL_SAFE_NO_PAD.encode(&bytes)!=encoded{return Err(error);}
        let payload:VisualWindowToken=serde_json::from_slice(&bytes).map_err(|_|error)?;
        if payload.v!=1||!payload.target.valid()||payload.expires_at<=now_ms||payload.expires_at-now_ms>Self::WINDOW_TOKEN_TTL_MS{return Err(error);}
        Ok(payload.target)
    }

    pub(crate) fn mint_visual_window_token(&self,dispatch:&crate::remote_tool_policy::NativeDispatch,target:VisualWindowTarget,now_ms:u64)->Result<String,&'static str>{
        self.mint_visual_target(dispatch.receipt(),target,now_ms)
    }
    pub(crate) fn verify_visual_window_token(&self,dispatch:&crate::remote_tool_policy::NativeDispatch,token:&str,now_ms:u64)->Result<VisualWindowTarget,&'static str>{
        self.check_visual_target(dispatch.receipt(),token,now_ms)
    }
}

#[cfg(test)]
mod visual_window_token_tests {
    use super::*;
    fn fixture()->(Channel,Value,VisualWindowTarget){
        let ch=Channel{nonce:"a".repeat(64),incarnation:"fixture-boot".into(),key:hmac::Key::new(hmac::HMAC_SHA256,&[9u8;32]),policy_digest:"b".repeat(64),
            tool_names:vec!["list_windows".into(),"get_window_state".into(),"capture_window".into(),"list_processes".into()]};
        let receipt=json!({"tool":"list_windows","owner_id":"owner","device_id":"device","grant_id":"grant","client_id":"client",
           "request_session_id":"request","native_session_id":"native","motor_incarnation":ch.incarnation,"native_policy_digest":ch.policy_digest,
           "constraints":{"access_boundary":"native_local_machine"},"deadline":100_000});
        let target=VisualWindowTarget{display_id:2,pid:42,hwnd:"123456".into(),process_start_ticks:777,x:-500,y:100,width:640,height:480};
        (ch,receipt,target)
    }
    #[test]
    fn permits_only_exact_target_across_authorized_tools_in_same_context(){
        let (ch,mut receipt,target)=fixture();
        let token=ch.mint_visual_target(&receipt,target.clone(),1_000).unwrap();
        receipt["tool"]=json!("capture_window");
        assert_eq!(ch.check_visual_target(&receipt,&token,2_000).unwrap(),target);
        receipt["tool"]=json!("get_window_state");
        assert!(ch.check_visual_target(&receipt,&token,2_000).is_ok());
        receipt["tool"]=json!("list_processes");
        assert!(ch.check_visual_target(&receipt,&token,2_000).is_err());
    }
    #[test]
    fn rejects_cross_scope_tamper_expiry_and_invalid_target(){
        let (ch,receipt,target)=fixture();
        let token=ch.mint_visual_target(&receipt,target.clone(),1_000).unwrap();
        let mut get=receipt.clone();get["tool"]=json!("get_window_state");
        for field in ["owner_id","device_id","grant_id","client_id","request_session_id","native_session_id","motor_incarnation","native_policy_digest"]{
            let mut other=get.clone();other[field]=json!("different");assert!(ch.check_visual_target(&other,&token,2_000).is_err(),"{field}");
        }
        assert!(ch.check_visual_target(&get,&token,91_000).is_err());
        let mut tampered=token.clone();tampered.push('0');assert!(ch.check_visual_target(&get,&tampered,2_000).is_err());
        let mut other=get.clone();other["constraints"]["access_boundary"]=json!("confined_roots");assert!(ch.check_visual_target(&other,&token,2_000).is_err());
        let mut invalid=target;invalid.process_start_ticks=0;assert!(ch.mint_visual_target(&receipt,invalid,1_000).is_err());
    }
}



// C13.7 extends the existing private acknowledgment to the three narrowly
// scoped window reads. The monitor marker and its domain remain unchanged.
impl Channel {
    pub(crate) fn verify_parent_visual_dispatch(
        &self,response:&Value,wire:&Value,dispatch:&crate::remote_tool_policy::NativeDispatch,now_ms:u64
    )->Result<(), &'static str>{
        let tool=dispatch.receipt()["tool"].as_str().ok_or("NATIVE_VISUAL_HANDOFF_BINDING_INVALID")?;
        if tool=="list_monitors"{return self.verify_parent_monitor_dispatch(response,wire,dispatch,now_ms);}
        self.verify_window_handoff(response,wire,dispatch.receipt(),dispatch.args_bytes(),now_ms)
    }
    fn verify_window_handoff(&self,response:&Value,wire:&Value,receipt:&Value,canonical_args:&str,now_ms:u64)->Result<(), &'static str>{
        let err="NATIVE_VISUAL_HANDOFF_BINDING_INVALID";
        let tool=receipt["tool"].as_str().ok_or(err)?;
        if !matches!(tool,"list_windows"|"get_window_state"|"capture_window"|"set_halo_state"|"move_agent_cursor"|"interact_with_window")
            || !self.tool_names.iter().any(|name|name==tool)
            || self.visual_window_context(receipt,now_ms).is_err()
            || self.sign_receipt(receipt,canonical_args)?!=*wire {
            return Err(err);
        }
        let args:Value=serde_json::from_str(canonical_args).map_err(|_|err)?;
        if matches!(tool,"set_halo_state"|"move_agent_cursor"|"interact_with_window"){
            if !crate::remote_tool_policy::visual_effect_arguments(tool,&args){return Err(err);}
            let approval=receipt["approval"].as_object().filter(|a|a.len()==4).ok_or(err)?;
            if !receipt["claim_id"].as_str().is_some_and(|s|!s.is_empty())||!receipt["args_digest"].as_str().is_some_and(|s|s.len()==64){return Err(err);}
            if approval.get("claim_id")!=receipt.get("claim_id")||approval.get("args_digest")!=receipt.get("args_digest")||
                approval.get("effect").and_then(Value::as_str)!=Some(tool)||
                !approval.get("expires_at").and_then(Value::as_u64).is_some_and(|expiry|expiry>now_ms && receipt["deadline"].as_u64().is_some_and(|deadline|expiry<=deadline)){
                return Err(err);
            }
        }else{
            let args=args.as_object().filter(|o|o.len()==1).ok_or(err)?;
            if tool=="list_windows"{
                if !args.get("display_id").and_then(Value::as_u64).is_some_and(|id|(1..=99).contains(&id)){return Err(err);}
            }else if !args.get("window_token").and_then(Value::as_str).is_some_and(|s|s.len()>=8&&s.len()<=2048){
                return Err(err);
            }
        }
        let response=response.as_object().filter(|o|o.len()==2&&o.get("content")==Some(&json!([]))).ok_or(err)?;
        let meta=response.get("_meta").and_then(Value::as_object).filter(|o|o.len()==1).ok_or(err)?;
        let ack=meta.get("centraldarkParentVisualDispatch").and_then(Value::as_object)
            .filter(|o|o.len()==2&&o.get("v")==Some(&json!(1))).ok_or(err)?;
        let signature=dehex(ack.get("mac").and_then(Value::as_str).ok_or(err)?)?;
        let claim_b64=wire["claim_b64"].as_str().ok_or(err)?;
        let args_b64=wire["args_b64"].as_str().ok_or(err)?;
        let signed=format!("centraldark-parent-visual-dispatch-v1\n{}\n{claim_b64}\n{args_b64}",self.nonce);
        hmac::verify(&self.key,signed.as_bytes(),&signature).map_err(|_|"NATIVE_VISUAL_HANDOFF_MAC_INVALID")
    }
}

#[cfg(test)]
mod visual_window_handoff_tests{
    use super::*;
    fn fixture()->(Channel,Value){
        let channel=Channel{nonce:"a".repeat(64),incarnation:"boot".into(),key:hmac::Key::new(hmac::HMAC_SHA256,&[4u8;32]),policy_digest:"b".repeat(64),tool_names:vec!["list_windows".into(),"get_window_state".into(),"capture_window".into()]};
        let r=json!({"tool":"list_windows","owner_id":"o","device_id":"d","grant_id":"g","client_id":"c","request_session_id":"r","native_session_id":"n","motor_incarnation":channel.incarnation,"native_policy_digest":channel.policy_digest,"constraints":{"access_boundary":"native_local_machine"},"deadline":20_000});
        (channel,r)
    }
    fn wire_ack(c:&Channel,r:&mut Value,args:&str)->(Value,Value){
        r["args_digest"]=json!(format!("{:x}",Sha256::digest(args.as_bytes())));
        let wire=c.sign_receipt(r,args).unwrap();
        let data=format!("centraldark-parent-visual-dispatch-v1\n{}\n{}\n{}",c.nonce,wire["claim_b64"].as_str().unwrap(),wire["args_b64"].as_str().unwrap());
        let ack=json!({"content":[],"_meta":{"centraldarkParentVisualDispatch":{"v":1,"mac":hex(hmac::sign(&c.key,data.as_bytes()).as_ref())}}});
        (wire,ack)
    }
    #[test]
    fn exact_effect_receipt_requires_claim_and_matching_approval(){
        let (mut ch,mut r)=fixture();
        ch.tool_names.push("set_halo_state".into());
        r["tool"]=json!("set_halo_state");
        r["claim_id"]=json!("fixture-exact-claim");
        let args=serde_json::to_string(&json!({"window_token":format!("fixture.{}","a".repeat(64)),"state":"working"})).unwrap();
        let digest=format!("{:x}",Sha256::digest(args.as_bytes()));
        r["approval"]=json!({"claim_id":"fixture-exact-claim","args_digest":digest,"effect":"set_halo_state","expires_at":15_000});
        let (wire,ack)=wire_ack(&ch,&mut r,&args);
        assert!(ch.verify_window_handoff(&ack,&wire,&r,&args,1_000).is_ok());
        for (key,value) in [("claim_id",json!("other")),("args_digest",json!("b".repeat(64))),("effect",json!("move_agent_cursor")),("expires_at",json!(500)),("expires_at",json!(21_000))]{
            let mut bad=r.clone();bad["approval"][key]=value;
            let (w,a)=wire_ack(&ch,&mut bad,&args);
            assert!(ch.verify_window_handoff(&a,&w,&bad,&args,1_000).is_err(),"{key}");
        }
        let mut missing=r.clone();missing.as_object_mut().unwrap().remove("approval");
        let (w,a)=wire_ack(&ch,&mut missing,&args);
        assert!(ch.verify_window_handoff(&a,&w,&missing,&args,1_000).is_err());
    }
    #[test]
    fn exact_window_reads_and_domain_binding(){
        let (ch,mut r)=fixture();let a=r#"{"display_id":3}"#;
        let (wire,ack)=wire_ack(&ch,&mut r,a);
        assert!(ch.verify_window_handoff(&ack,&wire,&r,a,1_000).is_ok());
        let mut other=r.clone();other["tool"]=json!("capture_window");let token=r#"{"window_token":"opaque-ref"}"#;
        let (w2,a2)=wire_ack(&ch,&mut other,token);
        assert!(ch.verify_window_handoff(&a2,&w2,&other,token,1_000).is_ok());
        assert!(ch.verify_window_handoff(&ack,&w2,&other,token,1_000).is_err());
        assert!(ch.verify_window_handoff(&a2,&w2,&other,token,20_000).is_err());
    }
    #[test]
    fn rejects_schema_scope_content_and_wrong_tool(){
        let (ch,mut r)=fixture();
        for a in [r#"{"display_id":0}"#,r#"{"display_id":100}"#,r#"{"display_id":1,"extra":true}"#]{
            let(w,ack)=wire_ack(&ch,&mut r,a);assert!(ch.verify_window_handoff(&ack,&w,&r,a,1_000).is_err());
        }
        let a=r#"{"display_id":3}"#;
        let(w,mut ack)=wire_ack(&ch,&mut r,a);
        ack["content"]=json!([{"type":"text","text":"not private"}]);assert!(ch.verify_window_handoff(&ack,&w,&r,a,1_000).is_err());
        let mut r2=r.clone();r2["tool"]=json!("list_processes");let(w,ack)=wire_ack(&ch,&mut r2,a);assert!(ch.verify_window_handoff(&ack,&w,&r2,a,1_000).is_err());
    }
}



// Session labels are private, deterministic for one authenticated window
// reference, and cannot be chosen by the remote caller.
impl Channel {
    pub(crate) fn visual_cua_session(&self,dispatch:&crate::remote_tool_policy::NativeDispatch,token:&str,now_ms:u64)->Result<String,&'static str>{
        self.verify_visual_window_token(dispatch,token,now_ms)?;
        let context=self.visual_window_context(dispatch.receipt(),now_ms)?;
        let message=format!("centraldark-visual-cua-session-v1\n{}\n{context}\n{token}",self.nonce);
        let tag=hmac::sign(&self.key,message.as_bytes());
        Ok(hex(&tag.as_ref()[..16]))
    }
}

