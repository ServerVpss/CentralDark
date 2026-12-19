import test from "node:test";
import assert from "node:assert/strict";

process.env.HUB_SUPABASE_URL="https://supabase.centralldark.com";
process.env.HUB_SUPABASE_PUBLISHABLE_KEY="sb_publishable_test";
process.env.HUB_SUPABASE_SERVICE_ROLE_KEY="fixture-service";
const user="00000000-0000-4000-8000-000000000001";
const device="00000000-0000-4000-8000-000000000002";
const session="00000000-0000-4000-8000-000000000003";
const call="00000000-0000-4000-8000-000000000004";
const claim="00000000-0000-4000-8000-000000000005";
for(const target of ["src","dist"]) {
  const {createDevicePairingRouter}=await import(`../${target}/device-pairing.js`);
  const {default:express}=await import("express");
  test(`${target}: claim e finish RPC exigem dispositivo, sessão e recibo; não reivindicam start_process`,async()=>{
    const paired={device_id:device,owner_user_id:user,device_name:"fixture"};
    let active=true,used=false,finished=false,lookupTool="list_processes"; const requests=[];
    const store={authenticateDevice:token=>token==="token"?paired:null,listDevices:()=>[paired]};
    const fetchImpl=async(url,opts={})=>{
      const u=new URL(url); const body=opts.body?JSON.parse(opts.body):null;
      requests.push({u,method:opts.method,body});
      if(u.pathname.endsWith("/mcp_devices"))
        return Response.json([{id:device,user_id:user,bound_session_id:session,revoked_at:active?null:"2020-01-01",grant_expires_at:"2099-01-01"}]);
      if(u.pathname.endsWith("/rpc/mcp_commander_claim")) {
        assert.deepEqual(body,{p_user:user,p_session:session,p_device:device,p_call:call});
        if(used)return Response.json(null);
        used=true;return Response.json({call_id:call,device_id:device,tool_name:"list_processes",tool_args:{},claim_id:claim});
      }
      if(u.pathname.endsWith("/rpc/mcp_commander_finish")) {
        assert.equal(body.p_session,session);assert.equal(body.p_device,device);
        if(body.p_claim!==claim||finished)return Response.json(false);
        finished=true;return Response.json(true);
      }
      if(u.pathname.endsWith("/mcp_remote_calls")&&opts.method==="GET") {
        if(u.searchParams.get("request_session_id")==="is.null") return Response.json([]);
        if(u.searchParams.has("tool_name")) return Response.json([{id:call,tool_name:"list_processes"},
          {id:"00000000-0000-4000-8000-000000000006",tool_name:"start_process"}]);
        return Response.json([{id:call,tool_name:lookupTool}]);
      }
      throw Error("unexpected request");
    };
    const app=express();app.use(express.json());app.use("/device",createDevicePairingRouter({store,fetchImpl}));
    const server=app.listen(0,"127.0.0.1");await new Promise(r=>server.once("listening",r));
    try {
      const base=`http://127.0.0.1:${server.address().port}/device`;
      assert.equal((await fetch(base+"/calls/pending")).status,401);
      const poll=async()=>fetch(base+"/calls/pending",{headers:{Authorization:"Bearer token"}});
      const first=await (await poll()).json();
      assert.equal(first.calls.length,1);assert.equal(first.calls[0].id,call);
      assert.equal((await (await poll()).json()).calls.length,0);
      const finish=async id=>fetch(base+`/calls/${call}/result`,{method:"POST",
        headers:{Authorization:"Bearer token","Content-Type":"application/json"},
        body:JSON.stringify({status:"completed",claim_id:id,result:{ok:true}})});
      assert.equal((await finish("00000000-0000-4000-8000-000000000099")).status,409);
      assert.equal((await finish(claim)).status,200);
      assert.equal((await finish(claim)).status,409);
      lookupTool="start_process";
      const before=requests.filter(x=>x.u.pathname.endsWith("/rpc/mcp_commander_finish")).length;
      assert.equal((await finish(claim)).status,403);
      assert.equal(requests.filter(x=>x.u.pathname.endsWith("/rpc/mcp_commander_finish")).length,before);
      assert.equal(requests.filter(x=>x.u.pathname.endsWith("/rpc/mcp_commander_claim")).length,2);
      active=false;assert.equal((await (await poll()).json()).calls.length,0);
    } finally {await new Promise(r=>server.close(r));}
  });
}
