param(
    [string]$Version = "0.1.8",
    [string]$MotorRoot = $env:CENTRALDARK_MOTOR_PAYLOAD_DIR,
    [string]$TauriCli,
    [string]$NsisExecutable,
    [string]$SevenZip,
    [switch]$PreflightOnly
)

# !RASTRO @owner: segredo-agente-remoto
# Candidate installer from the pinned external managed motor; never installs or publishes.
$ErrorActionPreference = "Stop"
$Root = (Resolve-Path -LiteralPath (Join-Path $PSScriptRoot "..\..")).Path
$Target = "x86_64-pc-windows-msvc"
$Config = Get-Content -LiteralPath (Join-Path $Root "src-tauri\tauri.conf.json") -Raw | ConvertFrom-Json
if ($Config.productName -ne "Segredo Agente Remoto" -or $Config.identifier -ne "com.centraldark.halo" -or
    $Config.version -ne $Version -or $Version -notmatch '^\d+\.\d+\.\d+(?:-[A-Za-z0-9.-]+)?$') {
    throw "RELEASE_IDENTITY_MISMATCH"
}
if (-not $MotorRoot) { throw "CENTRALDARK_MOTOR_PAYLOAD_DIR_REQUIRED" }
$MotorRoot = (Resolve-Path -LiteralPath $MotorRoot).Path
$Node = (Get-Command node.exe -ErrorAction Stop).Source
$Verifier = Join-Path $PSScriptRoot "verify-managed-motor.mjs"
function Confirm-Motor([string]$Path) {
    $Result = & $Node $Verifier $Path
    if ($LASTEXITCODE -ne 0) { throw "MANAGED_MOTOR_VERIFICATION_FAILED" }
    $Receipt = $Result | ConvertFrom-Json
    if ($Receipt.verifiedFiles -ne 21258 -or $Receipt.totalFiles -ne 21259) { throw "MOTOR_RECEIPT_INVALID" }
    $Receipt
}
$MotorReceipt = Confirm-Motor $MotorRoot
if ((Get-AuthenticodeSignature -LiteralPath (Join-Path $MotorRoot "runtime\node.exe")).Status -ne "Valid") {
    throw "NODE_RUNTIME_SIGNATURE_NOT_VALID"
}
Write-Host "MANAGED_MOTOR_VERIFIED $($MotorReceipt.manifestSha256) files=$($MotorReceipt.totalFiles)"
& $Node (Join-Path $PSScriptRoot "prepare-tao-backport.mjs")
if ($LASTEXITCODE -ne 0) { throw "TAO_BACKPORT_PREP_FAILED" }
$Missing = @()
if (-not (Get-Command cargo -ErrorAction SilentlyContinue)) { $Missing += "cargo" }
if (-not $TauriCli) { $TauriCli = Join-Path $Root "node_modules\.bin\tauri.cmd" }
if (-not (Test-Path -LiteralPath $TauriCli -PathType Leaf)) { $Missing += "local Tauri CLI" }
else {
    $CliVersion = & $TauriCli --version
    if ($LASTEXITCODE -ne 0 -or $CliVersion -ne "tauri-cli 2.11.4") { $Missing += "Tauri CLI 2.11.4" }
}
if (-not $NsisExecutable) {
    $Candidates = @()
    $Cmd = Get-Command makensis.exe -ErrorAction SilentlyContinue
    if ($Cmd) { $Candidates += $Cmd.Source }
    if ($env:LOCALAPPDATA) { $Candidates += (Join-Path $env:LOCALAPPDATA "tauri\NSIS\makensis.exe") }
    $PF = [Environment]::GetEnvironmentVariable("ProgramFiles(x86)")
    if ($PF) { $Candidates += (Join-Path $PF "NSIS\makensis.exe") }
    $NsisExecutable = $Candidates | Where-Object { Test-Path -LiteralPath $_ -PathType Leaf } | Select-Object -First 1
}
if (-not $NsisExecutable -or -not (Test-Path -LiteralPath $NsisExecutable -PathType Leaf)) { $Missing += "NSIS makensis" }
else {
    try {
        $NsisVersion = & $NsisExecutable /VERSION
        if ($LASTEXITCODE -ne 0 -or -not $NsisVersion) { $Missing += "working NSIS makensis" }
    } catch { $Missing += "working NSIS makensis" }
}
if (-not $SevenZip) {
    $Cmd = Get-Command 7z.exe -ErrorAction SilentlyContinue
    if ($Cmd) { $SevenZip = $Cmd.Source }
    elseif ($env:ProgramFiles) { $SevenZip = Join-Path $env:ProgramFiles "7-Zip\7z.exe" }
}
if (-not $SevenZip -or -not (Test-Path -LiteralPath $SevenZip -PathType Leaf)) { $Missing += "7-Zip extraction verifier" }
if ($Missing.Count) { throw ("RELEASE_TOOLCHAIN_MISSING: " + ($Missing -join ", ")) }
Write-Host "RELEASE_TOOLCHAIN_PREFLIGHT_PASS"
if ($PreflightOnly) { return }

# Build-time resource input becomes a relative runtime resource; no payload committed.
$Work = Join-Path ([IO.Path]::GetTempPath()) ("segredo-release-" + [Guid]::NewGuid().ToString("N"))
New-Item -ItemType Directory -Path $Work | Out-Null
$OverlayPath = Join-Path $Work "tauri-release-config.json"
$ResourceMap = [ordered]@{ "resources/hermes-chat.json" = "resources/hermes-chat.json" }
$ResourceMap[$MotorRoot.Replace('\', '/')] = "resources/motor/"
@{ mainBinaryName = "SegredoAgenteRemoto"; bundle = @{ resources = $ResourceMap } } |
    ConvertTo-Json -Depth 6 | Set-Content -LiteralPath $OverlayPath -Encoding utf8
$Output = Join-Path $Root "dist\release"
$Zip = Join-Path $Output "Segredo-Agente-Remoto-Windows-x64-v$Version.zip"
$OldOffline = $env:CARGO_NET_OFFLINE
$env:CARGO_NET_OFFLINE = "true"
Push-Location $Root
try {
    $Metadata = cargo metadata --locked --offline --no-deps --format-version 1 --manifest-path src-tauri/Cargo.toml
    if ($LASTEXITCODE -ne 0) { throw "CARGO_METADATA_FAILED" }
    $TargetDirectory = ($Metadata | ConvertFrom-Json).target_directory
    if (-not $TargetDirectory -or -not [IO.Path]::IsPathRooted($TargetDirectory)) { throw "CARGO_TARGET_DIRECTORY_INVALID" }
    $ReleaseDir = Join-Path $TargetDirectory "$Target\release"
    $BundleDir = Join-Path $ReleaseDir "bundle\nsis"
    $BuiltExe = Join-Path $ReleaseDir "SegredoAgenteRemoto.exe"
    if (Test-Path -LiteralPath $Zip) { throw "RELEASE_ZIP_EXISTS_REVIEW_BEFORE_REPLACE" }
    $Started = [DateTime]::UtcNow
    & $TauriCli build --bundles nsis --target $Target --config $OverlayPath
    if ($LASTEXITCODE -ne 0) { throw "TAURI_NSIS_BUILD_FAILED" }
    if (-not (Test-Path -LiteralPath $BuiltExe -PathType Leaf)) { throw "RELEASE_EXE_MISSING" }
    if ([Diagnostics.FileVersionInfo]::GetVersionInfo($BuiltExe).ProductName -ne $Config.productName) {
        throw "RELEASE_EXE_IDENTITY_MISMATCH"
    }
    $Setup = Get-Item -LiteralPath (Join-Path $BundleDir "$($Config.productName)_$($Version)_x64-setup.exe")
    if ($Setup.LastWriteTimeUtc -lt $Started.AddSeconds(-2) -or $Setup.Length -le 0) { throw "RELEASE_SETUP_NOT_FRESH" }
    # Verify embedded resources without running the installer.
    $Extract = Join-Path $Work "extract"
    & $SevenZip x $Setup.FullName "-o$Extract" -y | Out-Null
    if ($LASTEXITCODE -ne 0) { throw "NSIS_EXTRACTION_FAILED" }
    $Seals = @(Get-ChildItem -LiteralPath $Extract -Recurse -File -Filter "motor-managed-manifest.json")
    if ($Seals.Count -ne 1 -or $Seals[0].Directory.Name -ne "motor" -or
        $Seals[0].Directory.Parent.Name -ne "resources") { throw "NSIS_RESOURCE_PATH_MISMATCH" }
    $ExtractReceipt = Confirm-Motor $Seals[0].Directory.FullName
    New-Item -ItemType Directory -Force -Path $Output | Out-Null
    Compress-Archive -LiteralPath $Setup.FullName -DestinationPath $Zip -CompressionLevel Optimal
    [ordered]@{
        state = "INSTALLER_CONTENT_VERIFIED_NOT_INSTALLED"
        sourceVersion = $Version
        motor = $ExtractReceipt
        installerSha256 = (Get-FileHash -LiteralPath $Setup.FullName).Hash.ToLowerInvariant()
        zipSha256 = (Get-FileHash -LiteralPath $Zip).Hash.ToLowerInvariant()
        installationProven = $false
        runtimeProven = $false
    } | ConvertTo-Json -Depth 6 | Set-Content -LiteralPath ($Zip + ".receipt.json") -Encoding utf8
    Write-Host "INSTALLER_CONTENT_VERIFIED $Zip"
} finally {
    Pop-Location
    $env:CARGO_NET_OFFLINE = $OldOffline
    Write-Host "BUILD_EVIDENCE_DIRECTORY $Work"
}


