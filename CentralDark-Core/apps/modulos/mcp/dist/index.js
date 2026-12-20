// Entrypoint do servidor MCP CentralDark.
import { readFileSync, writeFileSync } from "node:fs";
import express from "express";
import { config } from "./config.js";
import { canonicalRecipeFirstPreflight } from "./tools/deploy/centraldark-capabilities.js";
import { assertNoRetiredCentralDarkHostedDeploy, GH_CLI_OWNER_MARKER } from "./tools/github/github.js";
import { log } from "./log.js";
import { ALL_TOOLS } from "./tools/core/tools-catalog.js";
import { handleMcpRequest, PUBLIC_CALLABLE_MCP_TOOLS } from "./mcp-server.js";
import { getAccessToken, getSession, getStateStats } from "./sessions.js";
import { createDevicePairingRouter, createDevicePairingStore } from "./device-pairing.js";
import { getDesktopPairingConfig } from "./desktop-pairing-config.js";
import { getAuthorizationServerMetadata, getProtectedResourceMetadata, handleAuthorize, handleIssueKey, handleOAuthCallback, handleOAuthStart, postRegister, postToken, configureDevicePairingForOAuth, verifySupabaseAccount, isAccountGrant, revalidateAccountGrant, verifiedAccountContext, getOwnerToolToken, } from "./oauth.js";
import { getStatusJson } from "./tools/status.js";
import { getCatalogSummary, CATALOG_VERSION } from "./tools/core/tools-catalog.js";
import { handleSkillsList, handleSkillManifest, handleSkillRaw, handleSkillInstaller, } from "./skills-public.js";
import { correlationMiddleware, withCid } from "./correlation.js";
import { healthDeep } from "./health-deep.js";
import { healthFamilies } from "./health-families.js";
import { getOperationalSnapshot } from "./operational-telemetry.js";
import { startHubMissionConsumer, getHubMissionConsumerStatus } from "./hub-mission-consumer.js";
import { providerAdminBridge } from "./provider-admin-bridge.js";
import { getAgentObservabilityStatus, scheduleAgentLogIngest } from "./agent-observability.js";
import { handleBuildkiteWebhook } from "./buildkite-integration.js";
import { githubDeployWebhook, githubDeployHealth } from "./github-deploy-webhook.js";
import { isAdmin, adminGet, adminGraphProxy, adminLogin, adminLogout, adminRotas, adminTools, adminLogsStream, adminTestarSse, adminBuscarLogs, adminMetricas, adminOperationalSnapshot, adminLinear, adminTailscale, adminGrokControlGet, adminGrokControlPost, adminBuildkiteStatus, adminE2E, adminE2EPublico, adminIntentGet, adminIntentRun, adminSentinelEvent, intentPublicStatus, bootstrapAdminLogCapture, getSseDiagnostics, pushAdminLog, } from "./admin.js";
import { getLinearPublicStatus } from "./tools/integrations.js";
import { adminVsCodeLog } from "./vscode-log-route.js";
import { readTailscaleNetworkLogs } from "./modes/admin/tools/admin-provider-control.js";
import { isAdmin as isCockpitAdmin } from "./admin.js";
// ─────────────────────── Handlers globais de crash (v2.3) ───────────────────────
// Captura QUALQUER erro não tratado com stack trace completo antes do PM2 matar.
process.on("uncaughtException", (err) => {
    console.error("[FATAL] uncaughtException:", err?.stack || err);
    try {
        writeFileSync("<caminho-vps>", `[${new Date().toISOString()}] uncaughtException\n${err?.stack || String(err)}\n\n`, { flag: "a" });
    }
    catch { }
    process.exit(1);
});
process.on("unhandledRejection", (reason) => {
    console.error("[FATAL] unhandledRejection:", reason?.stack || reason);
    try {
        writeFileSync("<caminho-vps>", `[${new Date().toISOString()}] unhandledRejection\n${reason?.stack || String(reason)}\n\n`, { flag: "a" });
    }
    catch {
        console.error("[FATAL] Unable to persist crash diagnostic.");
    }
    process.exit(1);
});
// ─────────────────────── Validação de env obrigatórias (v2.3) ───────────────────────
// Falha rápido com erro claro se algo essencial estiver faltando.
function validarEnvsObrigatorias() {
    // Só o que é essencial pro NOSSO sistema. GitHub OAuth é opcional
    // (endpoints que dependerem falham em runtime com erro claro).
    const envsObrigatorias = [
        "CENTRALDARK_ADMIN_KEY",
        "MCP_SESSION_SECRET",
    ];
    const faltando = envsObrigatorias.filter((n) => !process.env[n] || process.env[n].trim() === "");
    if (faltando.length > 0) {
        const msg = `[BOOT] MCP não pode iniciar. Variáveis de ambiente ausentes: ${faltando.join(", ")}. Configure no ecosystem.config.cjs ou export antes de subir o PM2.`;
        console.error(msg);
        try {
            writeFileSync("<caminho-vps>", `[${new Date().toISOString()}] BOOT ABORTADO — envs faltando: ${faltando.join(", ")}\n\n`, { flag: "a" });
        }
        catch {
            console.error("[BOOT] Unable to persist startup diagnostic.");
        }
        process.exit(2);
    }
    console.log("[BOOT] Todas envs obrigatórias presentes ✓");
}
validarEnvsObrigatorias();
// Captura logs pro buffer do painel /admin (deve rodar ANTES do primeiro log)
bootstrapAdminLogCapture();
// O consumer nasce somente no bootstrap explícito do processo. /health é puro
// observador e importar o módulo não pode reclamar missão nem mutar estado.
startHubMissionConsumer();
const app = express();
app.disable("x-powered-by");
app.get("/", (_req, res) => {
    res.setHeader("Cache-Control", "no-store");
    res.json({ ok: true, service: "CentralDark MCP", api: "/api/mcp",
        ui: "https://admin.centralldark.com/sala-controle" });
});
function setCorsHeaders(res) {
    res.setHeader("Access-Control-Allow-Origin", "*");
    res.setHeader("Access-Control-Allow-Methods", "GET,POST,OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Authorization,Content-Type,Accept,Mcp-Session-Id,MCP-Protocol-Version,X-MCP-Session,X-Correlation-Id,X-Request-Id");
    res.setHeader("Access-Control-Expose-Headers", "WWW-Authenticate,Mcp-Session-Id,X-Correlation-Id,X-Request-Id");
}
// Cross-origin apenas para LEITURAS admin autenticadas no cockpit confiavel.
// O login admin do MCP ainda e validado por isAdmin() no endpoint; escrita
// administrativa permanece same-origin (nunca liberar POST por este caminho).
const cockpitAdminReadOrigins = new Set([
    "https://admin.centralldark.com",
    ...String(process.env.CENTRALDARK_COCKPIT_ADMIN_READ_ORIGINS || "")
        .split(",").map(x => x.trim()).filter(Boolean),
]);
app.use((req, res, next) => {
    setCorsHeaders(res);
    const origin = String(req.headers.origin || "");
    const path = String(req.path || "");
    if (cockpitAdminReadOrigins.has(origin)
        && (path.startsWith("/admin/api/") || path === "/admin/login" || path === "/admin/logout"
            || path.startsWith("/device/"))) {
        res.setHeader("Access-Control-Allow-Origin", origin);
        res.setHeader("Access-Control-Allow-Credentials", "true");
        res.vary("Origin");
    }
    next();
});
app.options(/.*/, (_req, res) => {
    res.sendStatus(204);
});
app.use(express.json({
    limit: "2mb",
    verify: (req, _res, buf) => {
        const url = String(req.originalUrl || req.url || "");
        if (url.startsWith("/integrations/buildkite/webhook") || url === "/webhook" || url === "/integrations/hermes/events") {
            req.rawBody = Buffer.from(buf);
        }
    },
}));
app.use(express.urlencoded({ extended: false, limit: "1mb" }));
// V2: Correlation-ID + request logger estruturado (rastreia OAuth→token→tools/list→SSE)
app.use(correlationMiddleware);
// Owner existente: pareamento de dispositivos com aprovacao admin e token one-shot.
// Um unico store para /device e /authorize.
app.get("/admin/pairing", (_req, res) => {
    res.redirect(302, "https://admin.centralldark.com/sala-controle");
});
app.post("/integrations/buildkite/webhook", (req, res) => {
    const result = handleBuildkiteWebhook(req, res);
    if (result?.ok) {
        pushAdminLog("info", "buildkite_webhook_event", {
            cid: req.cid,
            path: req.path,
            event: result.event,
            event_id: result.receipt?.event_id || null,
            action_executed: false,
        });
    }
});
// Hermes outbound webhook receiver: validates HMAC-SHA256, replay protection, forwards to SOL
async function handleHermesEvents(req, res) {
    const rawBody = Buffer.isBuffer(req.rawBody) ? req.rawBody : null;
    if (!rawBody)
        return res.status(400).json({ ok: false, error: "RAW_BODY_REQUIRED" });
    const hmacHeader = req.get("x-hermes-signature-256");
    const configuredSecret = String(process.env.HERMES_WEBHOOK_SECRET || "").trim();
    if (!configuredSecret || typeof hmacHeader !== "string" || !hmacHeader.startsWith("sha256=")) {
        log.warn("hermes_events_rejected", { reason: "INVALID_SIGNATURE_HEADER", cid: req.cid });
        return res.status(401).json({ ok: false, error: "INVALID_SIGNATURE" });
    }
    const expected = `sha256=${crypto.createHmac("sha256", configuredSecret).update(rawBody).digest("hex")}`;
    const actualBuf = Buffer.from(hmacHeader);
    const expectedBuf = Buffer.from(expected);
    if (actualBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(actualBuf, expectedBuf)) {
        log.warn("hermes_events_rejected", { reason: "SIGNATURE_MISMATCH", cid: req.cid });
        return res.status(401).json({ ok: false, error: "INVALID_SIGNATURE" });
    }
    let payload;
    try {
        payload = JSON.parse(rawBody.toString("utf8"));
    }
    catch {
        return res.status(400).json({ ok: false, error: "INVALID_JSON" });
    }
    // Replay protection: delivery_id + timestamp inside signed body
    const deliveryId = String(payload.delivery_id || "").trim();
    const timestampStr = String(payload.timestamp || "").trim();
    if (!deliveryId) {
        log.warn("hermes_events_rejected", { reason: "MISSING_DELIVERY_ID", cid: req.cid });
        return res.status(400).json({ ok: false, error: "MISSING_DELIVERY_ID" });
    }
    const ts = Date.parse(timestampStr);
    if (!Number.isFinite(ts)) {
        log.warn("hermes_events_rejected", { reason: "INVALID_TIMESTAMP", cid: req.cid });
        return res.status(400).json({ ok: false, error: "INVALID_TIMESTAMP" });
    }
    const now = Date.now();
    const maxAgeMs = 5 * 60 * 1000; // 5 minutes
    if (now - ts > maxAgeMs || ts - now > 60 * 1000) {
        log.warn("hermes_events_rejected", { reason: "TIMESTAMP_OUT_OF_WINDOW", ageMs: now - ts, cid: req.cid });
        return res.status(400).json({ ok: false, error: "TIMESTAMP_OUT_OF_WINDOW" });
    }
    // Simple in-memory replay cache (bounded)
    if (!global.__hermesReplayCache)
        global.__hermesReplayCache = new Set();
    const cache = global.__hermesReplayCache;
    if (cache.size > 10000) {
        const first = cache.values().next().value;
        cache.delete(first);
    }
    if (cache.has(deliveryId)) {
        log.warn("hermes_events_rejected", { reason: "REPLAY_DETECTED", deliveryId, cid: req.cid });
        return res.status(409).json({ ok: false, error: "REPLAY_DETECTED" });
    }
    cache.add(deliveryId);
    // Extract event info for logging
    const eventName = String(payload.hook_event_name || "unknown");
    const profile = String(payload.profile || "unknown");
    const correlationId = String(payload.correlation_id || "");
    // Forward to SOL via admin log (visible in dashboard) and log-funnel
    pushAdminLog("info", "hermes_events_received", {
        cid: req.cid,
        event: eventName,
        profile,
        delivery_id: deliveryId,
        correlation_id: correlationId,
    });
    // Also append to central log-funnel for persistence
    try {
        const mod = await import("./log-funnel.js");
        mod.appendCentralEvent({
            sector: "hermes",
            service: "outbound-webhook",
            source: "mcp:integrations/hermes/events",
            kind: "hermes_event",
            level: "info",
            key: deliveryId,
            correlation_id: correlationId,
            message: `Hermes event: ${eventName}`,
            data: { event: eventName, profile, delivery_id: deliveryId },
            sha: null,
        });
    }
    catch {
        // log-funnel optional; don't fail the webhook
    }
    return res.status(200).json({ ok: true, received: true, event: eventName });
}
app.post("/integrations/hermes/events", handleHermesEvents);
// GitHub deploy.centralldark.com -> this API. The handler validates the raw
// HMAC body, then delegates mutation to the canonical VPS sync owner.
app.get("/deploy/health", githubDeployHealth);
app.post("/webhook", githubDeployWebhook);
// ─────────────────────────────── Health ──────────────────────────────────
// Public read-only declaration; no administrative capabilities.
app.get("/intent/manifesto", (_req, res) => {
    res.setHeader("Cache-Control", "public, max-age=60");
    res.json({ schema: "centraldark.intent.public.v1", produto: "CentralDark - Instinto Superior", visibilidade: "PUBLICO_SOMENTE_LEITURA", intencao: "Reunir ferramentas, agentes e conhecimento em um unico cockpit, com aprendizagem a partir de evidencias.", controle_remoto: "NAO_EXPOSTO" });
});
// A mesma receita consumida pelo dispatcher é medida no /health existente.
// A prova é escopada ao HTTP: não deduz implantação dos processos STDIO do Hermes.
app.get("/health", async (_req, res) => {
    let preflight = null;
    try {
        preflight = await canonicalRecipeFirstPreflight("centraldark_deploy_micro_fallback", { owner: "mcp", dryRun: true });
    }
    catch {
        // /health continua disponível como sensor mesmo se a receita estiver ausente.
    }
    let hostedDispatchLocked = false;
    try {
        assertNoRetiredCentralDarkHostedDeploy("ServerVpss", "CentralDark", "vps-ssh-exec.yml");
    }
    catch (error) {
        hostedDispatchLocked = String(error?.message || error)
            .includes("CENTRALDARK_HOSTED_DEPLOY_ROUTE_LOCKED");
    }
    const adminAliasLoaded = ALL_TOOLS.some((tool) => tool.name === "admin_ssh_microdeploy");
    const recipeMatched = preflight?.status === "RECIPE_FIRST_MATCHED"
        && preflight?.priority === 0 && preflight?.ok === true;
    const recipeReady = recipeMatched && hostedDispatchLocked && adminAliasLoaded;
    res.setHeader("Cache-Control", "no-store");
    res.json({
        ok: true,
        service: "mcp-centraldark",
        version: "0.4.0",
        catalogVersion: CATALOG_VERSION,
        toolCount: getCatalogSummary().toolCount,
        time: new Date().toISOString(),
        recipeFirst: {
            scope: "MCP_HTTP_ONLY",
            status: recipeReady ? "PASS" : "DRIFT",
            codeStatus: preflight?.status ?? "UNKNOWN",
            priority: preflight?.priority === 0 ? 0 : null,
            canonicalRoute: "MCP_CENTRALDARK_VPS_DIRECT",
            hostedDispatchLocked,
            adminAliasLoaded,
            proofLevel: recipeReady
                ? "HTTP_CODE_AND_RUNTIME_RECIPE_READBACK"
                : "NOT_PROVEN",
        },
    });
});
// Projecao unica de rotas locais para HUD/API. Leitura limitada, sem varredura,
// comandos, credenciais ou modificacao dos servicos. HTTP nao prova efeito E2E.
const LOCAL_HEALTH_TARGETS = Object.freeze([
    { id: "hermes-gateway", port: 9900, path: "/health" },
    { id: "hermes-agent", port: 9901, path: "/" },
    { id: "mcp-native", port: 9100, path: "/health" },
    { id: "hermes-webui-casa-target", port: 8787, path: "/health" },
    { id: "hermes-webui-vps-target", port: 8788, path: "/health" },
]);
app.get("/health/routes", async (_req, res) => {
    res.setHeader("Cache-Control", "no-store");
    const probes = await Promise.all(LOCAL_HEALTH_TARGETS.map(async ({ id, port, path }) => {
        try {
            const response = await fetch(`http://127.0.0.1:${port}${path}`, {
                signal: AbortSignal.timeout(1200),
            });
            return { id, httpStatus: response.status, reachable: true,
                state: response.ok ? "HTTP_REACHABLE" : "HTTP_NON_2XX" };
        }
        catch {
            return { id, httpStatus: null, reachable: false, state: "NOT_REACHABLE" };
        }
    }));
    res.json({ schema: "centraldark.health-routes.v1", ok: true,
        measuredAt: new Date().toISOString(),
        proofLevel: "HTTP_ONLY_NOT_E2E",
        catalog: { path: "/tools.json", openapi: "/openapi.json",
            count: getCatalogSummary().toolCount },
        probes });
});
// V2: healthcheck profundo (Health Score consumido pelo painel /admin)
app.get("/health/deep", healthDeep);
app.get("/api/health", healthFamilies);
app.get("/linear/status", async (_req, res) => {
    res.setHeader("Cache-Control", "no-store");
    const status = await getLinearPublicStatus();
    res.status(status.ok ? 200 : 503).json(status);
});
app.get("/figma/status", async (_req, res) => {
    res.setHeader("Cache-Control", "no-store");
    const status = await getFigmaPublicStatus();
    res.status(status.ok ? 200 : 503).json(status);
});
// Um coração: heartbeat que monitora o próprio monitor. Público via api.centralldark.com.
const HEART_FILE = "<caminho-vps>";
app.get("/heartbeat", (_req, res) => {
    const nowIso = new Date().toISOString();
    const nowMs = Date.now();
    let prev = null;
    try {
        prev = JSON.parse(readFileSync(HEART_FILE, "utf8"));
    }
    catch { /* first beat */ }
    const lagMs = prev?.t ? nowMs - Date.parse(prev.t) : null;
    const hub = getHubMissionConsumerStatus();
    const sse = getSseDiagnostics();
    const ingestScheduled = scheduleAgentLogIngest();
    const observability = getAgentObservabilityStatus();
    const self = lagMs == null ? "first_beat" : (lagMs < 120000 ? "alive" : "stale");
    const operational = getOperationalSnapshot({ heartbeat: { self } });
    const body = {
        ok: true,
        heart: "one",
        route: "api.centralldark.com/heartbeat",
        t: nowIso,
        prev_t: prev?.t || null,
        lag_ms: lagMs,
        self,
        service: "mcp-centraldark",
        version: "0.4.0",
        hub_mission: {
            enabled: hub.enabled,
            status: hub.status,
            lastError: hub.lastError || null,
            lastPollAt: hub.lastPollAt || null,
        },
        sse: {
            conexoesAtivas: sse.conexoesAtivas,
            eventosPorMinuto: sse.eventosPorMinuto,
            ultimoEventoHaMs: sse.ultimoEventoHaMs,
        },
        observability: {
            log_root: observability.layout.root,
            tracked_sources: observability.tracked_sources,
            last_ingest_status: observability.last_ingest.status,
            last_ingest_at: observability.last_ingest.at,
            ingest_scheduled: ingestScheduled,
        },
        operational,
        status_key: {
            source: "mcp-heartbeat",
            scope: "heart",
            artifact: "/heartbeat",
            timestamp: nowIso,
        },
    };
    try {
        writeFileSync(HEART_FILE, JSON.stringify({ t: nowIso, lag_ms: lagMs, self }, null, 2) + "\n", { mode: 0o600 });
    }
    catch { /* disk fail não derruba o coração */ }
    res.json(body);
});
// ─────────────── #148: rotas que o dossie apontou como 404 mudo ───────────
// MOTIVO  > a varredura da issue #148 achou 404 generico em /favicon.ico,
//           /sse, GET /token e GET /register. 404 nao diz ao cliente se a
//           rota nunca existiu, se mudou de metodo ou se foi aposentada.
// ONDE    > issue #148, itens 2, 4 e 7 da secao "Falhas / atritos".
// RESOLVE > cada uma passa a responder o codigo que descreve o fato:
//           favicon 200, transporte aposentado 410, metodo errado 405.
// Favicon 32x32 (PNG embutido em base64 — sem arquivo binario no repo).
// Existe porque a UI /admin e mantida; sem ele o conector fica com icone
// generico na lista do cliente.
const FAVICON_PNG = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAIAAAD8GO2jAAAAdElEQVR42mNgkxShKWIYARYI7GzEgyiyAL/RRFrDQLnp+O1goNxo/NYQZQHxviRsAalxSFALA4WmE9SI0wJS0zthC8h2PrH5gBamj1owasFQtoAmGY3mRQU9CjuaF9f0qHDoUWXSvNKnU7OFHg2v0cYvGAEAow7TzjWyeR0AAAAASUVORK5CYII=", "base64");
const serveFavicon = (_req, res) => {
    res.setHeader("Content-Type", "image/png");
    res.setHeader("Cache-Control", "public, max-age=86400");
    res.status(200).end(FAVICON_PNG);
};
app.get("/favicon.ico", serveFavicon);
app.get("/favicon.png", serveFavicon);
// Transporte SSE foi aposentado: este servidor fala Streamable HTTP em /api/mcp.
// MOTIVO  > conector antigo tenta /sse e recebia 404, que ele interpreta como
//           "servidor errado" em vez de "transporte trocado".
// ONDE    > issue #148, item 2.
// RESOLVE > 410 Gone e definitivo e carrega a rota substituta no corpo.
app.all("/sse", (_req, res) => {
    res.status(410).json({
        ok: false,
        error: "sse_transport_gone",
        message: "O transporte SSE foi aposentado. Use POST /api/mcp (MCP Streamable HTTP, protocolo 2025-06-18).",
        replacement: "/api/mcp",
        documentation: "/.well-known/oauth-protected-resource",
    });
});
// Metodo errado responde 405 com Allow, nao 404.
// MOTIVO  > GET /token e GET /register caiam no 404 generico, escondendo que
//           a rota existe e so aceita POST. Confunde diagnostico de OAuth.
// ONDE    > issue #148, item 7.
// RESOLVE > 405 + header Allow: POST, como manda o RFC 9110 secao 15.5.6.
const somentePost = (rota) => (_req, res) => {
    res.setHeader("Allow", "POST");
    res.status(405).json({
        ok: false,
        error: "method_not_allowed",
        message: `${rota} aceita somente POST.`,
        allow: ["POST"],
    });
};
app.get("/token", somentePost("/token"));
app.get("/register", somentePost("/register"));
// ───────────────────────────── Painel /admin (NOC do Dono) ─────────────
app.use("/admin/grafo", adminGraphProxy);
app.get("/admin", adminGet);
app.post("/admin/login", adminLogin);
app.get("/admin/logout", adminLogout);
app.get("/admin/api/rotas", adminRotas);
app.get("/admin/api/tools", adminTools);
app.get("/admin/api/logs", adminBuscarLogs);
app.post("/admin/api/sentinel/events", adminSentinelEvent);
app.get("/admin/api/logs/LOGS-VS-CODE.log", adminVsCodeLog);
app.get("/admin/api/metricas", adminMetricas);
app.get("/admin/api/grok/control", adminGrokControlGet);
app.post("/admin/api/grok/control", adminGrokControlPost);
app.get("/admin/api/buildkite/status", adminBuildkiteStatus);
app.get("/admin/api/operational-snapshot", adminOperationalSnapshot);
app.get("/admin/api/linear", adminLinear);
app.get("/admin/api/tailscale", adminTailscale);
app.get("/intent/status", intentPublicStatus); // projeção pública sanitizada, sem mutação
// Manifesto público: apenas mensagem de produto, sem SSH, logs, contas ou chaves.
// Rota de LEITURA; a automação continua no MCP autenticado existente.
app.get("/intent/manifesto", (_req, res) => {
    res.setHeader("Cache-Control", "public, max-age=60");
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.json({
        schema: "centraldark.intent.public.v1",
        produto: "CentralDark — Instinto Superior",
        visibilidade: "PUBLICO_SOMENTE_LEITURA",
        intencao: "Reunir ferramentas, agentes e conhecimento em um unico cockpit, com aprendizagem a partir de evidencias.",
        principios: [
            "Uma casca mutavel, um unico sistema",
            "Reutilizar antes de criar",
            "Evoluir por pequenos incrementos",
            "A realidade valida os resultados"
        ],
        controle_remoto: "NAO_EXPOSTO"
    });
});
app.get("/admin/api/intent", adminIntentGet);
app.post("/admin/api/intent", adminIntentRun);
app.post("/admin/api/e2e", adminE2E);
app.get("/admin/api/e2e/publico", adminE2EPublico);
app.get("/admin/logs/stream", adminLogsStream);
app.post("/admin/api/testar-sse", adminTestarSse);
app.post("/admin/provider", providerAdminBridge);
// Public portal uses the same bridge with mutations disabled; preserve legacy route.
app.post("/admin/provider/read", (req, res) => providerAdminBridge(req, res, { readOnly: true }));
// Emissão administrativa de chave (autenticada por senha) — usada pelo painel
// /admin (aba Chaves) e pelo fluxo "Entrar com GitHub" da Ponte MCP.
app.post("/admin/api/issue-key", handleIssueKey);
// Manifesto público do catálogo de tools
app.get("/tools.json", (_req, res) => {
    res.setHeader("Cache-Control", "no-store");
    res.json(getCatalogSummary());
});
// OpenAPI 3.1 spec — compatível com Open WebUI Tool Servers e Builder
app.get("/openapi.json", (_req, res) => {
    res.setHeader("Cache-Control", "no-store");
    const summary = getCatalogSummary();
    // ─────────────── #148 item 5: OpenAPI so anuncia o que serve ──────────
    // MOTIVO  > este gerador criava um path POST /mcp-tools/<nome> para cada
    //           tool do catalogo (102 paths), mas NAO existe nenhum handler
    //           app.post("/mcp-tools/...") neste servidor. Todos os 102
    //           respondiam 404. Provado em 2026-07-28:
    //             POST https://mcp.centralldark.com/mcp-tools/adicionar_pendencia -> 404
    //           O host alternativo api.centralldark.com responde 401 ate para
    //           rota inventada, entao tambem nao prova que a rota exista la.
    // ONDE    > issue #148, item 5 da secao "Falhas / atritos".
    // RESOLVE > o spec passa a declarar as rotas HTTP que existem de verdade.
    //           O catalogo de tools NAO se perde: continua em /tools.json e
    //           agora tambem na extensao x-mcp-tools abaixo, que e informativa
    //           e nao promete rota HTTP nenhuma.
    //           Se um dia houver cliente Open WebUI real precisando de
    //           /mcp-tools/<nome>, o caminho e IMPLEMENTAR o handler e so
    //           entao voltar a declarar o path — nunca o contrario.
    const jsonRpcBody = {
        required: true,
        content: {
            "application/json": {
                schema: {
                    type: "object",
                    required: ["jsonrpc", "method"],
                    properties: {
                        jsonrpc: { type: "string", const: "2.0" },
                        id: { type: ["string", "number", "null"] },
                        method: { type: "string", examples: ["initialize", "tools/list", "tools/call"] },
                        params: { type: "object" },
                    },
                },
            },
        },
    };
    const respostaJson = { "200": { description: "Resposta JSON-RPC", content: { "application/json": { schema: { type: "object" } } } } };
    const paths = {
        "/api/mcp": {
            post: {
                summary: "Endpoint MCP publico (JSON-RPC 2.0, Streamable HTTP)",
                description: "Exige Authorization: Bearer com escopo mcp. Nao anuncia nem executa ferramentas destrutivas.",
                operationId: "mcpJsonRpc",
                security: [{ oauth2: ["mcp"] }],
                requestBody: jsonRpcBody,
                responses: { ...respostaJson, "401": { description: "Bearer ausente ou invalido (ver header WWW-Authenticate)" } },
            },
        },
        "/status.json": { get: { summary: "Status dos conectores", operationId: "statusJson", responses: respostaJson } },
        "/register": { post: { summary: "OAuth 2.1 Dynamic Client Registration", operationId: "oauthRegister", responses: respostaJson } },
        "/authorize": { get: { summary: "OAuth 2.1 authorize (PKCE S256)", operationId: "oauthAuthorize", responses: { "200": { description: "Tela de consentimento" }, "302": { description: "Redirect com code" } } } },
        "/token": { post: { summary: "OAuth 2.1 token endpoint", operationId: "oauthToken", responses: respostaJson } },
        "/.well-known/oauth-protected-resource": { get: { summary: "RFC 9728 protected resource metadata", operationId: "protectedResourceMetadata", responses: respostaJson } },
        "/.well-known/oauth-authorization-server": { get: { summary: "RFC 8414 authorization server metadata", operationId: "authorizationServerMetadata", responses: respostaJson } },
    };
    res.json({
        openapi: "3.1.0",
        info: {
            title: "CentralDark Elite Gateway",
            description: `OpenAI-compatible proxy + ${summary.toolCount} MCP tools. Modelos: bear, sonnet-4.6, opus-4.8, haiku-4.6.`,
            version: "1.6.0",
        },
        servers: [
            { url: "https://mcp.centralldark.com", description: "MCP público" },
        ],
        components: {
            securitySchemes: {
                oauth2: {
                    type: "oauth2",
                    description: "OAuth 2.1 + PKCE S256 + Dynamic Client Registration",
                    flows: {
                        authorizationCode: {
                            authorizationUrl: "https://mcp.centralldark.com/authorize",
                            tokenUrl: "https://mcp.centralldark.com/token",
                            scopes: { mcp: "Ferramentas nao destrutivas", admin: "Dispatcher administrativo auditado" },
                        },
                    },
                },
            },
        },
        paths,
        // Catalogo informativo. NAO e rota HTTP — as tools sao chamadas por
        // JSON-RPC tools/call em /api/mcp. Ver MOTIVO no bloco acima.
        "x-mcp-tools": summary.tools.map((tool) => ({
            name: tool.name,
            title: tool.title ?? tool.name,
            description: tool.description ?? "",
            destructive: tool.annotations?.destructiveHint === true,
        })),
        "x-mcp-tool-count": summary.toolCount,
    });
});
// ───────────────────────── Status dos conectores ─────────────────────────
app.get("/status", (_req, res) => {
    res.redirect(302, "https://admin.centralldark.com/sala-controle");
});
app.get("/status.json", (req, res) => {
    getStatusJson(req, res).catch(() => {
        if (!res.headersSent)
            res.status(500).json({ ok: false });
    });
});
// ───────────────────────── Skills públicas (sem auth) ────────────────────
app.get("/skills", (req, res) => {
    handleSkillsList(req, res, config.publicUrl).catch(() => {
        if (!res.headersSent)
            res.status(500).json({ ok: false });
    });
});
app.get("/skills/:nome", (req, res) => {
    handleSkillManifest(req, res, config.publicUrl).catch(() => {
        if (!res.headersSent)
            res.status(500).json({ ok: false });
    });
});
app.get("/skills/:nome/SKILL.md", (req, res) => {
    handleSkillRaw(req, res).catch(() => {
        if (!res.headersSent)
            res.status(500).type("text/plain").send("erro");
    });
});
app.get("/skills/:nome/install.sh", (req, res) => {
    handleSkillInstaller(req, res, config.publicUrl).catch(() => {
        if (!res.headersSent)
            res.status(500).type("text/plain").send("# erro\nexit 1\n");
    });
});
// ───────────────────────── OAuth discovery (MCP) ─────────────────────────
app.get("/.well-known/oauth-protected-resource", getProtectedResourceMetadata);
app.get("/.well-known/oauth-protected-resource/mcp", getProtectedResourceMetadata);
app.get("/mcp/.well-known/oauth-protected-resource", getProtectedResourceMetadata);
app.get("/.well-known/oauth-protected-resource/admin", getProtectedResourceMetadata);
app.get("/.well-known/oauth-protected-resource/admin/mcp", getProtectedResourceMetadata);
// Compatibilidade fail-safe para clientes que invertem a rota admin.
// O metadata devolve o resource canônico /admin/mcp; não nasce segundo MCP.
app.get("/.well-known/oauth-protected-resource/mcp/admin", getProtectedResourceMetadata);
app.get("/mcp/admin/.well-known/oauth-protected-resource", getProtectedResourceMetadata);
app.get("/.well-known/oauth-authorization-server", getAuthorizationServerMetadata);
app.get("/.well-known/oauth-authorization-server/mcp", getAuthorizationServerMetadata);
app.get("/mcp/.well-known/oauth-authorization-server", getAuthorizationServerMetadata);
app.get("/.well-known/oauth-authorization-server/admin", getAuthorizationServerMetadata);
// Uma store de registro, consumida pelo mesmo /authorize e pela API de dispositivo.
app.get("/api/mcp-info", (_req, res) => {
    res.setHeader("Cache-Control", "no-store");
    const info = getDesktopPairingConfig();
    if (!info)
        return res.status(503).json({ ok: false, error: "desktop_pairing_disabled" });
    return res.json(info);
});
const oauthDeviceStore = createDevicePairingStore();
configureDevicePairingForOAuth(oauthDeviceStore);
app.use("/device", createDevicePairingRouter({ store: oauthDeviceStore, cookieAdmin: isCockpitAdmin, verifyAccount: verifySupabaseAccount }));
// ───────────────────────── OAuth endpoints (MCP) ─────────────────────────
app.post("/register", postRegister);
app.get("/authorize", handleAuthorize);
app.post("/authorize", handleAuthorize);
app.post("/token", postToken);
// ─────────────────────────── OAuth legado desativado ─────────────────────
app.get("/oauth/start", handleOAuthStart);
app.get("/oauth/callback", handleOAuthCallback);
// ─────────────────────────────── MCP HTTP ────────────────────────────────
function unauthorized(req, res, msg) {
    setCorsHeaders(res);
    // JSON-RPC 2.0: a resposta de erro deve ecoar o id da requisição.
    // O tunnel-client do OpenAI rejeita id null como "invalid_mcp_error",
    // o que impede o challenge OAuth de chegar ao conector.
    const rpcId = req.body && Object.prototype.hasOwnProperty.call(req.body, "id")
        ? req.body.id
        : null;
    res.setHeader("WWW-Authenticate", `Bearer realm="mcp", resource_metadata="${config.publicUrl}/.well-known/oauth-protected-resource", scope="mcp"`);
    res.status(401).json({
        jsonrpc: "2.0",
        error: { code: -32000, message: msg, data: { cid: req.cid } },
        id: rpcId,
        cid: req.cid,
    });
}
function unauthorizedAdmin(req, res, msg, status = 401) {
    setCorsHeaders(res);
    res.setHeader("WWW-Authenticate", `Bearer realm="mcp-admin", resource_metadata="${config.publicUrl}/.well-known/oauth-protected-resource/admin/mcp", scope="admin"`);
    res.status(status).json({
        jsonrpc: "2.0",
        error: { code: status === 403 ? -32001 : -32000, message: msg, data: { cid: req.cid } },
        id: null,
        cid: req.cid,
    });
}
function redactHeadersForDebug(headers) {
    const sensitive = /authorization|cookie|token|secret|session|key/i;
    return Object.fromEntries(Object.entries(headers).map(([key, value]) => [
        key,
        sensitive.test(key) && value !== undefined ? "[REDACTED]" : value,
    ]));
}
function redactRawHeadersForDebug(rawHeaders) {
    const sensitive = /authorization|cookie|token|secret|session|key/i;
    return rawHeaders.map((value, index) => {
        const isName = index % 2 === 0;
        if (isName)
            return value;
        return sensitive.test(rawHeaders[index - 1] ?? "") ? "[REDACTED]" : value;
    });
}
function headerValueToString(value) {
    if (Array.isArray(value))
        return value.find(Boolean);
    return value;
}
function findHeaderCaseInsensitive(req, name) {
    const expected = name.toLowerCase();
    for (const [key, value] of Object.entries(req.headers)) {
        if (key.toLowerCase() === expected)
            return headerValueToString(value);
    }
    for (let i = 0; i < req.rawHeaders.length; i += 2) {
        if ((req.rawHeaders[i] ?? "").toLowerCase() === expected)
            return req.rawHeaders[i + 1];
    }
    return undefined;
}
function extractBearer(req) {
    log.debug("mcp_headers_debug", {
        headers: redactHeadersForDebug(req.headers),
        rawHeaders: redactRawHeadersForDebug(req.rawHeaders),
    });
    const h = findHeaderCaseInsensitive(req, "authorization") ??
        findHeaderCaseInsensitive(req, "x-forwarded-authorization") ??
        findHeaderCaseInsensitive(req, "x-original-authorization");
    if (!h) {
        log.warn("mcp_authorization_missing", {
            reason: "nenhum header authorization-like chegou ao Express",
        });
        return undefined;
    }
    const m = /^Bearer\s+(.+)$/i.exec(h.trim());
    if (!m) {
        log.warn("mcp_authorization_invalid_scheme", {});
        return undefined;
    }
    return m ? m[1].trim() : undefined;
}
function getInternalGhToken() {
    return process.env.GITHUB_TOKEN || process.env.GH_TOKEN || "";
}
async function resolveGhToken(req) {
    const l = withCid(req.cid);
    const rawAuth = findHeaderCaseInsensitive(req, "authorization") ??
        findHeaderCaseInsensitive(req, "x-forwarded-authorization") ??
        findHeaderCaseInsensitive(req, "x-original-authorization");
    const hasAuthHeader = Boolean(rawAuth);
    const schemeMatch = rawAuth ? /^(\S+)\s+(.+)$/.exec(String(rawAuth).trim()) : null;
    const authScheme = schemeMatch ? schemeMatch[1] : (rawAuth ? "raw" : "none");
    const bearer = extractBearer(req);
    const tokenPrefix = bearer ? bearer.slice(0, 8) : null;
    const stats = (() => { try {
        return getStateStats();
    }
    catch {
        return { accessTokens: -1 };
    } })();
    // Diagnóstico obrigatório em toda request /mcp (níveis 1..5 de causa-raiz)
    const logAuth = (lookupResult, extra = {}) => {
        l.info("mcp_auth_diagnostic", {
            has_auth_header: hasAuthHeader,
            auth_scheme: authScheme,
            token_prefix: tokenPrefix,
            token_lookup_result: lookupResult,
            store_size: stats.accessTokens,
            ...extra,
        });
    };
    if (bearer) {
        const directToken = process.env.MCP_CENTRALDARK_TOKEN ||
            process.env.CENTRALDARK_MCP_TOKEN ||
            process.env.MCP_TOKEN;
        if (directToken && bearer === directToken) {
            const internal = getInternalGhToken();
            if (!internal) {
                logAuth("direct_token_but_gh_missing");
                return { error: "Token interno do servidor não configurado." };
            }
            logAuth("direct_token_ok");
            return {
                token: internal,
                callerUser: process.env.MCP_CALLER_USER || "mcp-direct-token",
                oauthScope: "",
            };
        }
        // Fluxo OAuth normal (ChatGPT / clientes externos)
        const at = getAccessToken(bearer);
        if (!at) {
            // Diferencia not_found vs expired olhando direto no cache bruto
            logAuth("not_found_or_expired");
            return { error: "Access token inválido ou expirado." };
        }
        if (isAccountGrant(at)) {
            const account = await revalidateAccountGrant(at);
            if (!account)
                return { error: "Sessao CentralDark expirada ou permissoes alteradas." };
            const scope = String(at.oauth_scope || "");
            const admin = account.account_role === "admin" && scope.split(/\s+/).includes("admin");
            logAuth("account_verified", { role: account.account_role });
            return { token: admin ? getOwnerToolToken() : "", callerUser: account.account_id,
                oauthScope: scope, account: verifiedAccountContext(account) };
        }
        logAuth("found_in_store", { ttl_ms: at.expiresAt - Date.now(), gh_login: at.gh_login });
        return {
            token: at.gh_scope === "owner-admin" && at.gh_login === "centraldark-admin"
                ? GH_CLI_OWNER_MARKER : at.gh_token,
            callerUser: at.gh_login || "github-oauth",
            oauthScope: String(at.oauth_scope || ""),
        };
    }
    // Retrocompatibilidade: header x-mcp-session
    const sid = String(req.header("x-mcp-session") ?? "");
    if (sid) {
        const s = getSession(sid);
        if (!s) {
            logAuth("session_header_invalid");
            return { error: "Sessão inválida ou expirada." };
        }
        logAuth("session_header_ok");
        return {
            token: s.githubAccessToken,
            callerUser: s.githubLogin || "mcp-session",
            oauthScope: "",
        };
    }
    logAuth(hasAuthHeader ? "bad_scheme" : "missing_header");
    return { error: "Authorization Bearer ausente." };
}
app.post(["/api/mcp", "/mcp"], async (req, res) => {
    const l = withCid(req.cid);
    const r = await resolveGhToken(req);
    if ("error" in r) {
        l.warn("mcp_unauthorized", { reason: r.error });
        unauthorized(req, res, r.error);
        return;
    }
    l.info("mcp_request_authorized", { method: req.body?.method || "unknown" });
    handleMcpRequest(req, res, r.token, {
        cid: req.cid,
        admin: /(?:^|\s)admin(?:\s|$)/.test(String(r.oauthScope || "")),
        authProvenance: /(?:^|\s)admin(?:\s|$)/.test(String(r.oauthScope || "")) ? "verified_oauth_admin" : null,
        callerUser: r.callerUser,
        account: r.account,
        // #OBSERVACOES# @owner: MCP OAuth | @doc_ref: apps/modulos/mcp/README.md
        // @last_updated: 2026-12-18T21:16:02Z | @implementado: opt-in limitado ao dono e heartbeat.
        // @pendente: prova física | @next_cursor: validar cliente atualizado.
        // The caller cannot supply another owner's id. Project only display fields from the existing registry.
        listOwnedDevices: r.account ? () => oauthDeviceStore.listDevices()
            .filter(device => device.owner_user_id === r.account.user_id)
            .map(({ device_id, device_name, executor, surface, status, paired_at, last_heartbeat, token_expires_at, capabilities }) => ({ device_id, device_name, executor, surface, status, paired_at, last_heartbeat,
            session_expires_at: token_expires_at, remote_execution: "not_verified",
            notepad_start_optin: capabilities?.notepad_start_optin === true })) : undefined,
        clientLabel: String(req.headers["x-mcp-client"] || req.headers["user-agent"] || "mcp-public").slice(0, 160),
        oauthScope: r.oauthScope,
    }).catch((err) => {
        l.error("mcp_handler_unhandled", { error: String(err) });
        if (!res.headersSent) {
            res.status(500).json({
                jsonrpc: "2.0",
                error: { code: -32603, message: "Erro interno do servidor MCP", data: { cid: req.cid } },
                id: null,
                cid: req.cid,
            });
        }
    });
});
// GET /mcp — alguns clientes pingam pra checar OAuth via 401
app.get(["/api/mcp", "/mcp"], (req, res) => {
    unauthorized(req, res, "Authorization Bearer ausente.");
});
// getAdminCatalog() nunca foi implementado/importado neste arquivo; esta rota
// ficou com referencias indefinidas (authAdmin + getAdminCatalog) que
// derrubavam o carregamento do modulo inteiro. Guard alinhado ao padrao
// isAdmin() usado pelas demais rotas /admin/*; a rota fica 501 ate alguem
// implementar e importar getAdminCatalog de verdade.
app.get("/admin/catalog", (req, res) => {
    if (!isAdmin(req)) {
        res.status(401).json({ ok: false, error: "AUTH_REQUIRED" });
        return;
    }
    res.status(501).json({ ok: false, error: "admin_catalog_nao_implementado", cid: req.cid });
});
// /mcp-public removido em 30/06/2026 — expunha vps_write_file_safe sem Bearer
// (pendência #8). Toda chamada ao MCP agora exige OAuth via /mcp.
// ─────────────────────── Telemetria VPS (vps-reporter) ───────────────────────
const PAINEL_DATA_PATH = "<caminho-vps>";
const ADMIN_KEY = process.env.CENTRALDARK_ADMIN_KEY;
app.post("/api/telemetry-ingest", (req, res) => {
    const auth = req.headers["authorization"] ?? "";
    const token = /^Bearer\s+(.+)$/i.exec(String(auth).trim())?.[1]?.trim();
    if (token !== ADMIN_KEY) {
        res.status(401).json({ ok: false, error: "unauthorized" });
        return;
    }
    const { cpu, ram, ramPercent, disco, load, timestamp, brtTimestamp } = req.body ?? {};
    if (!cpu || !ram) {
        res.status(400).json({ ok: false, error: "payload inválido" });
        return;
    }
    try {
        const raw = readFileSync(PAINEL_DATA_PATH, "utf-8");
        const data = JSON.parse(raw);
        data.telemetry = { cpu, ram, ramPercent, disco, load, timestamp, brtTimestamp, receivedAt: new Date().toISOString() };
        writeFileSync(PAINEL_DATA_PATH, JSON.stringify(data, null, 2), "utf-8");
        res.json({ ok: true });
    }
    catch (err) {
        log.error("telemetry_ingest_error", { error: String(err) });
        res.status(500).json({ ok: false, error: "erro ao salvar telemetria" });
    }
});
// 404 padrão
app.use((_req, res) => {
    res.status(404).json({ ok: false, error: "not_found" });
});
app.listen(config.port, process.env.MCP_HOST || "127.0.0.1", () => {
    log.info("mcp_listening", {
        port: config.port,
        publicUrl: config.publicUrl,
        githubOwner: config.github.owner,
        githubRepo: config.github.repo,
    });
});
export { codeReviewerToolDefinition } from "./tools/code-reviewer.js";
//# sourceMappingURL=index.js.map