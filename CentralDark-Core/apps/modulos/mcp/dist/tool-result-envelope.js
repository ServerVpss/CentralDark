// Envelope canônico de comunicação para resultados de tools MCP.
// Preserva o payload original e acrescenta somente metadados observáveis.
// Null legítimo do payload não é reescrito: UNKNOWN só é usado para
// informação de rastreio que não chegou a esta fronteira.
function asObject(value) {
    return value && typeof value === "object" && !Array.isArray(value) ? value : {};
}
function stringifyFallback(value) {
    if (typeof value === "string")
        return value;
    try {
        const encoded = JSON.stringify(value);
        return encoded === undefined ? String(value) : encoded;
    }
    catch {
        return String(value);
    }
}
function safeTraceValue(value, maxLength = 180) {
    if (typeof value !== "string")
        return "UNKNOWN";
    const text = value.trim();
    if (!text || text.length > maxLength || /[\u0000-\u001f\u007f]/.test(text))
        return "UNKNOWN";
    // Trace identifiers are never a channel for credentials or private keys.
    if (/bearer\s+|-----BEGIN|api[_-]?key\s*[=:]|token\s*[=:]|password\s*[=:]/i.test(text))
        return "UNKNOWN";
    return text;
}
function legacyJsonResult(payload) {
    const text = Array.isArray(payload.content) && payload.content.length === 1
        ? payload.content[0]?.text : null;
    if (typeof text !== "string" || text.length > 65536 || !text.trimStart().startsWith("{"))
        return {};
    try {
        return asObject(JSON.parse(text));
    }
    catch {
        return {};
    }
}
// One interpretation for audit and visible activity. A return is not effect proof.
// ENOENT describes the executing process, not the host or another container.
export function diagnoseRuntimeMissing(error, targetTool) {
    const systemCode = error?.code;
    if (systemCode !== "ENOENT" && systemCode !== "ENOTDIR")
        return null;
    const syscall = String(error?.syscall ?? "").split(" ", 1)[0];
    const operation = ["spawn", "spawnSync", "open", "stat", "lstat", "scandir", "mkdir", "rename", "chdir", "access", "readlink", "unlink"].includes(syscall) ? syscall : "UNKNOWN";
    const spawnMissing = operation === "spawn" || operation === "spawnSync";
    const target = typeof targetTool === "string" && /^[a-z][a-z0-9_]{0,79}$/.test(targetTool) ? targetTool : "UNKNOWN";
    return {
        ok: false,
        error_code: spawnMissing ? "RUNTIME_SPAWN_TARGET_OR_CWD_MISSING" : systemCode === "ENOTDIR" ? "RUNTIME_PATH_NOT_DIRECTORY" : "RUNTIME_RESOURCE_NOT_FOUND",
        system_code: systemCode,
        operation,
        target_tool: target,
        filesystem_scope: "MCP_EXECUTING_PROCESS",
        next_action: spawnMissing ? "VERIFY_EXECUTABLE_AND_WORKING_DIRECTORY" : "VERIFY_PATH_AND_AUTHORIZED_OWNER_OR_MOUNT",
        message: spawnMissing ? "Executavel ou diretorio de trabalho indisponivel no runtime MCP." : "Recurso indisponivel no filesystem do processo MCP; a existencia no host ou em outro container nao prova acesso neste runtime.",
    };
}
const WAIT_CODES = new Set(["PENDING", "PENDENTE", "QUEUED", "RUNNING", "IN_PROGRESS", "BLOCKED", "UNKNOWN"]);
const CONSENT_CODES = new Set(["OAUTH_ADMIN_CONSENT_REQUIRED", "CONFIRMACAO_ADMIN_NECESSARIA"]);
const FAILURE_CODES = new Set(["ERROR", "FAIL", "FAILED", "FALHOU", "FAILURE"]);
function statusCode(value) {
    if (typeof value !== "string")
        return null;
    const code = value.trim().split(":", 1)[0].toUpperCase();
    return /^[A-Z0-9_-]{1,80}$/.test(code) ? code : null;
}
function reportedCodes(record) {
    return [record.status, record.state, record.executionStatus, record.error_code]
        .map(statusCode).filter(Boolean);
}
function inspectOutcome(raw, errorCode = "NONE") {
    const payload = asObject(raw);
    const data = asObject(payload.structuredContent);
    const legacy = legacyJsonResult(payload);
    const records = [data, asObject(data.result), legacy, asObject(legacy.result)];
    const transportCode = statusCode(errorCode);
    const codes = [transportCode, ...records.flatMap(reportedCodes)].filter(Boolean);
    const consent = codes.some(code => CONSENT_CODES.has(code));
    const pending = codes.some(code => WAIT_CODES.has(code)) || consent;
    const credentials = codes.some(code => /(?:^|_)CREDENTIALS_MISSING$/.test(code));
    const unreachable = codes.some(code => /(?:^|_)UNREACHABLE$/.test(code));
    const hardFailure = codes.some(code => FAILURE_CODES.has(code)) || credentials || unreachable ||
        (errorCode !== "NONE" && !CONSENT_CODES.has(transportCode)) ||
        (payload.isError === true && !consent);
    // Pending only qualifies the record that actually reports it. It cannot hide
    // another record's failure, nor an explicit transport or provider error.
    const failedRecord = records.some(record => (record.ok === false || record.success === false) &&
        !reportedCodes(record).some(code => WAIT_CODES.has(code) || CONSENT_CODES.has(code)));
    const blocked = codes.includes("BLOCKED") || consent;
    let state = "RETORNO_RECEBIDO", reason_code = "EFFECT_NOT_CERTIFIED", summary = "Retorno recebido; confira a evid\u00eancia da fonte.";
    if (credentials) {
        state = "FALHOU";
        reason_code = "CREDENTIALS_MISSING";
        summary = "Credenciais indispon\u00edveis para esta rota.";
    }
    else if (unreachable) {
        state = "FALHOU";
        reason_code = "ROUTE_UNREACHABLE";
        summary = "Rota n\u00e3o alcan\u00e7ada.";
    }
    else if (hardFailure || failedRecord) {
        state = "FALHOU";
        reason_code = "OPERATION_FAILED";
        summary = "A chamada ou a opera\u00e7\u00e3o retornou falha; confira o retorno seguro.";
    }
    else if (consent) {
        state = "PENDENTE";
        reason_code = "AUTHORIZATION_REQUIRED";
        summary = "Autoriza\u00e7\u00e3o necess\u00e1ria; nenhuma permiss\u00e3o foi ampliada.";
    }
    else if (pending) {
        state = "PENDENTE";
        reason_code = "OPERATION_PENDING";
        summary = "Opera\u00e7\u00e3o pendente ou bloqueada; confira o retorno.";
    }
    const status = records.map(record => statusCode(record.status)).find(Boolean) ?? null;
    return { activity: { state, reason_code, summary, source_verified: false }, blocked, status };
}
export function semanticOutcome(payload) {
    const outcome = inspectOutcome(payload);
    return { ok: outcome.activity.state === "RETORNO_RECEBIDO", blocked: outcome.blocked, status: outcome.status };
}
export function visibleToolActivity(payload, errorCode = "NONE") {
    return inspectOutcome(payload, errorCode).activity;
}
// Read *reported* causal references only. The outer envelope cannot validate
// the runtime receipt and must never turn a completed tool call into a PASS.
function continuityFromPayload(payload, toolName) {
    const data = asObject(payload.structuredContent);
    const legacy = legacyJsonResult(payload);
    const delegation = asObject(data.centraldark_delegation);
    const diagnostic = asObject(legacy.diagnostico);
    const explicit = (field, alternate) => data[field] ?? legacy[field] ?? alternate;
    const sha = safeTraceValue(explicit("source_sha", legacy.sourceSha), 40);
    const receipt = safeTraceValue(explicit("receipt_ref", explicit("receipt_id", null)));
    const proof = safeTraceValue(explicit("proof_ref", explicit("proof_key", legacy.auditHash)));
    return {
        intent_id: safeTraceValue(explicit("intent_id", legacy.intentId)),
        owner: safeTraceValue(explicit("owner", null)),
        capability: safeTraceValue(delegation.tool ?? explicit("capability", toolName)),
        source_sha: /^[a-f0-9]{40}$/i.test(sha) ? sha : "UNKNOWN",
        proof_ref: proof,
        proof_verification: "NOT_VERIFIED_AT_ENVELOPE",
        recipe_fingerprint: safeTraceValue(explicit("recipe_fingerprint", null)),
        receipt_ref: receipt,
        next_cursor: safeTraceValue(explicit("next_cursor", explicit("nextCursor", diagnostic.nextCursor)), 240),
    };
}
// Clientes MCP que preferem structuredContent mostram só ele e descartam content.
// Espelha o resultado original ali para a leitura não chegar vazia; content segue intacto.
const MIRROR_MAX_CHARS = 65536;
function mirrorContent(payload) {
    const parts = Array.isArray(payload.content)
        ? payload.content.filter(c => c && c.type === "text" && typeof c.text === "string").map(c => c.text)
        : [];
    if (parts.length === 0)
        return {};
    const text = parts.join("\n");
    if (text.length > MIRROR_MAX_CHARS)
        return { result_truncated: true, result_chars: text.length };
    if (parts.length === 1 && text.trimStart().startsWith("{")) {
        try {
            return { result: JSON.parse(text) };
        }
        catch { /* texto simples abaixo */ }
    }
    return { result: text };
}
export function decorateToolResult(raw, { toolName = "UNKNOWN", correlationId = "UNKNOWN", startedAt = Date.now(), errorCode = "NONE", } = {}) {
    const base = asObject(raw);
    const payload = Object.keys(base).length > 0
        ? base
        : { content: [{ type: "text", text: stringifyFallback(raw) }] };
    const isError = payload.isError === true || errorCode !== "NONE";
    const durationMs = Math.max(0, Date.now() - Number(startedAt || Date.now()));
    const centraldark = {
        schema: "centraldark.tool-call.v1",
        state: isError ? "ERROR" : "SUCCESS",
        ok: !isError,
        tool_name: String(toolName || "UNKNOWN"),
        correlation_id: String(correlationId || "UNKNOWN"),
        duration_ms: durationMs,
        error_state: isError ? "PRESENT" : "NONE",
        error_code: isError ? String(errorCode || "UNCLASSIFIED") : "NONE",
        action_is_proof: false,
        evidence_boundary: "MCP_TOOL_CALL_COMPLETED",
        continuity: continuityFromPayload(payload, toolName),
        activity: visibleToolActivity(payload, errorCode),
    };
    return {
        ...payload,
        isError,
        structuredContent: {
            ...(Object.keys(asObject(payload.structuredContent)).length ? {} : mirrorContent(payload)),
            ...asObject(payload.structuredContent),
            centraldark,
        },
        _meta: {
            ...asObject(payload._meta),
            centraldark,
        },
    };
}
//# sourceMappingURL=tool-result-envelope.js.map