import { test } from "node:test";
import assert from "node:assert/strict";
import { connectDevice } from "../device-session.mjs";
import { REMOTE_PROTOCOL, SERVER_ORIGIN, SUPABASE_ORIGIN } from "../remote-config.mjs";

const deviceId = "11111111-2222-4333-8444-555555555555";
const pairId = "aaaaaaaa-bbbb-4ccc-8ddd-eeeeeeeeeeee";
const token = "t".repeat(43);
const refresh = "r".repeat(43);
const nonce = "n".repeat(32);

function mockFetch(calls) {
  let statusPolls = 0;
  return async (url, init = {}) => {
    const u = new URL(url);
    calls.push({ path: u.pathname, method: init.method || "GET", auth: init.headers?.Authorization || "" });
    if (u.pathname === "/api/mcp-info") return new Response(JSON.stringify({
      protocol: REMOTE_PROTOCOL, supabaseUrl: SUPABASE_ORIGIN, supabasePublishableKey: "sb_publishable_example", pairingOnly: true,
    }), { status: 200, headers: { "Content-Type": "application/json" } });
    if (u.pathname === "/device/pair/start") return new Response(JSON.stringify({
      ok: true, pair_id: pairId, pair_secret: "s".repeat(32), code: "ABCD-1234", expires_at: new Date(Date.now() + 120000).toISOString(),
    }), { status: 201, headers: { "Content-Type": "application/json" } });
    if (u.pathname === "/authorize") {
      const consent = new URL("/mcp-autorizar", SERVER_ORIGIN);
      consent.searchParams.set("client_id", "centraldark.remote-bridge");
      consent.searchParams.set("pair_id", pairId);
      consent.searchParams.set("pair_nonce", nonce);
      consent.searchParams.set("scope", "mcp");
      consent.searchParams.set("auth_method", "code");
      return new Response("", { status: 302, headers: { Location: consent.href } });
    }
    if (u.pathname === "/device/pair/status") {
      statusPolls++;
      if (statusPolls === 1) return new Response(JSON.stringify({ status: "pending" }), { status: 200, headers: { "Content-Type": "application/json" } });
      return new Response(JSON.stringify({ status: "approved", device_id: deviceId, token, refresh_token: refresh, token_expires_at: new Date(Date.now() + 3600000).toISOString() }), { status: 200, headers: { "Content-Type": "application/json" } });
    }
    if (u.pathname === "/device/heartbeat") {
      const ok = (init.headers?.Authorization || "").includes(token);
      return new Response(JSON.stringify(ok ? { ok: true, device_id: deviceId } : { ok: false, error: "invalid_device_token" }), { status: ok ? 200 : 401, headers: { "Content-Type": "application/json" } });
    }
    return new Response("{}", { status: 404 });
  };
}

test("Gateway indisponível no início: a mesma sessão reconecta sem novo pareamento", async () => {
  let beats = 0;
  let pairStarts = 0;
  const saved0 = { device_id: deviceId, token, refresh_token: refresh, device_name: "SEGREDO" };
  const fetchImpl = async (url, init = {}) => {
    const u = new URL(url);
    if (u.pathname === "/api/mcp-info") return new Response(JSON.stringify({
      protocol: REMOTE_PROTOCOL, supabaseUrl: SUPABASE_ORIGIN, supabasePublishableKey: "sb_publishable_example", pairingOnly: true,
    }), { status: 200, headers: { "Content-Type": "application/json" } });
    if (u.pathname === "/device/pair/start") { pairStarts++; return new Response("{}", { status: 500 }); }
    if (u.pathname === "/device/heartbeat") {
      beats++;
      if (beats <= 2) throw new TypeError("fetch failed");
      return new Response(JSON.stringify({ ok: true, device_id: deviceId }), { status: 200, headers: { "Content-Type": "application/json" } });
    }
    return new Response("{}", { status: 404 });
  };
  const result = await connectDevice({
    fetchImpl, openBrowser: async () => {}, notify: () => {}, delay: async () => {},
    deviceName: "SEGREDO", storage: { load: () => saved0, save: () => {} },
    heartbeatMs: 1, maxHeartbeats: 1,
  });
  assert.equal(result.device_id, deviceId);
  assert.equal(pairStarts, 0);
  assert.ok(beats >= 3);
});

test("motor local é executado uma vez após ONLINE, sem derrubar o heartbeat", async () => {
  const notices = [];
  let engineCalls = 0;
  const saved0 = { device_id: deviceId, token, refresh_token: refresh, device_name: "SEGREDO" };
  const fetchImpl = async (url) => {
    const u = new URL(url);
    if (u.pathname === "/api/mcp-info") return new Response(JSON.stringify({
      protocol: REMOTE_PROTOCOL, supabaseUrl: SUPABASE_ORIGIN, supabasePublishableKey: "sb_publishable_example", pairingOnly: true,
    }), { status: 200, headers: { "Content-Type": "application/json" } });
    if (u.pathname === "/device/heartbeat") return new Response(JSON.stringify({ ok: true, device_id: deviceId }), { status: 200, headers: { "Content-Type": "application/json" } });
    return new Response("{}", { status: 404 });
  };
  const result = await connectDevice({
    fetchImpl, openBrowser: async () => {}, notify: (msg) => notices.push(msg), delay: async () => {},
    deviceName: "SEGREDO", storage: { load: () => saved0, save: () => {} },
    heartbeatMs: 1, maxHeartbeats: 1, runEngineOnce: true,
    engineRunner: async () => { engineCalls++; return "list_processes executou neste dispositivo (3 processos)."; },
  });
  assert.equal(result.connected, true);
  assert.equal(engineCalls, 1);
  assert.ok(notices.some((msg) => msg.includes("Motor local: list_processes")));
});

test("chamada pendente do Gateway é executada no motor e devolve completed", async () => {
  const callId = "99999999-8888-4777-8666-555555555555";
  const saved0 = { device_id: deviceId, token, refresh_token: refresh, device_name: "SEGREDO" };
  const posted = [];
  const engineCalls = [];
  const fetchImpl = async (url, init = {}) => {
    const u = new URL(url);
    if (u.pathname === "/api/mcp-info") return new Response(JSON.stringify({
      protocol: REMOTE_PROTOCOL, supabaseUrl: SUPABASE_ORIGIN, supabasePublishableKey: "sb_publishable_example", pairingOnly: true,
    }), { status: 200, headers: { "Content-Type": "application/json" } });
    if (u.pathname === "/device/heartbeat") return new Response(JSON.stringify({ ok: true, device_id: deviceId }), { status: 200, headers: { "Content-Type": "application/json" } });
    if (u.pathname === "/device/calls/pending") return new Response(JSON.stringify({
      ok: true, calls: [{ id: callId, tool_name: "list_processes", tool_args: {}, claim_id: "claim-123" }],
    }), { status: 200, headers: { "Content-Type": "application/json" } });
    if (u.pathname === `/device/calls/${callId}/result`) {
      posted.push(JSON.parse(init.body));
      return new Response(JSON.stringify({ ok: true }), { status: 200, headers: { "Content-Type": "application/json" } });
    }
    return new Response("{}", { status: 404 });
  };
  const result = await connectDevice({
    fetchImpl, openBrowser: async () => {}, notify: () => {}, delay: async () => {},
    deviceName: "SEGREDO", storage: { load: () => saved0, save: () => {} },
    heartbeatMs: 1, maxHeartbeats: 1, runEngineOnce: true, maxDispatchPolls: 1,
    engineSessionFactory: async () => ({
      callTool: async (name, args) => { engineCalls.push({ name, args }); return { content: [{ type: "text", text: "p1\np2" }] }; },
      close: async () => {},
    }),
  });
  assert.equal(result.connected, true);
  assert.deepEqual(engineCalls, [{ name: "list_processes", args: {} }, { name: "list_processes", args: {} }]);
  assert.equal(posted.length, 1);
  assert.equal(posted[0].status, "completed");
  assert.equal(posted[0].claim_id, "claim-123");
});

test("pareamento novo confirma heartbeat e persiste a sessão sem exibir tokens", async () => {
  const calls = [];
  let saved = null;
  const notices = [];
  const result = await connectDevice({
    fetchImpl: mockFetch(calls),
    openBrowser: async () => {},
    notify: (msg) => notices.push(msg),
    delay: async () => {},
    deviceName: "SEGREDO",
    storage: { load: () => null, save: (data) => { saved = data; } },
    heartbeatMs: 1,
    maxHeartbeats: 2,
  });
  assert.equal(result.device_id, deviceId);
  assert.equal(result.heartbeats, 2);
  assert.equal(saved.device_id, deviceId);
  assert.equal(saved.token, token);
  assert.ok(calls.some((c) => c.path === "/device/heartbeat" && c.auth.includes(token)));
  assert.ok(!notices.join("\n").includes(token));
  assert.ok(notices.some((msg) => msg.includes("ONLINE")));
});

test("sessão salva reutiliza refresh quando o token expira", async () => {
  const calls = [];
  let refreshed = false;
  const saved0 = { device_id: deviceId, token: "x".repeat(43), refresh_token: refresh, device_name: "SEGREDO" };
  let saved = null;
  const fetchImpl = async (url, init = {}) => {
    const u = new URL(url);
    calls.push({ path: u.pathname, auth: init.headers?.Authorization || "" });
    if (u.pathname === "/api/mcp-info") return new Response(JSON.stringify({
      protocol: REMOTE_PROTOCOL, supabaseUrl: SUPABASE_ORIGIN, supabasePublishableKey: "sb_publishable_example", pairingOnly: true,
    }), { status: 200, headers: { "Content-Type": "application/json" } });
    if (u.pathname === "/device/heartbeat") {
      const ok = (init.headers?.Authorization || "").includes(token);
      return new Response(JSON.stringify(ok ? { ok: true, device_id: deviceId } : { ok: false, error: "invalid_device_token" }), { status: ok ? 200 : 401, headers: { "Content-Type": "application/json" } });
    }
    if (u.pathname === "/device/token/refresh") {
      refreshed = true;
      return new Response(JSON.stringify({ ok: true, device_id: deviceId, token, token_expires_at: new Date(Date.now() + 3600000).toISOString() }), { status: 200, headers: { "Content-Type": "application/json" } });
    }
    return new Response("{}", { status: 404 });
  };
  const result = await connectDevice({
    fetchImpl, openBrowser: async () => {}, notify: () => {}, delay: async () => {},
    deviceName: "SEGREDO", storage: { load: () => saved0, save: (data) => { saved = data; } },
    heartbeatMs: 1, maxHeartbeats: 1,
  });
  assert.equal(result.device_id, deviceId);
  assert.equal(refreshed, true);
  assert.equal(saved.token, token);
});
