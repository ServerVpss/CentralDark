import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { syncBuiltinESMExports } from "node:module";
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
  if(target.includes("/p/jarvis/")) {
    if(options.headers.Authorization!=="Bearer fixture-jarvis-only") return Response.json({}, {status:401});
    if(mode==="jarvis-reject") return Response.json({}, {status:401});
    if(target.endsWith("/v1/capabilities")) return Response.json({endpoints:{runs:"/v1/runs"},private:"fixture-private"});
    const id="local-"+"a".repeat(64);
    const item={id,title:"Bot Chat",source:"local",archived:false,hidden:true,message_count:233,preview:"fixture-private",user_id:"fixture-private"};
    if(target.endsWith("/api/sessions?title=Bot%20Chat&include_hidden=true&limit=20"))
      return Response.json({object:"list",data:mode==="jarvis-duplicate"?[item,item]:mode==="jarvis-none"?[]:mode==="jarvis-bad-id"?[{...item,id:id+"\n"}]:[item],has_more:mode==="jarvis-more"});
    if(target.endsWith("/api/sessions/"+id))
      return Response.json({object:"session",session:{...item,id:mode==="jarvis-other-session"?"local-"+"b".repeat(64):id,archived:mode==="jarvis-archived"}});
    if(target.endsWith("/v1/runs/"+runId)) {
      assert.equal(options.method,"GET");
      if(mode==="jarvis-run-404") return Response.json({}, {status:404});
      return Response.json({
        run_id:mode==="jarvis-run-other"?"run_"+"b".repeat(32):runId,
        session_id:mode==="jarvis-run-other-session"?"local-"+"b".repeat(64):mode==="jarvis-run-missing-session"?undefined:id,
        profile:mode==="jarvis-run-other-profile"?"sol":undefined,
        status:mode==="jarvis-run-waiting"?"waiting_for_approval":mode==="jarvis-run-failed"?"failed":mode==="jarvis-run-unknown"?"unrecognized":"completed",
        output:"fixture-private",request_id:"fixture-private-approval"});
    }
    throw Error("Unexpected Jarvis path");
  }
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
  if(target.endsWith("/v1/runs/"+runId)) return new Response(JSON.stringify({run_id:runId,status:mode==="waiting"?"waiting_for_approval":mode==="unknown-state"?"arbitrary": "completed",output:"fixture-private",request_id:"fixture-private-approval"}),{status:200});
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
test("fixed Jarvis profile credentials never use default key or caller input",async()=>{
  const n=calls.length;
  const status={acao:"status_jarvis"};
  assert.equal(tool.classifyInvocation(status).readOnly,true);
  assert.equal((await invoke(status)).status,"HERMES_NATIVE_JARVIS_KEY_REQUIRED");
  assert.equal((await invoke({acao:"consultar_jarvis",run_id:runId})).status,"HERMES_NATIVE_JARVIS_KEY_REQUIRED");
  for (const invalid of [{...status,profile:"sol"},{...status,url:"http://localhost:8642"},{...status,token:"fixture-token"}]) {
    assert.equal(tool.classifyInvocation(invalid).readOnly,false);
    assert.equal((await invoke(invalid)).status,"INPUT_INVALIDO");
  }
  process.env.CENTRALDARK_HERMES_JARVIS_API_KEY_FILE="/run/secrets/fixture-wrong-path";
  assert.equal((await invoke(status)).status,"HERMES_NATIVE_KEY_FILE_INVALID");
  assert.equal(calls.length,n);
  const path="/run/secrets/centraldark_hermes_jarvis_api_key";
  const original={openSync:fs.openSync,fstatSync:fs.fstatSync,readSync:fs.readSync,closeSync:fs.closeSync};
  const fakefd=991777;
  let fixture="fixture-jarvis-only";
  fs.openSync=(p,...args)=>p===path?fakefd:original.openSync(p,...args);
  fs.fstatSync=(fd,...args)=>fd===fakefd?{isFile:()=>true,size:Buffer.byteLength(fixture)}:original.fstatSync(fd,...args);
  fs.readSync=(fd,buf,...args)=>fd===fakefd?Buffer.from(fixture).copy(buf):original.readSync(fd,buf,...args);
  fs.closeSync=(fd,...args)=>fd===fakefd?undefined:original.closeSync(fd,...args);
  syncBuiltinESMExports();
  process.env.CENTRALDARK_HERMES_JARVIS_API_KEY_FILE=path;
  try {
    assert.equal((await invoke(status,{...ctx,oauthScope:"mcp"})).status,"ESCOPO_ADMIN_NECESSARIO");
    assert.equal(calls.length,n);
    const r=await invoke(status);
    assert.equal(r.ok,true,r.status);
    assert.equal(r.profile,"jarvis");
    assert.equal(r.canonicalFound,true);
    assert.equal(r.runsAdvertised,undefined);
    assert.equal(r.messageCount,233);
    assert.equal(r.proof,"AUTHENTICATED_PROFILE_BOT_CHAT_METADATA_ONLY_NOT_RUN_STATUS");
    assert.ok(!JSON.stringify(r).includes("local-"+"a".repeat(64)));
    for (const m of ["jarvis-duplicate","jarvis-none","jarvis-more","jarvis-bad-id","jarvis-other-session","jarvis-archived"]) {
      mode=m;assert.equal((await invoke(status)).status,"HERMES_NATIVE_JARVIS_BOT_CHAT_UNVERIFIED");
    }
    mode="ok";
    assert.equal(r.effectVerified,false);
    assert.ok(!JSON.stringify(r).includes("fixture-private"));
    assert.equal(calls[n].target,url+"/p/jarvis/v1/capabilities");
    assert.equal(calls[n].options.headers.Authorization,"Bearer fixture-jarvis-only");
    const readRun={acao:"consultar_jarvis",run_id:runId};
    assert.equal(tool.classifyInvocation(readRun).readOnly,true);
    const beforeRun=calls.length;
    for (const invalid of [{...readRun,run_id:runId+"\n"},{...readRun,run_id:"../runs"},{...readRun,run_id:undefined},{...readRun,profile:"sol"},{...readRun,recibo:"fixture"},{...readRun,arguments:{}}]) {
      assert.equal(tool.classifyInvocation(invalid).readOnly,false);
      assert.equal((await invoke(invalid)).status,"INPUT_INVALIDO");
    }
    assert.equal((await invoke(readRun,{...ctx,oauthScope:"mcp"})).status,"ESCOPO_ADMIN_NECESSARIO");
    assert.equal(calls.length,beforeRun);
    for (const [m,state] of [["ok","completed"],["jarvis-run-waiting","waiting_for_approval"],["jarvis-run-failed","failed"]]) {
      mode=m;
      const before=calls.length;
      const observed=await invoke(readRun);
      assert.equal(observed.status,"HERMES_NATIVE_JARVIS_RUN_STATUS");
      assert.equal(observed.runState,state);
      assert.equal(observed.effectVerified,false);
      assert.equal(observed.readbackRequired,true);
      assert.equal(observed.runId,runId);
      assert.equal(observed.proof,"AUTHENTICATED_PROFILE_CANONICAL_BOT_CHAT_RUN_STATUS_ONLY_NOT_EFFECT");
      assert.ok(!JSON.stringify(observed).includes("local-"+"a".repeat(64)));
      assert.ok(!JSON.stringify(observed).includes("fixture-private"));
      assert.equal(calls.length,before+3);
      assert.ok(calls.slice(before).every(c=>c.options.method==="GET" && c.options.headers.Authorization==="Bearer fixture-jarvis-only"));
      assert.equal(calls.at(-1).target,url+"/p/jarvis/v1/runs/"+runId);
    }
    for (const m of ["jarvis-run-other","jarvis-run-other-session","jarvis-run-missing-session","jarvis-run-other-profile","jarvis-run-unknown"]) {
      mode=m;assert.equal((await invoke(readRun)).status,"HERMES_NATIVE_JARVIS_RUN_UNVERIFIED");
    }
    for (const m of ["jarvis-duplicate","jarvis-none","jarvis-more","jarvis-bad-id","jarvis-other-session","jarvis-archived"]) {
      mode=m;const before=calls.length;
      assert.equal((await invoke(readRun)).status,"HERMES_NATIVE_JARVIS_BOT_CHAT_UNVERIFIED");
      assert.ok(!calls.slice(before).some(c=>c.target.includes("/v1/runs/")));
    }
    mode="jarvis-run-404";assert.equal((await invoke(readRun)).status,"HERMES_NATIVE_HTTP_REJECTED");
    mode="ok";
    fixture=key; // default key on Jarvis prefix rejected by fixture
    assert.equal((await invoke(status)).status,"HERMES_NATIVE_AUTH_REQUIRED");
    fixture="fixture-jarvis-only";
    mode="jarvis-reject";
    assert.equal((await invoke(status)).status,"HERMES_NATIVE_AUTH_REQUIRED");
  } finally {
    mode="ok";
    Object.assign(fs,original);syncBuiltinESMExports();
    delete process.env.CENTRALDARK_HERMES_JARVIS_API_KEY_FILE;
  }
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
test("native approval wait is a nonterminal readback, not approval or execution",async()=>{
  const admitted=await invoke(delegation);
  const n=calls.length;
  mode="waiting";
  try {
    const r=await invoke({acao:"consultar",recibo:admitted.recibo});
    assert.equal(r.ok,true);
    assert.equal(r.status,"HERMES_RUN_STATUS");
    assert.equal(r.runState,"waiting_for_approval");
    assert.equal(r.effectVerified,false);
    assert.equal(r.readbackRequired,true);
    assert.equal(r.proof,"RUN_STATUS_ONLY_NOT_EFFECT");
    assert.ok(!JSON.stringify(r).includes("fixture-private"));
    assert.equal(calls.length,n+1);
    assert.equal(calls.at(-1).options.method,"GET");
    assert.equal(calls.at(-1).target,url+"/v1/runs/"+runId);
    assert.equal((await invoke({acao:"consultar",recibo:admitted.recibo},{...ctx,callerUser:"other-account"})).status,"HERMES_RECEIPT_INVALID");
    assert.equal(calls.length,n+1);
    mode="unknown-state";
    assert.equal((await invoke({acao:"consultar",recibo:admitted.recibo})).status,"HERMES_NATIVE_INVALID_RUN_STATUS");
  } finally { mode="ok"; }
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
  const discovery=await invoke({acao:"buscar",query:"easy panel & /"});
  assert.equal(discovery.status,"HERMES_NATIVE_TOOLS_DISCOVERED");
  assert.equal(discovery.effectVerified,false);
  assert.deepEqual(discovery.tools,[{name:"easypanel_search_procedures",provider:"easypanel",classification:"unknown"}]);
  assert.equal(calls.at(-1).target,url+"/v1/mcp/tools?query=easy%20panel%20%26%20%2F");
  assert.equal(calls.at(-1).options.method,"GET");
  const description=await invoke({acao:"buscar",name:"easypanel_search_procedures"});
  assert.equal(description.status,"HERMES_NATIVE_TOOL_DESCRIBED");
  assert.deepEqual(description.tool.parameters,{type:"object",properties:{query:{type:"string"},default:{type:"string"},example:{type:"integer"},properties:{type:"string"}}});
  assert.equal(calls.at(-1).target,url+"/v1/mcp/tools/easypanel_search_procedures");
  assert.equal(calls.at(-1).options.method,"GET");
  assert.equal(description.effectVerified,false);
  assert.equal(tool.classifyInvocation({acao:"buscar",query:"easy panel"}).readOnly,true);
  assert.equal(tool.classifyInvocation({acao:"buscar",name:"easypanel_search_procedures"}).readOnly,true);
  assert.equal(tool.classifyInvocation({acao:"executar"}).readOnly,false);
  const n=calls.length;
  for (const action of [
    {acao:"buscar",name:"../private"},
    {acao:"buscar",query:"x".repeat(129)},
    {acao:"buscar",name:"easypanel_search_procedures",query:"easy panel"},
    {acao:"buscar",name:"easypanel_search_procedures",arguments:{}},
    {acao:"descobrir"},
    {acao:"descrever",name:"easypanel_search_procedures"},
    {acao:"executar_leitura",name:"mcp__EASYPANEL_MCP__search_procedures",arguments:{query:"list projects",risk:"query"}},
  ]) assert.equal((await invoke(action)).status,"INPUT_INVALIDO");
  assert.equal((await invoke({acao:"buscar"},{...ctx,oauthScope:"mcp"})).status,"ESCOPO_ADMIN_NECESSARIO");
  assert.equal((await invoke({acao:"executar",name:"easypanel_search_procedures",arguments:{showSecrets:true}})).status,"INPUT_INVALIDO");
  assert.equal(calls.length,n);
  for (const m of ["wrong-profile","wrong-classification","401","timeout","json-error"]) {
    mode=m; const r=await invoke({acao:"buscar"});
    assert.equal(r.ok,false); assert.equal(r.effectVerified,false);
  }
  mode="ok";
});
test("only exact private bridge and fixed secret reference admitted", async()=>{
  process.env.CENTRALDARK_HERMES_API_URL="http://172.18.0.1:8643";
  assert.equal((await invoke({acao:"buscar"})).ok,true);
  for(const bad of ["http://172.18.0.2:8643","http://172.18.0.1:8642","https://172.18.0.1:8643","http://172.18.0.1:8643/private","http://user:secret@172.18.0.1:8643","http://172.18.0.1:8643/?a=b"]) {
    process.env.CENTRALDARK_HERMES_API_URL=bad;
    const n=calls.length; assert.equal((await invoke({acao:"buscar"})).status,"HERMES_NATIVE_TARGET_NOT_ALLOWED"); assert.equal(calls.length,n);
  }
  process.env.CENTRALDARK_HERMES_API_URL=url;
  process.env.CENTRALDARK_HERMES_API_KEY_FILE="/tmp/not-an-authorized-secret";
  const n=calls.length;
  assert.equal((await invoke({acao:"buscar"})).status,"HERMES_NATIVE_KEY_FILE_INVALID");
  assert.equal(calls.length,n);
  delete process.env.CENTRALDARK_HERMES_API_KEY_FILE;
});
test("exact read pilot only: fixed query, output whitelist, and no arbitrary action",async()=>{
  const pilot={acao:"executar",name:"mcp__EASYPANEL_MCP__search_procedures",arguments:{query:"list projects",risk:"query"}};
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
  const list={acao:"executar",name:"mcp__EASYPANEL_MCP__execute_query",arguments:{procedure:"listProjects",input:{}}};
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
