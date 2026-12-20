import { createHash, randomBytes, randomUUID, timingSafeEqual } from "node:crypto";
import { chmodSync, existsSync, mkdirSync, readFileSync, renameSync, statSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { dirname, isAbsolute, join } from "node:path";
import express from "express";
import { DESKTOP_SURFACE, getCentralDarkSupabaseAuthConfig, getDesktopPairingConfig } from "./desktop-pairing-config.js";
const DEFAULT_TTL_MS = 2 * 60_000;
const DEFAULT_STALE_MS = 45_000;
const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const DEFAULT_DEVICE_TOKEN_TTL_MS = Number(process.env.CENTRALDARK_DEVICE_TOKEN_TTL_MS || 30 * 24 * 60 * 60_000);
const DEFAULT_REGISTRY_PATH = process.env.CENTRALDARK_DEVICE_REGISTRY_PATH || join(homedir(), ".centraldark", "mcp-device-registry.json");
const sha256 = (value) => createHash("sha256").update(String(value)).digest("hex");
const safeEqual = (a, b) => {
    const aa = Buffer.from(String(a));
    const bb = Buffer.from(String(b));
    return aa.length === bb.length && timingSafeEqual(aa, bb);
};
const bearerFrom = (req) => /^Bearer\s+(.+)$/i.exec(String(req.headers.authorization || "").trim())?.[1]?.trim() || "";
const cleanText = (value, fallback = "") => String(value ?? fallback).trim().slice(0, 160);
export function createDevicePairingStore(options = {}) {
    const registryPath = options.registryPath || DEFAULT_REGISTRY_PATH;
    if (!isAbsolute(registryPath))
        throw new Error("DEVICE_REGISTRY_PATH_NOT_ABSOLUTE");
    const ttlMs = Number(options.ttlMs || DEFAULT_TTL_MS);
    const staleMs = Number(options.staleMs || DEFAULT_STALE_MS);
    const deviceTokenTtlMs = Number(options.deviceTokenTtlMs || DEFAULT_DEVICE_TOKEN_TTL_MS);
    const now = options.now || (() => Date.now());
    const pending = new Map();
    function readRegistry() {
        if (!existsSync(registryPath))
            return { version: 1, devices: [] };
        if (!statSync(registryPath).isFile())
            throw new Error("DEVICE_REGISTRY_PATH_NOT_FILE");
        let parsed;
        try {
            parsed = JSON.parse(readFileSync(registryPath, "utf8"));
        }
        catch (error) {
            if (error instanceof SyntaxError)
                throw new Error("DEVICE_REGISTRY_INVALID_JSON");
            throw error;
        }
        if (!parsed || !Array.isArray(parsed.devices))
            throw new Error("DEVICE_REGISTRY_INVALID");
        return parsed;
    }
    function writeRegistry(registry) {
        mkdirSync(dirname(registryPath), { recursive: true, mode: 0o700 });
        const temp = `${registryPath}.${process.pid}.${Date.now()}.tmp`;
        writeFileSync(temp, `${JSON.stringify(registry, null, 2)}\n`, { encoding: "utf8", mode: 0o600 });
        renameSync(temp, registryPath);
        chmodSync(registryPath, 0o600);
    }
    function prune() {
        const t = now();
        for (const [id, item] of pending.entries()) {
            if (item.expiresAt <= t || (item.tokenDelivered && t - item.approvedAt > ttlMs))
                pending.delete(id);
        }
    }
    function makeCode() {
        const raw = randomBytes(4).toString("hex").toUpperCase();
        return `${raw.slice(0, 4)}-${raw.slice(4, 8)}`;
    }
    function start(meta = {}) {
        prune();
        const pairId = randomUUID();
        const pairSecret = randomBytes(24).toString("base64url");
        const consentNonce = randomBytes(24).toString("base64url");
        const item = {
            pairId,
            pairSecretHash: sha256(pairSecret),
            consentNonce,
            code: makeCode(),
            createdAt: now(),
            expiresAt: now() + ttlMs,
            approvedAt: 0,
            tokenDelivered: false,
            token: "",
            refreshToken: "",
            meta: {
                deviceName: cleanText(meta.deviceName, "unknown-device"),
                executor: cleanText(meta.executor, "unknown"),
                surface: cleanText(meta.surface, "unknown"),
            },
        };
        pending.set(pairId, item);
        return { pairId, pairSecret, code: item.code, expiresAt: item.expiresAt };
    }
    function pendingConsent(pairId) {
        prune();
        const item = pending.get(String(pairId || ""));
        if (!item)
            return null;
        return {
            pairId: item.pairId, code: item.code, expiresAt: item.expiresAt,
            deviceName: item.meta.deviceName, executor: item.meta.executor,
            surface: item.meta.surface, nonce: item.consentNonce,
            approved: Boolean(item.deviceId),
        };
    }
    function approveWeb({ pairId, code, nonce, ownerUserId = null }) {
        const item = pendingConsent(pairId);
        if (!item || item.approved)
            return { ok: false, error: "pair_expired_or_completed" };
        if (!safeEqual(item.nonce, nonce))
            return { ok: false, error: "pair_consent_invalid" };
        return approve({ pairId, code, ownerUserId });
    }
    function approve({ pairId, code, deviceName, executor, surface, ownerUserId = null }) {
        prune();
        const item = pending.get(String(pairId));
        if (!item || item.expiresAt <= now())
            return { ok: false, error: "pair_expired_or_missing" };
        const desktop = item.meta.surface === DESKTOP_SURFACE;
        if (desktop && (!ownerUserId || item.deviceId))
            return { ok: false, error: "desktop_owner_required_or_completed" };
        if (!safeEqual(item.code, String(code || "").toUpperCase()))
            return { ok: false, error: "pair_code_mismatch" };
        const tokenTtl = desktop ? Math.min(deviceTokenTtlMs, 5 * 60_000) : deviceTokenTtlMs;
        const token = randomBytes(32).toString("base64url");
        const refreshToken = randomBytes(40).toString("base64url");
        const deviceId = randomUUID();
        const registry = readRegistry();
        registry.devices.push({
            device_id: deviceId,
            owner_user_id: ownerUserId || null,
            device_name: cleanText(deviceName, item.meta.deviceName),
            executor: cleanText(executor, item.meta.executor),
            surface: cleanText(surface, item.meta.surface),
            token_hash: sha256(token),
            refresh_token_hash: sha256(refreshToken),
            token_expires_at: new Date(now() + tokenTtl).toISOString(),
            paired_at: new Date(now()).toISOString(),
            last_heartbeat: null,
            capabilities: {},
        });
        writeRegistry(registry);
        item.deviceId = deviceId;
        item.token = token;
        item.refreshToken = refreshToken;
        item.tokenExpiresAt = now() + tokenTtl;
        item.approvedAt = now();
        return { ok: true, deviceId };
    }
    function status({ pairId, pairSecret }) {
        prune();
        const item = pending.get(String(pairId));
        if (!item || item.expiresAt <= now())
            return { status: "expired" };
        if (!safeEqual(item.pairSecretHash, sha256(pairSecret || "")))
            return { status: "denied" };
        if (!item.deviceId)
            return { status: "pending" };
        if (item.tokenDelivered)
            return { status: "approved", device_id: item.deviceId };
        item.tokenDelivered = true;
        const token = item.token;
        const refreshToken = item.refreshToken;
        item.token = "";
        item.refreshToken = "";
        return { status: "approved", device_id: item.deviceId, token, refresh_token: refreshToken, token_expires_at: new Date(item.tokenExpiresAt).toISOString() };
    }
    // Pairing proof only. Do not mark online or grant a tool capability.
    function checkDesktopSession({ token, deviceId }) {
        if (typeof token !== "string" || !token || typeof deviceId !== "string")
            return { ok: false };
        const hash = sha256(token);
        const device = readRegistry().devices.find(entry => entry.device_id === deviceId && entry.surface === DESKTOP_SURFACE &&
            entry.owner_user_id && safeEqual(entry.token_hash || "", hash));
        if (!device || !Number.isFinite(Date.parse(device.token_expires_at)) ||
            Date.parse(device.token_expires_at) <= now())
            return { ok: false };
        return { ok: true, device_id: deviceId, pairing_only: true };
    }
    // #OBSERVACOES# @owner: MCP pairing | @doc_ref: apps/modulos/mcp/docs/ARQUITETURA.md
    // @last_updated: 2026-12-19T21:12:07Z | @implementado: expiração ausente ou inválida não autentica.
    // @pendente: integração de vínculo e RPC; @next_cursor: comprovar consentimento e fluxo autenticado.
    function heartbeat({ token, capabilities = {} }) {
        const tokenHash = sha256(token || "");
        const registry = readRegistry();
        const device = registry.devices.find((entry) => safeEqual(entry.token_hash || "", tokenHash));
        if (!device || device.surface === DESKTOP_SURFACE)
            return { ok: false, error: "invalid_device_token" };
        const expiresAt = typeof device.token_expires_at === "string" ? Date.parse(device.token_expires_at) : NaN;
        if (!Number.isFinite(expiresAt) || expiresAt <= now())
            return { ok: false, error: "device_token_expired" };
        device.last_heartbeat = new Date(now()).toISOString();
        device.capabilities = capabilities && typeof capabilities === "object" ? capabilities : {};
        writeRegistry(registry);
        return { ok: true, device_id: device.device_id, pong: new Date(now()).toISOString() };
    }
    function refresh({ refreshToken }) {
        const refreshHash = sha256(refreshToken || "");
        const registry = readRegistry();
        const device = registry.devices.find((entry) => safeEqual(entry.refresh_token_hash || "", refreshHash));
        if (!device || device.surface === DESKTOP_SURFACE)
            return { ok: false, error: "invalid_refresh_token" };
        const token = randomBytes(32).toString("base64url");
        device.token_hash = sha256(token);
        device.token_expires_at = new Date(now() + deviceTokenTtlMs).toISOString();
        writeRegistry(registry);
        return { ok: true, device_id: device.device_id, token, token_expires_at: device.token_expires_at };
    }
    // Logout can revoke only the device that proves possession of its own token.
    function revokeSelf({ token, deviceId }) {
        const registry = readRegistry();
        const tokenHash = sha256(token || "");
        const idx = registry.devices.findIndex(entry => entry.device_id === deviceId && safeEqual(entry.token_hash || "", tokenHash));
        if (idx < 0)
            return { ok: false, error: "invalid_device_token" };
        registry.devices.splice(idx, 1);
        writeRegistry(registry);
        return { ok: true, device_id: deviceId };
    }
    function revoke({ deviceId }) {
        if (!deviceId || typeof deviceId !== "string")
            return { ok: false, error: "device_id_required" };
        const registry = readRegistry();
        const before = registry.devices.length;
        registry.devices = registry.devices.filter(entry => entry.device_id !== deviceId);
        if (registry.devices.length === before)
            return { ok: false, error: "device_not_found" };
        writeRegistry(registry);
        return { ok: true, device_id: deviceId };
    }
    function listDevices() {
        const registry = readRegistry();
        const t = now();
        return registry.devices.map(({ token_hash: _secret, refresh_token_hash: _refreshSecret, ...device }) => ({
            ...device,
            status: device.last_heartbeat && t - Date.parse(device.last_heartbeat) <= staleMs ? "online" : "offline",
        }));
    }
    // #OBSERVACOES# MCP-ADMIN-PARITY-01: reuse the same registry; browser account
    // operations are restricted to the identity verified by the server.
    function listAccountDevices(ownerUserId) {
        if (!ownerUserId || typeof ownerUserId !== "string")
            return [];
        return listDevices().filter(device => device.owner_user_id === ownerUserId).map(device => ({
            device_id: device.device_id,
            device_name: device.device_name,
            surface: device.surface,
            last_heartbeat: device.last_heartbeat || null,
            paired_at: device.paired_at,
            status: device.surface === DESKTOP_SURFACE || !Number.isFinite(Date.parse(device.last_heartbeat))
                ? "unknown" : device.status,
        }));
    }
    function revokeAccountDevices({ ownerUserId, deviceId, all = false }) {
        if (!ownerUserId || typeof ownerUserId !== "string" ||
            (all !== true && (typeof deviceId !== "string" || !deviceId)) ||
            (all === true && deviceId !== undefined))
            return { ok: false, error: "invalid_account_device_target" };
        const registry = readRegistry();
        const before = registry.devices.length;
        registry.devices = registry.devices.filter(device => !(device.owner_user_id === ownerUserId && (all === true || device.device_id === deviceId)));
        const removed = before - registry.devices.length;
        if (!removed && all !== true)
            return { ok: false, error: "device_not_found" };
        if (removed)
            writeRegistry(registry);
        return { ok: true, removed };
    }
    function authenticateDevice(token) {
        const hash = sha256(token || "");
        const device = readRegistry().devices.find((entry) => safeEqual(entry.token_hash || "", hash));
        if (!device || device.surface === DESKTOP_SURFACE)
            return null;
        const expiresAt = typeof device.token_expires_at === "string" ? Date.parse(device.token_expires_at) : NaN;
        if (!Number.isFinite(expiresAt) || expiresAt <= now())
            return null;
        return device;
    }
    return { start, approve, pendingConsent, approveWeb, status, checkDesktopSession, heartbeat, refresh, revoke, revokeSelf, listDevices, listAccountDevices, revokeAccountDevices, authenticateDevice, registryPath };
}
export function createDevicePairingRouter(options = {}) {
    const router = express.Router();
    const store = options.store || createDevicePairingStore(options);
    const isAdmin = options.isAdmin || ((req) => {
        const expected = String(process.env.CENTRALDARK_ADMIN_KEY || "");
        return expected.length > 0 && safeEqual(bearerFrom(req), expected);
    });
    const isCookieAdmin = options.cookieAdmin || (() => false);
    const authorized = (req) => isAdmin(req) || (req.get("X-CentralDark-Intent") === "pairing-admin" && isCookieAdmin(req));
    const limiter = new Map();
    const allowStart = (req) => {
        const key = String(req.ip || req.socket?.remoteAddress || "unknown");
        const now = Date.now();
        for (const [ip, entry] of limiter)
            if (entry.until < now)
                limiter.delete(ip);
        const entry = limiter.get(key);
        if (!entry || entry.until < now) {
            limiter.set(key, { count: 1, until: now + 60_000 });
            return true;
        }
        if (entry.count >= 20)
            return false;
        entry.count++;
        return true;
    };
    router.use((_req, res, next) => { res.setHeader("Cache-Control", "no-store"); next(); });
    // Reserved surface can only start through the explicitly enabled desktop flow.
    router.post("/desktop/start", (req, res) => {
        if (!getDesktopPairingConfig())
            return res.status(503).json({ ok: false, error: "desktop_pairing_disabled" });
        if (!allowStart(req))
            return res.status(429).json({ ok: false, error: "pair_rate_limited" });
        const pair = store.start({ deviceName: req.body?.device_name, executor: "remote-bridge", surface: DESKTOP_SURFACE });
        return res.status(201).json({ ok: true, pair_id: pair.pairId, pair_secret: pair.pairSecret, code: pair.code, expires_at: new Date(pair.expiresAt).toISOString() });
    });
    router.post("/desktop/session/check", (req, res) => {
        if (!getDesktopPairingConfig())
            return res.status(503).json({ ok: false, error: "desktop_pairing_disabled" });
        const result = store.checkDesktopSession({ token: bearerFrom(req), deviceId: req.body?.device_id });
        return res.status(result.ok ? 200 : 401).json(result);
    });
    router.post("/pair/start", (req, res) => {
        if (cleanText(req.body?.surface) === DESKTOP_SURFACE)
            return res.status(400).json({ ok: false, error: "reserved_surface" });
        if (!allowStart(req))
            return res.status(429).json({ ok: false, error: "pair_rate_limited" });
        const pair = store.start({ deviceName: req.body?.device_name, executor: req.body?.executor, surface: req.body?.surface });
        res.status(201).json({ ok: true, pair_id: pair.pairId, pair_secret: pair.pairSecret, code: pair.code, expires_at: new Date(pair.expiresAt).toISOString() });
    });
    router.get("/pair/status", (req, res) => {
        if (store.pendingConsent(req.query.id)?.surface === DESKTOP_SURFACE)
            return res.status(405).json({ ok: false, error: "post_required" });
        const result = store.status({ pairId: req.query.id, pairSecret: req.query.secret });
        res.status(result.status === "denied" ? 403 : 200).json(result);
    });
    // Use POST para que o segredo de posse nao apareca em URL, referrer e access logs.
    router.post("/pair/status", (req, res) => {
        if (store.pendingConsent(req.body?.id)?.surface === DESKTOP_SURFACE && !getDesktopPairingConfig())
            return res.status(503).json({ ok: false, error: "desktop_pairing_disabled" });
        const result = store.status({ pairId: req.body?.id, pairSecret: req.body?.secret });
        res.status(result.status === "denied" ? 403 : 200).json(result);
    });
    router.post("/pair/approve", (req, res) => {
        if (!authorized(req))
            return res.status(401).json({ ok: false, error: "admin_auth_required" });
        const result = store.approve({ pairId: req.body?.id, code: req.body?.code, deviceName: req.body?.device_name, executor: req.body?.executor, surface: req.body?.surface });
        res.status(result.ok ? 200 : 400).json(result);
    });
    router.post("/token/refresh", (req, res) => {
        const result = store.refresh({ refreshToken: bearerFrom(req) });
        res.status(result.ok ? 200 : 401).json(result);
    });
    router.post("/heartbeat", (req, res) => {
        const result = store.heartbeat({ token: bearerFrom(req), capabilities: req.body?.capabilities });
        res.status(result.ok ? 200 : 401).json(result);
    });
    // Canal de chamadas existente (Supabase mcp_remote_calls): o cliente pareado
    // busca pendentes, executa no motor local e devolve o resultado.
    const callsFetch = options.fetchImpl || ((...args) => fetch(...args));
    async function supabaseRest(path, { method, body } = {}) {
        const cfg = getCentralDarkSupabaseAuthConfig();
        const key = String(process.env.HUB_SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY || "").trim();
        if (!cfg || !key)
            return null;
        const response = await callsFetch(cfg.supabaseUrl + path, {
            method, signal: AbortSignal.timeout(10000),
            headers: { apikey: key, Authorization: "Bearer " + key, "Content-Type": "application/json", Prefer: "return=representation" },
            ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
        });
        return { status: response.status, data: await response.json().catch(() => null) };
    }
    async function resolveSupabaseDeviceId(device) {
        // #OBSERVACOES# @owner: MCP pairing | @doc_ref: apps/modulos/mcp/docs/ARQUITETURA.md
        // @last_updated: 2026-12-19T21:09:58Z | @implementado: recusa colisões e exige UUID pareado para grant.
        // @pendente: integração do grant persistente; @next_cursor: conectar RPCs autorizados e testar revogação.
        if (!device.owner_user_id || !device.device_name || !device.device_id)
            return null;
        const paired = store.listDevices().filter(d => d.owner_user_id === device.owner_user_id && d.device_name === device.device_name);
        if (paired.length !== 1 || paired[0].device_id !== device.device_id)
            return null;
        const query = new URLSearchParams({ user_id: `eq.${device.owner_user_id}`,
            device_name: `eq.${device.device_name}`, select: "id,user_id,bound_session_id,revoked_at,grant_expires_at", limit: "2" });
        const out = await supabaseRest(`/rest/v1/mcp_devices?${query}`, { method: "GET" }).catch(() => null);
        if (!out || out.status >= 400 || !Array.isArray(out.data) || out.data.length !== 1)
            return null;
        const row = out.data[0];
        if (!row?.id || row.user_id !== device.owner_user_id || row.revoked_at !== null)
            return null;
        // A grant belongs to the paired bearer only when both stores use the same UUID.
        if (row.bound_session_id !== null &&
            (row.id !== device.device_id || !Number.isFinite(Date.parse(row.grant_expires_at)) ||
                Date.parse(row.grant_expires_at) <= Date.now()))
            return null;
        if (row.bound_session_id === undefined)
            return null;
        return { id: row.id, boundSessionId: row.bound_session_id };
    }
    router.get("/calls/pending", async (req, res) => {
        const device = store.authenticateDevice(bearerFrom(req));
        if (!device)
            return res.status(401).json({ ok: false, error: "invalid_device_token" });
        const binding = await resolveSupabaseDeviceId(device);
        if (!binding)
            return res.json({ ok: true, calls: [] });
        const supabaseDeviceId = binding.id;
        let out;
        // #OBSERVACOES# @owner: MCP pairing | @doc_ref: apps/modulos/mcp/docs/ARQUITETURA.md
        // @last_updated: 2026-12-19T21:18:46Z | @implementado: claim legado isolado e claim RPC de leitura.
        // @pendente: bind e enqueue no Gateway; @next_cursor: provar integração real autorizada.
        try {
            out = await supabaseRest(`/rest/v1/mcp_remote_calls?device_id=eq.${supabaseDeviceId}&status=eq.pending&request_session_id=is.null&select=*&order=created_at.asc&limit=5`, { method: "GET" });
        }
        catch {
            return res.status(502).json({ ok: false, error: "remote_calls_unavailable" });
        }
        if (!out)
            return res.status(503).json({ ok: false, error: "remote_calls_not_configured" });
        if (out.status >= 400)
            return res.status(502).json({ ok: false, error: "remote_calls_unavailable" });
        // Claim at poll time: pending -> executing com recibo; só o detentor executa.
        const calls = [];
        for (const row of Array.isArray(out.data) ? out.data : []) {
            if (row.request_session_id !== null)
                continue;
            const claimed = await supabaseRest("/rest/v1/rpc/mcp_commander_claim", {
                method: "POST",
                body: { p_user: device.owner_user_id, p_session: null, p_device: supabaseDeviceId, p_call: row.id },
            }).catch(() => null);
            if (!claimed || claimed.status >= 400) {
                // Keep already-claimed calls deliverable; this failed claim may be indeterminate.
                if (calls.length)
                    return res.json({ ok: true, calls, warning: "remote_calls_claim_unavailable" });
                return res.status(502).json({ ok: false, error: "remote_calls_claim_unavailable" });
            }
            if (claimed.data === null)
                continue;
            const result = claimed.data;
            if (result?.call_id !== row.id || result?.device_id !== supabaseDeviceId ||
                result?.tool_name !== row.tool_name || !UUID_PATTERN.test(result?.claim_id || ""))
                return calls.length ? res.json({ ok: true, calls, warning: "remote_calls_claim_invalid" })
                    : res.status(502).json({ ok: false, error: "remote_calls_claim_invalid" });
            calls.push({ ...result, id: result.call_id });
        }
        if (binding.boundSessionId && calls.length < 5) {
            const query = new URLSearchParams({ device_id: `eq.${supabaseDeviceId}`, user_id: `eq.${device.owner_user_id}`,
                status: "eq.pending", request_session_id: "not.is.null", tool_name: "eq.list_processes",
                select: "id,tool_name", order: "created_at.asc", limit: String(5 - calls.length) });
            const pending = await supabaseRest(`/rest/v1/mcp_remote_calls?${query}`, { method: "GET" }).catch(() => null);
            if (!pending || pending.status >= 400 || !Array.isArray(pending.data)) {
                if (calls.length)
                    return res.json({ ok: true, calls, warning: "remote_rpc_pending_unavailable" });
                return res.status(502).json({ ok: false, error: "remote_rpc_pending_unavailable" });
            }
            for (const row of pending.data) {
                if (row.tool_name !== "list_processes" || !UUID_PATTERN.test(row.id || ""))
                    continue;
                const claimed = await supabaseRest("/rest/v1/rpc/mcp_commander_claim", { method: "POST",
                    body: { p_user: device.owner_user_id, p_session: binding.boundSessionId,
                        p_device: supabaseDeviceId, p_call: row.id } }).catch(() => null);
                if (!claimed || claimed.status >= 400) {
                    if (calls.length)
                        return res.json({ ok: true, calls, warning: "remote_rpc_claim_unavailable" });
                    return res.status(502).json({ ok: false, error: "remote_rpc_claim_unavailable" });
                }
                if (claimed.data === null)
                    continue;
                const result = claimed.data;
                if (result?.call_id !== row.id || result?.device_id !== supabaseDeviceId ||
                    result?.tool_name !== "list_processes" || !UUID_PATTERN.test(result?.claim_id || ""))
                    return calls.length ? res.json({ ok: true, calls, warning: "remote_rpc_claim_invalid" })
                        : res.status(502).json({ ok: false, error: "remote_rpc_claim_invalid" });
                calls.push({ ...result, id: result.call_id });
            }
        }
        return res.json({ ok: true, calls });
    });
    router.post("/calls/:callId/result", async (req, res) => {
        const device = store.authenticateDevice(bearerFrom(req));
        if (!device)
            return res.status(401).json({ ok: false, error: "invalid_device_token" });
        const status = req.body?.status;
        if (status !== "completed" && status !== "failed")
            return res.status(400).json({ ok: false, error: "invalid_call_status" });
        const binding = await resolveSupabaseDeviceId(device);
        if (!binding)
            return res.status(404).json({ ok: false, error: "call_not_found_or_not_pending" });
        const supabaseDeviceId = binding.id;
        // Contrato do banco: executing (com o claim da busca) -> completed/failed.
        const claimId = typeof req.body?.claim_id === "string" ? req.body.claim_id : "";
        if (!claimId)
            return res.status(400).json({ ok: false, error: "claim_id_required" });
        if (binding.boundSessionId) {
            const query = new URLSearchParams({ id: `eq.${req.params.callId}`, device_id: `eq.${supabaseDeviceId}`,
                user_id: `eq.${device.owner_user_id}`, request_session_id: "not.is.null", select: "id,tool_name", limit: "1" });
            const lookup = await supabaseRest(`/rest/v1/mcp_remote_calls?${query}`, { method: "GET" }).catch(() => null);
            if (!lookup || lookup.status >= 400 || !Array.isArray(lookup.data))
                return res.status(502).json({ ok: false, error: "remote_rpc_lookup_unavailable" });
            if (lookup.data.length) {
                if (lookup.data.length !== 1 || lookup.data[0].id !== req.params.callId || lookup.data[0].tool_name !== "list_processes")
                    return res.status(403).json({ ok: false, error: "remote_rpc_tool_unavailable" });
                const finish = await supabaseRest("/rest/v1/rpc/mcp_commander_finish", { method: "POST", body: {
                        p_user: device.owner_user_id, p_session: binding.boundSessionId, p_device: supabaseDeviceId,
                        p_call: req.params.callId, p_claim: claimId, p_status: status, p_result: req.body?.result ?? null,
                        p_error: typeof req.body?.error_message === "string" ? req.body.error_message.slice(0, 500) : null
                    } }).catch(() => null);
                if (!finish || finish.status >= 400)
                    return res.status(502).json({ ok: false, error: "remote_rpc_finish_unavailable" });
                if (finish.data !== true)
                    return res.status(409).json({ ok: false, error: "call_submit_failed" });
                return res.json({ ok: true, call: { id: req.params.callId, status } });
            }
        }
        let out;
        try {
            out = await supabaseRest(`/rest/v1/mcp_remote_calls?id=eq.${encodeURIComponent(req.params.callId)}&device_id=eq.${supabaseDeviceId}&status=eq.executing&claim_id=eq.${encodeURIComponent(claimId)}&request_session_id=is.null`, {
                method: "PATCH",
                body: {
                    status,
                    result: req.body?.result ?? null,
                    error_message: typeof req.body?.error_message === "string" ? req.body.error_message.slice(0, 500) : null,
                },
            });
        }
        catch {
            return res.status(502).json({ ok: false, error: "remote_calls_unavailable" });
        }
        if (!out)
            return res.status(503).json({ ok: false, error: "remote_calls_not_configured" });
        if (out.status >= 400)
            return res.status(502).json({ ok: false, error: "remote_calls_unavailable" });
        if (!Array.isArray(out.data) || !out.data.length)
            return res.status(409).json({ ok: false, error: "call_submit_failed" });
        return res.json({ ok: true, call: out.data[0] });
    });
    router.post("/devices/self/revoke", (req, res) => {
        const result = store.revokeSelf({ token: bearerFrom(req), deviceId: req.body?.device_id });
        res.status(result.ok ? 200 : 401).json(result);
    });
    router.post("/devices/revoke", (req, res) => {
        if (!authorized(req))
            return res.status(401).json({ ok: false, error: "admin_auth_required" });
        const result = store.revoke({ deviceId: req.body?.device_id });
        res.status(result.ok ? 200 : 404).json(result);
    });
    // Never accept an account ID from the browser. The OAuth verifier supplies it.
    router.get("/account/devices", async (req, res) => {
        const account = await options.verifyAccount?.(req.headers.authorization);
        if (!account?.account_id)
            return res.status(401).json({ ok: false, error: "account_auth_required" });
        return res.json({ ok: true, devices: store.listAccountDevices(account.account_id) });
    });
    router.post("/account/devices/revoke", async (req, res) => {
        const account = await options.verifyAccount?.(req.headers.authorization);
        if (!account?.account_id)
            return res.status(401).json({ ok: false, error: "account_auth_required" });
        const body = req.body;
        if (!body || typeof body !== "object" || Array.isArray(body) ||
            Object.keys(body).some(key => key !== "device_id" && key !== "all") ||
            !((typeof body.device_id === "string" && body.all === undefined) ||
                (body.all === true && body.device_id === undefined))) {
            return res.status(400).json({ ok: false, error: "invalid_account_device_target" });
        }
        const result = store.revokeAccountDevices({ ownerUserId: account.account_id, deviceId: body.device_id, all: body.all === true });
        return res.status(result.ok ? 200 : 404).json(result);
    });
    router.get("/devices", (req, res) => {
        if (!authorized(req))
            return res.status(401).json({ ok: false, error: "admin_auth_required" });
        res.json({ ok: true, devices: store.listDevices() });
    });
    return router;
}
//# sourceMappingURL=device-pairing.js.map