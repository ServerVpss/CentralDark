//! Read-only presentation bridge for the repo-owned PowerShell update server.
//! The webview receives data through commands, never a loopback URL or network permission.

use std::{sync::Arc, time::Duration};

use serde::{Deserialize, Serialize};
use tauri::State;

use crate::{AppMode, AppState};

#[derive(Debug, Deserialize, Serialize)]
pub struct Snapshot {
    pub status: String,
    pub message: String,
    pub elapsed_seconds: u64,
    pub receipt: Option<String>,
}

fn client() -> Result<reqwest::Client, String> {
    reqwest::Client::builder()
        .no_proxy()
        .timeout(Duration::from_secs(5))
        .build()
        .map_err(|err| err.to_string())
}

fn presentation_port(state: &AppState) -> Result<u16, String> {
    if state.mode != AppMode::Presentation {
        return Err("presentation bridge is unavailable outside presentation mode".into());
    }
    state
        .presentation_port
        .ok_or_else(|| "presentation port is missing".into())
}

async fn read_snapshot(port: u16) -> Result<Snapshot, String> {
    let response = client()?
        .get(format!("http://127.0.0.1:{port}/progress"))
        .send()
        .await
        .map_err(|err| err.to_string())?
        .error_for_status()
        .map_err(|err| err.to_string())?;
    let body = response.text().await.map_err(|err| err.to_string())?;
    let snapshot: Snapshot = serde_json::from_str(&body).map_err(|err| err.to_string())?;
    if !matches!(
        snapshot.status.as_str(),
        "running" | "done" | "manual" | "error"
    ) {
        return Err("invalid presentation status".into());
    }
    Ok(snapshot)
}

async fn acknowledge(port: u16, receipt: &str) -> Result<(), String> {
    if receipt.len() != 32 || !receipt.bytes().all(|b| b.is_ascii_hexdigit()) {
        return Err("invalid presentation receipt".into());
    }
    let response = client()?
        .post(format!("http://127.0.0.1:{port}/ack/{receipt}"))
        .send()
        .await
        .map_err(|err| err.to_string())?;
    if response.status() != reqwest::StatusCode::NO_CONTENT {
        return Err(format!(
            "presentation acknowledgement failed: {}",
            response.status()
        ));
    }
    Ok(())
}

async fn announce_ready(port: u16) -> Result<(), String> {
    let response = client()?
        .post(format!("http://127.0.0.1:{port}/ready"))
        .send()
        .await
        .map_err(|err| err.to_string())?;
    if response.status() != reqwest::StatusCode::NO_CONTENT {
        return Err(format!("presentation readiness failed: {}", response.status()));
    }
    Ok(())
}

#[tauri::command]
pub async fn presentation_ready(state: State<'_, Arc<AppState>>) -> Result<(), String> {
    announce_ready(presentation_port(&state)?).await
}

#[tauri::command]
pub async fn presentation_snapshot(state: State<'_, Arc<AppState>>) -> Result<Snapshot, String> {
    read_snapshot(presentation_port(&state)?).await
}

#[tauri::command]
pub async fn presentation_ack(
    state: State<'_, Arc<AppState>>,
    receipt: String,
) -> Result<(), String> {
    acknowledge(presentation_port(&state)?, &receipt).await
}

#[cfg(test)]
mod tests {
    use super::{acknowledge, announce_ready, read_snapshot};
    use tokio::{
        io::{AsyncReadExt, AsyncWriteExt},
        net::TcpListener,
    };

    #[tokio::test]
    async fn bridge_reads_status_and_acks_exact_receipt_on_loopback() {
        let listener = TcpListener::bind("127.0.0.1:0").await.unwrap();
        let port = listener.local_addr().unwrap().port();
        let receipt = "0123456789abcdef0123456789abcdef";
        let server = tokio::spawn(async move {
            let (mut stream, _) = listener.accept().await.unwrap();
            let mut request = [0u8; 1024];
            let n = stream.read(&mut request).await.unwrap();
            assert!(String::from_utf8_lossy(&request[..n]).starts_with("GET /progress "));
            let body = format!("{{\"status\":\"done\",\"message\":\"Update complete.\",\"elapsed_seconds\":12,\"receipt\":\"{receipt}\"}}");
            stream.write_all(format!("HTTP/1.1 200 OK\r\nContent-Type: application/json\r\nContent-Length: {}\r\nConnection: close\r\n\r\n{body}", body.len()).as_bytes()).await.unwrap();
            let (mut stream, _) = listener.accept().await.unwrap();
            let n = stream.read(&mut request).await.unwrap();
            assert!(String::from_utf8_lossy(&request[..n])
                .starts_with(&format!("POST /ack/{receipt} ")));
            stream
                .write_all(
                    b"HTTP/1.1 204 No Content\r\nContent-Length: 0\r\nConnection: close\r\n\r\n",
                )
                .await
                .unwrap();
        });
        let state = read_snapshot(port).await.unwrap();
        assert_eq!(state.status, "done");
        assert_eq!(state.elapsed_seconds, 12);
        acknowledge(port, state.receipt.as_deref().unwrap())
            .await
            .unwrap();
        server.await.unwrap();
    }

    #[tokio::test]
    async fn bridge_rejects_bad_receipts_before_network_access() {
        assert!(acknowledge(1, "../progress").await.is_err());
        assert!(acknowledge(1, "0000000000000000000000000000000g")
            .await
            .is_err());
    }

    #[tokio::test]
    async fn ready_uses_the_existing_loopback_server() {
        let listener = TcpListener::bind("127.0.0.1:0").await.unwrap();
        let port = listener.local_addr().unwrap().port();
        let server = tokio::spawn(async move {
            let (mut stream, _) = listener.accept().await.unwrap();
            let mut request = [0u8; 1024];
            let n = stream.read(&mut request).await.unwrap();
            assert!(String::from_utf8_lossy(&request[..n]).starts_with("POST /ready "));
            stream.write_all(b"HTTP/1.1 204 No Content\r\nContent-Length: 0\r\nConnection: close\r\n\r\n").await.unwrap();
        });
        announce_ready(port).await.unwrap();
        server.await.unwrap();
    }
}
