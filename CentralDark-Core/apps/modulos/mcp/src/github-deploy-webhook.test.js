import test from "node:test";
import assert from "node:assert/strict";
import crypto from "node:crypto";
const { githubDeployWebhook, runCanonicalSync } = await import(process.env.CENTRALDARK_WEBHOOK_TEST_TARGET === "dist" ? "../dist/github-deploy-webhook.js" : "./github-deploy-webhook.js");

function response() {
  return { statusCode: 200, body: null, status(code) { this.statusCode = code; return this; }, json(body) { this.body = body; return this; } };
}
function request(body, signature, event = "ping") {
  return { rawBody: Buffer.from(body), get(name) { return name === "x-hub-signature-256" ? signature : event; } };
}

test("rejects missing or invalid GitHub signature", () => {
  process.env.GITHUB_WEBHOOK_SECRET = "test-secret";
  const res = response();
  githubDeployWebhook(request("{}", "sha256=bad"), res);
  assert.equal(res.statusCode, 401);
  assert.equal(res.body.error, "INVALID_SIGNATURE");
});

test("accepts signed ping without mutating the repository", () => {
  process.env.GITHUB_WEBHOOK_SECRET = "test-secret";
  const body = JSON.stringify({ repository: { id: 1278858303, full_name: "ServerVpss/CentralDark" } });
  const signature = `sha256=${crypto.createHmac("sha256", "test-secret").update(body).digest("hex")}`;
  const res = response();
  githubDeployWebhook(request(body, signature), res);
  assert.equal(res.statusCode, 200);
  assert.deepEqual(res.body, { ok: true, event: "ping" });
});


const canonical = { id: 1278858303, full_name: "ServerVpss/CentralDark" };
const commander = { id: 1457251194, full_name: "ServerVpss/CentralDarkDesktopCommanderMCP" };
const main = { ref: "refs/heads/main", after: "a".repeat(40) };
function signedRequest(payload, key, event = "ping") {
  const body = JSON.stringify(payload);
  return request(body, "sha256=" + crypto.createHmac("sha256", key).update(body).digest("hex"), event);
}
function assertReply(req, code, error) {
  const res = response();
  githubDeployWebhook(req, res);
  assert.equal(res.statusCode, code);
  if (error) assert.equal(res.body.error || res.body.action, error);
}
test("accepts the Commander ping only under its own credential", () => {
  assertReply(signedRequest({ repository: commander }, "test-commander-secret"), 200);
});
test("rejects signatures from the wrong repository", () => {
  assertReply(signedRequest({ repository: commander }, "test-secret"), 403, "REPOSITORY_MISMATCH");
  assertReply(signedRequest({ repository: canonical }, "test-commander-secret"), 403, "REPOSITORY_MISMATCH");
});
test("requires repository id and full_name together", () => {
  assertReply(signedRequest({ repository: { ...commander, id: 1 } }, "test-commander-secret"), 403, "REPOSITORY_MISMATCH");
  assertReply(signedRequest({ repository: { ...commander, full_name: "Other/Repo" } }, "test-commander-secret"), 403, "REPOSITORY_MISMATCH");
  assertReply(signedRequest({}, "test-commander-secret"), 403, "REPOSITORY_MISMATCH");
});
test("requires raw body and valid HMAC", () => {
  assertReply({ get: () => undefined }, 400, "RAW_BODY_REQUIRED");
  assertReply(request("{}", undefined), 401, "INVALID_SIGNATURE");
  const req = signedRequest({ repository: commander, ...main }, "test-commander-secret", "push");
  req.rawBody = Buffer.from(JSON.stringify({ repository: commander, ...main, ref: "refs/heads/other" }));
  assertReply(req, 401, "INVALID_SIGNATURE");
});
test("refuses Commander main until selective dispatch is available", () => {
  assertReply(signedRequest({ repository: commander, ...main }, "test-commander-secret", "push"), 503, "COMMANDER_DISPATCH_PENDING");
});
test("ignores other branches and deletion events", () => {
  assertReply(signedRequest({ repository: commander, ...main, ref: "refs/heads/feature" }, "test-commander-secret", "push"), 202, "ignored_branch");
  assertReply(signedRequest({ repository: canonical, ...main, ref: "refs/heads/feature" }, "test-secret", "push"), 202, "ignored_branch");
  assertReply(signedRequest({ repository: commander, ...main, deleted: true, after: "0".repeat(40) }, "test-commander-secret", "push"), 202, "ignored_branch");
});
test("rejects invalid target SHA without calling sync", () => {
  for (const after of ["bad", "0".repeat(40)]) {
    assertReply(signedRequest({ repository: commander, ...main, after }, "test-commander-secret", "push"), 400, "INVALID_AFTER_SHA");
  }
});
test("ignores other signed events", () => {
  assertReply(signedRequest({ repository: commander }, "test-commander-secret", "issues"), 202, "ignored");
});
test("rejects shared or absent Commander credentials", () => {
  const saved = process.env.CENTRALDARK_COMMANDER_WEBHOOK_HMAC;
  try {
    process.env.CENTRALDARK_COMMANDER_WEBHOOK_HMAC = "test-secret";
    assertReply(signedRequest({ repository: commander }, "test-secret"), 401, "INVALID_SIGNATURE");
    process.env.CENTRALDARK_COMMANDER_WEBHOOK_HMAC = "";
    assertReply(signedRequest({ repository: commander }, "test-commander-secret"), 401, "INVALID_SIGNATURE");
  } finally {
    process.env.CENTRALDARK_COMMANDER_WEBHOOK_HMAC = saved;
  }
});


test("binds sync command to the exact event SHA and requires exact receipt", async () => {
  const sha = "a".repeat(40);
  const expected = "CHECKOUT_SYNC_PASS sha=" + sha + " runtime_deploy=UNKNOWN";
  const good = async (command, args, options) => {
    assert.equal(command, "bash");
    assert.deepEqual(args.slice(1), ["--target-sha", sha]);
    assert.match(args[0], /auto-sync-main\.sh$/);
    assert.equal(options.env.REPO_DIR, options.cwd);
    return { stdout: expected + "\n", stderr: "" };
  };
  await runCanonicalSync(sha, good);
  await assert.rejects(runCanonicalSync(sha, async () => ({ stdout: "CHECKOUT_SYNC_PASS sha=" + "b".repeat(40) + " runtime_deploy=UNKNOWN" })), /CHECKOUT_RECEIPT_MISSING/);
  await assert.rejects(runCanonicalSync(sha, async () => ({ stdout: "" })), /CHECKOUT_RECEIPT_MISSING/);
  await assert.rejects(runCanonicalSync(sha, async () => { throw new Error("fixture-lock-busy"); }), /fixture-lock-busy/);
});
test("rejects a non-string event SHA even if it stringifies to a valid hash", () => {
  assertReply(signedRequest({ repository: canonical, ...main, after: [main.after] }, "test-secret", "push"), 400, "INVALID_AFTER_SHA");
});
