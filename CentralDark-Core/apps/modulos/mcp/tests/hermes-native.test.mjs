import test from "node:test";
import assert from "node:assert/strict";
const target = process.env.MCP_TEST_TARGET === "dist" ? "dist" : "src";
const { DELEGATION_A2A_TOOL: tool } = await import("../" + target + "/tools/core/hermes_delegar_tarefa.js");

const ctx = {admin:true, oauthScope:"mcp admin", callerUser:"owner-test", correlationId:"probe-test"};
const url = "http://centraldark_centraldark-agent:8642";
const key = "fixture-key-not-production";
const runId = "run_" + "a".repeat(32);
process.env.CENTRALDARK_HERMES_API_URL=url;
process.env.CENTRALDARK_HERMES_API_KEY=key;
const original=globalThis.fetch;
const calls=[];
let mode="ok";
globalThis.fetch=async (target,options)=>{
  calls.push({target,options});
  if(mode==="timeout") throw Error("simulated timeout");
  if(target.endsWith("/health")) return new Response(JSON.stringify({status:"ok"}),{status:200});
  if(mode==="401") return new Response("secret fixture forbidden",{status:401});
  if(mode==="409") return new Response("secret fixture conflict",{status:409});
  if(mode==="json-error") return new Response(JSON.stringify({error:"secret fixture forbidden"}),{status:200});
  if(mode==="bad-json") return new Response("not json",{status:200});
  if(target.endsWith("/v1/mcp/tools/read") && JSON.parse(options.body).name === "mcp__EASYPANEL_MCP__execute_query") {
    const projects = mode === "empty" ? [] : mode === "over-limit" ? Array.from({length:201},(_,i)=>({name:"p"+i})) : [
      {name: mode === "invalid-name" ? "bad\n" : mode === "long-name" ? "a".repeat(65) : mode === "key-name" ? key : "fixture_project",secret:"fixture-private"},
      {name: mode === "duplicate" ? "fixture_project" : "fixture-2",raw:"fixture-private"},
    ];
    return Response.json({object:mode==="wrong-object"?"other":"hermes.tool.read",profile:mode==="wrong-profile"?"sol":"default",
      name:mode==="wrong-name"?"mcp__EASYPANEL_MCP__search_procedures":"mcp__EASYPANEL_MCP__execute_query",
      projects:mode==="invalid-projects"?{}:projects,raw:"fixture-private"});
  }
  if(target.endsWith("/v1/mcp/tools/read")) return Response.json({
    object:"hermes.tool.read",profile:mode==="wrong-profile"?"sol":"default",
    name:"mcp__EASYPANEL_MCP__search_procedures",matches:[
      {name:mode==="wrong-match"?"deleteProjects":"listProjects",risk:mode==="wrong-risk"?"mutation":"query",destructive:mode==="destructive",raw:"fixture-private"},
      {name:mode==="duplicate"?"listProjects":"listPorts",risk:"query",destructive:false}
    ],raw:"fixture-private"});
  if(target.includes("/v1/mcp/tools?")) return Response.json({object:"hermes.tools",profile:mode==="wrong-profile"?"sol":"default",
    tools:[{name:"easypanel_search_procedures",provider:"easypanel",classification:mode==="wrong-classification"?"read":"unknown",ignored:"fixture-private"}],truncated:false});
  if(target.endsWith("/v1/mcp/tools/easypanel_search_procedures")) return Response.json({object:"hermes.tool",profile:"default",tool:{
    name:"easypanel_search_procedures",provider:"easypanel",classification:"unknown",description:"Find procedures",
    parameters:{type:"object",properties:{query:{type:"string",default:"fixture-private"},default:{type:"string",default:"fixture-private"},example:{type:"integer"},properties:{type:"string",example:"fixture-private"}},examples:["fixture-private"]}}});
  if(target.endsWith("/v1/runs")) return new Response(JSON.stringify({run_id:runId,status:"started"}),{status:mode==="wrong-status"?200:202,headers:{"Idempotency-Replayed":mode==="replay"?"true":"false"}});
  if(target.endsWith("/v1/runs/"+runId)) return new Response(JSON.stringify({run_id:runId,status:"completed",output:"fixture-private"}),{status:200});
  return new Response(JSON.stringify({endpoints:{runs:"/v1/runs"},runtime:{secret:"fixture-private"}}),{status:200});
};
const invoke = async (input, c=ctx) => {
  const wire = await tool.handler(input,c);
  assert.equal(wire.content.length,1);
  assert.equal(wire.content[0].type,"text");
  const payload = JSON.parse(wire.content[0].text);
  assert.deepEqual(wire.structuredContent.result,payload);
  assert.equal(wire.isError,!payload.ok);
  return payload;
};
const delegation = {acao:"delegar",objetivo:"fixture task",identificador:"fixture-operation"};
test("native health and authenticated capabilities; no raw secret",async()=>{
  const r=await invoke({acao:"status"});
  assert.equal(r.ok,true);assert.equal(r.runsAdvertised,true);
  assert.equal(r.effectVerified,false);assert.equal(r.proof,"AUTHENTICATED_CAPABILITIES_READ_ONLY");
  assert.equal(calls[0].options.headers.Authorization,undefined);
  assert.equal(calls[1].options.headers.Authorization,"Bearer "+key);
  assert.equal(calls[1].options.redirect,"error");
  assert.ok(!JSON.stringify(r).includes("fixture-private"));
});
test("non-admin or missing audit identity denied without request",async()=>{
  const n=calls.length;
  for(const c of [{...ctx,oauthScope:"mcp"},{...ctx,callerUser:null},{...ctx,correlationId:null}]){
    assert.equal((await invoke({acao:"status"},c)).status,"ESCOPO_ADMIN_NECESSARIO");
  }
  assert.equal(calls.length,n);
});
test("missing binding stays closed",async()=>{
  delete process.env.CENTRALDARK_HERMES_API_KEY;
  const r=await invoke({acao:"status"});
  assert.equal(r.status,"HERMES_NATIVE_AUTH_REQUIRED");assert.equal(r.healthHttp,200);
  process.env.CENTRALDARK_HERMES_API_KEY=key;
});
test("auth rejection, JSON errors and timeouts never pass",async()=>{
  for(const m of ["401","json-error","bad-json","timeout"]){
    mode=m;const r=await invoke({acao:"status"});
    assert.equal(r.ok,false);assert.equal(r.effectVerified,false);
    assert.ok(!JSON.stringify(r).includes("fixture forbidden"));
  }
  mode="ok";
});
test("foreign target rejected",async()=>{
  process.env.CENTRALDARK_HERMES_API_URL="http://example.invalid:8642";
  const n=calls.length;assert.equal((await invoke({acao:"status"})).status,"HERMES_NATIVE_TARGET_NOT_ALLOWED");
  assert.equal(calls.length,n);process.env.CENTRALDARK_HERMES_API_URL=url;
});
test("classified mutation; caller cannot forge approval or callback",async()=>{
  const n=calls.length;
  assert.equal(tool.annotations.destructiveHint,true);
  assert.equal(tool.classifyInvocation({acao:"status"}).readOnly,true);
  assert.equal(tool.classifyInvocation({acao:"consultar"}).readOnly,true);
  assert.equal(tool.classifyInvocation({acao:"delegar"}).readOnly,false);
  assert.equal((await invoke(delegation,{...ctx,autoMission:true})).status,"INDEPENDENT_APPROVAL_REQUIRED");
  assert.equal((await invoke({...delegation,autorizacoes:["admin"]})).status,"INPUT_INVALIDO");
  assert.equal((await invoke({...delegation,entregarEm:"https://example.invalid"})).status,"INPUT_INVALIDO");
  assert.equal((await invoke({...delegation,identificador:undefined})).status,"INPUT_INVALIDO");
  assert.equal(calls.length,n);
});
test("native admission, stable idempotency and actor-bound readback",async()=>{
  const r=await invoke(delegation);
  assert.equal(r.ok,true);assert.equal(r.status,"HERMES_NATIVE_RUN_ADMITTED");
  assert.equal(r.runId,runId);assert.equal(r.effectVerified,false);
  const first=calls.at(-1);
  assert.equal(first.target,url+"/v1/runs");
  assert.equal(first.options.method,"POST");
  assert.match(first.options.headers["Idempotency-Key"],/^[a-f0-9]{64}$/);
  const body=JSON.parse(first.options.body);
  assert.match(body.session_id,/^cd_mcp_[a-f0-9]{64}$/);
  assert.equal(JSON.parse(body.input).objetivo,delegation.objetivo);
  mode="replay";const again=await invoke(delegation);mode="ok";
  assert.equal(again.replayed,true);
  assert.equal(calls.at(-1).options.headers["Idempotency-Key"],first.options.headers["Idempotency-Key"]);
  assert.equal(again.recibo,r.recibo);
  const status=await invoke({acao:"consultar",recibo:r.recibo});
  assert.equal(status.runState,"completed");assert.equal(status.effectVerified,false);
  assert.ok(!JSON.stringify(status).includes("fixture-private"));
  const n=calls.length;
  assert.equal((await invoke({acao:"consultar",recibo:r.recibo},{...ctx,callerUser:"other-account"})).status,"HERMES_RECEIPT_INVALID");
  assert.equal((await invoke({acao:"consultar",recibo:r.recibo.slice(0,-1)+"!"})).status,"HERMES_RECEIPT_INVALID");
  assert.equal(calls.length,n);
});
test("admission rejection, conflict and ambiguous timeout never become green",async()=>{
  for(const m of ["401","409","json-error","bad-json","wrong-status","timeout"]){
    mode=m;const r=await invoke(delegation);
    assert.equal(r.ok,false);assert.equal(r.effectVerified,false);
    assert.equal(r.retryIdentifier,delegation.identificador);
    assert.equal(r.readbackRequired,true);
  }
  mode="ok";
});
test("Gateway metadata-only discovery/description, bounded query and fail-closed execution", async()=>{
  const discovery=await invoke({acao:"descobrir",query:"easy panel & /"});
  assert.equal(discovery.status,"HERMES_NATIVE_TOOLS_DISCOVERED");
  assert.equal(discovery.effectVerified,false);
  assert.deepEqual(discovery.tools,[{name:"easypanel_search_procedures",provider:"easypanel",classification:"unknown"}]);
  assert.equal(calls.at(-1).target,url+"/v1/mcp/tools?query=easy%20panel%20%26%20%2F");
  assert.equal(calls.at(-1).options.method,"GET");
  const description=await invoke({acao:"descrever",name:"easypanel_search_procedures"});
  assert.equal(description.status,"HERMES_NATIVE_TOOL_DESCRIBED");
  assert.deepEqual(description.tool.parameters,{type:"object",properties:{query:{type:"string"},default:{type:"string"},example:{type:"integer"},properties:{type:"string"}}});
  assert.equal(tool.classifyInvocation({acao:"descobrir"}).readOnly,true);
  assert.equal(tool.classifyInvocation({acao:"descrever"}).readOnly,true);
  assert.equal(tool.classifyInvocation({acao:"executar_leitura"}).readOnly,false);
  const n=calls.length;
  for(const action of [{acao:"descrever",name:"../private"},{acao:"descobrir",query:"x".repeat(129)}])
    assert.equal((await invoke(action)).status,"INPUT_INVALIDO");
  assert.equal((await invoke({acao:"descobrir"},{...ctx,oauthScope:"mcp"})).status,"ESCOPO_ADMIN_NECESSARIO");
  assert.equal((await invoke({acao:"executar_leitura",name:"easypanel_search_procedures",arguments:{showSecrets:true}})).status,"INPUT_INVALIDO");
  assert.equal(calls.length,n);
  for (const m of ["wrong-profile","wrong-classification","401","timeout","json-error"]) {
    mode=m; const r=await invoke({acao:"descobrir"});
    assert.equal(r.ok,false); assert.equal(r.effectVerified,false);
  }
  mode="ok";
});
test("only exact private bridge and fixed secret reference admitted", async()=>{
  process.env.CENTRALDARK_HERMES_API_URL="http://172.18.0.1:8643";
  assert.equal((await invoke({acao:"descobrir"})).ok,true);
  for(const bad of ["http://172.18.0.2:8643","http://172.18.0.1:8642","https://172.18.0.1:8643","http://172.18.0.1:8643/private","http://user:secret@172.18.0.1:8643","http://172.18.0.1:8643/?a=b"]) {
    process.env.CENTRALDARK_HERMES_API_URL=bad;
    const n=calls.length; assert.equal((await invoke({acao:"descobrir"})).status,"HERMES_NATIVE_TARGET_NOT_ALLOWED"); assert.equal(calls.length,n);
  }
  process.env.CENTRALDARK_HERMES_API_URL=url;
  process.env.CENTRALDARK_HERMES_API_KEY_FILE="/tmp/not-an-authorized-secret";
  const n=calls.length;
  assert.equal((await invoke({acao:"descobrir"})).status,"HERMES_NATIVE_KEY_FILE_INVALID");
  assert.equal(calls.length,n);
  delete process.env.CENTRALDARK_HERMES_API_KEY_FILE;
});
test("exact read pilot only: fixed query, output whitelist, and no arbitrary action",async()=>{
  const pilot={acao:"executar_leitura",name:"mcp__EASYPANEL_MCP__search_procedures",arguments:{query:"list projects",risk:"query"}};
  assert.equal(tool.classifyInvocation(pilot).readOnly,true);
  const good=await invoke(pilot);
  assert.equal(good.status,"HERMES_NATIVE_READ_PILOT_SEARCHED");
  assert.equal(good.proof,"GATEWAY_READ_PILOT_SEARCH_ONLY_NOT_PROJECT_LIST");
  assert.equal(good.effectVerified,false);
  assert.deepEqual(good.matches,[{name:"listProjects",risk:"query",destructive:false},{name:"listPorts",risk:"query",destructive:false}]);
  assert.ok(!JSON.stringify(good).includes("fixture-private"));
  assert.equal(calls.at(-1).target,url+"/v1/mcp/tools/read");
  assert.equal(calls.at(-1).options.method,"POST");
  assert.equal(calls.at(-1).options.headers.Authorization,"Bearer "+key);
  assert.deepEqual(JSON.parse(calls.at(-1).options.body),{name:pilot.name,arguments:pilot.arguments});
  const n=calls.length;
  for (const bad of [
    {...pilot,name:"mcp__EASYPANEL_MCP__execute_query"},
    {...pilot,profile:"sol"},{...pilot,url:"https://evil.invalid"},
    {...pilot,showSecrets:true},{...pilot,contexto:{}},
    {...pilot,arguments:{...pilot.arguments,showSecrets:true}},
    {...pilot,arguments:{query:"delete projects",risk:"query"}},
    {...pilot,arguments:{query:"list projects",risk:"mutation"}},
    {...pilot,arguments:{query:"list projects"}},
  ]) {
    assert.equal(tool.classifyInvocation(bad).readOnly,false);
    assert.equal((await invoke(bad)).status,"INPUT_INVALIDO");
  }
  assert.equal((await invoke(pilot,{...ctx,oauthScope:"mcp"})).status,"ESCOPO_ADMIN_NECESSARIO");
  assert.equal(calls.length,n);
  for(const m of ["wrong-profile","wrong-match","wrong-risk","destructive","duplicate","401","timeout","json-error"]) {
    mode=m;
    const r=await invoke(pilot);
    assert.equal(r.ok,false);
    assert.equal(r.effectVerified,false);
    assert.ok(!JSON.stringify(r).includes("fixture-private"));
  }
  mode="ok";
});
test("exact listProjects read: names only; no arbitrary procedure, mutation, profile or args",async()=>{
  const list={acao:"executar_leitura",name:"mcp__EASYPANEL_MCP__execute_query",arguments:{procedure:"listProjects",input:{}}};
  assert.equal(tool.classifyInvocation(list).readOnly,true);
  const good=await invoke(list);
  assert.equal(good.status,"HERMES_NATIVE_PROJECTS_LISTED");
  assert.equal(good.proof,"GATEWAY_READ_EASYPANEL_LISTPROJECTS_NAMES_ONLY");
  assert.equal(good.effectVerified,false);
  assert.deepEqual(good.projects,[{name:"fixture_project"},{name:"fixture-2"}]);
  assert.ok(!JSON.stringify(good).includes("fixture-private"));
  assert.deepEqual(JSON.parse(calls.at(-1).options.body),{name:list.name,arguments:list.arguments});
  assert.equal(calls.at(-1).target,url+"/v1/mcp/tools/read");
  assert.equal(calls.at(-1).options.method,"POST");
  assert.equal(calls.at(-1).options.headers.Authorization,"Bearer "+key);
  const n=calls.length;
  for (const bad of [
    {...list,profile:"sol"},{...list,url:"https://evil.invalid"},{...list,showSecrets:false},
    {...list,name:"mcp__EASYPANEL_MCP__execute_mutation"},
    {...list,arguments:{procedure:"listPorts",input:{}}},
    {...list,arguments:{procedure:"listProjects",input:{showSecrets:false}}},
    {...list,arguments:{procedure:"listProjects",input:{},showSecrets:true}},
    {...list,arguments:{procedure:"listProjects",input:[]}},
    {...list,arguments:{procedure:"listProjects",input:null}},
    {...list,arguments:{procedure:"listProjects"}},
  ]) {
    assert.equal(tool.classifyInvocation(bad).readOnly,false);
    assert.equal((await invoke(bad)).status,"INPUT_INVALIDO");
  }
  for(const c of [{...ctx,oauthScope:"mcp"},{...ctx,callerUser:null},{...ctx,correlationId:null}])
    assert.equal((await invoke(list,c)).status,"ESCOPO_ADMIN_NECESSARIO");
  assert.equal(calls.length,n);
  for(const m of ["wrong-profile","wrong-name","wrong-object","invalid-name","long-name","key-name","duplicate","over-limit","invalid-projects","401","timeout","json-error"]) {
    mode=m;
    const r=await invoke(list);
    assert.equal(r.ok,false,m);
    assert.equal(r.effectVerified,false);
    assert.ok(!JSON.stringify(r).includes("fixture-private"));
    assert.ok(!JSON.stringify(r).includes(key));
  }
  mode="empty";
  assert.deepEqual((await invoke(list)).projects,[]);
  mode="ok";
});
test.after(()=>{globalThis.fetch=original});
