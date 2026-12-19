import test from "node:test";
import assert from "node:assert/strict";
await import("../src/tools/core/mcp-admin.js");
const { awaitDeviceResult, resolveOwnedDevice, casaPrivateTools } = await import("../src/tools/casa/casa-private.js");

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
  assert.equal(seen[0].searchParams.get("request_session_id"),"is.null");
});
test("fails closed for missing rows and reports terminal errors",async()=>{
  assert.equal((await awaitDeviceResult({...ids,fetchImpl:async()=>response([])})).status,"DEVICE_CALL_NOT_FOUND");
  assert.equal((await awaitDeviceResult({...ids,fetchImpl:async()=>response(null,503)})).httpStatus,503);
  assert.equal((await awaitDeviceResult({...ids,fetchImpl:async()=>response([{status:"failed",error_message:"engine error"}])})).status,"failed");
  assert.equal((await awaitDeviceResult({...ids,attempts:1,fetchImpl:async()=>response([{status:"pending"}])})).status,"pending");
  assert.equal((await awaitDeviceResult({...ids,attempts:1,fetchImpl:async()=>response([{status:"executing"}])})).status,"executing");
});
test("result lookup filters by owner without enqueueing",async()=>{
  let method,query;
  const r=await awaitDeviceResult({...ids,deviceId:undefined,attempts:1,fetchImpl:async(url,opts)=>{
    method=opts.method||"GET";query=new URL(url).searchParams;
    return response([{status:"completed",result:{content:[]}}]);
  }});
  assert.equal(method,"GET");
  assert.equal(query.get("user_id"),"eq.user");
  assert.equal(query.get("id"),"eq.call");
  assert.equal(query.has("device_id"),false);
  assert.equal(r.status,"completed");
  const handler=casaPrivateTools.find(t=>t.name==="centraldark_device_call_result").handler;
  const out=await handler({call_id:"00000000-0000-4000-8000-000000000001"},{});
  assert.equal(JSON.parse(out.content[0].text).status,"DEVICE_CALL_ADMIN_OAUTH_REQUIRED");
});
test("requires account and blocks mutating tool before enqueue",async()=>{
  const handler=casaPrivateTools.find(t=>t.name==="centraldark_device_call").handler;
  const ctx={admin:true,oauthScope:"mcp admin",callerUser:"user",correlationId:"cid",authProvenance:"verified_oauth_admin",account:{user_id:"user"}};
  const run=async(input,context)=>JSON.parse((await handler(input,context)).content[0].text);
  assert.equal((await run({tool_name:"execute_command"},ctx)).status,"DEVICE_CALL_PROTECTED_TOOL_UNAVAILABLE");
  assert.equal((await run({tool_name:"list_processes"},{...ctx,account:{user_id:"other"}})).status,"DEVICE_CALL_ACCOUNT_REQUIRED");
  assert.equal((await run({tool_name:"list_processes"},{...ctx,admin:false})).status,"DEVICE_CALL_ADMIN_OAUTH_REQUIRED");
});
test("Notepad requires dispatcher authorization and live local opt-in",async()=>{
  const tool=casaPrivateTools.find(t=>t.name==="centraldark_device_start_notepad");
  assert.equal(tool.annotations.destructiveHint,true);
  const ctx={admin:true,oauthScope:"mcp admin",callerUser:"user",correlationId:"cid",
    authProvenance:"verified_oauth_admin",account:{user_id:"user"},listOwnedDevices:()=>[]};
  const run=async c=>JSON.parse((await tool.handler({device_id:"00000000-0000-4000-8000-000000000001"},c)).content[0].text);
  assert.equal((await run(ctx)).status,"DEVICE_CALL_ADMIN_OAUTH_REQUIRED");
  assert.equal((await run({...ctx,authorizedDestructiveTool:"centraldark_device_start_notepad"})).status,"DEVICE_NOTEPAD_OPTIN_REQUIRED");
  assert.equal((await run({...ctx,authorizedDestructiveTool:"centraldark_device_start_notepad",account:{user_id:"other"}})).status,"DEVICE_CALL_ADMIN_OAUTH_REQUIRED");
});
test("resolves an online owned registry id to exactly one database id",async()=>{
  const devices=[{device_id:"registry",device_name:"SEGREDO",status:"online"},
    {device_id:"old",device_name:"SEGREDO",status:"offline"}];
  let url;
  const result=await resolveOwnedDevice({...ids,deviceId:"registry",ownedDevices:devices,fetchImpl:async u=>{
    url=new URL(u);return response([{id:"database"}]);
  }});
  assert.deepEqual(result,{ok:true,deviceId:"database"});
  assert.equal(url.searchParams.get("user_id"),"eq.user");
  assert.equal(url.searchParams.get("device_name"),"eq.SEGREDO");
  assert.equal(url.searchParams.has("id"),false);
});
test("rejects foreign, offline, and ambiguous device mappings",async()=>{
  const devices=[{device_id:"registry",device_name:"SEGREDO",status:"online"}];
  const lookup=(ownedDevices,deviceId,rows)=>resolveOwnedDevice({...ids,deviceId,ownedDevices,fetchImpl:async()=>response(rows)});
  assert.equal((await lookup(devices,"foreign",[])).status,"DEVICE_NOT_OWNED");
  assert.equal((await lookup([{...devices[0],status:"offline"}],"registry",[])).status,"DEVICE_NOT_ONLINE");
  assert.equal((await lookup([...devices,{...devices[0],device_id:"second"}],"registry",[])).status,"DEVICE_ID_AMBIGUOUS");
  assert.equal((await lookup(devices,"registry",[{id:"one"},{id:"two"}])).status,"DEVICE_ID_AMBIGUOUS");
  assert.deepEqual(await lookup([],"database",[{id:"database"}]),{ok:true,deviceId:"database"});
});
