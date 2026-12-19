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
    const store={authenticateDevice:()=>({owner_user_id:"user",device_name:"name"})};
    const fetchImpl=async(url,init={})=>{
      const u=new URL(url); calls.push({url:u,method:init.method,body:init.body});
      if(u.pathname.endsWith("/mcp_devices")) return Response.json([{id:"device"}]);
      if(init.method==="GET") return Response.json([
        {id:"rpc",request_session_id:"session"}, {id:"missing"}, {id:"legacy",request_session_id:null}]);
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
      const patches=calls.filter(x=>x.method==="PATCH");
      assert.equal(patches.length,1);
      assert.equal(patches[0].url.searchParams.get("id"),"eq.legacy");
      assert.equal(patches[0].url.searchParams.get("request_session_id"),"is.null");
      await fetch(`${base}/calls/rpc/result`,{method:"POST",headers:{"Content-Type":"application/json"},
        body:JSON.stringify({status:"completed",claim_id:"claim",result:{}})});
      const finish=calls.filter(x=>x.method==="PATCH").at(-1);
      assert.equal(finish.url.searchParams.get("request_session_id"),"is.null");
    } finally { await new Promise(resolve=>server.close(resolve)); }
  });
}
