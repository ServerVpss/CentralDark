import os from 'node:os'
import { isIP } from 'node:net'
import fs from 'node:fs'
import path from 'node:path'
import { spawn } from 'node:child_process'
import { system32OpenSsh } from './ssh-binary'
import { collectSshConfigHosts } from './ssh-config'

// Existing desktop IPC/poll adapter; no daemon, gateway bootstrap, or free shell.
export type Capacity={used:number;total:number}
type GpuTelemetry={name?:string;utilization?:number;state:'live'|'stale'|'unknown';source?:string;observedAt?:string;totalBytes?:number;sensors?:RadeonSensor[]}
export type HostTelemetry={
  host:string; observedAt:string; state:'ok'|'stale'|'unavailable'; reason?:string; collectionMs?:number;
  cpu?:number; ram?:Capacity; disks?:{label:string;used:number;total:number}[];
  gpu?:GpuTelemetry; gpuReadings?:GpuTelemetry[]; platform?:string; osRelease?:string; cpuModel?:string;
  physicalDisks?:{index:number;model:string;totalBytes:number}[]; graphicsAdapters?:{name:string;vendor:string;driver?:string}[];
  uptime?:number; cores?:number; network?:number; swarm?:{running:number;desired:number};
  hermes?:{running:number;desired:number}; containers?:number; git?:string;
  osName?:string; addresses?:{interface:string;cidr:string}[]; tcpListeningPorts?:number[]; udpBoundPorts?:number[];
  serviceInventory?:{name:string;running:number;desired:number}[]; containerInventory?:{name:string;state:string}[]; hermesRunningContainers?:{name:string;state:string}[]
}
export type InfrastructureTelemetry={casa:HostTelemetry;forja:HostTelemetry;contabo:HostTelemetry}
const finite=(v:unknown):v is number=>typeof v==='number'&&Number.isFinite(v)
const capacity=(used:number,total:number):Capacity|undefined=>finite(used)&&finite(total)&&total>0&&used>=0&&used<=total?{used,total}:undefined
const percent=(v:unknown)=>finite(v)&&v>=0&&v<=100?Math.round(v*10)/10:undefined
const count=(v:unknown)=>finite(v)&&Number.isSafeInteger(v)&&v>=0?v:undefined
const root=()=>process.env.SystemRoot||process.env.windir||'C:\\Windows'
const wsl=()=>path.win32.join(root(),'System32','wsl.exe')
const ps=()=>path.win32.join(root(),'System32','WindowsPowerShell','v1.0','powershell.exe')
const isCasa=()=>process.platform==='win32'&&os.hostname().toUpperCase()==='SEGREDO'
function run(file:string,args:string[],timeout:number,input?:string):Promise<Buffer>{
  return new Promise((resolve,reject)=>{
    const child=spawn(file,args,{shell:false,windowsHide:true,stdio:['pipe','pipe','ignore']})
    const chunks:Buffer[]=[];let bytes=0,done=false
    const finish=(err?:Error)=>{if(done)return;done=true;clearTimeout(timer);if(err){child.kill();reject(err)}else resolve(Buffer.concat(chunks))}
    const timer=setTimeout(()=>finish(new Error('TIMEOUT')),timeout)
    child.stdout.on('data',(b:Buffer)=>{bytes+=b.length;if(bytes>131072)finish(new Error('LIMIT'));else chunks.push(b)})
    child.on('error',()=>finish(new Error('UNAVAILABLE')))
    child.on('close',c=>finish(c===0?undefined:new Error('UNAVAILABLE')))
    child.stdin.on('error',()=>{})
    child.stdin.end(input)
  })
}
function decode(b:Buffer){return(b.includes(0)?b.toString('utf16le'):b.toString('utf8')).replace(/^\uFEFF/,'').replace(/\r/g,'')}
function ticks(){return os.cpus().reduce((a,c)=>({total:a.total+Object.values(c.times).reduce((s,v)=>s+v,0),idle:a.idle+c.times.idle}),{total:0,idle:0})}
const winProbe="$ErrorActionPreference='Stop'\n$caption=$null;try{$caption=(Get-CimInstance Win32_OperatingSystem).Caption}catch{}\n$d=$null;$g=$null;$physical=$null;$adapters=$null;$mem=$null;$engines=$null\ntry{$d=@(Get-CimInstance Win32_LogicalDisk -Filter 'DriveType=3'|Select-Object DeviceID,Size,FreeSpace)}catch{}\ntry{$g=@(Get-CimInstance Win32_VideoController|Select-Object Name,PNPDeviceID,DriverVersion)}catch{}\ntry{$physical=@(Get-CimInstance Win32_DiskDrive|Select-Object Index,Model,Size)}catch{}\nif($cdWddm){\n try{\n Add-Type -ErrorAction Stop -TypeDefinition @'\nusing System;\nusing System.Collections.Generic;\nusing System.Runtime.InteropServices;\npublic static class CentralDarkDxgiInventory {\n [StructLayout(LayoutKind.Sequential,CharSet=CharSet.Unicode)]\n struct Desc {\n  [MarshalAs(UnmanagedType.ByValTStr,SizeConst=128)] public string name;\n  public uint vendor,device,subsystem,revision;\n  public UIntPtr dedicated,dedicatedSystem,shared;\n  public uint luidLow; public int luidHigh; public uint flags;\n }\n public sealed class Adapter {\n  public string Name {get;set;}\n  public uint VendorId {get;set;}\n  public string Luid {get;set;}\n  public ulong TotalBytes {get;set;}\n }\n [DefaultDllImportSearchPaths(DllImportSearchPath.System32)]\n [DllImport(\"dxgi.dll\",CallingConvention=CallingConvention.StdCall)]\n static extern int CreateDXGIFactory1(ref Guid iid,out IntPtr factory);\n [UnmanagedFunctionPointer(CallingConvention.StdCall)]\n delegate int EnumAdapters1(IntPtr self,uint index,out IntPtr adapter);\n [UnmanagedFunctionPointer(CallingConvention.StdCall)]\n delegate int GetDesc1(IntPtr self,out Desc desc);\n static T Method<T>(IntPtr p,int slot) where T:class {\n  return Marshal.GetDelegateForFunctionPointer(Marshal.ReadIntPtr(Marshal.ReadIntPtr(p),slot*IntPtr.Size),typeof(T)) as T;\n }\n public static Adapter[] Read() {\n  var iid=new Guid(\"770aae78-f26f-4dba-a829-253c83d1b387\");\n  IntPtr f; var result=new List<Adapter>();\n  if(CreateDXGIFactory1(ref iid,out f)<0||f==IntPtr.Zero) throw new InvalidOperationException(\"DXGI_FACTORY\");\n  try {\n   var enumerate=Method<EnumAdapters1>(f,12);\n   for(uint i=0;i<32;i++) {\n    IntPtr a;int hr=enumerate(f,i,out a);\n    if(hr==unchecked((int)0x887A0002))return result.ToArray();\n    if(hr<0||a==IntPtr.Zero)throw new InvalidOperationException(\"DXGI_ENUM\");\n    try {\n     Desc d; if(Method<GetDesc1>(a,10)(a,out d)<0)throw new InvalidOperationException(\"DXGI_DESC\");\n     if((d.flags&2)!=0)continue;\n     result.Add(new Adapter{Name=d.name,VendorId=d.vendor,Luid=String.Format(\"luid_0x{0:x8}_0x{1:x8}\",unchecked((uint)d.luidHigh),d.luidLow),TotalBytes=d.dedicated.ToUInt64()});\n    } finally {Marshal.Release(a);}\n   }\n   throw new InvalidOperationException(\"DXGI_ADAPTER_LIMIT\");\n  } finally {Marshal.Release(f);}\n }\n}\n'@\n $adapters=@([CentralDarkDxgiInventory]::Read())\n }catch{}\n try{$mem=@(Get-CimInstance Win32_PerfFormattedData_GPUPerformanceCounters_GPUAdapterMemory|Select-Object Name,DedicatedUsage)}catch{}\n try{\n $engines=@(Get-CimInstance Win32_PerfFormattedData_GPUPerformanceCounters_GPUEngine|ForEach-Object{\n  if($_.Name -match '^pid_[0-9]+_(luid_0x[0-9a-f]+_0x[0-9a-f]+_phys_[0-9]+_eng_[0-9]+)_engtype_'){\n   [pscustomobject]@{key=$Matches[1].ToLowerInvariant();value=[double]$_.UtilizationPercentage}\n  }\n }|Group-Object key|ForEach-Object{\n  $bad=@($_.Group|Where-Object{$_.value -lt 0 -or $_.value -gt 100})\n  if($bad.Count -eq 0){[pscustomobject]@{key=$_.Name;value=[double](($_.Group|Measure-Object value -Sum).Sum)}}\n })\n }catch{}\n}\n[pscustomobject]@{osName=$caption;disks=$d;gpu=$g;physical=$physical;dxgi=$adapters;mem=$mem;engines=$engines;observedAt=[datetime]::UtcNow.ToString('o')}|ConvertTo-Json -Depth 5 -Compress"
type WindowsInventory={at:number;wddmAttempted:boolean;osName?:string;disks?:HostTelemetry['disks'];name?:string;physicalDisks?:HostTelemetry['physicalDisks'];graphicsAdapters?:HostTelemetry['graphicsAdapters'];gpuReadings?:GpuTelemetry[]}
const cleanName=(v:unknown):string|undefined=>typeof v==='string'&&v.trim()&&!/[\u0000-\u001f]/.test(v)?v.trim().slice(0,120):undefined
const vendorName=(id:unknown)=>id===0x1002?'AMD':id===0x10de?'NVIDIA':id===0x8086?'Intel':'Outro/indeterminado'
const list=(v:unknown):any[]|undefined=>Array.isArray(v)&&v.length<=1024?v:undefined
const nonnegativeBytes=(v:unknown):v is number=>typeof v==='number'&&Number.isSafeInteger(v)&&v>=0
export function parseWindowsInventory(j:any,now:number,wddmAttempted=false):WindowsInventory{
  const result:WindowsInventory={at:now,wddmAttempted,osName:cleanName(j?.osName)}
  const disks=list(j?.disks),physical=list(j?.physical),gpu=list(j?.gpu)
  if(disks)result.disks=disks.flatMap(x=>{
    if(!x||typeof x.DeviceID!=='string'||!/^[A-Z]:$/i.test(x.DeviceID)||!nonnegativeBytes(x.Size)||!nonnegativeBytes(x.FreeSpace))return[]
    const c=capacity(x.Size-x.FreeSpace,x.Size);return c?[{label:x.DeviceID,...c}]:[]
  })
  if(physical){
    const indices=new Set<number>()
    result.physicalDisks=physical.flatMap(x=>{
      if(!x||!Number.isSafeInteger(x.Index)||x.Index<0||indices.has(x.Index)||!nonnegativeBytes(x.Size)||x.Size===0)return[]
      indices.add(x.Index);return [{index:x.Index,model:cleanName(x.Model)||'Disco',totalBytes:x.Size}]
    }).sort((a,b)=>a.index-b.index)
  }
  if(gpu){
    const ids=new Set<string>()
    result.graphicsAdapters=gpu.flatMap(x=>{
      if(!x)return[]
      const name=cleanName(x.Name),id=typeof x.PNPDeviceID==='string'?x.PNPDeviceID.toUpperCase():undefined
      if(!name||(id&&ids.has(id)))return[]
      if(id)ids.add(id)
      const pci=id?.match(/VEN_([0-9A-F]{4})/);return [{name,vendor:vendorName(pci?parseInt(pci[1],16):undefined),driver:cleanName(x.DriverVersion)}]
    })
    result.name=result.graphicsAdapters.map(x=>x.name).join(' / ').slice(0,120)||undefined
  }
  const dxgi=list(j?.dxgi),mem=list(j?.mem),engines=list(j?.engines)
  const at=typeof j?.observedAt==='string'?Date.parse(j.observedAt):NaN
  if(!dxgi||!Number.isFinite(at)||now-at>30000||at-now>15000)return result
  const observedAt=j.observedAt as string
  const luidPattern=/^luid_0x[0-9a-f]{8}_0x[0-9a-f]{8}$/
  result.gpuReadings=dxgi.flatMap(a=>{
    const name=cleanName(a?.Name),luid=typeof a?.Luid==='string'?a.Luid.toLowerCase():''
    if(!name||!luidPattern.test(luid)||dxgi.filter(x=>typeof x?.Luid==='string'&&x.Luid.toLowerCase()===luid).length!==1)return[]
    const key=luid+'_phys_0',memRows=(mem||[]).filter(x=>typeof x?.Name==='string'&&x.Name.toLowerCase().startsWith(luid+'_phys_'))
    const engineRows=(engines||[]).filter(x=>typeof x?.key==='string'&&x.key.toLowerCase().startsWith(luid+'_phys_'))
    const ambiguous=memRows.some(x=>x.Name.toLowerCase()!==key)||engineRows.some(x=>!x.key.toLowerCase().startsWith(key+'_eng_'))
    const totalBytes=nonnegativeBytes(a.TotalBytes)&&a.TotalBytes>0?a.TotalBytes:undefined
    const sensors:RadeonSensor[]=[]
    const usage=ambiguous?undefined:engineRows.length?Math.max(...engineRows.map(x=>typeof x.value==='number'&&Number.isFinite(x.value)&&x.value>=0&&x.value<=100?x.value:NaN)):undefined
    const utilization=percent(usage)
    if(utilization!==undefined)sensors.push({name:'GPU usage',unit:'%',value:utilization,source:'WINDOWS_WDDM'})
    const m=!ambiguous&&memRows.length===1?memRows[0].DedicatedUsage:undefined
    if(nonnegativeBytes(m)&&(totalBytes===undefined||m<=totalBytes))sensors.push({name:'Memory usage',unit:'MiB',value:m/1048576,source:'WINDOWS_WDDM'})
    return [{name,state:sensors.length?'live':'unknown',source:'WINDOWS_WDDM',observedAt,totalBytes,utilization,sensors} as GpuTelemetry]
  })
  return result
}
let winCache:WindowsInventory|undefined
async function winInventory(needWddm:boolean){
  if(winCache&&Date.now()-winCache.at<20000&&(!needWddm||winCache.wddmAttempted))return winCache
  try{
    const command=Buffer.from((needWddm?'$cdWddm=$true;':'$cdWddm=$false;')+winProbe,'utf16le').toString('base64')
    const j=JSON.parse(decode(await run(ps(),['-NoProfile','-NonInteractive','-EncodedCommand',command],8000)))
    winCache=parseWindowsInventory(j,Date.now(),needWddm);return winCache
  }catch{return {at:Date.now(),wddmAttempted:needWddm} as WindowsInventory}
}
type RadeonSensor={name:string;unit:string;value:number;source:string}
type RadeonFeed={state:'live'|'stale'|'unknown';name?:string;observedAt?:string;totalBytes?:number;sensors:RadeonSensor[]}
const radeonSpecs:Record<string,[string,string,number,number]>={
  'GPU usage':['%','AMD_ADL_Overdrive7',0,100],
  'GPU temperature':['C','AMD_ADL_Overdrive7',-50,150],
  'Core clock':['MHz','AMD_ADL_Overdrive7',0,10000],
  'Memory clock':['MHz','AMD_ADL_Overdrive7',0,10000],
  'Memory usage':['MiB','ADL_WDDM',0,1048576],
  'ASIC power':['W','AMD_ADL_ASIC',0,2000],
  'Fan speed':['%','AMD_ADL_FAN',0,100],
  'Fan tachometer':['RPM','AMD_ADL_FAN',0,20000],
}
export function parseRadeonFeed(raw:string,now:number,expectedHost='SEGREDO'):RadeonFeed {
  const unknown:RadeonFeed={state:'unknown',sensors:[]}
  try {
    if(raw.length>262144)return unknown
    const f=JSON.parse(raw)
    if(!f||f.schema!=='centraldark.radeon.v1'||!((f.origin==='CASA_SEGREDO'&&expectedHost.toUpperCase()==='SEGREDO'&&(f.host===undefined||(typeof f.host==='string'&&f.host.toUpperCase()===expectedHost.toUpperCase())))||(f.origin==='LOCAL_DEVICE'&&typeof f.host==='string'&&f.host.toUpperCase()===expectedHost.toUpperCase()))||f.source!=='AMD_ADL_Overdrive7'||f.physicalAdapters!==1||
       typeof f.name!=='string'||!f.name.trim()||f.name.length>120||typeof f.sourceUpdatedAt!=='string'||!Array.isArray(f.sensors)||f.sensors.length>128)return unknown
    const age=now-Date.parse(f.sourceUpdatedAt)
    if(!Number.isFinite(age)||age< -15000)return unknown
    const identity={name:f.name as string,observedAt:f.sourceUpdatedAt as string}
    if(age>30000)return{...identity,state:'stale',sensors:[]}
    const counts=new Map<string,number>()
    for(const x of f.sensors)if(x&&typeof x.name==='string')counts.set(x.name,(counts.get(x.name)||0)+1)
    const totalBytes=typeof f.totalBytes==='number'&&Number.isSafeInteger(f.totalBytes)&&f.totalBytes>0&&f.totalBytes<=1099511627776?f.totalBytes:undefined
    const sensors:RadeonSensor[]=[]
    for(const x of f.sensors){
      if(!x||typeof x.name!=='string'||counts.get(x.name)!==1||!Object.prototype.hasOwnProperty.call(radeonSpecs,x.name))continue
      const [unit,source,min,max]=radeonSpecs[x.name]
      if(x.unit!==unit||x.source!==source||typeof x.value!=='number'||!Number.isFinite(x.value)||x.value<min||x.value>max)continue
      if(x.name==='Memory usage'&&totalBytes!==undefined&&x.value*1048576>totalBytes)continue
      sensors.push({name:x.name,unit,source,value:x.value})
    }
    return sensors.length?{...identity,state:'live',sensors,totalBytes}:unknown
  }catch{return unknown}
}

// Same MAHMSharedMemory schema and freshness rule as maquina.functions.ts.
export function gpuFromFeed(raw:string,now:number,name?:string):NonNullable<HostTelemetry['gpu']>{
  const unknown={name,state:'unknown' as const},prefix='window.CENTRALDARK_AFTERBURNER_LIVE='
  if(!raw.startsWith(prefix))return unknown
  try{
    const f=JSON.parse(raw.slice(prefix.length).trim().replace(/;\s*$/,''))
    if(f.schema!=='centraldark.afterburner.v1'||f.origin!=='CASA_SEGREDO'||f.source!=='MAHMSharedMemory'||!Array.isArray(f.sensors)||f.sensors.length>128||typeof f.sourceUpdatedAt!=='string')return unknown
    const age=now-Date.parse(f.sourceUpdatedAt)
    if(!Number.isFinite(age)||age< -15000)return unknown
    if(age>30000)return{name,state:'stale',source:'MAHMSharedMemory',observedAt:f.sourceUpdatedAt}
    const utilization=percent(f.sensors.find((s:{name?:unknown;value?:unknown})=>s?.name==='GPU usage')?.value)
    return utilization===undefined?unknown:{name,state:'live',utilization,source:'MAHMSharedMemory',observedAt:f.sourceUpdatedAt}
  }catch{return unknown}
}
async function casa():Promise<HostTelemetry>{
  const before=ticks(),localName=os.hostname(),windows=process.platform==='win32'
  let gpu:GpuTelemetry={state:'unknown'},legacy:HostTelemetry['gpu']
  if(windows&&process.env.LOCALAPPDATA){
    if(isCasa())try{
      const f=path.join(process.env.LOCALAPPDATA,'CentralDark','CENTRALDARK-AFTERBURNER-LIVE.js'),s=await fs.promises.stat(f)
      if(s.isFile()&&s.size>=40&&s.size<=262144)legacy=gpuFromFeed(await fs.promises.readFile(f,'utf8'),Date.now())
    }catch{}
    try{
      const f=path.join(process.env.LOCALAPPDATA,'CentralDark','CENTRALDARK-RADEON-LIVE.json'),s=await fs.promises.stat(f)
      if(s.isFile()&&s.size>=40&&s.size<=262144){
        const native=parseRadeonFeed(await fs.promises.readFile(f,'utf8'),Date.now(),localName)
        if(native.state!=='unknown')gpu={...native,source:'AMD_ADL_Overdrive7',utilization:native.sensors.find(x=>x.name==='GPU usage')?.value}
      }
    }catch{}
  }
  const inv=windows?winInventory(gpu.state!=='live'):Promise.resolve({at:Date.now(),wddmAttempted:false} as WindowsInventory)
  await new Promise<void>(r=>setTimeout(r,250));const after=ticks(),t=after.total-before.total
  const cpu=t>0?percent(100*(1-(after.idle-before.idle)/t)):undefined
  const total=os.totalmem(),ram=capacity(total-os.freemem(),total),inventory=await inv
  const readings=inventory.gpuReadings?.map(g=>Date.now()-Date.parse(g.observedAt||'')>30000?{...g,state:'stale' as const,sensors:[],utilization:undefined,totalBytes:undefined}:g)
  if(gpu.state!=='live'){
    const live=readings?.filter(g=>g.state==='live')||[]
    if(readings?.length===1&&live.length===1)gpu=live[0]
    else if(!live.length&&legacy?.state==='live')gpu={...legacy,name:inventory.name}
    else if(gpu.state==='unknown'&&legacy?.state==='stale')gpu={...legacy,name:inventory.name}
  }
  if(!gpu.name)gpu={...gpu,name:inventory.name}
  return{host:localName,platform:process.platform,osRelease:os.release(),osName:inventory.osName,cpuModel:os.cpus()[0]?.model,observedAt:new Date().toISOString(),state:'ok',cpu,ram,disks:inventory.disks,physicalDisks:inventory.physicalDisks,graphicsAdapters:inventory.graphicsAdapters,gpu,gpuReadings:readings,cores:os.cpus().length,network:Object.values(os.networkInterfaces()).filter(a=>a?.some(x=>!x.internal)).length,uptime:Math.floor(os.uptime())}
}
export const LINUX_PROBE=[
  'LC_ALL=C; export LC_ALL',
  'printf "host\\t%s\\n" "$(hostname)"',
  'printf "time\\t%s\\n" "$(date -u +%Y-%m-%dT%H:%M:%SZ)"',
  "awk '/^MemTotal:/{t=$2*1024}/^MemAvailable:/{a=$2*1024;ok=1}END{if(t>0&&ok)printf \"mem\\t%.0f\\t%.0f\\n\",t,t-a}' /proc/meminfo",
  "cpu(){ awk 'NR==1&&$1==\"cpu\"{for(i=2;i<=9;i++)t+=$i;printf \"%.0f %.0f\\n\",t,$5+$6}' /proc/stat; }",
  'set -- $(cpu); t0=$1; i0=$2; sleep 0.25; set -- $(cpu); t1=$1; i1=$2',
  "awk -v a=\"$t0\" -v b=\"$t1\" -v c=\"$i0\" -v d=\"$i1\" 'BEGIN{if(b>a)printf \"cpu\\t%.2f\\n\",100*(1-(d-c)/(b-a))}'",
  "df -P -B1 / 2>/dev/null | awk 'NR==2 {printf \"disk\\t%.0f\\t%.0f\\n\",$2,$3}'",
  "awk '{printf \"uptime\\t%.0f\\n\",$1}' /proc/uptime",
  'printf "cores\\t%s\\n" "$(getconf _NPROCESSORS_ONLN)"',
  'if [ -r /etc/os-release ]; then ( . /etc/os-release; printf "os_name\\t%s\\n" "$PRETTY_NAME" ); fi',
  'printf "kernel\\t%s\\n" "$(uname -r)"',
  "awk -F: '/^model name[[:space:]]*:/{sub(/^[ \\t]+/,\"\",$2);printf \"cpu_model\\t%s\\n\",$2;exit}' /proc/cpuinfo",
  'if command -v ip >/dev/null 2>&1; then',
  " if addrs=$(ip -o address show scope global 2>/dev/null); then printf 'addresses\\t1\\n'; printf '%s\\n' \"$addrs\" | awk '$3==\"inet\"||$3==\"inet6\" {printf \"address\\t%s\\t%s\\n\",$2,$4}'; fi",
  'fi',
  'if command -v ss >/dev/null 2>&1; then',
  " if sockets=$(ss -H -lnt 2>/dev/null); then printf 'tcp_listen\\t1\\n'; printf '%s\\n' \"$sockets\" | awk '{p=$4;sub(/^.*:/,\"\",p);if(p~/^[0-9]+$/)printf \"tcp_port\\t%s\\n\",p}'; fi",
  " if sockets=$(ss -H -lnu 2>/dev/null); then printf 'udp_bound\\t1\\n'; printf '%s\\n' \"$sockets\" | awk '{p=$4;sub(/^.*:/,\"\",p);if(p~/^[0-9]+$/)printf \"udp_port\\t%s\\n\",p}'; fi",
  'fi',
  'docker_probe(){ if command -v timeout >/dev/null 2>&1; then timeout 2.5s docker "$@"; else docker "$@"; fi; }',
  'if command -v docker >/dev/null 2>&1; then',
  " if services=$(docker_probe service ls --format '{{.Name}}|{{.Replicas}}' 2>/dev/null); then printf 'swarm\\t1\\n'; printf '%s\\n' \"$services\" | sed '/^$/d;s/^/service\\t/'; fi",
  " if containers=$(docker_probe ps --format '{{.Names}}|{{.State}}' 2>/dev/null); then printf 'containers\\t%s\\n' \"$(printf '%s\\n' \"$containers\" | sed '/^$/d' | wc -l)\"; printf 'container_inventory\\t1\\n'; printf '%s\\n' \"$containers\" | sed '/^$/d;s/^/container\\t/'; fi",
  'fi',
  'if command -v git >/dev/null 2>&1; then',
  ' for root in "$CENTRALDARK_ROOT" "$CENTRALDARK_FORJA_CHECKOUT" "$CENTRALDARK_REPO_ROOT" "$HOME/CentralDark-DEV" "$HOME/.hermes/hermes-agent" /srv/centraldark/source; do',
  '  [ -n "$root" ] && [ -d "$root" ] || continue',
  '  origin=$(git -C "$root" remote get-url origin 2>/dev/null) || continue',
  '  case "$origin" in https://github.com/ServerVpss/CentralDark|https://github.com/ServerVpss/CentralDark.git|git@github.com:ServerVpss/CentralDark.git|git@github.com:ServerVpss/CentralDark) ;; *) continue ;; esac',
  '  sha=$(git -C "$root" rev-parse HEAD 2>/dev/null) || continue; printf "git\\t%s\\n" "$sha"; break',
  ' done',
  'fi'
].join('\n')+'\n'
export function parseLinux(raw:string,expectedHost?:string):HostTelemetry{
  const rows=raw.split('\n').map(l=>l.split('\t')),field=(k:string)=>rows.find(r=>r[0]===k)?.slice(1)
  const host=field('host')?.[0]||'',observedAt=field('time')?.[0]||''
  if(!/^[\w.-]{1,128}$/.test(host)||(expectedHost&&host!==expectedHost)||!Number.isFinite(Date.parse(observedAt)))throw new Error('IDENTITY')
  const m=field('mem')?.map(Number),d=field('disk')?.map(Number),ram=m?capacity(m[1],m[0]):undefined,disk=d?capacity(d[1],d[0]):undefined
  if(!ram||!disk)throw new Error('INVALID_METRICS')
  const services=rows.filter(r=>r[0]==='service').flatMap(r=>{const m=/^([^|]+)\|(\d+)\/(\d+)(?:\s.*)?$/.exec(r[1]||'');return m?[{name:m[1],running:Number(m[2]),desired:Number(m[3])}]:[]})
  const sum=(a:typeof services)=>a.reduce((v,s)=>({running:v.running+s.running,desired:v.desired+s.desired}),{running:0,desired:0})
  const hermes=services.filter(s=>/(?:^|[_-])hermes(?:[_-]|$)|centraldark[_-]centraldark-agent/i.test(s.name)),git=field('git')?.[0]
  const endpointRows=rows.filter(r=>r[0]==='address')
  const addresses=field('addresses')&&endpointRows.length<=256?endpointRows.flatMap(r=>{
    const iface=r[1]||'',cidr=r[2]||'',parts=cidr.split('/'),family=isIP(parts[0]||''),prefix=Number(parts[1])
    if(!/^[a-zA-Z0-9_.:@-]{1,64}$/.test(iface)||parts.length!==2||!family||!/^\d+$/.test(parts[1]||'')||prefix>(family===4?32:128))return []
    return [{interface:iface,cidr}]
  }).filter((x,i,a)=>a.findIndex(y=>y.interface===x.interface&&y.cidr===x.cidr)===i):undefined
  const ports=(marker:string,key:string)=>{
    if(!field(marker))return undefined
    const selected=rows.filter(r=>r[0]===key)
    if(selected.length>4096)return undefined
    return [...new Set(selected.flatMap(r=>{const s=r[1]||'',n=Number(s);return /^\d+$/.test(s)&&n>=1&&n<=65535?[n]:[]}))].sort((a,b)=>a-b)
  }
  const containerRows=rows.filter(r=>r[0]==='container')
  const containerInventory=field('container_inventory')&&containerRows.length<=512?containerRows.flatMap(r=>{
    const [name,state]=(r[1]||'').split('|')
    return name&&/^[a-zA-Z0-9_.-]{1,200}$/.test(name)&&state&&/^(running|restarting|paused|exited|created|removing|dead)$/.test(state)?[{name,state}]:[]
  }).filter((x,i,a)=>a.findIndex(y=>y.name===x.name)===i):undefined
  const serviceInventory=field('swarm')&&services.length<=512?services.filter(x=>/^[a-zA-Z0-9_.-]{1,200}$/.test(x.name)&&Number.isSafeInteger(x.running)&&Number.isSafeInteger(x.desired)):undefined
  const hermesRunningContainers=containerInventory?.filter(c=>c.state==='running'&&/^(centraldark_centraldark-agent(?:[._-]|$)|centraldark-hermes-active(?:[._-]|$)|hermes-agent(?:[._-]|$))/i.test(c.name))
  return{host,observedAt,state:'ok',platform:'linux',osName:cleanName(field('os_name')?.[0]),osRelease:cleanName(field('kernel')?.[0]),cpuModel:cleanName(field('cpu_model')?.[0]),addresses,tcpListeningPorts:ports('tcp_listen','tcp_port'),udpBoundPorts:ports('udp_bound','udp_port'),serviceInventory,containerInventory,hermesRunningContainers,cpu:percent(Number(field('cpu')?.[0])),ram,disks:[{label:'/',...disk}],uptime:count(Number(field('uptime')?.[0])),cores:count(Number(field('cores')?.[0])),swarm:field('swarm')?sum(services):undefined,hermes:hermes.length?sum(hermes):undefined,containers:count(Number(field('containers')?.[0])),git:git&&/^[0-9a-f]{40}$/.test(git)?git:undefined}
}
async function forja(){
  if(!isCasa())throw new Error('BINDING')
  const distro=process.env.CENTRALDARK_FORJA_DISTRO||'openKylin'
  if(!/^[\w.-]{1,80}$/.test(distro))throw new Error('BINDING')
  const running=decode(await run(wsl(),['--list','--running','--quiet'],4000)).split('\n').map(x=>x.trim())
  if(!running.includes(distro))throw new Error('FORJA_OFFLINE')
  return parseLinux(decode(await run(wsl(),['-d',distro,'--exec','sh','-s'],12000,LINUX_PROBE)))
}
async function contabo(){
  if(!isCasa()||!collectSshConfigHosts().includes('contabo'))throw new Error('BINDING')
  const binary=system32OpenSsh(root())
  if(!fs.existsSync(binary))throw new Error('SSH_NATIVE_UNAVAILABLE')
  return parseLinux(decode(await run(binary,['-o','BatchMode=yes','-o','StrictHostKeyChecking=yes','-o','ConnectTimeout=5','-o','ConnectionAttempts=1','-o','ClearAllForwardings=yes','-o','PermitLocalCommand=no','-T','contabo','sh -s'],12000,LINUX_PROBE)),'vmi3790535')
}
type Key=keyof InfrastructureTelemetry
type SampleEntry={at:number;value:HostTelemetry;inFlight?:Promise<void>}
// Existing IPC poll drives all samples. Independent caches prevent cross-host blocking.
export function createTelemetrySampler(clock=Date.now,monotonic=()=>performance.now()){
  const cache:Partial<Record<Key,SampleEntry>>={}
  return function sample(key:Key,ttl:number,fn:()=>Promise<HostTelemetry>):HostTelemetry{
    const old=cache[key],now=clock()
    if(old?.inFlight)return old.value
    if(old&&now-old.at<(old.value.state==='ok'?ttl:Math.min(ttl,10000)))return old.value
    const initial:HostTelemetry=old?.value||{host:key,observedAt:'',state:'unavailable',reason:'Aguardando primeira medição'}
    const started=monotonic(),entry:SampleEntry={at:now,value:initial}
    cache[key]=entry
    entry.inFlight=Promise.resolve().then(fn).then(value=>{
      cache[key]={at:now,value:{...value,collectionMs:Math.max(0,Math.round(monotonic()-started))}}
    }).catch(error=>{
      const code=error instanceof Error?error.message:'UNAVAILABLE'
      const reason=code==='TIMEOUT'?'Tempo limite da coleta':code==='FORJA_OFFLINE'?'Forja não está em execução':code==='BINDING'?'Vínculo do host indisponível':code==='IDENTITY'?'Identidade do host divergente':'Fonte sem nova medição'
      const value:HostTelemetry=initial.observedAt?{...initial,state:'stale',reason}:{host:key,observedAt:'',state:'unavailable',reason}
      cache[key]={at:clock(),value}
    })
    return initial
  }
}
const sample=createTelemetrySampler()
export async function collectInfrastructureTelemetry():Promise<InfrastructureTelemetry>{
  return{casa:sample('casa',4500,casa),forja:sample('forja',30000,forja),contabo:sample('contabo',60000,contabo)}
}
