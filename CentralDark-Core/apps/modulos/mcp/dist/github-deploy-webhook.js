import crypto from "node:crypto";
import path from "node:path";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { config } from "./config.js";
const execFileAsync = promisify(execFile);
let running = false;
function secret() {
    return String(process.env.GITHUB_WEBHOOK_SECRET || process.env.CENTRALDARK_WEBHOOK_HMAC || "").trim();
}
function commanderSecret() {
    return String(process.env.CENTRALDARK_COMMANDER_WEBHOOK_HMAC || "").trim();
}
function validSignature(rawBody, header, configured) {
    if (!configured || typeof header !== "string" || !header.startsWith("sha256="))
        return false;
    const expected = `sha256=${crypto.createHmac("sha256", configured).update(rawBody).digest("hex")}`;
    const actual = Buffer.from(header);
    const wanted = Buffer.from(expected);
    return actual.length === wanted.length && crypto.timingSafeEqual(actual, wanted);
}
function log(message) {
    process.stdout.write(`[deploy-webhook] ${message}\n`);
}
export function canonicalSyncRepoPath() {
    return config.vps.repoPath;
}
export function canonicalSyncScriptPath() {
    return path.join(config.vps.corePath, "scripts", "vps", "auto-sync-main.sh");
}
export async function runCanonicalSync(targetSha, run = execFileAsync) {
    const repo = canonicalSyncRepoPath();
    const script = canonicalSyncScriptPath();
    const { stdout } = await run("bash", [script, "--target-sha", targetSha], {
        cwd: repo,
        env: { ...process.env, REPO_DIR: repo, BRANCH: "main" },
        maxBuffer: 4 * 1024 * 1024,
    });
    const receipt = "CHECKOUT_SYNC_PASS sha=" + targetSha + " runtime_deploy=UNKNOWN";
    if (!stdout.split(/\r?\n/).includes(receipt))
        throw new Error("CHECKOUT_RECEIPT_MISSING");
}
export function githubDeployWebhook(req, res) {
    const rawBody = Buffer.isBuffer(req.rawBody) ? req.rawBody : null;
    if (!rawBody)
        return res.status(400).json({ ok: false, error: "RAW_BODY_REQUIRED" });
    const header = req.get("x-hub-signature-256");
    const canonical = validSignature(rawBody, header, secret());
    const commander = validSignature(rawBody, header, commanderSecret());
    // A credential must identify exactly one origin; no cross-repository fallback.
    if (canonical === commander) {
        log("signature rejected");
        return res.status(401).json({ ok: false, error: "INVALID_SIGNATURE" });
    }
    const event = String(req.get("x-github-event") || "");
    let payload;
    try {
        payload = JSON.parse(rawBody.toString("utf8"));
    }
    catch {
        return res.status(400).json({ ok: false, error: "INVALID_JSON" });
    }
    const expectedRepo = commander
        ? { id: 1457251194, full_name: "ServerVpss/CentralDarkDesktopCommanderMCP" }
        : { id: 1278858303, full_name: "ServerVpss/CentralDark" };
    if (payload?.repository?.id !== expectedRepo.id || payload?.repository?.full_name !== expectedRepo.full_name) {
        return res.status(403).json({ ok: false, error: "REPOSITORY_MISMATCH" });
    }
    if (event === "ping")
        return res.status(200).json({ ok: true, event: "ping" });
    if (event !== "push")
        return res.status(202).json({ ok: true, event, action: "ignored" });
    if (payload?.ref !== "refs/heads/main" || payload?.deleted === true) {
        return res.status(202).json({ ok: true, event, action: "ignored_branch", ref: payload?.ref || null });
    }
    if (typeof payload?.after !== "string" || !/^[0-9a-f]{40}$/i.test(payload.after) || /^0{40}$/.test(payload.after)) {
        return res.status(400).json({ ok: false, error: "INVALID_AFTER_SHA" });
    }
    // Commander ingress is prepared independently of the promotion dispatcher.
    // Never send Commander events to the monorepo sync script.
    if (commander)
        return res.status(503).json({ ok: false, error: "COMMANDER_DISPATCH_PENDING" });
    if (running)
        return res.status(503).json({ ok: false, error: "SYNC_BUSY_RETRY" });
    running = true;
    const targetSha = payload.after.toLowerCase();
    res.status(202).json({ ok: true, event, action: "accepted", targetSha });
    void runCanonicalSync(targetSha)
        .then(() => log("checkout PASS sha=" + targetSha + " runtime_deploy=UNKNOWN"))
        .catch(() => log("checkout BLOCKED sha=" + targetSha + " runtime_deploy=UNKNOWN"))
        .finally(() => { running = false; });
}
export function githubDeployHealth(_req, res) {
    res.json({
        ok: true,
        service: "centraldark-api-deploy-route",
        route: "/webhook",
        canonicalOwner: "scripts/vps/auto-sync-main.sh",
        signature: secret() ? "configured" : "missing",
        commanderSignature: commanderSecret() ? "configured" : "missing",
        running,
    });
}
//# sourceMappingURL=github-deploy-webhook.js.map