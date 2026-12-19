// #OBSERVACOES# @owner: MCP deploy | @doc_ref: README.md
// @last_updated: 2026-12-19T00:45:16Z | @implementado: teste isolado dos gates de fileset.
// @pendente: promoção e rollback integrados em bancada isolada.
import {test} from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {spawnSync} from "node:child_process";
import {fileURLToPath} from "node:url";
import {__centraldarkCapabilityTest as contract} from "../src/tools/deploy/centraldark-capabilities.js";

const script=readFileSync(new URL("../../../../scripts/vps/main-pinned-microdeploy.sh",import.meta.url),"utf8");
const prefix=script.split("# Os paths da API continuam relativos ao Core.")[0];
const root=fileURLToPath(new URL("../../../../..",import.meta.url));
function gate(files,sha=contract.GATEWAY_GROUP_SHA) {
  const args=["-s","--","--owner","mcp","--source",sha,"--dry-run",...files.flatMap(x=>["--file",x])];
  return spawnSync("bash",args,{input:prefix+"\necho GROUP_GATE_PASS\nexit 0\n",encoding:"utf8",
    env:{...process.env,CENTRALDARK_REPO:root}});
}
test("executor aceita grupo exato e recusa grupo incompleto, arquivos extras e SHA divergente",()=>{
  const files=[...contract.GATEWAY_FILES];
  const good=gate(files);
  assert.equal(good.status,0,good.stdout+good.stderr);
  assert.match(good.stdout,/GROUP_GATE_PASS/);
  for(const [f,sha] of [
    [files.slice(1),contract.GATEWAY_GROUP_SHA],
    [[...files.slice(1),"apps/modulos/mcp/dist/other.js"],contract.GATEWAY_GROUP_SHA],
    [[...files.slice(1),files[1]],contract.GATEWAY_GROUP_SHA],
    [files,"a".repeat(40)],
  ]) assert.notEqual(gate(f,sha).status,0);
});
