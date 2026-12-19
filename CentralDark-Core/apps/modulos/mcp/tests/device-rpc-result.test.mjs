import test from "node:test";
import assert from "node:assert/strict";
import {mkdtempSync} from "node:fs";
import {tmpdir} from "node:os";
import {join} from "node:path";

const scratch=mkdtempSync(join(tmpdir(),"cd-rpc-result-"));
process.env.MCP_AUDIT_DIR=join(scratch,"audit");
process.env.MCP_LOG_DIR=join(scratch,"logs");
process.env.HUB_SUPABASE_URL="https://supabase.centralldark.com";
process.env.HUB_SUPABASE_PUBLISHABLE_KEY="sb_publishable_fixture";
process.env.HUB_SUPABASE_SERVICE_ROLE_KEY="fixture-service";
await import("../src/tools/core/mcp-admin.js");
await import("../dist/tools/core/mcp-admin.js");
const account="00000000-0000-4000-8000-000000000001";
const session="00000000-0000-4000-8000-000000000002";
const call="00000000-0000-4000-8000-000000000003";
for (const target of ["src","dist"]) {
  const {readCommanderResult,casaPrivateTools}=await import(`../${target}/tools/casa/casa-private.js`);
  test(`${target}: RPC usa identidade e sessão do contexto e preserva retorno`,async()=>{
    let request;
    const fetchImpl=async(url,options)=>{
      request={url,options};
      return Response.json({call_id:call,status:"completed",result:{value:"fixture"},error_message:null});
    };
    const r=await readCommanderResult({base:"https://example.invalid",key:"fixture",userId:account,sessionId:session,callId:call,fetchImpl});
    assert.equal(new URL(request.url).pathname,"/rest/v1/rpc/mcp_commander_result");
    assert.deepEqual(JSON.parse(request.options.body),{p_user:account,p_session:session,p_call:call});
    assert.equal(r.status,"completed");
    assert.deepEqual(r.result,{value:"fixture"});
  });
  test(`${target}: ausente, erro, resposta forjada e sessão inválida falham sem falso sucesso`,async()=>{
    const args={base:"https://example.invalid",key:"fixture",userId:account,sessionId:session,callId:call};
    assert.equal(await readCommanderResult({...args,fetchImpl:async()=>Response.json(null)}),null);
    const fail=await readCommanderResult({...args,fetchImpl:async()=>Response.json({},{status:403})});
    assert.equal(fail.status,"DEVICE_RPC_RESULT_UNAVAILABLE");
    const forged=await readCommanderResult({...args,fetchImpl:async()=>Response.json({call_id:"other",status:"completed"})});
    assert.equal(forged.status,"DEVICE_RPC_RESULT_INVALID");
    let called=false;
    const invalid=await readCommanderResult({...args,sessionId:"invalid",fetchImpl:async()=>{called=true;}});
    assert.equal(invalid.status,"DEVICE_RPC_SESSION_REQUIRED");
    assert.equal(called,false);
  });
  test(`${target}: handler exige admin e usa sessão verificada, sem fallback em falha RPC`,async()=>{
    const handler=casaPrivateTools.find(t=>t.name==="centraldark_device_call_result").handler;
    const ctx={admin:true,oauthScope:"admin mcp",callerUser:account,correlationId:"fixture",
      authProvenance:"verified_oauth_admin",account:{user_id:account,role:"admin",session_id:session}};
    const old=globalThis.fetch; const requests=[];
    globalThis.fetch=async(url,opts)=>{
      requests.push({url,opts});
      return Response.json({},{status:403});
    };
    try {
      const deny=JSON.parse((await handler({call_id:call},{...ctx,admin:false})).content[0].text);
      assert.equal(deny.status,"DEVICE_CALL_ADMIN_OAUTH_REQUIRED");
      assert.equal(requests.length,0);
      const result=JSON.parse((await handler({call_id:call,session_id:"forged"},ctx)).content[0].text);
      assert.equal(result.status,"DEVICE_RPC_RESULT_UNAVAILABLE");
      assert.equal(requests.length,1);
      assert.equal(JSON.parse(requests[0].opts.body).p_session,session);
    } finally {globalThis.fetch=old;}
  });
}
