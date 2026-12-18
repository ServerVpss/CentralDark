import test from "node:test";
import assert from "node:assert/strict";
await import("../src/tools/core/mcp-admin.js");
const { awaitDeviceResult, casaPrivateTools } = await import("../src/tools/casa/casa-private.js");

const ids={base:"https://example.invalid",key:"test",userId:"user",deviceId:"device",callId:"call"};
const response=(rows,status=200)=>({ok:status===200,status,json:async()=>rows});
test("returns only the matching completed call",async()=>{
  const seen=[];
  const result=await awaitDeviceResult({...ids,wait:async()=>{},fetchImpl:async url=>{
    seen.push(new URL(url));
    return response([{status:seen.length===1?"executing":"completed",result:{content:[{type:"text",text:"processes"}]}}]);
  }});
  assert.equal(result.status,"completed");
  assert.equal(result.result.content[0].text,"processes");
  assert.equal(seen[0].searchParams.get("user_id"),"eq.user");
  assert.equal(seen[0].searchParams.get("device_id"),"eq.device");
  assert.equal(seen[0].searchParams.get("id"),"eq.call");
});
test("fails closed for missing rows and reports terminal errors",async()=>{
  assert.equal((await awaitDeviceResult({...ids,fetchImpl:async()=>response([])})).status,"DEVICE_CALL_NOT_FOUND");
  assert.equal((await awaitDeviceResult({...ids,fetchImpl:async()=>response(null,503)})).httpStatus,503);
  assert.equal((await awaitDeviceResult({...ids,fetchImpl:async()=>response([{status:"failed",error_message:"engine error"}])})).status,"failed");
  assert.equal((await awaitDeviceResult({...ids,attempts:1,fetchImpl:async()=>response([{status:"pending"}])})).status,"pending");
});
test("requires account and blocks mutating tool before enqueue",async()=>{
  const handler=casaPrivateTools.find(t=>t.name==="centraldark_device_call").handler;
  const ctx={admin:true,oauthScope:"mcp admin",callerUser:"user",correlationId:"cid",authProvenance:"verified_oauth_admin",account:{user_id:"user"}};
  const run=async(input,context)=>JSON.parse((await handler(input,context)).content[0].text);
  assert.equal((await run({tool_name:"execute_command"},ctx)).status,"DEVICE_CALL_PROTECTED_TOOL_UNAVAILABLE");
  assert.equal((await run({tool_name:"list_processes"},{...ctx,account:{user_id:"other"}})).status,"DEVICE_CALL_ACCOUNT_REQUIRED");
  assert.equal((await run({tool_name:"list_processes"},{...ctx,admin:false})).status,"DEVICE_CALL_ADMIN_OAUTH_REQUIRED");
});
