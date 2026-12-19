// Inventário local de metadados; não autoriza, abre ou fecha janelas.
// #OBSERVACOES# @owner: cliente manual | @doc_ref: centraldark/README.md
// @last_updated: 2026-12-18T22:41:14Z | @implementado: inventário Win32 somente leitura.
// @pendente: geração de HWND, estado dos documentos, recibo e prova física.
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
