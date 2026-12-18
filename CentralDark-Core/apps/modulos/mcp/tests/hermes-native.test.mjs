import test from "node:test";
import assert from "node:assert/strict";
const target = process.env.MCP_TEST_TARGET === "dist" ? "dist" : "src";
const { DELEGATION_A2A_TOOL: tool, readHermesInventory } = await import("../" + target + "/tools/core/hermes_delegar_tarefa.js");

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

test("admin inventory reflects new registered items without execution or credential output", async()=>{
  const previous=globalThis.fetch;
  let calls=0;
  const rows=[
    {kind:"plugin",name:"future_plugin",owner:"bundled",state:"DISABLED",secret:"fixture-private"},
    {kind:"mcp_server",name:"failed_server",owner:"mcp",state:"FAILED",error:"fixture-private"},
    {kind:"provider",name:"future_provider",owner:"browser_provider",state:"REGISTERED"},
    {kind:"tool",name:"bad secret fixture-private",owner:"native",state:"REGISTERED"},
  ];
  globalThis.fetch=async(target,options)=>{
    calls++;assert.equal(target,url+"/v1/toolsets?inventory=1");assert.equal(options.method,"GET");
    assert.equal(options.headers.Authorization,"Bearer "+key);assert.equal(options.redirect,"error");
    return new Response(JSON.stringify({inventory:{schema:"hermes.admin.inventory.v1",rows,failedSections:[]}}),{status:200});
  };
  try {
    assert.equal((await readHermesInventory({...ctx,oauthScope:"mcp"})).status,"ESCOPO_ADMIN_NECESSARIO");
    assert.equal(calls,0);
    const a=await readHermesInventory(ctx,{limit:1});
    assert.equal(a.totalMatched,3);assert.equal(a.nextOffset,1);assert.equal(a.executionVerified,false);
    assert.equal((await readHermesInventory(ctx,{filter:"failed"})).items[0].state,"FAILED");
    assert.equal((await readHermesInventory(ctx,{filter:"future_plugin"})).items[0].state,"DISABLED");
    rows.push({kind:"tool",name:"new_tool",owner:"native",state:"REGISTERED"});
    const b=await readHermesInventory(ctx);
    assert.equal(b.totalMatched,4);assert.ok(!JSON.stringify(b).includes("fixture-private"));
    delete process.env.CENTRALDARK_HERMES_API_URL;
    assert.equal((await readHermesInventory(ctx)).status,"HERMES_NATIVE_URL_REQUIRED");
  } finally {process.env.CENTRALDARK_HERMES_API_URL=url;globalThis.fetch=previous;}
});

test.after(()=>{globalThis.fetch=original});
