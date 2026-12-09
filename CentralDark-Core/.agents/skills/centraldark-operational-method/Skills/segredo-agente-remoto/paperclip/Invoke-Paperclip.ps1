# Local Paperclip sector. Reuses the existing Windows UIA / Halo / Cua owners.
[CmdletBinding()]
param(
    [ValidateSet('Catalog','Validate','List','Run')][string]$Mode='List',
    [string]$Origin, [string]$Workspace, [long]$WindowHandle=0,
    [string]$PlanJson, [string]$HaloScript, [string]$CuaDriver,
    [switch]$AllowConnectionCheck, [ValidateRange(1,5000)][int]$Limit=2000
)
$ErrorActionPreference='Stop'
$profile='FAST_FILTER_50MS';$pollMs=50
$catalog=Get-Content -LiteralPath (Join-Path $PSScriptRoot 'catalog.json') -Raw -Encoding UTF8 | ConvertFrom-Json
function OutputJson($o){$o | ConvertTo-Json -Depth 12 -Compress}
function Plan {
    if(!$PlanJson){throw 'PLAN_REQUIRED'}
    $p=$PlanJson | ConvertFrom-Json
    if(@($p.PSObject.Properties.Name | Where-Object {$_ -ne 'steps'}).Count){throw 'PLAN_UNKNOWN_PROPERTY'}
    $steps=@($p.steps); if(!$steps.Count -or $steps.Count -gt 12 -or $null -eq $steps[0]){throw 'PLAN_LENGTH_1_TO_12'}
    for($i=0;$i -lt $steps.Count;$i++){
        $s=$steps[$i]; if(@($s.PSObject.Properties.Name|Where-Object {$_ -notin @('id','value','previous')}).Count){throw 'STEP_UNKNOWN_PROPERTY'}
        $a=@($catalog.actions|Where-Object {$_.id -ceq $s.id}); if($a.Count -ne 1){throw 'UNKNOWN_ACTION'}; $a=$a[0]
        if($a.terminal -and (!$AllowConnectionCheck -or $i -ne $steps.Count-1)){throw 'CHECK_REQUIRES_AUTHORIZATION_AND_LAST_STEP'}
        if($a.kind -eq 'fill'){
            if($s.value -isnot [string] -or !$s.value -or $s.value.Length -gt 512){throw 'INVALID_VALUE'}
            if($a.value_type -eq 'search' -and ($s.value.Length -gt 128 -or $s.value -match '[\x00-\x1f]')){throw 'INVALID_SEARCH'}
            if($a.value_type -eq 'https_url'){
                $u=$null; if(![Uri]::TryCreate($s.value,[UriKind]::Absolute,[ref]$u) -or $u.Scheme -ne 'https' -or !$u.Host -or $u.UserInfo -or $u.Query -or $u.Fragment){throw 'MCP_URL_MUST_BE_HTTPS_WITHOUT_CREDENTIALS_OR_QUERY'}
            }
            if($null -ne $s.previous -and $s.previous -isnot [string]){throw 'INVALID_PREVIOUS'}
        }elseif($null -ne $s.value -or $null -ne $s.previous){throw 'CLICK_HAS_NO_VALUE'}
        [pscustomobject]@{action=$a;step=$s}
    }
}
if($Mode -eq 'Catalog'){OutputJson $catalog;return}
if($Mode -in @('Validate','Run')){$plan=@(Plan);if($Mode -eq 'Validate'){OutputJson @{status='VALID_PLAN';steps=$plan.Count;ids=@($plan|ForEach-Object {$_.action.id})};return}}
if(!$Origin -or !$Workspace -or $Workspace -notmatch '^[A-Za-z0-9_-]+$'){throw 'EXPLICIT_ORIGIN_AND_WORKSPACE_REQUIRED'}
$originUri=[uri]$Origin;if($originUri.Scheme -ne 'https' -or $originUri.AbsolutePath -ne '/' -or $originUri.UserInfo -or $originUri.Query -or $originUri.Fragment){throw 'INVALID_ORIGIN'}
$trusted=$originUri.GetLeftPart([UriPartial]::Authority)
Add-Type -AssemblyName UIAutomationClient,UIAutomationTypes,WindowsBase
Add-Type -TypeDefinition @'
using System;
using System.Runtime.InteropServices;
public static class PaperclipUIA {
 [StructLayout(LayoutKind.Sequential)] public struct POINT {public int X,Y; public POINT(int x,int y){X=x;Y=y;}}
 [StructLayout(LayoutKind.Sequential)] public struct RECT {public int Left,Top,Right,Bottom;}
 [DllImport("user32.dll")] public static extern IntPtr WindowFromPoint(POINT p);
 [DllImport("user32.dll")] public static extern IntPtr GetAncestor(IntPtr w,uint f);
 [DllImport("user32.dll")] public static extern bool GetWindowRect(IntPtr w,out RECT r);
 [DllImport("user32.dll")] public static extern bool IsIconic(IntPtr w);
 [DllImport("user32.dll")] public static extern bool IsWindowVisible(IntPtr w);
}
'@
$ae=[System.Windows.Automation.AutomationElement];$scope=[System.Windows.Automation.TreeScope]::Descendants;$trueCondition=[System.Windows.Automation.Condition]::TrueCondition
function Role($e){$e.Current.ControlType.ProgrammaticName.Replace('ControlType.','')}
function Desc($e){$e.FindAll($scope,$trueCondition)}
# Native UIA conditions avoid enumerating the whole document on every action.
function ByRole($element,$type){
    $cond=[System.Windows.Automation.PropertyCondition]::new([System.Windows.Automation.AutomationElement]::ControlTypeProperty,$type)
    $element.FindAll($scope,$cond)
}
function ActionNodes($element,$roles){
    $conditions=[System.Windows.Automation.Condition[]]@(foreach($role in $roles){
        $type=switch($role){
            'Hyperlink' {[System.Windows.Automation.ControlType]::Hyperlink}
            'Button' {[System.Windows.Automation.ControlType]::Button}
            'Edit' {[System.Windows.Automation.ControlType]::Edit}
            default {throw ('UNSUPPORTED_CATALOG_ROLE_'+$role)}
        }
        [System.Windows.Automation.PropertyCondition]::new([System.Windows.Automation.AutomationElement]::ControlTypeProperty,$type)
    })
    if($conditions.Count -eq 1){$element.FindAll($scope,$conditions[0])}
    elseif($conditions.Count -gt 1){$element.FindAll($scope,[System.Windows.Automation.OrCondition]::new($conditions))}
    else{throw 'EMPTY_CATALOG_ROLES'}
}
function Address($root){
    $a=@(ByRole $root ([System.Windows.Automation.ControlType]::Edit) | Where-Object {(Role $_) -eq 'Edit' -and !$_.Current.IsPassword -and ($_.Current.ClassName -eq 'OmniboxViewViews' -or $_.Current.Name -match 'address (and search )?bar|barra de endere')})
    if($a.Count -ne 1){throw 'ADDRESS_BAR_NOT_UNIQUE'}
    $raw=$a[0].GetCurrentPattern([System.Windows.Automation.ValuePattern]::Pattern).Current.Value
    if($raw -notmatch '^https?://'){$raw='https://'+$raw};$u=$null
    if(![Uri]::TryCreate($raw,[UriKind]::Absolute,[ref]$u)){throw 'ADDRESS_INVALID'}
    if($u.GetLeftPart([UriPartial]::Authority) -ne $trusted -or $u.UserInfo){throw 'ORIGIN_CHANGED_AUTH_FRONTIER'}
    $prefix='/'+$Workspace; if($u.AbsolutePath -ne $prefix -and !$u.AbsolutePath.StartsWith($prefix+'/')){throw 'WORKSPACE_CHANGED'}
    $path=$u.AbsolutePath.Substring($prefix.Length);if(!$path){$path='/'};return $path
}
$windows=@(Get-Process | Where-Object {$_.ProcessName -in @('chrome','msedge') -and $_.MainWindowHandle -ne 0 -and $_.MainWindowTitle -match 'Paperclip' -and (!$WindowHandle -or $_.MainWindowHandle.ToInt64() -eq $WindowHandle)})
$matching=@(foreach($p in $windows){try{$r=$ae::FromHandle($p.MainWindowHandle);$null=Address $r;$p}catch{}})
if($matching.Count -ne 1){throw 'PAPERCLIP_WINDOW_NOT_UNIQUE_OR_ORIGIN_UNVERIFIED'}
$script:hwnd=$matching[0].MainWindowHandle;$script:pidTarget=$matching[0].Id
function Page {
    if(![PaperclipUIA]::IsWindowVisible($hwnd) -or [PaperclipUIA]::IsIconic($hwnd)){throw 'WINDOW_NOT_VISIBLE'}
    $root=$ae::FromHandle($hwnd);if($root.Current.ProcessId -ne $pidTarget){throw 'WINDOW_ID_CHANGED'}
    $path=Address $root
    $docs=@(ByRole $root ([System.Windows.Automation.ControlType]::Document) | Where-Object {(Role $_) -eq 'Document' -and !$_.Current.IsOffscreen -and $_.Current.Name -match 'Paperclip'})
    if($docs.Count -ne 1){throw 'PAPERCLIP_DOCUMENT_NOT_UNIQUE'}
    $nodes=@();if($Mode -eq 'List'){$nodes=@(Desc $docs[0])}
    [pscustomobject]@{root=$root;doc=$docs[0];path=$path;nodes=$nodes}
}
function Visible($e){!$e.Current.IsOffscreen -and $e.Current.IsEnabled}
function ParentMatch($e,$prefix){
    if(!$prefix){return $true};$walker=[System.Windows.Automation.TreeWalker]::RawViewWalker
    for($i=0;$i -lt 12;$i++){$e=$walker.GetParent($e);if(!$e){break};if($e.Current.Name.StartsWith($prefix,[StringComparison]::OrdinalIgnoreCase)){return $true}};return $false
}
function Named($page,$name,$prefix){
    # Prefix checks must still consider every exposed role, including static text.
    $nodes=if($prefix){Desc $page.doc}elseif($name){
        $cond=[System.Windows.Automation.PropertyCondition]::new([System.Windows.Automation.AutomationElement]::NameProperty,[string]$name,[System.Windows.Automation.PropertyConditionFlags]::IgnoreCase)
        $page.doc.FindAll($scope,$cond)
    }
    @($nodes|Where-Object {!$_.Current.IsOffscreen -and (($name -and $_.Current.Name -eq $name) -or ($prefix -and $_.Current.Name.StartsWith($prefix,[StringComparison]::OrdinalIgnoreCase)))})
}
function Resolve($page,$a){
    if($page.path -notmatch $a.path){throw ('UNEXPECTED_ROUTE_'+$a.id)}
    if($a.guard -and !(Named $page $a.guard '').Count){throw ('MISSING_CONTEXT_'+$a.id)}
    $m=@(ActionNodes $page.doc $a.roles | Where-Object {(Role $_) -in $a.roles -and (Visible $_) -and !$_.Current.IsPassword -and (($_.Current.Name -in $a.names) -or ($a.name_prefix -and $_.Current.Name.StartsWith($a.name_prefix,[StringComparison]::OrdinalIgnoreCase))) -and (ParentMatch $_ $a.ancestor_prefix)})
    if($m.Count -ne 1){throw ('CONTROL_MISSING_OR_AMBIGUOUS_'+$a.id+'_COUNT_'+$m.Count)};return $m[0]
}
function ContextName($e){
    $walker=[System.Windows.Automation.TreeWalker]::RawViewWalker
    for($i=0;$i -lt 10;$i++){$e=$walker.GetParent($e);if(!$e){break};if((Role $e) -in @('ListItem','Group','ToolBar','Menu','Dialog') -and $e.Current.Name){return (SafeName $e)}};return ''
}
function SafeName($e){
    if($e.Current.IsPassword){return '[password field]'}
    $n=[string]$e.Current.Name
    if($n -match '(^|[ /])https?://'){ $n=$n -replace '(https?://[^\s?]+)\?[^\s]+','$1?[redacted]' }
    if($n.Length -gt 180){$n=$n.Substring(0,180)};return $n
}
if($Mode -eq 'List'){
    $p=Page;$items=@(foreach($e in $p.nodes){$role=Role $e;if($role -in @('Button','Hyperlink','Edit','ComboBox','RadioButton','CheckBox','MenuItem','TabItem','ListItem','Slider','TreeItem')){
        [pscustomobject]@{role=$role;name=(SafeName $e);automationId=$e.Current.AutomationId;context=(ContextName $e);visible=(!$e.Current.IsOffscreen);enabled=$e.Current.IsEnabled;password=$e.Current.IsPassword}
    }});OutputJson @{status='LISTED';route=$p.path;count=$items.Count;truncated=($items.Count -gt $Limit);items=@($items|Select-Object -First $Limit)};return
}
if(!$HaloScript -or !(Test-Path -LiteralPath $HaloScript -PathType Leaf) -or !$CuaDriver -or !(Test-Path -LiteralPath $CuaDriver -PathType Leaf)){throw 'EXISTING_VISUAL_OWNERS_REQUIRED'}
if([IO.Path]::GetFileName($HaloScript) -ne 'Test-State.ps1' -or [IO.Path]::GetFileName($CuaDriver) -ne 'cua-driver.exe'){throw 'VISUAL_OWNER_NAME_MISMATCH'}
$stateDir=Join-Path $env:USERPROFILE '.centraldark-halo';$legacy=Join-Path $env:USERPROFILE '.codex-halo';if(!(Test-Path $stateDir) -and (Test-Path $legacy)){$stateDir=$legacy};$stateFile=Join-Path $stateDir 'state.json'
function HaloState {Get-Content -LiteralPath $stateFile -Raw|ConvertFrom-Json}
$script:stamp=$null;$sid='paperclip-'+[Guid]::NewGuid().ToString('N').Substring(0,12);$started=$false;$results=New-Object System.Collections.Generic.List[object]
function Owned {if((HaloState).updatedAt -ne $script:stamp){throw 'HALO_WRITER_CHANGED'}}
function Halo($state){
    if($script:stamp){Owned}elseif((HaloState).state -ne 'idle'){throw 'HALO_BUSY'}
    if($state -eq 'idle'){& $HaloScript -State idle|Out-Null}else{& $HaloScript -State $state -WindowPid $pidTarget -WindowHwnd $hwnd.ToInt64()|Out-Null}
    $v=HaloState;$script:stamp=$v.updatedAt
    if($v.state -ne $state -or $v.event -ne 'ManualTest'){throw 'HALO_STATE_READBACK_FAILED'}
    if($state -ne 'idle' -and ($v.target.kind -ne 'window' -or $v.target.pid -ne $pidTarget -or $v.target.hwnd -ne $hwnd.ToInt64())){throw 'HALO_TARGET_READBACK_FAILED'}
}
function Cua($name,$data){
    $data.session=$sid;$raw=($data|ConvertTo-Json -Compress)|& $CuaDriver call $name
    if($LASTEXITCODE -ne 0){throw ('CUA_CLI_FAILED_'+$name)};$j=($raw -join '')|ConvertFrom-Json
    if($j.isError -or $j.is_error -or $j.ok -eq $false){throw ('CUA_REJECTED_'+$name)}
    if($name -eq 'click' -and ($j.escalation -or ($j.code -and !$j.delivery) -or $j.code -eq 'background_unavailable')){throw 'CUA_CLICK_NOT_DISPATCHED'}
    return $j
}
function Anchor($e){
    $r=$e.Current.BoundingRectangle;if($r.Width -le 0 -or $r.Height -le 0){throw 'CONTROL_RECT_INVALID'}
    $x=[int]($r.X+$r.Width/2);$y=[int]($r.Y+$r.Height/2)
    $hit=[PaperclipUIA]::GetAncestor([PaperclipUIA]::WindowFromPoint((New-Object PaperclipUIA+POINT($x,$y))),2)
    $at=$ae::FromPoint((New-Object System.Windows.Point($x,$y)))
    if($hit -ne $hwnd -or $at.Current.ProcessId -ne $pidTarget -or ($at.Current.Name -ne $e.Current.Name -and $at.Current.BoundingRectangle.ToString() -ne $r.ToString())){throw 'CONTROL_HIT_TEST_MISMATCH'}
    [pscustomobject]@{x=$x;y=$y;rect=$r.ToString()}
}
function CheckPost($a,$s){
    $clock=[Diagnostics.Stopwatch]::StartNew()
    do{
        try{$p=Page}catch{if($_.Exception.Message -match 'ORIGIN_CHANGED|WORKSPACE_CHANGED'){if($a.terminal){return 'AUTH_OR_NAVIGATION_FRONTIER'};throw};if($_.Exception.Message -match 'PAPERCLIP_DOCUMENT_NOT_UNIQUE'){Start-Sleep -Milliseconds $pollMs;continue};throw}
        if($a.post.value){try{$e=Resolve $p $a;if($e.GetCurrentPattern([System.Windows.Automation.ValuePattern]::Pattern).Current.Value -ceq $s.value){return 'VALUE_READBACK'}}catch{}}
        elseif($a.terminal){
            if((Named $p "Paperclip couldn't connect" '').Count -or (Named $p '' 'Paperclip is temporarily unavailable').Count){return 'CONNECTION_CHECK_FAILED'}
            if((Named $p '' 'Authorize').Count -or (Named $p '' 'Sign in').Count -or (Named $p '' 'Login').Count){return 'HUMAN_AUTH_FRONTIER'}
        }else{
            $ok=$true
            if($a.post.route -and $p.path -notmatch $a.post.route){$ok=$false}
            if($a.post.control -and !(Named $p $a.post.control '').Count){$ok=$false}
            if($a.post.control_prefix -and !(Named $p '' $a.post.control_prefix).Count){$ok=$false}
            if($ok){return 'POSTCONDITION_READBACK'}
        }
        Start-Sleep -Milliseconds $pollMs
    }while($clock.ElapsedMilliseconds -lt 4500)
    if($a.terminal){return 'CHECK_DISPATCHED_RESULT_UNKNOWN'};throw ('POSTCONDITION_TIMEOUT_'+$a.id)
}
$failure=$null;$cleanup='UNKNOWN';$clock=[Diagnostics.Stopwatch]::StartNew()
try{
    $first=Page;$null=Resolve $first $plan[0].action
    Halo 'working';$null=Cua 'start_session' @{};$started=$true;$null=Cua 'set_agent_cursor_enabled' @{enabled=$true}
    foreach($entry in $plan){
        $stepClock=[Diagnostics.Stopwatch]::StartNew();$a=$entry.action;$s=$entry.step;$p=Page;$e=Resolve $p $a
        if($a.kind -eq 'fill'){
            $v=$e.GetCurrentPattern([System.Windows.Automation.ValuePattern]::Pattern);$before=$v.Current.Value
            if($before -ceq $s.value){$results.Add(@{id=$a.id;effect='ALREADY_EXACT';dispatch=0;elapsed_ms=$stepClock.ElapsedMilliseconds});continue}
            if($before -and ($null -eq $s.previous -or $before -cne $s.previous)){throw 'PRESERVE_EXISTING_FIELD'}
            if($v.Current.IsReadOnly){throw 'FIELD_READ_ONLY'}
        }
        $point=Anchor $e;Owned;$null=Cua 'move_cursor' @{scope='window';x=$point.x;y=$point.y}
        $p=Page;$e=Resolve $p $a;$again=Anchor $e;Owned;if($again.rect -ne $point.rect){throw 'CONTROL_MOVED_REPLAN'}
        if($a.kind -eq 'fill'){
            $v=$e.GetCurrentPattern([System.Windows.Automation.ValuePattern]::Pattern);if($v.Current.Value -cne $before){throw 'FIELD_CHANGED'};$v.SetValue($s.value)
        }else{
            $wr=New-Object PaperclipUIA+RECT;if(![PaperclipUIA]::GetWindowRect($hwnd,[ref]$wr)){throw 'WINDOW_RECT_INVALID'}
            $null=Cua 'click' @{scope='window';pid=$pidTarget;window_id=$hwnd.ToInt64();x=($point.x-$wr.Left);y=($point.y-$wr.Top);delivery_mode='background'}
        }
        $result=CheckPost $a $s;$results.Add(@{id=$a.id;dispatch=1;effect=$result;elapsed_ms=$stepClock.ElapsedMilliseconds});Write-Host ("STEP "+$a.id+" "+$stepClock.ElapsedMilliseconds+"ms "+$result)
        if($a.terminal){break}
    }
    if(!($results|Where-Object {$_.effect -match 'FAILED|UNKNOWN|FRONTIER'})){Halo 'completed'}
}catch{$failure=$_.Exception.Message}finally{
    $cuaClean=$true;$haloClean=$true
    if($started){try{$null=Cua 'set_agent_cursor_enabled' @{enabled=$false}}catch{$cuaClean=$false};try{$null=Cua 'end_session' @{}}catch{$cuaClean=$false}}
    if($stamp){try{Owned;Halo 'idle';if((HaloState).state -ne 'idle'){$haloClean=$false}}catch{$haloClean=$false}}
    $cleanup=if($cuaClean -and $haloClean){'OWN_SESSION_AND_HALO_STATE_CLEAN'}else{'CLEANUP_UNVERIFIED'}
}
$status=if($failure){'BLOCKED_WITH_CURSOR'}elseif($results|Where-Object {$_.effect -match 'FAILED|UNKNOWN|FRONTIER'}){'CHECK_FRONTIER'}else{'READBACK_OK'}
OutputJson @{status=$status;profile=$profile;poll_ms=$pollMs;results=@($results.ToArray());error=$failure;cleanup=$cleanup;elapsed_ms=$clock.ElapsedMilliseconds;next_cursor=if($failure){'READ_CURRENT_BEFORE_RETRY'}else{'REUSE_CURRENT_STATE'}}
if($failure -or $cleanup -eq 'CLEANUP_UNVERIFIED'){exit 1}
