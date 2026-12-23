// Agregador do gate admin já executado por codex-validate.
// Preserva os testes históricos e acrescenta observabilidade Tool Call sem novo workflow.
import './admin-guard-core.test.mjs';
import './admin-administrables.test.mjs';
import './tool-call-observability.test.mjs';
import "./readonly-command.test.mjs";
import "./mcp-readonly-dispatch.test.mjs";

// PR #2319: preserve the dispatcher contract independently of the retired HUB.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const adminDispatcherSource = readFileSync(new URL("../src/tools/core/mcp-admin.js", import.meta.url), "utf8");
test("dispatcher preserves independent authorization and schema/audit contract", () => {
  assert.match(adminDispatcherSource, /ctx\?\.autoMission\s*===\s*true/);
  assert.match(adminDispatcherSource, /INDEPENDENT_APPROVAL_REQUIRED/);
  assert.match(adminDispatcherSource, /parseToolInput\(tool, input\.input\)/);
  assert.match(adminDispatcherSource, /status:\s*"INPUT_INVALIDO"/);
  assert.match(adminDispatcherSource, /inputPayload:\s*parsed\.data/);
  assert.match(adminDispatcherSource, /tool\.handler\(parsed\.data, ctx\)/);
});
