import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

process.env.HUB_SUPABASE_URL="https://supabase.centralldark.com";
process.env.HUB_SUPABASE_PUBLISHABLE_KEY="sb_publishable_test";
process.env.HUB_SUPABASE_SERVICE_ROLE_KEY="fixture-service-key";

for (const target of ["src","dist"]) {
  const {createDevicePairingRouter}=await import(`../${target}/device-pairing.js`);
  const {default:express}=await import("express");
  for (const [label,paired,rows,expected] of [
    ["UUID e conta idênticos",[{device_id:"pair",owner_user_id:"owner",device_name:"name"}],
      [{id:"pair",bound_session_id:"session",revoked_at:null,grant_expires_at:"2099-01-01T00:00:00Z"}],1],
    ["nome igual não vincula UUID diferente",[{device_id:"pair",owner_user_id:"owner",device_name:"name"}],
      [{id:"different",bound_session_id:"session",revoked_at:null,grant_expires_at:"2099-01-01T00:00:00Z"}],0],
    ["grant revogado",[{device_id:"pair",owner_user_id:"owner",device_name:"name"}],
      [{id:"pair",bound_session_id:"session",revoked_at:"2026-01-01T00:00:00Z",grant_expires_at:"2099-01-01T00:00:00Z"}],0],
    ["grant expirado",[{device_id:"pair",owner_user_id:"owner",device_name:"name"}],
      [{id:"pair",bound_session_id:"session",revoked_at:null,grant_expires_at:"2000-01-01T00:00:00Z"}],0],
    ["grant sem prazo",[{device_id:"pair",owner_user_id:"owner",device_name:"name"}],
      [{id:"pair",bound_session_id:"session",revoked_at:null,grant_expires_at:null}],0],
    ["conta do banco divergente",[{device_id:"pair",owner_user_id:"owner",device_name:"name"}],
      [{id:"pair",user_id:"other",bound_session_id:"session",revoked_at:null,grant_expires_at:"2099-01-01T00:00:00Z"}],0],
    ["colisão local de nome",[{device_id:"pair",owner_user_id:"owner",device_name:"name"},
      {device_id:"other",owner_user_id:"owner",device_name:"name"}],
      [{id:"pair",bound_session_id:"session",revoked_at:null,grant_expires_at:"2099-01-01T00:00:00Z"}],0],
  ]) {
    test(`${target}: ${label}`,async()=>{
      const seen=[];
      const store={authenticateDevice:token=>token==="token"?paired[0]:null,listDevices:()=>paired};
      const fetchImpl=async(url,init={})=>{
        const u=new URL(url);seen.push({url:u,method:init.method});
        if(u.pathname.endsWith("/mcp_devices")) return Response.json(rows.map(r=>({user_id:"owner",...r})));
        if(init.method==="GET") return Response.json(u.searchParams.get("request_session_id")==="not.is.null"?
          [{id:"00000000-0000-4000-8000-000000000002",tool_name:"list_processes"}]:[]);
        return Response.json({call_id:"00000000-0000-4000-8000-000000000002",device_id:"pair",
          tool_name:"list_processes",claim_id:"00000000-0000-4000-8000-000000000003"});
      };
      const app=express();app.use("/device",createDevicePairingRouter({store,fetchImpl}));
      const server=app.listen(0,"127.0.0.1");
      await new Promise(resolve=>server.once("listening",resolve));
      try {
        const url=`http://127.0.0.1:${server.address().port}/device/calls/pending`;
        assert.equal((await fetch(url)).status,401);
        const out=await (await fetch(url,{headers:{Authorization:"Bearer token"}})).json();
        assert.equal(out.calls.length,expected);
        assert.equal(seen.filter(x=>x.method==="POST").length,expected);
      } finally {await new Promise(resolve=>server.close(resolve));}
    });
  }
  test(`${target}: token pareado real e revogação controlam acesso ao UUID do grant`,async()=>{
    const {createDevicePairingStore}=await import(`../${target}/device-pairing.js`);
    const home=mkdtempSync(join(tmpdir(),"device-grant-test-"));
    const store=createDevicePairingStore({registryPath:join(home,"registry.json")});
    const pair=store.start({deviceName:"fixture"});
    const nonce=store.pendingConsent(pair.pairId).nonce;
    assert.equal(store.approveWeb({pairId:pair.pairId,code:pair.code,nonce,ownerUserId:"owner"}).ok,true);
    const auth=store.status({pairId:pair.pairId,pairSecret:pair.pairSecret});
    let claims=0;
    const fetchImpl=async(url,init={})=>{
      if(new URL(url).pathname.endsWith("/mcp_devices"))
        return Response.json([{id:auth.device_id,user_id:"owner",bound_session_id:"session",
          revoked_at:null,grant_expires_at:"2099-01-01T00:00:00Z"}]);
      if(init.method==="GET") return Response.json(new URL(url).searchParams.get("request_session_id")==="not.is.null"?
        [{id:"00000000-0000-4000-8000-000000000002",tool_name:"list_processes"}]:[]);
      claims++; return Response.json({call_id:"00000000-0000-4000-8000-000000000002",device_id:auth.device_id,
        tool_name:"list_processes",claim_id:"00000000-0000-4000-8000-000000000003"});
    };
    const app=express();app.use("/device",createDevicePairingRouter({store,fetchImpl}));
    const server=app.listen(0,"127.0.0.1");
    await new Promise(resolve=>server.once("listening",resolve));
    try {
      const url=`http://127.0.0.1:${server.address().port}/device/calls/pending`;
      assert.equal((await fetch(url,{headers:{Authorization:"Bearer invalid"}})).status,401);
      assert.equal((await (await fetch(url,{headers:{Authorization:"Bearer "+auth.token}})).json()).calls.length,1);
      assert.equal(store.revokeSelf({token:auth.token,deviceId:auth.device_id}).ok,true);
      assert.equal((await fetch(url,{headers:{Authorization:"Bearer "+auth.token}})).status,401);
      assert.equal(claims,1);
    } finally {await new Promise(resolve=>server.close(resolve));}
  });
}
