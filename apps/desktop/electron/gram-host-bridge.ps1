# CentralDark-gram native host bridge.
# Embeds an UNPACKAGED WinUI 3 window (Telegram.exe) into a host HWND as a real
# Win32 child (SetParent + WS_CHILD). MSIX/UWP windows cannot be reparented
# (they are owned by ApplicationFrameHost) — that is why the old SetParent path
# failed; an unpackaged WinUI 3 window is a plain HWND and reparents cleanly.
# Stateless per action: each invocation is one command, state (original style /
# placement for detach) lives in a small json file under TEMP keyed by child hwnd.
param(
  [Parameter(Mandatory = $true)][string]$Action,
  [string]$ArgsJson = '{}',
  [string]$ArgsBase64 = ''
)
$ErrorActionPreference = 'Stop'
$ErrorActionPreference = 'Stop'
if ($ArgsBase64) { $ArgsJson = [Text.Encoding]::UTF8.GetString([Convert]::FromBase64String($ArgsBase64)) }
$args_ = $ArgsJson | ConvertFrom-Json

Add-Type -TypeDefinition @'
using System;
using System.Runtime.InteropServices;
using System.Text;
public class CdWin32 {
  public delegate bool EnumWindowsProc(IntPtr hWnd, IntPtr lParam);
  [DllImport("user32.dll")] public static extern bool EnumWindows(EnumWindowsProc cb, IntPtr lParam);
  [DllImport("user32.dll")] public static extern uint GetWindowThreadProcessId(IntPtr hWnd, out uint pid);
  [DllImport("user32.dll")] public static extern bool IsWindowVisible(IntPtr hWnd);
  [DllImport("user32.dll")] public static extern bool IsWindow(IntPtr hWnd);
  [DllImport("user32.dll", CharSet=CharSet.Unicode)] public static extern int GetWindowText(IntPtr hWnd, StringBuilder sb, int maxCount);
  [DllImport("user32.dll")] public static extern IntPtr SetParent(IntPtr hChild, IntPtr hNewParent);
  [DllImport("user32.dll")] public static extern IntPtr GetParent(IntPtr h);
  [DllImport("user32.dll")] public static extern int GetWindowLong(IntPtr hWnd, int nIndex);
  [DllImport("user32.dll")] public static extern int SetWindowLong(IntPtr hWnd, int nIndex, int dwNewLong);
  [DllImport("user32.dll")] public static extern bool MoveWindow(IntPtr hWnd, int X, int Y, int nWidth, int nHeight, bool bRepaint);
  [DllImport("user32.dll")] public static extern bool ShowWindow(IntPtr hWnd, int nCmdShow);
  [DllImport("user32.dll")] public static extern IntPtr SetFocus(IntPtr hWnd);
  [DllImport("user32.dll")] public static extern IntPtr GetFocus();
  [DllImport("user32.dll")] public static extern bool SetForegroundWindow(IntPtr hWnd);
  [DllImport("user32.dll")] public static extern bool GetWindowRect(IntPtr hWnd, out RECT rect);
  [DllImport("user32.dll")] public static extern bool GetClientRect(IntPtr hWnd, out RECT rect);
  [DllImport("user32.dll")] public static extern bool ClientToScreen(IntPtr hWnd, ref POINT pt);
  [DllImport("user32.dll")] public static extern bool SetWindowPlacement(IntPtr hWnd, ref WINDOWPLACEMENT lpwndpl);
  [DllImport("user32.dll")] public static extern bool GetWindowPlacement(IntPtr hWnd, ref WINDOWPLACEMENT lpwndpl);
  [DllImport("user32.dll")] public static extern uint SendInput(uint nInputs, INPUT[] pInputs, int cbSize);
  [DllImport("user32.dll")] public static extern short VkKeyScan(char ch);
  public struct RECT { public int Left, Top, Right, Bottom; }
  public struct POINT { public int X, Y; }
  public struct WINDOWPLACEMENT { public int length; public int flags; public int showCmd; public POINT ptMinPosition; public POINT ptMaxPosition; public RECT rcNormalPosition; }
  [StructLayout(LayoutKind.Sequential)]
  public struct INPUT { public uint type; public INPUTUNION U; }
  [StructLayout(LayoutKind.Explicit)]
  public struct INPUTUNION { [FieldOffset(0)] public MOUSEINPUT mi; [FieldOffset(0)] public KEYBDINPUT ki; }
  [StructLayout(LayoutKind.Sequential)]
  public struct MOUSEINPUT { public int dx, dy; public uint mouseData, dwFlags, time; public IntPtr dwExtraInfo; }
  [StructLayout(LayoutKind.Sequential)]
  public struct KEYBDINPUT { public ushort wVk; public ushort wScan; public uint dwFlags; public uint time; public IntPtr dwExtraInfo; }
  public const int GWL_STYLE = -16;
  public const int WS_OVERLAPPEDWINDOW = 0x00CF0000;
  public const int WS_CHILD = 0x40000000;
  public const int WS_VISIBLE = 0x10000000;
  public const int WS_CLIPSIBLINGS = 0x04000000;
  public const int SW_SHOW = 5; public const int SW_SHOWNA = 8; public const int SW_RESTORE = 9;
  public const uint INPUT_MOUSE = 0; public const uint INPUT_KEYBOARD = 1;
  public const uint MOUSEEVENTF_LEFTDOWN = 0x02; public const uint MOUSEEVENTF_LEFTUP = 0x04;
  public const uint MOUSEEVENTF_ABSOLUTE = 0x8000;
  public const uint KEYEVENTF_KEYUP = 0x02; public const uint KEYEVENTF_UNICODE = 0x04;
}
'@

function Out($o) { $o | ConvertTo-Json -Compress -Depth 6 | Write-Output }
function StatePath($hwnd) { Join-Path $env:TEMP ("cd-gram-host-" + $hwnd + ".json") }

function Get-TopWindowOfPid([uint32]$gramPid) {
  $proc = Get-Process -Id $gramPid -ErrorAction SilentlyContinue
  if (-not $proc) { return $null }
  $h = $proc.MainWindowHandle
  if ($h -eq [IntPtr]::Zero) { return $null }
  $style = [CdWin32]::GetWindowLong($h, [CdWin32]::GWL_STYLE)
  $sb = New-Object System.Text.StringBuilder 256
  [CdWin32]::GetWindowText($h, $sb, 256) | Out-Null
  $r = New-Object CdWin32+RECT
  [CdWin32]::GetWindowRect($h, [ref]$r) | Out-Null
  if (($style -band 0x40000000) -ne 0) { return $null }
  return [pscustomobject]@{
    hwnd = $h.ToInt64(); title = $sb.ToString(); style = $style; pid = $gramPid
    visible = [CdWin32]::IsWindowVisible($h); rect = @($r.Left, $r.Top, $r.Right, $r.Bottom)
  }
}

function Wait-ForWindow([uint32]$gramPid, [int]$TimeoutSec) {
  $sw = [System.Diagnostics.Stopwatch]::StartNew()
  while ($sw.Elapsed.TotalSeconds -lt $TimeoutSec) {
    $w = Get-TopWindowOfPid $gramPid
    if ($w) { return $w }
    Start-Sleep -Milliseconds 400
  }
  return $null
}

function Get-TopWindowByTitle([string]$Title) {
  $proc = Get-Process -Name Telegram -ErrorAction SilentlyContinue |
    Where-Object { $_.MainWindowTitle -eq $Title -and $_.MainWindowHandle -ne [IntPtr]::Zero } |
    Sort-Object { $_.MainWindowHandle } | Select-Object -First 1
  if (-not $proc) { return $null }
  $h = $proc.MainWindowHandle
  $style = [CdWin32]::GetWindowLong($h, [CdWin32]::GWL_STYLE)
  if (($style -band 0x40000000) -ne 0) { return $null }
  $r = New-Object CdWin32+RECT
  [CdWin32]::GetWindowRect($h, [ref]$r) | Out-Null
  return [pscustomobject]@{
    hwnd = $h.ToInt64(); title = $Title; style = $style; pid = [uint32]$proc.Id
    visible = [CdWin32]::IsWindowVisible($h); rect = @($r.Left, $r.Top, $r.Right, $r.Bottom)
  }
}

function Wait-ForWindowOrTitle([uint32]$gramPid, [string]$Title, [int]$TimeoutSec) {
  $sw = [System.Diagnostics.Stopwatch]::StartNew()
  while ($sw.Elapsed.TotalSeconds -lt $TimeoutSec) {
    $w = Get-TopWindowOfPid $gramPid
    if (-not $w -and $Title) { $w = Get-TopWindowByTitle $Title }
    if ($w) { return $w }
    Start-Sleep -Milliseconds 400
  }
  return $null
}

if ($Action -in @('rect','hide','status','detach')) {
  $target = [IntPtr][int64]$args_.hwnd
  $actualPid = [uint32]0
  [CdWin32]::GetWindowThreadProcessId($target,[ref]$actualPid)|Out-Null
  $actual = Get-CimInstance Win32_Process -Filter ('ProcessId='+$actualPid)
  if (-not [CdWin32]::IsWindow($target) -or $actualPid -ne [uint32]$args_.pid -or $actual.ExecutablePath -ne [string]$args_.exe -or [CdWin32]::GetParent($target).ToInt64() -ne [int64]$args_.parent) { Out @{ok=$false;error='native owner changed'};exit 0 }
}
switch ($Action) {
  'attach' {
    $exe = [string]$args_.exe; $hostHwndVar = [IntPtr][int64]$args_.hostHwnd
    $x = [int]$args_.x; $y = [int]$args_.y; $w = [int]$args_.width; $h = [int]$args_.height
    if (-not [CdWin32]::IsWindow($hostHwndVar) -or $w -le 0 -or $h -le 0 -or -not (Test-Path -LiteralPath $exe -PathType Leaf)) {
      Out @{ok=$false;error='invalid host or executable'}; exit 0
    }
    $procs = @(Get-CimInstance Win32_Process -Filter "Name='Telegram.exe'" | Where-Object {$_.ExecutablePath -eq $exe})
    if ($procs.Count -gt 1) { Out @{ok=$false;error='multiple native instances'}; exit 0 }
    $win = $null
    if ($procs.Count -eq 1) {
      $gramPid = [uint32]$procs[0].ProcessId
      if ($args_.hwnd) {
        $known = [IntPtr][int64]$args_.hwnd
        $wpid = [uint32]0
        [CdWin32]::GetWindowThreadProcessId($known,[ref]$wpid)|Out-Null
        if ([CdWin32]::IsWindow($known) -and $wpid -eq $gramPid) {
          $win = [pscustomobject]@{hwnd=$known.ToInt64();pid=$gramPid;title='Unigram'}
        }
      }
      if (-not $win) { $win = Wait-ForWindow $gramPid 10 }
    } else {
      $p = Start-Process -FilePath $exe -WorkingDirectory (Split-Path -Parent $exe) -PassThru
      $gramPid = [uint32]$p.Id
      $win = Wait-ForWindow $gramPid 40
    }
    if (-not $win) { Out @{ok=$false;error='native window not found'}; exit 0 }
    $child = [IntPtr][int64]$win.hwnd
    $ownerPid = [uint32]0
    [CdWin32]::GetWindowThreadProcessId($child,[ref]$ownerPid)|Out-Null
    $owner = Get-CimInstance Win32_Process -Filter "ProcessId=$ownerPid"
    if ($ownerPid -ne $gramPid -or $owner.ExecutablePath -ne $exe) { Out @{ok=$false;error='native owner mismatch'};exit 0 }
    $oldParent = [CdWin32]::GetParent($child)
    if ($oldParent -ne [IntPtr]::Zero -and $oldParent -ne $hostHwndVar) { Out @{ok=$false;error='native window already hosted'};exit 0 }
    $sp = StatePath $child.ToInt64()
    if (-not (Test-Path $sp)) {
      $oldStyle = [CdWin32]::GetWindowLong($child,[CdWin32]::GWL_STYLE)
      $oldRect = New-Object CdWin32+RECT
      [CdWin32]::GetWindowRect($child,[ref]$oldRect)|Out-Null
      @{pid=$gramPid;style=$oldStyle;rect=@($oldRect.Left,$oldRect.Top,$oldRect.Right,$oldRect.Bottom)}|ConvertTo-Json -Compress|Set-Content $sp
    }
    $oldStyle = [CdWin32]::GetWindowLong($child,[CdWin32]::GWL_STYLE)
    $newStyle = ($oldStyle -band (-bnot [CdWin32]::WS_OVERLAPPEDWINDOW) -band 0x7fffffff) -bor [CdWin32]::WS_CHILD -bor [CdWin32]::WS_VISIBLE -bor [CdWin32]::WS_CLIPSIBLINGS
    [CdWin32]::SetWindowLong($child,[CdWin32]::GWL_STYLE,$newStyle)|Out-Null
    [CdWin32]::SetParent($child,$hostHwndVar)|Out-Null
    if ([CdWin32]::GetParent($child) -ne $hostHwndVar) {
      [CdWin32]::SetWindowLong($child,[CdWin32]::GWL_STYLE,$oldStyle)|Out-Null
      Out @{ok=$false;error='Windows did not attach the native window'};exit 0
    }
    $moved=[CdWin32]::MoveWindow($child,$x,$y,$w,$h,$true)
    [CdWin32]::ShowWindow($child,[CdWin32]::SW_SHOWNA)|Out-Null
    Out @{ok=$moved;pid=$gramPid;hwnd=$child.ToInt64();parent=$hostHwndVar.ToInt64();title='Unigram';error=$(if(-not $moved){'MoveWindow failed'})}
  }
  'hide' {
    $child = [IntPtr][int64]$args_.hwnd
    if (-not [CdWin32]::IsWindow($child)) { Out @{ok=$false};exit 0 }
    [CdWin32]::ShowWindow($child,0)|Out-Null
    Out @{ok=(-not [CdWin32]::IsWindowVisible($child))}
  }
  'rect' {
    $child = [IntPtr][int64]$args_.hwnd
    $moved=[CdWin32]::MoveWindow($child, [int]$args_.x, [int]$args_.y, [int]$args_.width, [int]$args_.height, $true)
    Out @{ ok = ($moved -and [CdWin32]::IsWindow($child)); parent=[CdWin32]::GetParent($child).ToInt64() }
  }
  'focus' {
    $child = [IntPtr][int64]$args_.hwnd
    [CdWin32]::SetForegroundWindow($child) | Out-Null
    [CdWin32]::SetFocus($child) | Out-Null
    Start-Sleep -Milliseconds 150
    Out @{ ok = $true; focus = [CdWin32]::GetFocus().ToInt64() }
  }
  'status' {
    $child = [IntPtr][int64]$args_.hwnd
    $r = New-Object CdWin32+RECT
    [CdWin32]::GetWindowRect($child, [ref]$r) | Out-Null
    Out @{ ok = [CdWin32]::IsWindow($child); hwnd = $child.ToInt64(); parent=[CdWin32]::GetParent($child).ToInt64(); visible = [CdWin32]::IsWindowVisible($child)
          style = [CdWin32]::GetWindowLong($child, [CdWin32]::GWL_STYLE)
          rect = @($r.Left, $r.Top, $r.Right, $r.Bottom); focus = [CdWin32]::GetFocus().ToInt64() }
  }
  'detach' {
    $child = [IntPtr][int64]$args_.hwnd
    $sp = StatePath $child.ToInt64()
    $savedStyle = [CdWin32]::WS_OVERLAPPEDWINDOW -bor [CdWin32]::WS_VISIBLE
    $savedRect = @(60, 60, 1280, 800)
    if (Test-Path $sp) {
      $st = Get-Content $sp | ConvertFrom-Json
      $savedStyle = [int]$st.style
      if ($st.rect) { $savedRect = $st.rect }
      Remove-Item $sp -Force
    }
    [CdWin32]::SetParent($child, [IntPtr]::Zero) | Out-Null
    [CdWin32]::SetWindowLong($child, [CdWin32]::GWL_STYLE, $savedStyle) | Out-Null
    [CdWin32]::MoveWindow($child, $savedRect[0], $savedRect[1], $savedRect[2] - $savedRect[0], $savedRect[3] - $savedRect[1], $true) | Out-Null
    [CdWin32]::ShowWindow($child, [CdWin32]::SW_SHOW) | Out-Null
    [CdWin32]::SetForegroundWindow($child) | Out-Null
    Out @{ ok = [CdWin32]::IsWindow($child); style = $savedStyle }
  }
  default { Out @{ ok = $false; error = "unknown action $Action" } }
}
