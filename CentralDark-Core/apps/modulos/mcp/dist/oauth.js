// OAuth 2.1 do MCP CentralDark.
import crypto from "node:crypto";
import { redirectUriRegistered } from "./oauth-redirect-match.js";
import { config } from "./config.js";
import { DESKTOP_SURFACE, DESKTOP_ORIGIN, getDesktopPairingConfig, getCentralDarkSupabaseAuthConfig } from "./desktop-pairing-config.js";
import { isAdmin } from "./admin.js";
import { ghCliAvailable, GH_CLI_OWNER_MARKER } from "./tools/github/github.js";
// Mesmo /authorize: o client_id canônico seleciona o modo de dispositivo.
// Os demais clientes seguem OAuth 2.1+PKCE original, sem segunda tela.
export const VSCODE_DEVICE_CLIENT_ID = "centraldark.centraldark-vscode-restore";
export const REMOTE_BRIDGE_DEVICE_CLIENT_ID = "centraldark.remote-bridge";
let devicePairingStore = null;
// Limite de tentativas de senha por pareamento. Nunca registrar ou guardar a senha.
const devicePasswordFailures = new Map();
export function configureDevicePairingForOAuth(store) {
    if (!store || typeof store.pendingConsent !== "function" || typeof store.approveWeb !== "function")
        throw new Error("DEVICE_PAIRING_STORE_INVALID");
    devicePairingStore = store;
}
import { log } from "./log.js";
import { getCatalogSummary } from "./tools/core/tools-catalog.js";
import { consumeAuthCode, consumeRefreshToken, createAuthRequest, getClient, issueAuthCode, issueTokenPair, registerClient, getAccountConsentStatus, accountPersistenceReady, peekRefreshToken, rotateAccountTokenPair, revokeOAuthToken, revokeOwnAccountSession, revokeAccountFamily, accountGrantIsActive, } from "./sessions.js";
const CLIENT_METADATA_TTL_MS = 1000 * 60 * 10;
const clientMetadataCache = new Map();
function getAdminPassword() {
    return (process.env.MCP_ADMIN_PASSWORD ?? process.env.CENTRALDARK_MCP_ADMIN_PASSWORD ?? "").trim();
}
// Mesmo Supabase Auth e tabela user_roles do Cockpit: login não equivale a admin.
// Reutiliza a mesma identidade do Cockpit para MCP e dispositivos; role admin e JWT validados no servidor.
async function verifyRemoteBridgeSupabaseAdmin(req, desktopConfig = null) {
    const header = String(req.headers?.authorization || "");
    const match = /^Bearer\s+([A-Za-z0-9._-]{48,8192})$/.exec(header);
    if (!match)
        return false;
    const base = desktopConfig?.supabaseUrl || String(process.env.HUB_SUPABASE_URL || process.env.SUPABASE_URL || "").replace(/\/$/, "");
    const apikey = desktopConfig?.supabasePublishableKey || String(process.env.HUB_SUPABASE_PUBLISHABLE_KEY ||
        process.env.SUPABASE_PUBLISHABLE_KEY ||
        process.env.VITE_SUPABASE_PUBLISHABLE_KEY || "");
    if (!/^https:\/\/[a-z0-9.-]+$/i.test(base) || !apikey || apikey.startsWith("sb_secret_"))
        return false;
    const headers = { apikey, Authorization: "Bearer " + match[1], Accept: "application/json" };
    try {
        const opts = { headers, signal: AbortSignal.timeout(6000), ...(desktopConfig ? { redirect: "error" } : {}) };
        const userResponse = await fetch(base + "/auth/v1/user", opts);
        if (!userResponse.ok)
            return false;
        const user = await userResponse.json();
        if (!user?.id || user.is_anonymous === true)
            return false;
        const roles = new URL(base + "/rest/v1/user_roles");
        roles.searchParams.set("user_id", "eq." + user.id);
        roles.searchParams.set("role", "eq.admin");
        roles.searchParams.set("select", "role");
        roles.searchParams.set("limit", "1");
        const roleResponse = await fetch(roles, opts);
        if (!roleResponse.ok)
            return false;
        const data = await roleResponse.json();
        return Array.isArray(data) && data.length === 1 && data[0]?.role === "admin" ? (desktopConfig ? user.id : true) : false;
    }
    catch {
        return false;
    }
}
// Account OAuth uses the same project and role table, never the owner's identity.
// An optional dedicated session validator permits durable grants without copying
// the browser's rotating refresh token. Without it, the original JWT bound remains.
const ACCOUNT_ID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const ACCOUNT_ROLES = ["admin", "moderator", "user"];
export function isAccountGrant(grant) {
    return grant?.gh_scope === "centraldark-account";
}
export async function verifySupabaseAccount(authorization) {
    const config = getCentralDarkSupabaseAuthConfig();
    const match = /^Bearer\s+([A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+)$/.exec(String(authorization || ""));
    if (!config || !match || match[1].length > 8192)
        return null;
    const bearer = match[1];
    const base = config.supabaseUrl;
    const headers = { apikey: config.supabasePublishableKey, Authorization: "Bearer " + bearer, Accept: "application/json" };
    const opts = { headers, signal: AbortSignal.timeout(6000), redirect: "error" };
    try {
        // Auth server verifies the JWT; parsed claims alone never establish identity.
        const response = await fetch(base + "/auth/v1/user", opts);
        if (!response.ok)
            return null;
        const user = await response.json();
        const claims = JSON.parse(Buffer.from(bearer.split(".")[1], "base64url").toString("utf8"));
        // Self-hosted GoTrue issues tokens with its internal issuer; /auth/v1/user
        // above already verified the signature, so accept that configured issuer too.
        const trustedIssuers = new Set([base + "/auth/v1", process.env.SUPABASE_JWT_ISSUER,
            process.env.GOTRUE_JWT_ISSUER, "http://localhost:8000/auth/v1"].filter(Boolean));
        if (!ACCOUNT_ID.test(user?.id || "") || user.is_anonymous === true || claims.sub !== user.id ||
            !trustedIssuers.has(claims.iss) || claims.role !== "authenticated" ||
            !ACCOUNT_ID.test(claims.session_id || "") || !Number.isFinite(claims.exp) ||
            claims.exp * 1000 <= Date.now())
            return null;
        const roles = new URL(base + "/rest/v1/user_roles");
        roles.searchParams.set("user_id", "eq." + user.id);
        roles.searchParams.set("select", "role");
        const roleResponse = await fetch(roles, opts);
        if (!roleResponse.ok)
            return null;
        const rows = await roleResponse.json();
        if (!Array.isArray(rows))
            return null;
        const role = ACCOUNT_ROLES.find(r => rows.some(row => row?.role === r));
        if (!role)
            return null;
        return { account_id: user.id, account_role: role, account_session_id: claims.session_id,
            account_expires_at: claims.exp * 1000, account_bearer: bearer };
    }
    catch {
        return null;
    }
}
function accountScopeAllowed(scope, role) {
    const scopes = String(scope || "").split(/\s+/).filter(Boolean);
    return scopes.length > 0 && scopes.every(s => s === "mcp" || s === "admin") &&
        (!scopes.includes("admin") || role === "admin");
}
const ACCOUNT_GRANT_TTL_MS = 30 * 24 * 60 * 60_000;
function accountValidatorKey() {
    const key = String(process.env.CENTRALDARK_MCP_SESSION_VALIDATOR_KEY || "").trim();
    return /^[a-f0-9]{64}$/.test(key) ? key : null;
}
async function validateAccountBinding(grant) {
    const key = accountValidatorKey();
    const conf = getCentralDarkSupabaseAuthConfig();
    if (!key || !conf)
        throw new Error("ACCOUNT_VALIDATOR_NOT_CONFIGURED");
    const response = await fetch(conf.supabaseUrl + "/functions/v1/mcp-session-validate", {
        method: "POST", redirect: "error", signal: AbortSignal.timeout(6000),
        headers: { apikey: conf.supabasePublishableKey, "Content-Type": "application/json",
            "X-CentralDark-MCP-Proof": key, Accept: "application/json" },
        body: JSON.stringify({ user_id: grant.account_id, session_id: grant.account_session_id })
    });
    if (!response.ok)
        throw new Error("ACCOUNT_VALIDATOR_UNAVAILABLE");
    const body = await response.json();
    if (body?.valid === false)
        return null;
    if (body?.valid !== true || !ACCOUNT_ROLES.includes(body.role) ||
        body.user_id !== grant.account_id || body.session_id !== grant.account_session_id)
        throw new Error("ACCOUNT_VALIDATOR_RESPONSE_INVALID");
    const notAfter = body.not_after === null ? Infinity : Date.parse(body.not_after);
    if (Number.isNaN(notAfter))
        throw new Error("ACCOUNT_VALIDATOR_EXPIRY_INVALID");
    return { role: body.role, notAfter };
}
export async function revalidateAccountGrant(grant) {
    if (isAccountGrant(grant) && grant.account_authority === "session-v1") {
        if (!Number.isFinite(grant.account_grant_expires_at) || grant.account_grant_expires_at <= Date.now() ||
            !accountGrantIsActive(grant))
            return null;
        let binding;
        try {
            binding = await validateAccountBinding(grant);
        }
        catch {
            return null;
        } // Unavailability denies the call, but doesn't burn refresh.
        if (!binding || binding.role !== grant.account_role || binding.notAfter <= Date.now() ||
            !accountScopeAllowed(grant.oauth_scope, binding.role)) {
            try {
                revokeAccountFamily(grant);
            }
            catch { /* Deny even if disk unavailable. */ }
            return null;
        }
        if (!accountGrantIsActive(grant))
            return null;
        return { account_id: grant.account_id, account_role: binding.role,
            account_session_id: grant.account_session_id, account_expires_at: grant.account_expires_at };
    }
    if (!isAccountGrant(grant) || typeof grant.account_bearer !== "string" ||
        !Number.isFinite(grant.account_expires_at) || grant.account_expires_at <= Date.now())
        return null;
    const account = await verifySupabaseAccount("Bearer " + grant.account_bearer);
    if (!account || account.account_id !== grant.account_id || account.account_role !== grant.account_role ||
        account.account_session_id !== grant.account_session_id ||
        account.account_expires_at !== grant.account_expires_at || !accountScopeAllowed(grant.oauth_scope, account.account_role) ||
        !accountGrantIsActive(grant))
        return null;
    return account;
}
function isLoopbackCallback(value) {
    try {
        const url = new URL(value);
        return url.protocol === "http:" && ["127.0.0.1", "[::1]", "localhost"].includes(url.hostname) &&
            !url.username && !url.password && !url.hash;
    }
    catch {
        return false;
    }
}
function accountGrantFields(grant) {
    return isAccountGrant(grant) ? { account_id: grant.account_id, account_role: grant.account_role,
        account_session_id: grant.account_session_id, account_expires_at: grant.account_expires_at,
        account_grant_id: grant.account_grant_id,
        ...(grant.account_authority === "session-v1" ? {
            account_authority: grant.account_authority, account_grant_expires_at: grant.account_grant_expires_at
        } : { account_bearer: grant.account_bearer }),
        ...(grant.consent_receipt_hash && grant.consent_receipt_expires_at > Date.now() ? {
            consent_receipt_hash: grant.consent_receipt_hash,
            consent_receipt_expires_at: grant.consent_receipt_expires_at
        } : {}) } : {};
}
export function getOwnerToolToken() {
    // A conta administrativa autorizada usa primeiro o token canônico atual.
    // Só sem token canônico configurado reutiliza a sessão gh; não expõe credencial.
    const canonical = (process.env.GITHUB_TOKEN ?? "").trim();
    if (canonical)
        return canonical;
    if (ghCliAvailable())
        return GH_CLI_OWNER_MARKER;
    return (process.env.MCP_OWNER_TOOL_TOKEN ?? "").trim();
}
function timingSafeEqualText(a, b) {
    const aa = Buffer.from(a);
    const bb = Buffer.from(b);
    return aa.length === bb.length && crypto.timingSafeEqual(aa, bb);
}
function param(req, name) {
    const source = req.method === "POST" ? req.body ?? {} : req.query ?? {};
    const value = source[name];
    return Array.isArray(value) ? String(value[0] ?? "") : String(value ?? "");
}
function oauthError(res, status, error, description) {
    res.status(status).json({ error, error_description: description });
}
function basicClientId(req) {
    const header = String(req.headers?.authorization ?? "").trim();
    const match = /^Basic\s+(.+)$/i.exec(header);
    if (!match)
        return "";
    try {
        const decoded = Buffer.from(match[1], "base64").toString("utf8");
        const separator = decoded.indexOf(":");
        const rawId = separator >= 0 ? decoded.slice(0, separator) : decoded;
        return decodeURIComponent(rawId || "");
    }
    catch {
        return "";
    }
}
function tokenClientId(req, body) {
    return String(body.client_id ?? "") || basicClientId(req);
}
function isUrlClientId(client_id) {
    try {
        const url = new URL(client_id);
        // CIMD (Client ID Metadata Document): o client_id é uma URL que PODE ter query string
        // (ex.: ChatGPT usa .../client.json?token_endpoint_auth_method=none). Só fragmento é inválido.
        return url.protocol === "https:" && url.pathname.length > 1 && !url.hash;
    }
    catch {
        return false;
    }
}
function toResolvedClient(input) {
    return {
        client_id: input.client_id,
        client_name: input.client_name,
        redirect_uris: input.redirect_uris,
        token_endpoint_auth_method: input.token_endpoint_auth_method ?? "none",
        grant_types: input.grant_types ?? ["authorization_code", "refresh_token"],
        response_types: input.response_types ?? ["code"],
    };
}
async function fetchClientMetadataDocument(client_id) {
    const cached = clientMetadataCache.get(client_id);
    if (cached && cached.expiresAt > Date.now()) {
        return cached.client;
    }
    // Fetch com timeout + retry manual (substitui fetchWithRetry que não existia)
    let res;
    let lastErr;
    for (let tentativa = 0; tentativa <= 2; tentativa++) {
        try {
            res = await fetch(client_id, {
                headers: {
                    Accept: "application/json",
                    "User-Agent": "MCP-CentralDark/0.4",
                },
                signal: AbortSignal.timeout(5000),
            });
            break;
        }
        catch (err) {
            lastErr = err;
            if (tentativa === 2) {
                log.warn("oauth_client_metadata_fetch_falhou", { client_id, erro: String(err) });
                return undefined;
            }
            await new Promise((r) => setTimeout(r, 200 * (tentativa + 1)));
        }
    }
    if (!res) {
        log.warn("oauth_client_metadata_sem_resposta", { client_id, erro: String(lastErr) });
        return undefined;
    }
    if (!res.ok) {
        log.warn("oauth_client_metadata_http_error", { client_id, status: res.status });
        return undefined;
    }
    const data = (await res.json());
    if (!data || typeof data.client_id !== "string" || data.client_id !== client_id) {
        log.warn("oauth_client_metadata_invalid_id", { client_id });
        return undefined;
    }
    if (!Array.isArray(data.redirect_uris) || !data.redirect_uris.every((u) => typeof u === "string")) {
        log.warn("oauth_client_metadata_invalid_redirects", { client_id });
        return undefined;
    }
    if (Array.isArray(data.grant_types) && !data.grant_types.includes("authorization_code")) {
        log.warn("oauth_client_metadata_missing_code_grant", { client_id });
        return undefined;
    }
    if (Array.isArray(data.response_types) && !data.response_types.includes("code")) {
        log.warn("oauth_client_metadata_missing_code_response", { client_id });
        return undefined;
    }
    const client = toResolvedClient({
        client_id: data.client_id,
        client_name: data.client_name,
        redirect_uris: data.redirect_uris,
        token_endpoint_auth_method: data.token_endpoint_auth_method,
        grant_types: data.grant_types,
        response_types: data.response_types,
    });
    clientMetadataCache.set(client_id, {
        client,
        expiresAt: Date.now() + CLIENT_METADATA_TTL_MS,
    });
    return client;
}
async function resolveClientRegistration(client_id, redirect_uri) {
    const registered = getClient(client_id);
    if (registered) {
        return toResolvedClient(registered);
    }
    if (!isUrlClientId(client_id)) {
        return undefined;
    }
    const metadata = await fetchClientMetadataDocument(client_id);
    if (!metadata) {
        return undefined;
    }
    if (!redirectUriRegistered(metadata, redirect_uri)) {
        log.warn("oauth_client_metadata_redirect_rejected", { client_id, redirect_uri });
        return undefined;
    }
    return metadata;
}
export function getProtectedResourceMetadata(req, res) {
    res.setHeader("Access-Control-Allow-Origin", "*");
    res.json({
        resource: config.publicUrl + "/api/mcp",
        authorization_servers: [config.publicUrl],
        bearer_methods_supported: ["header"],
        scopes_supported: ["mcp", "admin"],
        resource_documentation: "https://admin.centralldark.com/sala-controle",
    });
}
export function getAuthorizationServerMetadata(_req, res) {
    res.setHeader("Access-Control-Allow-Origin", "*");
    res.json({
        issuer: config.publicUrl,
        authorization_endpoint: `${config.publicUrl}/authorize`,
        token_endpoint: `${config.publicUrl}/token`,
        revocation_endpoint: `${config.publicUrl}/token?action=revoke`,
        revocation_endpoint_auth_methods_supported: ["none"],
        registration_endpoint: `${config.publicUrl}/register`,
        client_id_metadata_document_supported: true,
        response_types_supported: ["code"],
        grant_types_supported: ["authorization_code", "refresh_token"],
        code_challenge_methods_supported: ["S256"],
        token_endpoint_auth_methods_supported: ["none", "client_secret_post", "client_secret_basic"],
        scopes_supported: ["mcp", "admin"],
        authorization_response_iss_parameter_supported: true,
    });
}
function redirectWithOAuthError(res, redirect_uri, error, state, description) {
    const back = new URL(redirect_uri);
    back.searchParams.set("error", error);
    if (description)
        back.searchParams.set("error_description", description);
    if (state)
        back.searchParams.set("state", state);
    back.searchParams.set("iss", config.publicUrl);
    // Fetch do Cockpit usa redirect:error: nao redirecionar respostas JSON.
    // O navegador deve receber o erro OAuth legivel no mesmo endpoint.
    if (res.locals?.cockpitConsentJson) {
        res.setHeader("Cache-Control", "no-store");
        res.status(400).json({ ok: false, error, error_description: description || error });
        return;
    }
    res.redirect(302, back.toString());
}
function sendOwnerConsentPage(res, input) {
    if (res.locals?.cockpitConsentJson) {
        res.setHeader("Cache-Control", "no-store");
        res.status(input.success === true ? 200 : 401).json(input.success === true
            ? { ok: true, approved: true }
            : { ok: false, error: input.error || "Sessão administrativa não autorizada." });
        return;
    }
    const url = new URL(input.nativeMcpConsent ? DESKTOP_ORIGIN + "/mcp-autorizar" : "https://admin.centralldark.com/mcp-autorizar");
    const values = {
        client_id: input.client_id,
        client_name: input.client_name,
        redirect_uri: input.redirect_uri,
        response_type: input.response_type,
        code_challenge: input.code_challenge,
        code_challenge_method: input.code_challenge_method,
        state: input.client_state,
        scope: input.scope,
        pair_id: input.device?.pairId,
        pair_code: input.nativeMcpConsent ? undefined : input.device?.code,
        pair_nonce: input.device?.nonce,
        auth_method: input.authMethod,
        error: input.error,
        success: input.success === true ? "1" : undefined,
    };
    for (const [key, value] of Object.entries(values)) {
        if (value !== undefined && value !== null)
            url.searchParams.set(key, String(value));
    }
    res.setHeader("Cache-Control", "no-store");
    res.setHeader("Referrer-Policy", "no-referrer");
    res.redirect(302, url.toString());
}
export function postRegister(req, res) {
    const body = (req.body ?? {});
    const redirect_uris = Array.isArray(body.redirect_uris)
        ? body.redirect_uris.filter((u) => typeof u === "string")
        : [];
    if (redirect_uris.length === 0) {
        res.status(400).json({ error: "invalid_redirect_uri", error_description: "redirect_uris obrigatório" });
        return;
    }
    const client = registerClient({
        client_name: body.client_name,
        redirect_uris,
        token_endpoint_auth_method: body.token_endpoint_auth_method ?? "none",
        grant_types: body.grant_types,
        response_types: body.response_types,
    });
    log.info("oauth_dcr_registered", {
        cid: req.cid,
        client_id: client.client_id,
        client_name: client.client_name,
        redirect_uris: client.redirect_uris,
    });
    res.status(201).json({
        client_id: client.client_id,
        client_id_issued_at: Math.floor(client.createdAt / 1000),
        client_name: client.client_name,
        redirect_uris: client.redirect_uris,
        token_endpoint_auth_method: client.token_endpoint_auth_method,
        grant_types: client.grant_types,
        response_types: client.response_types,
        cid: req.cid,
    });
}
// Observability only: this identifier never participates in authorization.
const SUPPORT_TRACE_HEADER = "x-centraldark-trace-id";
const SUPPORT_CAUSES = new Set(["EROFS", "EACCES", "EPERM", "ENOSPC", "EIO", "ENOENT", "ETIMEDOUT",
    "ECONNRESET", "DEVICE_REGISTRY_INVALID_JSON", "DEVICE_REGISTRY_INVALID", "DEVICE_REGISTRY_PATH_NOT_FILE"]);
function supportTrace(value) {
    return typeof value === "string" && value.length === 32 && /^[0-9a-f]+$/.test(value) ? value : null;
}
function oauthFailureDetails(error) {
    const frames = [];
    const visited = new Set();
    let cause;
    for (let cursor = error; cursor && !visited.has(cursor) && visited.size < 4; cursor = cursor.cause) {
        visited.add(cursor);
        if (SUPPORT_CAUSES.has(cursor.code))
            cause = cursor.code;
        else if (SUPPORT_CAUSES.has(cursor.message))
            cause = cursor.message;
        // Never persist error.stack as text: only known module names and recorded coordinates.
        const lines = typeof cursor.stack === "string" ? cursor.stack.slice(0, 16000).split("\n").slice(1, 24) : [];
        for (const line of lines) {
            const m = line.match(/^\s+at\s+(?:([\w.]+)\s+\()?[^\r\n]*[\/]((?:device-pairing|oauth)\.js):(\d{1,7}):(\d{1,7})\)?$/);
            if (m && frames.length < 8) {
                const functions = ["approve", "approveWeb", "readRegistry", "writeRegistry", "handleAuthorize"];
                const fn = m[1]?.split(".").at(-1);
                frames.push({ ...(functions.includes(fn) ? { function: fn } : {}), file: m[2], line: Number(m[3]), column: Number(m[4]) });
            }
        }
    }
    return {
        ...(cause ? { cause } : {}),
        ...(frames[0] ? { source_file: frames[0].file, source_line: frames[0].line,
            ...(frames[0].function ? { function: frames[0].function } : {}), stack_trace: frames } : {}),
    };
}
export async function handleAuthorize(req, res) {
    let traceId = null;
    try {
        // A UI de consentimento MCP e o Cockpit legado enviam consentimento JSON.
        // O token Supabase segue no header, nunca no URL ou no HTML.
        const requestedJson = req.method === "POST" && String(req.headers.accept || "").includes("application/json");
        // Use the existing /authorize route: no new public callback, credential store or Worker.
        if (req.method === "POST" && param(req, "action") === "consent_status") {
            res.setHeader("Cache-Control", "no-store");
            res.setHeader("Referrer-Policy", "no-referrer");
            if (!requestedJson || req.headers.origin !== DESKTOP_ORIGIN)
                return oauthError(res, 403, "access_denied", "Origem de consulta invalida.");
            const receipt = param(req, "receipt");
            if (!/^[a-f0-9]{64}$/.test(receipt))
                return oauthError(res, 400, "invalid_request", "Recibo de consentimento invalido.");
            const account = await verifySupabaseAccount(req.headers.authorization);
            if (!account)
                return oauthError(res, 401, "access_denied", "Sessao CentralDark invalida.");
            const status = getAccountConsentStatus(receipt, account);
            if (status === "unknown")
                return res.status(404).json({ ok: false, status });
            return res.json({ ok: true, status });
        }
        if (req.method === "POST" && param(req, "action") === "revoke_session") {
            res.setHeader("Cache-Control", "no-store");
            if (!requestedJson || req.headers.origin !== DESKTOP_ORIGIN)
                return oauthError(res, 403, "access_denied", "Origem de revogacao invalida.");
            const account = await verifySupabaseAccount(req.headers.authorization);
            if (!account)
                return oauthError(res, 401, "access_denied", "Sessao CentralDark invalida.");
            try {
                return res.json({ ok: true, revoked: revokeOwnAccountSession(account) });
            }
            catch {
                return oauthError(res, 503, "temporarily_unavailable", "Revogacao ainda nao persistida.");
            }
        }
        const deviceClientId = param(req, "client_id");
        const pendingPair = devicePairingStore?.pendingConsent(param(req, "pair_id"));
        const bridgePair = deviceClientId === REMOTE_BRIDGE_DEVICE_CLIENT_ID && pendingPair?.executor === "remote-bridge";
        const desktopPair = bridgePair && pendingPair.surface === DESKTOP_SURFACE;
        // Preserve the deployed legacy bridge route selector. Origin/header selects presentation,
        // not authority: native POST still requires a live pair, Supabase admin, nonce and code.
        const legacyNativePair = bridgePair && !desktopPair &&
            ((req.method !== "POST" && req.headers["x-centraldark-pairing-route"] === "mcp-v1") ||
                (requestedJson && req.headers.origin === DESKTOP_ORIGIN));
        const nativeMcpConsent = desktopPair || legacyNativePair;
        // Standard OAuth uses the MCP consent page; keep the existing Cockpit origin
        // for in-flight legacy requests. Origin selects presentation, never authority.
        const standardOAuthFromMcp = deviceClientId !== VSCODE_DEVICE_CLIENT_ID &&
            deviceClientId !== REMOTE_BRIDGE_DEVICE_CLIENT_ID && req.headers.origin === DESKTOP_ORIGIN;
        // Cockpit consent with an authenticated administrator uses the same scoped account grant.
        const standardOAuthFromCockpit = requestedJson && deviceClientId !== VSCODE_DEVICE_CLIENT_ID &&
            deviceClientId !== REMOTE_BRIDGE_DEVICE_CLIENT_ID && req.headers.origin === "https://admin.centralldark.com";
        const desktopConfig = nativeMcpConsent ? getDesktopPairingConfig() : null;
        if ((desktopPair || (legacyNativePair && req.method === "POST")) && !desktopConfig)
            return oauthError(res, 503, "server_error", "Pareamento Desktop CentralDark indisponível.");
        if (requestedJson && req.headers.origin !== ((nativeMcpConsent || standardOAuthFromMcp) ? DESKTOP_ORIGIN : "https://admin.centralldark.com"))
            return oauthError(res, 403, "access_denied", "Origem de consentimento não autorizada.");
        if (desktopPair && req.method === "POST" && !requestedJson)
            return oauthError(res, 403, "access_denied", "Confirme pelo login Supabase do domínio MCP.");
        res.locals.cockpitConsentJson = requestedJson;
        // VS Code e Remote Bridge reutilizam o MESMO /authorize e o mesmo store.
        if (deviceClientId === REMOTE_BRIDGE_DEVICE_CLIENT_ID) {
            traceId = supportTrace(req.headers?.[SUPPORT_TRACE_HEADER]);
            if (traceId) {
                res.setHeader(SUPPORT_TRACE_HEADER, traceId);
                res.once("finish", () => {
                    const httpStatus = res.statusCode;
                    const write = httpStatus >= 400 ? log.warn : log.info;
                    write("remote_pairing_request", { component: "mcp", module: "pairing",
                        action: req.method === "POST" ? "owner_approval" : "owner_challenge",
                        http_status: httpStatus, trace_id: traceId, reference: "CD-" + traceId });
                });
            }
        }
        if (deviceClientId === VSCODE_DEVICE_CLIENT_ID || deviceClientId === REMOTE_BRIDGE_DEVICE_CLIENT_ID) {
            if (!devicePairingStore)
                return oauthError(res, 503, "server_error", "Registro de dispositivos indisponível.");
            const pairId = param(req, "pair_id");
            const pair = devicePairingStore.pendingConsent(pairId);
            const expectedExecutor = deviceClientId === VSCODE_DEVICE_CLIENT_ID ? "vscode" : "remote-bridge";
            if (!pair || pair.executor !== expectedExecutor || pair.approved)
                return oauthError(res, 404, "invalid_request", "Pareamento expirado ou já concluído.");
            const details = {
                client_id: deviceClientId,
                client_name: deviceClientId === VSCODE_DEVICE_CLIENT_ID ? "CentralDark · Vibe Coding" : "CentralDark Remote Bridge",
                scope: "mcp",
                nativeMcpConsent: Boolean(nativeMcpConsent),
                isAdmin: isAdmin(req),
                authMethod: param(req, "auth_method") === "password" ? "password" : "code",
                device: { pairId: pair.pairId, code: pair.code, nonce: pair.nonce }
            };
            if (req.method !== "POST") {
                sendOwnerConsentPage(res, details);
                return;
            }
            // Token de dispositivo só é entregue via /device/pair/status
            // ao solicitante que possui o segredo de posse, nunca ao navegador.
            // Confirmação por código exige login admin válido. Senha é fallback
            // explícito, nunca dispensa código + nonce de uma solicitação viva.
            // A sessão web NÃO é copiada para o dispositivo. A prova é um token opaco exclusivo.
            if (nativeMcpConsent) {
                const ownerUserId = await verifyRemoteBridgeSupabaseAdmin(req, desktopConfig);
                if (typeof ownerUserId !== "string" || !ownerUserId)
                    return oauthError(res, 403, "access_denied", "Conta CentralDark sem autorização de administrador.");
                const approved = devicePairingStore.approveWeb({ pairId, code: param(req, "pair_code"), nonce: param(req, "pair_nonce"), ownerUserId });
                if (!approved.ok)
                    return oauthError(res, 403, "access_denied", "Código inválido, expirado ou já confirmado.");
                sendOwnerConsentPage(res, { ...details, success: true });
                return;
            }
            let ownerAuthenticated = isAdmin(req);
            if (!ownerAuthenticated && (deviceClientId === REMOTE_BRIDGE_DEVICE_CLIENT_ID || requestedJson) && details.authMethod !== "password") {
                ownerAuthenticated = await verifyRemoteBridgeSupabaseAdmin(req);
            }
            if (!ownerAuthenticated && details.authMethod === "password") {
                const failures = devicePasswordFailures.get(pairId) || 0;
                if (failures >= 5)
                    return oauthError(res, 429, "access_denied", "Muitas tentativas. Inicie novo pareamento.");
                const expected = getAdminPassword();
                const submitted = param(req, "password");
                ownerAuthenticated = Boolean(expected && submitted && timingSafeEqualText(submitted, expected));
                if (!ownerAuthenticated) {
                    devicePasswordFailures.set(pairId, failures + 1);
                    sendOwnerConsentPage(res, { ...details, authMethod: "password", error: "Senha administrativa inválida ou não configurada." });
                    return;
                }
            }
            if (!ownerAuthenticated) {
                sendOwnerConsentPage(res, { ...details, authMethod: requestedJson ? "code" : "password", error: requestedJson ? "Sessão do Cockpit ausente ou sem permissão de administrador." : "Sessão administrativa ausente. Confirme o código e use a senha do MCP." });
                return;
            }
            const result = devicePairingStore.approveWeb({
                pairId, code: param(req, "pair_code"), nonce: param(req, "pair_nonce")
            });
            if (!result.ok)
                return oauthError(res, 403, "access_denied", "Código inválido, expirado ou já confirmado.");
            devicePasswordFailures.delete(pairId);
            sendOwnerConsentPage(res, { ...details, success: true });
            return;
        }
        const client_id = param(req, "client_id");
        const redirect_uri = param(req, "redirect_uri");
        const response_type = param(req, "response_type");
        const code_challenge = param(req, "code_challenge");
        const code_challenge_method = param(req, "code_challenge_method");
        const client_state = param(req, "state") || undefined;
        const resource = param(req, "resource");
        const requestedScope = param(req, "scope");
        const isAdminResource = /(?:^|\s)admin(?:\s|$)/.test(requestedScope)
            || /\/admin\/mcp(?:$|[?#])/.test(resource);
        const scope = isAdminResource
            ? (requestedScope && /\badmin\b/.test(requestedScope) ? requestedScope : "mcp admin")
            : (requestedScope || (config.publicUrl === "https://admin.centralldark.com" ? "mcp admin" : "mcp"));
        const client = await resolveClientRegistration(client_id, redirect_uri);
        if (!client) {
            oauthError(res, 400, "invalid_client", "client_id desconhecido. Faça /register antes ou use Client ID Metadata Document compatível.");
            return;
        }
        if (!redirectUriRegistered(client, redirect_uri)) {
            oauthError(res, 400, "invalid_request", "redirect_uri não registrado pra esse client.");
            return;
        }
        if (response_type !== "code") {
            redirectWithOAuthError(res, redirect_uri, "unsupported_response_type", client_state, "só response_type=code é suportado");
            return;
        }
        if (!code_challenge || code_challenge_method !== "S256") {
            redirectWithOAuthError(res, redirect_uri, "invalid_request", client_state, "PKCE S256 é obrigatório");
            return;
        }
        const payload = { client_id, redirect_uri, response_type, code_challenge, code_challenge_method, client_state, scope, client_name: client.client_name, nativeMcpConsent: true };
        if (req.method !== "POST") {
            sendOwnerConsentPage(res, payload);
            return;
        }
        let account = null;
        let sessaoCockpit = false;
        let ownerToken = "";
        if (standardOAuthFromMcp || standardOAuthFromCockpit) {
            if (!requestedJson)
                return oauthError(res, 403, "access_denied", "Confirme pelo login CentralDark.");
            account = await verifySupabaseAccount(req.headers.authorization);
            if (!account)
                return oauthError(res, 401, "access_denied", "Conta CentralDark sem sessao ou papel valido.");
            if (standardOAuthFromCockpit && account.account_role !== "admin")
                return oauthError(res, 403, "access_denied", "Sessao do Cockpit sem permissao de administrador.");
            if (!accountScopeAllowed(scope, account.account_role))
                return oauthError(res, 403, "access_denied", "Escopo nao permitido para esta conta.");
            // Optional durable authority must be explicitly configured; never
            // silently fall back to short JWT grants when a configured validator fails.
            if (process.env.CENTRALDARK_MCP_SESSION_VALIDATOR_KEY) {
                if (!accountValidatorKey() || !accountPersistenceReady())
                    return oauthError(res, 503, "server_error", "Persistencia MCP indisponivel.");
                let binding;
                try {
                    binding = await validateAccountBinding(account);
                }
                catch {
                    return oauthError(res, 503, "server_error", "Validador de sessao indisponivel.");
                }
                if (!binding || binding.role !== account.account_role || binding.notAfter <= Date.now())
                    return oauthError(res, 403, "access_denied", "Sessao CentralDark revogada ou papel alterado.");
                account = { ...account, account_authority: "session-v1",
                    account_grant_expires_at: Math.min(Date.now() + ACCOUNT_GRANT_TTL_MS, binding.notAfter) };
                // Only the verified identity/session binding is needed thereafter.
                delete account.account_bearer;
            }
        }
        else {
            // O logado no Cockpit já provou identidade: não pedir senha de novo.
            // A senha segue apenas como fallback para quem não tem sessão admin.
            sessaoCockpit = isAdmin(req) || (requestedJson && await verifyRemoteBridgeSupabaseAdmin(req));
            if (!sessaoCockpit && requestedJson) {
                sendOwnerConsentPage(res, { ...payload, error: "Sessão do Cockpit ausente ou sem permissão de administrador." });
                return;
            }
            if (!sessaoCockpit) {
                const configuredPassword = getAdminPassword();
                const submittedPassword = param(req, "password");
                if (!configuredPassword) {
                    log.error("oauth_admin_password_missing", { cid: req.cid, client_id: client.client_id });
                    sendOwnerConsentPage(res, { ...payload, error: "MCP_ADMIN_PASSWORD ausente no servidor." });
                    return;
                }
                if (!submittedPassword || !timingSafeEqualText(submittedPassword, configuredPassword)) {
                    log.warn("oauth_admin_password_invalid", { cid: req.cid, client_id: client.client_id });
                    sendOwnerConsentPage(res, { ...payload, error: "Senha inválida." });
                    return;
                }
            }
            ownerToken = getOwnerToolToken();
            if (!ownerToken) {
                log.error("oauth_owner_tool_token_missing", { cid: req.cid, client_id: client.client_id });
                sendOwnerConsentPage(res, { ...payload, error: "Token interno do dono ausente no servidor." });
                return;
            }
        }
        const consentReceipt = account && isLoopbackCallback(redirect_uri) ? crypto.randomBytes(32).toString("hex") : null;
        const receiptExpires = consentReceipt ? Math.min(account.account_expires_at, Date.now() + 5 * 60_000) : 0;
        const authReq = createAuthRequest({ client_id: client.client_id, redirect_uri, client_state, code_challenge, code_challenge_method, scope });
        const ac = issueAuthCode({
            client_id: authReq.client_id,
            redirect_uri: authReq.redirect_uri,
            code_challenge: authReq.code_challenge,
            code_challenge_method: authReq.code_challenge_method,
            gh_token: account ? "" : ownerToken,
            gh_scope: account ? "centraldark-account" : "owner-admin",
            gh_login: account ? "centraldark-account:" + account.account_id : "centraldark-admin",
            ...(account || {}),
            ...(consentReceipt ? {
                consent_receipt_hash: crypto.createHash("sha256").update(consentReceipt).digest("hex"),
                consent_receipt_expires_at: receiptExpires
            } : {}),
            oauth_scope: authReq.scope || "mcp admin",
        });
        const back = new URL(authReq.redirect_uri);
        back.searchParams.set("code", ac.code);
        if (authReq.client_state)
            back.searchParams.set("state", authReq.client_state);
        back.searchParams.set("iss", config.publicUrl);
        log.info("oauth_authorize", {
            cid: req.cid,
            client_id: client.client_id,
            redirect_uri,
            mode: account ? "account_session" : sessaoCockpit ? "cockpit_session" : "owner_password",
        });
        if (requestedJson) {
            res.setHeader("Cache-Control", "no-store");
            res.setHeader("Referrer-Policy", "no-referrer");
            res.json({ ok: true, redirect_to: back.toString(),
                ...(consentReceipt ? { consent_receipt: consentReceipt, consent_expires_at: receiptExpires } : {}) });
        }
        else {
            res.redirect(302, back.toString());
        }
    }
    catch (err) {
        log.error("oauth_authorize_exception", { cid: req.cid, component: "mcp", module: traceId ? "pairing" : "oauth",
            action: req.method === "POST" ? "owner_approval" : "owner_challenge",
            error: "OAUTH_AUTHORIZE_EXCEPTION", http_status: res.headersSent ? res.statusCode : 500,
            ...(traceId ? { trace_id: traceId, reference: "CD-" + traceId } : {}), retryable: false,
            ...oauthFailureDetails(err) });
        if (!res.headersSent) {
            res.status(500).send("Erro interno no authorize OAuth.");
        }
    }
}
export async function handleOAuthCallback(req, res) {
    res.status(410).type("text/plain").send("OAuth via GitHub foi removido. Use /authorize do MCP CentralDark.");
}
export async function postToken(req, res) {
    const body = (req.body ?? {});
    res.setHeader("Cache-Control", "no-store");
    if (req.query?.action === "revoke") {
        const token = typeof body.token === "string" ? body.token : "";
        const clientId = tokenClientId(req, body);
        if (!token || token.length > 512 || !clientId)
            return oauthError(res, 400, "invalid_request", "token e client_id obrigatorios.");
        // RFC 7009: unknown tokens and wrong client bindings disclose nothing.
        try {
            revokeOAuthToken(token, clientId);
        }
        catch {
            return oauthError(res, 503, "temporarily_unavailable", "Revogacao ainda nao persistida.");
        }
        return res.status(200).send("");
    }
    const grant_type = String(body.grant_type ?? "");
    if (grant_type === "authorization_code") {
        const code = String(body.code ?? "");
        const code_verifier = String(body.code_verifier ?? "");
        const client_id = tokenClientId(req, body);
        const redirect_uri = String(body.redirect_uri ?? "");
        const ac = consumeAuthCode(code);
        if (!ac) {
            log.warn("oauth_token_invalid_code", { cid: req.cid, client_id_present: Boolean(client_id) });
            res.status(400).json({ error: "invalid_grant", error_description: "code inválido ou expirado" });
            return;
        }
        if (ac.client_id !== client_id) {
            log.warn("oauth_token_client_mismatch", { cid: req.cid, expected_client_id: ac.client_id, received_client_id_present: Boolean(client_id) });
            res.status(400).json({ error: "invalid_grant", error_description: "client_id não bate" });
            return;
        }
        if (ac.redirect_uri !== redirect_uri) {
            log.warn("oauth_token_redirect_mismatch", { cid: req.cid, client_id });
            res.status(400).json({ error: "invalid_grant", error_description: "redirect_uri não bate" });
            return;
        }
        const expected = crypto.createHash("sha256").update(code_verifier).digest("base64url");
        if (expected !== ac.code_challenge) {
            log.warn("oauth_token_pkce_mismatch", { cid: req.cid, client_id });
            res.status(400).json({ error: "invalid_grant", error_description: "PKCE verifier inválido" });
            return;
        }
        if (isAccountGrant(ac) && !await revalidateAccountGrant(ac)) {
            return oauthError(res, 400, "invalid_grant", "Sessao CentralDark expirada ou permissoes alteradas.");
        }
        const pair = issueTokenPair({
            client_id: ac.client_id,
            gh_token: ac.gh_token,
            gh_scope: ac.gh_scope,
            gh_login: ac.gh_login,
            oauth_scope: ac.oauth_scope || "mcp admin",
            ...accountGrantFields(ac),
        });
        log.info("oauth_token_issued", { cid: req.cid, client_id, gh_login: ac.gh_login, oauth_scope: ac.oauth_scope });
        res.json({
            access_token: pair.access.token,
            token_type: "Bearer",
            expires_in: Math.floor((pair.access.expiresAt - Date.now()) / 1000),
            refresh_token: pair.refresh.token,
            scope: ac.oauth_scope || "mcp",
            cid: req.cid,
        });
        return;
    }
    if (grant_type === "refresh_token") {
        const refresh_token = String(body.refresh_token ?? "");
        const client_id = tokenClientId(req, body);
        const accountRefresh = peekRefreshToken(refresh_token, client_id);
        const rt = accountRefresh || consumeRefreshToken(refresh_token, client_id);
        if (!rt) {
            log.warn("oauth_refresh_invalid", { cid: req.cid, client_id_present: Boolean(client_id) });
            res.status(400).json({ error: "invalid_grant", error_description: "refresh_token inválido ou expirado" });
            return;
        }
        if (client_id && rt.client_id !== client_id) {
            log.warn("oauth_refresh_client_mismatch", { cid: req.cid, expected_client_id: rt.client_id, received_client_id_present: true });
            res.status(400).json({ error: "invalid_grant", error_description: "client_id não bate" });
            return;
        }
        if (isAccountGrant(rt) && !await revalidateAccountGrant(rt)) {
            return oauthError(res, 400, "invalid_grant", "Sessao CentralDark expirada ou permissoes alteradas.");
        }
        const input = {
            client_id: rt.client_id,
            gh_token: rt.gh_token,
            gh_scope: rt.gh_scope,
            gh_login: rt.gh_login,
            oauth_scope: rt.oauth_scope || "mcp",
            ...accountGrantFields(rt),
        };
        const pair = accountRefresh ? rotateAccountTokenPair(rt, input) : issueTokenPair(input);
        if (!pair)
            return oauthError(res, 400, "invalid_grant", "Refresh token ja consumido ou revogado.");
        log.info("oauth_token_refreshed", { cid: req.cid, client_id: rt.client_id, gh_login: rt.gh_login, oauth_scope: rt.oauth_scope });
        res.json({
            access_token: pair.access.token,
            token_type: "Bearer",
            expires_in: Math.floor((pair.access.expiresAt - Date.now()) / 1000),
            refresh_token: pair.refresh.token,
            scope: rt.oauth_scope || "mcp",
            cid: req.cid,
        });
        return;
    }
    res.status(400).json({ error: "unsupported_grant_type" });
}
export function handleOAuthStart(_req, res) {
    res.status(410).type("text/plain").send("OAuth via GitHub foi removido. Cadastre o cliente em /register e autorize por /authorize.");
}
// Emissão administrativa de chave — substitui a antiga tentativa (Ponte MCP/Lovable)
// de "injetar" token numa rota /set-token que nunca existiu. Autenticada com a
// mesma senha do admin usada em /authorize, gera um token real via issueTokenPair
// (o mesmo mecanismo de sessões pareadas access+refresh já usado pelo /token).
export function handleIssueKey(req, res) {
    const configuredPassword = getAdminPassword();
    if (!configuredPassword) {
        res.status(500).json({ error: "server_error", error_description: "MCP_ADMIN_PASSWORD ausente no servidor." });
        return;
    }
    const submittedPassword = String(req.body?.password ?? "");
    if (!submittedPassword || !timingSafeEqualText(submittedPassword, configuredPassword)) {
        log.warn("issue_key_password_invalid", { cid: req.cid });
        res.status(401).json({ error: "invalid_password" });
        return;
    }
    const agentName = String(req.body?.agent_name ?? "").trim().slice(0, 80) || "Agente sem nome";
    const scope = String(req.body?.scope ?? "mcp").trim() || "mcp";
    const pair = issueTokenPair({
        client_id: "issued_" + crypto.randomBytes(8).toString("hex"),
        gh_token: "",
        gh_scope: "issued-key",
        gh_login: agentName,
        oauth_scope: scope,
    });
    log.info("issue_key_created", { cid: req.cid, agent_name: agentName, scope });
    res.json({
        access_token: pair.access.token,
        token_type: "Bearer",
        expires_in: Math.floor((pair.access.expiresAt - Date.now()) / 1000),
        refresh_token: pair.refresh.token,
        scope,
        agent_name: agentName,
    });
}
//# sourceMappingURL=oauth.js.map
//# sourceMappingURL=oauth.js.map