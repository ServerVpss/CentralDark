// Executa mcp-readonly-dispatch.run.mjs em subprocesso: o guard fixa MCP_AUDIT_DIR no import,
// #OBSERVACOES# @owner: MCP dispatcher | @doc_ref: README.md
// @last_updated: 2026-12-19T00:45:16Z | @implementado: inclui recusa do microdeploy para sessão inválida.
// @pendente: prova autenticada do runtime.
// entao o isolamento de auditoria nao pode vazar para os demais testes do agregador.
import test from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

test("dispatcher read-only, procedencia e auditoria semantica (subprocesso isolado)", () => {
  const file = fileURLToPath(new URL("./mcp-readonly-dispatch.run.mjs", import.meta.url));
  const env = { ...process.env };
  delete env.NODE_TEST_CONTEXT;
  const r = spawnSync(process.execPath, ["--test", "--test-reporter=spec", file], { encoding: "utf8", timeout: 120000, env });
  assert.equal(r.status, 0, `${r.stdout}\n${r.stderr}`.slice(-3000));
  // node:test 22 imprime o resumo com "ℹ tests N / pass N / fail N" (sem o '#' que a
  // versao antiga esperava). Valida o resultado REAL do escalao; o comportamento
  // sotestado nao e mascarado, apenas o formato do assert e corrigido.
  assert.match(r.stdout, /^ℹ tests 11\r?$/m);
  assert.match(r.stdout, /^ℹ pass 11\r?$/m);
  assert.match(r.stdout, /^ℹ fail 0\r?$/m);
  assert.match(r.stdout, /^ℹ cancelled 0\r?$/m);
  assert.match(r.stdout, /^ℹ skipped 0\r?$/m);
  assert.match(r.stdout, /^ℹ todo 0\r?$/m);
  assert.match(r.stdout, /ℹ tests 12/);
  assert.match(r.stdout, /ℹ pass 12/);
  assert.match(r.stdout, /ℹ fail 0/);
});
