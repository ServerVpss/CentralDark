param(
    [Parameter(Mandatory=$true)][string]$ValidatedZip,
    [string]$OutputDirectory,
    [switch]$OpenPreview
)
$ErrorActionPreference='Stop'
$PSNativeCommandUseErrorActionPreference=$false
$owner=$PSScriptRoot
$app=Split-Path $owner -Parent
$native=Join-Path $app 'src-tauri'
$zip=(Resolve-Path -LiteralPath $ValidatedZip).Path
$receipt=Get-Content -LiteralPath ($zip+'.receipt.json') -Raw -Encoding UTF8|ConvertFrom-Json
$config=Get-Content -LiteralPath (Join-Path $owner 'src-tauri\tauri.conf.json') -Raw -Encoding UTF8|ConvertFrom-Json
function Hash($p){(Get-FileHash -LiteralPath $p -Algorithm SHA256).Hash.ToLowerInvariant()}
if($receipt.state -notlike 'INSTALLER_CONTENT_VERIFIED*' -or $receipt.sourceVersion -ne $config.version -or $receipt.motor.verifiedFiles+1 -ne $receipt.motor.totalFiles -or $receipt.motor.totalFiles -lt 2){throw 'NSIS_RECEIPT_INVALID'}
if((Hash $zip) -ne $receipt.zipSha256){throw 'NSIS_ZIP_HASH_INVALID'}
if(!$env:CARGO_TARGET_DIR -or !(Test-Path -LiteralPath $env:CARGO_TARGET_DIR)){throw 'Set CARGO_TARGET_DIR to the existing verified native build cache'}
if(@(Get-Process -Name cargo,rustc,makensis -ErrorAction SilentlyContinue).Count){throw 'ANOTHER_BUILDER_ACTIVE'}
$target=[IO.Path]::GetFullPath($env:CARGO_TARGET_DIR)
$exe=Join-Path $target 'x86_64-pc-windows-msvc\release\centraldark-installer.exe'
$work=Join-Path $owner '.work'
if(Test-Path -LiteralPath $work){throw 'RECONCILE_PREVIOUS_BUILD_WORK'}
New-Item -ItemType Directory -Path $work|Out-Null
$payload=Join-Path $work 'native-setup.exe'
$shim=Join-Path $native 'src\bin\centraldark-installer.rs'
if(Test-Path -LiteralPath $shim){throw 'SHIM_ALREADY_EXISTS'}
$madeShim=$false
$priorManifest=Hash (Join-Path $native 'tauri.conf.json')
$priorApp=Join-Path $target 'x86_64-pc-windows-msvc\release\SegredoAgenteRemoto.exe'
$priorAppHash=if(Test-Path -LiteralPath $priorApp){Hash $priorApp}else{$null}
if(!$OutputDirectory){$OutputDirectory=Join-Path $owner 'dist'}
$dest=[IO.Path]::GetFullPath($OutputDirectory)
$name='Segredo Agente Remoto_'+$config.version+'_x64-setup.exe'
$final=Join-Path $dest $name
if((Test-Path -LiteralPath $final) -or (Test-Path -LiteralPath ($final+'.receipt.json'))){throw 'OUTPUT_EXISTS_RECONCILE'}
try{
 Add-Type -AssemblyName System.IO.Compression
 Add-Type -AssemblyName System.IO.Compression.FileSystem
 $archive=[IO.Compression.ZipFile]::OpenRead($zip)
 try{
  if($archive.Entries.Count -ne 1 -or $archive.Entries[0].FullName -ne $name){throw 'EXPECTED_EXACT_ONE_NATIVE_SETUP'}
  [IO.Compression.ZipFileExtensions]::ExtractToFile($archive.Entries[0],$payload,$false)
 }finally{$archive.Dispose()}
 if((Hash $payload) -ne $receipt.installerSha256){throw 'NATIVE_PAYLOAD_HASH_MISMATCH'}
 Write-Output 'VERIFIED_NATIVE_PAYLOAD_PASS'
 Push-Location $app
 try{
  & '.\node_modules\.bin\tsc.cmd' --noEmit --jsx react-jsx --target ES2022 --module ESNext --moduleResolution bundler --skipLibCheck --esModuleInterop --strict instalador/ui/main.tsx
  if($LASTEXITCODE -ne 0){throw 'INSTALLER_TYPESCRIPT_FAILED'}
  & '.\node_modules\.bin\vite.cmd' build instalador/ui --config vite.config.ts --outDir dist --base ./
  if($LASTEXITCODE -ne 0){throw 'INSTALLER_REACT_BUILD_FAILED'}
 }finally{Pop-Location}
 $css=(Get-ChildItem -LiteralPath (Join-Path $owner 'ui\dist\assets') -Filter '*.css'|ForEach-Object{[IO.File]::ReadAllText($_.FullName)}) -join ''
 $js=(Get-ChildItem -LiteralPath (Join-Path $owner 'ui\dist\assets') -Filter '*.js'|ForEach-Object{[IO.File]::ReadAllText($_.FullName)}) -join ''
 foreach($animation in @('centraldark-eye-glow','centraldark-eye-gaze','centraldark-eye-reticle','centraldark-eye-blink')){if(!$css.Contains($animation)){throw ('MISSING_ANIMATION '+$animation)}}
 if(!$js.Contains('install_native') -or !$js.Contains('centraldark-rov-blink')){throw 'FRONTEND_CONTRACT_MISSING'}
 Write-Output 'INSTALLER_REACT_AND_MOTION_PASS'
 New-Item -ItemType Directory -Path (Split-Path $shim -Parent) -Force|Out-Null
 $src=[IO.File]::ReadAllText((Join-Path $owner 'src-tauri\main.rs'))
 $f=[IO.File]::Open($shim,[IO.FileMode]::CreateNew,[IO.FileAccess]::Write,[IO.FileShare]::None)
 $madeShim=$true
 try{$b=[Text.UTF8Encoding]::new($false).GetBytes('#![cfg_attr(target_os = "windows", windows_subsystem = "windows")]'+[Environment]::NewLine+$src);$f.Write($b,0,$b.Length)}finally{$f.Dispose()}
 $env:CENTRALDARK_INSTALLER_PAYLOAD=$payload
 $env:CENTRALDARK_INSTALLER_PAYLOAD_SHA256=$receipt.installerSha256
 $env:CARGO_NET_OFFLINE='true'
 $started=[DateTime]::UtcNow
 Push-Location $native
 try{
  & cargo.exe build --locked --offline --release --bin centraldark-installer --target x86_64-pc-windows-msvc 2>&1|Tee-Object -FilePath (Join-Path $work 'cargo.log')
  if($LASTEXITCODE -ne 0){throw 'INSTALLER_NATIVE_BUILD_FAILED'}
 }finally{Pop-Location}
 if((Get-Item -LiteralPath $exe).LastWriteTimeUtc -lt $started.AddSeconds(-2)){throw 'INSTALLER_BINARY_STALE'}
 if((Hash (Join-Path $native 'tauri.conf.json')) -ne $priorManifest -or ($priorAppHash -and (Hash $priorApp) -ne $priorAppHash) -or (Hash $payload) -ne $receipt.installerSha256 -or (Hash $zip) -ne $receipt.zipSha256){throw 'REGRESSION_DETECTED'}
 # Prove exact validated payload is inside the distributable (not just a manifest claim).
 & node.exe -e 'const fs=require("fs");const [host,payload]=process.argv.slice(1);const a=fs.readFileSync(host),b=fs.readFileSync(payload);const i=a.indexOf(b);if(i<0||a.indexOf(b,i+1)>=0)process.exit(1);console.log("EXACT_EMBEDDED_NSIS_PAYLOAD_PASS offset="+i+" bytes="+b.length);' $exe $payload
 if($LASTEXITCODE -ne 0){throw 'EMBEDDED_PAYLOAD_IDENTITY_FAILED'}
 New-Item -ItemType Directory -Path $dest -Force|Out-Null
 Copy-Item -LiteralPath $exe -Destination $final
 $hash=Hash $final
 if($hash -ne (Hash $exe)){throw 'FINAL_COPY_HASH_FAILED'}
 $sig=Get-AuthenticodeSignature -LiteralPath $final
 $out=[ordered]@{
  state='INSTALLER_HOST_AND_NATIVE_PAYLOAD_VERIFIED_NOT_INSTALLED'
  sourceVersion=$config.version; installerSha256=$hash; bytes=(Get-Item -LiteralPath $final).Length
  embeddedNsisSha256=$receipt.installerSha256; nativeZipSha256=$receipt.zipSha256
  appExeSha256=$receipt.exeSha256; motor=$receipt.motor; signatureStatus=[string]$sig.Status
  visualSource='155d65110916ea722a399c0ab639f98e45bd0014'
  installMode='interactive native NSIS; scope defaults CurrentUser/AllUsers; Windows confirmation retained'
  installationProven=$false; runtimeProven=$false; devicePairingProven=$false; verifiedUtc=[DateTime]::UtcNow.ToString('o')
 }
 [IO.File]::WriteAllText(($final+'.receipt.json'),($out|ConvertTo-Json -Depth 10),[Text.UTF8Encoding]::new($false))
 $rb=Get-Content -LiteralPath ($final+'.receipt.json') -Raw|ConvertFrom-Json
 if($rb.installerSha256 -ne (Hash $final)){throw 'RECEIPT_READBACK_FAILED'}
 Write-Output ('INSTALLER_TEST_PACKAGE_VERIFIED '+$final)
 Get-Content -LiteralPath ($final+'.receipt.json') -Raw
 if($OpenPreview){
  $session=(Get-Process -Id $PID).SessionId
  if($session -eq 0 -or ![Environment]::UserInteractive -or !@(Get-Process -Name explorer -ErrorAction SilentlyContinue|Where-Object {$_.SessionId -eq $session}).Count){throw 'PREVIEW_SESSION_NOT_CONFIRMED'}
  $p=Start-Process -FilePath $final -PassThru
  $deadline=(Get-Date).AddSeconds(60)
  do{Start-Sleep -Seconds 1;$p.Refresh();if($p.HasExited){throw 'INSTALLER_PREVIEW_EXITED'}}until(($p.MainWindowHandle -ne 0 -and $p.MainWindowTitle -like 'Segredo Agente Remoto*Instalador') -or (Get-Date) -ge $deadline)
  if($p.MainWindowHandle -eq 0 -or $p.MainWindowTitle -notlike 'Segredo Agente Remoto*Instalador'){throw 'INSTALLER_WINDOW_NOT_CONFIRMED'}
  Write-Output ('REAL_INSTALLER_WINDOW_OPEN PID='+$p.Id+' HWND='+$p.MainWindowHandle.ToInt64())
 }
 Write-Output 'NO_INSTALL_ON_BUILD_PC'
}finally{
 if($madeShim -and (Test-Path -LiteralPath $shim)){Remove-Item -LiteralPath $shim}
 if(Test-Path -LiteralPath $payload){Remove-Item -LiteralPath $payload}
 Remove-Item Env:CENTRALDARK_INSTALLER_PAYLOAD,Env:CENTRALDARK_INSTALLER_PAYLOAD_SHA256 -ErrorAction SilentlyContinue
 # Retain build log until acceptance; .work is not an installed application.
}
