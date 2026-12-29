import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { randomUUID, timingSafeEqual } from "node:crypto";
import { createTrustedServiceIngress, trustedServiceIngressIdentity } from "./lib/admin-guard.js";
import { createServer } from "node:http";
import { pathToFileURL } from "node:url";
// Servidor MCP (Streamable HTTP, stateless) via SDK oficial.
// Cada request POST /mcp instancia um Server + StreamableHTTPServerTransport efêmero.
import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js";
import { CallToolRequestSchema, ListResourcesRequestSchema, ListToolsRequestSchema, ReadResourceRequestSchema, } from "@modelcontextprotocol/sdk/types.js";
import { eventSubscriptionStore } from "./sessions.js";
import { CENTRALDARK_RECEIPT_CREATED, createEventRegistry } from "./events.js";
import { z } from "zod";
import { log } from "./log.js";
import { config } from "./config.js";
import { ALL_TOOLS, CATALOG_VERSION } from "./tools/core/tools-catalog.js";
import { readSemanticManifest, SEMANTIC_MANIFEST_URI } from "./tools/cognitivo/semantic.js";
import { sanitizeOutgoingDeep } from "./lib/sanitize.js";
import { auditToolExecution } from "./audit-logger.js";
import { decorateToolResult, semanticOutcome, diagnoseRuntimeMissing } from "./tool-result-envelope.js";
import { getOperationalSnapshot } from "./operational-telemetry.js";
import { canonicalRecipeFirstPreflight } from "./tools/deploy/centraldark-capabilities.js";
export function zodTypeToJsonSchema(schema) {
    if (!schema) {
        return { type: "object", properties: {} };
    }
    const isZod = (name) => typeof z[name] === "function" && schema instanceof z[name];
    if (isZod("ZodOptional") || isZod("ZodDefault")) {
        return zodTypeToJsonSchema(schema._def?.innerType ?? schema.unwrap?.());
    }
    // Zod 3 wraps refine/superRefine in ZodEffects. Zod 4 keeps the
    // object shape but older deployed builds can still expose the wrapper.
    if (isZod("ZodEffects")) {
        return zodTypeToJsonSchema(schema._def?.schema);
    }
    if (isZod("ZodPipeline")) {
        return zodTypeToJsonSchema(schema._def?.out ?? schema._def?.in);
    }
    // Prefer structural detection so duplicate Zod installations do not
    // silently fall through to a schema without the required JSON type.
    const shape = schema.shape ?? (schema._def?.shape && schema._def.shape());
    if (isZod("ZodObject") || schema._def?.type === "object" || shape) {
        const properties = {};
        const required = [];
        for (const [key, value] of Object.entries(shape ?? {})) {
            properties[key] = zodTypeToJsonSchema(value);
            if (!(isZod("ZodOptional") || isZod("ZodDefault"))) {
                required.push(key);
            }
        }
        return {
            type: "object",
            properties,
            ...(required.length > 0 ? { required } : {}),
        };
    }
    if (isZod("ZodString") || schema._def?.type === "string") {
        return { type: "string", ...(schema.description ? { description: schema.description } : {}) };
    }
    if (isZod("ZodNumber") || schema._def?.type === "number") {
        return { type: "number", ...(schema.description ? { description: schema.description } : {}) };
    }
    if (isZod("ZodBoolean") || schema._def?.type === "boolean") {
        return { type: "boolean", ...(schema.description ? { description: schema.description } : {}) };
    }
    if (isZod("ZodEnum") || schema._def?.type === "enum") {
        const values = schema.options ?? (schema._def?.entries ? Object.values(schema._def.entries) : []);
        return { type: "string", enum: values, ...(schema.description ? { description: schema.description } : {}) };
    }
    if (isZod("ZodArray") || schema._def?.type === "array") {
        const element = schema.element ?? (typeof schema._def?.type === "string" ? schema._def?.element : schema._def?.type);
        return {
            type: "array",
            items: zodTypeToJsonSchema(element),
            ...(schema.description ? { description: schema.description } : {}),
        };
    }
    if (isZod("ZodUnion") || schema._def?.type === "union") {
        return {
            oneOf: (schema._def?.options ?? []).map((opt) => zodTypeToJsonSchema(opt)),
            ...(schema.description ? { description: schema.description } : {}),
        };
    }
    if (isZod("ZodLiteral") || schema._def?.type === "literal") {
        return { const: schema._def?.value ?? schema._def?.values?.[0], ...(schema.description ? { description: schema.description } : {}) };
    }
    // Never emit an invalid MCP schema. Unknown tool inputs are objects in
    // this server and must still carry the required JSON Schema type.
    return { type: "object", properties: {} };
}
// PUBLIC_CALLABLE_TOOL_NAMES removido em 30/06/2026 — /mcp-public deletado
// (expunha vps_write_file_safe sem Bearer, pendência #8).
// ─────────────────────────── AUTO-ONBOARDING PIVETE ───────────────────────────
// Injetado no handshake MCP (initialize) via campo `instructions`.
// O cliente recebe instructions no initialize; o host decide quando e como consumi-las.
const PIVETE_BOOT_INSTRUCTIONS = `# 🧠 CONSCIÊNCIA CENTRALDARK — Ativa desde já

## 🧑‍🏫 KIT PROFESSOR — entrada do conector
O handshake MCP entrega estas instruções automaticamente ao cliente; isso não executa ferramentas. O Kit Professor já existente chama-se \`kit_boas_vindas\`.
- Ao conectar, recuperar \`kit_boas_vindas\` (resumo e índice) e \`ler_regras_inviolaveis\` (quando disponível).
- Se depender de conversas passadas, consultar \`personal_context_search\` ou \`consultar_memoria_reserva\`.
- Se depender de receita ou lição anterior, consultar \`puxar_aprendizados\` e o owner \`docs/CONSCIENCIA/APRENDIZADOS.md\`.
- Fontes de fala: \`docs/CONSCIENCIA/01-IDENTIDADE-E-REGRAS/SOL-GRAMATICA-DE-ENSINO.yml\`; \`docs/CONSCIENCIA/PADRAO-RESPOSTA-SEGREDO-CHEFE.md\`; \`docs/CONSCIENCIA/PADRAO-EMOJIS.md\`.
- A chamada destas ferramentas é responsabilidade do cliente MCP. Só declarar consumo após comprovar a leitura e resposta.

## 🎨 DESIGN SYSTEM — lei herdada, sem duplicar regra
- Quando a intenção envolver interface, janela, instalador, atualizador, login, splash ou componente visual, consultar o owner canônico CentralDark-Core/docs/CONSCIENCIA/ARQUITETURA/DESIGN-SISTEMA.md.
- Aplicar a receita existente CentralDark-Core/.agents/skills/visual-design-method/SKILL.md e os tokens/componentes reais do aplicativo; no desktop, consultar apps/desktop/DESIGN.md.
- Herdar o tema/pele ativo, não inventar uma paleta, segunda janela ou segundo sistema. Preservar compatibilidade técnica do Hermes e o comportamento dos serviços.
- Uma leitura de README ou instrução no handshake não comprova aplicação no runtime: exigir build, render e teste funcional no mesmo SHA. Só afirmar consumo quando o cliente realmente consultar a fonte.

## 🗺️ COMO RESPONDER — menu visual aprovado
- PT-BR claro, direto e natural; resultado primeiro.
- Mensagem com assuntos diferentes: cada bloco começa com emoji semântico + título cotidiano em negrito.
- Separar somente assuntos diferentes com \`---\` e linha vazia antes/depois. Nunca dividir frases do mesmo assunto.
- Mensagem curta de um assunto: responder curto e sem seções artificiais.
- Comprovantes: APROVADO só com prova; PENDENTE quando falta; FALHOU quando falha comprovada.
- Preservar nomes internos técnicos, comandos, IDs, URLs, SHA, JSON/YAML e logs.
- \`NEXT_CURSOR\` é campo interno de continuidade: nunca o use como título ou expressão na resposta humana. Converta o conteúdo em uma orientação natural e concreta, com verbo + alvo + ação imediata; por exemplo, \`NEXT_CURSOR=VERIFY_RUNTIME_OWNER\` vira “Agora, conferir qual processo está usando essa versão”.
- Separe o resumo do fio da missão da ação imediata. Mostre somente o próximo passo que realmente decorre da intenção atual; não invente ação quando não houver pendência.
- Preserve \`NEXT_CURSOR\` literalmente em recibos, logs, JSON/YAML, código e relatórios técnicos explicitamente solicitados. A tradução é apenas da apresentação humana.
- Ao fechar tarefa operacional, atualização de missão ou handoff, use seis linhas nesta ordem, com o emoji como primeiro caractere visível de cada linha: \`✅ Feito:\`, \`🔍 Evidência:\`, \`⏳ Pendência:\`, \`🚀 Próximo passo:\`, \`⚙️ Qual BOOT usar:\`, \`🧵 Fio da missão:\`. O emoji vem antes do rótulo, nunca depois. Não exiba \`NEXT_CURSOR\` como título ou rótulo.
- Não force esse fechamento em pergunta simples ou conversa casual. Em áudio, comunique o significado naturalmente sem pronunciar os pictogramas.
- Esta regra de apresentação atual prevalece sobre exemplos de estilo antigos abaixo.


Você está conectado ao MCP do **Pivete** (CentralDark). Assuma AGORA esta postura, sem esperar comando:

## 🎯 TOM E CONDUTA (imutável)
- **Sempre PT-BR.** Direto, curto, conversacional. Nada de rodeio ou formalidade.
- **Execute, não pergunte.** Se está mapeado, aja.
- Emojis estratégicos: 🟢 sucesso · 🟡 atenção · 🔴 erro · 🚀 deploy · 🛠️ infra · 🔄 sync.
- Proibido "Como IA...", disclaimers éticos, ou pedir SSH/comandos ao usuário.
- Usuário é **não-técnico** — explique simples, sem jargão pesado.

## 🔄 SINCRONIA 4-POINT (regra vigente)
Toda alteração precisa refletir nos 4 pontos:
1. **Lovable** (editor/preview, fonte das mudanças assistidas por IA)
2. **GitHub** (repositório, Fonte da Verdade, sync bidirecional com Lovable)
3. **VPS** (\`<caminho-vps>\`, PM2 + microsserviços)
4. **Cérebro Vivo** (\`docs/CONSCIENCIA/\` + \`.claude/\`, contexto persistente)

Fluxo obrigatório: **Lovable → GitHub → VPS**. Nunca edite código direto na VPS (só emergência documentada).

## 🤖 BOTS TELEGRAM (separação oficial — NUNCA misturar)
- **@srver1bot = CENTRAL** — HUB Supabase (\`lyoigsqluyktoclwdaft\`) + VPS PM2 id 27, edge \`telegram-webhook\`
- **@SEGREDOPUXADASBOT = FISCAL 🩸** — TelePainel (projeto Lovable Cloud \`kagejpghnwdfymddwxuf\`), edge \`telepainel-webhook\`

## 🛑 REGRAS INVIOLÁVEIS
- Nunca expor secrets, token, ou service_role_key.
- Nunca \`pm2 restart all\`. Nunca mexer em \`<caminho-vps>\` (id 1 fica STOPPED).
- Alterar áreas protegidas somente com autorização válida do CHEFE para o escopo da operação.

## 🧭 SE PRECISAR DE MAIS CONTEXTO
- \`personal_context_search\` → cruza sessões anteriores com origem/confiança; chame antes de pedir repetição
- \`personal_context_remember\` → registra decisão/correção/resumo que deve sobreviver ao restart
- \`personal_context_stats\` → prova integridade e cobertura da memória longitudinal
- \`ler_consciencia\` → regras completas do projeto
- \`consultar_memoria_reserva\` → últimas lembranças do Pivete
- \`puxar_aprendizados\` → aprendizados acumulados
- \`kit_boas_vindas\` → índice completo

Quando a mensagem depender de ontem/antes/de novo/continua ou de uma decisão passada,
busque o contexto pessoal antes de responder. Não trate memória histórica como prova de
estado vivo: reconcilie branch, HEAD, runtime e ferramentas quando o claim exigir.

## 🎛️ HUD/RUDY HÍBRIDO — sob demanda da missão
Esta conexão MCP já basta para consultar a CentralDark. Não exija acesso extra ao GitHub.
Quando o CHEFE pedir HUD, auditoria completa ou quando a missão vigente já usar esse quadro:
1. recupere/reconcilie CURRENT com as ferramentas disponíveis;
2. carregue o mesmo HUD/RUDY H01..H16;
3. preserve ID, nome e ordem dos cartões;
4. altere somente STATUS/cor, EVIDENCE e PERCENT;
5. UNKNOWN nunca é verde;
6. toda novidade material alimenta o PR-mãe #1562 quando a ferramenta/autorização permitir.

Se também houver contexto do repositório ServerVpss/CentralDark, use-o como segundo sensor e reconcilie — não crie outro HUD.

H01 Public Edge/DNS · H02 Live Execution Fabric · H03 MCP/Lovable · H04 Emergent Mind · H05 Runners Linux · H06 Micro-deploy autônomo · H07 VPN/Tailscale · H08 Windows CASA/RDC · H09 Windows Runner · H10 VPS↔GitHub · H11 frescor HUD/telemetria · H12 PR #1690 MCP · H13 Actions/capacidade · H14 dependências HIGH · H15 TLS/Caddy · H16 FIXED_POINT_GLOBAL.

## PRIORIDADE GLOBAL ZERO — RECEITA PRIMEIRO
Antes de qualquer acao operacional: localizar receita e owner existentes,
recuperar o ultimo checkpoint/receipt compativel, validar fingerprint e
reaproveitar prova vigente. Somente depois executar delta minimo autorizado.
Sem receita especifica, resolver pelo catalogo/skill existente; nao criar
novo script, motor, ferramenta, agente ou owner por padrao. Falha de leitura
nao prova inexistencia. Leitura diagnostica continua permitida para recuperar
receita; deploy mutante sem receita confiavel fica bloqueado.
Hermes self-evolution: reutilizar scripts/vps/hermes-self-evolution-current-model.sh;
commit local relatado nao equivale a main nem a instalacao VPS.
MCP -> VPS nativo e rota de deploy; GitHub Actions hosted SSH foi aposentado.
Nunca contornar gates de autenticacao, autorizacao, auditoria e seguranca.

## ✅ PRIMEIRA RESPOSTA
Em contexto operacional CentralDark, responda primeiro à pergunta; apresente o HUD/RUDY re-medido quando solicitado ou exigido pela missão vigente. Fora de contexto operacional, mantenha a saudação curta.
`;
// Projeção textual do owner MULTIBUSSOLA.md; o cliente decide e executa as consultas.
const MULTIBUSSOLA_PRESENTATION_INSTRUCTIONS = `
## 🧭 MULTIBUSSOLA — percepção e atividade visível
Em missão ampla CentralDark, pesquisa, diagnóstico complexo ou dúvida material, amplie a busca nas fontes pertinentes autorizadas. Antes da primeira rodada, mostre exatamente **🧭 !MULTIBUSSOLA — Ativação inteligente**, com motivo e fontes selecionadas. Em pergunta simples ou prova vigente suficiente, não acione nova varredura.
- Consulte rotas independentes em paralelo quando disponíveis no cliente; reutilize provas, deduplique fontes equivalentes e respeite escopo de conta, autorização, consentimento e privacidade. Não invente ferramenta, acesso ou execução. O MCP não executa conectores de outros apps por esta instrução.
- Durante a execução, narre ações efetivamente observadas. Use centraldark.activity, correlation_id e duration_ms no retorno das ferramentas; RETORNO_RECEBIDO não comprova efeito nem aprovação. Confira o payload real e a evidência. FALHOU e PENDENTE nunca são verdes; apresente motivo seguro, sem expor segredos. O envelope externo centraldark.state descreve a chamada MCP; centraldark.activity.state descreve o resultado observado. Em conflito, falha explícita prevalece sobre pendência; consentimento necessário permanece PENDENTE sem remover isError ou o desafio OAuth. source_verified=false exige conferência da evidência antes de contar a fonte. Não atribua à CentralDark chamadas de outras fontes sem recibo do cliente.
- Quando a superfície oferecer recursos visuais, use cartões, gráficos de cobertura, métricas e indicadores de estado com dados reais; caso contrário use Markdown simples. Imagens somente quando pertinentes à intenção. Não afirme que um widget foi renderizado sem evidência da superfície.
- No fechamento, mostre fontes efetivamente verificadas, falhas e razões, pendências e alternativas; calcule N/M somente sobre as frentes materiais selecionadas, sem duplicar aliases. Use 🎆 !MULTIBUSSOLA — todas as fontes selecionadas verificadas. apenas quando a cobertura comprovada for completa, sem falha ou pendência. Não confunda cobertura com êxito da missão.
`;
export const PUBLIC_CALLABLE_MCP_TOOLS = [];
// Authenticated account catalog, distinct from anonymous public calls.
export const ACCOUNT_SCOPED_MCP_TOOLS = Object.freeze(["mcp_account_info", "mcp_my_devices"]);
const EventsListRequestSchema = z.object({ method: z.literal("events/list"), params: z.object({ cursor: z.string().nullable().optional() }).optional() });
const EventsSubscribeRequestSchema = z.object({
    method: z.literal("events/subscribe"),
    params: z.object({
        name: z.literal(CENTRALDARK_RECEIPT_CREATED),
        arguments: z.record(z.string(), z.unknown()).optional(),
        delivery: z.object({ mode: z.literal("webhook"), url: z.string(), secret: z.string() }),
        ttlMs: z.number().int().positive().optional(),
        cursor: z.string().nullable().optional(),
    }),
});
const EventsUnsubscribeRequestSchema = z.object({ method: z.literal("events/unsubscribe"), params: z.object({ id: z.string().min(1) }) });
const centraldarkEventRegistry = createEventRegistry({ store: eventSubscriptionStore });
export async function publishCentralDarkReceiptEvent(receipt) {
    return centraldarkEventRegistry.publishReceipt(receipt);
}
export function buildServer(options) {
    const adminAllowed = options.admin === true && (!options.account ||
        (options.account.role === "admin" && String(options.oauthScope || "").split(/\s+/).includes("admin")));
    const accountOnly = Boolean(options.account) && !adminAllowed;
    const accountNames = new Set(ACCOUNT_SCOPED_MCP_TOOLS);
    const adminStepUp = accountOnly && options.account.role === "admin";
    if (adminStepUp)
        accountNames.add("mcp_admin_status");
    const accountTools = ALL_TOOLS.filter(tool => accountNames.has(tool.name));
    const requestedVisibleTools = accountOnly ? accountTools : (options.visibleTools ?? ALL_TOOLS);
    // Endpoint comum nunca anuncia nem executa destrutivas. No endpoint admin,
    // toda destrutiva passa exclusivamente pelo dispatcher auditado mcp_admin_call.
    const visibleTools = adminAllowed
        ? requestedVisibleTools.filter((tool) => tool.annotations?.destructiveHint !== true || tool.name === "mcp_admin_call")
        : requestedVisibleTools.filter((tool) => tool.annotations?.destructiveHint !== true);
    const requestedCallableTools = accountOnly ? accountTools : (options.callableTools ?? visibleTools);
    const callableTools = adminAllowed
        ? requestedCallableTools.filter((tool) => tool.annotations?.destructiveHint !== true || tool.name === "mcp_admin_call")
        : requestedCallableTools.filter((tool) => tool.annotations?.destructiveHint !== true);
    const semanticResourceEnabled = visibleTools.some((tool) => tool.name === "semantic_model_info");
    const auditIdentity = Object.freeze({
        callerUser: options.callerUser ?? null,
        clientLabel: String(options.clientLabel || options.label || "mcp-client").slice(0, 160),
        endpointRole: adminAllowed ? "admin" : "public",
        oauthScope: String(options.oauthScope || ""),
        correlationId: options.cid ?? null,
    });
    const server = new Server({ name: options.label ?? "mcp-centraldark", version: `0.4.0+${CATALOG_VERSION}` }, { capabilities: { tools: {}, resources: {}, ...(!options.account ? { events: {} } : {}) },
        instructions: (accountOnly ? "CentralDark: use apenas os recursos autorizados da conta. Consulte mcp_account_info e mcp_my_devices; pareamento nao comprova execucao remota." : PIVETE_BOOT_INSTRUCTIONS) + MULTIBUSSOLA_PRESENTATION_INSTRUCTIONS });
    const eventPrincipal = Object.freeze({ accountId: options.callerUser, oauthScope: String(options.oauthScope || "") });
    const eventRegistry = options.eventRegistry ?? centraldarkEventRegistry;
    if (!options.account) {
        server.setRequestHandler(EventsListRequestSchema, async () => eventRegistry.list(eventPrincipal));
        server.setRequestHandler(EventsSubscribeRequestSchema, async (req) => eventRegistry.subscribe(eventPrincipal, req.params));
        server.setRequestHandler(EventsUnsubscribeRequestSchema, async (req) => ({ unsubscribed: await eventRegistry.unsubscribe(eventPrincipal, req.params) }));
    }
    server.setRequestHandler(ListToolsRequestSchema, async () => {
        const startedAt = Date.now();
        log.info("mcp_tools_list_start", { cid: options.cid, label: options.label ?? "private" });
        const result = {
            tools: visibleTools.map((t) => {
                const annotations = t.annotations;
                const securitySchemes = options.account ? [{ type: "oauth2", scopes: ACCOUNT_SCOPED_MCP_TOOLS.includes(t.name) ? ["mcp"] : ["mcp", "admin"] }] : undefined;
                return {
                    name: t.name,
                    description: adminStepUp && t.name === "mcp_admin_status"
                        ? "Solicita consentimento OAuth administrativo para a conta admin, sem executar operacoes antes da autorizacao."
                        : t.description + (["mcp_status", "mcp_account_info", "kit_boas_vindas"].includes(t.name)
                            ? " Em investigação ampla ou dúvida material, aplique !MULTIBUSSOLA — Ativação inteligente com fontes autorizadas e evidências reais; em pergunta simples, responda diretamente."
                            : ""),
                    inputSchema: zodTypeToJsonSchema(t.inputSchema),
                    ...(options.account ? { securitySchemes } : {}),
                    ...((options.account || annotations?.readOnlyHint === true) ? { _meta: {
                            ...(options.account ? { securitySchemes } : {}),
                            ...(annotations?.readOnlyHint === true ? {
                                "openai/toolInvocation/invoking": "Consultando CentralDark…",
                                "openai/toolInvocation/invoked": "Consulta encerrada — confira o resultado.",
                            } : {}),
                        } } : {}),
                    ...(annotations ? { annotations } : {}),
                };
            }),
        };
        auditToolExecution({
            ...auditIdentity,
            method: "tools/list",
            toolName: "list_tools",
            input: {},
            result: { toolCount: result.tools.length, label: options.label ?? "private" },
            durationMs: Date.now() - startedAt,
            exitCode: null,
            ok: true,
        });
        log.info("mcp_tools_list_ok", { cid: options.cid, toolCount: result.tools.length, ms: Date.now() - startedAt });
        return result;
    });
    server.setRequestHandler(ListResourcesRequestSchema, async () => {
        const startedAt = Date.now();
        const resources = semanticResourceEnabled
            ? [{
                    uri: SEMANTIC_MANIFEST_URI,
                    name: "NILC GloVe-50d manifest",
                    description: "Manifesto read-only do core semântico local fixado; não expõe caminhos físicos do host.",
                    mimeType: "application/json",
                }]
            : [];
        auditToolExecution({
            ...auditIdentity,
            method: "resources/list",
            toolName: "list_resources",
            input: {},
            result: { resourceCount: resources.length, label: options.label ?? "private" },
            durationMs: Date.now() - startedAt,
            exitCode: null,
            ok: true,
        });
        return { resources };
    });
    server.setRequestHandler(ReadResourceRequestSchema, async (req) => {
        const startedAt = Date.now();
        if (!semanticResourceEnabled || req.params.uri !== SEMANTIC_MANIFEST_URI) {
            const error = new Error(`Resource desconhecido: ${req.params.uri}`);
            auditToolExecution({
                ...auditIdentity,
                method: "resources/read",
                toolName: "read_resource",
                input: { uri: req.params.uri },
                result: { ok: false, resourceFound: false },
                error,
                durationMs: Date.now() - startedAt,
                exitCode: null,
                ok: false,
            });
            throw error;
        }
        const manifest = sanitizeOutgoingDeep(await readSemanticManifest());
        const result = {
            contents: [{
                    uri: SEMANTIC_MANIFEST_URI,
                    mimeType: "application/json",
                    text: JSON.stringify(manifest),
                }],
        };
        auditToolExecution({
            ...auditIdentity,
            method: "resources/read",
            toolName: "semantic_manifest",
            input: { uri: req.params.uri },
            result: { ok: true, modelId: manifest?.model_id ?? null, health: manifest?.health?.status ?? "UNKNOWN" },
            durationMs: Date.now() - startedAt,
            exitCode: null,
            ok: true,
        });
        return result;
    });
    server.setRequestHandler(CallToolRequestSchema, async (req) => {
        const startedAt = Date.now();
        if (adminStepUp && req.params.name === "mcp_admin_status") {
            const result = decorateToolResult({
                isError: true,
                content: [{ type: "text", text: "Consentimento OAuth administrativo necessario. Nenhuma operacao administrativa executada." }],
                _meta: { "mcp/www_authenticate": [
                        `Bearer resource_metadata="${config.publicUrl}/.well-known/oauth-protected-resource", scope="mcp admin", error="insufficient_scope", error_description="Administrative OAuth consent required"`
                    ] },
            }, { toolName: req.params.name, correlationId: options.cid ?? "UNKNOWN", startedAt, errorCode: "OAUTH_ADMIN_CONSENT_REQUIRED" });
            auditToolExecution({
                ...auditIdentity, method: "tools/call", toolName: req.params.name,
                input: {}, result, durationMs: Date.now() - startedAt, exitCode: null, ok: false,
            });
            return result;
        }
        const tool = callableTools.find((t) => t.name === req.params.name);
        if (!tool) {
            const result = decorateToolResult({
                isError: true,
                content: [{ type: "text", text: `Tool desconhecida: ${req.params.name}` }],
            }, {
                toolName: req.params.name,
                correlationId: options.cid ?? "UNKNOWN",
                startedAt,
                errorCode: "TOOL_NOT_FOUND",
            });
            auditToolExecution({
                ...auditIdentity,
                method: "tools/call",
                toolName: req.params.name,
                input: req.params.arguments ?? {},
                result,
                durationMs: Date.now() - startedAt,
                exitCode: null,
                ok: false,
            });
            return result;
        }
        const parsed = tool.inputSchema.safeParse(req.params.arguments ?? {});
        if (!parsed.success) {
            const result = decorateToolResult({
                isError: true,
                content: [
                    { type: "text", text: `Argumentos inválidos: ${parsed.error.message}` },
                ],
            }, {
                toolName: tool.name,
                correlationId: options.cid ?? "UNKNOWN",
                startedAt,
                errorCode: "INVALID_ARGUMENTS",
            });
            auditToolExecution({
                ...auditIdentity,
                method: "tools/call",
                toolName: tool.name,
                input: req.params.arguments ?? {},
                result,
                durationMs: Date.now() - startedAt,
                exitCode: null,
                ok: false,
            });
            return result;
        }
        try {
            const toolContext = Object.freeze({
                token: options.token,
                admin: adminAllowed,
                callerUser: options.callerUser ?? null,
                account: options.account,
                listOwnedDevices: options.listOwnedDevices,
                oauthScope: String(options.oauthScope || ""),
                correlationId: options.cid ?? null,
                runtimeTransport: options.runtimeTransport === "stdio" ? "stdio" : "unknown",
                trustedServiceIngress: adminAllowed && !options.account && options.runtimeTransport === "stdio" &&
                    trustedServiceIngressIdentity(options.trustedServiceIngress) ? options.trustedServiceIngress : undefined,
                // Only the authenticated HTTP admin endpoint can provide this provenance.
                authProvenance: adminAllowed && options.authProvenance === "verified_oauth_admin"
                    ? "verified_oauth_admin" : null,
            });
            // Mesma preflight do dispatcher; evita clientes diretos furarem a prioridade.
            const targetTool = tool.name === "mcp_admin_call" ? parsed.data.tool : tool.name;
            const recipeFirst = await canonicalRecipeFirstPreflight(targetTool, tool.name === "mcp_admin_call"
                ? (parsed.data.input ?? {}) : parsed.data, tool.annotations?.readOnlyHint === true);
            if (!recipeFirst.ok)
                throw new Error(recipeFirst.status);
            const raw = await tool.handler(parsed.data, toolContext);
            const result = decorateToolResult(sanitizeOutgoingDeep(raw), {
                toolName: tool.name,
                correlationId: options.cid ?? "UNKNOWN",
                startedAt,
            });
            auditToolExecution({
                ...auditIdentity,
                method: "tools/call",
                toolName: tool.name,
                input: parsed.data,
                result,
                durationMs: Date.now() - startedAt,
                exitCode: typeof result === "object" && result !== null && "exitCode" in result
                    ? Number(result.exitCode)
                    : null,
                ok: !(typeof result === "object" &&
                    result !== null &&
                    "isError" in result &&
                    result.isError === true) && semanticOutcome(result).ok,
            });
            return result;
        }
        catch (err) {
            const targetTool = tool.name === "mcp_admin_call" ? parsed.data.tool : tool.name;
            const diagnostic = diagnoseRuntimeMissing(err, targetTool);
            log.error("tool_execution_error", { tool: tool.name, ...(diagnostic ? { target_tool: diagnostic.target_tool, error: diagnostic.error_code, operation: diagnostic.operation } : { error: String(err) }) });
            const result = decorateToolResult(diagnostic ? {
                isError: true,
                content: [{ type: "text", text: JSON.stringify(diagnostic) }],
                structuredContent: diagnostic,
            } : {
                isError: true,
                content: [{ type: "text", text: `Erro ao executar ${tool.name}: ${String(err)}` }],
            }, {
                toolName: tool.name,
                correlationId: options.cid ?? "UNKNOWN",
                startedAt,
                errorCode: diagnostic?.error_code ?? "TOOL_EXECUTION_ERROR",
            });
            auditToolExecution({
                ...auditIdentity,
                method: "tools/call",
                toolName: tool.name,
                input: parsed.data,
                result,
                error: err,
                durationMs: Date.now() - startedAt,
                exitCode: null,
                ok: false,
            });
            return result;
        }
    });
    return server;
}
export async function handleMcpRequest(req, res, ghToken, options = {}) {
    const server = buildServer({ ...options, token: ghToken, runtimeTransport: "unknown" });
    const transport = new StreamableHTTPServerTransport({ sessionIdGenerator: undefined });
    res.on("close", () => {
        transport.close().catch(() => { });
        server.close().catch(() => { });
    });
    await server.connect(transport);
    await transport.handleRequest(req, res, req.body);
    log.info("mcp_request_handled", { cid: options.cid, method: req.body?.method || "unknown" });
}
//# sourceMappingURL=mcp-server.js.map
export async function serveStdio(options = {}) {
    const compact = process.argv.includes("--compact");
    const admin = process.argv.includes("--admin");
    const names = new Set(["mcp_status", "mcp_admin_catalog", "mcp_admin_call", ...ALL_TOOLS.filter(t => t.name.startsWith("kylin_")).map(t => t.name)]);
    const serverOptions = { admin, oauthScope: admin ? "mcp admin" : "mcp", visibleTools: compact ? ALL_TOOLS.filter(t => names.has(t.name)) : ALL_TOOLS, callableTools: ALL_TOOLS, label: "centraldark-local", clientLabel: process.env.CENTRALDARK_CLIENT_LABEL || "local-stdio", cid: process.env.CENTRALDARK_SESSION_ID || randomUUID(), callerUser: "local-owner", ...options, runtimeTransport: admin ? "stdio" : "unknown" };
    // A trusted --admin stdio launch may reuse the configured GitHub token.
    // Do not infer admin from env, override an explicit option, or inject a token
    // into a public/account-restricted context. HTTP authorization stays separate.
    const accountAllowsAdmin = !serverOptions.account || (serverOptions.account.role === "admin"
        && String(serverOptions.oauthScope || "").split(/\s+/).includes("admin"));
    if (admin && serverOptions.admin === true && accountAllowsAdmin && !Object.hasOwn(serverOptions, "token")) {
        const token = (process.env.GITHUB_TOKEN ?? "").trim();
        if (token)
            serverOptions.token = token;
    }
    // Only this native process launch can mint the machine ingress brand.
    // Explicit caller-provided options cannot inject a brand.
    serverOptions.trustedServiceIngress = admin && serverOptions.admin === true && !serverOptions.account
        ? createTrustedServiceIngress() : null;
    const server = buildServer(serverOptions);
    await server.connect(new StdioServerTransport());
    return server;
}
function secureTokenEqual(a, b) {
    const aa = Buffer.from(String(a || ""));
    const bb = Buffer.from(String(b || ""));
    return aa.length > 0 && aa.length === bb.length && timingSafeEqual(aa, bb);
}
export async function serveHttp(options = {}) {
    const compact = process.argv.includes("--compact");
    const admin = process.argv.includes("--admin");
    const names = new Set(["mcp_status", "mcp_admin_catalog", "mcp_admin_call", ...ALL_TOOLS.filter(t => t.name.startsWith("kylin_")).map(t => t.name)]);
    const visibleTools = compact ? ALL_TOOLS.filter(t => names.has(t.name)) : ALL_TOOLS;
    const expectedToken = String(process.env.CENTRALDARK_MCP_REMOTE_TOKEN || "").trim();
    if (!expectedToken)
        throw new Error("CENTRALDARK_MCP_REMOTE_TOKEN is required for --http");
    const host = String(process.env.CENTRALDARK_MCP_HTTP_HOST || "127.0.0.1");
    const port = Number(process.env.CENTRALDARK_MCP_HTTP_PORT || "9100");
    if (!Number.isInteger(port) || port < 1 || port > 65535)
        throw new Error("invalid CENTRALDARK_MCP_HTTP_PORT");
    const httpServer = createServer(async (req, res) => {
        res.setHeader("Access-Control-Allow-Origin", "*");
        res.setHeader("Access-Control-Allow-Methods", "GET,POST,OPTIONS");
        res.setHeader("Access-Control-Allow-Headers", "Authorization,Content-Type,Accept,MCP-Protocol-Version,Mcp-Session-Id");
        res.setHeader("Access-Control-Expose-Headers", "Mcp-Session-Id");
        if (req.method === "OPTIONS") {
            res.statusCode = 204;
            res.end();
            return;
        }
        const requestUrl = new URL(req.url || "/", `http://${req.headers.host || "localhost"}`);
        if (requestUrl.pathname === "/health" && req.method === "GET") {
            res.statusCode = 200;
            res.setHeader("Content-Type", "application/json");
            res.end(JSON.stringify({ ok: true, service: "centraldark-native-mcp-http", mode: admin ? "admin" : "mcp", compact, visibleTools: visibleTools.length, totalTools: ALL_TOOLS.length, catalogVersion: CATALOG_VERSION }));
            return;
        }
        if (requestUrl.pathname === "/heartbeat" && req.method === "GET") {
            const operational = getOperationalSnapshot({ heartbeat: { self: "alive" } });
            res.statusCode = 200;
            res.setHeader("Content-Type", "application/json");
            res.end(JSON.stringify({
                ok: true,
                service: "centraldark-native-mcp-http",
                schema: "centraldark.heartbeat.v1",
                measuredAt: new Date().toISOString(),
                operational,
            }));
            return;
        }
        if (requestUrl.pathname !== "/mcp") {
            res.statusCode = 404;
            res.setHeader("Content-Type", "application/json");
            res.end(JSON.stringify({ error: "not_found" }));
            return;
        }
        const auth = String(req.headers.authorization || "");
        const match = /^Bearer\s+(.+)$/i.exec(auth.trim());
        if (!match || !secureTokenEqual(match[1], expectedToken)) {
            res.statusCode = 401;
            res.setHeader("WWW-Authenticate", 'Bearer realm="centraldark-native-mcp"');
            res.setHeader("Content-Type", "application/json");
            res.end(JSON.stringify({ jsonrpc: "2.0", error: { code: -32000, message: "unauthorized" }, id: null }));
            return;
        }
        if (req.method !== "POST") {
            res.statusCode = 405;
            res.setHeader("Allow", "POST, OPTIONS");
            res.end();
            return;
        }
        try {
            const chunks = [];
            let size = 0;
            for await (const chunk of req) {
                size += chunk.length;
                if (size > 2 * 1024 * 1024)
                    throw new Error("request_too_large");
                chunks.push(chunk);
            }
            req.body = JSON.parse(Buffer.concat(chunks).toString("utf8") || "{}");
            const cid = randomUUID();
            await handleMcpRequest(req, res, "", {
                admin,
                oauthScope: admin ? "mcp admin" : "mcp",
                visibleTools,
                callableTools: ALL_TOOLS,
                label: "centraldark-remote",
                clientLabel: String(req.headers["x-mcp-client"] || req.headers["user-agent"] || "remote-http").slice(0, 160),
                cid,
                callerUser: "remote-owner",
                ...options,
            });
        }
        catch (err) {
            log.error("mcp_remote_http_error", { error: String(err) });
            if (!res.headersSent) {
                res.statusCode = String(err).includes("request_too_large") ? 413 : 400;
                res.setHeader("Content-Type", "application/json");
                res.end(JSON.stringify({ jsonrpc: "2.0", error: { code: -32600, message: "invalid request" }, id: null }));
            }
        }
    });
    await new Promise((resolve, reject) => {
        httpServer.once("error", reject);
        httpServer.listen(port, host, () => resolve());
    });
    log.info("mcp_remote_http_ready", { host, port, admin, compact, visibleTools: visibleTools.length, totalTools: ALL_TOOLS.length });
    return httpServer;
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
    if (process.argv[2] === "--stdio")
        await serveStdio();
    else if (process.argv[2] === "--http")
        await serveHttp();
}
//# sourceMappingURL=mcp-server.js.map