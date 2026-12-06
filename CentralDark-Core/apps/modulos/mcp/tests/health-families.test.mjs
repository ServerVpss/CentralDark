import assert from "node:assert/strict";
import test from "node:test";
import { collectHealthFamilies } from "../dist/health-families.js";

const good = {
    "http://127.0.0.1:9100/health": { ok: true, service: "mcp-centraldark", version: "0.4.0", toolCount: 164, privateDetail: "must-not-leak" },
    "http://centraldark-hermes-active:9119/api/health": { ok: true, version: "1.2.3", displayVersion: "1.2.3+4", commit: "abc123", auth_required: false },
    "http://centraldark-hermes-active:8643/health": { status: "ok", platform: "hermes-agent", version: "unknown" },
};
function fixture(changes = {}) {
    return async (url, opts) => {
        assert.ok(Object.hasOwn(good, url));
        assert.equal(opts.redirect, "error");
        const value = Object.hasOwn(changes, url) ? changes[url] : good[url];
        if (value instanceof Error) throw value;
        if (value instanceof Response) return value;
        return new Response(JSON.stringify(value), { status: 200 });
    };
}
test("aggregates existing owners and preserves legacy Hermex fields", async () => {
    const r = await collectHealthFamilies(fixture());
    assert.equal(r.ok, true);
    assert.equal(r.version, "1.2.3");
    assert.equal(r.displayVersion, "1.2.3+4");
    assert.equal(r.commit, "abc123");
    assert.equal(r.auth_required, false);
    assert.equal(r.families.mcp.toolCount, 164);
    assert.equal(r.aggregateStatus, "MEASURED_HEALTHY");
    assert.ok(!JSON.stringify(r).includes("must-not-leak"));
});
test("one unavailable family does not turn another family red", async () => {
    const r = await collectHealthFamilies(fixture({ "http://127.0.0.1:9100/health": new Error("offline") }));
    assert.equal(r.ok, true);
    assert.equal(r.families.hermex.state, "HEALTHY");
    assert.equal(r.families.mcp.state, "UNKNOWN");
    assert.equal(r.aggregateStatus, "PARTIAL");
});
test("HTTP 200 HTML and foreign JSON are not health proof", async () => {
    const r = await collectHealthFamilies(fixture({
        "http://127.0.0.1:9100/health": new Response("<html>UI</html>"),
        "http://centraldark-hermes-active:8643/health": { ok: true, status: "ok", platform: "other" },
    }));
    assert.equal(r.families.mcp.code, "HEALTH_INVALID_JSON");
    assert.equal(r.families.hermes_gateway.code, "HEALTH_SERVICE_MISMATCH");
    assert.equal(r.ok, true);
});
test("explicit not-ready response stays separate from unknown", async () => {
    const r = await collectHealthFamilies(fixture({ "http://127.0.0.1:9100/health": { ...good["http://127.0.0.1:9100/health"], ok: false } }));
    assert.equal(r.families.mcp.state, "NOT_READY");
    assert.equal(r.families.hermex.ok, true);
});
test("legacy liveness fails only when its own adapter fails", async () => {
    const r = await collectHealthFamilies(fixture({ "http://centraldark-hermes-active:9119/api/health": new Response("offline", { status: 503 }) }));
    assert.equal(r.ok, false);
    assert.equal(r.auth_required, true);
    assert.equal(r.families.mcp.ok, true);
    assert.equal(r.families.hermex.httpStatus, 503);
});
