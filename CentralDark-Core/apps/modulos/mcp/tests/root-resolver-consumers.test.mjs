import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import path from "node:path";
import test from "node:test";

const { config } = await import("../src/config.js");
const { semanticBridgePath } = await import("../src/tools/cognitivo/semantic.js");
const { config: distConfig } = await import("../dist/config.js");
const { semanticBridgePath: distSemanticBridgePath } = await import("../dist/tools/cognitivo/semantic.js");
const { canonicalSyncRepoPath, canonicalSyncScriptPath } = await import("../src/github-deploy-webhook.js");
const { canonicalSyncRepoPath: distCanonicalSyncRepoPath, canonicalSyncScriptPath: distCanonicalSyncScriptPath } = await import("../dist/github-deploy-webhook.js");

test("o bridge semântico deriva o script do Core validado", () => {
  assert.equal(
    semanticBridgePath(),
    path.join(config.vps.corePath, "infra", "mcp", "semantic_bridge.py"),
  );
});

test("o webhook usa o script canônico do Core e ele existe fisicamente", () => {
  assert.equal(canonicalSyncRepoPath(), config.vps.repoPath);
  assert.equal(
    canonicalSyncScriptPath(),
    path.join(config.vps.corePath, "scripts", "vps", "auto-sync-main.sh"),
  );
  assert.ok(existsSync(canonicalSyncScriptPath()));
});

test("os artefatos dist reutilizam o mesmo resolvedor canônico", () => {
  assert.equal(
    distSemanticBridgePath(),
    path.join(distConfig.vps.corePath, "infra", "mcp", "semantic_bridge.py"),
  );
  assert.equal(distCanonicalSyncRepoPath(), distConfig.vps.repoPath);
  assert.equal(
    distCanonicalSyncScriptPath(),
    path.join(distConfig.vps.corePath, "scripts", "vps", "auto-sync-main.sh"),
  );
  assert.ok(existsSync(distCanonicalSyncScriptPath()));
});

for (const layer of ["src", "dist"]) {
  test(`${layer}: root mcp resolves the actual module package`, async () => {
    const { vpsLazyTools } = await import(`../${layer}/tools/vps/vps-lazy.js`);
    const result = await vpsLazyTools.find(tool => tool.name === "read_file").handler({ root: "mcp", path: "package.json" });
    const payload = JSON.parse(result.content[0].text);
    assert.equal(payload.status, "OK");
    assert.equal(JSON.parse(payload.content).name, "@centraldark/mcp");
  });
}
