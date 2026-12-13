# Read-only AMD sensor for the existing Corpo Unico HUD cycle.
# ABI: AMD display-library/include/adl_structures.h. No GPU settings APIs.
if (-not ('CentralDarkRadeonNative' -as [type])) {
  Add-Type -ErrorAction Stop -TypeDefinition @'
using System;
using System.Collections.Generic;
using System.Runtime.InteropServices;
public static class CentralDarkRadeonNative {
    const string DLL="atiadlxx.dll";
    [UnmanagedFunctionPointer(CallingConvention.StdCall)]
    delegate IntPtr Allocator(int size);
    static readonly List<IntPtr> allocations=new List<IntPtr>();
    static readonly Allocator alloc=Allocate;
    static IntPtr context;
    static IntPtr Allocate(int size) {
        if(size<=0 || size>16777216) return IntPtr.Zero;
        var p=Marshal.AllocHGlobal(size);
        lock(allocations) allocations.Add(p);
        return p;
    }
    [StructLayout(LayoutKind.Sequential,CharSet=CharSet.Ansi)]
    struct Adapter {
        public int size,index;
        [MarshalAs(UnmanagedType.ByValTStr,SizeConst=256)] public string udid;
        public int bus,device,function,vendor;
        [MarshalAs(UnmanagedType.ByValTStr,SizeConst=256)] public string name;
        [MarshalAs(UnmanagedType.ByValTStr,SizeConst=256)] public string display;
        public int present,exists;
        [MarshalAs(UnmanagedType.ByValTStr,SizeConst=256)] public string driverPath;
        [MarshalAs(UnmanagedType.ByValTStr,SizeConst=256)] public string driverPathExt;
        [MarshalAs(UnmanagedType.ByValTStr,SizeConst=256)] public string pnp;
        public int osDisplayIndex;
    }
    [StructLayout(LayoutKind.Sequential)]
    struct Perf {
        public int core,memory,dcef,gfx,uvd,vce,activity;
        public int coreLevel,memoryLevel,dcefLevel,gfxLevel,uvdLevel,vceLevel;
        public int busSpeed,busLanes,maxLanes,vddc,vddci;
    }
    [StructLayout(LayoutKind.Sequential,CharSet=CharSet.Ansi)]
    struct Memory {
        public long bytes;
        [MarshalAs(UnmanagedType.ByValTStr,SizeConst=256)] public string kind;
        public long bandwidth,hyper,invisible,visible;
    }
    [StructLayout(LayoutKind.Sequential)] struct FanValue {public int size,speedType,speed,flags;}
    [StructLayout(LayoutKind.Sequential)] struct FanODN {public int mode,control,speedMode,speed,targetSpeed,targetTemp,minClock,minLimit;}
    [DefaultDllImportSearchPaths(DllImportSearchPath.System32)]
    [DllImport(DLL,CallingConvention=CallingConvention.Cdecl)] static extern int ADL2_Main_Control_Create(Allocator callback,int connected,out IntPtr ctx);
    [DefaultDllImportSearchPaths(DllImportSearchPath.System32)]
    [DllImport(DLL,CallingConvention=CallingConvention.Cdecl)] static extern int ADL2_Main_Control_Destroy(IntPtr ctx);
    [DefaultDllImportSearchPaths(DllImportSearchPath.System32)]
    [DllImport(DLL,CallingConvention=CallingConvention.Cdecl)] static extern int ADL2_Adapter_NumberOfAdapters_Get(IntPtr ctx,out int count);
    [DefaultDllImportSearchPaths(DllImportSearchPath.System32)]
    [DllImport(DLL,CallingConvention=CallingConvention.Cdecl)] static extern int ADL2_Adapter_AdapterInfo_Get(IntPtr ctx,IntPtr info,int bytes);
    [DefaultDllImportSearchPaths(DllImportSearchPath.System32)]
    [DllImport(DLL,CallingConvention=CallingConvention.Cdecl)] static extern int ADL2_Adapter_Active_Get(IntPtr ctx,int index,out int active);
    [DefaultDllImportSearchPaths(DllImportSearchPath.System32)]
    [DllImport(DLL,CallingConvention=CallingConvention.Cdecl)] static extern int ADL2_Adapter_ID_Get(IntPtr ctx,int index,out int id);
    [DefaultDllImportSearchPaths(DllImportSearchPath.System32)]
    [DllImport(DLL,CallingConvention=CallingConvention.Cdecl)] static extern int ADL2_Overdrive_Caps(IntPtr ctx,int index,out int support,out int enabled,out int version);
    [DefaultDllImportSearchPaths(DllImportSearchPath.System32)]
    [DllImport(DLL,CallingConvention=CallingConvention.Cdecl)] static extern int ADL2_OverdriveN_PerformanceStatus_Get(IntPtr ctx,int index,out Perf status);
    [DefaultDllImportSearchPaths(DllImportSearchPath.System32)]
    [DllImport(DLL,CallingConvention=CallingConvention.Cdecl)] static extern int ADL2_OverdriveN_Temperature_Get(IntPtr ctx,int index,int type,out int temp);
    [DefaultDllImportSearchPaths(DllImportSearchPath.System32)]
    [DllImport(DLL,CallingConvention=CallingConvention.Cdecl)] static extern int ADL2_Adapter_MemoryInfo2_Get(IntPtr ctx,int index,out Memory memory);
    [DefaultDllImportSearchPaths(DllImportSearchPath.System32)]
    [DllImport(DLL,CallingConvention=CallingConvention.Cdecl)] static extern int ADL2_Adapter_DedicatedVRAMUsage_Get(IntPtr ctx,int index,out int mb);
    [DefaultDllImportSearchPaths(DllImportSearchPath.System32)]
    [DllImport(DLL,CallingConvention=CallingConvention.Cdecl)] static extern int ADL2_Overdrive6_CurrentPower_Get(IntPtr ctx,int index,int type,out int power);
    [DefaultDllImportSearchPaths(DllImportSearchPath.System32)]
    [DllImport(DLL,CallingConvention=CallingConvention.Cdecl)] static extern int ADL2_Overdrive5_FanSpeed_Get(IntPtr ctx,int index,int controller,ref FanValue fan);
    [DefaultDllImportSearchPaths(DllImportSearchPath.System32)]
    [DllImport(DLL,CallingConvention=CallingConvention.Cdecl)] static extern int ADL2_OverdriveN_FanControl_Get(IntPtr ctx,int index,out FanODN fan);
    public sealed class Sensor {
        public string name {get;set;} public string unit {get;set;}
        public double value {get;set;} public string source {get;set;}
    }
    public sealed class Snapshot {
        public string schema {get;set;} public string origin {get;set;}
        public string source {get;set;} public string name {get;set;} public string host {get;set;}
        public string sourceUpdatedAt {get;set;}
        public int physicalAdapters {get;set;} public int duplicateIndices {get;set;}
        public long? totalBytes {get;set;} public List<Sensor> sensors {get;set;}
        public int? fanRaw {get;set;} public int? fanRawMode {get;set;}
    }
    static void Add(Snapshot r,string name,string unit,double value,string source,double min,double max) {
        if(!Double.IsNaN(value) && !Double.IsInfinity(value) && value>=min && value<=max)
            r.sensors.Add(new Sensor{name=name,unit=unit,value=Math.Round(value,2),source=source});
    }
    static void Ensure() {
        if(!Environment.Is64BitProcess || Marshal.SizeOf(typeof(Perf))!=72 ||
           Marshal.OffsetOf(typeof(Perf),"activity").ToInt32()!=24 ||
           Marshal.SizeOf(typeof(Adapter))!=1572 || Marshal.SizeOf(typeof(Memory))!=296 ||
           Marshal.SizeOf(typeof(FanODN))!=32 || Marshal.SizeOf(typeof(FanValue))!=16)
            throw new InvalidOperationException("ADL_ABI_UNSUPPORTED");
        if(context!=IntPtr.Zero) return;
        int rc=ADL2_Main_Control_Create(alloc,1,out context);
        if(rc!=0 || context==IntPtr.Zero) {Close();throw new InvalidOperationException("ADL_INIT_FAILED");}
    }
    public static Snapshot Read() {
        Ensure();
        int count;
        if(ADL2_Adapter_NumberOfAdapters_Get(context,out count)!=0 || count<1 || count>250)
            throw new InvalidOperationException("ADL_ADAPTER_COUNT");
        int size=Marshal.SizeOf(typeof(Adapter));
        var buf=Marshal.AllocHGlobal(checked(count*size));
        var chosen=new Dictionary<int,Adapter>();
        int duplicates=0;
        try {
            for(int i=0;i<count;i++) {
                var entry=IntPtr.Add(buf,i*size);
                for(int off=0;off<size;off+=4) Marshal.WriteInt32(entry,off,0);
                Marshal.WriteInt32(entry,size);
            }
            if(ADL2_Adapter_AdapterInfo_Get(context,buf,count*size)!=0)
                throw new InvalidOperationException("ADL_ADAPTER_INFO");
            for(int i=0;i<count;i++) {
                var a=(Adapter)Marshal.PtrToStructure(IntPtr.Add(buf,i*size),typeof(Adapter));
                int active,id,support,enabled,version;
                if(a.bus<0 || String.IsNullOrWhiteSpace(a.name) ||
                   (a.vendor!=1002 && a.vendor!=0x1002) ||
                   ADL2_Adapter_Active_Get(context,a.index,out active)!=0 || active!=1 ||
                   ADL2_Adapter_ID_Get(context,a.index,out id)!=0 ||
                   ADL2_Overdrive_Caps(context,a.index,out support,out enabled,out version)!=0 ||
                   support!=1 || version!=7) continue;
                if(chosen.ContainsKey(id)) {duplicates++;continue;}
                chosen.Add(id,a);
            }
        } finally {Marshal.FreeHGlobal(buf);}
        if(chosen.Count!=1) throw new InvalidOperationException("ADL_PHYSICAL_ADAPTER_AMBIGUOUS");
        Adapter adapter=default(Adapter);
        foreach(var a in chosen.Values) adapter=a;
        int idx=adapter.index;
        var r=new Snapshot{schema="centraldark.radeon.v1",origin=String.Equals(Environment.MachineName,"SEGREDO",StringComparison.OrdinalIgnoreCase)?"CASA_SEGREDO":"LOCAL_DEVICE",host=Environment.MachineName,source="AMD_ADL_Overdrive7",
            name=adapter.name,physicalAdapters=chosen.Count,duplicateIndices=duplicates,sensors=new List<Sensor>()};
        Perf p;
        try { if(ADL2_OverdriveN_PerformanceStatus_Get(context,idx,out p)==0) {
            Add(r,"GPU usage","%",p.activity,r.source,0,100);
            Add(r,"Core clock","MHz",p.core/100.0,r.source,0,10000);
            Add(r,"Memory clock","MHz",p.memory/100.0,r.source,0,10000);
        }} catch(EntryPointNotFoundException) {}
        int raw;
        try { if(ADL2_OverdriveN_Temperature_Get(context,idx,1,out raw)==0)
            Add(r,"GPU temperature","C",raw/1000.0,r.source,-50,150); } catch(EntryPointNotFoundException) {}
        Memory m;
        try {
            if(ADL2_Adapter_MemoryInfo2_Get(context,idx,out m)==0 && m.bytes>0 && m.bytes<=1099511627776L)
                r.totalBytes=m.bytes;
        } catch(EntryPointNotFoundException) {}
        try {
            if(ADL2_Adapter_DedicatedVRAMUsage_Get(context,idx,out raw)==0 && raw>=0 &&
               (!r.totalBytes.HasValue || (long)raw*1048576<=r.totalBytes.Value))
                Add(r,"Memory usage","MiB",raw,"ADL_WDDM",0,1048576);
        } catch(EntryPointNotFoundException) {}
        try {
            if(ADL2_Overdrive6_CurrentPower_Get(context,idx,0,out raw)==0)
                Add(r,"ASIC power","W",raw/256.0,"AMD_ADL_ASIC",0,2000);
        } catch(EntryPointNotFoundException) {}
        try {
            var f=new FanValue{size=16,speedType=2};
            if(ADL2_Overdrive5_FanSpeed_Get(context,idx,0,ref f)==0 && f.speedType==2)
                Add(r,"Fan tachometer","RPM",f.speed,"AMD_ADL_FAN",0,20000);
            f=new FanValue{size=16,speedType=1};
            if(ADL2_Overdrive5_FanSpeed_Get(context,idx,0,ref f)==0 && f.speedType==1)
                Add(r,"Fan speed","%",f.speed,"AMD_ADL_FAN",0,100);
        } catch(EntryPointNotFoundException) {}
        // OD7 fan mode is retained for diagnostics, never interpreted without proof.
        try {
            FanODN f;
            if(ADL2_OverdriveN_FanControl_Get(context,idx,out f)==0) {r.fanRaw=f.speed;r.fanRawMode=f.speedMode;}
        } catch(EntryPointNotFoundException) {}
        if(r.sensors.Count==0) throw new InvalidOperationException("ADL_NO_VALID_SENSOR");
        r.sourceUpdatedAt=DateTime.UtcNow.ToString("o");
        return r;
    }
    public static void Close() {
        try {if(context!=IntPtr.Zero) ADL2_Main_Control_Destroy(context);}
        finally {context=IntPtr.Zero;lock(allocations){foreach(var p in allocations) Marshal.FreeHGlobal(p);allocations.Clear();}}
    }
}
'@
}
function Get-CentralDarkRadeonSnapshot {
  if ($env:OS -ne 'Windows_NT') { throw 'RADEON_WINDOWS_REQUIRED' }
  [CentralDarkRadeonNative]::Read()
}
function Close-CentralDarkRadeon {
  if ('CentralDarkRadeonNative' -as [type]) { [CentralDarkRadeonNative]::Close() }
}
