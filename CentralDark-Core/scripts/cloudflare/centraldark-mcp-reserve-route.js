// @owner CentralDark-Core/scripts/cloudflare/centraldark-mcp-reserve-route.js
// @doc_ref ../../docs/DOMINIOS/API-CENTRALDARK.md
// Reconciled from deployed version 04c8505d-abcd-4b2a-8c3b-002fc793627a.
// Commander backend owns authentication, authorization and request validation.
const MCP_PUBLIC_METHODS = {
  "/api/mcp-info": ["GET","HEAD","OPTIONS"],
  "/api/mcp": ["GET","POST","DELETE","OPTIONS"],
  "/.well-known/oauth-protected-resource": ["GET"],
  "/.well-known/oauth-protected-resource/api/mcp": ["GET"],
  "/.well-known/oauth-authorization-server": ["GET"],
  "/token": ["POST"],
  "/token/revoke": ["POST"],
  "/oauth/callback": ["GET","OPTIONS"],
  "/device/start": ["POST","OPTIONS"],
  "/device/poll": ["POST","OPTIONS"],
  "/device/revoke": ["POST","OPTIONS"],
  "/device/pair/start": ["POST","OPTIONS"],
  "/device/pair/status": ["POST","OPTIONS"],
  "/device/pair/approve": ["POST","OPTIONS"],
  "/device/headless/code": ["POST","OPTIONS"],
  "/device/headless/inspect": ["POST","OPTIONS"],
  "/device/headless/approve": ["POST","OPTIONS"],
  "/device/headless/token": ["POST","OPTIONS"],
  "/device/heartbeat": ["POST","OPTIONS"],
  "/device/token/refresh": ["POST","OPTIONS"],
  "/device/devices/self/revoke": ["POST","OPTIONS"],
  "/device/account/devices": ["GET","OPTIONS"],
  "/device/account/usage": ["GET","OPTIONS"],
  "/admin/commander/metering": ["GET","POST","OPTIONS"],
  "/device/account/plan": ["GET","OPTIONS"],
  "/device/account/catalog": ["GET","OPTIONS"],
  "/admin/commander/plans": ["GET","OPTIONS"],
  "/admin/commander/plans/save": ["POST","OPTIONS"],
  "/admin/commander/assignments": ["POST","OPTIONS"],
  "/admin/commander/assignments/save": ["POST","OPTIONS"],
  "/admin/commander/history": ["POST","OPTIONS"],
  "/device/account/devices/revoke": ["POST","OPTIONS"],
  "/device/calls/pending": ["GET","OPTIONS"],
  "/device/toolsets/pending": ["GET"],
  "/device/calls/approvals": ["GET"],
  "/authorize": ["GET","POST","OPTIONS"],
};
const CALL_RESULT_RE = /^\/device\/calls\/[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}\/result$/i;
const PREFLIGHT_RE = /^\/device\/(?:toolsets|calls)\/[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}\/preflight$/i;
const TOOLSET_CONFIRM_RE = /^\/device\/toolsets\/[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}\/confirm$/i;
const CALL_ACTION_RE = /^\/device\/calls\/[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}\/(?:decide|claim|finish)$/i;

function allowedMethods(path) {
  return MCP_PUBLIC_METHODS[path] ||
    (CALL_RESULT_RE.test(path) ? ["POST", "OPTIONS"] :
      PREFLIGHT_RE.test(path) ? ["GET"] :
        TOOLSET_CONFIRM_RE.test(path) || CALL_ACTION_RE.test(path) ? ["POST"] : null);
}

function routeError(status, error) {
  return new Response(JSON.stringify({ error }), { status, headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" } });
}

export default {
  async fetch(request) {
    const incoming = new URL(request.url);
    const allowed = allowedMethods(incoming.pathname);
    if (incoming.origin !== "https://mcp.centralldark.com" || !allowed) {
      return routeError(404, "route_not_forwarded");
    }
    if (!allowed.includes(request.method)) {
      return routeError(405, "method_not_allowed");
    }
    // Forward original headers, method, query and body to the fixed Commander origin.
    // Never invent credentials or follow an upstream OAuth redirect.
    const target = new URL(incoming.pathname + incoming.search, "https://commandermcp.centralldark.com");
    try {
      const response = await fetch(new Request(target, request), { redirect: "manual" });
      const headers = new Headers(response.headers);
      headers.set("Cache-Control", "no-store");
      return new Response(response.body, { status: response.status, headers });
    } catch {
      return routeError(502, "upstream_unavailable");
    }
  },
};
