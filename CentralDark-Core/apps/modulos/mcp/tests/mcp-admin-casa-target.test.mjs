import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";
import vm from "node:vm";

const here = path.dirname(fileURLToPath(import.meta.url));
const mcpRoot = process.env.CASA_MCP_ROOT ?? path.resolve(here, "..");
const files = [
  {
    label: "src",
    path: process.env.CASA_SOURCE_PATH ?? path.join(mcpRoot, "src/tools/core/mcp-admin.js"),
  },
  {
    label: "dist",
    path: process.env.CASA_DIST_PATH ?? path.join(mcpRoot, "dist/tools/core/mcp-admin.js"),
  },
];

function targetFunction(file) {
  const source = readFileSync(file.path, "utf8");
  const match = source.match(/function casaCommanderTarget\(\)\s*\{[\s\S]*?\n\}/);
  assert.ok(match, `${file.label}: casaCommanderTarget exists`);
  return match[0];
}

function invoke(fn, configuredUrl) {
  const env = configuredUrl === undefined
    ? {}
    : { CENTRALDARK_CASA_COMMANDER_URL: configuredUrl };
  return vm.runInNewContext(`${fn}\ncasaCommanderTarget()`, {
    URL,
    process: { env },
  });
}

for (const file of files) {
  const fn = targetFunction(file);

  test(`${file.label}: defaults to the current Casa Commander identity`, () => {
    assert.equal(
      invoke(fn),
      "http://segredo-chefe-pc.tail89b909.ts.net:9100",
    );
  });

  test(`${file.label}: accepts only exact Casa targets and existing loopback`, () => {
    for (const [url, expected] of [
      ["http://segredo-chefe-pc.tail89b909.ts.net:9100", "http://segredo-chefe-pc.tail89b909.ts.net:9100"],
      ["http://100.122.246.22:9100", "http://100.122.246.22:9100"],
      ["http://localhost:9101", "http://localhost:9101"],
      ["http://127.0.0.1:9101", "http://127.0.0.1:9101"],
    ]) {
      assert.equal(invoke(fn, url), expected, url);
    }
  });

  test(`${file.label}: rejects stale, arbitrary, and structurally unsafe targets`, () => {
    for (const url of [
      "http://windows-casa.tail6d7aa4.ts.net:9100",
      "http://100.123.93.25:9100",
      "http://evil.example:9100",
      "http://segredo-chefe-pc.tail89b909.ts.net:9090",
      "https://segredo-chefe-pc.tail89b909.ts.net:9100",
      "http://user:pass@segredo-chefe-pc.tail89b909.ts.net:9100",
      "http://segredo-chefe-pc.tail89b909.ts.net:9100/path",
      "http://segredo-chefe-pc.tail89b909.ts.net:9100/?x=1",
      "http://segredo-chefe-pc.tail89b909.ts.net:9100/#x",
      "not-a-url",
    ]) {
      assert.throws(() => invoke(fn, url), undefined, url);
    }
  });
}
