// Capacidade Windows Casa dentro do catálogo do MCP CentralDark já existente.
// HTTP interno: VPS MCP -> tailnet privada -> CentralDark Casa Agent (MIT engine).
import { z } from "zod";
import { auditStartupSnapshot } from "../../lib/admin-guard.js";
import { getCentralDarkSupabaseAuthConfig } from "../../desktop-pairing-config.js";
import { getDispatcherRuntimeTools } from "../core/mcp-admin.js";
const json = (value) => ({ content: [{ type: "text", text: JSON.stringify(value, null, 2) }] });
function url(path) {
    const host = process.env.CENTRALDARK_CASA_TAILSCALE_HOST || "windows-casa.tail6d7aa4.ts.net";
    if (!/^[a-zA-Z0-9.-]{1,100}$/.test(host))
        throw Error("CASA_TAILSCALE_HOST_INVALID");
    return "http://" + host + ":9100" + path;
}
async function callCasa(method, path, payload) {
    const token = process.env.CENTRALDARK_CASA_BRIDGE_TOKEN || "";
    if (token.length < 24)
        return { ok: false, status: "CASA_BRIDGE_TOKEN_NOT_CONFIGURED", executed: false };
    try {
        const response = await fetch(url(path), {
            method,
            headers: { "Authorization": "Bearer " + token, "Content-Type": "application/json" },
            ...(payload ? { body: JSON.stringify(payload) } : {}),
            signal: AbortSignal.timeout(30000)
        });
        const raw = await response.text();
        let data;
        try {
            data = JSON.parse(raw);
        }
        catch {
            return { ok: false, status: "CASA_RESPONSE_NOT_JSON", httpStatus: response.status, executed: false };
        }
        return { ...data, httpStatus: response.status, route: "CASA_TAILSCALE_NATIVE" };
    }
    catch (e) {
        return { ok: false, status: "CASA_ROUTE_UNAVAILABLE",
            reason: String(e?.cause?.code || e?.code || e?.message || e).slice(0, 220), executed: false };
    }
}
const annotations = (write, title) => ({
    readOnlyHint: !write, destructiveHint: write, idempotentHint: !write,
    openWorldHint: false, title
});
const filePath = z.string().min(1).max(2048);
// #OBSERVACOES# @owner: MCP Casa | @doc_ref: apps/modulos/mcp/README.md
// @last_updated: 2026-12-19T20:43:42Z | @implementado: candidato Notepad e diagnóstico de bloqueio start_process.
// @pendente: candidato em quarentena; @next_cursor: provar consentimento e compensação na Casa.
export async function resolveOwnedDevice({ base, key, userId, deviceId, ownedDevices, fetchImpl = fetch }) {
    const registry = Array.isArray(ownedDevices) ? ownedDevices : [];
    const entry = registry.find(d => d.device_id === deviceId);
    const query = new URLSearchParams({ user_id: "eq." + userId, select: "id" });
    if (entry) {
        if (entry.status !== "online" || !entry.device_name)
            return { ok: false, status: "DEVICE_NOT_ONLINE", executed: false };
        if (registry.filter(d => d.device_name === entry.device_name && d.status === "online").length !== 1)
            return { ok: false, status: "DEVICE_ID_AMBIGUOUS", executed: false };
        query.set("device_name", "eq." + entry.device_name);
    }
    else
        query.set("id", "eq." + deviceId);
    const response = await fetchImpl(base + "/rest/v1/mcp_devices?" + query, {
        headers: { apikey: key, Authorization: "Bearer " + key }, signal: AbortSignal.timeout(10000)
    });
    if (!response.ok)
        return { ok: false, status: "DEVICE_LOOKUP_FAILED", httpStatus: response.status, executed: false };
    const rows = await response.json();
    if (!Array.isArray(rows) || rows.length === 0)
        return { ok: false, status: "DEVICE_NOT_OWNED", executed: false };
    if (rows.length !== 1 || !rows[0]?.id)
        return { ok: false, status: "DEVICE_ID_AMBIGUOUS", executed: false };
    return { ok: true, deviceId: rows[0].id };
}
export async function awaitDeviceResult({ base, key, userId, deviceId, callId, fetchImpl = fetch, wait = ms => new Promise(r => setTimeout(r, ms)), attempts = 12 }) {
    const query = new URLSearchParams({ id: "eq." + callId, user_id: "eq." + userId, select: "status,result,error_message" });
    // Consultas RPC devem verificar a sessão pelo mcp_commander_result, não por esta rota.
    query.set("request_session_id", "is.null");
    if (deviceId)
        query.set("device_id", "eq." + deviceId);
    let lastStatus = "pending";
    for (let i = 0; i < attempts; i++) {
        const response = await fetchImpl(base + "/rest/v1/mcp_remote_calls?" + query, {
            headers: { apikey: key, Authorization: "Bearer " + key }, signal: AbortSignal.timeout(10000)
        });
        if (!response.ok)
            return { ok: false, status: "DEVICE_CALL_READ_FAILED", httpStatus: response.status, call_id: callId };
        const rows = await response.json();
        if (!Array.isArray(rows) || rows.length !== 1)
            return { ok: false, status: "DEVICE_CALL_NOT_FOUND", call_id: callId };
        const row = rows[0];
        lastStatus = row.status;
        if (row.status === "completed")
            return { ok: true, status: "completed", call_id: callId, result: row.result };
        if (["failed", "cancelled", "timed_out"].includes(row.status))
            return { ok: false, status: row.status, call_id: callId, error_message: row.error_message || null };
        if (i + 1 < attempts)
            await wait(1000);
    }
    return { ok: true, status: lastStatus, call_id: callId };
}
// #OBSERVACOES# @owner: MCP Casa | @doc_ref: apps/modulos/mcp/docs/ARQUITETURA.md
// @last_updated: 2026-12-19T21:13:59Z | @implementado: resultado RPC usa sessão autenticada.
// @pendente: bind, enqueue, claim e finish integrados; @next_cursor: provar consentimento e fluxo completo.
export async function readCommanderResult({ base, key, userId, sessionId, callId, fetchImpl = fetch }) {
    const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    if (![userId, sessionId, callId].every(v => typeof v === "string" && uuid.test(v)))
        return { ok: false, status: "DEVICE_RPC_SESSION_REQUIRED" };
    try {
        const response = await fetchImpl(base + "/rest/v1/rpc/mcp_commander_result", {
            method: "POST", redirect: "error", signal: AbortSignal.timeout(10000),
            headers: { apikey: key, Authorization: "Bearer " + key, "Content-Type": "application/json" },
            body: JSON.stringify({ p_user: userId, p_session: sessionId, p_call: callId })
        });
        if (!response.ok)
            return { ok: false, status: "DEVICE_RPC_RESULT_UNAVAILABLE" };
        const row = await response.json();
        if (row === null)
            return null;
        if (!row || row.call_id !== callId || !["pending", "executing", "completed", "failed", "cancelled", "timed_out"].includes(row.status))
            return { ok: false, status: "DEVICE_RPC_RESULT_INVALID" };
        return { ok: row.status !== "failed" && row.status !== "cancelled" && row.status !== "timed_out",
            status: row.status, call_id: row.call_id, result: row.result ?? null, error_message: row.error_message ?? null };
    }
    catch {
        return { ok: false, status: "DEVICE_RPC_RESULT_UNAVAILABLE" };
    }
}
// #OBSERVACOES# @owner: MCP Casa | @doc_ref: apps/modulos/mcp/docs/ARQUITETURA.md
// @last_updated: 2026-12-19T21:27:57Z | @implementado: enqueue RPC de list_processes com grant existente.
// @pendente: bind consentido no Gateway; @next_cursor: provar origem e escopo da concessão.
export async function enqueueCommanderRead({ base, key, userId, sessionId, deviceId, pairedDeviceId, arguments: toolArgs, fetchImpl = fetch, now = Date.now }) {
    const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    if (![userId, deviceId].every(v => typeof v === "string" && uuid.test(v)))
        return { ok: false, status: "DEVICE_RPC_IDENTITY_REQUIRED" };
    try {
        const query = new URLSearchParams({ id: `eq.${deviceId}`, user_id: `eq.${userId}`,
            select: "id,user_id,bound_session_id,revoked_at,grant_expires_at,allowed_tools", limit: "2" });
        const response = await fetchImpl(base + "/rest/v1/mcp_devices?" + query, {
            headers: { apikey: key, Authorization: "Bearer " + key }, redirect: "error", signal: AbortSignal.timeout(10000)
        });
        if (!response.ok)
            return { ok: false, status: "DEVICE_RPC_GRANT_UNAVAILABLE" };
        const rows = await response.json();
        if (!Array.isArray(rows) || rows.length !== 1 || rows[0].id !== deviceId || rows[0].user_id !== userId)
            return { ok: false, status: "DEVICE_RPC_GRANT_INVALID" };
        const grant = rows[0];
        if (grant.revoked_at !== null)
            return { ok: false, status: "DEVICE_RPC_GRANT_INVALID" };
        if (grant.bound_session_id === null)
            return null;
        if (typeof grant.bound_session_id !== "string" || !uuid.test(grant.bound_session_id) ||
            typeof sessionId !== "string" || !uuid.test(sessionId) || pairedDeviceId !== deviceId ||
            !Array.isArray(grant.allowed_tools) || !grant.allowed_tools.includes("list_processes") ||
            !toolArgs || typeof toolArgs !== "object" || Array.isArray(toolArgs) || Object.keys(toolArgs).length !== 0)
            return { ok: false, status: "DEVICE_RPC_GRANT_INVALID" };
        const expires = Date.parse(grant.grant_expires_at), current = now();
        if (!Number.isFinite(expires) || expires <= current + 1000)
            return { ok: false, status: "DEVICE_RPC_GRANT_INVALID" };
        const sent = await fetchImpl(base + "/rest/v1/rpc/mcp_commander_enqueue", {
            method: "POST", redirect: "error", signal: AbortSignal.timeout(10000),
            headers: { apikey: key, Authorization: "Bearer " + key, "Content-Type": "application/json" },
            body: JSON.stringify({ p_user: userId, p_session: sessionId, p_device: deviceId, p_tool: "list_processes",
                p_args: {}, p_metadata: { via: "gateway-device-call" }, p_timeout: new Date(Math.min(current + 60000, expires - 1)).toISOString() })
        });
        if (!sent.ok)
            return { ok: false, status: sent.status >= 500 ? "DEVICE_RPC_ENQUEUE_UNCONFIRMED" : "DEVICE_RPC_ENQUEUE_REJECTED" };
        const callId = await sent.json();
        if (typeof callId !== "string" || !uuid.test(callId))
            return { ok: false, status: "DEVICE_RPC_ENQUEUE_UNCONFIRMED" };
        return { ok: true, status: "pending", call_id: callId };
    }
    catch {
        return { ok: false, status: "DEVICE_RPC_ENQUEUE_UNCONFIRMED" };
    }
}
export const casaPrivateTools = [
    { name: "centraldark_casa_status",
        description: "Estado atual do adapter CentralDark Casa Commander pelo Tailscale; online não substitui prova de comando.",
        annotations: annotations(false, "Casa — Estado"),
        inputSchema: z.object({}),
        handler: async () => json(await callCasa("GET", "/health"))
    },
    { name: "centraldark_casa_list_directory",
        description: "Lista diretório Windows da Casa SEGREDO por engine local do MCP CentralDark.",
        annotations: annotations(false, "Casa — Listar pasta"),
        inputSchema: z.object({ path: filePath }),
        handler: async ({ path }) => json(await callCasa("POST", "/tool", { name: "list_directory", arguments: { path } }))
    },
    // Primeiro teste E2E: a Casa já permite list_processes no motor MIT local.
    // Expor a mesma leitura no MCP Hostinger sem novo executor, SSH ou escrita.
    { name: "centraldark_casa_list_processes",
        description: "Lista processos do Windows na Casa autorizada pela ponte Tailscale; não executa comandos.",
        annotations: annotations(false, "Casa — Listar processos"),
        inputSchema: z.object({}),
        handler: async () => json(await callCasa("POST", "/tool", { name: "list_processes", arguments: {} }))
    },
    { name: "centraldark_casa_read_file",
        description: "Lê arquivo da Casa SEGREDO pelo Tailscale privado e engine local.",
        annotations: annotations(false, "Casa — Ler arquivo"),
        inputSchema: z.object({ path: filePath }),
        handler: async ({ path }) => json(await callCasa("POST", "/tool", { name: "read_file", arguments: { path } }))
    },
    { name: "centraldark_casa_tool_call",
        description: "Capacidades administrativas da Casa. Requer OAuth admin, auditoria pronta, autorização e opt-in local.",
        annotations: annotations(true, "Casa — Ferramenta administrativa"),
        inputSchema: z.object({
            name: z.string().regex(/^[a-z_]{3,64}$/),
            arguments: z.record(z.string(), z.unknown()).default({})
        }),
        handler: async (input, ctx) => {
            const scopes = new Set(String(ctx?.oauthScope || "").split(/\s+/));
            if (ctx?.admin !== true || !scopes.has("admin") || !ctx?.callerUser || !ctx?.correlationId ||
                ctx?.autoMission === true || ctx?.authProvenance !== "verified_oauth_admin")
                return json({ ok: false, status: "CASA_ADMIN_OAUTH_REQUIRED", executed: false });
            const audit = await auditStartupSnapshot(getDispatcherRuntimeTools());
            if (audit?.ready !== true)
                return json({ ok: false, status: "AUDITORIA_STARTUP_INDISPONIVEL", executed: false });
            return json(await callCasa("POST", "/tool", { name: input.name, arguments: input.arguments }));
        }
    },
    { name: "centraldark_device_call",
        description: "Executa list_processes no dispositivo pareado e aguarda brevemente o resultado. Exige OAuth admin verificado; demais ferramentas aguardam proteção administrativa apropriada.",
        annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: false, openWorldHint: false, title: "Dispositivo — enfileirar chamada" },
        inputSchema: z.object({
            device_id: z.string().uuid(),
            tool_name: z.string().regex(/^[a-z_]{3,64}$/),
            arguments: z.record(z.string(), z.unknown()).default({})
        }),
        handler: async (input, ctx) => {
            const scopes = new Set(String(ctx?.oauthScope || "").split(/\s+/));
            if (ctx?.admin !== true || !scopes.has("admin") || !ctx?.callerUser || !ctx?.correlationId ||
                ctx?.autoMission === true || ctx?.authProvenance !== "verified_oauth_admin")
                return json({ ok: false, status: "DEVICE_CALL_ADMIN_OAUTH_REQUIRED", executed: false });
            if (input.tool_name === "start_process")
                return json({ ok: false, status: "DEVICE_CALL_PROTECTED_TOOL_UNAVAILABLE", executed: false,
                    reason: "START_PROCESS_REQUIRES_PROTECTED_ROUTE",
                    detail: "start_process não está disponível nesta rota. O candidato restrito ao Notepad permanece em quarentena; nenhuma execução foi solicitada." });
            if (input.tool_name !== "list_processes")
                return json({ ok: false, status: "DEVICE_CALL_PROTECTED_TOOL_UNAVAILABLE", executed: false });
            if (!ctx.account?.user_id || ctx.account.user_id !== ctx.callerUser)
                return json({ ok: false, status: "DEVICE_CALL_ACCOUNT_REQUIRED", executed: false });
            const audit = await auditStartupSnapshot(getDispatcherRuntimeTools());
            if (audit?.ready !== true)
                return json({ ok: false, status: "AUDITORIA_STARTUP_INDISPONIVEL", executed: false });
            const cfg = getCentralDarkSupabaseAuthConfig();
            const key = String(process.env.HUB_SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY || "").trim();
            if (!cfg || !key)
                return json({ ok: false, status: "REMOTE_CALLS_NOT_CONFIGURED", executed: false });
            const userId = ctx.account?.user_id || ctx.callerUser;
            try {
                const owned = typeof ctx.listOwnedDevices === "function" ? ctx.listOwnedDevices() : [];
                const device = await resolveOwnedDevice({ base: cfg.supabaseUrl, key, userId, deviceId: input.device_id,
                    ownedDevices: owned });
                if (!device.ok)
                    return json(device);
                const found = Array.isArray(owned) ? owned.find(d => d.device_id === input.device_id && d.status === "online") : null;
                const paired = found && owned.filter(d => d.device_name === found.device_name).length === 1 ? found : null;
                const rpc = await enqueueCommanderRead({ base: cfg.supabaseUrl, key, userId, sessionId: ctx.account.session_id,
                    deviceId: device.deviceId, pairedDeviceId: paired?.device_id, arguments: input.arguments });
                if (rpc !== null)
                    return json(rpc);
                const response = await fetch(cfg.supabaseUrl + "/rest/v1/mcp_remote_calls", {
                    method: "POST",
                    headers: { apikey: key, Authorization: "Bearer " + key, "Content-Type": "application/json", Prefer: "return=representation" },
                    body: JSON.stringify({
                        user_id: userId, device_id: device.deviceId, tool_name: input.tool_name,
                        tool_args: input.arguments,
                        timeout_at: new Date(Date.now() + 10 * 60_000).toISOString(),
                        metadata: { via: "gateway-device-call" },
                    }),
                    signal: AbortSignal.timeout(15000),
                });
                const data = await response.json().catch(() => null);
                if (!response.ok || !Array.isArray(data) || !data[0]?.id)
                    return json({ ok: false, status: "DEVICE_CALL_INSERT_FAILED", httpStatus: response.status, executed: false });
                return json(await awaitDeviceResult({ base: cfg.supabaseUrl, key, userId, deviceId: device.deviceId, callId: data[0].id }));
            }
            catch (error) {
                return json({ ok: false, status: "DEVICE_CALL_UNAVAILABLE", reason: String(error?.message || error).slice(0, 220), executed: false });
            }
        }
    },
    { name: "centraldark_device_start_notepad",
        description: "Candidato administrativo para iniciar somente o Notepad do sistema no dispositivo autorizado. Em revisão; exige auditoria e opt-in local comprovado.",
        annotations: annotations(true, "Dispositivo — iniciar Notepad"),
        inputSchema: z.object({ device_id: z.string().uuid() }),
        handler: async (input, ctx) => {
            const scopes = new Set(String(ctx?.oauthScope || "").split(/\s+/));
            if (ctx?.authorizedDestructiveTool !== "centraldark_device_start_notepad" ||
                ctx?.admin !== true || !scopes.has("admin") || ctx?.authProvenance !== "verified_oauth_admin" ||
                ctx?.autoMission === true || !ctx?.callerUser || !ctx?.correlationId ||
                !ctx.account?.user_id || ctx.account.user_id !== ctx.callerUser)
                return json({ ok: false, status: "DEVICE_CALL_ADMIN_OAUTH_REQUIRED", executed: false });
            const owned = typeof ctx.listOwnedDevices === "function" ? ctx.listOwnedDevices() : [];
            const device = Array.isArray(owned) ? owned.find(x => x.device_id === input.device_id) : null;
            if (!device || device.status !== "online" || device.notepad_start_optin !== true)
                return json({ ok: false, status: "DEVICE_NOTEPAD_OPTIN_REQUIRED", executed: false });
            const cfg = getCentralDarkSupabaseAuthConfig();
            const key = String(process.env.HUB_SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY || "").trim();
            if (!cfg || !key)
                return json({ ok: false, status: "REMOTE_CALLS_NOT_CONFIGURED", executed: false });
            try {
                const resolved = await resolveOwnedDevice({ base: cfg.supabaseUrl, key, userId: ctx.account.user_id,
                    deviceId: input.device_id, ownedDevices: owned });
                if (!resolved.ok)
                    return json(resolved);
                const response = await fetch(cfg.supabaseUrl + "/rest/v1/mcp_remote_calls", {
                    method: "POST", headers: { apikey: key, Authorization: "Bearer " + key, "Content-Type": "application/json", Prefer: "return=representation" },
                    body: JSON.stringify({ user_id: ctx.account.user_id, device_id: resolved.deviceId,
                        tool_name: "start_process", tool_args: { command: "notepad.exe", timeout_ms: 5000 }, status: "pending",
                        timeout_at: new Date(Date.now() + 10 * 60_000).toISOString(), metadata: { via: "gateway-notepad-admin" } }),
                    signal: AbortSignal.timeout(15000)
                });
                const rows = await response.json().catch(() => null);
                if (!response.ok || !Array.isArray(rows) || !rows[0]?.id)
                    return json({ ok: false, status: "DEVICE_CALL_INSERT_FAILED", httpStatus: response.status, executed: false });
                return json(await awaitDeviceResult({ base: cfg.supabaseUrl, key, userId: ctx.account.user_id,
                    deviceId: resolved.deviceId, callId: rows[0].id }));
            }
            catch (error) {
                return json({ ok: false, status: "DEVICE_CALL_UNAVAILABLE", reason: String(error?.message || error).slice(0, 220), executed: false });
            }
        }
    },
    { name: "centraldark_device_call_result",
        description: "Consulta o estado e resultado de uma chamada já enviada ao dispositivo, pelo call_id, sem executar novamente. Exige OAuth admin da conta proprietária.",
        annotations: annotations(false, "Dispositivo — consultar resultado"),
        inputSchema: z.object({ call_id: z.string().uuid() }),
        handler: async (input, ctx) => {
            const scopes = new Set(String(ctx?.oauthScope || "").split(/\s+/));
            if (ctx?.admin !== true || !scopes.has("admin") || !ctx?.callerUser || !ctx?.correlationId ||
                ctx?.autoMission === true || ctx?.authProvenance !== "verified_oauth_admin" ||
                !ctx.account?.user_id || ctx.account.user_id !== ctx.callerUser)
                return json({ ok: false, status: "DEVICE_CALL_ADMIN_OAUTH_REQUIRED", executed: false });
            const cfg = getCentralDarkSupabaseAuthConfig();
            const key = String(process.env.HUB_SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY || "").trim();
            if (!cfg || !key)
                return json({ ok: false, status: "REMOTE_CALLS_NOT_CONFIGURED", executed: false });
            try {
                if (ctx.account.session_id) {
                    const rpc = await readCommanderResult({ base: cfg.supabaseUrl, key, userId: ctx.account.user_id,
                        sessionId: ctx.account.session_id, callId: input.call_id });
                    if (rpc !== null)
                        return json(rpc);
                }
                return json(await awaitDeviceResult({ base: cfg.supabaseUrl, key, userId: ctx.account.user_id,
                    callId: input.call_id, attempts: 1 }));
            }
            catch (error) {
                return json({ ok: false, status: "DEVICE_CALL_UNAVAILABLE", reason: String(error?.message || error).slice(0, 220), executed: false });
            }
        }
    }
];
//# sourceMappingURL=casa-private.js.map