// Opt-in local fixture only: PostgREST must share a network-isolated PostgreSQL.
import test from "node:test";
import assert from "node:assert/strict";
import {createHash,randomBytes} from "node:crypto";
import {mkdtempSync,writeFileSync} from "node:fs";
import {tmpdir} from "node:os";
import {join} from "node:path";

test("Gateway, PostgREST e PostgreSQL isolados: enqueue, claim, finish, result e negativas",
  {skip:process.env.CD_RPC_FIXTURE_ORIGIN!=="http://127.0.0.1:3000",timeout:30000},async()=>{
  const tmp=mkdtempSync(join(tmpdir(),"cd-postgrest-"));
  process.env.MCP_AUDIT_DIR=join(tmp,"audit");
  process.env.MCP_LOG_DIR=join(tmp,"logs");
  process.env.HUB_SUPABASE_URL="https://supabase.centralldark.com";
  process.env.HUB_SUPABASE_PUBLISHABLE_KEY="sb_publishable_fixture";
  process.env.HUB_SUPABASE_SERVICE_ROLE_KEY="fixture-service";
  const user="00000000-0000-4000-8000-000000000001";
  const boundSession="00000000-0000-4000-8000-000000000011";
  const callerSession="00000000-0000-4000-8000-000000000012";
  const expiredSession="00000000-0000-4000-8000-000000000013";
  const target=process.env.CD_RPC_TEST_TARGET||"src";
  assert.ok(["src","dist"].includes(target));
  const device=process.env.CD_RPC_TEST_DEVICE||(target==="src"?"00000000-0000-4000-8000-000000000101":"00000000-0000-4000-8000-000000000102");
  const deviceName=process.env.CD_RPC_TEST_DEVICE_NAME||(target==="src"?"fixture-existing":"fixture-second");
  assert.match(device,/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/);
  assert.match(deviceName,/^fixture-[a-z-]+$/);
  const token=randomBytes(32).toString("hex");
  const registryPath=join(tmp,"registry.json");
  writeFileSync(registryPath,JSON.stringify({version:1,devices:[{
    device_id:device,owner_user_id:user,device_name:deviceName,surface:"remote",
    token_hash:createHash("sha256").update(token).digest("hex"),
    token_expires_at:new Date(Date.now()+3600000).toISOString(),
    last_heartbeat:new Date().toISOString(),capabilities:{}
  }]}));
  const realFetch=globalThis.fetch;
  globalThis.fetch=async(input,options={})=>{
    const url=new URL(input);
    if(url.origin!=="https://supabase.centralldark.com") return realFetch(input,options);
    const headers=new Headers(options.headers);
    headers.delete("apikey");headers.delete("authorization");
    return realFetch("http://127.0.0.1:3000"+url.pathname.replace(/^\/rest\/v1/,"")+url.search,{...options,headers});
  };
  await import(`../${target}/tools/core/mcp-admin.js`);
  const {casaPrivateTools}=await import(`../${target}/tools/casa/casa-private.js`);
  const {createDevicePairingStore,createDevicePairingRouter}=await import(`../${target}/device-pairing.js`);
  const {default:express}=await import("express");
  const store=createDevicePairingStore({registryPath});
  const app=express();app.use(express.json());app.use("/device",createDevicePairingRouter({store}));
  const server=app.listen(0,"127.0.0.1");await new Promise(r=>server.once("listening",r));
  const admin={admin:true,oauthScope:"admin mcp",callerUser:user,correlationId:"fixture",
    authProvenance:"verified_oauth_admin",account:{user_id:user,role:"admin",session_id:callerSession},
    listOwnedDevices:()=>store.listDevices()};
  const invoke=async(name,input,ctx=admin)=>JSON.parse((await casaPrivateTools.find(t=>t.name===name).handler(input,ctx)).content[0].text);
  const request={device_id:device,tool_name:"list_processes",arguments:{}};
  try {
    assert.equal((await invoke("centraldark_device_call",{...request,tool_name:"start_process"})).ok,false);
    assert.equal((await invoke("centraldark_device_call",{...request,arguments:{command:"node --version"}})).status,"DEVICE_RPC_GRANT_INVALID");
    const other="00000000-0000-4000-8000-000000000002";
    const foreignAccount=await invoke("centraldark_device_call",request,
      {...admin,callerUser:other,account:{...admin.account,user_id:other}});
    assert.equal(foreignAccount.ok,false);
    const expired=await invoke("centraldark_device_call",request,{...admin,account:{...admin.account,session_id:expiredSession}});
    assert.equal(expired.status,"DEVICE_RPC_ENQUEUE_REJECTED");
    const enqueued=await invoke("centraldark_device_call",request);
    assert.equal(enqueued.status,"pending");
    const base=`http://127.0.0.1:${server.address().port}/device`;
    assert.equal((await fetch(base+"/calls/pending")).status,401);
    const poll=async()=>fetch(base+"/calls/pending",{headers:{Authorization:"Bearer "+token}});
    const claimed=await (await poll()).json();
    assert.equal(claimed.calls.length,1);assert.equal(claimed.calls[0].id,enqueued.call_id);
    assert.equal((await (await poll()).json()).calls.length,0);
    const finish=async claimId=>fetch(`${base}/calls/${enqueued.call_id}/result`,{method:"POST",
      headers:{Authorization:"Bearer "+token,"Content-Type":"application/json"},
      body:JSON.stringify({status:"completed",claim_id:claimId,result:{fixture:true}})});
    assert.equal((await finish("00000000-0000-4000-8000-000000000099")).status,409);
    assert.equal((await finish(claimed.calls[0].claim_id)).status,200);
    assert.equal((await finish(claimed.calls[0].claim_id)).status,409);
    const result=await invoke("centraldark_device_call_result",{call_id:enqueued.call_id});
    assert.equal(result.status,"completed");assert.deepEqual(result.result,{fixture:true});
    const foreign=await invoke("centraldark_device_call_result",{call_id:enqueued.call_id},
      {...admin,account:{...admin.account,session_id:boundSession}});
    assert.notEqual(foreign.status,"completed");
    const revoke=await realFetch("http://127.0.0.1:3000/rpc/mcp_commander_revoke",{
      method:"POST",headers:{"Content-Type":"application/json"},
      body:JSON.stringify({p_user:user,p_session:callerSession,p_device:device})});
    assert.equal(revoke.status,200);assert.equal(await revoke.json(),true);
    assert.equal((await invoke("centraldark_device_call",request)).status,"DEVICE_RPC_GRANT_INVALID");
  } finally {globalThis.fetch=realFetch;await new Promise(r=>server.close(r));}
});
