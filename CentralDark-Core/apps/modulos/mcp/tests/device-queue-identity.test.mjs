import {randomBytes} from "node:crypto";
import test from "node:test";
import assert from "node:assert/strict";
import express from "express";
import { createDevicePairingRouter as sourceRouter } from "../src/device-pairing.js";
import { createDevicePairingRouter as distRouter } from "../dist/device-pairing.js";

process.env.HUB_SUPABASE_URL="https://supabase.centralldark.com";
process.env.HUB_SUPABASE_PUBLISHABLE_KEY="sb_publishable_test";
process.env.HUB_SUPABASE_SERVICE_ROLE_KEY="fixture-service-key";

for (const [label, createDevicePairingRouter] of [["src",sourceRouter],["dist",distRouter]]) {
for (const rows of [[{id:"first"},{id:"second"}],[],[{id:"only"}]]) {
  test(`${label}: claim exige mapeamento único (${rows.length} linhas)`,async()=>{
    const seen=[];
    const fixtureToken=randomBytes(32).toString("hex");
    const paired={device_id:"fixture-id",owner_user_id:"fixture-owner",device_name:"fixture-name"};
    const store={authenticateDevice:token=>token===fixtureToken ? paired : null,listDevices:()=>[paired]};
    const fetchImpl=async(url,init={})=>{
      seen.push({url:new URL(url),method:init.method,body:init.body});
      if (new URL(url).pathname.endsWith("/mcp_devices"))
        return Response.json(rows.map(r=>({...r,user_id:"fixture-owner",bound_session_id:null,revoked_at:null})));
      if (init.method==="GET") return Response.json([{id:"call-1",tool_name:"list_processes",request_session_id:null}]);
      return Response.json({call_id:"call-1",device_id:"only",tool_name:"list_processes",
        claim_id:"00000000-0000-4000-8000-000000000001"});
    };
    const app=express();
    app.use(express.json());
    app.use("/device",createDevicePairingRouter({store,fetchImpl}));
    const server=app.listen(0,"127.0.0.1");
    await new Promise(resolve=>server.once("listening",resolve));
    try {
      const base=`http://127.0.0.1:${server.address().port}/device`;
      const response=await fetch(`${base}/calls/pending`,{headers:{Authorization:"Bearer "+fixtureToken}});
      const body=await response.json();
      assert.equal(response.status,200);
      assert.equal(body.calls.length,rows.length===1?1:0);
      assert.equal(seen[0].url.searchParams.get("user_id"),"eq.fixture-owner");
      assert.equal(seen[0].url.searchParams.get("device_name"),"eq.fixture-name");
      assert.equal(seen[0].url.searchParams.get("limit"),"2");
      assert.equal(seen.filter(x=>x.method==="POST").length,rows.length===1?1:0);
      if (rows.length!==1) {
        const result=await fetch(`${base}/calls/call-1/result`,{method:"POST",
          headers:{Authorization:"Bearer "+fixtureToken,"Content-Type":"application/json"},
          body:JSON.stringify({status:"completed",claim_id:"claim-1",result:{}})});
        assert.equal(result.status,404);
        assert.equal(seen.filter(x=>x.method==="POST").length,0);
      }
    } finally { await new Promise(resolve=>server.close(resolve)); }
  });
}
}
