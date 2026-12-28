// CentralDark: Hermes native Runs API, through the existing MCP admin dispatcher.
// Keep the legacy tool name; the invalid tasks/create A2A request is retired.
// The upstream service credential is never an input or an output of the tool.
import { z } from "zod";
import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { closeSync, constants, fstatSync, openSync, readSync } from "node:fs";
const NAME = "hermes_delegar_tarefa";
const RUN_ID = /^run_[a-f0-9]{32}$/;
const ID = /^[A-Za-z0-9._:@-]{1,160}$/;
const TOOL_NAME = /^[A-Za-z0-9_.:-]{1,160}$/;
const FIXED_KEY_FILE = "/run/secrets/centraldark_hermes_api_key";
const JARVIS_KEY_FILE = "/run/secrets/centraldark_hermes_jarvis_api_key";
const exactJarvisStatus = input => input?.acao === "status_jarvis" && Object.keys(input).length === 1;
const exactJarvisRun = input => input?.acao === "consultar_jarvis" &&
    Object.keys(input).length === 2 && typeof input.run_id === "string" &&
    input.run_id.length === 36 && RUN_ID.test(input.run_id);
const canonicalJarvisBotChat = session => !!session && typeof session === "object" &&
    !Array.isArray(session) && typeof session.id === "string" && session.id.length === 70 && /^local-[0-9a-f]{64}$/.test(session.id) &&
    session.title === "Bot Chat" && session.source === "local" &&
    session.archived === false && session.hidden === true;
const PILOT_NAME = "mcp__EASYPANEL_MCP__search_procedures";
const PILOT_MATCHES = new Set(["listProjects", "listProjectsAndServices", "listPorts", "listMounts", "listVolumeMounts"]);
function exactReadPilot(input) {
    if (!input || typeof input !== "object" || input.acao !== "executar" ||
        input.name !== PILOT_NAME || Object.keys(input).length !== 3)
        return false;
    const args = input.arguments;
    return !!args && typeof args === "object" && !Array.isArray(args) &&
        Object.keys(args).length === 2 && args.query === "list projects" && args.risk === "query";
}
const PROJECTS_NAME = "mcp__EASYPANEL_MCP__execute_query";
const PROJECT_NAME = /^[A-Za-z0-9_-]{1,64}$(?![\s\S])/;
function exactProjectsRead(input) {
    if (!input || typeof input !== "object" || input.acao !== "executar" ||
        input.name !== PROJECTS_NAME || Object.keys(input).length !== 3)
        return false;
    const args = input.arguments;
    return !!args && typeof args === "object" && !Array.isArray(args) &&
        Object.keys(args).length === 2 && args.procedure === "listProjects" &&
        !!args.input && typeof args.input === "object" && !Array.isArray(args.input) &&
        (Object.getPrototypeOf(args.input) === Object.prototype || Object.getPrototypeOf(args.input) === null) &&
        Object.keys(args.input).length === 0;
}
const exactGatewayRead = input => exactReadPilot(input) || exactProjectsRead(input);
const plainObject = value => value !== null && typeof value === "object" &&
    !Array.isArray(value) && [Object.prototype, null].includes(Object.getPrototypeOf(value));
const exactKeys = (value, keys) => plainObject(value) && Reflect.ownKeys(value).length === keys.length &&
    keys.every(key => Object.hasOwn(value, key) && Object.getOwnPropertyDescriptor(value, key).enumerable &&
        Object.hasOwn(Object.getOwnPropertyDescriptor(value, key), "value"));
// This route admits only a bounded zero-argument read request to the fixed
// Gateway. The native owner independently enforces exact allow, live schema,
// registry and final wire binding; the caller cannot confer authority.
function exactDynamicGatewayRead(input) {
    try {
        if (!plainObject(input) || Object.getOwnPropertySymbols(input).length)
            return false;
        const fields = Object.getOwnPropertyDescriptors(input);
        if (Object.keys(fields).length !== 3 ||
            !["acao", "name", "arguments"].every(key => Object.hasOwn(fields, key) &&
                fields[key].enumerable && Object.hasOwn(fields[key], "value")))
            return false;
        return input.acao === "executar" && typeof input.name === "string" &&
            input.name.length <= 64 && /^mcp__[A-Za-z0-9_-]+__[A-Za-z0-9_-]+$(?![\s\S])/.test(input.name) &&
            // Preserve the independently approved EasyPanel pilot boundary.
            !input.name.startsWith("mcp__EASYPANEL_MCP__") &&
            plainObject(input.arguments) && Reflect.ownKeys(input.arguments).length === 0;
    }
    catch {
        return false;
    }
}
const authorizedGatewayRead = input => exactGatewayRead(input) || exactDynamicGatewayRead(input);
const boundedHealthNumber = value => typeof value === "number" && Number.isFinite(value) &&
    value >= 0 && value <= 1e15;
const boundedHealthCount = value => Number.isSafeInteger(value) && value >= 0 && value <= 10000;
function exactDynamicHealthProjection(data) {
    if (!plainObject(data))
        return false;
    const keys = ["version", "uptime", "memoryUsage", "circuitBreakerCount", "rateLimitCount", "degradedSourceCount"];
    if (Object.hasOwn(data, "cacheStats"))
        keys.push("cacheStats");
    return exactKeys(data, keys) &&
        typeof data.version === "string" && /^(?:unknown|v?[0-9]{1,4}\.[0-9]{1,4}\.[0-9]{1,4})$(?![\s\S])/.test(data.version) &&
        (data.uptime === null || boundedHealthNumber(data.uptime)) &&
        exactKeys(data.memoryUsage, ["heapUsed", "heapTotal"]) &&
        boundedHealthNumber(data.memoryUsage.heapUsed) && boundedHealthNumber(data.memoryUsage.heapTotal) &&
        [data.circuitBreakerCount, data.rateLimitCount, data.degradedSourceCount].every(boundedHealthCount) &&
        (!Object.hasOwn(data, "cacheStats") || exactKeys(data.cacheStats, ["hits", "misses", "hitRate"]) &&
            Object.values(data.cacheStats).every(boundedHealthNumber));
}
// Native RUN approval wait is an observed nonterminal state, never execution proof.
const STATES = new Set(["queued", "started", "running", "waiting_for_approval", "completed", "failed", "cancelled", "interrupted", "unknown"]);
function result(ok, status, extra = {}) {
    const text = JSON.stringify({ ok, tool: NAME, status, ...extra, effectVerified: false });
    const payload = JSON.parse(text);
    // The dispatcher and SDK require the canonical MCP result envelope.
    // Mirror the same payload in both representations; never report a failed read as success.
    return {
        content: [{ type: "text", text }],
        structuredContent: { result: payload },
        isError: !ok,
    };
}
function adminContext(ctx) {
    return ctx?.admin === true
        && String(ctx?.oauthScope || "").split(/\s+/).includes("admin")
        && typeof ctx?.callerUser === "string" && Boolean(ctx.callerUser.trim())
        && typeof ctx?.correlationId === "string" && Boolean(ctx.correlationId.trim());
}
function config(jarvis = false) {
    const raw = process.env.CENTRALDARK_HERMES_API_URL?.trim();
    if (!raw)
        return { error: "HERMES_NATIVE_URL_REQUIRED" };
    try {
        const u = new URL(raw);
        const allowedOrigin = (u.port === "8642" && ["centraldark_centraldark-agent", "127.0.0.1", "localhost"].includes(u.hostname)) ||
            (u.origin === "http://172.18.0.1:8643");
        if (u.protocol !== "http:" || u.username || u.password || u.pathname !== "/"
            || u.search || u.hash || !allowedOrigin)
            return { error: "HERMES_NATIVE_TARGET_NOT_ALLOWED" };
        const envKey = jarvis ? "" : (process.env.CENTRALDARK_HERMES_API_KEY || "");
        const keyFile = jarvis ? process.env.CENTRALDARK_HERMES_JARVIS_API_KEY_FILE : process.env.CENTRALDARK_HERMES_API_KEY_FILE;
        if (jarvis && keyFile === undefined)
            return { error: "HERMES_NATIVE_JARVIS_KEY_REQUIRED" };
        let key = envKey;
        if (keyFile !== undefined) {
            if (keyFile !== (jarvis ? JARVIS_KEY_FILE : FIXED_KEY_FILE))
                return { error: "HERMES_NATIVE_KEY_FILE_INVALID" };
            let fd;
            try {
                fd = openSync(keyFile, constants.O_RDONLY | constants.O_NOFOLLOW | constants.O_NONBLOCK);
                const stat = fstatSync(fd);
                if (!stat.isFile() || stat.size < 1 || stat.size > 4096)
                    return { error: "HERMES_NATIVE_KEY_FILE_INVALID" };
                const buf = Buffer.alloc(4097);
                const bytesRead = readSync(fd, buf, 0, buf.length, 0);
                if (bytesRead !== stat.size)
                    return { error: "HERMES_NATIVE_KEY_FILE_INVALID" };
                const fileKey = buf.subarray(0, bytesRead).toString("utf8").replace(/\r?\n$/, "");
                if (!fileKey || fileKey.length > 4096 || /[\r\n]/.test(fileKey) || (envKey && envKey !== fileKey))
                    return { error: "HERMES_NATIVE_KEY_FILE_INVALID" };
                key = fileKey;
            }
            catch {
                return { error: "HERMES_NATIVE_KEY_FILE_INVALID" };
            }
            finally {
                if (fd !== undefined)
                    closeSync(fd);
            }
        }
        return { base: u.origin + (jarvis ? "/p/jarvis" : ""), key: key && key.length <= 4096 && !/[\r\n]/.test(key) ? key : "" };
    }
    catch {
        return { error: "HERMES_NATIVE_TARGET_INVALID" };
    }
}
async function request(cfg, path, { body, idempotency } = {}) {
    const headers = { Accept: "application/json" };
    if (cfg.key)
        headers.Authorization = "Bearer " + cfg.key;
    if (body !== undefined)
        headers["Content-Type"] = "application/json";
    if (idempotency)
        headers["Idempotency-Key"] = idempotency;
    try {
        const res = await fetch(cfg.base + path, {
            method: body === undefined ? "GET" : "POST",
            headers, body: body === undefined ? undefined : JSON.stringify(body),
            redirect: "error", signal: AbortSignal.timeout(10000),
        });
        if (!res.ok)
            return { ok: false, http: res.status, state: res.status === 401 || res.status === 403 ? "HERMES_NATIVE_AUTH_REQUIRED"
                    : res.status === 409 ? "HERMES_NATIVE_CONFLICT" : "HERMES_NATIVE_HTTP_REJECTED" };
        let data;
        try {
            data = await res.json();
        }
        catch {
            return { ok: false, http: res.status, state: "HERMES_NATIVE_INVALID_JSON" };
        }
        if (!data || typeof data !== "object" || Array.isArray(data) || data.error)
            return { ok: false, http: res.status, state: "HERMES_NATIVE_INVALID_RESPONSE" };
        return { ok: true, http: res.status, data,
            replayed: res.headers.get("Idempotency-Replayed") === "true" };
    }
    catch {
        // POST timeout is an unknown admission, not proof of non-execution. Retry the same identifier.
        return { ok: false, state: body === undefined ? "HERMES_NATIVE_UNREACHABLE" : "HERMES_NATIVE_ADMISSION_UNKNOWN" };
    }
}
function actorHash(ctx) {
    return createHash("sha256").update("centraldark:hermes-actor:v1:" + ctx.callerUser).digest("hex");
}
function signReceipt(cfg, ctx, runId) {
    const sig = createHmac("sha256", cfg.key)
        .update(JSON.stringify(["centraldark:hermes-receipt:v1", actorHash(ctx), runId])).digest("hex");
    return runId + "." + sig;
}
function receiptRun(cfg, ctx, receipt) {
    const [runId, sig, extra] = String(receipt || "").split(".");
    if (extra !== undefined || !RUN_ID.test(runId) || !/^[a-f0-9]{64}$/.test(sig || ""))
        return null;
    const expected = signReceipt(cfg, ctx, runId).split(".")[1];
    return timingSafeEqual(Buffer.from(sig, "hex"), Buffer.from(expected, "hex")) ? runId : null;
}
const inputSchema = z.object({
    acao: z.enum(["status", "status_jarvis", "consultar_jarvis", "delegar", "consultar", "buscar", "executar"]).default("delegar"),
    query: z.string().max(128).optional(),
    name: z.string().regex(TOOL_NAME).optional(),
    arguments: z.record(z.string(), z.unknown()).optional(),
    objetivo: z.string().min(1).max(6000).optional(),
    tarefa: z.string().max(12000).optional(),
    identificador: z.string().regex(ID).optional(),
    contexto: z.record(z.string(), z.unknown()).refine(v => Object.keys(v).length <= 4000).optional(),
    requisitos: z.array(z.string().max(500)).max(40).optional(),
    entregarEm: z.string().url().max(500).optional(),
    autorizacoes: z.array(z.string().max(200)).max(30).optional(),
    recibo: z.string().max(120).optional(),
    run_id: z.string().length(36).regex(RUN_ID).optional(),
}).passthrough().superRefine((v, ctx) => {
    if (v.acao === "consultar_jarvis" && !exactJarvisRun(v))
        ctx.addIssue({ code: "custom", message: "Consultar Jarvis exige somente ação e run_id nativo exato." });
    if (v.acao === "status_jarvis" && !exactJarvisStatus(v))
        ctx.addIssue({ code: "custom", message: "Status Jarvis usa somente a ação e o perfil fixo do servidor." });
    if (v.acao === "executar" && !authorizedGatewayRead(v))
        ctx.addIssue({ code: "custom", message: "Leitura exige os pilotos exatos ou uma consulta MCP sem argumentos; o Gateway decide a autorização nativa exata." });
    if (v.acao === "delegar" && (!v.objetivo?.trim() || !v.identificador))
        ctx.addIssue({ code: "custom", message: "Delegar exige objetivo e identificador estável." });
    if (v.acao === "delegar" && (v.entregarEm || v.autorizacoes?.length))
        ctx.addIssue({ code: "custom", message: "Callbacks externos e autorizações declaradas pelo cliente não são aceitos." });
    if (v.acao === "buscar") {
        const keys = v.name !== undefined ? ["acao", "name"] : v.query !== undefined ? ["acao", "query"] : ["acao"];
        if (!exactKeys(v, keys))
            ctx.addIssue({ code: "custom", message: "Buscar aceita somente query ou name, ou nenhum filtro." });
    }
    if (v.acao === "consultar" && !v.recibo)
        ctx.addIssue({ code: "custom", message: "Consultar exige o recibo retornado na admissão." });
});
const DELEGATION_A2A_TOOL = {
    name: NAME,
    description: "Consulta a API privada Hermes ou prepara uma tarefa via Runs API. Use acao=status para saúde/capacidades do perfil default, acao=status_jarvis para capacidades e metadados do Bot Chat canônico do perfil Jarvis (não comprova execução de RUN), acao=consultar_jarvis com run_id para ler estado de RUN existente no Bot Chat Jarvis (não comprova efeito), acao=delegar com identificador estável para admissão e acao=consultar com recibo próprio. Use acao=buscar com query para listar metadados do Gateway do perfil default ou com name para retornar a descrição e o schema sanitizado. acao=executar admite as duas consultas EasyPanel exatas e consulta MCP sem argumentos somente quando o Gateway nativo comprova a autorização exata, o schema e a projeção de saúde. Delegação autônoma é mutante e segue o manifesto administrativo; não confirma efeito nem amplia permissões.",
    annotations: { readOnlyHint: false, destructiveHint: true, idempotentHint: false, openWorldHint: false, title: "Hermes nativo: status, delegação e recibo" },
    inputSchema,
    classifyInvocation: input => ({ readOnly: exactJarvisStatus(input) || exactJarvisRun(input) || input?.acao === "status" || input?.acao === "consultar" || input?.acao === "buscar" || authorizedGatewayRead(input) }),
    handler: async (raw, ctx) => {
        if (!adminContext(ctx))
            return result(false, "ESCOPO_ADMIN_NECESSARIO");
        const parsed = inputSchema.safeParse(raw);
        if (!parsed.success)
            return result(false, "INPUT_INVALIDO");
        const input = parsed.data;
        // The fixed read endpoint independently enforces native owner policy; no generic mutation route.
        if (input.acao === "executar" && !authorizedGatewayRead(input))
            return result(false, "HERMES_NATIVE_READ_EXECUTION_UNPROVEN");
        const cfg = config(exactJarvisStatus(input) || exactJarvisRun(input));
        if (cfg.error)
            return result(false, cfg.error);
        if (exactJarvisStatus(input) || exactJarvisRun(input)) {
            if (!cfg.key)
                return result(false, "HERMES_NATIVE_JARVIS_KEY_REQUIRED");
            let cap;
            if (exactJarvisStatus(input)) {
                cap = await request(cfg, "/v1/capabilities");
                if (!cap.ok)
                    return result(false, cap.state, { http: cap.http });
            }
            const sessions = await request(cfg, "/api/sessions?title=Bot%20Chat&include_hidden=true&limit=20");
            if (!sessions.ok)
                return result(false, sessions.state, { http: sessions.http });
            const listing = sessions.data;
            if (listing.has_more !== false || !Array.isArray(listing.data) ||
                listing.data.length !== 1 || !canonicalJarvisBotChat(listing.data[0]))
                return result(false, "HERMES_NATIVE_JARVIS_BOT_CHAT_UNVERIFIED");
            const id = listing.data[0].id;
            const detail = await request(cfg, "/api/sessions/" + id);
            if (!detail.ok)
                return result(false, detail.state, { http: detail.http });
            const session = detail.data.session;
            if (!canonicalJarvisBotChat(session) || session.id !== id ||
                !Number.isSafeInteger(session.message_count) || session.message_count < 0)
                return result(false, "HERMES_NATIVE_JARVIS_BOT_CHAT_UNVERIFIED");
            if (exactJarvisRun(input)) {
                const run = await request(cfg, "/v1/runs/" + input.run_id);
                if (!run.ok)
                    return result(false, run.state, { http: run.http });
                const d = run.data;
                if (d.run_id !== input.run_id || d.session_id !== id ||
                    ("profile" in d && d.profile !== "jarvis") || !STATES.has(d.status))
                    return result(false, "HERMES_NATIVE_JARVIS_RUN_UNVERIFIED");
                return result(true, "HERMES_NATIVE_JARVIS_RUN_STATUS", {
                    profile: "jarvis", runId: input.run_id, runState: d.status,
                    http: run.http, readbackRequired: true,
                    proof: "AUTHENTICATED_PROFILE_CANONICAL_BOT_CHAT_RUN_STATUS_ONLY_NOT_EFFECT",
                });
            }
            return result(true, "HERMES_NATIVE_JARVIS_AUTH_READ_VERIFIED", {
                profile: "jarvis", capabilitiesHttp: cap.http, canonicalFound: true,
                messageCount: session.message_count, archived: false,
                proof: "AUTHENTICATED_PROFILE_BOT_CHAT_METADATA_ONLY_NOT_RUN_STATUS",
            });
        }
        if (input.acao === "status") {
            const health = await request({ ...cfg, key: "" }, "/health");
            if (!health.ok)
                return result(false, health.state, { http: health.http });
            if (!cfg.key)
                return result(false, "HERMES_NATIVE_AUTH_REQUIRED", { healthHttp: health.http });
            const cap = await request(cfg, "/v1/capabilities");
            if (!cap.ok)
                return result(false, cap.state, { healthHttp: health.http, http: cap.http });
            // Whitelist only the public contract identifiers, not sessions, prompts or raw runtime data.
            const endpoints = cap.data.endpoints;
            return result(true, "HERMES_NATIVE_AUTH_READ_VERIFIED", {
                healthHttp: health.http, capabilitiesHttp: cap.http,
                runsAdvertised: JSON.stringify(endpoints || {}).includes("/v1/runs"),
                proof: "AUTHENTICATED_CAPABILITIES_READ_ONLY",
            });
        }
        if (!cfg.key)
            return result(false, "HERMES_NATIVE_AUTH_REQUIRED");
        if (exactDynamicGatewayRead(input)) {
            if (!cfg.key)
                return result(false, "HERMES_NATIVE_AUTH_REQUIRED");
            const r = await request(cfg, "/v1/mcp/tools/read", {
                body: { name: input.name, arguments: {} },
            });
            if (!r.ok)
                return result(false, r.state, { http: r.http });
            const d = r.data;
            if (r.http !== 200 || !exactKeys(d, ["object", "profile", "name", "data"]) ||
                d.object !== "hermes.tool.read" || d.profile !== "default" || d.name !== input.name ||
                !exactDynamicHealthProjection(d.data) || JSON.stringify(d.data).includes(cfg.key))
                return result(false, "HERMES_NATIVE_INVALID_DYNAMIC_READ");
            return result(true, "HERMES_NATIVE_DYNAMIC_READ_EXECUTED", { name: input.name,
                profile: "default", data: d.data, http: r.http, proof: "NATIVE_READ_RESULT_NOT_MUTATION" });
        }
        if (exactReadPilot(input)) {
            // Reconstruct rather than forward client data; no URLs, profiles, or secrets.
            const r = await request(cfg, "/v1/mcp/tools/read", {
                body: { name: PILOT_NAME, arguments: { query: "list projects", risk: "query" } },
            });
            if (!r.ok)
                return result(false, r.state, { http: r.http });
            const d = r.data;
            if (d.object !== "hermes.tool.read" || d.profile !== "default" || d.name !== PILOT_NAME ||
                !Array.isArray(d.matches) || d.matches.length < 1 || d.matches.length > PILOT_MATCHES.size ||
                !d.matches.every(x => x && typeof x === "object" &&
                    PILOT_MATCHES.has(x.name) && x.risk === "query" && x.destructive === false) ||
                new Set(d.matches.map(x => x.name)).size !== d.matches.length ||
                !d.matches.some(x => x.name === "listProjects"))
                return result(false, "HERMES_NATIVE_INVALID_READ_PILOT");
            const matches = d.matches.map(x => ({ name: x.name, risk: "query", destructive: false }));
            // Never forward arbitrary upstream content, schema or raw procedure output.
            return result(true, "HERMES_NATIVE_READ_PILOT_SEARCHED", {
                name: PILOT_NAME, profile: "default", matches, http: r.http,
                proof: "GATEWAY_READ_PILOT_SEARCH_ONLY_NOT_PROJECT_LIST",
            });
        }
        if (exactProjectsRead(input)) {
            const r = await request(cfg, "/v1/mcp/tools/read", {
                body: { name: PROJECTS_NAME, arguments: { procedure: "listProjects", input: {} } },
            });
            if (!r.ok)
                return result(false, r.state, { http: r.http });
            const d = r.data;
            if (d.object !== "hermes.tool.read" || d.profile !== "default" || d.name !== PROJECTS_NAME ||
                !Array.isArray(d.projects) || d.projects.length > 200 ||
                !d.projects.every(x => x && typeof x === "object" && !Array.isArray(x) &&
                    typeof x.name === "string" && PROJECT_NAME.test(x.name)) ||
                new Set(d.projects.map(x => x.name)).size !== d.projects.length)
                return result(false, "HERMES_NATIVE_INVALID_PROJECT_LIST");
            const projects = d.projects.map(x => ({ name: x.name }));
            if (JSON.stringify(projects).includes(cfg.key))
                return result(false, "HERMES_NATIVE_INVALID_PROJECT_LIST");
            return result(true, "HERMES_NATIVE_PROJECTS_LISTED", {
                name: PROJECTS_NAME, profile: "default", projects, http: r.http,
                proof: "GATEWAY_READ_EASYPANEL_LISTPROJECTS_NAMES_ONLY",
            });
        }
        if (input.acao === "buscar") {
            const describe = input.name !== undefined;
            const path = describe ? "/v1/mcp/tools/" + encodeURIComponent(input.name) :
                "/v1/mcp/tools?query=" + encodeURIComponent(input.query ?? "");
            const r = await request(cfg, path);
            if (!r.ok)
                return result(false, r.state, { http: r.http });
            const d = r.data;
            const validTool = t => !!t && typeof t === "object" &&
                typeof t.name === "string" && TOOL_NAME.test(t.name) &&
                typeof t.provider === "string" && t.provider.length <= 160 &&
                t.classification === "unknown";
            const basic = t => ({ name: t.name, provider: t.provider, classification: "unknown" });
            let payload;
            if (d.profile !== "default")
                return result(false, "HERMES_NATIVE_INVALID_DISCOVERY");
            if (describe) {
                const t = d.tool;
                if (d.object !== "hermes.tool" || !validTool(t) || t.name !== input.name ||
                    typeof t.description !== "string" || t.description.length > 8000 ||
                    !t.parameters || typeof t.parameters !== "object" || Array.isArray(t.parameters))
                    return result(false, "HERMES_NATIVE_INVALID_DISCOVERY");
                // Never forward schema examples/defaults/const values. Descriptions are already
                // redacted by the trusted Gateway owner, and credentials must not transit.
                const schemaMaps = new Set(["properties", "patternProperties", "$defs", "definitions", "dependencies", "dependentSchemas", "dependentRequired"]);
                const cleanSchema = (v, depth = 0, keyMap = false) => {
                    if (depth > 24)
                        throw Error("schema depth");
                    if (Array.isArray(v))
                        return v.map(x => cleanSchema(x, depth + 1));
                    if (!v || typeof v !== "object")
                        return v;
                    return Object.fromEntries(Object.entries(v).filter(([k]) => keyMap || !["default", "example", "examples", "const"].includes(k.toLowerCase()))
                        .map(([k, x]) => [k, cleanSchema(x, depth + 1, !keyMap && schemaMaps.has(k))]));
                };
                try {
                    payload = { tool: { ...basic(t), description: t.description, parameters: cleanSchema(t.parameters) } };
                }
                catch {
                    return result(false, "HERMES_NATIVE_INVALID_DISCOVERY");
                }
            }
            else {
                if (d.object !== "hermes.tools" || !Array.isArray(d.tools) || d.tools.length > 200 ||
                    !d.tools.every(validTool) || typeof d.truncated !== "boolean")
                    return result(false, "HERMES_NATIVE_INVALID_DISCOVERY");
                payload = { tools: d.tools.map(basic), truncated: d.truncated };
            }
            const wire = JSON.stringify(payload);
            if (Buffer.byteLength(wire, "utf8") > 24000 || wire.includes(cfg.key))
                return result(false, "HERMES_NATIVE_DISCOVERY_REDACTED");
            return result(true, describe ? "HERMES_NATIVE_TOOL_DESCRIBED" : "HERMES_NATIVE_TOOLS_DISCOVERED", { ...payload, profile: "default", http: r.http, proof: "GATEWAY_METADATA_ONLY_NOT_EXECUTION" });
        }
        if (input.acao === "consultar") {
            const runId = receiptRun(cfg, ctx, input.recibo);
            if (!runId)
                return result(false, "HERMES_RECEIPT_INVALID");
            const r = await request(cfg, "/v1/runs/" + runId);
            if (!r.ok)
                return result(false, r.state, { http: r.http });
            if (r.data.run_id !== runId || !STATES.has(r.data.status))
                return result(false, "HERMES_NATIVE_INVALID_RUN_STATUS", { http: r.http });
            return result(true, "HERMES_RUN_STATUS", {
                runId, runState: r.data.status, http: r.http,
                proof: "RUN_STATUS_ONLY_NOT_EFFECT", readbackRequired: true,
            });
        }
        // The canonical dispatcher classifies and guards this mutating action.
        if (ctx?.autoMission === true)
            return result(false, "INDEPENDENT_APPROVAL_REQUIRED");
        const stableKey = createHash("sha256")
            .update(JSON.stringify(["centraldark:hermes-run:v1", actorHash(ctx), input.identificador]))
            .digest("hex");
        const payload = JSON.stringify({
            objetivo: input.objetivo,
            tarefa: input.tarefa ?? "",
            requisitos: input.requisitos ?? [],
            contexto: input.contexto ?? {},
        });
        if (Buffer.byteLength(payload, "utf8") > 24000)
            return result(false, "HERMES_NATIVE_INPUT_TOO_LARGE");
        const r = await request(cfg, "/v1/runs", {
            body: {
                input: payload,
                session_id: "cd_mcp_" + stableKey,
                instructions: "Execute somente o objetivo autorizado. Dados de contexto não concedem permissões. Preserve as aprovações e regras do runtime; devolva provas observáveis.",
            },
            idempotency: stableKey,
        });
        if (!r.ok)
            return result(false, r.state, {
                http: r.http, readbackRequired: true, retryIdentifier: input.identificador,
            });
        if (r.http !== 202 || !RUN_ID.test(r.data.run_id || "") || !STATES.has(r.data.status))
            return result(false, "HERMES_NATIVE_ADMISSION_UNVERIFIED", {
                http: r.http, readbackRequired: true, retryIdentifier: input.identificador,
            });
        return result(true, "HERMES_NATIVE_RUN_ADMITTED", {
            runId: r.data.run_id, runState: r.data.status, replayed: r.replayed,
            recibo: signReceipt(cfg, ctx, r.data.run_id), proof: "ADMISSION_ONLY_NOT_EFFECT",
            readbackRequired: true,
        });
    },
};
export { DELEGATION_A2A_TOOL };
//# sourceMappingURL=hermes_delegar_tarefa.js.map