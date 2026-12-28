// admin-guard.js — módulo canônico de auditoria + reconciliação para tools destrutivas.
// Uso: importado pelo dispatcher `mcp_admin_call` (tools/core/mcp-admin.js) e pelos testes.
//
// Autolupa aplicada:
// - Baseline canônico único: CANONICAL_DESTRUCTIVE_TOOLS (nenhuma duplicação em teste/dispatcher).
// - Reconciliação com expectativa REAL passada pelo dispatcher (não mais falso verde).
// - Startup snapshot registra lista ordenada + verifyChain + version + fail marcado observável.
// - Mutex intra-processo (promise chain) só na escrita de auditoria. Sem lock global, sem daemon.
// - Append real com O_APPEND (fd.appendFile) e chain head atômico via temp+rename.
// - executionStatus distinto de decision: `authorized` só significa liberado, não executado.
// - Fail-closed: falha de auditoria bloqueia SÓ a destrutiva atual.
import fs from "node:fs";
import fsp from "node:fs/promises";
import path from "node:path";
import os from "node:os";
import { createHash, randomUUID } from "node:crypto";
import { fileURLToPath } from "node:url";
const AUDIT_DIR = process.env.MCP_AUDIT_DIR || "<caminho-vps>";
const CHAIN_STATE = process.env.MCP_ADMIN_CHAIN_STATE
    || path.join(AUDIT_DIR, ".mcp-admin-chain.json");
const STARTUP_LOCK = process.env.MCP_ADMIN_STARTUP_LOCK
    || path.join(AUDIT_DIR, ".mcp-admin-startup.json");
const HOSTNAME = os.hostname();
const PID = process.pid;
// ─────────────────── manifesto aprovado de destrutivas ────────────────────
// MOTIVO  > antes existia aqui uma lista escrita a mao, e o comentario dela
//           confessava a origem: "derivada 1x do runtime real em 2026-07-21,
//           congelada aqui como baseline". Uma foto de um dia virou lei.
//           Quando o dispatcher ganhou grupos novos, o runtime passou a ter
//           mais destrutivas que a lista e o guard bloqueou TODAS por
//           divergencia — inclusive as que sempre foram legitimas.
//           A versao do catalogo tambem era uma string fixa ("v1-2026-07-21")
//           que nao mudava quando o conteudo mudava.
// ONDE    > apps/modulos/mcp/src/lib/admin-guard.js, linhas 26 e 37-50.
// RESOLVE > a lista aprovada mora em manifesto-destrutivas.json, versionado e
//           revisado no PR. Este modulo apenas LE. A versao passa a ser
//           derivada do conteudo, entao qualquer mudanca de lista muda a
//           versao sozinha — sem ninguem lembrar de atualizar numero nenhum.
const MANIFESTO_PATH = process.env.MCP_MANIFESTO_DESTRUTIVAS
    || path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..", "manifesto-destrutivas.json");
function lerManifesto() {
    // Fail-closed no boot: um guard que nao consegue carregar a propria politica
    // NAO deve aceitar trafego. Mas o erro precisa dizer o que houve — um ENOENT
    // ou SyntaxError cru na pilha manda o operador cacar no escuro.
    let bruto;
    try {
        bruto = fs.readFileSync(MANIFESTO_PATH, "utf8");
    }
    catch (erro) {
        throw new Error(`admin-guard: manifesto de destrutivas ilegivel em <variavel-segredo>. `
            + `O servico NAO sobe sem a politica de seguranca. Causa: ${erro?.code ?? erro?.message}`);
    }
    let cru;
    try {
        cru = JSON.parse(bruto);
    }
    catch (erro) {
        throw new Error(`admin-guard: manifesto de destrutivas com JSON invalido em <variavel-segredo>. `
            + `O servico NAO sobe com politica corrompida. Causa: ${erro?.message}`);
    }
    // SO destrutivasAprovadas entra. destrutivasEmRevisao existe no arquivo de
    // proposito, para ficar visivel, mas NAO autoriza nada: essas tools caem em
    // quarentena pontual ate passarem nos gates.
    const entradas = Array.isArray(cru?.destrutivasAprovadas) ? cru.destrutivasAprovadas : [];
    const emRevisao = Array.isArray(cru?.destrutivasEmRevisao) ? cru.destrutivasEmRevisao : [];
    const nomes = [...new Set(entradas.map((e) => e?.nome).filter((n) => typeof n === "string" && n))].sort();
    if (nomes.length !== entradas.length) {
        throw new Error("manifesto-destrutivas.json tem entrada duplicada ou sem nome");
    }
    const cruzadas = nomes.filter((n) => emRevisao.some((e) => e?.nome === n));
    if (cruzadas.length) {
        throw new Error(`manifesto-destrutivas.json: ${cruzadas.join(", ")} esta em aprovadas E em revisao`);
    }
    return { revisadoEm: String(cru?.revisadoEm ?? "sem-data"), nomes, entradas, emRevisao };
}
const MANIFESTO = lerManifesto();
// Subações não alteram a baseline nominal. Todas permanecem bloqueadas salvo
// revisão explícita, nove gates verdadeiros e consumo de aprovação humana para
// a invocação exata por um verificador server-side. O dispatcher não possui hoje
// tal verificador; nenhum token, frase, OAuth ou campo do cliente o substitui.
const SCOPED_GATE_KEYS = Object.freeze([
    "AUTHORIZATION_PROVED", "STATE_BEFORE_CAPTURED", "ACTION_PROVED",
    "RECEIPT_PERSISTED", "COMPENSATION_EXECUTED", "ORIGINAL_STATE_RESTORED",
    "DOUBLE_COMPENSATION_SAFE", "NEGATIVE_TESTS_PASS", "NO_SECRET_LEAK",
]);
const validOperationKey = (v) => typeof v === "string" && /^[a-z][a-z0-9_]{0,63}$/.test(v);
const scopeText = (v) => typeof v === "string" && v.length > 0 && v.length <= 256 && v.trim() === v;
const SHA256_RE = /^[a-f0-9]{64}$/;
const NATIVE_TOOL_RE = /^[A-Za-z0-9_-]{1,64}$/;
const issuedScopedOperations = new WeakMap();
const PREPARE_OPERATION = "prepare_gateway_canary";
function validAdmissionScope(op, siblings) {
    const pending = siblings.find((v) => v.operationKey === "executar_gateway")?.pendingCanary;
    const scope = op.admissionScope;
    return op.effect === "admission_only" && scope && pending &&
        Object.keys(scope).sort().join(",") === "callerActor,identificador,missionId,nativeHumanApprovalRequired,project,providerEffectAllowed,service,source_sha256" &&
        scopeText(scope.missionId) && scope.callerActor === "local-owner" && scope.project === pending.projectName && scope.service === pending.serviceName &&
        scope.source_sha256 === pending.composeDigest && SHA256_RE.test(scope.source_sha256) &&
        scope.identificador === scope.project + ":prepare" &&
        scope.nativeHumanApprovalRequired === true && scope.providerEffectAllowed === false &&
        Array.isArray(op.allowedInvocations) && op.allowedInvocations.length === 0;
}
// A canary grant describes one concrete invocation, not a provider or generic
// role. The production manifest intentionally has no authorized invocations.
function validCanaryInvocation(inv) {
    if (!inv || typeof inv !== "object" || !scopeText(inv.missionId) ||
        !NATIVE_TOOL_RE.test(inv.providerTool || "") || !scopeText(inv.identifier) ||
        !scopeText(inv.procedure) || !scopeText(inv.projectName) || !scopeText(inv.serviceName) ||
        !SHA256_RE.test(inv.argumentDigest || "") || !SHA256_RE.test(inv.schemaDigest || "") ||
        !["create", "cleanup"].includes(inv.phase) || !["project", "service"].includes(inv.resourceKind) ||
        !/^[a-z0-9-]{8,64}$/.test(inv.namespaceNonce || "") ||
        !/^cd-mcp-canary-[a-z0-9-]+$/.test(inv.projectName) || !inv.projectName.includes(inv.namespaceNonce) ||
        !/^proof-[a-z0-9-]+$/.test(inv.serviceName) || !inv.serviceName.includes(inv.namespaceNonce) ||
        !SHA256_RE.test(inv.composeDigest || "") || !scopeText(inv.writerLockId))
        return false;
    const requiredProcedure = inv.resourceKind === "project"
        ? (inv.phase === "create" ? "createProject" : "destroyProject")
        : (inv.phase === "create" ? "createComposeService" : "destroyComposeService");
    if (inv.procedure !== requiredProcedure)
        return false;
    // Only a dedicated canary namespace may use a provider's name-based API.
    // The verifier must attest exclusivity, the creation receipt and fresh exact
    // readback immediately before cleanup; this is not an atomic provider CAS.
    if (inv.phase === "cleanup") {
        if (!scopeText(inv.createReceiptId))
            return false;
        if (inv.cleanupMode === "immutable_id")
            return scopeText(inv.immutableIdField) && scopeText(inv.immutableId);
        return inv.cleanupMode === "exclusive_namespace" &&
            /^[a-z0-9-]{8,64}$/.test(inv.namespaceNonce || "") &&
            inv.projectName.startsWith("cd-mcp-canary-") && inv.projectName.includes(inv.namespaceNonce) &&
            SHA256_RE.test(inv.composeDigest || "") && SHA256_RE.test(inv.dockerIdsDigest || "") &&
            scopeText(inv.writerLockId);
    }
    return true;
}
function validateScopedPolicy(entries) {
    const found = new Set();
    for (const tool of entries) {
        if (tool.subacoes === undefined)
            continue;
        if (!Array.isArray(tool.subacoes) || !scopeText(tool.nome))
            throw new Error("manifesto: subacoes invalidas");
        for (const op of tool.subacoes) {
            if (!op || !validOperationKey(op.operationKey) || op.targetProfile !== "default"
                || !["EM_ENGENHARIA_DE_COMPENSACAO", "APROVADA"].includes(op.estado)
                || !op.gateFinal || Object.keys(op.gateFinal).length !== SCOPED_GATE_KEYS.length
                || !SCOPED_GATE_KEYS.every((k) => typeof op.gateFinal[k] === "boolean"))
                throw new Error("manifesto: politica de subacao invalida");
            const key = JSON.stringify([tool.nome, op.operationKey]);
            if (found.has(key))
                throw new Error("manifesto: subacao duplicada");
            found.add(key);
            if (op.operationKey === PREPARE_OPERATION) {
                if (!validAdmissionScope(op, tool.subacoes))
                    throw new Error("manifesto: escopo de admissao invalido");
                if (op.estado === "APROVADA" && !SCOPED_GATE_KEYS.every((k) => op.gateFinal[k] === true))
                    throw new Error("manifesto: admissao aprovada sem nove gates");
                continue;
            }
            const invocations = op.allowedInvocations ?? [];
            if (!Array.isArray(invocations) || !invocations.every((inv) => validCanaryInvocation(inv) &&
                op.pendingCanary?.projectName === inv.projectName && op.pendingCanary?.serviceName === inv.serviceName &&
                op.pendingCanary?.namespaceNonce === inv.namespaceNonce && op.pendingCanary?.composeDigest === inv.composeDigest &&
                op.pendingCanary?.toolNames?.[inv.phase] === inv.providerTool &&
                op.pendingCanary?.schemas?.[inv.procedure]?.schemaSha256 === inv.schemaDigest) ||
                new Set(invocations.map((inv) => inv.identifier)).size !== invocations.length)
                throw new Error("manifesto: escopo de canario invalido/duplicado");
            if (op.estado === "APROVADA" && !SCOPED_GATE_KEYS.every((k) => op.gateFinal[k] === true))
                throw new Error("manifesto: subacao aprovada sem nove gates");
            if (op.estado === "APROVADA" && invocations.length === 0)
                throw new Error("manifesto: subacao aprovada sem invocacao exata");
        }
    }
}
validateScopedPolicy(MANIFESTO.emRevisao);
// Explicit admission-only policy is independent of effect gates. It allows
// pending native approval records, never the provider invocation itself.
const NATIVE_ADMISSION_TOOL = "hermes_delegar_tarefa";
const NATIVE_ADMISSION_OPERATION = "executar_gateway";
const NATIVE_ADMISSION_CONTRACT = "exact_tool_admission";
const NATIVE_EXECUTION_REQUEST_CONTRACT = "exact_tool_execution";
// This is an operator-provisioned machine ingress, not a human account.
// The launcher marker is root-controlled process environment, never MCP input.
const SERVICE_INGRESS_MARKER = "centraldark-mcp-admin-main-v1";
const SERVICE_INGRESS_ACTOR = "service:centraldark-mcp-admin:main";
const SERVICE_INGRESS_BRANDS = new WeakMap();
export function createTrustedServiceIngress() {
    if (process.platform !== "linux" || process.getuid?.() !== 0 ||
        process.env.CENTRALDARK_SERVICE_INGRESS !== SERVICE_INGRESS_MARKER ||
        !process.argv.includes("--stdio") || !process.argv.includes("--admin"))
        return null;
    const brand = Object.freeze({});
    SERVICE_INGRESS_BRANDS.set(brand, Object.freeze({ actor: SERVICE_INGRESS_ACTOR,
        correlationId: randomUUID(), channel: "main" }));
    return brand;
}
export function trustedServiceIngressIdentity(brand) {
    return SERVICE_INGRESS_BRANDS.get(brand) ?? null;
}
function validateNativeAdmissionPolicy(entries, field, contract) {
    const admissions = entries.filter(t => Object.hasOwn(t, field));
    if (admissions.length > 1)
        throw Error("manifesto: duplicate native admission");
    if (!admissions.length)
        return false;
    const target = admissions[0], policy = target[field];
    if (target.nome !== NATIVE_ADMISSION_TOOL || !policy ||
        Object.keys(policy).sort().join(",") !==
            ("contract,operationKey,providerEffectAllowed,nativeHumanApprovalRequired,targetProfile" +
                (field === "executionRequestPolicy" && Object.hasOwn(policy, "serviceIngress") ? ",serviceIngress" : "")).split(",").sort().join(",") ||
        (Object.hasOwn(policy, "serviceIngress") && policy.serviceIngress !== SERVICE_INGRESS_MARKER) ||
        policy.contract !== contract || policy.operationKey !== NATIVE_ADMISSION_OPERATION ||
        policy.providerEffectAllowed !== false || policy.nativeHumanApprovalRequired !== true ||
        policy.targetProfile !== "default")
        throw Error("manifesto: invalid native admission policy");
    return true;
}
const NATIVE_ADMISSION_ENABLED = validateNativeAdmissionPolicy(MANIFESTO.emRevisao, "admissionPolicy", NATIVE_ADMISSION_CONTRACT);
const NATIVE_EXECUTION_REQUEST_ENABLED = validateNativeAdmissionPolicy(MANIFESTO.emRevisao, "executionRequestPolicy", NATIVE_EXECUTION_REQUEST_CONTRACT);
const SERVICE_EXECUTION_REQUEST_ENABLED = NATIVE_EXECUTION_REQUEST_ENABLED &&
    MANIFESTO.emRevisao.find(t => t.nome === NATIVE_ADMISSION_TOOL)?.executionRequestPolicy?.serviceIngress === SERVICE_INGRESS_MARKER;
function canonicalOperationValue(v) {
    if (v === null || typeof v === "string" || typeof v === "boolean")
        return v;
    if (typeof v === "number" && Number.isFinite(v))
        return v;
    if (Array.isArray(v))
        return v.map(canonicalOperationValue);
    if (v && typeof v === "object" && [Object.prototype, null].includes(Object.getPrototypeOf(v))) {
        return Object.fromEntries(Object.keys(v).sort().map((k) => [k, canonicalOperationValue(v[k])]));
    }
    throw new Error("invalid operation payload");
}
function operationDigest(input) {
    return createHash("sha256").update(JSON.stringify(canonicalOperationValue(input))).digest("hex");
}
// This contract is intentionally not called from the client. The verifier must
// atomically consume a native human approval; an arbitrary bearer is not proof.
// A missing verifier or malformed evidence never escapes the quarantine.
async function evaluateNativeAdmission({ toolName, operationKey, inputPayload, actor, correlationId, authenticatedSession, verifyNativeAdmission, technicalConfirmation, executionRequest = false }) {
    const denied = status => ({ allow: false, status });
    if (!authenticatedSession || technicalConfirmation?.decision !== "released" ||
        !scopeText(actor) || !scopeText(correlationId))
        return denied("CONTEXTO_ADMIN_INCOMPLETO");
    if (typeof verifyNativeAdmission !== "function")
        return denied("NATIVE_ADMISSION_CONTRACT_REQUIRED");
    let payloadDigest, argumentDigest, requestSha256;
    try {
        if (!inputPayload || Object.keys(inputPayload).sort().join(",") !== "acao,arguments,identificador,name" ||
            typeof inputPayload.name !== "string" || inputPayload.name.length > 160 ||
            !/^mcp__[A-Za-z0-9_-]+__[A-Za-z0-9_-]+$(?![\s\S])/.test(inputPayload.name) ||
            !scopeText(inputPayload.identificador) || inputPayload.identificador.length > 160 ||
            !inputPayload.arguments || typeof inputPayload.arguments !== "object" || Array.isArray(inputPayload.arguments))
            return denied("SUBACAO_INCOMPATIVEL");
        const args = canonicalOperationValue(inputPayload.arguments);
        const body = JSON.stringify({ tool_call: { name: inputPayload.name, arguments: args },
            admission: executionRequest ? "pending_native_execution" : "pending_native_approval" });
        if (Buffer.byteLength(body, "utf8") > 24000)
            return denied("SUBACAO_INCOMPATIVEL");
        payloadDigest = operationDigest(inputPayload);
        argumentDigest = operationDigest(args);
        requestSha256 = createHash("sha256").update(body).digest("hex");
    }
    catch {
        return denied("SUBACAO_INCOMPATIVEL");
    }
    const contract = executionRequest ? NATIVE_EXECUTION_REQUEST_CONTRACT : NATIVE_ADMISSION_CONTRACT;
    const expected = Object.freeze({ toolName, operationKey, actor, correlationId, targetProfile: "default",
        payloadDigest, providerTool: inputPayload.name, identifier: inputPayload.identificador, argumentDigest,
        ...(executionRequest ? { contract } : {}) });
    try {
        const proof = await verifyNativeAdmission(expected);
        const now = Date.now();
        if (!proof || proof.source !== "verified_native_admission_contract" ||
            proof.contract !== contract || proof.requestSha256 !== requestSha256 ||
            proof.providerEffectAllowed !== false || proof.nativeHumanApprovalRequired !== true ||
            !SHA256_RE.test(proof.schemaDigest || "") || !Number.isSafeInteger(proof.expiresAt) ||
            proof.expiresAt <= now || proof.expiresAt > now + 5000 ||
            !Object.entries(expected).every(([k, v]) => proof[k] === v))
            return denied("NATIVE_ADMISSION_CONTRACT_REQUIRED");
        return { allow: true, status: "OK", admissionConfirmationMode: technicalConfirmation.confirmationMode,
            authorizedOperation: Object.freeze({ ...expected, requestSha256, schemaDigest: proof.schemaDigest,
                authority: executionRequest ? "execution_request_only" : "admission_only",
                providerEffectAllowed: false, nativeHumanApprovalRequired: true, expiresAt: proof.expiresAt }) };
    }
    catch {
        return denied("NATIVE_ADMISSION_CONTRACT_REQUIRED");
    }
}
async function evaluateScopedOperation({ toolName, operationKey, inputPayload, actor, correlationId, adminAuthorized, runtimeTools, verifyScopedApproval, verifyNativeAdmission, authenticatedSession, technicalConfirmation }) {
    const blocked = (status, extra = {}) => ({ allow: false, status, ...extra });
    if (!adminAuthorized)
        return blocked("ESCOPO_ADMIN_NECESSARIO");
    if (!validOperationKey(operationKey) || inputPayload?.acao !== operationKey)
        return blocked("SUBACAO_INCOMPATIVEL");
    const matches = Array.isArray(runtimeTools) ? runtimeTools.filter((t) => t?.name === toolName) : [];
    if (matches.length !== 1 || matches[0]?.annotations?.destructiveHint !== true)
        return blocked("TOOL_DESCONHECIDA");
    if ((NATIVE_EXECUTION_REQUEST_ENABLED || NATIVE_ADMISSION_ENABLED) &&
        toolName === NATIVE_ADMISSION_TOOL && operationKey === NATIVE_ADMISSION_OPERATION)
        // Explicit execution-request policy selects one native mode. Failure must
        // never silently downgrade to approval-only or bypass native consent.
        return evaluateNativeAdmission({ toolName, operationKey, inputPayload, actor, correlationId,
            authenticatedSession, verifyNativeAdmission, technicalConfirmation,
            executionRequest: NATIVE_EXECUTION_REQUEST_ENABLED });
    const op = MANIFESTO.emRevisao.find((t) => t.nome === toolName)?.subacoes?.find((v) => v.operationKey === operationKey);
    if (!op)
        return blocked("SUBACAO_DESCONHECIDA");
    if (op.estado !== "APROVADA" || !SCOPED_GATE_KEYS.every((k) => op.gateFinal[k] === true))
        return blocked("DESTRUTIVA_EM_QUARENTENA");
    if (!scopeText(actor) || !scopeText(correlationId))
        return blocked("CONTEXTO_ADMIN_INCOMPLETO");
    if (operationKey === PREPARE_OPERATION) {
        // This is only authorization to create a pending RUN record. Reuse the
        // existing technical admin confirmation, never count it as human approval
        // for provider effects. Native approval is required independently.
        const scope = op.admissionScope;
        if (!inputPayload || Object.keys(inputPayload).sort().join(",") !==
            "acao,identificador,project,service,source_sha256" ||
            actor !== scope.callerActor || inputPayload.project !== scope.project || inputPayload.service !== scope.service ||
            inputPayload.source_sha256 !== scope.source_sha256 || inputPayload.identificador !== scope.identificador)
            return blocked("SUBACAO_FORA_DO_ESCOPO");
        if (technicalConfirmation?.decision !== "released")
            return blocked("CONFIRMACAO_ADMIN_NECESSARIA");
        let payloadDigest;
        try {
            payloadDigest = operationDigest(inputPayload);
        }
        catch {
            return blocked("SUBACAO_INCOMPATIVEL");
        }
        return { allow: true, status: "OK", admissionConfirmationMode: technicalConfirmation.confirmationMode,
            authorizedOperation: Object.freeze({ toolName, operationKey, actor, correlationId,
                targetProfile: op.targetProfile, payloadDigest, missionId: scope.missionId,
                project: scope.project, service: scope.service, source_sha256: scope.source_sha256,
                identifier: scope.identificador, authority: "admission_only", providerEffectAllowed: false,
                nativeHumanApprovalRequired: true, expiresAt: Date.now() + 5000 }) };
    }
    let payloadDigest, argumentDigest;
    try {
        if (!inputPayload || Object.keys(inputPayload).sort().join(",") !== "acao,arguments,identificador,name" ||
            typeof inputPayload.name !== "string" || !inputPayload.arguments ||
            typeof inputPayload.arguments !== "object" || Array.isArray(inputPayload.arguments))
            return blocked("SUBACAO_INCOMPATIVEL");
        payloadDigest = operationDigest(inputPayload);
        argumentDigest = operationDigest(inputPayload.arguments);
    }
    catch {
        return blocked("SUBACAO_INCOMPATIVEL");
    }
    const args = inputPayload.arguments;
    const sourceMatches = (inv) => {
        if (inv.resourceKind !== "service")
            return true;
        const input = args.input;
        if (!input || typeof input !== "object" || Array.isArray(input))
            return false;
        if (inv.phase === "cleanup")
            return inv.cleanupMode !== "exclusive_namespace" ||
                Object.keys(input).sort().join(",") === "projectName,serviceName";
        return Object.keys(input).sort().join(",") === "createDotEnv,domains,env,projectName,serviceName,source" &&
            input.source && Object.keys(input.source).sort().join(",") === "content,type" &&
            input.source.type === "inline" && typeof input.source.content === "string" &&
            createHash("sha256").update(input.source.content).digest("hex") === inv.composeDigest &&
            Array.isArray(input.domains) && input.domains.length === 0 && input.env === "" && input.createDotEnv === false;
    };
    const scope = (op.allowedInvocations ?? []).find((inv) => inv.providerTool === inputPayload.name && inv.identifier === inputPayload.identificador &&
        inv.argumentDigest === argumentDigest && inv.procedure === args.procedure &&
        (inv.resourceKind === "project"
            ? Object.keys(args.input ?? {}).join(",") === "name" && inv.projectName === args.input?.name
            : inv.projectName === args.input?.projectName && inv.serviceName === args.input?.serviceName) &&
        sourceMatches(inv) && (inv.phase !== "cleanup" || inv.cleanupMode === "exclusive_namespace" ||
        args.input?.[inv.immutableIdField] === inv.immutableId));
    if (!scope)
        return blocked("SUBACAO_FORA_DO_ESCOPO");
    const expected = Object.freeze({ toolName, operationKey, actor, correlationId, targetProfile: op.targetProfile,
        payloadDigest, providerTool: scope.providerTool, identifier: scope.identifier,
        missionId: scope.missionId, phase: scope.phase, resourceKind: scope.resourceKind, schemaDigest: scope.schemaDigest,
        namespaceNonce: scope.namespaceNonce, composeDigest: scope.composeDigest, writerLockId: scope.writerLockId,
        ...(scope.phase === "cleanup" ? {
            createReceiptId: scope.createReceiptId, cleanupMode: scope.cleanupMode,
            ...(scope.cleanupMode === "immutable_id" ? { immutableId: scope.immutableId } : {
                namespaceNonce: scope.namespaceNonce, composeDigest: scope.composeDigest,
                dockerIdsDigest: scope.dockerIdsDigest, writerLockId: scope.writerLockId
            })
        } : {}) });
    if (typeof verifyScopedApproval !== "function")
        return blocked("INDEPENDENT_APPROVAL_REQUIRED");
    try {
        const proof = await verifyScopedApproval(expected);
        if (!proof || proof.source !== "verified_native_human_approval" || proof.choice !== "once" || proof.consumed !== true
            || !scopeText(proof.approvalRequestId) || !Number.isFinite(proof.expiresAt) || proof.expiresAt <= Date.now()
            || !Object.entries(expected).every(([k, v]) => proof[k] === v))
            return blocked("INDEPENDENT_APPROVAL_REQUIRED");
        if (proof.writerLockHeld !== true || !Number.isFinite(proof.readbackAt) ||
            proof.readbackAt > Date.now() || Date.now() - proof.readbackAt > 5000 ||
            (scope.phase === "create" && proof.stateBeforeAbsent !== true) ||
            (scope.phase === "cleanup" && proof.exactReadbackMatches !== true) ||
            (scope.phase === "cleanup" && scope.resourceKind === "project" &&
                (proof.serviceAbsent !== true || proof.projectHasNoOtherResources !== true)))
            return blocked("INDEPENDENT_APPROVAL_REQUIRED");
        return { allow: true, status: "OK", authorizedOperation: Object.freeze({ ...expected, authority: "execution", approvalRequestId: proof.approvalRequestId,
                choice: "once", expiresAt: Math.min(proof.expiresAt, proof.readbackAt + 5000) }) };
    }
    catch {
        return blocked("INDEPENDENT_APPROVAL_REQUIRED");
    }
}
// Consume after the audited guard, immediately before native admission. Object
// identity is issued only inside guardDestructive; a serialized/caller-supplied
// lookalike cannot satisfy this capability. No external approval is fabricated.
export function consumeAuthorizedOperation(operation, { toolName, operationKey, inputPayload, actor, correlationId }) {
    if (!operation || typeof operation !== "object")
        return false;
    const issued = issuedScopedOperations.get(operation);
    if (!issued)
        return false;
    issuedScopedOperations.delete(operation);
    try {
        return issued.toolName === toolName && issued.operationKey === operationKey && issued.actor === actor
            && issued.correlationId === correlationId && issued.payloadDigest === operationDigest(inputPayload)
            && issued.expiresAt > Date.now();
    }
    catch {
        return false;
    }
}
/** Hash do conteudo aprovado. Muda sozinho quando a lista muda. */
// MOTIVO  > a primeira versao deste hash incluia revisadoEm. Com isso, o
//           MESMO conjunto de destrutivas aprovadas produzia identificadores
//           diferentes so por ter sido revisado em outro dia. Dois builds no
//           mesmo dia batiam, o que parecia determinismo — mas era apenas
//           repetibilidade local: a data ainda mandava no identificador.
// ONDE    > apps/modulos/mcp/src/lib/admin-guard.js, MANIFEST_HASH.
// RESOLVE > o identificador canonico passa a depender EXCLUSIVAMENTE do
//           conteudo aprovado. A data continua existindo, mas como metadado
//           separado (MANIFEST_REVIEWED_AT), fora do ID.
//           Consequencia desejada: mesmo conteudo -> mesmo CATALOG_VERSION,
//           em qualquer dia, maquina ou build.
// A revisao independente pegou aqui: JSON.stringify preserva a ordem de
// insercao das chaves. Um formatador que reordene os campos de uma entrada, ou
// um checkout que reordene o array, mudaria o hash sem que NENHUMA regra
// tivesse mudado — e o cliente reconectaria a toa achando que o catalogo mudou.
// Serializacao canonica: chaves ordenadas e entradas ordenadas por nome.
function canonico(valor) {
    if (Array.isArray(valor))
        return valor.map(canonico);
    if (valor && typeof valor === "object") {
        return Object.keys(valor).sort().reduce((acc, k) => { acc[k] = canonico(valor[k]); return acc; }, {});
    }
    return valor;
}
export const MANIFEST_HASH = createHash("sha256")
    .update(JSON.stringify(canonico([...MANIFESTO.entradas].sort((a, b) => String(a?.nome).localeCompare(String(b?.nome))))))
    .digest("hex")
    .slice(0, 12);
/** Metadado, NAO faz parte do identificador canonico. */
export const MANIFEST_REVIEWED_AT = MANIFESTO.revisadoEm;
/** Destrutivas que existem no codigo mas reprovaram em algum gate. */
export const DESTRUTIVAS_EM_REVISAO = Object.freeze(MANIFESTO.emRevisao ?? []);
/** Identificador canonico: v1-<hash do conteudo aprovado>. Sem data, sem
 * relogio, sem aleatorio. Mesmo conteudo produz o mesmo valor sempre. */
export const CATALOG_VERSION = `v1-${MANIFEST_HASH}`;
/** Ficha completa de cada destrutiva aprovada (origem, arquivo, se e publica). */
export const MANIFESTO_DESTRUTIVAS = Object.freeze(MANIFESTO.entradas);
// Confirmação administrativa é mecanismo técnico do endpoint admin. Ela não
// reatribui autoridade humana: HERMES é executor, não aprovador.
export const ADMIN_CONFIRMATIONS = Object.freeze({
    "CONFIRMO ADMIN": "confirmo_admin",
    "PERMITO SEGREDO": "permito_segredo",
});
// Fonte unica da verdade: o manifesto aprovado. Este modulo nao guarda
// copia propria da lista — le de manifesto-destrutivas.json (ver acima).
export const CANONICAL_DESTRUCTIVE_TOOLS = Object.freeze(MANIFESTO.nomes);
// Inventario CONHECIDO inclui aprovadas e em revisao. Conhecer nao autoriza.
export const CANONICAL_KNOWN_DESTRUCTIVE_TOOLS = Object.freeze([...new Set([...CANONICAL_DESTRUCTIVE_TOOLS,
        ...DESTRUTIVAS_EM_REVISAO.map((item) => item.nome)])].sort());
export function getCanonicalExpectation() {
    return {
        expectedDestructiveCount: CANONICAL_DESTRUCTIVE_TOOLS.length,
        expectedDestructiveNames: CANONICAL_DESTRUCTIVE_TOOLS,
        expectedKnownDestructiveNames: CANONICAL_KNOWN_DESTRUCTIVE_TOOLS,
        expectedKnownDestructiveCount: CANONICAL_KNOWN_DESTRUCTIVE_TOOLS.length,
        version: CATALOG_VERSION,
    };
}
const SENSITIVE_KEY_RE = /(authorization|cookie|password|senha|secret|token|api[_-]?key|private[_-]?key|refresh[_-]?token|access[_-]?token|credential|credencial)/i;
function sanitizeReason(reason) {
    if (typeof reason !== "string")
        return null;
    return reason
        .replace(/\bBearer\s+[A-Za-z0-9._~+/=-]{8,}/gi, "Bearer [REDACTED]")
        .replace(/\beyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{5,}\.[A-Za-z0-9_-]{5,}\b/g, "[REDACTED_JWT]")
        .replace(/\bsk-[A-Za-z0-9_-]{16,}\b/g, "[REDACTED_KEY]")
        .replace(/\bgh[pousr]_[A-Za-z0-9_]{20,}\b/g, "[REDACTED_GH]")
        .slice(0, 500);
}
function safeKeys(input) {
    if (!input || typeof input !== "object")
        return [];
    return Object.keys(input)
        .filter((k) => !SENSITIVE_KEY_RE.test(k))
        .slice(0, 30);
}
/**
 * Avalia confirmação administrativa.
 */
export function evaluateAdminConfirmation(confirmAdmin) {
    if (typeof confirmAdmin !== "string" || !confirmAdmin) {
        return { decision: "blocked", confirmationMode: null, reason: "confirmacao_ausente" };
    }
    const trimmed = confirmAdmin.trim();
    const mode = Object.hasOwn(ADMIN_CONFIRMATIONS, trimmed)
        ? ADMIN_CONFIRMATIONS[trimmed]
        : undefined;
    if (typeof mode === "string") {
        return { decision: "released", confirmationMode: mode, reason: "confirmacao_valida" };
    }
    return { decision: "blocked", confirmationMode: null, reason: "confirmacao_invalida" };
}
/**
 * Snapshot verificável do catálogo em runtime, comparado com expectativa canônica.
 */
export function reconcileCatalog(runtimeTools, expectation = {}) {
    const total = runtimeTools.length;
    const destructiveTools = runtimeTools
        .filter((t) => t?.annotations?.destructiveHint === true)
        .map((t) => t.name)
        .sort();
    const destructiveCount = destructiveTools.length;
    const approvedInRuntimeCount = Array.isArray(expectation.expectedDestructiveNames)
        ? expectation.expectedDestructiveNames.filter((name) => destructiveTools.includes(name)).length
        : destructiveCount;
    const catalogHash = createHash("sha256")
        .update(JSON.stringify({ total, destructiveTools }))
        .digest("hex")
        .slice(0, 12);
    const divergences = [];
    if (typeof expectation.expectedDestructiveCount === "number"
        && expectation.expectedDestructiveCount !== approvedInRuntimeCount) {
        divergences.push({
            kind: "count_mismatch",
            expected: expectation.expectedDestructiveCount,
            actual: approvedInRuntimeCount,
        });
    }
    // MOTIVO  > antes qualquer divergencia deixava recon.ok = false, e o
    //           guardDestructive bloqueava TODA destrutiva por isso — inclusive
    //           as aprovadas, que nao tinham nada a ver com o problema. Uma tool
    //           nova e desconhecida derrubava o conjunto inteiro.
    // ONDE    > apps/modulos/mcp/src/lib/admin-guard.js, reconcileCatalog.
    // RESOLVE > a divergencia passa a ser NOMEADA. quarantined = destrutiva que
    //           apareceu no runtime e nao esta no manifesto aprovado; missing =
    //           aprovada que sumiu do runtime. Quem decide bloquear e o
    //           guardDestructive, e so para a tool que estiver nessas listas.
    //           Leitura e destrutiva aprovada seguem livres.
    let quarantined = [];
    let missing = [];
    if (Array.isArray(expectation.expectedDestructiveNames)) {
        const expected = [...expectation.expectedDestructiveNames].sort();
        missing = expected.filter((n) => !destructiveTools.includes(n));
        quarantined = destructiveTools.filter((n) => !expected.includes(n));
        if (missing.length)
            divergences.push({ kind: "missing_destructive", names: missing });
        // Em revisao e conhecida pelo manifesto, mas segue BLOQUEADA pela guardDestructive.
        // Somente nomes ausentes das DUAS listas configuram extra desconhecida.
        const known = Array.isArray(expectation.expectedKnownDestructiveNames)
            ? expectation.expectedKnownDestructiveNames : expected;
        const unknown = quarantined.filter((name) => !known.includes(name));
        if (unknown.length)
            divergences.push({ kind: "extra_destructive", names: unknown });
    }
    return {
        ok: divergences.length === 0,
        totalRuntimeTools: total,
        destructiveCount,
        approvedInRuntimeCount,
        knownDestructiveExpected: expectation.expectedKnownDestructiveCount ?? null,
        knownInRuntimeCount: Array.isArray(expectation.expectedKnownDestructiveNames)
            ? destructiveTools.filter((name) => expectation.expectedKnownDestructiveNames.includes(name)).length
            : null,
        registeredReview: quarantined.filter((name) => Array.isArray(expectation.expectedKnownDestructiveNames)
            && expectation.expectedKnownDestructiveNames.includes(name)),
        unknownDestructive: quarantined.filter((name) => !Array.isArray(expectation.expectedKnownDestructiveNames)
            || !expectation.expectedKnownDestructiveNames.includes(name)),
        destructiveTools,
        catalogHash,
        catalogVersion: expectation.version ?? null,
        divergences,
        quarantined,
        missing,
        checkedAt: new Date().toISOString(),
    };
}
// ── Locks de escrita intra + interprocesso ──────────────────────────────────
// O mutex em memória evita corrida no mesmo processo. O lock de arquivo evita
// que dois workers/PM2 escrevam a mesma sequência simultaneamente.
let auditWriteChain = Promise.resolve();
function withAuditLock(fn) {
    const prev = auditWriteChain;
    const next = prev.then(() => fn(), () => fn());
    auditWriteChain = next.then(() => undefined, () => undefined);
    return next;
}
const FILE_LOCK = `${CHAIN_STATE}.lock`;
const FILE_LOCK_TIMEOUT_MS = 5_000;
const FILE_LOCK_STALE_MS = 30_000;
function delay(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
}
async function acquireFileLock() {
    const started = Date.now();
    fs.mkdirSync(path.dirname(FILE_LOCK), { recursive: true });
    while (Date.now() - started < FILE_LOCK_TIMEOUT_MS) {
        try {
            const handle = await fsp.open(FILE_LOCK, "wx", 0o600);
            await handle.writeFile(JSON.stringify({ pid: PID, hostname: HOSTNAME, at: new Date().toISOString() }));
            return handle;
        }
        catch (error) {
            if (error?.code !== "EEXIST")
                throw error;
            try {
                const stat = await fsp.stat(FILE_LOCK);
                let owner = null;
                try {
                    owner = JSON.parse(await fsp.readFile(FILE_LOCK, "utf8"));
                }
                catch { }
                const ownerAlive = owner?.hostname === HOSTNAME
                    && Number.isInteger(owner?.pid)
                    && fs.existsSync(`/proc/${owner.pid}`);
                if (Date.now() - stat.mtimeMs > FILE_LOCK_STALE_MS && !ownerAlive) {
                    await fsp.unlink(FILE_LOCK);
                    continue;
                }
            }
            catch (statError) {
                if (statError?.code !== "ENOENT")
                    throw statError;
            }
            await delay(25);
        }
    }
    throw new Error("audit_lock_timeout");
}
async function releaseFileLock(handle) {
    if (!handle)
        return;
    try {
        await handle.close();
    }
    catch { }
    try {
        await fsp.unlink(FILE_LOCK);
    }
    catch { }
}
function auditFileForDay(day) {
    return path.join(AUDIT_DIR, `mcp-admin-audit-${day}.jsonl`);
}
function readChainHeadSync() {
    const verified = verifyAuditDirectory(AUDIT_DIR);
    if (!verified.ok) {
        throw new Error(`existing_audit_chain_invalid:${verified.reason || verified.error}`);
    }
    return { hash: verified.lastHash, seq: verified.lastSeq };
}
function saveChainHeadAtomic(next) {
    const tmp = CHAIN_STATE + ".tmp." + process.pid + "." + randomUUID().slice(0, 8);
    try {
        fs.mkdirSync(path.dirname(CHAIN_STATE), { recursive: true });
        fs.writeFileSync(tmp, JSON.stringify(next), { mode: 0o600 });
        fs.renameSync(tmp, CHAIN_STATE);
        return true;
    }
    catch {
        try {
            fs.unlinkSync(tmp);
        }
        catch { }
        return false;
    }
}
function appendAuditLine(day, line) {
    fs.mkdirSync(AUDIT_DIR, { recursive: true });
    const file = auditFileForDay(day);
    const fd = fs.openSync(file, "a", 0o600);
    try {
        fs.writeSync(fd, line);
        fs.fsyncSync(fd);
    }
    finally {
        fs.closeSync(fd);
    }
    return file;
}
/**
 * Grava evento na auditoria com hash chain. Serializada dentro e entre processos.
 * Os arquivos diários formam uma única cadeia contínua e verificável em ordem cronológica.
 */
export function writeAuditEvent(evento, options = {}) {
    return withAuditLock(async () => {
        let fileLock;
        try {
            fileLock = await acquireFileLock();
            const timestamp = options.timestamp || new Date().toISOString();
            const day = timestamp.slice(0, 10);
            const prev = readChainHeadSync();
            const registro = {
                timestamp,
                seq: prev.seq + 1,
                prevHash: prev.hash,
                event: "admin_confirmation",
                correlationId: evento.correlationId || randomUUID(),
                hostname: HOSTNAME,
                pid: PID,
                actor: evento.actor || process.env.MCP_CALLER_USER || "mcp-local",
                tool: evento.tool,
                decision: evento.decision,
                executionStatus: evento.executionStatus ?? evento.decision,
                confirmationMode: evento.confirmationMode ?? null,
                reason: sanitizeReason(evento.reason),
                catalogHash: evento.catalogHash ?? null,
                catalogVersion: evento.catalogVersion ?? null,
                totalRuntimeTools: evento.totalRuntimeTools ?? null,
                destructiveCount: evento.destructiveCount ?? null,
                destructiveTools: Array.isArray(evento.destructiveTools) ? evento.destructiveTools : null,
                divergences: evento.divergences ?? null,
                inputKeys: safeKeys(evento.inputPayload),
                ...(evento.operationKey !== undefined ? { operationKey: validOperationKey(evento.operationKey) ? evento.operationKey : null,
                    operationDigest: /^[a-f0-9]{64}$/.test(evento.operationDigest || "") ? evento.operationDigest : null } : {}),
            };
            const hash = createHash("sha256")
                .update(prev.hash + JSON.stringify(registro))
                .digest("hex");
            registro.hash = hash;
            appendAuditLine(day, JSON.stringify(registro) + "\n");
            const persisted = saveChainHeadAtomic({ day, hash, seq: registro.seq });
            if (!persisted)
                return { ok: false, error: "chain_head_persist_failed" };
            return { ok: true, hash, prevHash: prev.hash, seq: registro.seq, day };
        }
        catch (error) {
            return { ok: false, error: sanitizeReason(String(error?.message || error)) };
        }
        finally {
            await releaseFileLock(fileLock);
        }
    });
}
/**
 * Verifica integridade da cadeia relendo o JSONL do dia.
 */
export function verifyChain(filePath, options = {}) {
    try {
        const raw = fs.readFileSync(filePath, "utf8");
        const lines = raw.trim().split("\n").filter(Boolean);
        let prev = options.initialPrevHash ?? "GENESIS";
        let seq = options.initialSeq ?? 0;
        for (const line of lines) {
            const reg = JSON.parse(line);
            if (reg.prevHash !== prev)
                return { ok: false, brokenAt: reg.seq, reason: "prev_hash_mismatch" };
            if (reg.seq !== seq + 1)
                return { ok: false, brokenAt: reg.seq, reason: "seq_mismatch" };
            const { hash, ...body } = reg;
            const recomputed = createHash("sha256")
                .update(prev + JSON.stringify(body))
                .digest("hex");
            if (recomputed !== hash)
                return { ok: false, brokenAt: reg.seq, reason: "hash_mismatch" };
            prev = hash;
            seq = reg.seq;
        }
        return { ok: true, verified: lines.length, lastHash: prev, lastSeq: seq };
    }
    catch (error) {
        return { ok: false, error: sanitizeReason(String(error?.message || error)) };
    }
}
/** Verifica todos os JSONL diários como uma cadeia contínua. */
export function verifyAuditDirectory(dirPath = AUDIT_DIR) {
    try {
        if (!fs.existsSync(dirPath))
            return { ok: true, verified: 0, files: 0, lastHash: "GENESIS", lastSeq: 0 };
        const files = fs.readdirSync(dirPath)
            .filter((name) => /^mcp-admin-audit-\d{4}-\d{2}-\d{2}\.jsonl$/.test(name))
            .sort();
        let lastHash = "GENESIS";
        let lastSeq = 0;
        let verified = 0;
        for (const name of files) {
            const check = verifyChain(path.join(dirPath, name), { initialPrevHash: lastHash, initialSeq: lastSeq });
            if (!check.ok)
                return { ...check, file: name, verified, files: files.length };
            lastHash = check.lastHash;
            lastSeq = check.lastSeq;
            verified += check.verified;
        }
        return { ok: true, verified, files: files.length, lastHash, lastSeq };
    }
    catch (error) {
        return { ok: false, error: sanitizeReason(String(error?.message || error)) };
    }
}
// ── Startup snapshot idempotente ───────────────────────────────────────────
export async function auditStartupSnapshot(runtimeTools, options = {}) {
    const expectation = options.expectation ?? getCanonicalExpectation();
    const snapshot = reconcileCatalog(runtimeTools, expectation);
    const key = `${PID}:${snapshot.catalogHash}:${expectation.version ?? "no-version"}`;
    try {
        const st = JSON.parse(fs.readFileSync(STARTUP_LOCK, "utf8"));
        if (st.key === key && st.auditOk === true) {
            return { skipped: true, ready: true, reason: "already_registered_this_boot", snapshot };
        }
    }
    catch { /* primeira execução ou tentativa anterior falhou */ }
    const chainCheck = verifyAuditDirectory(AUDIT_DIR);
    // MOTIVO  > a prontidao do boot usava snapshot.ok, que fica false com
    //           QUALQUER divergencia — inclusive a quarentena que agora e
    //           esperada e registrada. Resultado observado em producao em
    //           2026-07-28: com 17 destrutivas no runtime e 12 no manifesto,
    //           auditStartupReady virou false e TODA destrutiva passou a
    //           responder AUDITORIA_STARTUP_INDISPONIVEL, inclusive as 12
    //           aprovadas. O bloqueio global tinha sido tirado do
    //           guardDestructive mas continuava aqui, um nivel acima.
    // ONDE    > apps/modulos/mcp/src/lib/admin-guard.js, auditStartupSnapshot.
    // RESOLVE > o boot so fica NAO-pronto quando a divergencia e DESCONHECIDA,
    //           isto e, uma destrutiva que nao esta nem nas aprovadas nem em
    //           destrutivasEmRevisao. Quarentena registrada e estado esperado:
    //           nao derruba o boot, e cada tool segue sendo decidida
    //           individualmente pelo guardDestructive.
    const nomesEmRevisao = (MANIFESTO.emRevisao ?? []).map((e) => e?.nome);
    const desconhecidas = (snapshot.quarantined ?? []).filter((n) => !nomesEmRevisao.includes(n));
    const divergenciaDesconhecida = desconhecidas.length > 0 || (snapshot.missing ?? []).length > 0;
    const preconditionsOk = !divergenciaDesconhecida && chainCheck.ok;
    const audit = await writeAuditEvent({
        tool: "__startup__",
        decision: preconditionsOk ? "released" : "blocked",
        executionStatus: "startup_snapshot",
        confirmationMode: "startup_snapshot",
        reason: `runtime_boot chain=${chainCheck.ok ? "ok" : "quebrada"}`
            + ` catalog=${snapshot.ok ? "ok" : (divergenciaDesconhecida ? "divergente_desconhecida" : "quarentena_registrada")}`
            + (desconhecidas.length ? ` desconhecidas=${desconhecidas.join(",")}` : "")
            + ((snapshot.missing ?? []).length ? ` ausentes=${snapshot.missing.join(",")}` : ""),
        catalogHash: snapshot.catalogHash,
        catalogVersion: expectation.version ?? CATALOG_VERSION,
        totalRuntimeTools: snapshot.totalRuntimeTools,
        destructiveCount: snapshot.destructiveCount,
        destructiveTools: snapshot.destructiveTools,
        divergences: snapshot.divergences,
    });
    const ready = preconditionsOk && audit.ok;
    if (ready) {
        try {
            fs.mkdirSync(AUDIT_DIR, { recursive: true });
            const tmp = STARTUP_LOCK + ".tmp." + PID;
            fs.writeFileSync(tmp, JSON.stringify({ key, at: new Date().toISOString(), auditOk: true }), { mode: 0o600 });
            fs.renameSync(tmp, STARTUP_LOCK);
        }
        catch {
            return { skipped: false, ready: false, snapshot, audit, chainCheck, error: "startup_lock_persist_failed" };
        }
    }
    return { skipped: false, ready, snapshot, audit, chainCheck };
}
/**
 * Guarda destrutiva: reconciliação + confirmação + auditoria → decisão.
 */
export async function guardDestructive({ toolName, confirmAdmin, runtimeTools, expectation, inputPayload, actor, correlationId, adminAuthorized, persistentAdminAuthorization = false, operationKey, verifyScopedApproval, verifyNativeAdmission, trustedServiceIngress }) {
    const effectiveExpectation = expectation ?? getCanonicalExpectation();
    const recon = reconcileCatalog(runtimeTools, effectiveExpectation);
    const hasAdminScope = adminAuthorized === true;
    // Reuse the verified admin OAuth/Hub session; never mint a grant from tool input.
    // Legacy local/stdio callers can still use an explicit confirmation.
    const authenticatedSession = persistentAdminAuthorization === true
        && hasAdminScope
        && typeof actor === "string" && actor.trim().length > 0
        && typeof correlationId === "string" && correlationId.trim().length > 0
        && (confirmAdmin === undefined || confirmAdmin === null || confirmAdmin === "");
    const serviceIdentity = trustedServiceIngressIdentity(trustedServiceIngress);
    const serviceAdmissionSession = SERVICE_EXECUTION_REQUEST_ENABLED && hasAdminScope &&
        toolName === NATIVE_ADMISSION_TOOL && operationKey === NATIVE_ADMISSION_OPERATION &&
        serviceIdentity?.actor === actor && typeof actor === "string" &&
        serviceIdentity?.correlationId === correlationId && typeof correlationId === "string" &&
        (confirmAdmin === undefined || confirmAdmin === null || confirmAdmin === "");
    const evalRes = authenticatedSession
        ? { decision: "released", confirmationMode: "authenticated_admin_session", reason: "verified_admin_session" }
        : serviceAdmissionSession
            ? { decision: "released", confirmationMode: "trusted_service_ingress_pending_only", reason: "operator_provisioned_machine_ingress" }
            : evaluateAdminConfirmation(confirmAdmin);
    if (operationKey !== undefined) {
        const scoped = await evaluateScopedOperation({ toolName, operationKey, inputPayload, actor, correlationId,
            adminAuthorized: hasAdminScope, runtimeTools, verifyScopedApproval, verifyNativeAdmission, authenticatedSession: authenticatedSession || serviceAdmissionSession, technicalConfirmation: evalRes });
        // Scope decisions use the same canonical append-only audit gate. A failed
        // write never admits the call, even if a one-time proof was already consumed.
        const admissionOnly = ["admission_only", "execution_request_only"].includes(scoped.authorizedOperation?.authority);
        const executionStatus = scoped.allow ? (admissionOnly ? "admission_authorized" : "authorized") : "blocked";
        const audit = await writeAuditEvent({
            tool: toolName, operationKey, operationDigest: scoped.authorizedOperation?.payloadDigest,
            decision: scoped.allow ? "released" : "blocked", executionStatus,
            confirmationMode: scoped.allow ? (admissionOnly ? scoped.admissionConfirmationMode : "verified_native_human_approval") : null, reason: scoped.status,
            catalogHash: recon.catalogHash, catalogVersion: recon.catalogVersion, totalRuntimeTools: recon.totalRuntimeTools,
            destructiveCount: recon.destructiveCount, destructiveTools: recon.destructiveTools, divergences: recon.divergences,
            inputPayload, actor, correlationId,
        });
        if (!audit.ok)
            return { allow: false, status: "AUDITORIA_INDISPONIVEL", executionStatus: "audit_failed", recon, auditError: audit.error };
        if (scoped.allow && scoped.authorizedOperation)
            issuedScopedOperations.set(scoped.authorizedOperation, scoped.authorizedOperation);
        return { ...scoped, executionStatus, recon, audit };
    }
    // Fail-closed PONTUAL: so bloqueia por catalogo se a tool PEDIDA for a
    // divergente. Divergencia em outra tool nao derruba esta. Ver MOTIVO em
    // reconcileCatalog.
    const emQuarentena = (recon.quarantined ?? []).includes(toolName);
    const sumiuDoRuntime = (recon.missing ?? []).includes(toolName);
    // A revisao independente pegou um fail-OPEN: uma toolName que nao existe em
    // runtimeTools NEM no manifesto nao caia em quarantined (que so lista
    // destrutivas VISTAS no runtime) nem em missing (que so lista aprovadas), e
    // por isso escapava das duas checagens de catalogo.
    // Listas sao arrays e a busca e por .includes(), entao nome herdado de
    // Object.prototype ("__proto__", "constructor", "toString") nao casa com
    // nada — mas isso agora esta travado por teste, nao por argumento.
    const nomeValido = typeof toolName === "string" && toolName.length > 0;
    const existeNoRuntime = Array.isArray(runtimeTools)
        && runtimeTools.some((t) => t?.name === toolName);
    // PRECEDENCIA: uma tool APROVADA que sumiu do runtime tambem "nao existe no
    // runtime", mas ela nao e desconhecida — ela esta no manifesto. Merece o
    // status proprio APROVADA_AUSENTE_NO_RUNTIME, que diz ao operador que a
    // tool sumiu do codigo, e nao que alguem chamou um nome inventado.
    // Os testes 22 e 34 pegaram exatamente essa inversao.
    const desconhecidaDeTodo = !nomeValido || (!existeNoRuntime && !sumiuDoRuntime);
    const catalogoOkParaEstaTool = !emQuarentena && !sumiuDoRuntime && !desconhecidaDeTodo;
    const wouldAuthorize = hasAdminScope && evalRes.decision === "released" && catalogoOkParaEstaTool;
    const audit = await writeAuditEvent({
        tool: toolName,
        decision: wouldAuthorize ? "released" : "blocked",
        executionStatus: wouldAuthorize ? "authorized" : "blocked",
        confirmationMode: evalRes.confirmationMode,
        reason: !hasAdminScope
            ? "admin_scope_required"
            : (desconhecidaDeTodo ? "tool_desconhecida"
                : (emQuarentena ? "destrutiva_em_quarentena"
                    : (sumiuDoRuntime ? "aprovada_ausente_no_runtime" : evalRes.reason))),
        catalogHash: recon.catalogHash,
        catalogVersion: recon.catalogVersion,
        totalRuntimeTools: recon.totalRuntimeTools,
        destructiveCount: recon.destructiveCount,
        destructiveTools: recon.destructiveTools,
        divergences: recon.divergences,
        inputPayload,
        actor,
        correlationId,
    });
    if (!audit.ok) {
        return {
            allow: false,
            status: "AUDITORIA_INDISPONIVEL",
            executionStatus: "audit_failed",
            recon,
            auditError: audit.error,
            httpSafe: "Auditoria fail-closed: destrutiva bloqueada pontualmente. Leituras seguem livres.",
        };
    }
    if (!hasAdminScope) {
        return { allow: false, status: "ESCOPO_ADMIN_NECESSARIO", executionStatus: "blocked", recon, audit };
    }
    if (desconhecidaDeTodo) {
        return {
            allow: false, status: "TOOL_DESCONHECIDA", executionStatus: "blocked", recon, audit,
            httpSafe: "Ferramenta desconhecida: nao existe no runtime carregado. Bloqueada por padrao.",
        };
    }
    if (emQuarentena) {
        return {
            allow: false, status: "DESTRUTIVA_EM_QUARENTENA", executionStatus: "blocked", recon, audit,
            httpSafe: `A ferramenta "${toolName}" e destrutiva e nao consta no manifesto aprovado. `
                + "Quarentena pontual: as demais ferramentas seguem liberadas. Para aprova-la, rode "
                + "scripts/gerar-manifesto-destrutivas.mjs --revisar e acrescente a entrada no PR.",
        };
    }
    if (sumiuDoRuntime) {
        return {
            allow: false, status: "APROVADA_AUSENTE_NO_RUNTIME", executionStatus: "blocked", recon, audit,
            httpSafe: `A ferramenta "${toolName}" esta no manifesto aprovado mas nao foi encontrada no runtime.`,
        };
    }
    if (evalRes.decision === "blocked") {
        return { allow: false, status: "CONFIRMACAO_ADMIN_NECESSARIA", executionStatus: "blocked", recon, audit, confirmationEval: evalRes };
    }
    return { allow: true, status: "OK", executionStatus: "authorized", recon, audit, confirmationEval: evalRes };
}
//# sourceMappingURL=admin-guard.js.map