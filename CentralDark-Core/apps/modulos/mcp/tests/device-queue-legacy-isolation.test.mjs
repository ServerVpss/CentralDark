import test from "node:test";
import assert from "node:assert/strict";

process.env.HUB_SUPABASE_URL="https://supabase.centralldark.com";
process.env.HUB_SUPABASE_PUBLISHABLE_KEY="sb_publishable_test";
process.env.HUB_SUPABASE_SERVICE_ROLE_KEY="fixture-service-key";

for (const target of ["src","dist"]) {
  const {createDevicePairingRouter}=await import(`../${target}/device-pairing.js`);
  const {default:express}=await import("express");
  test(`${target}: fila legada não reivindica nem finaliza chamadas com sessão RPC`,async()=>{
    const calls=[];
    const paired={device_id:"pair",owner_user_id:"user",device_name:"name"};
    const store={authenticateDevice:()=>paired,listDevices:()=>[paired]};
    const fetchImpl=async(url,init={})=>{
      const u=new URL(url); calls.push({url:u,method:init.method,body:init.body});
      if(u.pathname.endsWith("/mcp_devices")) return Response.json([{id:"device",user_id:"user",bound_session_id:null,revoked_at:null}]);
      if(init.method==="GET") return Response.json([
        {id:"rpc",request_session_id:"session"}, {id:"missing"}, {id:"legacy",tool_name:"list_processes",request_session_id:null}]);
      if(init.method==="POST") return Response.json({call_id:"legacy",device_id:"device",tool_name:"list_processes",claim_id:"00000000-0000-4000-8000-000000000001"});
      return Response.json([{id:"legacy",status:"executing"}]);
    };
    const app=express(); app.use(express.json());
    app.use("/device",createDevicePairingRouter({store,fetchImpl}));
    const server=app.listen(0,"127.0.0.1");
    await new Promise(resolve=>server.once("listening",resolve));
    try {
      const base=`http://127.0.0.1:${server.address().port}/device`;
      const response=await fetch(`${base}/calls/pending`);
      assert.equal((await response.json()).calls.length,1);
      const get=calls.find(x=>x.method==="GET"&&x.url.pathname.endsWith("mcp_remote_calls"));
      assert.equal(get.url.searchParams.get("request_session_id"),"is.null");
      const claims=calls.filter(x=>x.method==="POST");
      assert.equal(claims.length,1);
      assert.equal(claims[0].url.pathname,"/rest/v1/rpc/mcp_commander_claim");
      assert.deepEqual(JSON.parse(claims[0].body),{p_user:"user",p_session:null,p_device:"device",p_call:"legacy"});
      await fetch(`${base}/calls/rpc/result`,{method:"POST",headers:{"Content-Type":"application/json"},
        body:JSON.stringify({status:"completed",claim_id:"claim",result:{}})});
      const finish=calls.filter(x=>x.method==="PATCH").at(-1);
      assert.equal(finish.url.searchParams.get("request_session_id"),"is.null");
    } finally { await new Promise(resolve=>server.close(resolve)); }
  });
  test(`${target}: esquema ausente falha fechado sem informar fila vazia`,async()=>{
    const calls=[];
    const paired={device_id:"pair",owner_user_id:"user",device_name:"name"};
    const store={authenticateDevice:()=>paired,listDevices:()=>[paired]};
    const fetchImpl=async(url,init={})=>{
      const u=new URL(url); calls.push({url:u,method:init.method});
      if(u.pathname.endsWith("/mcp_devices")) return Response.json([{id:"device",user_id:"user",bound_session_id:null,revoked_at:null}]);
      return Response.json({code:"42703"},{status:400});
    };
    const app=express(); app.use(express.json());
    app.use("/device",createDevicePairingRouter({store,fetchImpl}));
    const server=app.listen(0,"127.0.0.1");
    await new Promise(resolve=>server.once("listening",resolve));
    try {
      const base=`http://127.0.0.1:${server.address().port}/device`;
      const pending=await fetch(`${base}/calls/pending`);
      assert.equal(pending.status,502);
      assert.equal((await pending.json()).ok,false);
      const result=await fetch(`${base}/calls/legacy/result`,{method:"POST",
        headers:{"Content-Type":"application/json"},body:JSON.stringify({status:"completed",claim_id:"claim"})});
      assert.equal(result.status,502);
      assert.equal((await result.json()).ok,false);
    } finally {await new Promise(resolve=>server.close(resolve));}
  });
  for (const failAt of [1,2]) {
    test(`${target}: falha no claim ${failAt} preserva chamadas já reivindicadas`,async()=>{
      let claims=0;
      const paired={device_id:"pair",owner_user_id:"user",device_name:"name"};
      const store={authenticateDevice:()=>paired,listDevices:()=>[paired]};
      const fetchImpl=async(url,init={})=>{
        const u=new URL(url);
        if(u.pathname.endsWith("/mcp_devices")) return Response.json([{id:"device",user_id:"user",bound_session_id:null,revoked_at:null}]);
        if(init.method==="GET") return Response.json([{id:"one",tool_name:"list_processes",request_session_id:null},{id:"two",tool_name:"list_processes",request_session_id:null}]);
        claims++;
        if(claims===failAt) return Response.json({code:"42703"},{status:400});
        return Response.json({call_id:"one",device_id:"device",tool_name:"list_processes",claim_id:"00000000-0000-4000-8000-000000000001"});
      };
      const app=express(); app.use("/device",createDevicePairingRouter({store,fetchImpl}));
      const server=app.listen(0,"127.0.0.1");
      await new Promise(resolve=>server.once("listening",resolve));
      try {
        const r=await fetch(`http://127.0.0.1:${server.address().port}/device/calls/pending`);
        const body=await r.json();
        if(failAt===1) {assert.equal(r.status,502);assert.equal(body.ok,false);}
        else {assert.equal(r.status,200);assert.equal(body.ok,true);assert.equal(body.calls.length,1);assert.equal(body.warning,"remote_calls_claim_unavailable");}
      } finally {await new Promise(resolve=>server.close(resolve));}
    });
  }
}
