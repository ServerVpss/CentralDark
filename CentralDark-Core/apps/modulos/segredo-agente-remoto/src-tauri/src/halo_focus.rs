//! !RASTRO: O Halo e o unico renderer do foco visual; Cua continua dono do cursor.
//! @owner: centraldark-halo-main
//! @doc_ref: docs/RELEASE.md
//! @last_updated: 2026-11-19T08:55:00Z
//! A geometria especifica de janela e validada no Windows (PID+HWND+foreground).
//! Qualquer alvo indisponivel falha fechado: nenhuma tela secundaria acende.
use crate::state::HaloTarget;
use std::sync::atomic::{AtomicBool, Ordering};
use std::sync::Arc;
use std::time::Duration;
use tauri::{AppHandle, Manager, Monitor, PhysicalPosition, PhysicalSize};

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub struct Region {
    pub x: i32,
    pub y: i32,
    pub width: u32,
    pub height: u32,
}
impl Region {
    fn from_monitor(m: &Monitor) -> Self {
        let p = m.position();
        let s = m.size();
        Self {
            x: p.x,
            y: p.y,
            width: s.width,
            height: s.height,
        }
    }
    fn overlap(self, other: Self) -> u64 {
        let left = (self.x as i64).max(other.x as i64);
        let top = (self.y as i64).max(other.y as i64);
        let right = (self.x as i64 + self.width as i64).min(other.x as i64 + other.width as i64);
        let bottom = (self.y as i64 + self.height as i64).min(other.y as i64 + other.height as i64);
        if right <= left || bottom <= top {
            0
        } else {
            ((right - left) * (bottom - top)) as u64
        }
    }
    fn origin(self) -> (i32, i32) {
        (
            self.x.saturating_add((self.width / 2) as i32),
            self.y.saturating_add((self.height / 3) as i32),
        )
    }
}

#[cfg(windows)]
fn live_window(pid: u32, handle: u64) -> Option<Region> {
    use windows_sys::Win32::Foundation::RECT;
    use windows_sys::Win32::UI::WindowsAndMessaging::{
        GetForegroundWindow, GetWindowRect, GetWindowThreadProcessId, IsIconic, IsWindow,
        IsWindowVisible,
    };
    if handle == 0 || pid == 0 {
        return None;
    }
    let hwnd = handle as *mut std::ffi::c_void;
    // Foreground gate: nao colorir um aplicativo diferente por cima de outra janela.
    unsafe {
        if IsWindow(hwnd) == 0
            || IsWindowVisible(hwnd) == 0
            || IsIconic(hwnd) != 0
            || GetForegroundWindow() != hwnd
        {
            return None;
        }
        let mut actual_pid: u32 = 0;
        GetWindowThreadProcessId(hwnd, &mut actual_pid);
        if actual_pid != pid {
            return None;
        }
        let mut r = RECT::default();
        if GetWindowRect(hwnd, &mut r) == 0
            || r.right <= r.left
            || r.bottom <= r.top
            || r.left <= -30000
            || r.top <= -30000
        {
            return None;
        }
        Some(Region {
            x: r.left,
            y: r.top,
            width: (r.right - r.left) as u32,
            height: (r.bottom - r.top) as u32,
        })
    }
}
#[cfg(not(windows))]
fn live_window(_pid: u32, _handle: u64) -> Option<Region> {
    None
}

/// !RASTRO: seleciona uma unica superficie Halo; ALL mantem comportamento legado.
pub fn selection(monitors: &[Monitor], target: &HaloTarget) -> Option<(usize, Option<Region>)> {
    match target {
        HaloTarget::All => None,
        HaloTarget::Monitor {
            x,
            y,
            width,
            height,
        } => monitors
            .iter()
            .position(|m| {
                Region::from_monitor(m)
                    == Region {
                        x: *x,
                        y: *y,
                        width: *width,
                        height: *height,
                    }
            })
            .map(|i| (i, None)),
        HaloTarget::Window { pid, hwnd } => {
            let rect = live_window(*pid, *hwnd)?;
            monitors
                .iter()
                .enumerate()
                .map(|(i, m)| (i, Region::from_monitor(m).overlap(rect)))
                .filter(|(_, area)| *area > 0)
                .max_by_key(|(_, area)| *area)
                .map(|(i, _)| (i, Some(rect)))
        }
    }
}

/// !RASTRO: acompanha o HWND ja autorizado sem alterar foco, mouse, ou aplicativo.
/// Somente a janela selecionada ganha uma moldura Halo. O restante fica oculto.
pub fn refresh_window(app: &AppHandle, target: &HaloTarget) {
    if !matches!(target, HaloTarget::Window { .. }) {
        return;
    }
    let Ok(mut monitors) = app.available_monitors() else {
        return;
    };
    monitors.sort_by_key(|m| {
        (
            m.position().x,
            m.position().y,
            m.size().width,
            m.size().height,
        )
    });
    let selected = selection(&monitors, target);
    for (i, _) in monitors.iter().enumerate() {
        let label = format!("overlay-{i}");
        if let Some(win) = app.get_webview_window(&label) {
            if let Some((which, Some(rect))) = selected {
                if which == i {
                    let positioned = win
                        .set_position(PhysicalPosition::new(rect.x, rect.y))
                        .is_ok();
                    let sized = win
                        .set_size(PhysicalSize::new(rect.width, rect.height))
                        .is_ok();
                    if positioned && sized {
                        let _ = win.set_ignore_cursor_events(true);
                        let _ = win.show();
                    } else {
                        let _ = win.hide();
                    }
                    continue;
                }
            }
            let _ = win.hide();
        }
    }
}

pub fn cursor_point(app: &AppHandle, target: &HaloTarget) -> Option<(i32, i32)> {
    let mut monitors = app.available_monitors().ok()?;
    monitors.sort_by_key(|m| {
        (
            m.position().x,
            m.position().y,
            m.size().width,
            m.size().height,
        )
    });
    match target {
        HaloTarget::All => monitors
            .iter()
            .max_by_key(|m| m.position().x)
            .map(|m| Region::from_monitor(m).origin()),
        _ => {
            let (i, window) = selection(&monitors, target)?;
            Some(
                window
                    .unwrap_or_else(|| Region::from_monitor(&monitors[i]))
                    .origin(),
            )
        }
    }
}

fn cua_path() -> Option<std::path::PathBuf> {
    if let Some(p) = std::env::var_os("HERMES_CUA_DRIVER_CMD") {
        let p: std::path::PathBuf = p.into();
        if p.is_file() {
            return Some(p);
        }
    }
    let p = std::path::PathBuf::from(std::env::var_os("LOCALAPPDATA")?)
        .join("Programs")
        .join("Cua")
        .join("cua-driver")
        .join("bin")
        .join("cua-driver.exe");
    p.is_file().then_some(p)
}

/// !RASTRO: Cua CLI nao pode abrir console nem tomar o foreground do alvo Halo.
/// @owner: centraldark-halo-main @doc_ref: docs/RELEASE.md
/// @last_updated: 2026-11-19T09:33:00Z
fn cua_command(driver: &std::path::Path) -> std::process::Command {
    let mut command = std::process::Command::new(driver);
    #[cfg(windows)]
    {
        use std::os::windows::process::CommandExt;
        command.creation_flags(0x0800_0000); // CREATE_NO_WINDOW: mesmo Cua, sem terminal.
    }
    command
}
fn call(
    driver: &std::path::Path,
    sid: &str,
    operation: &str,
    payload: serde_json::Value,
) -> Result<(), String> {
    let mut args = payload.as_object().cloned().ok_or("CUA_PAYLOAD_INVALID")?;
    args.insert(
        "session".to_owned(),
        serde_json::Value::String(sid.to_owned()),
    );
    let answer = cua_command(driver)
        .arg("call")
        .arg(operation)
        .arg(serde_json::Value::Object(args).to_string())
        .output()
        .map_err(|e| format!("CUA_CALL_IO {operation}: {e}"))?;
    if !answer.status.success() {
        return Err(format!(
            "CUA_CALL_FAILED {operation}: {}",
            String::from_utf8_lossy(&answer.stderr)
        ));
    }
    let value: serde_json::Value = serde_json::from_slice(&answer.stdout)
        .map_err(|_| format!("CUA_RESPONSE_INVALID {operation}"))?;
    if value.get("isError").and_then(|v| v.as_bool()) == Some(true)
        || value.get("is_error").and_then(|v| v.as_bool()) == Some(true)
        || value.get("ok").and_then(|v| v.as_bool()) == Some(false)
    {
        return Err(format!("CUA_LOGICAL_ERROR {operation}"));
    }
    Ok(())
}

/// !RASTRO: pisca o cursor Cua nativo, sem overlay Hermes ou controle do mouse fisico.
pub fn start_cua_blink(point: (i32, i32), active: Arc<AtomicBool>) {
    if active
        .compare_exchange(false, true, Ordering::AcqRel, Ordering::Acquire)
        .is_err()
    {
        log::info!("Halo Cua: piscada anterior ainda ativa");
        return;
    }
    std::thread::spawn(move || {
        let result = (|| -> Result<(), String> {
            let driver = cua_path().ok_or("CUA_DRIVER_NOT_FOUND")?;
            let status = cua_command(&driver)
                .arg("status")
                .output()
                .map_err(|e| format!("CUA_STATUS_IO: {e}"))?;
            if !status.status.success()
                || String::from_utf8_lossy(&status.stdout).contains("not running")
            {
                return Err("CUA_DRIVER_NOT_RUNNING".into());
            }
            let sid = format!(
                "centraldark-halo-{}-{}",
                std::process::id(),
                crate::state::unix_time_ms()
            );
            call(&driver, &sid, "start_session", serde_json::json!({}))?;
            let blink = (|| -> Result<(), String> {
                for cycle in 0..3 {
                    call(
                        &driver,
                        &sid,
                        "set_agent_cursor_enabled",
                        serde_json::json!({"enabled":true}),
                    )?;
                    call(
                        &driver,
                        &sid,
                        "move_cursor",
                        serde_json::json!({
                            "scope":"window","x":point.0.saturating_add(cycle*12),"y":point.1
                        }),
                    )?;
                    std::thread::sleep(Duration::from_millis(800));
                    call(
                        &driver,
                        &sid,
                        "set_agent_cursor_enabled",
                        serde_json::json!({"enabled":false}),
                    )?;
                    std::thread::sleep(Duration::from_millis(350));
                }
                Ok(())
            })();
            let cleanup = call(&driver, &sid, "end_session", serde_json::json!({}));
            blink.and(cleanup)
        })();
        match result {
            Ok(()) => log::info!("Halo Cua: 3 piscadas concluidas e sessao limpa"),
            Err(e) => log::warn!("Halo Cua: {e}"),
        }
        active.store(false, Ordering::Release);
    });
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn overlap_is_measured_without_guessing_a_monitor() {
        let a = Region {
            x: 0,
            y: 0,
            width: 100,
            height: 100,
        };
        let b = Region {
            x: 70,
            y: 30,
            width: 100,
            height: 100,
        };
        assert_eq!(a.overlap(b), 2100);
    }
}

/* C13.6 candidate: read-only monitor projection for the existing native visual owner.
 * No command, IPC route or remote grant is registered by this helper. */
#[cfg(windows)]
#[derive(Clone, Copy, Debug, Eq, PartialEq, serde::Serialize)]
pub(crate) struct VisualMonitor {
    pub display_id: u32,
    pub primary: bool,
    pub x: i32,
    pub y: i32,
    pub width: u32,
    pub height: u32,
}

#[cfg(windows)]
fn visual_display_id(name: Option<&str>) -> Result<u32, &'static str> {
    let suffix = name
        .and_then(|n| n.strip_prefix(r"\\.\DISPLAY"))
        .ok_or("VISUAL_DISPLAY_ID_UNAVAILABLE")?;
    if suffix.is_empty() || !suffix.bytes().all(|b| b.is_ascii_digit()) {
        return Err("VISUAL_DISPLAY_ID_UNAVAILABLE");
    }
    let id = suffix.parse::<u32>().map_err(|_| "VISUAL_DISPLAY_ID_UNAVAILABLE")?;
    if !(1..=99).contains(&id) || id.to_string() != suffix {
        return Err("VISUAL_DISPLAY_ID_UNAVAILABLE");
    }
    Ok(id)
}

#[cfg(windows)]
fn validate_visual_monitors(mut rows: Vec<VisualMonitor>) -> Result<Vec<VisualMonitor>, &'static str> {
    if rows.is_empty() || rows.len() > 99 {
        return Err("VISUAL_MONITOR_COUNT_INVALID");
    }
    rows.sort_by_key(|m| m.display_id);
    if rows.iter().filter(|m| m.primary).count() != 1 ||
        rows.iter().any(|m| !(1..=99).contains(&m.display_id) || m.width == 0 || m.height == 0) ||
        rows.windows(2).any(|pair| pair[0].display_id == pair[1].display_id) {
        return Err("VISUAL_MONITOR_TOPOLOGY_CHANGED");
    }
    Ok(rows)
}

/// Canonical native monitor discovery. Call only from the authenticated visual
/// dispatch after the grant/claim succeeds; the monitor ID is not a grant.
#[cfg(windows)]
pub(crate) fn visual_monitor_snapshot(app: &AppHandle) -> Result<Vec<VisualMonitor>, &'static str> {
    let monitors = app.available_monitors().map_err(|_| "VISUAL_MONITORS_UNAVAILABLE")?;
    if monitors.is_empty() || monitors.len() > 99 {
        return Err("VISUAL_MONITOR_COUNT_INVALID");
    }
    let primary = app.primary_monitor().map_err(|_| "VISUAL_MONITORS_UNAVAILABLE")?
        .ok_or("VISUAL_PRIMARY_UNAVAILABLE")?;
    let primary_id = visual_display_id(primary.name().map(String::as_str))?;
    let primary_region = Region::from_monitor(&primary);
    let mut rows = Vec::with_capacity(monitors.len());
    for monitor in &monitors {
        let display_id = visual_display_id(monitor.name().map(String::as_str))?;
        let region = Region::from_monitor(monitor);
        if display_id == primary_id && region != primary_region {
            return Err("VISUAL_MONITOR_TOPOLOGY_CHANGED");
        }
        rows.push(VisualMonitor { display_id, primary: display_id == primary_id,
            x: region.x, y: region.y, width: region.width, height: region.height });
    }
    validate_visual_monitors(rows)
}

#[cfg(all(test, windows))]
mod visual_monitor_snapshot_tests {
    use super::*;
    fn fixture(id: u32, primary: bool, x: i32, y: i32) -> VisualMonitor {
        VisualMonitor { display_id: id, primary, x, y, width: 1920, height: 1080 }
    }
    #[test]
    fn accepts_exact_windows_display_id_only() {
        assert_eq!(visual_display_id(Some(r"\\.\DISPLAY3")), Ok(3));
        for value in [None, Some("DISPLAY3"), Some(r"\\.\DISPLAY0"), Some(r"\\.\DISPLAY01"), Some(r"\\.\DISPLAY100"), Some(r"\\.\DISPLAY2x")] {
            assert!(visual_display_id(value).is_err());
        }
    }
    #[test]
    fn preserves_negative_coordinates_without_names_and_sorts() {
        let rows = validate_visual_monitors(vec![fixture(3,true,0,0),fixture(2,false,-1080,-840)]).unwrap();
        assert_eq!(rows[0].display_id,2);
        let json = serde_json::to_value(&rows).unwrap();
        assert_eq!(json[0]["x"], -1080);
        assert_eq!(json[0]["y"], -840);
        assert_eq!(json[1]["primary"], true);
        assert_eq!(json[0].as_object().unwrap().len(),6);
    }
    #[test]
    fn rejects_empty_duplicate_missing_primary_and_zero_size() {
        assert!(validate_visual_monitors(vec![]).is_err());
        assert!(validate_visual_monitors(vec![fixture(1,true,0,0),fixture(1,false,100,0)]).is_err());
        assert!(validate_visual_monitors(vec![fixture(1,false,0,0)]).is_err());
        assert!(validate_visual_monitors(vec![fixture(1,true,0,0),fixture(2,true,100,0)]).is_err());
        let mut zero = fixture(1,true,0,0); zero.width = 0;
        assert!(validate_visual_monitors(vec![zero]).is_err());
    }
}


// C13.6 next native slice. Metadata only; this helper does not register a tool,
// activate a window, capture pixels, expose titles, or grant input authority.
#[cfg(windows)]
#[derive(Clone, Debug, Eq, PartialEq, serde::Serialize)]
pub(crate) struct VisualWindow {
    pub pid: u32,
    pub hwnd: String,
    #[serde(skip_serializing)]
    pub process_start_ticks: u64,
    pub display_id: u32,
    pub foreground: bool,
    pub x: i32,
    pub y: i32,
    pub width: u32,
    pub height: u32,
}

#[cfg(windows)]
fn visual_process_start_ticks(pid:u32)->Option<u64>{
    use windows_sys::Win32::Foundation::{CloseHandle,FILETIME};
    use windows_sys::Win32::System::Threading::{GetProcessTimes,OpenProcess,PROCESS_QUERY_LIMITED_INFORMATION};
    if pid==0{return None;}
    unsafe{
        let handle=OpenProcess(PROCESS_QUERY_LIMITED_INFORMATION,0,pid);
        if handle.is_null(){return None;}
        let (mut created,mut exited,mut kernel,mut user)=(FILETIME::default(),FILETIME::default(),FILETIME::default(),FILETIME::default());
        let ok=GetProcessTimes(handle,&mut created,&mut exited,&mut kernel,&mut user);
        let closed=CloseHandle(handle);
        if ok==0||closed==0{return None;}
        let ticks=(u64::from(created.dwHighDateTime)<<32)|u64::from(created.dwLowDateTime);
        (ticks>0).then_some(ticks)
    }
}

#[cfg(windows)]
fn visual_window_region(hwnd: windows_sys::Win32::Foundation::HWND) -> Option<(u32, Region)> {
    use windows_sys::Win32::Foundation::RECT;
    use windows_sys::Win32::UI::WindowsAndMessaging::{
        GetAncestor, GetWindowRect, GetWindowThreadProcessId, IsIconic, IsWindow, IsWindowVisible, GA_ROOT,
    };
    if hwnd.is_null() { return None; }
    unsafe {
        if IsWindow(hwnd) == 0 || IsWindowVisible(hwnd) == 0 || IsIconic(hwnd) != 0 ||
            GetAncestor(hwnd, GA_ROOT) != hwnd { return None; }
        let mut pid = 0;
        if GetWindowThreadProcessId(hwnd, &mut pid) == 0 || pid == 0 { return None; }
        let mut r = RECT::default();
        if GetWindowRect(hwnd, &mut r) == 0 || r.left <= -30000 || r.top <= -30000 { return None; }
        let width = u32::try_from(i64::from(r.right) - i64::from(r.left)).ok()?;
        let height = u32::try_from(i64::from(r.bottom) - i64::from(r.top)).ok()?;
        if width == 0 || height == 0 { return None; }
        Some((pid, Region { x: r.left, y: r.top, width, height }))
    }
}

#[cfg(windows)]
fn visual_window_display(region: Region, monitors: &[VisualMonitor]) -> Option<u32> {
    let mut winner = None;
    for m in monitors {
        let overlap = region.overlap(Region { x:m.x, y:m.y, width:m.width, height:m.height });
        if overlap == 0 { continue; }
        match winner {
            None => winner = Some((overlap,m.display_id)),
            Some((best,_)) if overlap > best => winner = Some((overlap,m.display_id)),
            _ => {}
        }
    }
    winner.map(|(_,id)|id)
}

#[cfg(windows)]
pub(crate) fn visual_window_snapshot(app: &AppHandle, display_id: u32)
    -> Result<Vec<VisualWindow>, &'static str> {
    use windows_sys::core::BOOL;
    use windows_sys::Win32::Foundation::{HWND, LPARAM};
    use windows_sys::Win32::UI::WindowsAndMessaging::{EnumWindows,GetForegroundWindow};
    use std::panic::{catch_unwind, AssertUnwindSafe};
    const MAX_WINDOWS: usize = 256;
    struct Enumeration {
        display_id: u32,
        monitors: Vec<VisualMonitor>,
        foreground: HWND,
        rows: Vec<VisualWindow>,
        failed: bool,
    }
    unsafe extern "system" fn visit(hwnd: HWND, lparam: LPARAM) -> BOOL {
        let state = unsafe { &mut *(lparam as *mut Enumeration) };
        let result = catch_unwind(AssertUnwindSafe(|| {
            let Some((pid, rect)) = visual_window_region(hwnd) else { return true; };
            if visual_window_display(rect,&state.monitors) != Some(state.display_id) { return true; }
            if state.rows.len() >= MAX_WINDOWS { return false; }
            let Some(process_start_ticks)=visual_process_start_ticks(pid) else {return true;};
            state.rows.push(VisualWindow { pid, hwnd:(hwnd as usize).to_string(),process_start_ticks, display_id:state.display_id,
                foreground:state.foreground == hwnd, x:rect.x,y:rect.y,width:rect.width,height:rect.height });
            true
        }));
        match result {
            Ok(true) => 1,
            _ => { state.failed=true; 0 }
        }
    }
    let monitors=visual_monitor_snapshot(app)?;
    if !monitors.iter().any(|m|m.display_id==display_id) { return Err("VISUAL_DISPLAY_ID_UNAVAILABLE"); }
    let mut state = Enumeration {display_id,monitors,foreground:unsafe{GetForegroundWindow()}, rows:Vec::with_capacity(MAX_WINDOWS),failed:false};
    let result=unsafe{EnumWindows(Some(visit),(&mut state as *mut Enumeration) as LPARAM)};
    if result==0 || state.failed { return Err("VISUAL_WINDOW_ENUMERATION_INCOMPLETE"); }
    if visual_monitor_snapshot(app)? != state.monitors {return Err("VISUAL_MONITOR_TOPOLOGY_CHANGED");}
    // Drop rows that disappeared or moved during enumeration rather than return stale targets.
    for row in &state.rows {
        let hwnd=visual_parse_hwnd(&row.hwnd)?;
        let (pid,rect)=visual_window_region(hwnd).ok_or("VISUAL_WINDOW_TOPOLOGY_CHANGED")?;
        if pid!=row.pid || visual_process_start_ticks(pid)!=Some(row.process_start_ticks) || rect!=(Region{x:row.x,y:row.y,width:row.width,height:row.height}) {
            return Err("VISUAL_WINDOW_TOPOLOGY_CHANGED");
        }
    }
    let foreground=unsafe{GetForegroundWindow()};
    for row in &mut state.rows {row.foreground=visual_parse_hwnd(&row.hwnd)?==foreground;}
    state.rows.sort_by(|a,b|a.pid.cmp(&b.pid).then_with(||a.hwnd.cmp(&b.hwnd)));
    Ok(state.rows)
}

#[cfg(windows)]
fn visual_parse_hwnd(raw:&str)->Result<windows_sys::Win32::Foundation::HWND,&'static str>{
    let n=raw.parse::<usize>().map_err(|_|"VISUAL_WINDOW_TARGET_INVALID")?;
    if n==0||n.to_string()!=raw{return Err("VISUAL_WINDOW_TARGET_INVALID");}
    Ok(n as windows_sys::Win32::Foundation::HWND)
}

#[cfg(windows)]
pub(crate) fn visual_window_state(app:&AppHandle, display_id:u32, pid:u32, hwnd:&str)->Result<VisualWindow,&'static str>{
    let target=visual_parse_hwnd(hwnd)?;
    let monitors=visual_monitor_snapshot(app)?;
    let (actual_pid,rect)=visual_window_region(target).ok_or("VISUAL_WINDOW_TARGET_STALE")?;
    let process_start_ticks=visual_process_start_ticks(actual_pid).ok_or("VISUAL_WINDOW_TARGET_STALE")?;
    if actual_pid!=pid||visual_window_display(rect,&monitors)!=Some(display_id){return Err("VISUAL_WINDOW_TARGET_STALE");}
    if visual_monitor_snapshot(app)?!=monitors {return Err("VISUAL_MONITOR_TOPOLOGY_CHANGED");}
    let (check_pid,check_rect)=visual_window_region(target).ok_or("VISUAL_WINDOW_TARGET_STALE")?;
    if check_pid!=actual_pid || visual_process_start_ticks(check_pid)!=Some(process_start_ticks) || check_rect!=rect{return Err("VISUAL_WINDOW_TARGET_STALE");}
    Ok(VisualWindow{pid,hwnd:hwnd.to_owned(),process_start_ticks,display_id,foreground:unsafe{windows_sys::Win32::UI::WindowsAndMessaging::GetForegroundWindow()}==target,x:rect.x,y:rect.y,width:rect.width,height:rect.height})
}

#[cfg(windows)]
impl VisualWindow {
    pub(crate) fn token_target(&self)->crate::native_motor_channel::VisualWindowTarget {
        crate::native_motor_channel::VisualWindowTarget{
            display_id:self.display_id,pid:self.pid,hwnd:self.hwnd.clone(),
            process_start_ticks:self.process_start_ticks,x:self.x,y:self.y,width:self.width,height:self.height,
        }
    }
}

#[cfg(windows)]
pub(crate) fn visual_revalidate_target(app:&AppHandle,expected:&crate::native_motor_channel::VisualWindowTarget)
    ->Result<VisualWindow,&'static str>{
    let current=visual_window_state(app,expected.display_id,expected.pid,&expected.hwnd)?;
    if current.token_target()!=*expected{return Err("VISUAL_WINDOW_TARGET_STALE");}
    Ok(current)
}

#[cfg(all(test,windows))]
mod visual_window_metadata_tests {
    use super::*;
    #[test]
    fn reads_own_process_start_without_mutation() {
        let pid=std::process::id();let t=visual_process_start_ticks(pid).unwrap();assert!(t>0);assert_eq!(visual_process_start_ticks(pid),Some(t));assert_eq!(visual_process_start_ticks(0),None);
    }
    #[test]
    fn rejects_noncanonical_or_zero_window_handle() {
        for value in ["0","01","-1","+1","0x9","9 ","92233720368547758080"] {assert!(visual_parse_hwnd(value).is_err(),"{value}");}
        assert_eq!(visual_parse_hwnd("42").unwrap() as usize,42);
    }
    #[test]
    fn assigns_window_by_visible_overlap_with_negative_coordinates() {
        let monitors=vec![VisualMonitor{display_id:2,primary:false,x:-1000,y:0,width:1000,height:1000},VisualMonitor{display_id:3,primary:true,x:0,y:0,width:1000,height:1000}];
        assert_eq!(visual_window_display(Region{x:-800,y:10,width:900,height:100},&monitors),Some(2));
        assert_eq!(visual_window_display(Region{x:-50,y:10,width:900,height:100},&monitors),Some(3));
        assert_eq!(visual_window_display(Region{x:2000,y:2000,width:10,height:10},&monitors),None);
    }
}



// Bounded adapter to the already installed CUA driver. Internal only, no
// generic command, no shell, no desktop fallback, no user-supplied executable.
#[cfg(windows)]
#[derive(Clone, Copy)]
pub(crate) enum VisualCuaRead {
    Tree,
    Capture,
}

#[cfg(windows)]
fn visual_cua_snapshot_args(target:&VisualWindow, session:&str, kind:VisualCuaRead)
    -> Result<serde_json::Value,&'static str> {
    if session.len()!=32 || !session.bytes().all(|b| b.is_ascii_digit() || (b'a'..=b'f').contains(&b)) {
        return Err("VISUAL_CUA_SESSION_INVALID");
    }
    let hwnd=visual_parse_hwnd(&target.hwnd)? as usize as u64;
    let mut args=serde_json::json!({"session":session,"pid":target.pid,"window_id":hwnd});
    match kind {
        VisualCuaRead::Tree => {
            args["include_accessibility_tree"]=serde_json::json!(true);
            args["include_screenshot"]=serde_json::json!(false);
            args["max_elements"]=serde_json::json!(128);
            args["max_depth"]=serde_json::json!(12);
        }
        VisualCuaRead::Capture =>{
            args["include_accessibility_tree"]=serde_json::json!(false);
            args["include_screenshot"]=serde_json::json!(true);
            args["max_dimension"]=serde_json::json!(960);
        }
    }
    Ok(args)
}

#[cfg(windows)]
struct VerifiedCuaDriver { path: std::path::PathBuf, _locked: std::fs::File }

#[cfg(windows)]
fn visual_cua_driver() -> Result<VerifiedCuaDriver,&'static str> {
    // Candidate is deliberately pinned to the exact verified CUA 0.28.2 binary
    // in Casa. A later installed version must be reviewed; no arbitrary override.
    use sha2::{Digest,Sha256};
    let target=std::path::PathBuf::from(std::env::var_os("LOCALAPPDATA").ok_or("VISUAL_CUA_PATH_UNAVAILABLE")?)
        .join("Programs").join("Cua").join("cua-driver").join("bin").join("cua-driver.exe");
    let actual=std::fs::canonicalize(&target).map_err(|_|"VISUAL_CUA_PATH_UNAVAILABLE")?;
    use std::os::windows::fs::OpenOptionsExt;
    let file=std::fs::OpenOptions::new().read(true).share_mode(1).open(&actual).map_err(|_|"VISUAL_CUA_PATH_UNAVAILABLE")?;
    if !target.is_absolute()||!file.metadata().map_err(|_|"VISUAL_CUA_IDENTITY_INVALID")?.is_file() {
        return Err("VISUAL_CUA_IDENTITY_INVALID");
    }
    // Hash the open file; no shell command or version string as authority.
    let mut file=file;
    let mut hash=Sha256::new();
    let mut buffer=[0u8;65536];
    use std::io::Read;
    loop {
        let n=file.read(&mut buffer).map_err(|_|"VISUAL_CUA_IDENTITY_INVALID")?;
        if n==0{break;}
        hash.update(&buffer[..n]);
    }
    if format!("{:x}",hash.finalize())!="dbbd52d75759900155fbf3d5f0a13c759a12d06ef17338b88b3f2b8b9c1ef8dc" {
        return Err("VISUAL_CUA_VERSION_UNVERIFIED");
    }
    Ok(VerifiedCuaDriver{path:actual,_locked:file})
}

#[cfg(windows)]
fn visual_cua_read_operation(operation:&str)->bool{ matches!(operation,"get_window_state"|"end_session") }
#[cfg(windows)]
fn visual_cua_cursor_operation(operation:&str)->bool{ matches!(operation,"start_session"|"set_agent_cursor_enabled"|"move_cursor"|"get_session") }

#[cfg(windows)]
fn visual_cua_call_bounded(driver:&VerifiedCuaDriver,operation:&str,payload:&serde_json::Value,deadline:std::time::Instant)
    -> Result<serde_json::Value,&'static str> {
    use std::io::Read;
    use std::process::Stdio;
    if !visual_cua_read_operation(operation)&&!visual_cua_cursor_operation(operation){return Err("VISUAL_CUA_OPERATION_DENIED");}
    if std::time::Instant::now()>=deadline{return Err("VISUAL_CUA_DEADLINE");}
    let mut child=cua_command(&driver.path).arg("call").arg(operation).arg(payload.to_string())
        .stdin(Stdio::null()).stdout(Stdio::piped()).stderr(Stdio::piped()).spawn().map_err(|_|"VISUAL_CUA_START_FAILED")?;
    let Some(stdout)=child.stdout.take() else {let _=child.kill();let _=child.wait();return Err("VISUAL_CUA_PIPE_FAILED")};
    let Some(stderr)=child.stderr.take() else {let _=child.kill();let _=child.wait();return Err("VISUAL_CUA_PIPE_FAILED")};
    let (tx,rx)=std::sync::mpsc::channel();
    let err_tx=tx.clone();
    std::thread::spawn(move||{
        let mut bytes=Vec::new();
        let result=stdout.take(2_097_153).read_to_end(&mut bytes).map(|_|bytes);
        let _=tx.send((true,result));
    });
    std::thread::spawn(move||{
        let mut bytes=Vec::new();
        let result=stderr.take(16_385).read_to_end(&mut bytes).map(|_|bytes);
        let _=err_tx.send((false,result));
    });
    let status=loop{
        if std::time::Instant::now()>=deadline{
            let _=child.kill();let _=child.wait();return Err("VISUAL_CUA_DEADLINE");
        }
        match child.try_wait(){
            Ok(Some(status))=>break status,
            Ok(None)=>std::thread::sleep(std::time::Duration::from_millis(20)),
            Err(_)=>{let _=child.kill();let _=child.wait();return Err("VISUAL_CUA_WAIT_FAILED");}
        }
    };
    let mut out=None;
    for _ in 0..2 {
        let timeout=deadline.saturating_duration_since(std::time::Instant::now());
        let (is_stdout,bytes)=rx.recv_timeout(timeout).map_err(|_|"VISUAL_CUA_OUTPUT_TIMEOUT")?;
        let bytes=bytes.map_err(|_|"VISUAL_CUA_OUTPUT_FAILED")?;
        if is_stdout {
            if bytes.len()>2_097_152{return Err("VISUAL_CUA_OUTPUT_LIMIT");}
            out=Some(bytes);
        } else if bytes.len()>16_384 {return Err("VISUAL_CUA_OUTPUT_LIMIT");}
    }
    if !status.success(){return Err("VISUAL_CUA_CALL_FAILED");}
    let value:serde_json::Value=serde_json::from_slice(&out.ok_or("VISUAL_CUA_OUTPUT_FAILED")?)
        .map_err(|_|"VISUAL_CUA_RESPONSE_INVALID")?;
    if value["isError"]==true||value["is_error"]==true||value["ok"]==false||value.get("error").is_some()||value.get("code").is_some() {
        return Err("VISUAL_CUA_CALL_DENIED");
    }
    if !value.is_object(){return Err("VISUAL_CUA_RESPONSE_INVALID");}
    Ok(value)
}

#[cfg(all(windows,test))]
mod visual_cua_contract_tests{
    use super::*;
    #[test]
    fn exact_read_has_no_desktop_shell_or_unbounded_output() {
        let target=VisualWindow{pid:42,hwnd:"12345".into(),process_start_ticks:777,display_id:3,foreground:false,x:-100,y:10,width:100,height:100};
        let sid="a".repeat(32);
        let tree=visual_cua_snapshot_args(&target,&sid,VisualCuaRead::Tree).unwrap();
        assert_eq!(tree["pid"],42);assert_eq!(tree["window_id"],12345);assert_eq!(tree["include_screenshot"],false);
        assert_eq!(tree["max_elements"],128);
        let capture=visual_cua_snapshot_args(&target,&sid,VisualCuaRead::Capture).unwrap();
        assert_eq!(capture["include_accessibility_tree"],false);assert_eq!(capture["include_screenshot"],true);
        assert_eq!(capture["max_dimension"],960);
        assert!(capture.get("screenshot_out_file").is_none());assert!(capture.get("scope").is_none());
        assert!(visual_cua_snapshot_args(&target,"untrusted session",VisualCuaRead::Tree).is_err());
        assert!(!visual_cua_read_operation("click"));assert!(!visual_cua_read_operation("get_desktop_state"));
    }
}



// The installed CLI emits flattened JSON, not a raw MCP envelope. Project
// only fields for the exact authorized window; never forward diagnostics.
#[cfg(windows)]
fn project_visual_cua_read(target:&VisualWindow,kind:VisualCuaRead,value:&serde_json::Value)
    ->Result<serde_json::Value,&'static str>{
    use base64::{Engine,engine::general_purpose::STANDARD};
    use serde_json::{json,Value};
    let hwnd=visual_parse_hwnd(&target.hwnd)? as usize as u64;
    if value["pid"].as_u64()!=Some(u64::from(target.pid))||
       value["window_id"].as_u64()!=Some(hwnd)||value.get("code").is_some()||
       value["isError"]==true||value["is_error"]==true||value["ok"]==false||value.get("error").is_some(){
        return Err("VISUAL_CUA_TARGET_UNVERIFIED");
    }
    let bounds=&value["window_bounds"];
    if bounds["x"].as_i64()!=Some(i64::from(target.x))||
       bounds["y"].as_i64()!=Some(i64::from(target.y))||
       bounds["width"].as_u64()!=Some(u64::from(target.width))||
       bounds["height"].as_u64()!=Some(u64::from(target.height)){
        return Err("VISUAL_CUA_BOUNDS_CHANGED");
    }
    match kind{
        VisualCuaRead::Capture=>{
            if value["screenshot_mime_type"]!="image/png"{return Err("VISUAL_CUA_CAPTURE_FORMAT");}
            let width=value["screenshot_width"].as_u64().filter(|v|(1..=960).contains(v)).ok_or("VISUAL_CUA_CAPTURE_SIZE")?;
            let height=value["screenshot_height"].as_u64().filter(|v|(1..=960).contains(v)).ok_or("VISUAL_CUA_CAPTURE_SIZE")?;
            // Existing queue caps the complete serialized result at 512 KiB.
            let data=value["screenshot_png_b64"].as_str().filter(|v|!v.is_empty()&&v.len()<=510_000).ok_or("VISUAL_CUA_CAPTURE_LIMIT")?;
            let raw=STANDARD.decode(data).map_err(|_|"VISUAL_CUA_CAPTURE_FORMAT")?;
            if raw.len()<33||raw.len()>382_500||&raw[..8]!=b"\x89PNG\r\n\x1a\n"||&raw[12..16]!=b"IHDR"||
               u64::from(u32::from_be_bytes(raw[16..20].try_into().map_err(|_|"VISUAL_CUA_CAPTURE_FORMAT")?))!=width||
               u64::from(u32::from_be_bytes(raw[20..24].try_into().map_err(|_|"VISUAL_CUA_CAPTURE_FORMAT")?))!=height {
                return Err("VISUAL_CUA_CAPTURE_FORMAT");
            }
            // Fully decode the bounded image, reject animation and re-encode
            // only pixels, so ancillary PNG text/metadata is not forwarded.
            let mut decoder=png::Decoder::new_with_limits(std::io::Cursor::new(raw),png::Limits{bytes:8*1024*1024});
            decoder.set_transformations(png::Transformations::EXPAND|png::Transformations::STRIP_16);
            let mut reader=decoder.read_info().map_err(|_|"VISUAL_CUA_CAPTURE_FORMAT")?;
            if reader.info().animation_control.is_some()||reader.output_buffer_size()>4*960*960{return Err("VISUAL_CUA_CAPTURE_SIZE");}
            let mut pixels=vec![0u8;reader.output_buffer_size()];
            let info=reader.next_frame(&mut pixels).map_err(|_|"VISUAL_CUA_CAPTURE_FORMAT")?;
            reader.finish().map_err(|_|"VISUAL_CUA_CAPTURE_FORMAT")?;
            if u64::from(info.width)!=width||u64::from(info.height)!=height{return Err("VISUAL_CUA_CAPTURE_FORMAT");}
            let mut clean=Vec::new();
            {
                let mut encoder=png::Encoder::new(&mut clean,info.width,info.height);
                encoder.set_color(info.color_type);encoder.set_depth(info.bit_depth);
                let mut writer=encoder.write_header().map_err(|_|"VISUAL_CUA_CAPTURE_FORMAT")?;
                writer.write_image_data(&pixels[..info.buffer_size()]).map_err(|_|"VISUAL_CUA_CAPTURE_FORMAT")?;
                writer.finish().map_err(|_|"VISUAL_CUA_CAPTURE_FORMAT")?;
            }
            let data=STANDARD.encode(clean);
            if data.len()>510_000{return Err("VISUAL_CUA_CAPTURE_LIMIT");}
            // No base64 in textual diagnostics and no other-window content.
            Ok(json!({"content":[{"type":"image","mimeType":"image/png","data":data}]}))
        },
        VisualCuaRead::Tree=>{
            let snapshot=value["snapshot_id"].as_str().filter(|v|!v.is_empty()&&v.len()<=512).ok_or("VISUAL_CUA_SNAPSHOT_INVALID")?;
            let complete=value["elements_complete"].as_bool().ok_or("VISUAL_CUA_SNAPSHOT_INVALID")?;
            let rows=value["elements"].as_array().filter(|v|v.len()<=128).ok_or("VISUAL_CUA_SNAPSHOT_LIMIT")?;
            let count=value["returned_element_count"].as_u64().ok_or("VISUAL_CUA_SNAPSHOT_INVALID")?;
            let total=value["total_element_count"].as_u64().ok_or("VISUAL_CUA_SNAPSHOT_INVALID")?;
            if count!=rows.len() as u64||total<count{return Err("VISUAL_CUA_SNAPSHOT_INVALID");}
            let mut elements=Vec::with_capacity(rows.len());
            for e in rows{
                let index=e["element_index"].as_u64().filter(|v|*v<=1_000_000).ok_or("VISUAL_CUA_ELEMENT_INVALID")?;
                let role=e["role"].as_str().filter(|v|!v.is_empty()&&v.len()<=128).ok_or("VISUAL_CUA_ELEMENT_INVALID")?;
                let label=e["label"].as_str().unwrap_or("");
                if label.len()>1024{return Err("VISUAL_CUA_ELEMENT_LIMIT");}
                let role_lower=role.to_ascii_lowercase();
                let protected=e["is_password"]==true||e["isPassword"]==true||role_lower.contains("password")||(matches!(role_lower.as_str(),"edit"|"text field"|"textfield")&&e["is_password"]!=false&&e["isPassword"]!=false);
                // Password controls and raw field values never become remote text.
                let mut row=json!({"element_index":index,"role":role,"label":if protected{""}else{label},"enabled":e["enabled"].as_bool().unwrap_or(false)});
                if !protected {
                    if let Some(token)=e["element_token"].as_str().filter(|v|!v.is_empty()&&v.len()<=4096){row["element_token"]=json!(token);}
                    if let Some(frame)=e["frame"].as_object(){
                        let fields=["x","y","w","h"];
                        if fields.iter().all(|k|frame.get(*k).and_then(Value::as_f64).is_some_and(|v|v.is_finite()&&v.abs()<=100_000.0)){
                            row["frame"]=json!({"x":frame["x"],"y":frame["y"],"w":frame["w"],"h":frame["h"]});
                        }
                    }
                }
                elements.push(row);
            }
            let text=serde_json::to_string(&json!({"snapshot_id":snapshot,"elements_complete":complete,"total_element_count":total,"elements":elements})).map_err(|_|"VISUAL_CUA_PROJECTION_FAILED")?;
            if text.len()>350_000{return Err("VISUAL_CUA_SNAPSHOT_LIMIT");}
            Ok(json!({"content":[{"type":"text","text":text}]}))
        }
    }
}

#[cfg(all(windows,test))]
mod visual_cua_projection_tests{
    use super::*;
    use serde_json::json;
    use base64::{Engine,engine::general_purpose::STANDARD};
    fn target()->VisualWindow{ VisualWindow{pid:42,hwnd:"12345".into(),process_start_ticks:777,display_id:3,foreground:false,x:-100,y:10,width:300,height:200} }
    #[test]
    fn flattened_tree_binds_target_and_drops_raw_values_and_protected_token(){
        let mut v=json!({"pid":42,"window_id":12345,"window_bounds":{"x":-100,"y":10,"width":300,"height":200},"snapshot_id":"x","elements_complete":true,"total_element_count":2,"returned_element_count":2,
        "elements":[{"element_index":1,"role":"button","label":"fixture","value":"omit","enabled":true,"element_token":"opaque"},{"element_index":2,"role":"password","label":"secret","value":"secret","enabled":true,"element_token":"do-not-return"}]});
        let out=project_visual_cua_read(&target(),VisualCuaRead::Tree,&v).unwrap().to_string();
        assert!(out.contains("opaque"));assert!(!out.contains("secret"));assert!(!out.contains("omit"));assert!(!out.contains("do-not-return"));
        v["elements"][1]["role"]=json!("edit");v["elements"][1]["is_password"]=json!(true);let out=project_visual_cua_read(&target(),VisualCuaRead::Tree,&v).unwrap().to_string();assert!(!out.contains("secret"));assert!(!out.contains("do-not-return"));
        v["window_id"]=json!(7);assert!(project_visual_cua_read(&target(),VisualCuaRead::Tree,&v).is_err());
    }
    #[test]
    fn rejects_code_only_and_image_wrong_dimensions(){
        let mut bytes=Vec::new();
        {let mut enc=png::Encoder::new(&mut bytes,1,1);enc.set_color(png::ColorType::Rgba);enc.set_depth(png::BitDepth::Eight);let mut w=enc.write_header().unwrap();w.write_image_data(&[1,2,3,255]).unwrap();w.finish().unwrap();}
        let png=STANDARD.encode(bytes);
        let mut v=json!({"pid":42,"window_id":12345,"window_bounds":{"x":-100,"y":10,"width":300,"height":200},"screenshot_mime_type":"image/png","screenshot_width":1,"screenshot_height":2,"screenshot_png_b64":png});
        assert!(project_visual_cua_read(&target(),VisualCuaRead::Capture,&v).is_err());
        v["screenshot_height"]=json!(1);
        assert_eq!(project_visual_cua_read(&target(),VisualCuaRead::Capture,&v).unwrap()["content"][0]["type"],"image");
        v["code"]=json!("invalid_action_target");assert!(project_visual_cua_read(&target(),VisualCuaRead::Capture,&v).is_err());
    }
}



// Run only the fixed read operations through the verified installed driver.
// Reads do not activate, move or click any window. Revalidate the native
// target before and after the CUA response; never widen to desktop scope.
#[cfg(windows)]
pub(crate) fn execute_visual_window_read(
    app:&AppHandle,expected:&crate::native_motor_channel::VisualWindowTarget,session:&str,
    kind:VisualCuaRead,deadline:std::time::Instant
)->Result<serde_json::Value,&'static str>{
    let _guard=VISUAL_CUA_TRANSACTION.try_lock().map_err(|_|"VISUAL_CUA_BUSY")?;
    let target=visual_revalidate_target(app,expected)?;
    execute_read_exact(&target,session,kind,deadline,||visual_revalidate_target(app,expected).map(|_|()))
}
#[cfg(windows)]
fn execute_read_exact(target:&VisualWindow,session:&str,kind:VisualCuaRead,deadline:std::time::Instant,revalidate:impl Fn()->Result<(),&'static str>)->Result<serde_json::Value,&'static str>{
    let driver=visual_cua_driver()?;
    let args=visual_cua_snapshot_args(target,session,kind)?;
    remove_effect_snapshot(session);
    let result=(||{
        let mut raw=visual_cua_call_bounded(&driver,"get_window_state",&args,deadline)?;
        if std::time::Instant::now()>=deadline{return Err("VISUAL_CUA_DEADLINE");}
        revalidate()?;
        if matches!(kind,VisualCuaRead::Tree){prove_edit_password_flags(target,&mut raw,deadline);}
        let result=project_visual_cua_read(target,kind,&raw)?;
        if matches!(kind,VisualCuaRead::Tree){let _=remember_effect_snapshot(session,target,&raw);}
        Ok(result)
    })();
    // UIA effects use the private bounded snapshot, not a retained CUA
    // session. Release this exact CUA session on all read outcomes.
    let cleanup=visual_cua_call_bounded(&driver,"end_session",&serde_json::json!({"session":session}),std::time::Instant::now()+std::time::Duration::from_secs(2));
    if result.is_err()||cleanup.is_err(){remove_effect_snapshot(session);}
    if cleanup.is_err(){return Err("VISUAL_CUA_CLEANUP_UNCERTAIN");}
    result
}


#[cfg(windows)]
static VISUAL_CUA_TRANSACTION:std::sync::Mutex<()>=std::sync::Mutex::new(());
#[cfg(windows)]
#[derive(Clone)]
struct EffectElement{ index:u64,role:String,label:String,x:i32,y:i32,w:i32,h:i32 }
#[cfg(windows)]
struct EffectSnapshot{ id:String,target:crate::native_motor_channel::VisualWindowTarget,expires:std::time::Instant,elements:Vec<EffectElement> }
#[cfg(windows)]
static EFFECT_SNAPSHOTS:std::sync::LazyLock<std::sync::Mutex<std::collections::HashMap<String,EffectSnapshot>>>=std::sync::LazyLock::new(||std::sync::Mutex::new(std::collections::HashMap::new()));
#[cfg(windows)]
fn remember_effect_snapshot(session:&str,target:&VisualWindow,raw:&serde_json::Value)->Result<(),&'static str>{
    let id=raw["snapshot_id"].as_str().filter(|s|!s.is_empty()&&s.len()<=256).ok_or("VISUAL_CUA_SNAPSHOT_INVALID")?;
    let mut elements=Vec::new();
    for e in raw["elements"].as_array().ok_or("VISUAL_CUA_SNAPSHOT_INVALID")?{
        if e["enabled"]!=true||e["is_password"]==true||e["isPassword"]==true {continue;}
        let role=e["role"].as_str().unwrap_or("").to_ascii_lowercase();
        if !matches!(role.as_str(),"button"|"edit"|"text field"|"textfield"){continue;}
        if role!="button"&&e["is_password"]!=false&&e["isPassword"]!=false{continue;}
        let Some(index)=e["element_index"].as_u64() else{continue};
        let frame=&e["frame"];
        let int=|k:&str|frame[k].as_i64().and_then(|v|i32::try_from(v).ok());
        let (Some(x),Some(y),Some(w),Some(h))=(int("x"),int("y"),int("w"),int("h")) else{continue};
        if w<=0||h<=0||e["element_token"].as_str().is_none(){continue;}
        let label=e["label"].as_str().unwrap_or("").to_owned();
        if label.len()>1024{continue;}
        elements.push(EffectElement{index,role,label,x,y,w,h});
    }
    let now=std::time::Instant::now();
    let mut snapshots=EFFECT_SNAPSHOTS.lock().map_err(|_|"VISUAL_SNAPSHOT_LOCK")?;
    snapshots.retain(|_,v|v.expires>now);
    if snapshots.len()>=64&&!snapshots.contains_key(session){return Err("VISUAL_SNAPSHOT_LIMIT");}
    snapshots.insert(session.to_owned(),EffectSnapshot{id:id.to_owned(),target:target.token_target(),expires:now+std::time::Duration::from_secs(30),elements});
    Ok(())
}
#[cfg(windows)]
fn remove_effect_snapshot(session:&str){if let Ok(mut s)=EFFECT_SNAPSHOTS.lock(){s.remove(session);}}
#[cfg(windows)]
fn take_effect_element(session:&str,target:&crate::native_motor_channel::VisualWindowTarget,args:&serde_json::Value)->Result<EffectElement,&'static str>{
    let snapshot=EFFECT_SNAPSHOTS.lock().map_err(|_|"VISUAL_SNAPSHOT_LOCK")?.remove(session).ok_or("VISUAL_EFFECT_SNAPSHOT_REQUIRED")?;
    if snapshot.expires<=std::time::Instant::now()||snapshot.target!=*target||Some(snapshot.id.as_str())!=args["snapshot_id"].as_str(){return Err("VISUAL_EFFECT_SNAPSHOT_STALE");}
    let index=args["element_index"].as_u64().ok_or("VISUAL_CUA_ELEMENT_INVALID")?;
    let mut matched=snapshot.elements.into_iter().filter(|e|e.index==index);
    let element=matched.next().ok_or("VISUAL_EFFECT_ELEMENT_DENIED")?;
    if matched.next().is_some(){return Err("VISUAL_EFFECT_ELEMENT_AMBIGUOUS");}
    Ok(element)
}
#[cfg(windows)]
fn visual_effect_result(verified:bool,state:&str)->serde_json::Value{
    serde_json::json!({"content":[{"type":"text","text":serde_json::json!({"verified":verified,"state":state}).to_string()}]})
}
#[cfg(windows)]
fn physical_input_fingerprint()->Result<(i32,i32,usize),&'static str>{
    use windows_sys::Win32::Foundation::POINT;
    use windows_sys::Win32::UI::WindowsAndMessaging::{GetCursorPos,GetForegroundWindow};
    let mut p=POINT::default();
    if unsafe{GetCursorPos(&mut p)}==0{return Err("VISUAL_CURSOR_POSITION_UNAVAILABLE");}
    Ok((p.x,p.y,unsafe{GetForegroundWindow()} as usize))
}
// The installed CUA driver offers an overlay-only move. It does not report the
// painted coordinates. Do not turn its dispatch acknowledgment into proof.
#[cfg(windows)]
pub(crate) fn execute_visual_cursor_effect(app:&AppHandle,expected:&crate::native_motor_channel::VisualWindowTarget,session:&str,args:&serde_json::Value,deadline:std::time::Instant)->Result<serde_json::Value,&'static str>{
    let _guard=VISUAL_CUA_TRANSACTION.try_lock().map_err(|_|"VISUAL_CUA_BUSY")?;
    // Share the original Halo/CUA cursor owner. A remote signal must not
    // compete with an active local blink or create a second cursor owner.
    let app_state=app.state::<crate::AppState>();
    let active=app_state.cursor_active.clone();
    if active.compare_exchange(false,true,Ordering::AcqRel,Ordering::Acquire).is_err(){return Err("VISUAL_CUA_BUSY");}
    struct CursorOwner(Arc<AtomicBool>);
    impl Drop for CursorOwner{fn drop(&mut self){self.0.store(false,Ordering::Release);}}
    let _owner=CursorOwner(active);
    let target=visual_revalidate_target(app,expected)?;
    execute_cursor_exact(&target,session,args,deadline,||visual_revalidate_target(app,expected).map(|_|()),||Ok(()))
}

#[cfg(windows)]
fn cursor_target_visible(target:&VisualWindow,x:i32,y:i32)->bool{
    use windows_sys::Win32::Foundation::POINT;
    use windows_sys::Win32::UI::WindowsAndMessaging::{WindowFromPoint,GetAncestor,GA_ROOT};
    let Ok(hwnd)=visual_parse_hwnd(&target.hwnd)else{return false;};
    let hit=unsafe{WindowFromPoint(POINT{x,y})};
    !hit.is_null()&&unsafe{GetAncestor(hit,GA_ROOT)}==hwnd
}
#[cfg(windows)]
fn verified_cua_overlay_above(driver:&VerifiedCuaDriver,target:&VisualWindow)->Result<bool,&'static str>{
    use windows_sys::Win32::Foundation::CloseHandle;
    use windows_sys::Win32::System::Threading::{OpenProcess,PROCESS_QUERY_LIMITED_INFORMATION,QueryFullProcessImageNameW};
    use windows_sys::Win32::UI::WindowsAndMessaging::{GetTopWindow,GetWindow,GW_HWNDNEXT,GetClassNameW,GetWindowThreadProcessId,IsWindowVisible};
    use std::os::windows::ffi::OsStringExt;
    let target_hwnd=visual_parse_hwnd(&target.hwnd)?;
    let mut current=unsafe{GetTopWindow(std::ptr::null_mut())};
    let (mut overlay_index,mut target_index)=(None,None);
    for i in 0..2048{
        if current.is_null(){break;}
        if current==target_hwnd{target_index=Some(i);}
        let mut name=[0u16;128];let len=unsafe{GetClassNameW(current,name.as_mut_ptr(),name.len() as i32)};
        if len>0&&String::from_utf16_lossy(&name[..len as usize])=="Cua.AgentCursorOverlay"&&unsafe{IsWindowVisible(current)}!=0&&overlay_index.is_none(){
            let mut pid=0u32;unsafe{GetWindowThreadProcessId(current,&mut pid);}
            let process=unsafe{OpenProcess(PROCESS_QUERY_LIMITED_INFORMATION,0,pid)};
            if !process.is_null(){
                let mut buffer=[0u16;1024];let mut size=buffer.len() as u32;
                let ok=unsafe{QueryFullProcessImageNameW(process,0,buffer.as_mut_ptr(),&mut size)};
                unsafe{CloseHandle(process);}
                if ok!=0&&size>0{
                    let actual=std::path::PathBuf::from(std::ffi::OsString::from_wide(&buffer[..size as usize]));
                    if std::fs::canonicalize(actual).ok().is_some_and(|p|p.to_string_lossy().eq_ignore_ascii_case(&driver.path.to_string_lossy())){overlay_index=Some(i);}
                }
            }
        }
        if target_index.is_some()&&overlay_index.is_some(){break;}
        current=unsafe{GetWindow(current,GW_HWNDNEXT)};
    }
    Ok(overlay_index.ok_or("VISUAL_CURSOR_OVERLAY_UNVERIFIED")?<target_index.ok_or("VISUAL_CURSOR_TARGET_STALE")?)
}
#[cfg(windows)]
fn execute_cursor_exact(target:&VisualWindow,session:&str,args:&serde_json::Value,deadline:std::time::Instant,revalidate:impl Fn()->Result<(),&'static str>,observe:impl Fn()->Result<(),&'static str>)->Result<serde_json::Value,&'static str>{
    let x=args["x"].as_u64().filter(|v|*v<u64::from(target.width)).ok_or("VISUAL_CURSOR_BOUNDS")? as i32;
    let y=args["y"].as_u64().filter(|v|*v<u64::from(target.height)).ok_or("VISUAL_CURSOR_BOUNDS")? as i32;
    let px=target.x.checked_add(x).ok_or("VISUAL_CURSOR_BOUNDS")?;
    let py=target.y.checked_add(y).ok_or("VISUAL_CURSOR_BOUNDS")?;
    if px<=90{return Err("VISUAL_CURSOR_DRIVER_COORDINATE_UNSUPPORTED");}
    if !cursor_target_visible(target,px,py){return Err("VISUAL_CURSOR_TARGET_OBSCURED");}
    let fingerprint=physical_input_fingerprint()?;
    let driver=visual_cua_driver()?;
    let result=(||{
        visual_cua_call_bounded(&driver,"start_session",&serde_json::json!({"session":session}),deadline)?;
        visual_cua_call_bounded(&driver,"set_agent_cursor_enabled",&serde_json::json!({"session":session,"enabled":true}),deadline)?;
        revalidate()?; if !cursor_target_visible(target,px,py)||physical_input_fingerprint()!=Ok(fingerprint){return Err("VISUAL_EFFECT_CONTEXT_CHANGED");}
        let value=visual_cua_call_bounded(&driver,"move_cursor",&serde_json::json!({"session":session,"scope":"window","x":px,"y":py}),deadline)?;
        if value["effect"]!="unverifiable"||value["route"]!="synthetic_events"||value["delivery"]["mode"]!="not_applicable"{return Err("VISUAL_EFFECT_OUTCOME_UNCERTAIN");}
        if physical_input_fingerprint()!=Ok(fingerprint){return Err("VISUAL_EFFECT_OUTCOME_UNCERTAIN");}
        // Give the existing renderer a bounded opportunity to show the cursor;
        // no new overlay, renderer or physical input.
        let delay=deadline.saturating_duration_since(std::time::Instant::now()).min(std::time::Duration::from_millis(800));
        std::thread::sleep(delay);
        let state=visual_cua_call_bounded(&driver,"get_session",&serde_json::json!({"session":session}),deadline)?;
        if state["session"]!=session||state["cursor_visible"]!=true||physical_input_fingerprint()!=Ok(fingerprint){return Err("VISUAL_CURSOR_SESSION_NOT_VISIBLE");}
        if !verified_cua_overlay_above(&driver,target)?{return Err("VISUAL_CURSOR_OVERLAY_BELOW_TARGET");}
        observe()?;
        Ok(visual_effect_result(false,"unverifiable"))
    })();
    remove_effect_snapshot(session);
    let cleanup_deadline=std::time::Instant::now()+std::time::Duration::from_secs(3);
    let disabled=visual_cua_call_bounded(&driver,"set_agent_cursor_enabled",&serde_json::json!({"session":session,"enabled":false}),cleanup_deadline).is_ok();
    let mut hidden=false;
    if disabled{
        // Read the exact owned session, never use an implicit/default cursor.
        for _ in 0..3{
            if std::time::Instant::now()>=cleanup_deadline{break;}
            if let Ok(v)=visual_cua_call_bounded(&driver,"get_session",&serde_json::json!({"session":session}),cleanup_deadline){
                if v["session"]==session&&v["cursor_visible"]==false{hidden=true;break;}
            }
            std::thread::sleep(std::time::Duration::from_millis(80));
        }
    }
    let cleanup=visual_cua_call_bounded(&driver,"end_session",&serde_json::json!({"session":session}),std::time::Instant::now()+std::time::Duration::from_secs(2));
    if !hidden||!cleanup.is_ok_and(|v|v["session"]==session&&v["active"]==false){return Err("VISUAL_CURSOR_CLEANUP_UNCERTAIN");}
    result
}
// Native UI Automation Invoke/Value Pattern only. CUA 0.28.2 indexed click may
// fall back to global input; no such fallback is admitted by this contract.
#[cfg(windows)]
pub(crate) fn execute_visual_interaction(app:&AppHandle,expected:&crate::native_motor_channel::VisualWindowTarget,session:&str,args:&serde_json::Value,deadline:std::time::Instant)->Result<serde_json::Value,&'static str>{
    let _guard=VISUAL_CUA_TRANSACTION.try_lock().map_err(|_|"VISUAL_CUA_BUSY")?;
    let target=visual_revalidate_target(app,expected)?;
    let element=take_effect_element(session,expected,args)?;
    execute_uia_exact(&target,&element,args,deadline,||visual_revalidate_target(app,expected).map(|_|()))
}

#[cfg(windows)]
fn execute_uia_exact(target:&VisualWindow,element:&EffectElement,args:&serde_json::Value,deadline:std::time::Instant,revalidate:impl Fn()->Result<(),&'static str>)->Result<serde_json::Value,&'static str>{
    use windows::core::{Interface,BSTR};
    use windows::Win32::Foundation::{HWND,POINT};
    use windows::Win32::System::Com::{CoInitializeEx,CoUninitialize,CoCreateInstance,COINIT_MULTITHREADED,CLSCTX_INPROC_SERVER};
    use windows::Win32::UI::Accessibility::*;
    let action=args["action"].as_str().ok_or("VISUAL_EFFECT_ACTION_INVALID")?;
    if (action=="click"&&element.role!="button")||(action=="set_value"&&!matches!(element.role.as_str(),"edit"|"text field"|"textfield")){return Err("VISUAL_EFFECT_ROLE_DENIED");}
    let right=element.x.checked_add(element.w).ok_or("VISUAL_EFFECT_FRAME_INVALID")?;
    let bottom=element.y.checked_add(element.h).ok_or("VISUAL_EFFECT_FRAME_INVALID")?;
    if i64::from(element.x)<i64::from(target.x)||i64::from(element.y)<i64::from(target.y)||i64::from(right)>i64::from(target.x)+i64::from(target.width)||i64::from(bottom)>i64::from(target.y)+i64::from(target.height){return Err("VISUAL_EFFECT_FRAME_INVALID");}
    let fingerprint=physical_input_fingerprint()?;
    let remaining=||->Result<u32,&'static str>{let ms=deadline.saturating_duration_since(std::time::Instant::now()).as_millis();if ms<10{return Err("VISUAL_CUA_DEADLINE");}Ok(ms.min(2000) as u32)};
    struct ComScope;
    impl Drop for ComScope{fn drop(&mut self){unsafe{CoUninitialize();}}}
    unsafe{CoInitializeEx(None,COINIT_MULTITHREADED).ok().map_err(|_|"VISUAL_UIA_COM_UNAVAILABLE")?;}
    let _com=ComScope;
    let uia:IUIAutomation=unsafe{CoCreateInstance(&CUIAutomation8,None,CLSCTX_INPROC_SERVER)}.map_err(|_|"VISUAL_UIA_UNAVAILABLE")?;
    let uia2:IUIAutomation2=uia.cast().map_err(|_|"VISUAL_UIA_TIMEOUT_CONTROL_UNAVAILABLE")?;
    unsafe{uia2.SetConnectionTimeout(remaining()?).map_err(|_|"VISUAL_UIA_TIMEOUT_CONTROL")?;uia2.SetTransactionTimeout(remaining()?).map_err(|_|"VISUAL_UIA_TIMEOUT_CONTROL")?;}
    let hwnd=HWND(visual_parse_hwnd(&target.hwnd)?);
    let root=unsafe{uia.ElementFromHandle(hwnd)}.map_err(|_|"VISUAL_UIA_ROOT_UNAVAILABLE")?;
    let point=POINT{x:element.x+element.w/2,y:element.y+element.h/2};
    let found=unsafe{uia.ElementFromPoint(point)}.map_err(|_|"VISUAL_UIA_ELEMENT_UNAVAILABLE")?;
    let check=|candidate:&IUIAutomationElement|->Result<(),&'static str>{
        remaining()?;
        let pid=unsafe{candidate.CurrentProcessId()}.map_err(|_|"VISUAL_UIA_ELEMENT_UNAVAILABLE")?;
        let password=unsafe{candidate.CurrentIsPassword()}.map_err(|_|"VISUAL_UIA_PASSWORD_UNKNOWN")?;
        let enabled=unsafe{candidate.CurrentIsEnabled()}.map_err(|_|"VISUAL_UIA_ELEMENT_UNAVAILABLE")?;
        let role=unsafe{candidate.CurrentControlType()}.map_err(|_|"VISUAL_UIA_ELEMENT_UNAVAILABLE")?;
        let name=unsafe{candidate.CurrentName()}.map_err(|_|"VISUAL_UIA_ELEMENT_UNAVAILABLE")?.to_string();
        let rect=unsafe{candidate.CurrentBoundingRectangle()}.map_err(|_|"VISUAL_UIA_ELEMENT_UNAVAILABLE")?;
        if pid!=target.pid as i32||password.as_bool()||!enabled.as_bool()||name!=element.label||
            rect.left!=element.x||rect.top!=element.y||rect.right!=right||rect.bottom!=bottom||
            (action=="click"&&role!=UIA_ButtonControlTypeId)||(action=="set_value"&&role!=UIA_EditControlTypeId){return Err("VISUAL_UIA_ELEMENT_MISMATCH");}
        Ok(())
    };
    check(&found)?;
    let walker=unsafe{uia.RawViewWalker()}.map_err(|_|"VISUAL_UIA_ROOT_UNAVAILABLE")?;
    let mut current=found.clone();let mut inside=false;
    for _ in 0..64{
        remaining()?;
        if unsafe{uia.CompareElements(&current,&root)}.map_err(|_|"VISUAL_UIA_ROOT_UNAVAILABLE")?.as_bool(){inside=true;break;}
        current=unsafe{walker.GetParentElement(&current)}.map_err(|_|"VISUAL_UIA_ROOT_UNAVAILABLE")?;
    }
    if !inside{return Err("VISUAL_UIA_ELEMENT_OUTSIDE_TARGET");}
    revalidate()?;
    check(&found)?;
    if physical_input_fingerprint()!=Ok(fingerprint){return Err("VISUAL_EFFECT_CONTEXT_CHANGED");}
    unsafe{uia2.SetTransactionTimeout(remaining()?).map_err(|_|"VISUAL_UIA_TIMEOUT_CONTROL")?;}
    match action{
        "click"=>{
            let pattern:IUIAutomationInvokePattern=unsafe{found.GetCurrentPatternAs(UIA_InvokePatternId)}.map_err(|_|"VISUAL_UIA_INVOKE_UNAVAILABLE")?;
            remaining()?;
            unsafe{pattern.Invoke()}.map_err(|_|"VISUAL_EFFECT_OUTCOME_UNCERTAIN")?;
            if physical_input_fingerprint()!=Ok(fingerprint){return Err("VISUAL_EFFECT_OUTCOME_UNCERTAIN");}
            // Invocation is accepted, not guaranteed to have caused the desired
            // semantic UI effect. Never report a synthetic confirmed click.
            Ok(visual_effect_result(false,"unverifiable"))
        }
        "set_value"=>{
            let value=args["value"].as_str().ok_or("VISUAL_EFFECT_VALUE_INVALID")?;
            let pattern:IUIAutomationValuePattern=unsafe{found.GetCurrentPatternAs(UIA_ValuePatternId)}.map_err(|_|"VISUAL_UIA_VALUE_UNAVAILABLE")?;
            if unsafe{pattern.CurrentIsReadOnly()}.map_err(|_|"VISUAL_UIA_VALUE_UNAVAILABLE")?.as_bool(){return Err("VISUAL_UIA_READ_ONLY");}
            remaining()?;
            check(&found)?;
            unsafe{pattern.SetValue(&BSTR::from(value))}.map_err(|_|"VISUAL_EFFECT_OUTCOME_UNCERTAIN")?;
            if physical_input_fingerprint()!=Ok(fingerprint)||revalidate().is_err(){return Err("VISUAL_EFFECT_OUTCOME_UNCERTAIN");}
            if check(&found).is_err(){return Err("VISUAL_EFFECT_OUTCOME_UNCERTAIN");}
            let observed=unsafe{pattern.CurrentValue()}.map_err(|_|"VISUAL_EFFECT_OUTCOME_UNCERTAIN")?;
            if observed.to_string()!=value{return Ok(visual_effect_result(false,"unverifiable"));}
            Ok(visual_effect_result(true,"value_set"))
        }
        _=>Err("VISUAL_EFFECT_ACTION_INVALID")
    }
}
// CUA 0.28.2 may omit IsPassword. Positively corroborate at most eight
// editable fields through UIA, using exact PID, frame and name. Unknown
// remains protected and never becomes an effect target.
#[cfg(windows)]
fn prove_edit_password_flags(target:&VisualWindow,raw:&mut serde_json::Value,deadline:std::time::Instant){
    use windows::core::Interface;
    use windows::Win32::Foundation::POINT;
    use windows::Win32::System::Com::{CoInitializeEx,CoUninitialize,CoCreateInstance,COINIT_MULTITHREADED,CLSCTX_INPROC_SERVER};
    use windows::Win32::UI::Accessibility::*;
    let Some(rows)=raw["elements"].as_array_mut() else{return;};
    let candidates=rows.iter().filter(|e|matches!(e["role"].as_str().unwrap_or("").to_ascii_lowercase().as_str(),"edit"|"text field"|"textfield")).count();
    if candidates==0{return;}
    if unsafe{CoInitializeEx(None,COINIT_MULTITHREADED)}.ok().is_err(){return;}
    struct Scope;
    impl Drop for Scope{fn drop(&mut self){unsafe{CoUninitialize();}}}
    let _scope=Scope;
    let Ok(uia):windows::core::Result<IUIAutomation>=(unsafe{CoCreateInstance(&CUIAutomation8,None,CLSCTX_INPROC_SERVER)}) else{return;};
    let Ok(uia2)=uia.cast::<IUIAutomation2>() else{return;};
    let remaining=deadline.saturating_duration_since(std::time::Instant::now()).as_millis().min(250) as u32;
    if remaining<10||unsafe{uia2.SetConnectionTimeout(remaining)}.is_err()||unsafe{uia2.SetTransactionTimeout(remaining)}.is_err(){return;}
    for e in rows.iter_mut().filter(|e|matches!(e["role"].as_str().unwrap_or("").to_ascii_lowercase().as_str(),"edit"|"text field"|"textfield")).take(8){
        if e["is_password"]==true||e["isPassword"]==true||std::time::Instant::now()>=deadline{continue;}
        let frame=&e["frame"];let i=|k:&str|frame[k].as_i64().and_then(|v|i32::try_from(v).ok());
        let (Some(x),Some(y),Some(w),Some(h))=(i("x"),i("y"),i("w"),i("h"))else{continue;};
        if w<=0||h<=0{continue;}
        let (Some(right),Some(bottom))=(x.checked_add(w),y.checked_add(h))else{continue;};
        if x<target.x||y<target.y||i64::from(right)>i64::from(target.x)+i64::from(target.width)||i64::from(bottom)>i64::from(target.y)+i64::from(target.height){continue;}
        let Ok(el)=(unsafe{uia.ElementFromPoint(POINT{x:x+w/2,y:y+h/2})})else{continue;};
        let safe=(||{
            if unsafe{el.CurrentProcessId()}.ok()?!=target.pid as i32||unsafe{el.CurrentControlType()}.ok()?!=UIA_EditControlTypeId{return None;}
            let rect=unsafe{el.CurrentBoundingRectangle()}.ok()?;
            if rect.left!=x||rect.top!=y||rect.right!=right||rect.bottom!=bottom||unsafe{el.CurrentName()}.ok()?.to_string()!=e["label"].as_str().unwrap_or(""){return None;}
            Some(!unsafe{el.CurrentIsPassword()}.ok()?.as_bool())
        })();
        if safe==Some(true){e["is_password"]=serde_json::json!(false);}
    }
}
// Real, disposable Win32 fixture for the exact UIA primitive. Run only in an
// explicitly authorized interactive test; never target a user's application.
#[cfg(all(test,windows))]
mod visual_effect_native_fixture_tests{
    use super::*;
    use std::sync::atomic::{AtomicUsize,Ordering};
    use windows_sys::Win32::Foundation::{HWND,LPARAM,LRESULT,WPARAM,RECT};
    use windows_sys::Win32::System::LibraryLoader::GetModuleHandleW;
    use windows_sys::Win32::UI::WindowsAndMessaging::*;
    static CLICKS:AtomicUsize=AtomicUsize::new(0);
    fn wide(s:&str)->Vec<u16>{s.encode_utf16().chain(Some(0)).collect()}
    unsafe extern "system" fn proc(hwnd:HWND,msg:u32,w:WPARAM,l:LPARAM)->LRESULT{
        if msg==WM_COMMAND&&(w&0xffff)==101{CLICKS.fetch_add(1,Ordering::SeqCst);return 0;}
        if msg==WM_CLOSE{DestroyWindow(hwnd);return 0;}
        if msg==WM_DESTROY{PostQuitMessage(0);return 0;}
        DefWindowProcW(hwnd,msg,w,l)
    }
    struct Fixture{root:usize,thread:Option<std::thread::JoinHandle<()>>}
    impl Drop for Fixture{fn drop(&mut self){unsafe{PostMessageW(self.root as HWND,WM_CLOSE,0,0);}if let Some(t)=self.thread.take(){let _=t.join();}}}
    fn frame(hwnd:HWND,role:&str,label:&str,index:u64)->EffectElement{
        let mut rect=RECT::default();assert_ne!(unsafe{GetWindowRect(hwnd,&mut rect)},0);
        EffectElement{index,role:role.into(),label:label.into(),x:rect.left,y:rect.top,w:rect.right-rect.left,h:rect.bottom-rect.top}
    }
    fn cursor_overlay_above_fixture(root:usize)->Option<bool>{
        let mut current=unsafe{GetTopWindow(std::ptr::null_mut())};
        let (mut overlay_index,mut fixture_index)=(None,None);
        for i in 0..2048{
            if current.is_null(){break;}
            if current as usize==root{fixture_index=Some(i);}
            let mut name=[0u16;128];let len=unsafe{GetClassNameW(current,name.as_mut_ptr(),name.len() as i32)};
            if len>0&&String::from_utf16_lossy(&name[..len as usize])=="Cua.AgentCursorOverlay"&&unsafe{IsWindowVisible(current)}!=0&&overlay_index.is_none(){overlay_index=Some(i);}
            if fixture_index.is_some()&&overlay_index.is_some(){break;}
            current=unsafe{GetWindow(current,GW_HWNDNEXT)};
        }
        Some(overlay_index? < fixture_index?)
    }
    fn fixture_pixels(x:i32,y:i32)->Result<Vec<u8>,&'static str>{
        use windows_sys::Win32::Graphics::Gdi::*;
        const W:i32=64;const H:i32=64;
        unsafe{
            let screen=GetDC(std::ptr::null_mut());
            if screen.is_null(){return Err("FIXTURE_SCREEN_DC");}
            let dc=CreateCompatibleDC(screen);
            if dc.is_null(){ReleaseDC(std::ptr::null_mut(),screen);return Err("FIXTURE_MEMORY_DC");}
            let bmp=CreateCompatibleBitmap(screen,W,H);
            if bmp.is_null(){DeleteDC(dc);ReleaseDC(std::ptr::null_mut(),screen);return Err("FIXTURE_BITMAP");}
            let old=SelectObject(dc,bmp);
            let ok=BitBlt(dc,0,0,W,H,screen,x,y,SRCCOPY|CAPTUREBLT);
            SelectObject(dc,old);
            let mut info=BITMAPINFO::default();info.bmiHeader.biSize=std::mem::size_of::<BITMAPINFOHEADER>() as u32;
            info.bmiHeader.biWidth=W;info.bmiHeader.biHeight=-H;info.bmiHeader.biPlanes=1;info.bmiHeader.biBitCount=32;info.bmiHeader.biCompression=BI_RGB;
            let mut pixels=vec![0u8;(W*H*4) as usize];
            let rows=GetDIBits(dc,bmp,0,H as u32,pixels.as_mut_ptr().cast(),&mut info,DIB_RGB_COLORS);
            DeleteObject(bmp);DeleteDC(dc);ReleaseDC(std::ptr::null_mut(),screen);
            if ok==0||rows!=H{return Err("FIXTURE_PIXEL_CAPTURE_FAILED");}
            for p in pixels.chunks_exact_mut(4){p[3]=0;} // ignore unspecified alpha from desktop capture
            Ok(pixels)
        }
    }
    #[test]
    #[ignore="requires explicitly authorized isolated interactive Windows fixture"]
    fn exact_uia_invoke_edit_and_password_negative_real(){fixture_contract(0);}
    #[test]
    #[ignore="requires explicitly authorized isolated interactive Windows fixture"]
    fn exact_virtual_cursor_real(){fixture_contract(1);}
    #[test]
    #[ignore="requires explicitly authorized isolated interactive Windows fixture"]
    fn exact_window_tree_and_capture_real(){fixture_contract(2);}
    fn fixture_contract(mode:u8){
        use windows_sys::Win32::UI::HiDpi::{SetThreadDpiAwarenessContext,DPI_AWARENESS_CONTEXT_PER_MONITOR_AWARE_V2,DPI_AWARENESS_CONTEXT};
        struct DpiContext(DPI_AWARENESS_CONTEXT);impl Drop for DpiContext{fn drop(&mut self){unsafe{SetThreadDpiAwarenessContext(self.0);}}}
        let previous=unsafe{SetThreadDpiAwarenessContext(DPI_AWARENESS_CONTEXT_PER_MONITOR_AWARE_V2)}; assert!(!previous.is_null(),"DPI context");let _dpi=DpiContext(previous);
        let before=physical_input_fingerprint().expect("interactive desktop");
        let (tx,rx)=std::sync::mpsc::channel();
        let thread=std::thread::spawn(move||unsafe{
            let previous=SetThreadDpiAwarenessContext(DPI_AWARENESS_CONTEXT_PER_MONITOR_AWARE_V2);assert!(!previous.is_null());let _dpi=DpiContext(previous);
            let h=GetModuleHandleW(std::ptr::null());let class=wide(&format!("CentralDarkC138DisposableFixture{mode}"));
            let wc=WNDCLASSW{lpfnWndProc:Some(proc),hInstance:h,lpszClassName:class.as_ptr(),..Default::default()}; assert_ne!(RegisterClassW(&wc),0);
            let ex=WS_EX_NOACTIVATE|WS_EX_TOOLWINDOW|if mode==1{0}else{WS_EX_TOPMOST};
            let root=CreateWindowExW(ex,class.as_ptr(),wide("CentralDark C13.8 fixture").as_ptr(),WS_POPUP|WS_BORDER,500,80,460,200,std::ptr::null_mut(),std::ptr::null_mut(),h,std::ptr::null());
            assert!(!root.is_null());
            let button=CreateWindowExW(0,wide("BUTTON").as_ptr(),wide("Fixture Button").as_ptr(),WS_CHILD|WS_VISIBLE|BS_PUSHBUTTON as u32,20,15,180,35,root,101usize as HMENU,h,std::ptr::null());
            let edit=CreateWindowExW(0,wide("EDIT").as_ptr(),wide("before").as_ptr(),WS_CHILD|WS_VISIBLE|WS_BORDER|ES_AUTOHSCROLL as u32,20,65,240,30,root,102usize as HMENU,h,std::ptr::null());
            let password=CreateWindowExW(0,wide("EDIT").as_ptr(),wide("private-fixture").as_ptr(),WS_CHILD|WS_VISIBLE|WS_BORDER|ES_PASSWORD as u32,20,110,240,30,root,103usize as HMENU,h,std::ptr::null());
            let marker=CreateWindowExW(0,wide("STATIC").as_ptr(),wide("").as_ptr(),WS_CHILD|WS_VISIBLE|WS_BORDER|0x00000006,280,20,150,150,root,104usize as HMENU,h,std::ptr::null());
            assert!(!button.is_null()&&!edit.is_null()&&!password.is_null()&&!marker.is_null());
            ShowWindow(root,SW_SHOWNOACTIVATE);
            if mode==1{SetWindowPos(root,HWND_TOP,0,0,0,0,SWP_NOACTIVATE|SWP_NOMOVE|SWP_NOSIZE|SWP_SHOWWINDOW);} windows_sys::Win32::Graphics::Gdi::UpdateWindow(root);
            tx.send((root as usize,button as usize,edit as usize,password as usize,marker as usize)).unwrap();
            let mut message=MSG::default();
            while GetMessageW(&mut message,std::ptr::null_mut(),0,0)>0{TranslateMessage(&message);DispatchMessageW(&message);}
            UnregisterClassW(class.as_ptr(),h);
        });
        let (root,button,edit,password,marker)=rx.recv_timeout(Duration::from_secs(5)).expect("fixture visible");
        let _fixture=Fixture{root,thread:Some(thread)};
        assert_eq!(physical_input_fingerprint().unwrap(),before,"fixture must not take foreground or physical mouse");
        let (pid,rect)=visual_window_region(root as HWND).expect("own fixture");
        assert_eq!(pid,std::process::id());
        let target=VisualWindow{pid,hwnd:root.to_string(),process_start_ticks:visual_process_start_ticks(pid).unwrap(),display_id:1,foreground:false,x:rect.x,y:rect.y,width:rect.width,height:rect.height};
        let verify=||{let (p,r)=visual_window_region(root as HWND).ok_or("VISUAL_WINDOW_TARGET_STALE")?;if p!=pid||r!=rect{return Err("VISUAL_WINDOW_TARGET_STALE");}Ok(())};
        let button=frame(button as HWND,"button","Fixture Button",1);
        let edit_frame=frame(edit as HWND,"edit","",2);
        let protected=frame(password as HWND,"edit","",3);
        let deadline=||std::time::Instant::now()+Duration::from_secs(8);
        if mode==0{
        let a=execute_uia_exact(&target,&button,&serde_json::json!({"action":"click"}),deadline(),verify).expect("exact Invoke");
        let start=std::time::Instant::now();while CLICKS.load(Ordering::SeqCst)==0&&start.elapsed()<Duration::from_secs(2){std::thread::sleep(Duration::from_millis(20));}
        assert_eq!(CLICKS.load(Ordering::SeqCst),1,"fixture independently observed one click");
        assert_eq!(serde_json::from_str::<serde_json::Value>(a["content"][0]["text"].as_str().unwrap()).unwrap()["verified"],false,"not every UIA Invoke proves semantic effect");
        let v=execute_uia_exact(&target,&edit_frame,&serde_json::json!({"action":"set_value","value":"after-fixture"}),deadline(),verify).expect("exact ValuePattern");
        assert_eq!(serde_json::from_str::<serde_json::Value>(v["content"][0]["text"].as_str().unwrap()).unwrap()["verified"],true);
        let mut text=[0u16;64];let len=unsafe{GetWindowTextW(edit as HWND,text.as_mut_ptr(),text.len() as i32)};assert_eq!(String::from_utf16_lossy(&text[..len as usize]),"after-fixture");
        assert!(execute_uia_exact(&target,&protected,&serde_json::json!({"action":"set_value","value":"forbidden"}),deadline(),verify).is_err());
        assert_eq!(physical_input_fingerprint().unwrap(),before,"no physical pointer/focus mutation");
        return;
        }
        if mode==2{
            let sid=format!("{:032x}",crate::state::unix_time_ms());
            let tree=execute_read_exact(&target,&sid,VisualCuaRead::Tree,std::time::Instant::now()+Duration::from_secs(12),verify).expect("real exact CUA tree");
            let parsed:serde_json::Value=serde_json::from_str(tree["content"][0]["text"].as_str().unwrap()).unwrap();
            let elements=parsed["elements"].as_array().unwrap();
            assert!(elements.iter().any(|e|e["role"].as_str().is_some_and(|s|s.eq_ignore_ascii_case("button"))&&e["label"]=="Fixture Button"));
            assert!(!tree.to_string().contains("private-fixture"));
            let sid=format!("{:032x}",crate::state::unix_time_ms().saturating_add(1));
            let capture=execute_read_exact(&target,&sid,VisualCuaRead::Capture,std::time::Instant::now()+Duration::from_secs(12),verify).expect("real exact CUA capture");
            assert_eq!(capture["content"][0]["type"],"image");assert_eq!(capture["content"][0]["mimeType"],"image/png");
            assert!(capture["content"][0]["data"].as_str().is_some_and(|b|!b.is_empty()));
            assert_eq!(physical_input_fingerprint().unwrap(),before,"read does not affect pointer/focus");
            return;
        }
        // Pixel probe is limited to the exact disposable button surface.
        let marker=frame(marker as HWND,"static","",4);
        let px=marker.x+marker.w/2;let py=marker.y+marker.h/2;
        let hit=unsafe{WindowFromPoint(windows_sys::Win32::Foundation::POINT{x:px,y:py})};let mut class=[0u16;128];let len=unsafe{GetClassNameW(hit,class.as_mut_ptr(),class.len() as i32)};
        let is_overlay=len>0&&String::from_utf16_lossy(&class[..len as usize])=="Cua.AgentCursorOverlay";
        eprintln!("CURSOR_FIXTURE target_visible={} hit_is_cursor_overlay={is_overlay}",cursor_target_visible(&target,px,py));
        let ready=std::time::Instant::now(); while !cursor_target_visible(&target,px,py) && ready.elapsed()<Duration::from_secs(2){ unsafe{windows_sys::Win32::Graphics::Dwm::DwmFlush();} std::thread::sleep(Duration::from_millis(50)); }
        assert!(cursor_target_visible(&target,px,py),"fixture never reached visible non-activating z-order; no effect attempted");
        eprintln!("CURSOR_FIXTURE target=({px},{py}) dpi={}",unsafe{windows_sys::Win32::UI::HiDpi::GetDpiForWindow(root as HWND)});
        // Wait for the known solid-white fixture marker, not merely a newly
        // shown window or prepaint desktop pixels. No raw pixels go to logs.
        let start=std::time::Instant::now();
        let base=loop{
            unsafe{windows_sys::Win32::Graphics::Dwm::DwmFlush();}
            let sample=fixture_pixels(px-32,py-32).expect("fixture pixels");
            if sample.chunks_exact(4).all(|p|p[0]==255&&p[1]==255&&p[2]==255){break sample;}
            assert!(start.elapsed()<Duration::from_secs(2),"fixture marker not a solid white surface; no cursor effect attempted");
            std::thread::sleep(Duration::from_millis(80));
        };
        let mut seen=false;
        let observed=std::cell::Cell::new(false);
        let sid=format!("{:032x}",crate::state::unix_time_ms());
        let outcome=execute_cursor_exact(&target,&sid,&serde_json::json!({"x":px-target.x,"y":py-target.y}),std::time::Instant::now()+Duration::from_secs(10),verify,||{
            let above=cursor_overlay_above_fixture(root);eprintln!("CURSOR_FIXTURE overlay_above={above:?}");if above!=Some(true){return Err("FIXTURE_CURSOR_OVERLAY_BELOW_TARGET");}let mut changed=false;for _ in 0..3{ unsafe{windows_sys::Win32::Graphics::Dwm::DwmFlush();} changed|=fixture_pixels(px-32,py-32)?!=base;if changed{break;}std::thread::sleep(Duration::from_millis(100));}observed.set(changed);if !changed{return Err("FIXTURE_CURSOR_NOT_VISIBLE");}Ok(())
        }).expect("verified CUA dispatch on exact fixture");
        seen|=observed.get();assert!(seen,"independent local pixels changed at requested cursor point");
        assert_eq!(serde_json::from_str::<serde_json::Value>(outcome["content"][0]["text"].as_str().unwrap()).unwrap()["verified"],false);
        let clean_start=std::time::Instant::now();
        loop {
            unsafe{windows_sys::Win32::Graphics::Dwm::DwmFlush();}
            if fixture_pixels(px-32,py-32).unwrap()==base{break;}
            assert!(clean_start.elapsed()<Duration::from_secs(2),"owned cursor overlay cleanup not observed");
            std::thread::sleep(Duration::from_millis(80));
        }
        assert_eq!(physical_input_fingerprint().unwrap(),before,"cursor virtual only");
    }
}
