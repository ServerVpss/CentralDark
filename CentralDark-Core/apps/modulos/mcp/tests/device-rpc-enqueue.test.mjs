import test from "node:test";
import assert from "node:assert/strict";

await import("../src/tools/core/mcp-admin.js");
await import("../dist/tools/core/mcp-admin.js");
const user="00000000-0000-4000-8000-000000000001";
const device="00000000-0000-4000-8000-000000000002";
const session="00000000-0000-4000-8000-000000000003";
const call="00000000-0000-4000-8000-000000000004";
const args={base:"https://example.invalid",key:"fixture",userId:user,sessionId:session,
  deviceId:device,pairedDeviceId:device,arguments:{},now:()=>Date.parse("2026-01-01T00:00:00Z")};
const grant={id:device,user_id:user,bound_session_id:session,revoked_at:null,
  grant_expires_at:"2026-01-01T01:00:00Z",allowed_tools:["list_processes"]};
for(const target of ["src","dist"]) {
  const {enqueueCommanderRead}=await import(`../${target}/tools/casa/casa-private.js`);
  test(`${target}: RPC exige grant existente e envia somente list_processes`,async()=>{
    const seen=[];
    const fetchImpl=async(url,opts)=>{
      seen.push({url,opts});
      return seen.length===1?Response.json([grant]):Response.json(call);
    };
    const out=await enqueueCommanderRead({...args,fetchImpl});
    assert.equal(out.status,"pending");assert.equal(out.call_id,call);
    assert.equal(new URL(seen[1].url).pathname,"/rest/v1/rpc/mcp_commander_enqueue");
    const body=JSON.parse(seen[1].opts.body);
    assert.equal(body.p_user,user);assert.equal(body.p_session,session);assert.equal(body.p_device,device);
    assert.equal(body.p_tool,"list_processes");assert.deepEqual(body.p_args,{});
  });
  test(`${target}: recusa conta, sessão, dispositivo, grant e argumentos inválidos sem enfileirar`,async()=>{
    for (const [extra,row] of [
      [{pairedDeviceId:"00000000-0000-4000-8000-000000000099"},grant],
      [{sessionId:"invalid"},grant],[{arguments:{command:"node --version"}},grant],
      [{},{...grant,user_id:"other"}],[{},{...grant,allowed_tools:["list_directory"]}],
      [{},{...grant,revoked_at:"2020-01-01"}],[{},{...grant,grant_expires_at:"2000-01-01"}],
    ]) {
      let n=0;
      const out=await enqueueCommanderRead({...args,...extra,fetchImpl:async()=>{n++;return Response.json([row]);}});
      assert.equal(out.ok,false);assert.ok(n<=1);
    }
  });
  test(`${target}: grant legado não cria grant nem chama RPC; erro não recai no legado`,async()=>{
    let n=0;
    const legacy=await enqueueCommanderRead({...args,fetchImpl:async()=>{n++;return Response.json([{...grant,bound_session_id:null}]);}});
    assert.equal(legacy,null);assert.equal(n,1);
    const denied=await enqueueCommanderRead({...args,fetchImpl:async()=>Response.json({},{status:403})});
    assert.equal(denied.status,"DEVICE_RPC_GRANT_UNAVAILABLE");
  });
  test(`${target}: erro transitório de enqueue é indeterminado e nunca repetido`,async()=>{
    let n=0;
    const out=await enqueueCommanderRead({...args,fetchImpl:async()=>{
      n++;return n===1?Response.json([grant]):Response.json({},{status:503});
    }});
    assert.equal(out.status,"DEVICE_RPC_ENQUEUE_UNCONFIRMED");
    assert.equal(n,2);
  });
}
