import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const source = readFileSync(new URL("./centraldark-mcp-reserve-route.js", import.meta.url), "utf8");

const worker = (await import("data:text/javascript;base64," + Buffer.from(source).toString("base64"))).default;

function harness(upstream = () => new Response("{}", { status: 200 })) {
  const calls = [];
  return {
    calls,
    async request(path, init, origin = "https://mcp.centralldark.com") {
      const originalFetch = globalThis.fetch;
      globalThis.fetch = async (request, options) => {
        calls.push({ request, options });
        return upstream(request, options);
      };
      try {
        return await worker.fetch(new Request(origin + path, init));
      } finally {
        globalThis.fetch = originalFetch;
      }
    },
  };
}

test("consent preserves body, Origin, bearer and selector on the fixed API upstream", async () => {
  const h = harness();
  const body = JSON.stringify({ pair_id: "fixture", code: "fixture-code", nonce: "fixture-nonce" });
  await h.request("/authorize?pair_id=fixture", {
    method: "POST",
    headers: { Origin: "https://mcp.centralldark.com", Authorization: "Bearer fixture-only",
      "Content-Type": "application/json", Accept: "application/json", "X-CentralDark-Pairing-Route": "mcp-v1" },
    body,
  });
  assert.equal(h.calls.length, 1);
  const { request, options } = h.calls[0];
  assert.equal(request.url, "https://commandermcp.centralldark.com/authorize?pair_id=fixture");
  assert.equal(request.headers.get("origin"), "https://mcp.centralldark.com");
  assert.equal(request.headers.get("authorization"), "Bearer fixture-only");
  assert.equal(request.headers.get("x-centraldark-pairing-route"), "mcp-v1");
  assert.equal(request.headers.get("accept"), "application/json");
  assert.equal(request.headers.get("content-type"), "application/json");
  assert.equal(await request.text(), body);
  assert.equal(options.redirect, "manual");
});

test("OAuth redirect and query pass through without following or cache", async () => {
  const target = "https://mcp.centralldark.com/mcp-autorizar?pair_id=fixture";
  const h = harness(() => new Response(null, { status: 302, headers: { Location: target } }));
  const response = await h.request("/authorize?pair_id=fixture&nonce=fixture-nonce");
  assert.equal(response.status, 302);
  assert.equal(response.headers.get("location"), target);
  assert.equal(response.headers.get("cache-control"), "no-store");
  assert.equal(h.calls[0].options.redirect, "manual");
  assert.equal(new URL(h.calls[0].request.url).search, "?pair_id=fixture&nonce=fixture-nonce");
});

test("401 challenge is preserved without fabricating Origin", async () => {
  const challenge = 'Bearer realm="mcp", resource_metadata="https://mcp.centralldark.com/.well-known/oauth-protected-resource"';
  const h = harness(() => new Response('{"error":"unauthorized"}', { status: 401, headers: { "WWW-Authenticate": challenge } }));
  const response = await h.request("/api/mcp");
  assert.equal(response.status, 401);
  assert.equal(response.headers.get("www-authenticate"), challenge);
  assert.equal(h.calls[0].request.headers.has("origin"), false);
});

test("deployed native methods are forwarded and obsolete methods denied", async () => {
  const h = harness(() => new Response(null, { status: 204 }));
  for (const [path, method] of [
    ["/api/mcp-info", "HEAD"], ["/device/pair/status", "POST"],
    ["/.well-known/oauth-protected-resource", "GET"], ["/token", "POST"],
  ]) assert.equal((await h.request(path, { method })).status, 204);
  assert.equal(h.calls.length, 4);
  for (const [path, method] of [["/api/mcp", "HEAD"], ["/device/pair/status", "GET"], ["/.well-known/oauth-protected-resource", "HEAD"], ["/token", "OPTIONS"]]) {
    assert.equal((await h.request(path, { method })).status, 405);
  }
  assert.equal(h.calls.length, 4);
});

test("device polling body stays in body, never becomes a query", async () => {
  const h = harness();
  await h.request("/device/pair/status", { method: "POST", body: "fixture-secret-in-body" });
  assert.equal(new URL(h.calls[0].request.url).search, "");
  assert.equal(await h.calls[0].request.text(), "fixture-secret-in-body");
});

test("UI, assets, similar paths and administrative routes never reach the backend", async () => {
  const h = harness();
  for (const path of ["/", "/auth", "/mcp-autorizar", "/assets/app.js", "/authorize-extra",
    "/api/mcp/extra", "/admin/catalog", "/device/pair/approve/extra", "/device/devices", "/device/devices/revoke"]) {
    assert.equal((await h.request(path)).status, 404, path);
  }
  assert.equal(h.calls.length, 0);
});

test("API host, foreign host and HTTP cannot form a loop or alternate upstream", async () => {
  const h = harness();
  for (const origin of ["https://api.centralldark.com", "https://example.invalid", "http://mcp.centralldark.com"]) {
    assert.equal((await h.request("/api/mcp", undefined, origin)).status, 404);
  }
  assert.equal(h.calls.length, 0);
});

test("unsupported methods return 405 without sending a subrequest", async () => {
  const h = harness();
  const response = await h.request("/token");
  assert.equal(response.status, 405);
  assert.deepEqual(await response.json(), { error: "method_not_allowed" });
  assert.equal((await h.request("/api/mcp", { method: "PUT" })).status, 405);
  assert.equal(h.calls.length, 0);
});

test("untrusted Origin is preserved for the existing backend to reject", async () => {
  const h = harness(() => new Response('{"error":"origin_not_allowed"}', { status: 403 }));
  const response = await h.request("/authorize", { method: "POST", headers: { Origin: "https://example.invalid" } });
  assert.equal(response.status, 403);
  assert.equal(h.calls[0].request.headers.get("origin"), "https://example.invalid");
});

test("upstream transport errors are 502 and do not expose exception data", async () => {
  const h = harness(() => { throw new Error("fixture-private-detail"); });
  const response = await h.request("/api/mcp");
  assert.equal(response.status, 502);
  assert.deepEqual(await response.json(), { error: "upstream_unavailable" });
});

test("only scoped device account paths and metering are forwarded; retired provider bridge stays closed", async () => {
  const h = harness(() => new Response('{"ok":false,"status":"AUTH_REQUIRED"}', {status:401}));
  for (const [path,method] of [["/device/account/usage","GET"],["/admin/commander/metering","POST"],["/device/account/devices","GET"],["/device/account/devices/revoke","POST"]]) {
    assert.equal((await h.request(path,{method,headers:{Authorization:"Bearer fixture-only"}})).status,401);
  }
  assert.equal(h.calls.length,4);
  assert.equal((await h.request("/admin/provider",{method:"POST"})).status,404);
  assert.equal((await h.request("/device/devices/revoke",{method:"POST"})).status,404);
  assert.equal((await h.request("/device/account/devices",{method:"POST"})).status,405);
  assert.equal((await h.request("/admin/provider/read",{method:"GET"})).status,404);
  assert.equal((await h.request("/admin/provider/read",{method:"POST"})).status,404);
  assert.equal(h.calls.length,4);
});

test("full live exact-path and UUID method matrix", async () => {
  const exact = {
  "/api/mcp-info": [
    "GET",
    "HEAD",
    "OPTIONS"
  ],
  "/api/mcp": [
    "GET",
    "POST",
    "DELETE",
    "OPTIONS"
  ],
  "/.well-known/oauth-protected-resource": [
    "GET"
  ],
  "/.well-known/oauth-protected-resource/api/mcp": [
    "GET"
  ],
  "/.well-known/oauth-authorization-server": [
    "GET"
  ],
  "/token": [
    "POST"
  ],
  "/token/revoke": [
    "POST"
  ],
  "/oauth/callback": [
    "GET",
    "OPTIONS"
  ],
  "/device/start": [
    "POST",
    "OPTIONS"
  ],
  "/device/poll": [
    "POST",
    "OPTIONS"
  ],
  "/device/revoke": [
    "POST",
    "OPTIONS"
  ],
  "/device/pair/start": [
    "POST",
    "OPTIONS"
  ],
  "/device/pair/status": [
    "POST",
    "OPTIONS"
  ],
  "/device/pair/approve": [
    "POST",
    "OPTIONS"
  ],
  "/device/heartbeat": [
    "POST",
    "OPTIONS"
  ],
  "/device/token/refresh": [
    "POST",
    "OPTIONS"
  ],
  "/device/devices/self/revoke": [
    "POST",
    "OPTIONS"
  ],
  "/device/account/devices": [
    "GET",
    "OPTIONS"
  ],
  "/device/account/usage": [
    "GET",
    "OPTIONS"
  ],
  "/admin/commander/metering": [
    "GET",
    "POST",
    "OPTIONS"
  ],
  "/device/account/plan": [
    "GET",
    "OPTIONS"
  ],
  "/admin/commander/plans": [
    "GET",
    "OPTIONS"
  ],
  "/admin/commander/plans/save": [
    "POST",
    "OPTIONS"
  ],
  "/admin/commander/assignments": [
    "POST",
    "OPTIONS"
  ],
  "/admin/commander/assignments/save": [
    "POST",
    "OPTIONS"
  ],
  "/admin/commander/history": [
    "POST",
    "OPTIONS"
  ],
  "/device/account/devices/revoke": [
    "POST",
    "OPTIONS"
  ],
  "/device/calls/pending": [
    "GET",
    "OPTIONS"
  ],
  "/device/toolsets/pending": [
    "GET"
  ],
  "/device/calls/approvals": [
    "GET"
  ],
  "/authorize": [
    "GET",
    "POST",
    "OPTIONS"
  ]
};
  const uuid = "01234567-89ab-cdef-0123-456789abcdef";
  const dynamic = {
    ["/device/calls/" + uuid + "/result"]: ["POST", "OPTIONS"],
    ["/device/calls/" + uuid + "/preflight"]: ["GET"],
    ["/device/toolsets/" + uuid + "/preflight"]: ["GET"],
    ["/device/toolsets/" + uuid + "/confirm"]: ["POST"],
    ["/device/calls/" + uuid + "/decide"]: ["POST"],
    ["/device/calls/" + uuid + "/claim"]: ["POST"],
    ["/device/calls/" + uuid + "/finish"]: ["POST"],
  };
  const h = harness(() => new Response(null, { status: 401 }));
  for (const [path, allowed] of Object.entries({ ...exact, ...dynamic })) {
    for (const method of ["GET", "HEAD", "POST", "OPTIONS", "DELETE", "PUT", "PATCH"]) {
      const count = h.calls.length;
      const res = await h.request(path, { method });
      assert.equal(res.status, allowed.includes(method) ? 401 : 405, method + " " + path);
      assert.equal(h.calls.length, count + Number(allowed.includes(method)));
      if (allowed.includes(method)) assert.equal(res.headers.get("cache-control"), "no-store");
    }
  }
});

test("invalid UUIDs, similar metering paths and closed legacy paths are not forwarded", async () => {
  const h = harness();
  for (const path of ["/device/calls/not-a-uuid/result", "/device/calls/not-a-uuid/claim",
    "/device/toolsets/not-a-uuid/preflight", "/device/account/usage/", "/device/account/usage-extra",
    "/admin/commander/metering/", "/admin/commander/metering-extra",
    "/device/desktop/start", "/device/desktop/session/check", "/register"]) {
    assert.equal((await h.request(path, { method: "POST" })).status, 404, path);
  }
  assert.equal(h.calls.length, 0);
});

test("metering preserves authorization, method and body for the backend to decide", async () => {
  const h = harness(() => new Response('{"error":"forbidden"}', { status: 403 }));
  const body = '{"expected_version":4,"rate":123}';
  const response = await h.request("/admin/commander/metering", { method: "POST",
    headers: { Authorization: "Bearer fixture-only", "Content-Type": "application/json" }, body });
  assert.equal(response.status, 403);
  assert.equal(h.calls[0].request.headers.get("authorization"), "Bearer fixture-only");
  assert.equal(await h.calls[0].request.text(), body);
  assert.equal(h.calls[0].options.redirect, "manual");
  assert.equal((await h.request("/device/account/usage", { method: "POST" })).status, 405);
  assert.equal(h.calls.length, 1);
});

test("all eight metering and plan endpoints preserve exact method and authorization", async () => {
  const added = {
  "/device/account/usage": [
    "GET",
    "OPTIONS"
  ],
  "/admin/commander/metering": [
    "GET",
    "POST",
    "OPTIONS"
  ],
  "/device/account/plan": [
    "GET",
    "OPTIONS"
  ],
  "/admin/commander/plans": [
    "GET",
    "OPTIONS"
  ],
  "/admin/commander/plans/save": [
    "POST",
    "OPTIONS"
  ],
  "/admin/commander/assignments": [
    "POST",
    "OPTIONS"
  ],
  "/admin/commander/assignments/save": [
    "POST",
    "OPTIONS"
  ],
  "/admin/commander/history": [
    "POST",
    "OPTIONS"
  ]
};
  const h = harness(() => new Response('{"error":"unauthorized"}', { status: 401 }));
  for (const [path, methods] of Object.entries(added)) {
    for (const method of ["GET","HEAD","POST","OPTIONS","DELETE","PUT","PATCH"]) {
      const before = h.calls.length;
      const response = await h.request(path, { method, headers: { Authorization: "Bearer fixture-only" } });
      assert.equal(response.status, methods.includes(method) ? 401 : 405);
      assert.equal(h.calls.length, before + Number(methods.includes(method)));
      if (methods.includes(method)) {
        const request = h.calls.at(-1).request;
        assert.equal(request.url, "https://commandermcp.centralldark.com" + path);
        assert.equal(request.headers.get("authorization"), "Bearer fixture-only");
        assert.equal(response.headers.get("cache-control"), "no-store");
      }
    }
    for (const suffix of ["/", "-extra", "/nested"]) {
      assert.equal((await h.request(path + suffix, { method: "POST" })).status, 404);
    }
    assert.equal((await h.request(path, { method: methods[0] }, "https://example.invalid")).status, 404);
  }
});
