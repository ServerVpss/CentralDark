/*
 * #OBSERVACOES# | CENTRALDARK.FLOW.REGISTRY.DOC_SYNC_TESTS
 * @owner: scripts/lupa/diagram-route-gate.test.mjs
 * @doc_ref: docs/CONSCIENCIA/METACOGNICAO-OPERACIONAL.md
 * @last_updated: 2026-12-17T10:55:35.263Z
 * @status: NEGATIVE_AND_POSITIVE_TESTS_ADDED; CI_PENDING
 * @next_cursor: node --test scripts/lupa/diagram-route-gate.test.mjs
 */
import assert from "node:assert/strict";
import test from "node:test";
import {
  detectAddedUnits,
  extractTriggerSymbols,
  validateDiagram,
  validateDiffCoverage,
  validateRegistry,
  validateTriggerCoverage,
} from "./diagram-route-gate.mjs";

function flow(overrides = {}) {
  return {
    id: "flow-a",
    kind: "FUNCTION",
    capability: "CAP",
    boundary: "BOUNDARY",
    source: "apps/x/a.js",
    symbol: "run",
    activation: "CALL",
    from: "A",
    to: "B",
    owner: "apps/x/",
    canonical_route: "route-a",
    status: "ACTIVE_EXISTING_ROUTE",
    evidence_ref: "test",
    ...overrides,
  };
}

test("registro e seta do diagrama formam cobertura mínima", () => {
  const registry = { schema: "centraldark.flow-registry.v1", flows: [flow()] };
  assert.deepEqual(validateRegistry(registry), []);
  assert.deepEqual(
    validateDiagram(registry, "%% CD_FLOW:flow-a\nA -->|CALL| B\n"),
    [],
  );
});

test("rota provada precisa ser reutilizada, não clonada", () => {
  const base = { schema: "centraldark.flow-registry.v1", flows: [flow()] };
  const current = {
    schema: "centraldark.flow-registry.v1",
    flows: [
      flow(),
      flow({
        id: "flow-b",
        symbol: "run2",
        canonical_route: "route-b",
        bootstrap: false,
      }),
    ],
  };
  assert.match(
    validateRegistry(current, base).join("\n"),
    /PROVEN_ROUTE_EXISTS_REUSE_REQUIRED/,
  );
});

test("rota nova sem anterior exige busca e contraprova", () => {
  const base = { schema: "centraldark.flow-registry.v1", flows: [] };
  const current = {
    schema: "centraldark.flow-registry.v1",
    flows: [
      flow({
        capability: "NEW_CAP",
        boundary: "NEW_BOUNDARY",
        bootstrap: false,
      }),
    ],
  };
  assert.match(
    validateRegistry(current, base).join("\n"),
    /NEW_ROUTE_WITHOUT_COUNTERPROOF/,
  );
});

test("função nova precisa existir no registry", () => {
  const units = detectAddedUnits(
    "apps/x/a.js",
    "export function run() {}\n",
  );
  assert.equal(units[0].kind, "FUNCTION");
  assert.deepEqual(validateDiffCoverage({ flows: [flow()] }, units), []);
});

test("botão novo exige data-cd-flow explícito", () => {
  const units = detectAddedUnits(
    "apps/x/ui.tsx",
    "<button onClick={go}>Vai</button>",
  );
  assert.match(
    validateDiffCoverage({ flows: [] }, units).join("\n"),
    /BUTTON_FLOW_ID_MISSING/,
  );
});

test("gatilho do owner precisa aparecer no registro", () => {
  const triggerText =
    'human_triggers:\n' +
    '  - id: ACORDAR\n' +
    '    token: "#ACORDAR"\n' +
    '    owner: "LEIA-ME-IA.md"\n';

  const registry = {
    schema: "centraldark.flow-registry.v1",
    flows: [
      flow({
        id: "trigger.human.ACORDAR",
        kind: "TRIGGER",
        capability: "TRIGGER:ACORDAR",
        boundary: "trigger-fabric",
        source:
          "docs/ARQUITETURA/CENTRALDARK-TRIGGER-FABRIC/TRIGGERS.yml",
        symbol: "ACORDAR",
        activation: "#ACORDAR",
        canonical_route: "LEIA-ME-IA.md",
      }),
    ],
  };

  assert.deepEqual(
    extractTriggerSymbols(triggerText).map((item) => item.symbol),
    ["ACORDAR"],
  );
  assert.deepEqual(validateTriggerCoverage(registry, triggerText), []);
});

// ---------------------------------------------------------------------------
// 🪬 TRAVA MERMAID — teste negativo com o ERRO REAL do commit bb60b2d
// ---------------------------------------------------------------------------
import {
  applyMermaidAuthorization,
  authorizedMermaidItems,
  compareMermaid,
  parseMermaid,
} from "./diagram-route-gate.mjs";

const MAPA = "docs/CONSCIENCIA/MAPA-DO-CEREBRO.md";

// Desenho aprovado pelo CHEFE (2a6a74a), byte a byte.
const ANTES_2A6A74A = [
  "```mermaid",
  "flowchart TB",
  '    IS["👑 CentralDark — Instinto Superior<br/>Autoridade única"]',
  '    OS["CentralDark Bridge · One Shot<br/>Um programa Windows + Tray no mesmo processo"]',
  "",
  '    subgraph CAMADA[" "]',
  "        direction LR",
  '        HUD["HUD + Obsidian<br/>Interface, logs, Grafo Vivo, conhecimento"]',
  '        CASA["Casa / Sensores<br/>Screenpipe, Tailscale, SSH, estado local"]',
  "        HUD <--> CASA",
  "    end",
  "",
  '    SERV["MCP CentralDark · Hermes · VPS · Supabase<br/>Rotas existentes de serviços, execução e dados"]',
  '    GIT["GitHub ServerVpss/CentralDark@main<br/>Código canônico, histórico e cadeados de contraprova"]',
  "",
  "    IS --> OS",
  "    OS <--> HUD",
  "    OS <--> CASA",
  "    HUD <--> SERV",
  "    CASA <--> SERV",
  "    SERV <--> GIT",
  "```",
].join("\n");

// O que o agente promoveu em bb60b2d: reestruturou em vez de adaptar.
const DEPOIS_BB60B2D = [
  "```mermaid",
  "flowchart TB",
  '    CHEFE["👑 CHEFE<br/>Intenção e autoridade"]',
  '    IS["🪬 CentralDark — Instinto Superior<br/>ÚNICA entrada e aplicativo visível"]',
  '    TRAY["Capacidade absorvida do One Shot<br/>Janela única ⇄ Tray ⇄ Restaurar<br/>MESMO PROCESSO"]',
  "",
  '    subgraph CAMADA[" "]',
  "        direction LR",
  '        HUD["HUD + Obsidian<br/>Interface, logs, Grafo Vivo, conhecimento"]',
  '        CASA["Casa / Sensores<br/>Screenpipe, Tailscale, SSH, estado local"]',
  "        HUD <--> CASA",
  "    end",
  "",
  '    SERV["MCP CentralDark · Hermes · VPS · Supabase<br/>Rotas existentes de serviços, execução e dados"]',
  '    GIT["GitHub ServerVpss/CentralDark@main<br/>Código canônico, histórico e cadeados de contraprova"]',
  "",
  "    CHEFE --> IS",
  "    IS --> TRAY",
  "    IS <--> HUD",
  "    IS <--> CASA",
  "    HUD <--> SERV",
  "    CASA <--> SERV",
  "    SERV <--> GIT",
  "```",
].join("\n");

test("parser lê nós, rótulos, subgraph e setas bidirecionais", () => {
  const g = parseMermaid(ANTES_2A6A74A.replace(/```\w*/g, ""));
  assert.ok(g.nodes.has("OS"));
  assert.ok(g.subgraphs.has("CAMADA"));
  assert.ok(g.edges.has("IS-->OS"));
  assert.ok(g.edges.has("OS<-->HUD"));
  assert.equal(g.nodes.get("IS"), "👑 CentralDark — Instinto Superior<br/>Autoridade única");
});

test("NEGATIVO: o erro real de bb60b2d é BLOQUEADO", () => {
  const errors = compareMermaid(MAPA, ANTES_2A6A74A, DEPOIS_BB60B2D);
  assert.deepEqual(errors.sort(), [
    `MERMAID_EDGE_REMOVED:${MAPA}:IS-->OS`,
    `MERMAID_EDGE_REMOVED:${MAPA}:OS<-->CASA`,
    `MERMAID_EDGE_REMOVED:${MAPA}:OS<-->HUD`,
    `MERMAID_NODE_LABEL_CHANGED:${MAPA}:IS`,
    `MERMAID_NODE_REMOVED:${MAPA}:OS`,
  ].sort());
});

test("POSITIVO: adaptar o MESMO desenho só somando nó/seta passa", () => {
  const adaptado = ANTES_2A6A74A.replace(
    "    IS --> OS",
    '    CHEFE["👑 CHEFE"]\n    CHEFE --> IS\n    IS --> OS',
  );
  assert.deepEqual(compareMermaid(MAPA, ANTES_2A6A74A, adaptado), []);
});

test("mudar só espaços ou tamanho da seta não é perda", () => {
  const ruido = ANTES_2A6A74A.replace("    IS --> OS", "IS ---> OS").replace("OS <--> HUD", "OS   <--->   HUD");
  assert.deepEqual(compareMermaid(MAPA, ANTES_2A6A74A, ruido), []);
});

test("trocar a direção da seta é perda de seta", () => {
  const virado = ANTES_2A6A74A.replace("    IS --> OS", "    OS --> IS");
  assert.deepEqual(compareMermaid(MAPA, ANTES_2A6A74A, virado), [
    `MERMAID_EDGE_REMOVED:${MAPA}:IS-->OS`,
  ]);
});

test("apagar arquivo com Mermaid é bloqueado", () => {
  assert.deepEqual(compareMermaid(MAPA, ANTES_2A6A74A, null), [
    `MERMAID_FILE_REMOVED:${MAPA}`,
  ]);
});

test("liberação é item a item: o que não foi declarado continua bloqueado", () => {
  const errors = compareMermaid(MAPA, ANTES_2A6A74A, DEPOIS_BB60B2D);
  const msg = [
    "docs(mapa): remove OS",
    "",
    `Mermaid-Autorizado: MERMAID_NODE_REMOVED:${MAPA}:OS`,
    "Mermaid-Autorizado: MERMAID_*",
  ].join("\n");
  const left = applyMermaidAuthorization(errors, { authorizedItems: authorizedMermaidItems(msg) });
  assert.equal(left.length, 4);
  assert.ok(!left.includes(`MERMAID_NODE_REMOVED:${MAPA}:OS`));
});

test("label 👑 PERMITO-SEGREDO (autoridade humana) libera o delta", () => {
  const errors = compareMermaid(MAPA, ANTES_2A6A74A, DEPOIS_BB60B2D);
  assert.deepEqual(applyMermaidAuthorization(errors, { humanApproved: true }), []);
});

/* #OBSERVACOES# | Protecao de sincronismo codigo↔documento. */
test("codigo tocado exige rastro inline e documento atualizado no mesmo delta", () => {
  const code = "apps/instinto-superior/src/feature.ts";
  const doc = "docs/CONSCIENCIA/METACOGNICAO-OPERACIONAL.md";
  const stamp = "2026-10-16T10:00:00.000Z";
  const source = `// #OBSERVACOES# 
// @owner: ${code}
// @doc_ref: ${doc}
// @last_updated: ${stamp}
export const label = "novo";`;
  const docText = `<!-- #OBSERVACOES# 
@last_updated: ${stamp}
@code_ref: ${code}
-->
Documentacao real atualizada.`;
  const lookup = {
    head: { [code]: source, [doc]: docText },
    base: { [code]: 'export const label = "antigo";', [doc]: "" }
  };
  const changes = [{ status: "M", path: code }, { status: "M", path: doc }];
  const readAt = (ref, file) => lookup[ref][file] ?? null;
  assert.deepEqual(validateDiffCoverage({ flows: [] }, [], { changes, readAt }), []);
  assert.match(validateDiffCoverage({ flows: [] }, [], {
    changes: changes.slice(0, 1), readAt
  }).join("\n"), /CODE_DOC_NOT_UPDATED_IN_SAME_DIFF/);
  assert.match(validateDiffCoverage({ flows: [] }, [], {
    changes, readAt: (ref, file) => ref === "head" && file === code
      ? "export const label = 'untracked';" : readAt(ref, file)
  }).join("\n"), /CODE_TRACE_MISSING/);
});

test("alteracao exige timestamp NOVO em codigo e doc + mudanca material no documento", () => {
  const code = "apps/ui/index.css", doc = "docs/ui.md";
  const oldStamp = "2026-10-15T10:00:00.000Z";
  const header = (date) => `/* #OBSERVACOES# @owner: ${code} @doc_ref: ${doc} @last_updated: ${date} */\nbody { color: red; }`;
  const docs = (date, text) => `<!-- #OBSERVACOES# @last_updated: ${date} @code_ref: ${code} -->\n${text}`;
  const readAt = (ref, path) => {
    if (path === code) return header(oldStamp);
    if (path === doc) return docs(oldStamp, ref === "head" ? "Mudou o texto" : "Texto antigo");
  };
  const errors = validateDiffCoverage({ flows: [] }, [], {
    changes: [{ status: "M", path: code }, { status: "M", path: doc }], readAt
  });
  assert.match(errors.join("\n"), /CODE_TIMESTAMP_NOT_UPDATED/);
  assert.match(errors.join("\n"), /DOC_TIMESTAMP_NOT_UPDATED/);
});

test("JSON exige rastro no documento, sem inserir comentarios invalidos no JSON", () => {
  const source = "apps/x/config.json", doc = "docs/config.md";
  const newDate = "2026-10-16T10:00:00.000Z";
  const changes = [{ status: "M", path: source }, { status: "M", path: doc }];
  const readAt = (ref, path) => path === source ? '{"enabled":true}' :
    ref === "head" ? `<!-- @code_ref: ${source} @last_updated: ${newDate} -->\nConfig nova` :
    "<!-- @code_ref: apps/x/config.json @last_updated: 2026-10-15T10:00:00.000Z -->\nConfig velha";
  assert.deepEqual(validateDiffCoverage({ flows: [] }, [], { changes, readAt }), []);
});

test("exclusao de codigo exige documentacao de remocao com data nova e mudanca real", () => {
  const source = "scripts/removido.py", doc = "docs/remocao.md";
  const oldText = "<!-- @last_updated: 2026-10-15T10:00:00.000Z @code_ref: scripts/removido.py -->\nAntigo";
  const currentText = "<!-- @last_updated: 2026-10-16T10:00:00.000Z @code_ref: scripts/removido.py @removed: true -->\nRemovido, destino documentado";
  const changes = [{ status: "D", path: source }, { status: "M", path: doc }];
  const readAt = (ref, path) => path === source
    ? (ref === "head" ? null : "print('old')")
    : (ref === "head" ? currentText : oldText);
  assert.deepEqual(validateDiffCoverage({ flows: [] }, [], { changes, readAt }), []);
  const stale = validateDiffCoverage({ flows: [] }, [], {
    changes, readAt: (ref, path) => path === doc && ref === "head" ? oldText + " @removed: true" : readAt(ref, path),
  });
  assert.match(stale.join("\n"), /CODE_DELETED_WITHOUT_DOC_TRACE/);
});

test("skill atualiza documentacao do proprio owner, sem criar doc paralelo", () => {
  const source = ".agents/skills/demo/scripts/main.py";
  const doc = ".agents/skills/demo/SKILL.md";
  const now = "2026-10-16T10:00:00.000Z";
  const head = `# #OBSERVACOES#
# @owner: ${source}
# @doc_ref: ${doc}
# @last_updated: ${now}
print("ola")`;
  const updatedDoc = `<!-- @last_updated: ${now} @code_ref: ${source} -->\nComportamento mudou.`;
  const changes = [{ status: "M", path: source }, { status: "M", path: doc }];
  const readAt = (ref, path) => path === source ? (ref === "head" ? head : "print('old')") :
    ref === "head" ? updatedDoc : "<!-- @last_updated: 2026-10-15T10:00:00.000Z -->\nAntigo";
  assert.deepEqual(validateDiffCoverage({ flows: [] }, [], { changes, readAt }), []);
});

test("workflow owner README is canonical but arbitrary dot-directory docs are not", () => {
  const code = ".github/workflows/ci.yaml";
  const stamp = "2026-12-13T06:10:00.000Z";
  function verify(doc) {
    const head = ["# #OBSERVACOES#", "# @owner: " + code, "# @doc_ref: " + doc, "# @last_updated: " + stamp, "name: CI"].join("\n");
    const document = "<!-- @last_updated: " + stamp + " @code_ref: " + code + " -->\nPreserve native x64 CI routes.";
    const changes = [{status: "M", path: code}, {status: "M", path: doc}];
    const readAt = (ref, file) => ref === "base" ? "old" : file === code ? head : document;
    return validateDiffCoverage({flows: []}, [], {changes, readAt});
  }
  assert.deepEqual(verify(".github/workflows/README.md"), []);
  assert.match(verify(".other/README.md").join("\n"), /CODE_DOC_REF_MISSING/);
});


test("workflow classifica evento on e job pela secao real, inclusive diff parcial", () => {
  const source = ".github/workflows/test.yml";
  const full = "name: Test\non:\n  push:\n    branches: [main]\n  workflow_dispatch:\npermissions:\n  contents: read\njobs:\n  preflight:\n    runs-on: ubuntu-24.04\n";
  const units = detectAddedUnits(source, full, full);
  assert.deepEqual(units.map((u) => [u.kind,u.symbol]), [["WORKFLOW","Test"],["TRIGGER","push"],["TRIGGER","workflow_dispatch"],["JOB","preflight"]]);
  assert.deepEqual(detectAddedUnits(source, "  push:\n  preflight:\n", full).map((u) => [u.kind,u.symbol]), [["TRIGGER","push"],["JOB","preflight"]]);
  assert.ok(detectAddedUnits(source,"  preflight:",null).some((u)=>u.symbol==="UNKNOWN_WORKFLOW_SOURCE"));
});

test("normalizacao CRLF exata exige recibo documental atual e nao inventa codigo novo", () => {
  const source = "apps/legacy/ui.jsx", doc = ".github/workflows/README.md";
  const prior = "function go() {\r\n  return 1;\r\n}\r\n";
  const next = prior.replaceAll("\r\n", "\n");
  const oldDoc = "<!-- #OBSERVACOES#\n@last_updated: 2026-12-13T00:00:00.000Z\n-->\nBefore";
  const receipt = "<!-- #OBSERVACOES#\n@last_updated: 2026-12-17T00:00:00.000Z\n@code_ref: " + source + "\n@eol_normalization: " + source + "\n-->\nNormalized CRLF; no semantic delta.";
  const changes=[{status:"M",path:source},{status:"M",path:doc}];
  const validate=(head=next,document=receipt,entries=changes)=>validateDiffCoverage({flows:[]},[],{changes:entries,readAt:(ref,path)=>path===source?(ref==="base"?prior:head):(ref==="base"?oldDoc:document)});
  assert.deepEqual(validate(),[]);
  assert.ok(validate(next,receipt,changes.slice(0,1)).includes("EOL_NORMALIZATION_WITHOUT_DOC_TRACE:"+source));
  assert.ok(validate(next,receipt.replace("@eol_normalization:","@unrelated:")).includes("EOL_NORMALIZATION_WITHOUT_DOC_TRACE:"+source));
  assert.ok(validate(next,receipt.replace("2026-12-17T","2026-12-13T")).includes("EOL_NORMALIZATION_WITHOUT_DOC_TRACE:"+source));
  assert.ok(validate(next.replace("return 1","return 2")).includes("CODE_TRACE_MISSING:"+source));
  assert.ok(validate(prior+"// material\r\n").includes("CODE_TRACE_MISSING:"+source));
});
