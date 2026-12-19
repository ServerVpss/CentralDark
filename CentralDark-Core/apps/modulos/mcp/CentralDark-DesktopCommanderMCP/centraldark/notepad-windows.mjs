// Inventário local de metadados; não autoriza, abre ou fecha janelas.
// #OBSERVACOES# @owner: cliente manual | @doc_ref: centraldark/README.md
// @last_updated: 2026-12-19T04:16:17Z | @implementado: adaptador Win32 compatível com PowerShell 5.1.
// @pendente: compilação real no Windows e prova física; o adaptador falha fechado sem elas.
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { win32 } from "node:path";

// Reutiliza a abordagem EnumWindows/GetWindowThreadProcessId de
// apps/modulos/centraldark-halo-main/scripts/windows/Test-State.ps1, sem
// executar esse script (que também escreve o estado do Halo).
const SCRIPT = String.raw`
$ErrorActionPreference = 'Stop'
Add-Type -TypeDefinition @'
using System;
using System.Collections.Generic;
using System.Runtime.InteropServices;
public static class CentralDarkNotepadInventory {
  public delegate bool EnumProc(IntPtr hwnd, IntPtr data);
  [DllImport("user32.dll")] public static extern bool EnumWindows(EnumProc fn, IntPtr data);
  [DllImport("user32.dll")] public static extern bool IsWindowVisible(IntPtr hwnd);
  [DllImport("user32.dll")] public static extern uint GetWindowThreadProcessId(IntPtr hwnd, out uint pid);
  public static List<string> Visible() {
    var rows = new List<string>();
    bool ok = EnumWindows(delegate(IntPtr h, IntPtr ignored) {
      if (IsWindowVisible(h)) { uint p; GetWindowThreadProcessId(h, out p);
        if (p != 0) rows.Add(h.ToInt64().ToString() + "|" + p.ToString()); }
      return true;
    }, IntPtr.Zero);
    if (!ok) throw new InvalidOperationException("ENUM_WINDOWS_FAILED");
    return rows;
  }
}
'@
$processes = @()
$pids = @{}
$session = [System.Diagnostics.Process]::GetCurrentProcess().SessionId
foreach ($p in @(Get-Process -Name notepad -ErrorAction SilentlyContinue)) {
  if ($p.SessionId -ne $session) { continue }
  $path = $p.Path
  if ([string]::IsNullOrWhiteSpace($path)) { throw 'PROCESS_PATH_UNAVAILABLE' }
  $created = [DateTimeOffset]::new($p.StartTime.ToUniversalTime()).ToUnixTimeMilliseconds()
  $processes += [pscustomobject]@{pid=$p.Id;createdAt=$created;sessionId="$session";imagePath=$path}
  $pids["$($p.Id)"] = $true
}
if ($processes.Count -gt 500) { throw 'INVENTORY_TOO_LARGE' }
$windows = @()
foreach ($row in [CentralDarkNotepadInventory]::Visible()) {
  $parts = $row.Split('|')
  if ($pids.ContainsKey($parts[1])) { $windows += [pscustomobject]@{hwnd=$parts[0];pid=[int]$parts[1]} }
}
if ($windows.Count -gt 500) { throw 'INVENTORY_TOO_LARGE' }
$now = [DateTimeOffset]::UtcNow.ToUnixTimeMilliseconds()
@{capturedAt=$now;sessionId="$session";processes=$processes;windows=$windows} | ConvertTo-Json -Compress -Depth 4
`;
const runFile = promisify(execFile);

export async function observeNotepadWindows({platform=process.platform,env=process.env,run=runFile}={}) {
  if(platform!=="win32") return {ok:false,status:"WINDOWS_REQUIRED"};
  const root=env.SystemRoot;
  if(typeof root!=="string" || !/^[A-Za-z]:\\/.test(root) ||
     root.split(/[\\/]/).includes("..") || /["\r\n%&|<>^()!]/.test(root))
    return {ok:false,status:"WINDOWS_ROOT_INVALID"};
  const exe=win32.join(root,"System32","WindowsPowerShell","v1.0","powershell.exe");
  const encoded=Buffer.from(SCRIPT,"utf16le").toString("base64");
  try {
    const {stdout}=await run(exe,["-NoLogo","-NoProfile","-NonInteractive","-EncodedCommand",encoded],
      {windowsHide:true,timeout:10000,maxBuffer:1024*1024});
    const value=JSON.parse(stdout);
    if(!value || !Number.isSafeInteger(value.capturedAt) || value.capturedAt<=0 ||
       typeof value.sessionId!=="string" || !/^[0-9]+$/.test(value.sessionId) ||
       !Array.isArray(value.processes) || !Array.isArray(value.windows) ||
       value.processes.length>500 || value.windows.length>500)
      return {ok:false,status:"WINDOWS_INVENTORY_INVALID"};
    const pids=new Set();
    for(const p of value.processes) {
      if(!Number.isSafeInteger(p.pid)||p.pid<=0||pids.has(p.pid)||
         !Number.isSafeInteger(p.createdAt)||p.createdAt<=0||p.createdAt>value.capturedAt||
         p.sessionId!==value.sessionId||typeof p.imagePath!=="string"||
         !win32.isAbsolute(p.imagePath)||win32.basename(p.imagePath).toLowerCase()!=="notepad.exe")
        return {ok:false,status:"WINDOWS_INVENTORY_INVALID"};
      pids.add(p.pid);
    }
    const handles=new Set();
    for(const w of value.windows) {
      if(typeof w.hwnd!=="string"||!/^[1-9][0-9]{0,19}$/.test(w.hwnd)||
         handles.has(w.hwnd)||!pids.has(w.pid)) return {ok:false,status:"WINDOWS_INVENTORY_INVALID"};
      handles.add(w.hwnd);
    }
    // EnumWindows não fornece geração nem prova de rascunhos/abas. Nunca
    // transformar esta observação em snapshot completo para a compensação.
    return {ok:true,status:"OBSERVACAO_PARCIAL",complete:false,capturedAt:value.capturedAt,
      sessionId:value.sessionId,processes:value.processes,windows:value.windows};
  } catch {
    return {ok:false,status:"WINDOWS_INVENTORY_UNAVAILABLE"};
  }
}

// ── Adaptador de evidência, inspeção e fechamento normal ─────────────────────
// Reutiliza o mesmo PowerShell fixo e as mesmas guardas de caminho. Nenhuma
// entrada vem do chamador MCP: só identificadores locais já persistidos.
const uuid = /^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i;
const hwndPattern = /^[1-9][0-9]{0,19}$/;
const ticksPattern = /^[0-9]{10,24}$/;
const normalizedExecutable = value => typeof value === "string" && /^[A-Za-z]:\\/.test(value)
  && !value.split(/[\\/]/).includes("..") ? win32.normalize(value).toLowerCase() : "";
function windowIdentity(w) {
  const executable = normalizedExecutable(w?.executable);
  if (!hwndPattern.test(w?.hwnd || "") || !Number.isSafeInteger(w?.pid) || w.pid <= 0 ||
      !ticksPattern.test(w?.created_at || "") || !executable ||
      win32.basename(executable) !== "notepad.exe") return null;
  return { hwnd: w.hwnd, pid: w.pid, created_at: w.created_at, executable };
}

const NATIVE_CS = String.raw`
using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.Runtime.InteropServices;
using System.Security.Cryptography;
using System.Security.Principal;
using System.Text;
using System.Threading;
public static class CDNotepadNative {
  [StructLayout(LayoutKind.Sequential)] public struct FILETIME { public uint low; public uint high; }
  [StructLayout(LayoutKind.Sequential)] struct MSG { public IntPtr hwnd; public uint message; public IntPtr wParam; public IntPtr lParam; public uint time; public int x; public int y; public uint lPrivate; }
  [StructLayout(LayoutKind.Sequential)] struct SID_AND_ATTRIBUTES { public IntPtr Sid; public uint Attributes; }
  public struct LaunchInfo { public int pid; public long createdTicks; public long createdMs; public long hwnd; public long windowCreatedMs; public string generation; public int sessionId; public string imagePath; public bool ownerVerified; }
  delegate bool EnumProc(IntPtr h, IntPtr d);
  delegate void WinEventProc(IntPtr hook, uint ev, IntPtr hwnd, int obj, int child, uint thread, uint time);
  [DllImport("user32.dll")] static extern bool EnumWindows(EnumProc f, IntPtr d);
  [DllImport("user32.dll")] static extern uint GetWindowThreadProcessId(IntPtr h, out uint pid);
  [DllImport("user32.dll")] static extern bool IsWindowVisible(IntPtr h);
  [DllImport("user32.dll")] static extern bool IsWindow(IntPtr h);
  [DllImport("user32.dll")] static extern bool PostMessage(IntPtr h, uint m, IntPtr w, IntPtr l);
  [DllImport("user32.dll")] static extern IntPtr SetWinEventHook(uint a, uint b, IntPtr m, WinEventProc p, uint pid, uint tid, uint flags);
  [DllImport("user32.dll")] static extern bool UnhookWinEvent(IntPtr h);
  [DllImport("user32.dll")] static extern int GetClassName(IntPtr h, StringBuilder s, int n);
  [DllImport("user32.dll")] static extern bool PeekMessage(out MSG m, IntPtr h, uint a, uint b, uint r);
  [DllImport("user32.dll")] static extern bool TranslateMessage(ref MSG m);
  [DllImport("user32.dll")] static extern IntPtr DispatchMessage(ref MSG m);
  [DllImport("kernel32.dll")] static extern bool GetProcessTimes(IntPtr h, out FILETIME c, out FILETIME e, out FILETIME k, out FILETIME u);
  [DllImport("advapi32.dll", SetLastError = true)] static extern bool OpenProcessToken(IntPtr p, uint access, out IntPtr t);
  [DllImport("advapi32.dll", SetLastError = true)] static extern bool GetTokenInformation(IntPtr t, int cls, IntPtr info, int len, out int ret);
  [DllImport("kernel32.dll")] static extern bool CloseHandle(IntPtr h);

  static long ToTicks(FILETIME f) { return (long)(((ulong)f.high << 32) | f.low); }
  public static string Hash(string value) {
    using (var sha = SHA256.Create()) {
      var bytes = sha.ComputeHash(Encoding.UTF8.GetBytes(value));
      var sb = new StringBuilder();
      foreach (var b in bytes) sb.Append(b.ToString("x2"));
      return sb.ToString();
    }
  }
  static string UserSid(IntPtr processHandle) {
    IntPtr token;
    if (!OpenProcessToken(processHandle, 8, out token)) return null;
    try {
      int length;
      GetTokenInformation(token, 1, IntPtr.Zero, 0, out length);
      IntPtr buffer = Marshal.AllocHGlobal(length);
      try {
        if (!GetTokenInformation(token, 1, buffer, length, out length)) return null;
        var user = (SID_AND_ATTRIBUTES)Marshal.PtrToStructure(buffer, typeof(SID_AND_ATTRIBUTES));
        return new SecurityIdentifier(user.Sid).Value;
      } finally { Marshal.FreeHGlobal(buffer); }
    } finally { CloseHandle(token); }
  }
  public static LaunchInfo Launch(string exe, int timeoutMs) {
    var events = new List<long[]>();
    var gate = new object();
    WinEventProc callback = delegate(IntPtr hookHandle, uint ev, IntPtr hwnd, int obj, int child, uint thread, uint time) {
      if (obj == 0 && child == 0 && hwnd != IntPtr.Zero) {
        lock (gate) { events.Add(new long[] { hwnd.ToInt64(), DateTimeOffset.UtcNow.ToUnixTimeMilliseconds() }); }
      }
    };
    IntPtr eventHook = SetWinEventHook(0x8000, 0x8000, IntPtr.Zero, callback, 0, 0, 0);
    if (eventHook == IntPtr.Zero) throw new InvalidOperationException("HOOK_FAILED");
    try {
      var startInfo = new ProcessStartInfo(exe) { UseShellExecute = false };
      using (var process = Process.Start(startInfo)) {
        if (process == null) throw new InvalidOperationException("LAUNCH_FAILED");
        var info = new LaunchInfo();
        info.pid = process.Id;
        FILETIME c, e, k, u;
        if (!GetProcessTimes(process.Handle, out c, out e, out k, out u)) throw new InvalidOperationException("PROCESS_TIME_UNAVAILABLE");
        info.createdTicks = ToTicks(c);
        info.createdMs = new DateTimeOffset(process.StartTime.ToUniversalTime()).ToUnixTimeMilliseconds();
        info.sessionId = process.SessionId;
        info.imagePath = process.MainModule.FileName;
        var owner = UserSid(process.Handle);
        info.ownerVerified = owner != null && owner == WindowsIdentity.GetCurrent().User.Value;
        var timer = Stopwatch.StartNew();
        var msg = new MSG();
        while (timer.ElapsedMilliseconds < timeoutMs && info.hwnd == 0) {
          while (PeekMessage(out msg, IntPtr.Zero, 0, 0, 1)) { TranslateMessage(ref msg); DispatchMessage(ref msg); }
          lock (gate) {
            foreach (var item in events) {
              uint pid;
              GetWindowThreadProcessId(new IntPtr(item[0]), out pid);
              if (pid == (uint)info.pid && IsWindowVisible(new IntPtr(item[0])) && IsWindow(new IntPtr(item[0]))) {
                info.hwnd = item[0];
                info.windowCreatedMs = item[1];
                break;
              }
            }
          }
          Thread.Sleep(10);
        }
        if (info.hwnd == 0) throw new InvalidOperationException("WINDOW_NOT_OBSERVED");
        info.generation = Hash(info.hwnd + "|" + info.pid + "|" + info.createdMs + "|" + info.windowCreatedMs);
        return info;
      }
    } finally { UnhookWinEvent(eventHook); }
  }
  public static string Visible() {
    var rows = new StringBuilder();
    EnumWindows(delegate(IntPtr h, IntPtr d) {
      if (IsWindowVisible(h)) {
        uint p;
        GetWindowThreadProcessId(h, out p);
        if (p != 0) rows.Append(h.ToInt64()).Append('|').Append(p).Append('\n');
      }
      return true;
    }, IntPtr.Zero);
    return rows.ToString();
  }
  public static string Dialogs(int pid) {
    int count = 0;
    EnumWindows(delegate(IntPtr h, IntPtr d) {
      uint p;
      GetWindowThreadProcessId(h, out p);
      if (p == (uint)pid && IsWindowVisible(h)) {
        var sb = new StringBuilder(256);
        GetClassName(h, sb, 256);
        if (sb.ToString() == "#32770") count++;
      }
      return true;
    }, IntPtr.Zero);
    return count.ToString();
  }
  public static string Inspect(long raw) {
    var h = new IntPtr(raw);
    if (!IsWindow(h)) return "MISSING";
    uint pid;
    GetWindowThreadProcessId(h, out pid);
    if (pid == 0) return "MISSING";
    var p = Process.GetProcessById((int)pid);
    return pid + "|" + p.StartTime.ToUniversalTime().Ticks + "|" + p.MainModule.FileName;
  }
  public static bool Close(long raw, int pid, long ticks) {
    var h = new IntPtr(raw);
    if (!IsWindow(h)) return false;
    uint actual;
    GetWindowThreadProcessId(h, out actual);
    if (actual != (uint)pid) return false;
    var p = Process.GetProcessById(pid);
    if (p.StartTime.ToUniversalTime().Ticks != ticks) return false;
    return PostMessage(h, 0x0010, IntPtr.Zero, IntPtr.Zero);
  }
}`;

const CAPTURE_SCRIPT = String.raw`
$ErrorActionPreference = 'Stop'
$callId = $env:CD_CALL_ID
if ($callId -notmatch '^[a-f0-9]{8}-([a-f0-9]{4}-){3}[a-f0-9]{12}$') { throw 'CALL_ID_INVALID' }
Add-Type -TypeDefinition @'
${NATIVE_CS}
'@
Add-Type -AssemblyName UIAutomationClient
Add-Type -AssemblyName UIAutomationTypes
$session = [System.Diagnostics.Process]::GetCurrentProcess().SessionId
function Inventory {
  $now = [DateTimeOffset]::UtcNow.ToUnixTimeMilliseconds()
  $procs = @()
  $map = @{}
  foreach ($p in @(Get-Process -Name notepad -ErrorAction SilentlyContinue)) {
    if ($p.SessionId -ne $session) { continue }
    $path = $p.Path
    if ([string]::IsNullOrWhiteSpace($path)) { throw 'PROCESS_PATH_UNAVAILABLE' }
    $created = [DateTimeOffset]::new($p.StartTime.ToUniversalTime()).ToUnixTimeMilliseconds()
    $procs += [pscustomobject]@{ pid = $p.Id; createdAt = $created; sessionId = "$session"; imagePath = $path }
    $map["$($p.Id)"] = [pscustomobject]@{ createdAt = $created; imagePath = $path }
  }
  $wins = @()
  $seen = @{}
  foreach ($row in [CDNotepadNative]::Visible().Split([char]10)) {
    if ([string]::IsNullOrWhiteSpace($row)) { continue }
    $parts = $row.Split('|')
    $hwnd = $parts[0]
    $procPid = [int]$parts[1]
    if (-not $map.ContainsKey("$procPid")) { continue }
    if ($seen.ContainsKey($hwnd)) { throw 'DUPLICATE_WINDOW' }
    $seen[$hwnd] = $true
    $m = $map["$procPid"]
    $wins += [pscustomobject]@{
      hwnd = $hwnd
      pid = $procPid
      createdAt = $m.createdAt
      sessionId = "$session"
      imagePath = $m.imagePath
      windowGenerationId = [CDNotepadNative]::Hash("observed|$hwnd|$procPid|$($m.createdAt)")
      windowCreatedAt = $m.createdAt
      windowGenerationVerified = $false
      pristineTestWindowVerified = $false
      noOtherDocumentsVerified = $false
      noModalDialogVerified = $false
    }
  }
  if ($procs.Count -gt 500 -or $wins.Count -gt 500) { throw 'INVENTORY_TOO_LARGE' }
  return [pscustomobject]@{ complete = $true; capturedAt = $now; sessionId = "$session"; processes = $procs; windows = $wins }
}
function Get-DocumentFacts([long]$hwnd, [int]$procPid) {
  $facts = [pscustomobject]@{ pristine = $false; noOther = $false; noModal = $false }
  $root = [System.Windows.Automation.AutomationElement]::FromHandle([IntPtr]$hwnd)
  if ($null -eq $root) { return $facts }
  $scope = [System.Windows.Automation.TreeScope]::Descendants
  $cond = {
    param($type)
    [System.Windows.Automation.PropertyCondition]::new([System.Windows.Automation.AutomationElement]::ControlTypeProperty, $type)
  }
  $tabs = $root.FindAll($scope, (& $cond ([System.Windows.Automation.ControlType]::TabItem)))
  $docs = $root.FindAll($scope, (& $cond ([System.Windows.Automation.ControlType]::Document)))
  $edits = $root.FindAll($scope, (& $cond ([System.Windows.Automation.ControlType]::Edit)))
  if ($tabs.Count -eq 1 -and (($docs.Count + $edits.Count) -eq 1)) { $facts.noOther = $true }
  $element = $null
  if ($docs.Count -eq 1) { $element = $docs[0] } elseif ($edits.Count -eq 1) { $element = $edits[0] }
  if ($null -ne $element) {
    $value = $null
    try {
      $pattern = $element.GetCurrentPattern([System.Windows.Automation.ValuePattern]::Pattern)
      $value = $pattern.Current.Value
    } catch { }
    if ($null -eq $value) {
      try {
        $pattern = $element.GetCurrentPattern([System.Windows.Automation.TextPattern]::Pattern)
        $value = $pattern.DocumentRange.GetText(-1)
      } catch { }
    }
    if ($null -ne $value -and $value.Length -eq 0) { $facts.pristine = $true }
  }
  if ([CDNotepadNative]::Dialogs($procPid) -eq '0') { $facts.noModal = $true }
  return $facts
}
function Mark([object]$snapshot, [object]$launch, [bool]$documentFacts) {
  $target = $snapshot.windows | Where-Object { $_.hwnd -eq "$($launch.hwnd)" }
  if ($null -eq $target) { throw 'LAUNCH_WINDOW_MISSING' }
  $target.windowGenerationId = $launch.generation
  $target.windowCreatedAt = $launch.windowCreatedMs
  $target.windowGenerationVerified = $true
  if ($documentFacts) {
    $facts = Get-DocumentFacts $launch.hwnd $launch.pid
    $target.pristineTestWindowVerified = $facts.pristine
    $target.noOtherDocumentsVerified = $facts.noOther
    $target.noModalDialogVerified = $facts.noModal
  }
}
$expected = [System.IO.Path]::Combine($env:SystemRoot, 'System32', 'notepad.exe')
$before = Inventory
$launch = [CDNotepadNative]::Launch($expected, 15000)
$after = Inventory
Mark $after $launch $false
$current = Inventory
Mark $current $launch $true
$now = [DateTimeOffset]::UtcNow.ToUnixTimeMilliseconds()
[pscustomobject]@{
  callId = $callId
  before = $before
  launch = [pscustomobject]@{
    callId = $callId
    attribution = 'DIRECT_PROCESS_HANDLE'
    executableVerified = ($launch.imagePath -ieq $expected)
    ownerVerified = $launch.ownerVerified
    pid = $launch.pid
    createdAt = $launch.createdMs
    sessionId = "$($launch.sessionId)"
    imagePath = $launch.imagePath
  }
  after = $after
  current = $current
  expectedImage = $expected
  now = $now
} | ConvertTo-Json -Compress -Depth 8
`;

const INSPECT_SCRIPT = String.raw`
$ErrorActionPreference = 'Stop'
$raw = $env:CD_HWND
if ($raw -notmatch '^[1-9][0-9]{0,19}$') { throw 'HWND_INVALID' }
Add-Type -TypeDefinition @'
${NATIVE_CS}
'@
[CDNotepadNative]::Inspect([long]::Parse($raw))
`;

const CLOSE_SCRIPT = String.raw`
$ErrorActionPreference = 'Stop'
$raw = $env:CD_HWND
$processId = $env:CD_PID
$ticks = $env:CD_TICKS
if ($raw -notmatch '^[1-9][0-9]{0,19}$' -or $processId -notmatch '^[1-9][0-9]{0,9}$' -or $ticks -notmatch '^[0-9]{10,24}$') { throw 'IDENTITY_INVALID' }
Add-Type -TypeDefinition @'
${NATIVE_CS}
'@
if ([CDNotepadNative]::Close([long]::Parse($raw), [int]::Parse($processId), [long]::Parse($ticks))) { 'CLOSED_REQUESTED' } else { 'REFUSED' }
`;

function windowsPowerShell(env) {
  const root = env.SystemRoot;
  if (typeof root !== "string" || !/^[A-Za-z]:\\/.test(root) ||
      root.split(/[\\/]/).includes("..") || /["\r\n%&|<>^()!]/.test(root)) return null;
  return win32.join(root, "System32", "WindowsPowerShell", "v1.0", "powershell.exe");
}

async function invokePowerShell(run, env, script, extraEnv) {
  const exe = windowsPowerShell(env);
  if (!exe) throw new Error("WINDOWS_ROOT_INVALID");
  const encoded = Buffer.from(script, "utf16le").toString("base64");
  const { stdout } = await run(exe, ["-NoLogo", "-NoProfile", "-NonInteractive", "-EncodedCommand", encoded],
    { windowsHide: true, timeout: 30000, maxBuffer: 2 * 1024 * 1024, env: { ...env, ...extraEnv } });
  return String(stdout || "").trim();
}

function validateEvidence(value, callId) {
  const fail = () => { throw new Error("WINDOWS_EVIDENCE_INVALID"); };
  if (!value || typeof value !== "object" || value.callId !== callId) fail();
  if (typeof value.expectedImage !== "string" || !/^[A-Za-z]:\\/.test(value.expectedImage) ||
      win32.basename(value.expectedImage).toLowerCase() !== "notepad.exe") fail();
  if (!Number.isSafeInteger(value.now) || value.now <= 0) fail();
  for (const name of ["before", "after", "current"]) {
    const s = value[name];
    if (!s || s.complete !== true || !Number.isSafeInteger(s.capturedAt) || s.capturedAt <= 0 ||
        typeof s.sessionId !== "string" || !Array.isArray(s.processes) || !Array.isArray(s.windows)) fail();
  }
  const l = value.launch;
  if (!l || l.callId !== callId || l.attribution !== "DIRECT_PROCESS_HANDLE" ||
      typeof l.executableVerified !== "boolean" || typeof l.ownerVerified !== "boolean" ||
      !Number.isSafeInteger(l.pid) || l.pid <= 0 || !Number.isSafeInteger(l.createdAt) || l.createdAt <= 0 ||
      typeof l.sessionId !== "string" || !/^[A-Za-z]:\\/.test(l.imagePath || "") ||
      win32.basename(l.imagePath).toLowerCase() !== "notepad.exe") fail();
  if (!(value.before.capturedAt < l.createdAt && l.createdAt <= value.after.capturedAt &&
        value.after.capturedAt <= value.current.capturedAt)) fail();
  return value;
}

export function createWindowsNotepadAdapter({platform = process.platform, env = process.env, run = runFile} = {}) {
  if (platform !== "win32") throw new Error("WINDOWS_REQUIRED");
  return {
    async captureEvidence(callId) {
      if (!uuid.test(callId || "")) throw new Error("CALL_ID_INVALID");
      const out = await invokePowerShell(run, env, CAPTURE_SCRIPT, { CD_CALL_ID: callId });
      let value;
      try { value = JSON.parse(out); } catch { throw new Error("WINDOWS_EVIDENCE_INVALID"); }
      return validateEvidence(value, callId);
    },
    async inspect(hwnd) {
      if (!hwndPattern.test(String(hwnd || ""))) throw new Error("HWND_INVALID");
      const out = await invokePowerShell(run, env, INSPECT_SCRIPT, { CD_HWND: String(hwnd) });
      if (out === "MISSING") return null;
      const match = /^([1-9][0-9]{0,9})\|([0-9]{10,24})\|(.+)$/.exec(out);
      if (!match || !Number.isSafeInteger(Number(match[1]))) throw new Error("WINDOWS_INSPECT_INVALID");
      const executable = match[3];
      if (!/^[A-Za-z]:\\/.test(executable) || win32.basename(executable).toLowerCase() !== "notepad.exe")
        throw new Error("WINDOWS_INSPECT_INVALID");
      return { hwnd: String(hwnd), pid: Number(match[1]), created_at: match[2], executable };
    },
    async postClose(window) {
      const id = windowIdentity(window);
      if (!id) throw new Error("WINDOW_IDENTITY_INVALID");
      const out = await invokePowerShell(run, env, CLOSE_SCRIPT,
        { CD_HWND: id.hwnd, CD_PID: String(id.pid), CD_TICKS: id.created_at });
      return out === "CLOSED_REQUESTED";
    },
  };
}
