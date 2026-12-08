// Native EasyPanel MCP discovery. No service mutations or secret reads.
const ENDPOINTS = Object.freeze({ external: "https://easypanel.centralldark.com/api/mcp", casa_dev: "http://easypanel:3000/api/mcp" });
const TOOLS = Object.freeze({
  search_procedures: "DISCOVERY",
  execute_query: "READ_PENDING_ALLOWLIST",
  execute_mutation: "WRITE_BLOCKED",
  execute_destructive: "DESTRUCTIVE_BLOCKED",
});

function verifiedAdmin(ctx) {
  return ctx?.admin === true && String(ctx.oauthScope || "").split(/\s+/).includes("admin") &&
    Boolean(ctx.callerUser && ctx.correlationId) &&
    ["verified_oauth_admin", "verified_hub_admin"].includes(ctx.authProvenance);
}

function sanitizeMetadata(value, secrets, depth = 0) {
  if (depth > 18) return "[TRUNCATED]";
  if (typeof value === "string") {
    let text = value;
    for (const secret of secrets) if (secret) text = text.split(secret).join("[REDACTED]");
    return text.replace(/Bearer\s+\S+/gi, "Bearer [REDACTED]").slice(0, 8000);
  }
  if (Array.isArray(value)) return value.slice(0, 200).map(item => sanitizeMetadata(item, secrets, depth + 1));
  if (value && typeof value === "object") return Object.fromEntries(Object.entries(value).slice(0, 200)
    .filter(([key]) => !["default", "examples", "example"].includes(key))
    .map(([key, item]) => [key, sanitizeMetadata(item, secrets, depth + 1)]));
  return value;
}

async function connectNative(headers, endpoint) {
  if (!Object.values(ENDPOINTS).includes(endpoint)) throw new Error("EASYPANEL_DESTINATION_REJECTED");
  const { Client } = await import("@modelcontextprotocol/sdk/client/index.js");
  const { StreamableHTTPClientTransport } = await import("@modelcontextprotocol/sdk/client/streamableHttp.js");
  const transport = new StreamableHTTPClientTransport(new URL(endpoint), {
    requestInit: { headers, redirect: "error" },
    fetch: async (input, init = {}) => {
      const target = new URL(input instanceof Request ? input.url : String(input));
      if (target.href !== endpoint) throw new Error("EASYPANEL_DESTINATION_REJECTED");
      const signal = AbortSignal.any([AbortSignal.timeout(15000), ...(init.signal ? [init.signal] : [])]);
      return fetch(input, { ...init, redirect: "error", signal });
    },
  });
  const client = new Client({ name: "centraldark-easypanel-catalog", version: "1.0.0" });
  try {
    await client.connect(transport, { timeout: 15000 });
    return client;
  } catch (error) {
    await client.close().catch(() => {});
    throw error;
  }
}

export async function discoverEasyPanel(ctx, input, readCredential, connect = connectNative) {
  const fail = status => ({ ok: false, provider: "easypanel", status });
  if (!verifiedAdmin(ctx)) return fail("EASYPANEL_VERIFIED_ADMIN_REQUIRED");
  const target = input.target ?? "external";
  if (!Object.hasOwn(ENDPOINTS, target)) return fail("EASYPANEL_TARGET_INVALID");
  const dev = target === "casa_dev";
  let client;
  try {
    if (dev && String(readCredential("EASYPANEL_DEV_ENDPOINT") || "").trim() !== ENDPOINTS.casa_dev) return fail("EASYPANEL_DEV_BINDING_REQUIRED");
    const key = String(readCredential(dev ? "EASYPANEL_DEV_API_KEY" : "EASYPANEL_API_KEY") || "").trim();
    const accessId = dev ? "" : String(readCredential("EASYPANEL_CF_ACCESS_CLIENT_ID") || "").trim();
    const accessSecret = dev ? "" : String(readCredential("EASYPANEL_CF_ACCESS_CLIENT_SECRET") || "").trim();
    if (!key) return fail("EASYPANEL_CREDENTIAL_MISSING");
    if (Boolean(accessId) !== Boolean(accessSecret)) return fail("EASYPANEL_ACCESS_PAIR_INCOMPLETE");
    if ([key, accessId, accessSecret].some(value => /\s/.test(value))) return fail("EASYPANEL_CREDENTIAL_INVALID");
    const headers = { Authorization: `Bearer ${key}` };
    if (accessId) Object.assign(headers, { "CF-Access-Client-Id": accessId, "CF-Access-Client-Secret": accessSecret });
    client = await connect(headers, ENDPOINTS[target]);
    const catalog = new Map();
    let cursor;
    for (let page = 0; page < 8; page++) {
      const result = await client.listTools(cursor ? { cursor } : {}, { timeout: 15000 });
      if (!Array.isArray(result.tools)) return fail("EASYPANEL_CATALOG_INVALID");
      for (const tool of result.tools) if (Object.hasOwn(TOOLS, tool.name) && tool.inputSchema?.type === "object") catalog.set(tool.name, tool);
      cursor = result.nextCursor;
      if (!cursor) break;
    }
    if (cursor) return fail("EASYPANEL_CATALOG_PAGINATION_LIMIT");
    const secrets = [key, accessId, accessSecret].filter(Boolean);
    const items = [...catalog.values()].map(tool => ({
      name: tool.name, description: sanitizeMetadata(tool.description || "", secrets),
      inputSchema: sanitizeMetadata(tool.inputSchema, secrets), execution: TOOLS[tool.name],
    }));
    const output = { ok: true, provider: "easypanel", target, status: items.length === 4 ? "NATIVE_CATALOG_MEASURED" : "NATIVE_CATALOG_PARTIAL", items, observedAt: new Date().toISOString(), mutationPolicy: "BLOCKED", evidenceBoundary: "NATIVE_DISCOVERY_ONLY" };
    const search = String(input.search || "").trim();
    if (!search) return output;
    if (search.length > 160) return fail("EASYPANEL_SEARCH_TOO_LONG");
    const schema = catalog.get("search_procedures")?.inputSchema;
    const properties = schema?.properties || {};
    const field = ["query", "search", "text", "keywords"].find(name => properties[name]?.type === "string");
    if (!field || (schema.required || []).some(name => name !== field)) return { ...output, ok: false, status: "EASYPANEL_SEARCH_SCHEMA_UNPROVEN" };
    const result = await client.callTool({ name: "search_procedures", arguments: { [field]: search } }, undefined, { timeout: 15000 });
    if (result.isError) return fail("EASYPANEL_SEARCH_REJECTED");
    const metadata = result.structuredContent ?? result.content?.filter(item => item.type === "text").map(item => {
      try { return JSON.parse(item.text); } catch { return item.text; }
    });
    if (metadata == null) return fail("EASYPANEL_SEARCH_RESULT_UNPROVEN");
    return { ...output, status: "NATIVE_PROCEDURES_DISCOVERED", procedures: sanitizeMetadata(metadata, secrets) };
  } catch {
    return fail("EASYPANEL_NATIVE_CONNECTION_OR_DISCOVERY_FAILED");
  } finally {
    if (client) await client.close().catch(() => {});
  }
}
