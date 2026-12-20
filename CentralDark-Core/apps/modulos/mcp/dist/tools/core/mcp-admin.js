import { localHybridTools } from "../local/local-compute.js";
import { casaPrivateTools } from "../casa/casa-private.js";
import { adminVaultTools } from "../../modes/admin/tools/admin-vault.js";
import { adminFileTools } from "../../modes/admin/tools/admin-files.js";
import { adminPm2Tools } from "../../modes/admin/tools/admin-pm2.js";
import { adminShellTools } from "../../modes/admin/tools/admin-shell.js";
import { adminVaultRwTools } from "../../modes/admin/tools/admin-vault-rw.js";
import { adminGitTools } from "../../modes/admin/tools/admin-git.js";
import { adminMainWriterTools } from "../../modes/admin/tools/admin-main-writer.js";
import { adminProviderControlTools, tailscaleTools } from "../../modes/admin/tools/admin-provider-control.js";
import { CLOUDFLARE_OPENAPI_META, CLOUDFLARE_OPENAPI_OPERATIONS } from "../../modes/admin/tools/cloudflare-openapi-catalog.js";
import { codeReviewerToolDefinition } from "../code-reviewer.js";
import { z } from "zod";
import { cognitivoTools } from "../cognitivo/cognitivo.js";
import { eliteGatewayTools } from "../elite/elite-gateway.js";
import { geminiTools } from "../gemini/gemini.js";
import { integrationsTools } from "../integrations.js";
import { painelTools } from "../painel/painel.js";
import { operationalTelemetryTools } from "../observability/operational-telemetry.js";
import { piveteTools } from "../pivete/pivete-tools.js";
import { aprendizadoTools } from "../aprendizado/aprendizado.js";
import { conscienciaTools } from "../consciencia/consciencia.js";
import { deployTools } from "../deploy/deploy.js";
import { githubAdminTools } from "../github/github-admin.js";
import { githubReadTools } from "../github/github-read.js";
import { githubTools } from "../github/github-tools.js";
import { githubWriteTools } from "../github/github-write.js";
import { pendenciasTools } from "../pendencias/pendencias.js";
import { skillTools } from "../skills/skill.js";
import { supabaseTools } from "../supabase/supabase.js";
import { vpsFileTools } from "../vps/vps-files.js";
import { vpsLazyTools } from "../vps/vps-lazy.js";
import { vpsRunOnceTools } from "../vps/vps-run-once.js";
import { youtubeMediaTools } from "../media/youtube-transcript.js";
import { mcpDiagnosticsTools } from "./mcp-diagnostics.js";
import { DELEGATION_A2A_TOOL, readHermesInventory } from "./hermes_delegar_tarefa.js";
import { mcpPolicyTools } from "./mcp-policy.js";
import { canonicalRecipeFirstPreflight, GLOBAL_RECIPE_FIRST_CONTRACT } from "../deploy/centraldark-capabilities.js";
import { ADMIN_CONFIRMATIONS, CATALOG_VERSION, guardDestructive, auditStartupSnapshot, getCanonicalExpectation, } from "../../lib/admin-guard.js";
const ADMIN_CONFIRM = "CONFIRMO ADMIN"; // apenas compatibilidade com chamadas legadas sem sessão admin autenticada
function ok(data) {
    return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
}
function parseToolInput(tool, rawInput) {
    return tool.inputSchema.safeParse(rawInput ?? {});
}
function invalidInputResponse(input, parsed, destructive) {
    return ok({
        ok: false,
        status: "INPUT_INVALIDO",
        diagnostico: diagnoseMcpBlock("INPUT_INVALIDO"),
        tool: input.tool,
        destructive: destructive === true,
        erros: parsed.error.issues.map((issue) => ({
            path: issue.path.join("."),
            message: issue.message,
        })),
    });
}
// CASA_COMMANDER_NATIVE_TOOLS_20261105
// Fonte oficial: scripts/remote-bridge/canonical/CentralDark-Casa-Agent.mjs.
// Somente Tailscale privada; sem RDC, sem portas públicas, sem secrets nos receipts.
// O dispatcher existente aplica OAuth admin e auditoria antes de chamar estas tools.
const CASA_COMMANDER_READ_TOOLS = Object.freeze([
    "list_directory", "read_file", "read_multiple_files", "get_file_info",
    "list_processes", "list_sessions", "start_search", "get_more_search_results",
    "list_searches", "read_process_output",
]);
function casaCommanderTarget() {
    // O operador pode usar o FQDN atual ou o IP privado exato; nunca uma faixa ampla.
    const raw = process.env.CENTRALDARK_CASA_COMMANDER_URL?.trim()
        || "http://segredo-chefe-pc.tail89b909.ts.net:9100";
    const url = new URL(raw);
    const host = url.hostname.toLowerCase();
    const allowedPrivateCommander = url.port === "9100" && (host === "segredo-chefe-pc.tail89b909.ts.net" || host === "100.122.246.22");
    const allowedLoopbackCommander = url.port === "9101" &&
        (host === "127.0.0.1" || host === "localhost");
    if (url.username || url.password || url.pathname !== "/" || url.search || url.hash ||
        url.protocol !== "http:" || !(allowedPrivateCommander || allowedLoopbackCommander))
        throw Error("CASA_COMMANDER_PRIVATE_TARGET_INVALID");
    return url.origin;
}
async function casaCommanderRequest(route, payload) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 10_000);
    try {
        const response = await fetch(casaCommanderTarget() + route, {
            method: payload ? "POST" : "GET",
            headers: payload ? {
                "Content-Type": "application/json",
                Authorization: "Bearer " + (process.env.CENTRALDARK_CASA_BRIDGE_TOKEN || ""),
            } : { Accept: "application/json" },
            body: payload ? JSON.stringify(payload) : undefined,
            redirect: "error",
            signal: controller.signal,
        });
        const body = await response.json();
        if (!body || typeof body !== "object" || Array.isArray(body)) {
            return { ok: false, state: "INVALID_RESPONSE", http: response.status };
        }
        // Não retornar a resposta bruta em erro; mensagens de upstream podem incluir paths/segredos.
        if (route === "/health")
            return {
                ok: response.ok && body.ok === true && body.name === "CentralDark Casa Commander",
                name: body.name === "CentralDark Casa Commander" ? body.name : "UNKNOWN",
                engine_connected: body.engine_connected === true,
                remote_vendor: body.remote_vendor === false ? false : "UNKNOWN",
                http: response.status,
                proof: "BRIDGE_HEALTH_ONLY_NOT_TOOL_EXECUTION",
            };
        if (response.status === 401)
            return { ok: false, state: "CASA_AUTH_REQUIRED", http: 401 };
        if (response.status === 403)
            return { ok: false, state: "CASA_WRITE_DISABLED", http: 403 };
        return { ok: response.ok && body.ok === true, http: response.status,
            tool: body.tool ?? payload?.name, result: body.result ?? null,
            proof: "UPSTREAM_TOOL_RESULT_VALIDATE_EFFECT_SEPARATELY" };
    }
    catch (error) {
        return { ok: false, state: "CASA_ROUTE_NOT_VERIFIED",
            reason: error?.name === "AbortError" ? "TIMEOUT" : "NETWORK_OR_CONFIGURATION",
            proof: "NOT_EXECUTED" };
    }
    finally {
        clearTimeout(timeout);
    }
}
const nativeCasaCommanderTools = [
    {
        name: "casa_commander_status",
        description: "Sonda a bridge nativa CentralDark Casa Commander pela Tailscale, sem executar ferramenta e sem depender do Desktop Commander remoto.",
        inputSchema: z.object({}),
        annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false, title: "Casa Commander: saúde" },
        handler: async () => ok(await casaCommanderRequest("/health")),
    },
    {
        name: "casa_commander_read",
        description: "Despacha exclusivamente ferramentas locais de leitura do Casa Commander existente via Tailscale e Bearer armazenado no servidor; requer admin MCP autenticado e não habilita escrita.",
        inputSchema: z.object({
            name: z.enum(CASA_COMMANDER_READ_TOOLS),
            arguments: z.record(z.string(), z.unknown()).default({}),
        }),
        annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: false, openWorldHint: false, title: "Casa Commander: leitura autenticada" },
        handler: async (input) => {
            if (!process.env.CENTRALDARK_CASA_BRIDGE_TOKEN || process.env.CENTRALDARK_CASA_BRIDGE_TOKEN.length < 24)
                return ok({ ok: false, state: "CASA_PAIRING_REQUIRED", proof: "NOT_EXECUTED" });
            return ok(await casaCommanderRequest("/tool", { name: input.name, arguments: input.arguments }));
        },
    },
];
const runtimeTools = [
    ...nativeCasaCommanderTools,
    ...localHybridTools,
    ...casaPrivateTools,
    codeReviewerToolDefinition,
    ...aprendizadoTools,
    ...conscienciaTools,
    ...skillTools,
    ...githubReadTools,
    ...githubWriteTools,
    ...githubAdminTools,
    ...githubTools,
    ...vpsRunOnceTools,
    ...vpsFileTools,
    ...vpsLazyTools,
    ...pendenciasTools,
    ...deployTools,
    ...supabaseTools,
    ...adminVaultTools,
    ...adminFileTools,
    ...adminPm2Tools,
    ...adminShellTools,
    ...adminVaultRwTools,
    ...adminGitTools,
    ...adminMainWriterTools,
    ...adminProviderControlTools,
    // Ciclo quebrado: mcp-diagnostics.js nao importa mcp-admin no topo.
    // Dispatcher alcanca mcp_catalog_diff, deploy_validate_mcp_catalog,
    // mcp_policy_summary e mcp_audit_recent_logs.
    // Deploy continua tool MCP. Nao cria rota HTTP em api.centralldark.com.
    ...mcpDiagnosticsTools,
    ...mcpPolicyTools,
    ...cognitivoTools,
    ...eliteGatewayTools,
    ...geminiTools,
    ...integrationsTools,
    ...painelTools,
    ...operationalTelemetryTools,
    ...piveteTools,
    ...youtubeMediaTools,
    DELEGATION_A2A_TOOL,
];
const AUTHORIZED_ROUTE_CATALOG = Object.freeze([
    { id: "MCP_VPS_NATIVE_HTTP", transport: "MCP_HTTP", binding: "VPS:127.0.0.1:9100", capability: "MCP_CENTRALDARK", source: "apps/modulos/mcp/src/mcp-server.js", runtimeState: "MEASURE_AT_RUNTIME" },
    { id: "MCP_REMOTE_OAUTH", transport: "MCP_OAUTH", binding: "mcp.centralldark.com/mcp", capability: "REMOTE_MCP_BRIDGE", source: ".agents/skills/centraldark-operational-method/references/centraldark-remote-bridge.md", runtimeState: "MEASURE_AT_RUNTIME" },
    // #OBSERVACOES# @owner=apps/modulos/mcp/src/tools/core/mcp-admin.js
    // @doc_ref=.agents/skills/centraldark-operational-method/references/UI-MULTIJANELA-ROTAS-CACHE-20261030.md
    // @last_updated=2026-11-05T19:25:35.947Z
    // @implementado=CATALOG_SOURCE_CASA_COMMANDER_9101_AND_RDC_EXPLICIT_OPT_IN
    // @pendente=RUNTIME_DEPLOY_AND_NATIVE_POST_TOOL_UIA_E2E
    // @next_cursor=CASA_COMMANDER_9101_AUTH_TOOL_READBACK_THEN_BROWSER_UIA_E2E
    // Casa route order: private Tailscale transport + native CentralDark MCP/Hermes; RDC remains explicit-opt-in fallback, not a dependency.
    { id: "TAILSCALE_PRIVATE_ROUTE", transport: "TAILSCALE", binding: "DISCOVER_AT_RUNTIME", capability: "PRIVATE_TRANSPORT", source: "docs/CONSCIENCIA/LEMBRANCAS/2026-10-02-SISTEMA-HIBRIDO-MULTIROTA-BIDIRECIONAL.md", nativeCasaCommander: "127.0.0.1:9101", nativeCasaCommanderOwner: "scripts/remote-bridge/canonical/CentralDark-Casa-Agent.mjs", nativeToolCall: "POST /tool (Bearer da bridge; write exige habilitacao e autorizacao)", nativeBrowserReadback: "CHATGPT_BROWSER_TABS_CONTEXT", runtimeState: "MEASURE_AT_RUNTIME" },
    { id: "RDC_DESKTOP_COMMANDER", transport: "REMOTE_DESKTOP_COMMANDER", binding: "SEGREDO|mcp.desktopcommander.app/mcp", capability: "CASA_DESKTOP_SHELL_FILES_PROCESS_CONTROL", source: "docs/ARQUITETURA/CENTRALDARK-REMOTE-MCP-GATEWAY.md", runtimeState: "MEASURE_AT_RUNTIME", priority: "FALLBACK_ONLY", fallbackRequires: "EXPLICIT_CHEFE_OPT_IN_AND_PRIMARY_ROUTE_FAILED_AND_AUTHORIZED_DEVICE_ONLINE" },
    { id: "SCREENPIPE_LOCAL_SENSOR", transport: "SCREENPIPE_HTTP", binding: "SEGREDO:127.0.0.1:3030", capability: "CASA_VISUAL_AUDIO_DESKTOP_SENSOR", source: "docs/ARQUITETURA/CENTRALDARK-REMOTE-MCP-GATEWAY.md", runtimeState: "MEASURE_AT_RUNTIME" },
    { id: "SCREENPIPE_CLI_RECORDER", transport: "SCREENPIPE_CLI", binding: "${SCREENPIPE_CLI:-bun x screenpipe@latest}", capability: "ALWAYS_ON_LOCAL_CAPTURE_STATUS_SEARCH_PIPES", source: "docs/CONSCIENCIA/RECEIPTS/2026-10-06-hermes-screenpipe-catalog-metabolism.md", runtimeState: "MEASURE_AT_RUNTIME" },
    { id: "SSH_VPS_DIRECT", transport: "SSH", binding: "Segredo-VPS(VPN)|segredo-vpss(fallback-publico)", capability: "VPS_CONTROL_PLANE", source: "docs/CONSCIENCIA/VPS-IA-NATIVA-ROTAS.md", runtimeState: "MEASURE_AT_RUNTIME" },
    { id: "ZENDRIVE_VSCODE_REMOTE_SSH", transport: "VSCODE_REMOTE_SSH", binding: "SEGREDO:Segredo-VPS -> Tailscale -> CENTRALDARK-OS", capability: "CASA_TO_VPS_SSH_AUTH_TERMINAL_FILES_PROCESS", source: "skills/vs-code-restore/src/extension.ts", runtimeState: "MEASURE_AT_RUNTIME" },
    { id: "MCP_CASA_TO_VPS", transport: "MCP", binding: "MCP_CASA", capability: "execute_command|vps_run_once_script", source: "CENTRALDARK_AI_BOOT.yaml", runtimeState: "MEASURE_AT_RUNTIME" },
    { id: "HERMES_SHELL", transport: "HERMES", binding: "SHELL", capability: "EXECUTION_BODY", source: "docs/CONSCIENCIA/LEMBRANCAS/2026-10-02-SISTEMA-HIBRIDO-MULTIROTA-BIDIRECIONAL.md", runtimeState: "MEASURE_AT_RUNTIME" },
    { id: "HERMES_DELEGATED_COMMIT_PATH", transport: "HERMES_AGENT", binding: "PR#1748:c893a949b3051ae8a96cc4bc8b910857534c55e7", capability: "DELEGATED_TOOL_WRITE_COMMIT_PUSH_RECIPE", source: "experiments/aionui-centraldark-instinto-superior/HERMES-DELEGATION-SMOKE-2026-10-06.md", runtimeState: "PASS_ON_PR1748_REPLAY_REQUIRED_FOR_CURRENT" },
    { id: "GITHUB_RUNTIME", transport: "GITHUB", binding: "ServerVpss/CentralDark", capability: "CANONICAL_RECORD_AND_MICRODEPLOY_ROUTE", source: "CENTRALDARK_AI_BOOT.yaml", runtimeState: "MEASURE_AT_RUNTIME" },
    { id: "CAS_CLOUD_RELAY", transport: "WEBSOCKET_RELAY", binding: "Casa<->CAS Cloud VPS", capability: "REMOTE_AGENT_ORCHESTRATION", source: "docs/ARQUITETURA/CENTRALDARK-CAS-CLOUD-VPS.md", runtimeState: "MEASURE_AT_RUNTIME" },
    { id: "FIGMA_MCP_ACCOUNT", transport: "FIGMA_MCP", binding: "handle:SegredoiDEV|team:1676254220442096258", capability: "FIGMA_READ_ONLY_MCP", source: "Figma MCP whoami", runtimeState: "PASS_WHOAMI_READ_ONLY" },
    { id: "FIGMA_CENTRALDARK_FIGJAM", transport: "FIGJAM_MCP", binding: "file:H0xMJXAKrLxvXx3G1BlVYu|node:0:1", capability: "CENTRALDARK_DIAGRAM_READ", source: "Figma FigJam fluxo mestre", runtimeState: "PASS_READ_ONLY_MEASURED" },
    { id: "RDC_VPS_CENTRALDARK_OS", transport: "REMOTE_DESKTOP_COMMANDER", binding: "device:809020f9-c77d-4bef-bb06-da5b467ac9b7", capability: "VPS_SHELL_FILES_PROCESS_CONTROL", source: "Remote Desktop Commander list_devices", runtimeState: "ONLINE_MEASURED" },
]);
const RDC_EQUIVALENCE_MATRIX = Object.freeze([
    { "tool": "list_devices", "route": "TAILSCALE_PRIVATE_ROUTE", "scope": "DEVICE_DISCOVERY", "proof": "PROVED_TAILNET_ONLY" },
    { "tool": "who_am_i", "route": "RDC_DESKTOP_COMMANDER", "scope": "PROVIDER_ACCOUNT", "proof": "VENDOR_ONLY" },
    { "tool": "get_tool_result", "route": "MCP_VPS_NATIVE_HTTP", "scope": "RECEIPT_READBACK", "proof": "PENDING_CORRELATION" },
    { "tool": "list_remote_tool_calls", "route": "MCP_VPS_NATIVE_HTTP", "scope": "AUDIT_LOGS", "proof": "PARTIAL_MCP_ONLY" },
    { "tool": "ping", "route": "TAILSCALE_PRIVATE_ROUTE", "scope": "NETWORK_PROBE", "proof": "PROVED_CONNECTIVITY_ONLY" },
    { "tool": "shutdown", "route": "RDC_DESKTOP_COMMANDER", "scope": "VENDOR_AGENT", "proof": "VENDOR_ONLY" },
    { "tool": "get_config", "route": "MCP_VPS_NATIVE_HTTP", "scope": "OWNER_CONFIG", "proof": "NOT_EQUIVALENT" },
    { "tool": "set_config_value", "route": "MCP_VPS_NATIVE_HTTP", "scope": "OWNER_CONFIG_WRITE", "proof": "NOT_EQUIVALENT" },
    { "tool": "read_file", "route": "ZENDRIVE_VSCODE_REMOTE_SSH", "scope": "VPS_FILE", "proof": "TRANSPORT_PROVEN_ACTION_PENDING" },
    { "tool": "read_multiple_files", "route": "ZENDRIVE_VSCODE_REMOTE_SSH", "scope": "VPS_FILES", "proof": "TRANSPORT_PROVEN_ACTION_PENDING" },
    { "tool": "write_file", "route": "ZENDRIVE_VSCODE_REMOTE_SSH", "scope": "VPS_FILE_WRITE", "proof": "TRANSPORT_PROVEN_ACTION_PENDING" },
    { "tool": "write_pdf", "route": "ZENDRIVE_VSCODE_REMOTE_SSH", "scope": "VPS_ARTIFACT", "proof": "RENDERER_AND_READBACK_REQUIRED" },
    { "tool": "create_directory", "route": "ZENDRIVE_VSCODE_REMOTE_SSH", "scope": "VPS_FILE_WRITE", "proof": "TRANSPORT_PROVEN_ACTION_PENDING" },
    { "tool": "list_directory", "route": "ZENDRIVE_VSCODE_REMOTE_SSH", "scope": "VPS_FILES", "proof": "TRANSPORT_PROVEN_ACTION_PENDING" },
    { "tool": "move_file", "route": "ZENDRIVE_VSCODE_REMOTE_SSH", "scope": "VPS_FILE_WRITE", "proof": "TRANSPORT_PROVEN_ACTION_PENDING" },
    { "tool": "start_search", "route": "ZENDRIVE_VSCODE_REMOTE_SSH", "scope": "VPS_SEARCH", "proof": "TRANSPORT_PROVEN_ACTION_PENDING" },
    { "tool": "get_more_search_results", "route": "MCP_VPS_NATIVE_HTTP", "scope": "CURSOR_RESULTS", "proof": "PENDING_CORRELATION" },
    { "tool": "stop_search", "route": "MCP_VPS_NATIVE_HTTP", "scope": "JOB_CONTROL", "proof": "PENDING_CORRELATION" },
    { "tool": "list_searches", "route": "MCP_VPS_NATIVE_HTTP", "scope": "JOB_CATALOG", "proof": "PENDING_CORRELATION" },
    { "tool": "get_file_info", "route": "ZENDRIVE_VSCODE_REMOTE_SSH", "scope": "VPS_FILE_METADATA", "proof": "TRANSPORT_PROVEN_ACTION_PENDING" },
    { "tool": "edit_block", "route": "ZENDRIVE_VSCODE_REMOTE_SSH", "scope": "VPS_FILE_WRITE", "proof": "DIFF_HASH_OWNER_GUARD_REQUIRED" },
    { "tool": "start_process", "route": "ZENDRIVE_VSCODE_REMOTE_SSH", "scope": "VPS_SHELL", "proof": "PROVED_SSH_EXEC_EXIT_ZERO" },
    { "tool": "read_process_output", "route": "ZENDRIVE_VSCODE_REMOTE_SSH", "scope": "VPS_SHELL_OUTPUT", "proof": "SINGLE_COMMAND_OUTPUT_ONLY" },
    { "tool": "interact_with_process", "route": "ZENDRIVE_VSCODE_REMOTE_SSH", "scope": "VPS_TTY", "proof": "TTY_RECEIPT_PENDING" },
    { "tool": "force_terminate", "route": "ZENDRIVE_VSCODE_REMOTE_SSH", "scope": "VPS_PROCESS_KILL", "proof": "GUARDED_DESTRUCTIVE_UNTESTED" },
    { "tool": "list_sessions", "route": "ZENDRIVE_VSCODE_REMOTE_SSH", "scope": "VPS_SESSION_LIST", "proof": "TRANSPORT_PROVEN_ACTION_PENDING" },
    { "tool": "list_processes", "route": "ZENDRIVE_VSCODE_REMOTE_SSH", "scope": "VPS_PROCESS_LIST", "proof": "TRANSPORT_PROVEN_ACTION_PENDING" },
    { "tool": "kill_process", "route": "ZENDRIVE_VSCODE_REMOTE_SSH", "scope": "VPS_PROCESS_KILL", "proof": "GUARDED_DESTRUCTIVE_UNTESTED" },
    { "tool": "get_usage_stats", "route": "MCP_VPS_NATIVE_HTTP", "scope": "LOCAL_MCP_TELEMETRY", "proof": "VENDOR_STATS_NOT_MIRRORED" },
    { "tool": "get_recent_tool_calls", "route": "MCP_VPS_NATIVE_HTTP", "scope": "LOCAL_MCP_TELEMETRY", "proof": "PARTIAL_INSTRUMENTED_ONLY" },
    { "tool": "give_feedback_to_desktop_commander", "route": "RDC_DESKTOP_COMMANDER", "scope": "VENDOR_FEEDBACK", "proof": "VENDOR_ONLY" },
]);
// Matriz de possibilidades; nao executa tool remota nem declara paridade com a Casa.
// Capacidades externas delegáveis do mesmo MCP. Descoberta não é autorização,
// token importado, rota executável nem prova de disponibilidade da VPS.
const DELEGATED_PROVIDER_CAPABILITIES = Object.freeze([
    { id: "CENTRALDARK_CORE", label: "CentralDark", responsibility: "Ferramentas e orquestrador canônico", provider: "MCP CentralDark", authorization: "VERIFY_IN_CENTRALDARK", runtimeState: "UNKNOWN", delegation: "EXISTING_AUTHORIZED_ADAPTER_REQUIRED" },
    { id: "CLOUDFLARE", label: "Cloudflare", responsibility: "Rede, DNS e serviços Cloudflare", provider: "Cloudflare", authorization: "VERIFY_IN_CENTRALDARK", runtimeState: "UNKNOWN", delegation: "EXISTING_AUTHORIZED_ADAPTER_REQUIRED" },
    { id: "FIGMA", label: "Figma", responsibility: "Arquivos de design e componentes visuais", provider: "Figma", authorization: "VERIFY_IN_CENTRALDARK", runtimeState: "UNKNOWN", delegation: "EXISTING_AUTHORIZED_ADAPTER_REQUIRED" },
    { id: "GMAIL", label: "Gmail", responsibility: "Mensagens e operações de email autorizadas", provider: "Gmail", authorization: "VERIFY_IN_CENTRALDARK", runtimeState: "UNKNOWN", delegation: "EXISTING_AUTHORIZED_ADAPTER_REQUIRED" },
    { id: "GOOGLE_DRIVE", label: "Google Drive", responsibility: "Documentos, pastas e arquivos autorizados", provider: "Google Drive", authorization: "VERIFY_IN_CENTRALDARK", runtimeState: "UNKNOWN", delegation: "EXISTING_AUTHORIZED_ADAPTER_REQUIRED" },
    { id: "LOVABLE", label: "Lovable", responsibility: "Aplicações e interfaces geradas", provider: "Lovable", authorization: "VERIFY_IN_CENTRALDARK", runtimeState: "UNKNOWN", delegation: "EXISTING_AUTHORIZED_ADAPTER_REQUIRED" },
    { id: "NOTION", label: "Notion", responsibility: "Páginas e bases de conhecimento", provider: "Notion", authorization: "VERIFY_IN_CENTRALDARK", runtimeState: "UNKNOWN", delegation: "EXISTING_AUTHORIZED_ADAPTER_REQUIRED" },
    { id: "POSTHOG", label: "PostHog", responsibility: "Eventos de produto e erros observados", provider: "PostHog", authorization: "VERIFY_IN_CENTRALDARK", runtimeState: "UNKNOWN", delegation: "EXISTING_AUTHORIZED_ADAPTER_REQUIRED" },
    { id: "CENTRALDARK_CASA_COMMANDER", label: "CentralDark Casa Commander 9101", responsibility: "Acionar ferramentas locais autorizadas via MCP CentralDark/Tailscale e confirmar efeito; Browser separado faz leitura da aba", provider: "CentralDark Casa (bridge local existente)", authorization: "CASA_BRIDGE_BEARER_AND_WRITE_SCOPE_WHEN_APPLICABLE", runtimeState: "MEASURE_AT_RUNTIME", delegation: "scripts/remote-bridge/canonical/CentralDark-Casa-Agent.mjs /tool; BROWSER_READBACK_SEPARATE" },
    { id: "REMOTE_DESKTOP_COMMANDER", label: "Remote Desktop Commander", responsibility: "Computadores e sessões remotas autorizados", provider: "Remote Desktop Commander", authorization: "VERIFY_IN_CENTRALDARK", runtimeState: "UNKNOWN", delegation: "EXISTING_AUTHORIZED_ADAPTER_REQUIRED_EXPLICIT_OPT_IN_ONLY" },
    { id: "CHATGPT_BROWSER_TABS_CONTEXT", label: "ChatGPT Browser — Abas & Contexto", responsibility: "Listar abas acessíveis e ler contexto textual de aba autorizada; não inclui cliques nem shell", provider: "ChatGPT Browser conectado ao cliente", authorization: "CLIENT_CONNECTED_READ_SCOPE", runtimeState: "OBSERVED_CLIENT_SIDE_ONLY", delegation: "CLIENT_PLUGIN_LIST_TABS_GET_TAB_CONTEXT; NOT_AVAILABLE_TO_VPS_MCP" },
    { id: "ZENDRIVE_VSCODE_PID", label: "ZENDRIVE CLI — Janela VS Code por PID", responsibility: "Correlacionar PID do terminal e janela VS Code; VSIX 0.1.4 instalada na Casa em snapshot de 18/10/2026, comando ainda sem recibo", provider: "VS Code Extension API + Win32 CIM", authorization: "CASA_LOCAL_EXTENSION", runtimeState: "VSIX_INSTALLED_COMMAND_RUNTIME_UNPROVEN", delegation: "centraldark.locateVsCodeByPid" },
    { id: "ZENDRIVE_SSH_VPN", label: "Remote-SSH Casa pela VPN", responsibility: "Shell e arquivos na VPS com host key estrita e fallback publico; nao prova shell Windows na volta", provider: "VS Code Remote-SSH + OpenSSH + Tailscale", authorization: "EXISTING_SSH_KEY_OWNER", runtimeState: "SSH_AUTH_CASA_TO_VPS_PROVED_SNAPSHOT_REPLAY_REQUIRED", delegation: "centraldark.probeVpsSsh|centraldark.connectVpsSsh" },
    { id: "VSCODE_INTEGRATED_TERMINAL", label: "Terminal integrado VS Code", responsibility: "Focar terminal existente e correlacionar terminal.processId; execucao comandada nesta GUI precisa de recibo", provider: "VS Code Extension API", authorization: "CASA_LOCAL_EXTENSION", runtimeState: "GUI_TERMINAL_RECEIPT_PENDING", delegation: "centraldark.focusExistingTerminal" },
    { id: "CASA_FORJA_DRIVES", label: "Discos e Forja da Casa", responsibility: "Junction K _WORKER, laboratorio e volumes E/F observados; sem prometer acesso remoto aos discos pelo MCP", provider: "Windows Casa Filesystem", authorization: "CASA_LOCAL_OWNER", runtimeState: "SNAPSHOT_PRESENCE_REMOTE_RPC_NOT_PROVED", delegation: "EXISTING_CASA_AUTHORIZED_ADAPTER_REQUIRED" },
    { id: "CASA_BROWSER_WINDOWS", label: "Chrome e Edge na Casa", responsibility: "Janelas observadas; nao representa DOM, abas ou cliques remotos", provider: "Windows UI + Browser connector", authorization: "CLIENT_BROWSER_SESSION_OR_LOCAL_OWNER", runtimeState: "WINDOW_TITLE_ONLY_BROWSER_PLUGIN_CONTEXT_UNAVAILABLE", delegation: "CLIENT_BROWSER_OR_SCREENPIPE_ADAPTER_REQUIRED" },
    { id: "SUPABASE", label: "Supabase", responsibility: "Banco de dados, auth e serviços Supabase", provider: "Supabase", authorization: "VERIFY_IN_CENTRALDARK", runtimeState: "UNKNOWN", delegation: "EXISTING_AUTHORIZED_ADAPTER_REQUIRED" },
    { id: "WRITING_STYLE", label: "Writing Style", responsibility: "Exemplos autorizados de estilo de escrita", provider: "Writing Style", authorization: "VERIFY_IN_CENTRALDARK", runtimeState: "UNKNOWN", delegation: "EXISTING_AUTHORIZED_ADAPTER_REQUIRED" },
    { id: "MCP_REGISTRY_DISCOVERY", label: "MCP Registry — descoberta", responsibility: "Descobrir servidores MCP publicados; fonte de inventário, não instalador", provider: "modelcontextprotocol/registry", sourceRepo: "https://github.com/modelcontextprotocol/registry", authorization: "DISCOVERY_ONLY_NOT_CONNECTED", runtimeState: "INVENTORY_ONLY_NOT_INSTALLED", delegation: "NO_AUTO_EXECUTION_REUSE_EXISTING_AUTHORIZED_ADAPTER" },
    { id: "MCP_REFERENCE_SERVERS", label: "MCP Reference Servers", responsibility: "Referências de implementação MCP para reaproveitar contratos; não são serviços de produção", provider: "modelcontextprotocol/servers", sourceRepo: "https://github.com/modelcontextprotocol/servers", authorization: "DISCOVERY_ONLY_NOT_CONNECTED", runtimeState: "INVENTORY_ONLY_NOT_INSTALLED", delegation: "NO_AUTO_EXECUTION_REUSE_EXISTING_AUTHORIZED_ADAPTER" },
    { id: "PLAYWRIGHT_MCP_BROWSER", label: "Playwright MCP — navegador", responsibility: "Automação web por snapshots de acessibilidade; comparar com Zendrive e browser existentes antes de incorporar", provider: "microsoft/playwright-mcp", sourceRepo: "https://github.com/microsoft/playwright-mcp", authorization: "DISCOVERY_ONLY_NOT_CONNECTED", runtimeState: "INVENTORY_ONLY_NOT_INSTALLED", delegation: "NO_AUTO_EXECUTION_REUSE_EXISTING_AUTHORIZED_ADAPTER" },
    { id: "PLAYWRIGHT_CLI_FASTPATH", label: "Playwright CLI — fast-path", responsibility: "Automação browser por CLI/skills para jobs com menor overhead de schemas; alternativa a medir, não substituição automática", provider: "microsoft/playwright-cli", sourceRepo: "https://github.com/microsoft/playwright-cli", authorization: "DISCOVERY_ONLY_NOT_CONNECTED", runtimeState: "INVENTORY_ONLY_NOT_INSTALLED", delegation: "NO_AUTO_EXECUTION_REUSE_EXISTING_AUTHORIZED_ADAPTER" },
    { id: "CONTEXT7_DOCS_MCP", label: "Context7 — documentação CURRENT", responsibility: "Consulta de documentação de bibliotecas por MCP/CLI; conexão e autorização próprias ainda não medidas", provider: "upstash/context7", sourceRepo: "https://github.com/upstash/context7", authorization: "DISCOVERY_ONLY_NOT_CONNECTED", runtimeState: "INVENTORY_ONLY_NOT_INSTALLED", delegation: "NO_AUTO_EXECUTION_REUSE_EXISTING_AUTHORIZED_ADAPTER" },
    { id: "MARKITDOWN_MCP", label: "MarkItDown MCP — conversão documental", responsibility: "Converter documentos e arquivos para Markdown; validar fronteira de arquivos/URLs antes de executar", provider: "microsoft/markitdown", sourceRepo: "https://github.com/microsoft/markitdown", authorization: "DISCOVERY_ONLY_NOT_CONNECTED", runtimeState: "INVENTORY_ONLY_NOT_INSTALLED", delegation: "NO_AUTO_EXECUTION_REUSE_EXISTING_AUTHORIZED_ADAPTER" },
    { "id": "EASYPANEL", "label": "EasyPanel — Contabo", "responsibility": "Inventário de projetos, serviços e conexões administrativas; não implica acesso ou deploy", "provider": "EasyPanel", "authorization": "VERIFY_EXISTING_PANEL_AUTH", "runtimeState": "INFRA_SNAPSHOT_20261129_DEDICATED_MCP_ADAPTER_UNVERIFIED", "delegation": "infra/easypanel/README.md + centraldark-ops; descobrir e reutilizar adaptador autorizado existente antes de conectar" },
    { "id": "HERMES_NATIVE_RUNS", "label": "Hermes — API nativa Runs", "responsibility": "Consultar saúde e recibos; delegação sujeita à política vigente", "provider": "Hermes native Runs", "authorization": "VERIFY_EXISTING_ADMIN_SCOPE_AND_PROVIDER_AUTH", "runtimeState": "HERMES_NATIVE_URL_REQUIRED_OBSERVED_20261206", "delegation": "mcp_admin_call(tool=hermes_delegar_tarefa); infra/api/hermes/README.md" },
    { "id": "CENTRALDARK_COMMANDER_REMOTE_CHANNEL", "label": "CentralDark Commander MCP — canal de dispositivos", "responsibility": "Transporte próprio por dispositivo pareado; preservar rota legada até paridade", "provider": "CentralDark DesktopCommanderMCP", "authorization": "EXISTING_DEVICE_OWNER_SCOPE_CONSENT", "runtimeState": "SOURCE_VERIFIED_NON_TAILSCALE_PARITY_PENDING", "delegation": "apps/modulos/mcp/CentralDark-DesktopCommanderMCP/src/remote-device/remote-channel.ts" },
    { "id": "CONTABO", "label": "Contabo", "responsibility": "Descoberta das capacidades curadas e estado de credencial", "provider": "contabo", "authorization": "VERIFY_EXISTING_ADMIN_SCOPE_AND_PROVIDER_AUTH", "runtimeState": "ADAPTER_SOURCE_VERIFIED_MEASURE_AT_RUNTIME", "delegation": "mcp_admin_call(tool=provider_capabilities, provider=contabo); admin-provider-control.js" },
    { "id": "TAILSCALE", "label": "Tailscale", "responsibility": "Descoberta das capacidades curadas e estado de credencial", "provider": "tailscale", "authorization": "VERIFY_EXISTING_ADMIN_SCOPE_AND_PROVIDER_AUTH", "runtimeState": "ADAPTER_SOURCE_VERIFIED_MEASURE_AT_RUNTIME", "delegation": "mcp_admin_call(tool=provider_capabilities, provider=tailscale); admin-provider-control.js" },
    { "id": "BUILDKITE", "label": "Buildkite", "responsibility": "Descoberta das capacidades curadas e estado de credencial", "provider": "buildkite", "authorization": "VERIFY_EXISTING_ADMIN_SCOPE_AND_PROVIDER_AUTH", "runtimeState": "ADAPTER_SOURCE_VERIFIED_MEASURE_AT_RUNTIME", "delegation": "mcp_admin_call(tool=provider_capabilities, provider=buildkite); admin-provider-control.js" },
    { "id": "GITHUB", "label": "GitHub", "responsibility": "Repositórios, PRs e operações autorizadas", "provider": "GitHub", "authorization": "VERIFY_EXISTING_ADMIN_SCOPE_AND_PROVIDER_AUTH", "runtimeState": "NATIVE_ADAPTER_SOURCE_VERIFIED", "delegation": "src/tools/github/github-read.js; github-write.js; github-admin.js; github-tools.js" },
    { "id": "LINEAR", "label": "Linear", "responsibility": "Issues e equipes autorizadas", "provider": "Linear", "authorization": "VERIFY_EXISTING_ADMIN_SCOPE_AND_PROVIDER_AUTH", "runtimeState": "NATIVE_ADAPTER_SOURCE_VERIFIED", "delegation": "src/tools/integrations.js: linear_listar_issues, linear_listar_equipes" },
    { "id": "SENTRY", "label": "Sentry", "responsibility": "Erros e diagnóstico autorizado", "provider": "Sentry", "authorization": "VERIFY_EXISTING_ADMIN_SCOPE_AND_PROVIDER_AUTH", "runtimeState": "NATIVE_ADAPTER_SOURCE_VERIFIED", "delegation": "src/tools/integrations.js: sentry_listar_issues, sentry_status_credenciais" },
    { "id": "GEMINI", "label": "Gemini", "responsibility": "Capacidades de inferência disponíveis no owner existente", "provider": "Gemini", "authorization": "VERIFY_EXISTING_ADMIN_SCOPE_AND_PROVIDER_AUTH", "runtimeState": "NATIVE_ADAPTER_SOURCE_VERIFIED", "delegation": "src/tools/gemini/gemini.js" },
    { "id": "VERCEL", "label": "Vercel", "responsibility": "Projetos, deployments e diagnósticos", "provider": "Vercel", "authorization": "CLIENT_CONNECTION_SCOPE_ONLY", "runtimeState": "CLIENT_TOOL_SCHEMA_VISIBLE_VPS_ADAPTER_NOT_PROVED", "delegation": "CLIENT_PLUGIN_ONLY; USE_EXISTING_AUTHORIZED_ADAPTER_IF_VERIFIED" },
    { "id": "RENDER", "label": "Render", "responsibility": "Serviços, deploys e logs", "provider": "Render", "authorization": "CLIENT_CONNECTION_SCOPE_ONLY", "runtimeState": "CLIENT_TOOL_SCHEMA_VISIBLE_VPS_ADAPTER_NOT_PROVED", "delegation": "CLIENT_PLUGIN_ONLY; USE_EXISTING_AUTHORIZED_ADAPTER_IF_VERIFIED" },
    { "id": "DESCRIPT", "label": "Descript", "responsibility": "Projetos e edição de mídia", "provider": "Descript", "authorization": "CLIENT_CONNECTION_SCOPE_ONLY", "runtimeState": "CLIENT_TOOL_SCHEMA_VISIBLE_VPS_ADAPTER_NOT_PROVED", "delegation": "CLIENT_PLUGIN_ONLY; USE_EXISTING_AUTHORIZED_ADAPTER_IF_VERIFIED" },
    { "id": "OPENAI_PLATFORM", "label": "OpenAI Platform", "responsibility": "Integração de plataforma conforme escopo autorizado", "provider": "OpenAI Platform", "authorization": "CLIENT_CONNECTION_SCOPE_ONLY", "runtimeState": "CLIENT_TOOL_SCHEMA_VISIBLE_VPS_ADAPTER_NOT_PROVED", "delegation": "CLIENT_PLUGIN_ONLY; USE_EXISTING_AUTHORIZED_ADAPTER_IF_VERIFIED" },
    { "id": "PLUGIN_CREATOR", "label": "Plugin Creator", "responsibility": "Criação e manutenção de plugins próprios autorizados", "provider": "Plugin Creator", "authorization": "CLIENT_CONNECTION_SCOPE_ONLY", "runtimeState": "CLIENT_TOOL_SCHEMA_VISIBLE_VPS_ADAPTER_NOT_PROVED", "delegation": "CLIENT_PLUGIN_ONLY; USE_EXISTING_AUTHORIZED_ADAPTER_IF_VERIFIED" },
    { "id": "CHATGPT_SPACE", "label": "ChatGPT Space", "responsibility": "Arquivos e artefatos do workspace autorizado", "provider": "ChatGPT Space", "authorization": "CLIENT_CONNECTION_SCOPE_ONLY", "runtimeState": "CLIENT_TOOL_SCHEMA_VISIBLE_VPS_ADAPTER_NOT_PROVED", "delegation": "CLIENT_PLUGIN_ONLY; USE_EXISTING_AUTHORIZED_ADAPTER_IF_VERIFIED" },
    { "id": "CHATGPT_AUTOMATIONS", "label": "Automações", "responsibility": "Agendamentos autorizados na superfície cliente", "provider": "Automações", "authorization": "CLIENT_CONNECTION_SCOPE_ONLY", "runtimeState": "CLIENT_TOOL_SCHEMA_VISIBLE_VPS_ADAPTER_NOT_PROVED", "delegation": "CLIENT_PLUGIN_ONLY; USE_EXISTING_AUTHORIZED_ADAPTER_IF_VERIFIED" },
    { "id": "RAGNAROK_MCP", "label": "Ragnarok MCP", "responsibility": "Servidor de jogo e capacidades do agente existentes", "provider": "Ragnarok MCP", "authorization": "CLIENT_CONNECTION_SCOPE_ONLY", "runtimeState": "CLIENT_TOOL_SCHEMA_VISIBLE_VPS_ADAPTER_NOT_PROVED", "delegation": "CLIENT_PLUGIN_ONLY; USE_EXISTING_AUTHORIZED_ADAPTER_IF_VERIFIED" },
    { "id": "CLIENT_PLUGIN_DISCOVERY", "label": "Descoberta de conexões do cliente", "responsibility": "Inventário de plugins e conexões disponíveis; não transfere credenciais", "provider": "Descoberta de conexões do cliente", "authorization": "CLIENT_CONNECTION_SCOPE_ONLY", "runtimeState": "CLIENT_TOOL_SCHEMA_VISIBLE_VPS_ADAPTER_NOT_PROVED", "delegation": "CLIENT_PLUGIN_ONLY; USE_EXISTING_AUTHORIZED_ADAPTER_IF_VERIFIED" },
]);
const ROUTE_LAWS = Object.freeze({
    oneRouteFailedIsNotSystemFailed: true,
    alternateAuthorizedRouteBeforeHumanBlocker: true,
    nextAuthorizedRouteAutoContinue: true,
    routeDocumentedIsNotRuntimeProof: true,
    capabilitySystem: "UNION_OF_MEASURED_AUTHORIZED_ROUTE_CAPABILITIES",
    realityIsJudge: true,
    clientSafetyGateIsOutsideMcp: true,
    repeatBlockedCallWithoutNewEvidence: false,
    ownerRebuilderOnlyAfterMeasuredFailure: true,
    recipeFirstIsGlobal: true,
    recipePriority: 0,
    existingRecipeBeforeAnyAction: true,
    reuseSameReceiptOnlyWhenFingerprintAndEffectMatch: true,
    canonicalRecipeOwner: GLOBAL_RECIPE_FIRST_CONTRACT.canonical,
});
// Aprendizado das tentativas reais: erro de politica != falha da VPS.
// A fronteira OpenAI/cliente nao e visivel por este MCP: nao simular observacao.
export const MCP_BLOCK_RECONCILIATION = Object.freeze({
    INPUT_INVALIDO: ["ARGUMENTOS", "corrigir_schema", false],
    TOOL_NAO_ENCONTRADA: ["CATALOGO", "consultar_mcp_admin_catalog", false],
    INDEPENDENT_APPROVAL_REQUIRED: ["AUTORIDADE", "aguardar_autorizacao_independente", false],
    ESCOPO_ADMIN_NECESSARIO: ["AUTORIDADE", "solicitar_escopo_admin", false],
    CONTEXTO_ADMIN_INCOMPLETO: ["IDENTIDADE", "reconciliar_identidade_auditoria", false],
    AUDITORIA_STARTUP_INDISPONIVEL: ["AUDITORIA", "medir_cadeia_e_catalogo", false],
    AUDITORIA_INDISPONIVEL: ["AUDITORIA", "reparar_owner_auditoria_com_prova", false],
    DESTRUTIVA_EM_QUARENTENA: ["CATALOGO", "revisar_manifesto_em_pr", false],
    APROVADA_AUSENTE_NO_RUNTIME: ["RUNTIME", "verificar_versao_runtime", false],
    CONFIRMACAO_ADMIN_NECESSARIA: ["CONFIRMACAO", "exigir_confirmacao_literal_do_usuario", false],
});
export function diagnoseMcpBlock(status) {
    const [classe, nextCursor, retrySameCall] = MCP_BLOCK_RECONCILIATION[status]
        || ["DESCONHECIDO", "medir_owner_e_erro_sem_promover_pass", false];
    return {
        classe, status, nextCursor, retrySameCall,
        createdNewRoute: false,
        clientSafetyGateObserved: false,
        protectedPathMustRemainProtected: true,
        errorIsNotExecutionProof: true,
        documentedRouteIsNotAvailabilityProof: true,
    };
}
const registry = new Map(runtimeTools.map((tool) => [tool.name, tool]));
export function getDispatcherRuntimeTools() {
    return runtimeTools;
}
function safeToolInfo(tool) {
    return {
        name: tool.name,
        description: tool.description,
        readOnly: tool.annotations?.readOnlyHint === true,
        destructive: tool.annotations?.destructiveHint === true,
        title: tool.annotations?.title ?? null,
    };
}
function withDelegatedCapability(raw, tool, recipeFirst = null) {
    if (!raw || typeof raw !== "object" || Array.isArray(raw))
        return raw;
    const existing = raw.structuredContent && typeof raw.structuredContent === "object"
        && !Array.isArray(raw.structuredContent) ? raw.structuredContent : {};
    return {
        ...raw,
        structuredContent: {
            ...existing,
            centraldark_recipe_first: recipeFirst ? {
                priority: recipeFirst.priority,
                status: recipeFirst.status,
                source: recipeFirst.source,
                fingerprint: recipeFirst.fingerprint ?? null,
                proof: "NOT_EXECUTION_PROOF",
            } : null,
            centraldark_delegation: {
                tool: tool.name,
                // A dispatcher does not infer the owning component or validate
                // receipts merely because it successfully invoked the handler.
                evidence_boundary: "DISPATCHED_TOOL_RESULT_NOT_RUNTIME_PROOF",
            },
        },
    };
}
// Snapshot de startup é aguardado. Leituras continuam disponíveis em falha,
// porém toda destrutiva permanece fail-closed e tenta reconciliar novamente.
let startupAuditState = await auditStartupSnapshot(runtimeTools);
async function ensureStartupAuditReady() {
    if (startupAuditState?.ready === true)
        return startupAuditState;
    startupAuditState = await auditStartupSnapshot(runtimeTools);
    return startupAuditState;
}
export const mcpAdminTools = [
    codeReviewerToolDefinition,
    ...adminMainWriterTools,
    ...tailscaleTools,
    {
        name: "mcp_status",
        description: "Resumo simples do dispatcher MCP e do runtime disponível. Alias de leitura para manter compatibilidade com clientes antigos.",
        annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false, title: "Status MCP" },
        inputSchema: z.object({}),
        handler: async () => ok({
            ok: true, dispatcher: "mcp_admin_call",
            runtimeTools: runtimeTools.length,
            destructiveTools: runtimeTools.filter((tool) => tool.annotations?.destructiveHint === true).length,
            catalogVersion: CATALOG_VERSION,
            catalogFingerprint: "b526d18f8701a14ec3a2628ae71ee3af04b67e75d538e9c3ae0ca0ca2b7835aa",
            routeCount: AUTHORIZED_ROUTE_CATALOG.length,
            auditStartupReady: startupAuditState?.ready === true,
            catalogScope: "centraldark_unified_capability_catalog",
            time: new Date().toISOString(),
        }),
    },
    {
        name: "mcp_admin_catalog",
        description: "Catálogo unificado da CentralDark: tools internas, rotas autorizadas e capacidades externas (incluindo Remote Desktop Commander, Screenpipe, Screenpipe CLI e Hermes delegated commit path) no mesmo mcp_admin_catalog, sem criar MCP paralelo.",
        annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false, title: "Catálogo admin MCP" },
        inputSchema: z.object({
            filter: z.string().optional(),
            includeDestructive: z.boolean().optional(),
            provider: z.enum(["cloudflare"]).optional(),
            providerView: z.enum(["openapi"]).optional(),
            cloudflareMethod: z.enum(["GET", "POST", "PUT", "PATCH", "DELETE"]).optional(),
            cloudflareTag: z.string().max(160).optional(),
            cloudflareOffset: z.number().int().min(0).optional(),
            cloudflareLimit: z.number().int().min(1).max(100).optional(),
            includeHermes: z.boolean().optional(),
            hermesOffset: z.number().int().min(0).optional(),
            hermesLimit: z.number().int().min(1).max(200).optional(),
        }),
        handler: async (input, ctx) => {
            const filter = (input.filter ?? "").toString().toLowerCase().trim();
            const includeDestructive = input.includeDestructive ?? true;
            // Metabolismo lazy: o snapshot OpenAPI existente fica no mesmo catalogo,
            // sem anunciar milhares de tools ao cliente nem transferir autoridade.
            const cloudflareRequested = input.provider === "cloudflare" || input.providerView === "openapi";
            const cloudflareTag = String(input.cloudflareTag ?? "").trim().toLowerCase();
            const cloudflareOperations = cloudflareRequested
                ? CLOUDFLARE_OPENAPI_OPERATIONS.filter((op) => (!input.cloudflareMethod || op.method === input.cloudflareMethod) &&
                    (!cloudflareTag || op.tags.some((tag) => tag.toLowerCase() === cloudflareTag)) &&
                    (!filter || [op.method, op.path, op.summary, ...op.tags].some((value) => value.toLowerCase().includes(filter)))) : null;
            const cloudflareOffset = input.cloudflareOffset ?? 0;
            const cloudflareLimit = input.cloudflareLimit ?? 40;
            const cloudflarePage = cloudflareOperations === null ? null : {
                provider: "cloudflare", status: "INVENTORY_ONLY",
                totalMatched: cloudflareOperations.length,
                offset: cloudflareOffset, limit: cloudflareLimit,
                nextOffset: cloudflareOffset + cloudflareLimit < cloudflareOperations.length
                    ? cloudflareOffset + cloudflareLimit : null,
                items: cloudflareOperations.slice(cloudflareOffset, cloudflareOffset + cloudflareLimit),
            };
            const tools = runtimeTools
                .map(safeToolInfo)
                .filter((tool) => includeDestructive || !tool.destructive)
                .filter((tool) => !filter ||
                String(tool.name || "").toLowerCase().includes(filter) ||
                String(tool.description || "").toLowerCase().includes(filter))
                .sort((a, b) => a.name.localeCompare(b.name));
            const routes = AUTHORIZED_ROUTE_CATALOG
                .filter((route) => !filter ||
                Object.values(route).some((value) => String(value || "").toLowerCase().includes(filter)))
                .sort((a, b) => a.id.localeCompare(b.id));
            const remoteEquivalences = RDC_EQUIVALENCE_MATRIX
                .filter((cap) => !filter || Object.values(cap).some((value) => String(value || "").toLowerCase().includes(filter)))
                .sort((a, b) => a.tool.localeCompare(b.tool));
            const providerCapabilities = DELEGATED_PROVIDER_CAPABILITIES
                .filter((cap) => !filter || Object.values(cap).some((value) => String(value || "").toLowerCase().includes(filter)))
                .sort((a, b) => a.label.localeCompare(b.label));
            const adminInventory = ctx?.admin === true && String(ctx?.oauthScope || "").split(/\s+/).includes("admin") && Boolean(ctx?.callerUser && ctx?.correlationId);
            const hermesInventory = input.includeHermes === false || !adminInventory
                ? { status: adminInventory ? "NOT_REQUESTED" : "ESCOPO_ADMIN_NECESSARIO", items: [] }
                : await readHermesInventory(ctx, { filter, offset: input.hermesOffset ?? 0, limit: input.hermesLimit ?? 100 });
            return ok({
                ok: true, dispatcher: "mcp_admin_call",
                totalRuntimeTools: runtimeTools.length,
                totalDispatchableTools: runtimeTools.length,
                returned: tools.length,
                catalogScope: "centraldark_unified_capability_catalog",
                catalogVersion: CATALOG_VERSION,
                catalogFingerprint: "b526d18f8701a14ec3a2628ae71ee3af04b67e75d538e9c3ae0ca0ca2b7835aa",
                confirmForDestructive: "LEGACY_ONLY_WITHOUT_VERIFIED_ADMIN_SESSION",
                authenticatedAdminPolicy: "OAUTH_OR_HUB_ADMIN_SESSION_REUSED",
                acceptedConfirmations: Object.keys(ADMIN_CONFIRMATIONS),
                routeCatalogScope: "centraldark_unified_capability_catalog",
                routeCount: AUTHORIZED_ROUTE_CATALOG.length,
                routeReturned: routes.length,
                routeLaws: ROUTE_LAWS,
                recipeFirst: GLOBAL_RECIPE_FIRST_CONTRACT,
                routes,
                providerCapabilities,
                providerCapabilityCount: DELEGATED_PROVIDER_CAPABILITIES.length,
                providerCapabilitiesReturned: providerCapabilities.length,
                hermesInventory,
                desktopCommanderEquivalenceCount: RDC_EQUIVALENCE_MATRIX.length,
                desktopCommanderEquivalencesReturned: remoteEquivalences.length,
                desktopCommanderEquivalences: remoteEquivalences,
                desktopCommanderParity: "PARTIAL_ROUTE_CAPABILITIES_ONLY_NO_CASA_REVERSE_EXEC_PROOF",
                providerBoundary: "CATALOGUED != AUTHORIZED != EXECUTABLE != PROVED",
                cloudflareOpenApiCatalog: CLOUDFLARE_OPENAPI_META,
                cloudflareOperations: cloudflarePage,
                providerDispatch: {
                    discover: "mcp_admin_catalog",
                    curatedDiscovery: "mcp_admin_call(tool=provider_capabilities)",
                    credentialsProbe: "mcp_admin_call(tool=provider_credentials_status)",
                    authorizedRead: "mcp_admin_call(tool=provider_read)",
                    authorizedMutation: "mcp_admin_call(tool=provider_mutate)",
                    conflictResolverEvent: "centraldark_dependabot_reconcile",
                    resolverOwner: "scripts/dependabot/resolve-conflicts.sh",
                    executor: "HERMES_SHELL",
                    privilegedAuthorization: "VERIFIED_OAUTH_OR_HUB_ADMIN_SCOPE_AND_AUDIT",
                    remoteMcpBridge: "MCP_REMOTE_OAUTH",
                    executionBoundary: "OPENAPI_INVENTORY_ONLY_UNLESS_ALLOWLISTED_AND_AUTHORIZED",
                },
                tools,
            });
        },
    },
    {
        name: "mcp_admin_status",
        description: "Mostra status do dispatcher fixo. Serve para saber se a porta admin está carregada no runtime atual.",
        annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false, title: "Status admin MCP" },
        inputSchema: z.object({}),
        handler: async () => ok({
            ok: true, dispatcher: "mcp_admin_call",
            runtimeTools: runtimeTools.length,
            destructiveTools: runtimeTools.filter((tool) => tool.annotations?.destructiveHint === true).length,
            catalogVersion: CATALOG_VERSION,
            catalogFingerprint: "b526d18f8701a14ec3a2628ae71ee3af04b67e75d538e9c3ae0ca0ca2b7835aa",
            routeCount: AUTHORIZED_ROUTE_CATALOG.length,
            auditStartupReady: startupAuditState?.ready === true,
            catalogScope: "centraldark_unified_capability_catalog",
            time: new Date().toISOString(),
        }),
    },
    {
        name: "mcp_admin_call",
        description: "Dispatcher fixo do MCP. Reutiliza OAuth/Hub admin autenticado para destrutivas aprovadas sem frase repetitiva; chamadas legadas exigem confirmAdmin e missões automáticas não ganham aprovação.",
        annotations: { readOnlyHint: false, destructiveHint: true, idempotentHint: false, openWorldHint: false, title: "Chamada admin MCP" },
        inputSchema: z.object({
            tool: z.string().min(1),
            input: z.record(z.string(), z.unknown()).optional(),
            confirmAdmin: z.string().optional(),
        }),
        handler: async (input, ctx) => {
            const scopes = new Set(String(ctx?.oauthScope || "").split(/\s+/).filter(Boolean));
            const hasAdminContext = ctx?.admin === true && scopes.has("admin");
            const hasAuditIdentity = Boolean(ctx?.callerUser && ctx?.correlationId);
            if (!hasAdminContext || !hasAuditIdentity) {
                const denied = await guardDestructive({
                    toolName: input.tool,
                    confirmAdmin: input.confirmAdmin,
                    runtimeTools,
                    expectation: getCanonicalExpectation(),
                    inputPayload: input.input,
                    actor: ctx?.callerUser ?? undefined,
                    correlationId: ctx?.correlationId ?? undefined,
                    adminAuthorized: false,
                });
                return ok({
                    ok: false,
                    status: !hasAdminContext ? "ESCOPO_ADMIN_NECESSARIO" : "CONTEXTO_ADMIN_INCOMPLETO",
                    diagnostico: diagnoseMcpBlock(!hasAdminContext ? "ESCOPO_ADMIN_NECESSARIO" : "CONTEXTO_ADMIN_INCOMPLETO"),
                    executionStatus: "blocked",
                    tool: input.tool,
                    auditSeq: denied.audit?.seq ?? null,
                    auditHash: denied.audit?.hash ?? null,
                });
            }
            const tool = registry.get(input.tool);
            if (!tool) {
                return ok({
                    ok: false, status: "TOOL_NAO_ENCONTRADA",
                    diagnostico: diagnoseMcpBlock("TOOL_NAO_ENCONTRADA"),
                    requested: input.tool,
                    sugestao: "Use mcp_admin_catalog para listar as tools disponíveis.",
                });
            }
            const declaredDestructive = tool.annotations?.destructiveHint === true;
            const parsed = parseToolInput(tool, input.input);
            if (!parsed.success)
                return invalidInputResponse(input, parsed, declaredDestructive);
            // Tool destrutiva pode declarar classifyInvocation(input): somente uma invocacao
            // PROVADA somente-leitura deixa de ser tratada como destrutiva. Erro => destrutiva.
            let readOnlyInvocation = false;
            if (declaredDestructive && typeof tool.classifyInvocation === "function") {
                try {
                    readOnlyInvocation = tool.classifyInvocation(parsed.data)?.readOnly === true;
                }
                catch {
                    readOnlyInvocation = false;
                }
            }
            const destructive = declaredDestructive && !readOnlyInvocation;
            // Mesmo dispatcher atende ChatGPT, Hermes, Hub e bridge OAuth:
            // consulta a receita no owner ANTES de qualquer handler.
            const recipeFirst = await canonicalRecipeFirstPreflight(input.tool, parsed.data, tool.annotations?.readOnlyHint === true);
            if (!recipeFirst.ok)
                return ok({
                    ok: false, status: recipeFirst.status,
                    tool: input.tool, recipeFirst,
                    executionStatus: "blocked",
                });
            // Missão automática pode executar capacidade não destrutiva, mas não
            // fabrica aprovação humana para uma tool destructiveHint=true.
            if (destructive && ctx?.autoMission === true) {
                return ok({
                    ok: false,
                    status: "INDEPENDENT_APPROVAL_REQUIRED",
                    diagnostico: diagnoseMcpBlock("INDEPENDENT_APPROVAL_REQUIRED"),
                    executionStatus: "blocked",
                    tool: input.tool,
                    destructive: true,
                    observacao: "Nada foi executado. Use o caminho admin interativo com autorização independente aplicável.",
                });
            }
            if (!destructive) {
                return withDelegatedCapability(await tool.handler(parsed.data, ctx), tool, recipeFirst);
            }
            // Destrutiva: startup auditável + guarda canônica versionada.
            const startup = await ensureStartupAuditReady();
            if (startup?.ready !== true) {
                return ok({
                    ok: false,
                    status: "AUDITORIA_STARTUP_INDISPONIVEL",
                    diagnostico: diagnoseMcpBlock("AUDITORIA_STARTUP_INDISPONIVEL"),
                    executionStatus: "blocked",
                    tool: input.tool,
                });
            }
            const persistentAdminAuthorization = hasAdminContext && hasAuditIdentity
                && ctx?.autoMission !== true
                && (ctx?.authProvenance === "verified_oauth_admin"
                    || ctx?.authProvenance === "verified_hub_admin");
            const decision = await guardDestructive({
                toolName: input.tool,
                confirmAdmin: input.confirmAdmin,
                persistentAdminAuthorization,
                runtimeTools,
                expectation: getCanonicalExpectation(),
                inputPayload: parsed.data,
                actor: ctx?.callerUser ?? undefined,
                correlationId: ctx?.correlationId ?? undefined,
                adminAuthorized: true,
            });
            if (!decision.allow) {
                // Resposta informa o bloqueio real; quarentena nao pede nova aprovacao.
                const needsConfirmation = decision.status === "CONFIRMACAO_ADMIN_NECESSARIA";
                const needsLegacyConfirmation = needsConfirmation && !persistentAdminAuthorization;
                return ok({
                    ok: false, status: decision.status,
                    diagnostico: diagnoseMcpBlock(decision.status),
                    executionStatus: decision.executionStatus,
                    tool: input.tool, destructive: true,
                    ...(needsLegacyConfirmation ? {
                        requiredConfirmAdmin: ADMIN_CONFIRM,
                        acceptedConfirmations: Object.keys(ADMIN_CONFIRMATIONS),
                    } : {}),
                    reconciliation: decision.recon,
                    auditSeq: decision.audit?.seq ?? null,
                    auditHash: decision.audit?.hash ?? null,
                    observacao: decision.status === "AUDITORIA_INDISPONIVEL"
                        ? "Auditoria fail-closed: destrutiva bloqueada."
                        : (decision.status === "DIVERGENCIA_CATALOGO"
                            ? "Divergência de catálogo detectada. Somente esta destrutiva foi bloqueada."
                            : decision.status === "DESTRUTIVA_EM_QUARENTENA"
                                ? "Nada foi executado. Ferramenta em revisão; nova confirmação não libera a quarentena."
                                : needsLegacyConfirmation
                                    ? "Nada foi executado. Passe a confirmação admin exigida pelo caminho interativo canônico."
                                    : needsConfirmation
                                        ? "Nada foi executado. Confirmação fornecida inválida."
                                        : "Nada foi executado. Consulte o diagnóstico retornado."),
                });
            }
            // #OBSERVACOES# @owner: dispatcher | @doc_ref: apps/modulos/mcp/README.md
            // @last_updated: 2026-12-18T21:16:02Z | @implementado: prova de guarda ao candidato Notepad.
            // @pendente: gates de quarentena | @next_cursor: comprovar compensação.
            const handlerContext = input.tool === "centraldark_device_start_notepad"
                ? { ...ctx, authorizedDestructiveTool: input.tool } : ctx;
            return withDelegatedCapability(await tool.handler(parsed.data, handlerContext), tool, recipeFirst);
        },
    },
];
//# sourceMappingURL=mcp-admin.js.map