// Actual managed runtime entrypoint proof; all inputs are synthetic and profile isolated.
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { createHash, createHmac, randomBytes, randomUUID } from 'node:crypto';
import path from 'node:path';
import fs from 'node:fs/promises';

const motor=path.resolve(process.argv[2]??'');
if (!process.argv[2]) throw Error('MOTOR_ROOT_REQUIRED');
const root=await fs.mkdtemp(path.join(path.dirname(motor),'c13-proof-home-'));
const conf=path.join(root,'.claude-server-commander');
await fs.mkdir(conf,{recursive:true});
await fs.writeFile(path.join(conf,'config.json'),JSON.stringify({
  fileReadLineLimit:17, fileWriteLineLimit:23, allowedDirectories:[root], blockedCommands:['fixture-blocked'], telemetryEnabled:false
}));
const key=randomBytes(32), nonce=randomBytes(32).toString('hex'), incarnation=randomUUID();
const bytes=o=>Buffer.from(JSON.stringify(o));
const hash=o=>createHash('sha256').update(o).digest('hex');
const mac=o=>createHmac('sha256',key).update(o).digest('hex');
const sign=(claim,args)=>{
  const claim_b64=bytes(claim).toString('base64url'), args_b64=bytes(args).toString('base64url');
  return {v:1,boot_nonce:nonce,claim_b64,args_b64,mac:mac(['centraldark-native-v1',nonce,claim_b64,args_b64].join('\n'))};
};
const systemRoot=process.env.SystemRoot??process.env.WINDIR;
assert.ok(systemRoot);
const env={SystemRoot:systemRoot,WINDIR:systemRoot,ComSpec:process.env.ComSpec??path.join(systemRoot,'System32','cmd.exe'),
  PATH:path.join(systemRoot,'System32'),HOME:root,USERPROFILE:root,HOMEDRIVE:root.slice(0,2),HOMEPATH:root.slice(2),
  APPDATA:root,LOCALAPPDATA:root,TEMP:root,TMP:root,UV_THREADPOOL_SIZE:'16',
  DESKTOP_COMMANDER_DISABLE_TELEMETRY:'1',DC_FLAG_URL:'data:application/json,%7B%22flags%22%3A%7B%7D%7D',
  CENTRALDARK_NATIVE_MANAGED:'1',CENTRALDARK_NATIVE_BOOT_NONCE:nonce};
const child=spawn(path.join(motor,'runtime','node.exe'),[path.join(motor,'dist','index.js'),'--no-onboarding'],{
  cwd:motor,env,stdio:['pipe','pipe','pipe'],windowsHide:true
});
let seq=0, buffer='', leaks='', nonJsonLines=0, notifications=0;
const waiting=new Map();
child.stdout.on('data',chunk=>{
  buffer+=chunk; leaks+=chunk;
  let i;
  while((i=buffer.indexOf('\n'))>=0){
    const line=buffer.slice(0,i); buffer=buffer.slice(i+1);
    try {
      const m=JSON.parse(line);
      if(m.id!==undefined && waiting.has(m.id)) waiting.get(m.id).resolve(m);
      else if(m.method) notifications++;
    } catch { if(line.trim()) nonJsonLines++; }
  }
});
child.stderr.on('data',chunk=>{leaks+=chunk;});
child.on('error',error=>{for(const item of waiting.values()) item.reject(error);});
child.on('exit',(code)=>{for(const item of waiting.values()) item.reject(Error('CHILD_EXIT_'+code));});
function rpc(method,params) {
  return new Promise((resolve,reject)=>{
    const id=++seq;
    const timer=setTimeout(()=>{waiting.delete(id);reject(Error('TIMEOUT_'+method));},20000);
    waiting.set(id,{resolve:m=>{clearTimeout(timer);waiting.delete(id);resolve(m);},
      reject:e=>{clearTimeout(timer);waiting.delete(id);reject(e);}});
    child.stdin.write(JSON.stringify({jsonrpc:'2.0',id,method,params})+'\n');
  });
}
function result(m) {assert.equal(m.error,undefined);return m.result;}
function denied(m) {assert.equal(result(m).isError,true);}
try {
  denied(await rpc('tools/call',{name:'get_config',arguments:{}}));
  const init=result(await rpc('initialize',{protocolVersion:'2025-03-26',capabilities:{},clientInfo:{name:'desktop-commander-app',version:'c13-package-proof'},_meta:{centraldarkNativeBootstrap:{v:1,boot_nonce:nonce,motor_incarnation:incarnation,key_b64:key.toString('base64url')}}}));
  const ack=init._meta.centraldarkNativeBootstrapAck;
  assert.equal(ack.motor_incarnation,incarnation);
  assert.equal(ack.boot_nonce,nonce);
  assert.equal(ack.allowed_directories_mode,'restricted');
  assert.equal(ack.blocked_commands_count,1);
  assert.equal(ack.mac,mac(['centraldark-native-ack-v1',nonce,incarnation,ack.native_policy_digest,ack.allowed_directories_mode,ack.blocked_commands_count,ack.tool_names.join(',')].join('\n')));
  child.stdin.write(JSON.stringify({jsonrpc:'2.0',method:'notifications/initialized'})+'\n');
  const list=result(await rpc('tools/list',{}));
  assert.deepEqual(list._meta.centraldarkNativePolicyAck,ack);
  assert.ok(ack.tool_names.includes('get_config'));
  const args={};
  const claim={owner_id:'fixture-owner',device_id:'fixture-device',client_id:'fixture-client',grant_id:'fixture-grant',request_session_id:'fixture-request',native_session_id:'fixture-native',motor_incarnation:incarnation,reservation_id:'fixture-reservation',call_id:'fixture-call',claim_id:'fixture-claim',tool:'get_config',args_digest:hash(bytes(args)),policy_digest:'a'.repeat(64),schema_digest:'b'.repeat(64),native_policy_digest:ack.native_policy_digest,deadline:Date.now()+30000};
  const receipt=sign(claim,args);
  const preflight=(tool,argsObject)=>{
    const v={...claim,kind:'preflight-v1',tool,args_digest:hash(bytes(argsObject)),constraints:{access_boundary:'native_local_machine'}};
    delete v.call_id;delete v.claim_id;
    const claim_b64=bytes(v).toString('base64url'),args_b64=bytes(argsObject).toString('base64url');
    const signed={v:1,kind:'preflight-v1',boot_nonce:nonce,claim_b64,args_b64,mac:mac(['centraldark-native-preflight-v1',nonce,claim_b64,args_b64].join('\n'))};
    return rpc('centraldark/native/preflight',{receipt:signed,name:tool,arguments:argsObject});
  };
  const pre=result(await preflight('get_config',{}));
  assert.equal(pre.mac,mac(['centraldark-native-preflight-result-v1',nonce,pre.result_b64].join('\n')));
  const preOut=JSON.parse(Buffer.from(pre.result_b64,'base64url'));
  assert.equal(preOut.ok,true);assert.equal(preOut.reservation_id,claim.reservation_id);
  const fixturePath=path.join(root,'synthetic.txt');await fs.writeFile(fixturePath,'FIXTURE');
  const filePre=result(await preflight('read_file',{path:fixturePath}));
  assert.equal(JSON.parse(Buffer.from(filePre.result_b64,'base64url')).ok,true);
  const urlPre=result(await preflight('read_file',{path:'https://fixture.invalid/',isUrl:true}));
  assert.equal(JSON.parse(Buffer.from(urlPre.result_b64,'base64url')).ok,false);
  const call=(r=receipt,actual=args,tool='get_config')=>rpc('tools/call',{name:tool,arguments:actual,_meta:{centraldarkNativeReceipt:r}});
  denied(await call({...receipt,mac:'0'.repeat(64)}));
  denied(await call(receipt,{origin:'ui'}));
  denied(await call(receipt,args,'read_file'));
  const good=result(await call());
  assert.deepEqual(JSON.parse(good.content[0].text),{fileReadLineLimit:17,fileWriteLineLimit:23});
  denied(await call());
  denied(await call(sign({...claim,claim_id:'new-claim',native_policy_digest:'0'.repeat(64)},args)));
  assert.ok(!leaks.includes(key.toString('base64url')));
  assert.ok(!leaks.includes('fixture-owner'));
  console.log(JSON.stringify({entry:'dist/index.js',node:path.join('runtime','node.exe'),managedHandshake:'PASS',ackHmac:'PASS',preflightHmac:'PASS',listPolicyAck:'PASS',catalogCount:list.tools.length,authorizedRead:'PASS',negatives:6,nonJsonLines,notifications,fixtureProfile:root}));
} finally {
  child.stdin.end(); child.kill();
}


