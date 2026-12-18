// Read-only projection of existing health owners. No new timer or executor.
const SOURCES = Object.freeze([
    { id: "mcp", url: "http://127.0.0.1:9100/health", valid: p => p.service === "mcp-centraldark" && typeof p.ok === "boolean", healthy: p => p.ok === true, fields: p => ({ service: p.service, version: safeText(p.version), toolCount: Number.isSafeInteger(p.toolCount) && p.toolCount >= 0 ? p.toolCount : null }) },
    { id: "hermex", url: "http://centraldark-hermes-active:9119/api/health", valid: p => typeof p.ok === "boolean" && typeof p.version === "string" && typeof p.auth_required === "boolean", healthy: p => p.ok === true, fields: p => ({ version: safeText(p.version), displayVersion: safeText(p.displayVersion), commit: safeText(p.commit), auth_required: p.auth_required }) },
    { id: "hermes_gateway", url: "http://centraldark-hermes-active:8643/health", valid: p => p.platform === "hermes-agent" && typeof p.status === "string", healthy: p => p.status === "ok", fields: p => ({ version: safeText(p.version), platform: p.platform }) },
]);
function safeText(value) {
    return typeof value === "string" && /^[a-zA-Z0-9._+\-]{1,128}$/.test(value) ? value : null;
}
async function observe(source, fetchImpl) {
    const base = { ok: false, state: "UNKNOWN", httpStatus: null, observedAt: null, proof: "HTTP_LIVENESS_ONLY" };
    const measured = (fields) => ({ ...base, ...fields, observedAt: new Date().toISOString() });
    try {
        const response = await fetchImpl(source.url, { redirect: "error", signal: AbortSignal.timeout(2500), headers: { accept: "application/json" } });
        const httpStatus = response.status;
        if (!response.ok)
            return measured({ httpStatus, code: "HEALTH_HTTP_NON_2XX" });
        let payload;
        try {
            payload = await response.json();
        }
        catch {
            return measured({ httpStatus, code: "HEALTH_INVALID_JSON" });
        }
        if (!payload || typeof payload !== "object" || !source.valid(payload))
            return measured({ httpStatus, code: "HEALTH_SERVICE_MISMATCH" });
        const ok = source.healthy(payload);
        return measured({ ...source.fields(payload), httpStatus, ok, state: ok ? "HEALTHY" : "NOT_READY" });
    }
    catch {
        return measured({ code: "HEALTH_UNREACHABLE" });
    }
}
export async function collectHealthFamilies(fetchImpl = globalThis.fetch) {
    const families = Object.fromEntries(await Promise.all(SOURCES.map(async (source) => [source.id, await observe(source, fetchImpl)])));
    const hermex = families.hermex;
    // Preserve the legacy Hermes Desktop liveness/version contract at /api/health.
    // A failure of an independent family must not invalidate a healthy Hermex.
    return {
        ok: hermex.ok,
        version: hermex.version ?? null,
        displayVersion: hermex.displayVersion ?? null,
        commit: hermex.commit ?? null,
        auth_required: hermex.auth_required ?? true,
        schema: "centraldark.health-families.v1",
        observedAt: new Date().toISOString(),
        aggregateStatus: Object.values(families).every(f => f.ok) ? "MEASURED_HEALTHY" : "PARTIAL",
        proof: "HTTP_LIVENESS_ONLY",
        families,
    };
}
// Coalesce concurrent reads; no polling loop, persistent state, or stale green.
let inFlight;
export async function healthFamilies(_req, res) {
    res.setHeader("Cache-Control", "no-store");
    if (!inFlight)
        inFlight = collectHealthFamilies().finally(() => { inFlight = undefined; });
    const body = await inFlight;
    return res.status(body.ok ? 200 : 503).json(body);
}
//# sourceMappingURL=health-families.js.map