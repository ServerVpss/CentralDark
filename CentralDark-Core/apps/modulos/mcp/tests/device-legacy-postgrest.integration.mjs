import test from "node:test";
import assert from "node:assert/strict";
import {createHash,randomBytes} from "node:crypto";
import {mkdtempSync,writeFileSync} from "node:fs";
import {tmpdir} from "node:os";
import {join} from "node:path";

test("fila legada funciona com as permissões limitadas do contrato",
  {skip:process.env.CD_RPC_FIXTURE_ORIGIN!=="http://127.0.0.1:3000",timeout:30000},async()=>{
  const tmp=mkdtempSync(join(tmpdir(),"cd-legacy-postgrest-"));
  process.env.MCP_AUDIT_DIR=join(tmp,"audit");process.env.MCP_LOG_DIR=join(tmp,"logs");
  process.env.HUB_SUPABASE_URL="https://supabase.centralldark.com";
  process.env.HUB_SUPABASE_PUBLISHABLE_KEY="sb_publishable_fixture";
  process.env.HUB_SUPABASE_SERVICE_ROLE_KEY="fixture-service";
  const target=process.env.CD_RPC_TEST_TARGET||"src";
  assert.ok(["src","dist"].includes(target));
  const user="00000000-0000-4000-8000-000000000001";
  const session="00000000-0000-4000-8000-000000000012";
  const device=target==="src"?"00000000-0000-4000-8000-000000000103":"00000000-0000-4000-8000-000000000104";
  const name=target==="src"?"legacy-src":"legacy-dist",token=randomBytes(32).toString("hex");
  const registryPath=join(tmp,"registry.json");
  writeFileSync(registryPath,JSON.stringify({version:1,devices:[{
    device_id:device,owner_user_id:user,device_name:name,surface:"remote",
    token_hash:createHash("sha256").update(token).digest("hex"),
    token_expires_at:new Date(Date.now()+3600000).toISOString(),
    last_heartbeat:new Date().toISOString(),capabilities:{}
  }]}));
  const realFetch=globalThis.fetch;
  globalThis.fetch=async(input,options={})=>{
    const url=new URL(input);
    if(url.origin!=="https://supabase.centralldark.com") return realFetch(input,options);
    const headers=new Headers(options.headers);headers.delete("apikey");headers.delete("authorization");
    return realFetch("http://127.0.0.1:3000"+url.pathname.replace(/^\/rest\/v1/,"")+url.search,{...options,headers});
  };
  await import(`../${target}/tools/core/mcp-admin.js`);
  const {casaPrivateTools}=await import(`../${target}/tools/casa/casa-private.js`);
  const {createDevicePairingStore,createDevicePairingRouter}=await import(`../${target}/device-pairing.js`);
  const {default:express}=await import("express");
  const store=createDevicePairingStore({registryPath});
  const app=express();app.use(express.json());app.use("/device",createDevicePairingRouter({store}));
  const server=app.listen(0,"127.0.0.1");await new Promise(r=>server.once("listening",r));
  const ctx={admin:true,oauthScope:"admin mcp",callerUser:user,correlationId:"fixture",
    authProvenance:"verified_oauth_admin",account:{user_id:user,role:"admin",session_id:session},
    listOwnedDevices:()=>store.listDevices()};
  try {
    const handler=casaPrivateTools.find(t=>t.name==="centraldark_device_call").handler;
    const callPromise=handler({device_id:device,tool_name:"list_processes",arguments:{}},ctx);
    const base=`http://127.0.0.1:${server.address().port}/device`;
    let call;
    for(let i=0;i<30&&!call;i++) {
      const out=await (await fetch(base+"/calls/pending",{headers:{Authorization:"Bearer "+token}})).json();
      call=out.calls?.[0];
      if(!call) await new Promise(r=>setTimeout(r,100));
    }
    assert.ok(call);
    const finish=await fetch(`${base}/calls/${call.id}/result`,{method:"POST",
      headers:{Authorization:"Bearer "+token,"Content-Type":"application/json"},
      body:JSON.stringify({status:"completed",claim_id:call.claim_id,result:{fixture:true}})});
    assert.equal(finish.status,200);
    const result=JSON.parse((await callPromise).content[0].text);
    assert.equal(result.status,"completed");assert.deepEqual(result.result,{fixture:true});
  } finally {globalThis.fetch=realFetch;await new Promise(r=>server.close(r));}
});
