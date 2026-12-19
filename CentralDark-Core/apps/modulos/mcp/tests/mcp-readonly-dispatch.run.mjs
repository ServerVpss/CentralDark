import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

// Isola auditoria/logs: estes testes nunca podem escrever no estado real do runtime.
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "cd-dispatch-"));
process.env.MCP_AUDIT_DIR = path.join(tmp, "audit");
process.env.MCP_LOG_DIR = path.join(tmp, "logs");
process.env.MCP_ALLOW_VPS_COMMANDS = "true";

const { mcpAdminTools } = await import("../src/tools/core/mcp-admin.js");
const { semanticOutcome } = await import("../src/tool-result-envelope.js");
const dispatcher = mcpAdminTools.find((t) => t.name === "mcp_admin_call");

const ctx = (extra = {}) => ({
  admin: true, oauthScope: "admin", callerUser: "tester", correlationId: "cid-readonly-test", token: "", ...extra,
});
const call = async (command, extra) => {
  const res = await dispatcher.handler({ tool: "execute_command", input: { command, root: "tmp" } }, ctx(extra));
  return JSON.parse(res.content[0].text);
};

test("dispatcher geral continua destrutivo e execute_command continua anotado destrutivo", () => {
  assert.equal(dispatcher.annotations.destructiveHint, true);
  assert.equal(dispatcher.annotations.readOnlyHint, false);
});

test("leitura provada executa sem confirmacao, mesmo sem procedencia", async () => {
  const out = await call("echo marcador-readonly-ok");
  assert.equal(out.status, "OK");
  assert.match(out.stdout, /marcador-readonly-ok/);
});

test("escrita ou encadeamento sem procedencia continua bloqueado e nada executa", async () => {
  const marker = path.join(tmp, "nao-deve-existir");
  for (const command of [`touch ${marker}`, `echo a; touch ${marker}`, `echo a > ${marker}`]) {
    const out = await call(command);
    assert.equal(out.ok, false, command);
    assert.equal(out.executionStatus, "blocked", command);
    assert.equal(out.stdout, undefined, command);
  }
  assert.equal(fs.existsSync(marker), false);
});

test("procedencia desconhecida ou forjada nao vira autorizacao", async () => {
  const marker = path.join(tmp, "forjada");
  for (const authProvenance of ["verified_admin", "VERIFIED_OAUTH_ADMIN", "", null, undefined, "verified_hub_admin_x"]) {
    const out = await call(`touch ${marker}`, { authProvenance });
    assert.equal(out.executionStatus, "blocked", String(authProvenance));
  }
  assert.equal(fs.existsSync(marker), false);
});

test("procedencia aceita nao dispensa contexto admin completo", async () => {
  const marker = path.join(tmp, "sem-escopo");
  for (const extra of [{ oauthScope: "mcp" }, { admin: false }, { callerUser: null }, { correlationId: null }]) {
    const out = await call(`touch ${marker}`, { ...extra, authProvenance: "verified_oauth_admin" });
    assert.equal(out.ok, false);
    assert.equal(out.executionStatus, "blocked");
  }
  assert.equal(fs.existsSync(marker), false);
});

test("microdeploy integral rejeita sessao administrativa invalida antes do handler", async () => {
  const {__centraldarkCapabilityTest: contract} = await import("../src/tools/deploy/centraldark-capabilities.js");
  const input={owner:"mcp",sourceSha:contract.GATEWAY_GROUP_SHA,files:[...contract.GATEWAY_FILES],
    dryRun:false,confirm:contract.MICRO_CONFIRM};
  for (const extra of [{admin:false}, {oauthScope:"mcp"}, {callerUser:null}, {correlationId:null},
    {authProvenance:""}, {autoMission:true}]) {
    const response=await dispatcher.handler({tool:"centraldark_deploy_micro_fallback",input},
      ctx({authProvenance:"verified_oauth_admin",...extra}));
    const outcome=semanticOutcome(response);
    assert.equal(outcome.ok,false,JSON.stringify(extra));
  }
});

test("missao automatica nao ganha aprovacao para escrita, mas le", async () => {
  const marker = path.join(tmp, "auto");
  const w = await call(`touch ${marker}`, { autoMission: true, authProvenance: "verified_hub_admin" });
  assert.equal(w.executionStatus, "blocked");
  assert.equal(fs.existsSync(marker), false);
  const r = await call("hostname", { autoMission: true });
  assert.equal(r.status, "OK");
});

test("Casa: schema administrativo nao exige frase redundante", async () => {
  const { casaPrivateTools } = await import("../src/tools/casa/casa-private.js");
  const tool = casaPrivateTools.find(t => t.name === "centraldark_casa_tool_call");
  assert.ok(tool);
  assert.equal(tool.annotations.destructiveHint, true);
  const input = { name: "start_process", arguments: { command: "hostname" } };
  assert.deepEqual(tool.inputSchema.parse(input), input);
  // Old clients remain compatible; the old phrase does not grant authority.
  assert.deepEqual(tool.inputSchema.parse({ ...input, confirm_admin: "PERMITO SEGREDO" }), input);
  assert.equal(tool.inputSchema.safeParse({ name: "../bad" }).success, false);
});

test("Casa: ausencia da frase nao dispensa OAuth admin verificado", async () => {
  const { casaPrivateTools } = await import("../src/tools/casa/casa-private.js");
  const tool = casaPrivateTools.find(t => t.name === "centraldark_casa_tool_call");
  const input = tool.inputSchema.parse({ name: "start_process", arguments: { command: "hostname" } });
  const verified = { admin: true, oauthScope: "admin", callerUser: "tester", correlationId: "casa-auth-test", authProvenance: "verified_oauth_admin" };
  for (const extra of [{admin:false}, {oauthScope:"mcp"}, {callerUser:null}, {correlationId:null}, {autoMission:true}, {authProvenance:""}, {authProvenance:"verified_hub_admin"}]) {
    const result = JSON.parse((await tool.handler(input, { ...verified, ...extra })).content[0].text);
    assert.equal(result.status, "CASA_ADMIN_OAUTH_REQUIRED");
    assert.equal(result.executed, false);
  }
});

test("classifyInvocation que lanca erro cai em destrutiva (fail-closed)", async () => {
  const tool = mcpAdminTools.find((t) => t.name === "mcp_admin_call");
  assert.ok(tool);
  const { vpsLazyTools } = await import("../src/tools/vps/vps-lazy.js");
  const exec = vpsLazyTools.find((t) => t.name === "execute_command");
  assert.equal(exec.classifyInvocation({ command: "echo a", root: "tmp", cwd: "../fora" }).readOnly, false);
  assert.equal(exec.classifyInvocation({ command: "touch x", root: "tmp" }).readOnly, false);
  assert.equal(exec.classifyInvocation({ command: "echo a", root: "tmp" }).readOnly, true);
});

test("auditoria: bloqueio semantico nao e PASS; sucesso e invalido continuam coerentes", async () => {
  const blocked = await dispatcher.handler({ tool: "execute_command", input: { command: "touch x", root: "tmp" } }, ctx());
  assert.equal(semanticOutcome(blocked).ok, false);
  assert.equal(semanticOutcome(blocked).blocked, true);
  const missing = await dispatcher.handler({ tool: "nao_existe_xyz" }, ctx());
  assert.equal(semanticOutcome(missing).ok, false);
  const readonly = await dispatcher.handler({ tool: "execute_command", input: { command: "echo ok", root: "tmp" } }, ctx());
  assert.equal(semanticOutcome(readonly).ok, true);
  assert.equal(semanticOutcome({ content: [{ type: "text", text: "texto solto" }] }).ok, true);
  assert.equal(semanticOutcome(null).ok, true);
  assert.equal(semanticOutcome({ content: [{ type: "text", text: JSON.stringify({ ok: true }) }] }).ok, true);
});

test("fiacao: mcp-server usa o resultado semantico na auditoria e nao amplia a lista de procedencia", () => {
  const server = fs.readFileSync(new URL("../src/mcp-server.js", import.meta.url), "utf8");
  assert.match(server, /semanticOutcome\(result\)\.ok/);
  assert.match(server, /options\.authProvenance === "verified_oauth_admin"/);
  const admin = fs.readFileSync(new URL("../src/tools/core/mcp-admin.js", import.meta.url), "utf8");
  assert.match(admin, /authProvenance === "verified_oauth_admin"/);
  assert.match(admin, /authProvenance === "verified_hub_admin"/);
});


test("quarantine response never asks for a redundant admin phrase", async () => {
  const input = {device_id:"11111111-2222-4333-8444-555555555555"};
  for (const authProvenance of ["verified_oauth_admin", "verified_hub_admin", undefined]) {
    const res=await dispatcher.handler({tool:"centraldark_device_start_notepad",input},ctx({authProvenance}));
    const out=JSON.parse(res.content[0].text);
    assert.equal(out.status,"DESTRUTIVA_EM_QUARENTENA");
    assert.equal(out.executionStatus,"blocked");
    assert.equal(out.requiredConfirmAdmin,undefined);
    assert.equal(out.acceptedConfirmations,undefined);
    assert.match(out.observacao,/quarentena/);
  }
});

test("legacy confirmation request is limited to actual missing confirmation",async()=>{
  const marker=path.join(tmp,"confirmation-feedback-marker");
  const input={command:"touch "+marker,root:"tmp"};
  const legacy=JSON.parse((await dispatcher.handler({tool:"execute_command",input},ctx())).content[0].text);
  assert.equal(legacy.status,"CONFIRMACAO_ADMIN_NECESSARIA");
  assert.equal(legacy.requiredConfirmAdmin,"CONFIRMO ADMIN");
  const verified=JSON.parse((await dispatcher.handler({tool:"execute_command",input,confirmAdmin:"invalid"},ctx({authProvenance:"verified_oauth_admin"}))).content[0].text);
  assert.equal(verified.status,"CONFIRMACAO_ADMIN_NECESSARIA");
  assert.equal(verified.requiredConfirmAdmin,undefined);
  assert.equal(fs.existsSync(marker),false);
});
