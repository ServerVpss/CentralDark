import test from "node:test";
import assert from "node:assert/strict";

await import("../src/tools/core/mcp-admin.js");
await import("../dist/tools/core/mcp-admin.js");
const { casaPrivateTools } = await import("../src/tools/casa/casa-private.js");
const { casaPrivateTools: distTools } = await import("../dist/tools/casa/casa-private.js");
const ctx = {admin:true,oauthScope:"admin mcp",callerUser:"user",correlationId:"test",
  authProvenance:"verified_oauth_admin",account:{user_id:"user"}};
const call = async (tool, input, context=ctx) => JSON.parse((await tool.handler(input,context)).content[0].text);

for (const [label, tools] of [["src",casaPrivateTools],["dist",distTools]]) {
const tool = tools.find(t => t.name === "centraldark_device_call");
test(`${label}: start_process retorna diagnóstico sem enviar comando nem ecoar argumentos`,async()=>{
  const original=globalThis.fetch;
  globalThis.fetch=async()=>{ throw new Error("unexpected network call"); };
  try {
    for (const command of ["notepad.exe","private-command-marker"]) {
      const out=await call(tool,{tool_name:"start_process",arguments:{command}});
      assert.equal(out.status,"DEVICE_CALL_PROTECTED_TOOL_UNAVAILABLE");
      assert.equal(out.executed,false);
      assert.equal(out.reason,"START_PROCESS_REQUIRES_PROTECTED_ROUTE");
      assert.match(out.detail,/quarentena/i);
      assert.equal(JSON.stringify(out).includes(command),false);
    }
  } finally { globalThis.fetch=original; }
});

test(`${label}: diagnóstico não revela proteção a contexto não autenticado nem altera outros bloqueios`,async()=>{
  const input={tool_name:"start_process",arguments:{command:"notepad.exe"}};
  for (const change of [{admin:false},{oauthScope:"mcp"},{authProvenance:""},{autoMission:true},{callerUser:null}]) {
    const out=await call(tool,input,{...ctx,...change});
    assert.equal(out.status,"DEVICE_CALL_ADMIN_OAUTH_REQUIRED");
    assert.equal(out.reason,undefined);
  }
  const other=await call(tool,{tool_name:"execute_command",arguments:{}});
  assert.deepEqual(other,{ok:false,status:"DEVICE_CALL_PROTECTED_TOOL_UNAVAILABLE",executed:false});
});
}
