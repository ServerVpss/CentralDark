import test from "node:test";
import assert from "node:assert/strict";
const target=process.env.MCP_TEST_TARGET==="dist"?"dist":"src";
const {DELEGATION_A2A_TOOL: tool}=await import("../"+target+"/tools/core/hermes_delegar_tarefa.js");
const ctx={admin:true,oauthScope:"mcp admin",callerUser:"fixture-owner",correlationId:"probe-test"};
const key="fixture-read-auth-not-production", url="http://centraldark_centraldark-agent:8642";
const name="mcp__OMNIROUTE-MCP__health", request={acao:"executar_leitura",name,arguments:{}};
const data={version:"3.8.55",uptime:152.5,memoryUsage:{heapUsed:12,heapTotal:20},circuitBreakerCount:0,rateLimitCount:1,degradedSourceCount:2,cacheStats:{hits:1,misses:2,hitRate:0.33}};
process.env.CENTRALDARK_HERMES_API_URL=url;
process.env.CENTRALDARK_HERMES_API_KEY=key;
let calls=[], status=200, envelope={object:"hermes.tool.read",profile:"default",name,data};
const original=globalThis.fetch;
globalThis.fetch=async(target,opts)=>{
 calls.push({target,opts});
 assert.equal(target,url+"/v1/mcp/tools/read");
 assert.equal(opts.method,"POST");
 assert.equal(opts.headers.Authorization,"Bearer "+key);
 assert.equal(opts.redirect,"error");
 assert.deepEqual(Object.keys(JSON.parse(opts.body)).sort(),["arguments","name"]);
 return Response.json(envelope,{status});
};
test.after(()=>globalThis.fetch=original);
const invoke=async(input,c=ctx)=>{
 const wire=await tool.handler(input,c), value=JSON.parse(wire.content[0].text);
 assert.equal(wire.isError,!value.ok);
 assert.deepEqual(wire.structuredContent.result,value);
 assert.equal(value.effectVerified,false);
 return value;
};
test("authorized zero-argument read uses same fixed endpoint with projection only",async()=>{
 calls=[];
 assert.equal(tool.classifyInvocation(request).readOnly,true);
 const res=await invoke(request);
 assert.equal(res.status,"HERMES_NATIVE_DYNAMIC_READ_EXECUTED");
 assert.deepEqual(res.data,data);
 assert.deepEqual(JSON.parse(calls[0].opts.body),{name,arguments:{}});
 assert.equal(calls.length,1);
});
test("unknown and denied native policy requests never become success or fallback",async()=>{
 calls=[];status=403;envelope={error:"fixture private arbitrary diagnostic"};
 for(const n of [name,"mcp__UNTRUSTED__sham_read","mcp__UNKNOWN__noargs"]){
  const r=await invoke({...request,name:n});
  assert.equal(r.ok,false);assert.equal(r.status,"HERMES_NATIVE_AUTH_REQUIRED");
  assert.ok(!JSON.stringify(r).includes("fixture private"));
 }
 assert.equal(calls.length,3);
 status=200;envelope={object:"hermes.tool.read",profile:"default",name,data};
});
test("malformed args, existing EasyPanel nonpilots and caller supplied authority rejected before fetch",async()=>{
 calls=[];
 for(const input of [
  {...request,arguments:{foo:1}},{...request,arguments:[]},{...request,arguments:null},
  {...request,arguments:{token:"fixture"}},{...request,profile:"sol"},{...request,readOnlyHint:true},
  {...request,authorizedOperation:{}},{...request,name:"mcp__OMNIROUTE-MCP__health\n"},
  {...request,name:"mcp__EASYPANEL_MCP__execute_mutation"},
  {...request,name:"mcp__EASYPANEL_MCP__execute_destructive"},
  {...request,name:"mcp__EASYPANEL_MCP__execute_query"},
  {...request,name:"shell"}, {...request,acao:"executar_gateway",identificador:"fixture"},
 ]){
  assert.equal(tool.classifyInvocation(input).readOnly,false,JSON.stringify(input));
  assert.equal((await invoke(input)).ok,false);
 }
 assert.equal(calls.length,0);
});
test("identity checks precede dynamic request",async()=>{
 calls=[];
 for(const c of [{...ctx,admin:false},{...ctx,oauthScope:"mcp"},{...ctx,callerUser:null},{...ctx,correlationId:null}])
  assert.equal((await invoke(request,c)).status,"ESCOPO_ADMIN_NECESSARIO");
 assert.equal(calls.length,0);
});
test("strict health envelope denies raw, foreign, nonfinite, extra, credential and wrong status",async()=>{
 const good={object:"hermes.tool.read",profile:"default",name,data};
 for(const bad of [
  {...good,profile:"jarvis"},{...good,name:"mcp__OTHER__health"},{...good,object:"other"},{...good,raw:"private"},
  {...good,data:{...data,version:"private token"}},{...good,data:{...data,uptime:"152.5"}},
  {...good,data:{...data,uptime:-1}},{...good,data:{...data,memoryUsage:{...data.memoryUsage,raw:"private"}}},
  {...good,data:{...data,circuitBreakerCount:10001}},{...good,data:{...data,rateLimitCount:0.5}},
  {...good,data:{...data,secret:"private"}},{...good,data:{...data,cacheStats:{hits:1,misses:2,hitRate:1,raw:"private"}}},
  {...good,data:{...data,memoryUsage:{heapUsed:1,heapTotal:null}}},{...good,data:[]},
 ]){
  envelope=bad;const r=await invoke(request);assert.equal(r.status,"HERMES_NATIVE_INVALID_DYNAMIC_READ");
  assert.ok(!JSON.stringify(r).includes("private"));
 }
 envelope=good;status=202;assert.equal((await invoke(request)).status,"HERMES_NATIVE_INVALID_DYNAMIC_READ");
 status=200;envelope={...good,data:{...data,uptime:null}};delete envelope.data.cacheStats;
 assert.equal((await invoke(request)).ok,true);
 envelope=good;
});
