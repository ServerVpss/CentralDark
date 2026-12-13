import { describe, expect, it } from 'vitest'
import { createTelemetrySampler, gpuFromFeed, parseLinux, parseRadeonFeed, parseWindowsInventory } from './infrastructure-telemetry'
const now=Date.parse('2026-12-06T22:00:00Z')
const feed=(at:number,value=37)=>'window.CENTRALDARK_AFTERBURNER_LIVE='+JSON.stringify({schema:'centraldark.afterburner.v1',origin:'CASA_SEGREDO',source:'MAHMSharedMemory',sourceUpdatedAt:new Date(at).toISOString(),sensors:[{name:'GPU usage',value}]})+';'
const sample='host\tvmi3790535\ntime\t2026-12-06T22:00:00Z\nmem\t1000\t500\ndisk\t2000\t100\ncpu\t12.2\nswarm\t1\nservice\tcentraldark_centraldark-agent|0/1\nservice\tother|2/2\n'
describe('native infrastructure telemetry',()=>{
  it('accepts fresh measured GPU',()=>expect(gpuFromFeed(feed(now-5000),now).utilization).toBe(37))
  it('withholds expired sensor value',()=>{const m=gpuFromFeed(feed(now-60000),now);expect(m.state).toBe('stale');expect(m.utilization).toBeUndefined()})
  it('rejects future or malformed GPU',()=>{expect(gpuFromFeed(feed(now+60000),now).state).toBe('unknown');expect(gpuFromFeed('bad',now).state).toBe('unknown')})
  it('does not turn invalid utilization into zero',()=>expect(gpuFromFeed(feed(now,130),now).state).toBe('unknown'))
  it('parses capacities and measured utilization',()=>{const m=parseLinux(sample,'vmi3790535');expect(m.ram).toEqual({used:500,total:1000});expect(m.cpu).toBe(12.2)})
  it('distinguishes host response from Hermes failed replicas',()=>{const m=parseLinux(sample);expect(m.state).toBe('ok');expect(m.hermes).toEqual({running:0,desired:1});expect(m.swarm).toEqual({running:2,desired:3})})
  it('rejects wrong host',()=>expect(()=>parseLinux(sample,'other')).toThrow('IDENTITY'))
  it('rejects impossible capacity',()=>expect(()=>parseLinux(sample.replace('mem\t1000\t500','mem\t1000\t1500'))).toThrow('INVALID_METRICS'))
  it('leaves missing CPU and Docker unknown',()=>{const m=parseLinux(sample.split('cpu\t')[0]);expect(m.cpu).toBeUndefined();expect(m.swarm).toBeUndefined()})
})

const native=(patch:Record<string,unknown>={})=>({schema:'centraldark.radeon.v1',origin:'CASA_SEGREDO',source:'AMD_ADL_Overdrive7',name:'Radeon RX 580 Series',physicalAdapters:1,duplicateIndices:3,totalBytes:8589934592,sourceUpdatedAt:new Date(now).toISOString(),sensors:[{name:'GPU usage',unit:'%',value:0,source:'AMD_ADL_Overdrive7'},{name:'GPU temperature',unit:'C',value:45,source:'AMD_ADL_Overdrive7'},{name:'Memory usage',unit:'MiB',value:2194,source:'ADL_WDDM'}],...patch})
describe('native Radeon feed',()=>{
  it('keeps legitimate zero and dedicated VRAM',()=>{const f=parseRadeonFeed(JSON.stringify(native()),now);expect(f.state).toBe('live');expect(f.sensors[0].value).toBe(0);expect(f.totalBytes).toBe(8589934592)})
  it('withholds stale values',()=>{const f=parseRadeonFeed(JSON.stringify(native({sourceUpdatedAt:new Date(now-31000).toISOString()})),now);expect(f.state).toBe('stale');expect(f.sensors).toEqual([]);expect(f.totalBytes).toBeUndefined()})
  it('rejects ambiguous physical GPUs and future samples',()=>{expect(parseRadeonFeed(JSON.stringify(native({physicalAdapters:2})),now).state).toBe('unknown');expect(parseRadeonFeed(JSON.stringify(native({sourceUpdatedAt:new Date(now+60000).toISOString()})),now).state).toBe('unknown')})
  it('rejects duplicated sensor, preserves independent readings',()=>{const f=native();f.sensors.push(f.sensors[0]);expect(parseRadeonFeed(JSON.stringify(f),now).sensors.map(s=>s.name)).toEqual(['GPU temperature','Memory usage'])})
  it('rejects wrong units, provenance and impossible capacity individually',()=>{const f=native();f.sensors[0].unit='W';f.sensors[2].value=9000;expect(parseRadeonFeed(JSON.stringify(f),now).sensors.map(s=>s.name)).toEqual(['GPU temperature']);f.sensors[1].source='UNKNOWN';expect(parseRadeonFeed(JSON.stringify(f),now).state).toBe('unknown')})
  it('rejects invalid schema and malformed JSON',()=>{expect(parseRadeonFeed(JSON.stringify(native({origin:'VPS'})),now).state).toBe('unknown');expect(parseRadeonFeed('{bad',now).state).toBe('unknown')})
})

describe('portable Windows inventory',()=>{
  const at=new Date(now).toISOString(),luid='luid_0x00000000_0x00012345',other='luid_0x00000000_0x00054321'
  const j={observedAt:at,disks:[{DeviceID:'C:',Size:1000,FreeSpace:100},{DeviceID:'D:',Size:500,FreeSpace:250}],physical:[{Index:0,Model:'SSD',Size:1500},{Index:0,Model:'SSD duplicate',Size:1500}],gpu:[{Name:'Intel Graphics',PNPDeviceID:'PCI\\VEN_8086&DEV_1234',DriverVersion:'1'}],dxgi:[{Name:'Intel Graphics',VendorId:0x8086,Luid:luid,TotalBytes:1073741824}],mem:[{Name:luid+'_phys_0',DedicatedUsage:1048576},{Name:other+'_phys_0',DedicatedUsage:999}],engines:[{key:luid+'_phys_0_eng_0',value:25},{key:luid+'_phys_0_eng_1',value:75},{key:other+'_phys_0_eng_0',value:100}]}
  it('counts physical disks independently from volumes',()=>{const r=parseWindowsInventory(j,now,true);expect(r.physicalDisks).toHaveLength(1);expect(r.disks).toHaveLength(2);expect(r.graphicsAdapters?.[0].vendor).toBe('Intel')})
  it('matches WDDM identity and busiest engine, never sums engines or unrelated LUIDs',()=>{const g=parseWindowsInventory(j,now,true).gpuReadings?.[0];expect(g?.utilization).toBe(75);expect(g?.sensors?.find(x=>x.name==='Memory usage')?.value).toBe(1)})
  it('rejects ambiguous linked physical nodes',()=>{const r=parseWindowsInventory({...j,engines:[...j.engines,{key:luid+'_phys_1_eng_0',value:20}]},now,true);expect(r.gpuReadings?.[0].state).toBe('unknown')})
  it('does not invent unavailable hardware or stale GPU samples',()=>{const r=parseWindowsInventory({observedAt:at},now,true);expect(r.disks).toBeUndefined();expect(r.physicalDisks).toBeUndefined();expect(parseWindowsInventory(j,now+31000,true).gpuReadings).toBeUndefined()})
  it('handles more than one actual GPU without combining identities',()=>{const r=parseWindowsInventory({...j,dxgi:[...j.dxgi,{Name:'NVIDIA GPU',VendorId:0x10de,Luid:other,TotalBytes:2147483648}]},now,true);expect(r.gpuReadings?.map(g=>g.utilization)).toEqual([75,100])})
  it('binds native Radeon samples to the local host',()=>{const f=native({origin:'LOCAL_DEVICE',host:'NOTEBOOK'});expect(parseRadeonFeed(JSON.stringify(f),now,'notebook').state).toBe('live');expect(parseRadeonFeed(JSON.stringify(f),now,'another').state).toBe('unknown');expect(parseRadeonFeed(JSON.stringify(native()),now,'NOTEBOOK').state).toBe('unknown')})
})

describe('Linux local inventory and listening sockets',()=>{
  const extra='os_name\topenKylin 3.0\nkernel\t6.6.114.1-microsoft-standard-WSL2\ncpu_model\tIntel CPU\naddresses\t1\naddress\teth0\t172.20.1.2/20\naddress\teth0\t2001:db8::2/64\naddress\teth0\t172.20.1.2/20\naddress\tbad iface\t1.2.3.4/24\naddress\teth0\t1.2.3.4/99\ntcp_listen\t1\ntcp_port\t443\ntcp_port\t22\ntcp_port\t443\ntcp_port\t65536\nudp_bound\t1\ncontainer_inventory\t1\ncontainer\tcentraldark_centraldark-agent.1.abc|running\ncontainer\tcentraldark-hermes-8643-bridge|running\ncontainer\tother|restarting\n'
  it('detects OS and deduplicates validated addresses and local ports',()=>{
    const m=parseLinux(sample+extra);expect(m.osName).toBe('openKylin 3.0');expect(m.osRelease).toBe('6.6.114.1-microsoft-standard-WSL2');expect(m.addresses).toEqual([{interface:'eth0',cidr:'172.20.1.2/20'},{interface:'eth0',cidr:'2001:db8::2/64'}]);expect(m.tcpListeningPorts).toEqual([22,443]);expect(m.udpBoundPorts).toEqual([])
  })
  it('keeps missing optional probes unknown instead of an empty successful measurement',()=>{
    const m=parseLinux(sample);expect(m.addresses).toBeUndefined();expect(m.tcpListeningPorts).toBeUndefined();expect(m.containerInventory).toBeUndefined()
  })
  it('separates Swarm desired state from actual named Docker containers',()=>{
    const m=parseLinux(sample+extra);expect(m.hermes).toEqual({running:0,desired:1});expect(m.hermesRunningContainers?.map(c=>c.name)).toEqual(['centraldark_centraldark-agent.1.abc']);expect(m.containerInventory?.length).toBe(3);expect(m.serviceInventory?.length).toBe(2)
  })
  it('does not expose a provider OS label with control characters',()=>{
    expect(parseWindowsInventory({osName:'Windows 11 Pro'},now).osName).toBe('Windows 11 Pro');expect(parseWindowsInventory({osName:'bad\u0000name'},now).osName).toBeUndefined()
  })
})


describe('independent infrastructure snapshots',()=>{
  const host=(at:number)=>({...parseLinux(sample),observedAt:new Date(at).toISOString()})
  const settle=async()=>{for(let i=0;i<8;i++)await Promise.resolve()}
  it('does not block Casa while a remote host is pending, and deduplicates',async()=>{
    let t=now,release!:(v:ReturnType<typeof host>)=>void,calls=0
    const get=createTelemetrySampler(()=>t,()=>t)
    const slow=()=>{calls++;return new Promise<ReturnType<typeof host>>(r=>{release=r})}
    expect(get('contabo',60000,slow).state).toBe('unavailable')
    expect(get('casa',4500,async()=>host(t)).state).toBe('unavailable')
    await settle()
    expect(get('casa',4500,async()=>host(t)).state).toBe('ok')
    expect(get('contabo',60000,slow).state).toBe('unavailable')
    expect(calls).toBe(1)
    t+=321;release(host(t));await settle()
    expect(get('contabo',60000,slow).collectionMs).toBe(321)
  })
  it('keeps measured timestamp on failure and retries before normal interval',async()=>{
    let t=now,calls=0
    const get=createTelemetrySampler(()=>t,()=>t)
    const probe=async()=>{calls++;if(calls===2)throw Error('TIMEOUT');return host(t)}
    get('forja',30000,probe);await settle()
    t+=30000;expect(get('forja',30000,probe).state).toBe('ok');await settle()
    const old=get('forja',30000,probe)
    expect(old.state).toBe('stale');expect(old.observedAt).toBe(new Date(now).toISOString())
    expect(old.reason).toContain('Tempo limite')
    t+=9999;get('forja',30000,probe);expect(calls).toBe(2)
    t+=1;get('forja',30000,probe);await settle()
    expect(get('forja',30000,probe).state).toBe('ok');expect(calls).toBe(3)
  })
})
