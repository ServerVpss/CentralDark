// Tools MCP de escrita no GitHub.
// readOnlyHint=false. As que mexem definitivo (merge) ficam destructiveHint=true.
import { z } from "zod";
import { config } from "../../config.js";
import * as gh from "./github.js";
function ok(data) {
    return {
        content: [{ type: "text", text: JSON.stringify(data, null, 2) }],
    };
}
// Annotations padrão pra escrita não-destrutiva (cria coisa nova).
const WRITE_ANNOT = {
    readOnlyHint: false,
    destructiveHint: false,
    idempotentHint: false,
    openWorldHint: true,
};
// Annotations pra ações destrutivas (merge — modifica o estado da main).
const DESTRUCTIVE_ANNOT = {
    readOnlyHint: false,
    destructiveHint: true,
    idempotentHint: false,
    openWorldHint: true,
};
const CENTRALDARK_REPO = "ServerVpss/CentralDark";
// Reuse the approved destructive action and its existing dispatcher. A
// promotion is a mode of the same writer, not a second privileged tool.
const promotionSha = z.string().regex(/^[0-9a-f]{40}$/i).transform(value => value.toLowerCase());
const promotionPaths = z.array(z.string().min(1).max(1200)
    .refine(value => !value.startsWith("/") && !value.includes("\\") &&
    value.split("/").every(part => part && part !== "." && part !== ".."), "Invalid repo-relative path")).max(40);
const promotionWriters = new Set();
function requirePromotionAdmin(ctx) {
    const scopes = new Set(String(ctx?.oauthScope || "").split(/\s+/));
    if (ctx?.admin !== true || !scopes.has("admin") || ctx?.autoMission === true ||
        !ctx?.callerUser || !ctx?.correlationId ||
        !["verified_oauth_admin", "verified_hub_admin"].includes(ctx?.authProvenance)) {
        throw new Error("AUTHENTICATED_INTERACTIVE_ADMIN_REQUIRED");
    }
}
function promotionRepo(input) {
    const normalized = gh.normalizeRepoRef(input.owner ?? config.github.owner, input.repo ?? config.github.repo);
    if (normalized.fullName.toLowerCase() !== "servervpss/centraldark")
        throw new Error("CENTRALDARK_REPO_REQUIRED");
    return normalized;
}
async function executePromotion(input, ctx) {
    requirePromotionAdmin(ctx);
    const { owner, repo } = promotionRepo(input);
    if (!input.expectedHeadSha || !input.expectedBaseSha)
        throw new Error("EXPECTED_HEAD_AND_MAIN_SHA_REQUIRED");
    if (input.mode === "admin" && !input.adminReason?.trim())
        throw new Error("EXPLICIT_ADMIN_REASON_REQUIRED");
    const target = input.candidateSha ?? input.expectedHeadSha;
    const key = owner.toLowerCase() + "/" + repo.toLowerCase() + "#main";
    if (promotionWriters.has(key))
        return ok({ ok: false, status: "PROMOTION_WRITER_BUSY" });
    promotionWriters.add(key);
    try {
        let state = await gh.promotionState(ctx.token, owner, repo, input.pullNumber);
        const validScope = current => current.baseRef === "main" &&
            current.baseRepo?.toLowerCase() === "servervpss/centraldark" &&
            current.headRepo?.toLowerCase() === "servervpss/centraldark" && current.headRef !== "main";
        if (!validScope(state))
            return ok({ ok: false, status: "PR_SCOPE_MISMATCH", ...state });
        if (state.merged && state.headSha === target) {
            return ok(await gh.promotionVerify(ctx.token, owner, repo, input.pullNumber, target, input.paths ?? []));
        }
        if (state.state !== "open" || state.baseSha !== input.expectedBaseSha ||
            (state.headSha !== input.expectedHeadSha && state.headSha !== target)) {
            return ok({ ok: false, status: "EXPECTED_REFS_CHANGED", ...state });
        }
        // Probe administrative authority before changing even the PR branch.
        if (input.mode === "admin") {
            const routes = await gh.promotionRoutes(ctx.token, owner, repo);
            if (!routes.administrativeMerge)
                return ok({ ok: false, status: "ADMIN_ROUTE_UNAVAILABLE", routes });
        }
        if (state.headSha !== target) {
            const candidate = await gh.promotionCommit(ctx.token, owner, repo, target);
            if (candidate.parents?.length !== 1 || candidate.parents[0].sha !== input.expectedHeadSha) {
                return ok({ ok: false, status: "CANDIDATE_NOT_EXACT_CHILD" });
            }
            try {
                await gh.promotionAdvanceHead(ctx.token, owner, repo, state.headRef, target);
            }
            catch {
                // No blind retry: read GitHub to distinguish rejected and uncertain writes.
            }
        }
        state = await gh.promotionState(ctx.token, owner, repo, input.pullNumber);
        if (!validScope(state) || state.state !== "open" || state.headSha !== target ||
            state.baseSha !== input.expectedBaseSha || state.mergeable === false) {
            return ok({ ok: false, status: "PR_NOT_READY_AFTER_READBACK", ...state });
        }
        const mergeInput = { sha: target, merge_method: input.mergeMethod ?? "squash",
            commit_title: input.commitTitle, commit_message: input.commitMessage };
        const route = input.mode === "admin" ? "GH_CLI_ADMIN" : "GITHUB_REST_OR_BOUND_CLI";
        let mutationOutcome = "RETURNED";
        try {
            if (input.mode === "admin")
                await gh.promotionAdminMerge(ctx.token, owner, repo, input.pullNumber, mergeInput);
            else
                await gh.mergePullRequest(ctx.token, owner, repo, input.pullNumber, mergeInput);
        }
        catch {
            mutationOutcome = "ERROR_OR_UNCERTAIN";
        }
        // The readback is authoritative even if the mutation command returned an error.
        const proof = await gh.promotionVerify(ctx.token, owner, repo, input.pullNumber, target, input.paths ?? []);
        return ok({ ...proof, route, mutationOutcome, adminOverride: input.mode === "admin",
            writerScope: key, correlationId: ctx.correlationId });
    }
    finally {
        promotionWriters.delete(key);
    }
}
export const CENTRALDARK_BRANCH_PURPOSES = Object.freeze([
    "PR_REQUIRED",
    "REMOTE_CI_REQUIRED",
    "CROSS_AGENT_HANDOFF_REQUIRED",
    "ISOLATION_REQUIRED",
    "PERSISTENT_EXPLICIT",
]);
export const CENTRALDARK_BRANCH_LIFECYCLES = Object.freeze([
    "EPHEMERAL_READY_PR_SAME_TURN",
    "PERSISTENT_EXPLICIT",
]);
function targetRepo(owner, repo) {
    return gh.normalizeRepoRef(owner, repo).fullName;
}
export function centralDarkPrCreationPolicy(input, owner, repo) {
    const fullName = targetRepo(owner, repo);
    if (fullName !== CENTRALDARK_REPO) {
        return { draft: input.draft ?? false, body: input.body };
    }
    const keepReason = String(input.keepDraftReason || "").trim();
    if (input.draft === true && keepReason) {
        const body = [
            String(input.body || "").trim(),
            "KEEP_DRAFT=true",
            `KEEP_DRAFT_REASON=${keepReason}`,
        ].filter(Boolean).join("\n");
        return { draft: true, body };
    }
    return { draft: false, body: input.body };
}
export function centralDarkBranchCreationPolicy(input, owner, repo) {
    const fullName = targetRepo(owner, repo);
    if (fullName !== CENTRALDARK_REPO) {
        return { mode: "LEGACY_COMPAT", autoOpenReadyPr: false };
    }
    const purpose = String(input.branchPurpose || "").trim();
    const lifecycle = String(input.lifecycle || "").trim();
    const intent = String(input.intent || "").trim();
    const scope = String(input.scope || "").trim();
    if (!CENTRALDARK_BRANCH_PURPOSES.includes(purpose)) {
        throw new Error("NEW_REMOTE_BRANCH_DEFAULT=false: branchPurpose material obrigatório.");
    }
    if (!CENTRALDARK_BRANCH_LIFECYCLES.includes(lifecycle)) {
        throw new Error("NEW_REMOTE_BRANCH_REQUIRES=OWNER+SCOPE+INTENT+LIFECYCLE: lifecycle inválido.");
    }
    if (!intent || !scope) {
        throw new Error("NEW_REMOTE_BRANCH_REQUIRES=OWNER+SCOPE+INTENT+LIFECYCLE: intent e scope obrigatórios.");
    }
    if (purpose === "PERSISTENT_EXPLICIT" && lifecycle !== "PERSISTENT_EXPLICIT") {
        throw new Error("PERSISTENT_BRANCH_REQUIRES_EXPLICIT_OWNER_AND_PURPOSE: lifecycle deve ser PERSISTENT_EXPLICIT.");
    }
    if (purpose !== "PERSISTENT_EXPLICIT" && lifecycle !== "EPHEMERAL_READY_PR_SAME_TURN") {
        throw new Error("EPHEMERAL_BRANCH_OPEN_READY_PR_SAME_TURN=true: lifecycle efêmero obrigatório.");
    }
    if (lifecycle === "EPHEMERAL_READY_PR_SAME_TURN" && !String(input.prTitle || "").trim()) {
        throw new Error("EPHEMERAL_BRANCH_OPEN_READY_PR_SAME_TURN=true: prTitle obrigatório.");
    }
    return {
        mode: lifecycle,
        autoOpenReadyPr: lifecycle === "EPHEMERAL_READY_PR_SAME_TURN",
        purpose,
        intent,
        scope,
    };
}
export const githubWriteTools = [
    {
        name: "github_create_issue",
        description: "Cria uma nova issue no repositório. Não é destrutivo (só cria).",
        annotations: { ...WRITE_ANNOT, title: "Criar issue" },
        inputSchema: z.object({
            title: z.string().min(1),
            body: z.string().optional(),
            labels: z.array(z.string()).optional(),
            assignees: z.array(z.string()).optional(),
            owner: z.string().optional(),
            repo: z.string().optional(),
        }),
        handler: async (input, ctx) => ok(await gh.createIssue(ctx.token, input.owner ?? config.github.owner, input.repo ?? config.github.repo, { title: input.title, body: input.body, labels: input.labels, assignees: input.assignees })),
    },
    {
        name: "github_comment_issue",
        description: "Adiciona um comentário a uma issue ou pull request existente. Não é destrutivo.",
        annotations: { ...WRITE_ANNOT, title: "Comentar issue/PR" },
        inputSchema: z.object({
            issueNumber: z.number().int().positive(),
            body: z.string().min(1),
            owner: z.string().optional(),
            repo: z.string().optional(),
        }),
        handler: async (input, ctx) => ok(await gh.commentIssue(ctx.token, input.owner ?? config.github.owner, input.repo ?? config.github.repo, input.issueNumber, input.body)),
    },
    {
        name: "github_close_issue",
        description: "Fecha uma issue existente no repositório oficial com comentário final opcional. Valida repo alvo, existência da issue e bloqueia PRs. Não lê nem expõe segredo.",
        annotations: { ...WRITE_ANNOT, title: "Fechar issue" },
        inputSchema: z.object({
            issueNumber: z.number().int().positive(),
            body: z.string().optional().describe("Comentário final opcional, sem segredo real."),
            stateReason: z.enum(["completed", "not_planned"]).optional(),
            owner: z.string().optional(),
            repo: z.string().optional(),
        }),
        handler: async (input, ctx) => {
            const owner = input.owner ?? "ServerVpss";
            const repo = input.repo ?? "CentralDark";
            const slug = `${owner}/${repo}`;
            if (slug !== "ServerVpss/CentralDark") {
                throw new Error(`Repo não permitido para fechar issue: ${slug}. Use ServerVpss/CentralDark.`);
            }
            if (input.body &&
                /-----BEGIN (?:RSA |OPENSSH |EC |DSA )?PRIVATE KEY-----|\b(?:token|password|passwd|secret|cookie|session|connection_string|database_url|api_key|apikey)\b\s*[:=]\s*['\"]?[^'\"\s<>`]{8,}/i.test(input.body)) {
                throw new Error("Comentário final bloqueado: parece conter segredo real.");
            }
            const issue = (await gh.getIssue(ctx.token, owner, repo, input.issueNumber));
            if (issue.pull_request) {
                throw new Error(`#${input.issueNumber} é Pull Request, não issue. Use fluxo de PR.`);
            }
            if (issue.state === "closed") {
                return ok({
                    ok: true,
                    alreadyClosed: true,
                    owner,
                    repo,
                    issueNumber: input.issueNumber,
                    title: issue.title,
                    html_url: issue.html_url,
                });
            }
            const result = (await gh.closeIssue(ctx.token, owner, repo, input.issueNumber, {
                body: input.body,
                stateReason: input.stateReason ?? "completed",
            }));
            return ok({
                ok: true,
                owner,
                repo,
                issueNumber: result.number ?? input.issueNumber,
                title: result.title ?? issue.title,
                state: result.state,
                closed_at: result.closed_at,
                html_url: result.html_url ?? issue.html_url,
            });
        },
    },
    {
        name: "github_create_pull_request",
        description: "Cria um pull request entre duas branches. Não é destrutivo (só abre o PR).",
        annotations: { ...WRITE_ANNOT, title: "Abrir pull request" },
        inputSchema: z.object({
            title: z.string().min(1),
            head: z.string().describe("Branch de origem (ex: feature/x)"),
            base: z.string().describe("Branch de destino (ex: main)"),
            body: z.string().optional(),
            draft: z.boolean().optional(),
            keepDraftReason: z.string().min(1).optional().describe("Somente para Draft humano/material real. Sem motivo explícito, CentralDark força Ready."),
            owner: z.string().optional(),
            repo: z.string().optional(),
        }),
        handler: async (input, ctx) => {
            const owner = input.owner ?? config.github.owner;
            const repo = input.repo ?? config.github.repo;
            const policy = centralDarkPrCreationPolicy(input, owner, repo);
            return ok(await gh.createPullRequest(ctx.token, owner, repo, {
                title: input.title,
                head: input.head,
                base: input.base,
                body: policy.body,
                draft: policy.draft,
            }));
        },
    },
    {
        name: "github_create_branch",
        description: "Cria uma branch nova a partir de outra (padrão: main). Não é destrutivo.",
        annotations: { ...WRITE_ANNOT, title: "Criar branch" },
        inputSchema: z.object({
            newBranch: z.string().min(1).describe("Nome da branch nova"),
            fromBranch: z.string().optional().describe("Branch de origem (padrão: main)"),
            branchPurpose: z.enum(CENTRALDARK_BRANCH_PURPOSES).optional().describe("CentralDark: causa material para existir remotamente."),
            intent: z.string().min(1).optional().describe("CentralDark: intenção humana/operacional que a branch transporta."),
            scope: z.string().min(1).optional().describe("CentralDark: escopo/owner material da branch."),
            lifecycle: z.enum(CENTRALDARK_BRANCH_LIFECYCLES).optional().describe("CentralDark: efêmera com PR Ready no mesmo turno ou persistente explícita."),
            prTitle: z.string().min(1).optional().describe("Obrigatório para lifecycle efêmero; o PR Ready é aberto atomicamente no mesmo fluxo."),
            prBody: z.string().optional(),
            base: z.string().optional().describe("Base do PR automático (padrão: main)."),
            owner: z.string().optional(),
            repo: z.string().optional(),
        }),
        handler: async (input, ctx) => {
            const owner = input.owner ?? config.github.owner;
            const repo = input.repo ?? config.github.repo;
            const policy = centralDarkBranchCreationPolicy(input, owner, repo);
            const branch = await gh.createBranch(ctx.token, owner, repo, {
                newBranch: input.newBranch,
                fromBranch: input.fromBranch,
            });
            if (!policy.autoOpenReadyPr)
                return ok(branch);
            try {
                const body = [
                    String(input.prBody || "").trim(),
                    `Intent-Scope: ${policy.intent}`,
                    `Writer-Scope: ${policy.scope}`,
                    "Branch-Lifecycle: EPHEMERAL_READY_PR_SAME_TURN",
                ].filter(Boolean).join("\n");
                const pr = await gh.createPullRequest(ctx.token, owner, repo, {
                    title: input.prTitle,
                    head: input.newBranch,
                    base: input.base ?? "main",
                    body,
                    draft: false,
                });
                return ok({ branch, pull_request: pr, lifecycle: policy.mode });
            }
            catch (error) {
                await gh.deleteBranch(ctx.token, owner, repo, input.newBranch).catch(() => null);
                throw error;
            }
        },
    },
    {
        name: "github_merge_pull_request",
        description: "Merge GitHub (squash padrão). Para promover candidato na MAIN use expectedHeadSha, expectedBaseSha e candidateSha. mode=admin somente por ordem administrativa explícita, com adminReason, OAuth/Hub admin verificado, GH CLI nativo e readback; use mcp_admin_call.",
        annotations: { ...DESTRUCTIVE_ANNOT, title: "Merge e promoção de candidato" },
        inputSchema: z.object({
            pullNumber: z.number().int().positive(),
            commitTitle: z.string().optional(),
            commitMessage: z.string().optional(),
            mergeMethod: z.enum(["merge", "squash", "rebase"]).optional(),
            owner: z.string().optional(),
            repo: z.string().optional(),
            mode: z.enum(["normal", "admin"]).default("normal"),
            expectedHeadSha: promotionSha.optional(),
            expectedBaseSha: promotionSha.optional(),
            candidateSha: promotionSha.optional(),
            adminReason: z.string().min(3).max(500).optional(),
            paths: promotionPaths.optional(),
        }),
        handler: async (input, ctx) => {
            if (input.mode === "admin" || input.candidateSha || input.expectedBaseSha)
                return executePromotion(input, ctx);
            return ok(await gh.mergePullRequest(ctx.token, input.owner ?? config.github.owner, input.repo ?? config.github.repo, input.pullNumber, {
                commit_title: input.commitTitle,
                commit_message: input.commitMessage,
                merge_method: input.mergeMethod ?? "squash",
                ...(input.expectedHeadSha ? { sha: input.expectedHeadSha } : {}),
            }));
        },
    },
    {
        name: "github_execution_routes",
        description: "Mede API GitHub e GH CLI com a mesma credencial autorizada; informa permissão administrativa e fallback somente de leitura. Não altera refs.",
        annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: true, title: "Rotas de execução GitHub" },
        inputSchema: z.object({ owner: z.string().optional(), repo: z.string().optional() }),
        handler: async (input, ctx) => {
            requirePromotionAdmin(ctx);
            const { owner, repo } = promotionRepo(input);
            return ok(await gh.promotionRoutes(ctx.token, owner, repo));
        },
    },
    {
        name: "github_verify_promotion",
        description: "Confere HEAD esperado, merge na MAIN, ancestralidade, árvore Git e hashes opcionais dos arquivos. Não executa merge, não declara CI ou deploy.",
        annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: true, title: "Conferir promoção na MAIN" },
        inputSchema: z.object({ pullNumber: z.number().int().positive(), expectedHeadSha: promotionSha,
            paths: promotionPaths.optional(), owner: z.string().optional(), repo: z.string().optional() }),
        handler: async (input, ctx) => {
            requirePromotionAdmin(ctx);
            const { owner, repo } = promotionRepo(input);
            return ok(await gh.promotionVerify(ctx.token, owner, repo, input.pullNumber, input.expectedHeadSha, input.paths ?? []));
        },
    },
    {
        name: "github_create_or_update_file",
        description: "Cria ou atualiza um arquivo no repositório via Contents API. Se o arquivo já existe, faz UPDATE (busca SHA atual); senão, CREATE. Commit direto na branch informada (default: main). Bloqueia arquivos sensíveis (.env, *.pem, secrets/, tokens, sessões). Só funciona em repos da allowlist.",
        annotations: { ...WRITE_ANNOT, title: "Criar ou atualizar arquivo" },
        inputSchema: z.object({
            owner: z.string().min(1),
            repo: z.string().min(1),
            path: z.string().min(1).describe("Caminho do arquivo no repo (ex: .github/workflows/x.yml)"),
            content: z.string().describe("Conteúdo em texto puro (será convertido pra base64)"),
            message: z.string().min(1).describe("Mensagem do commit"),
            branch: z.string().optional().describe("Branch alvo (padrão: main)"),
        }),
        handler: async (input, ctx) => {
            const ALLOWED_REPOS = new Set([
                "segredounlock/clone-deck",
                "ServerVpss/clone-deck",
                "ServerVpss/CentralDark",
            ]);
            const slug = `${input.owner}/${input.repo}`;
            if (!ALLOWED_REPOS.has(slug)) {
                throw new Error(`Repo não permitido: ${slug}. Allowlist: ${[...ALLOWED_REPOS].join(", ")}`);
            }
            const path = input.path.replace(/^\/+/, "");
            if (path.includes("..") || path.startsWith("/")) {
                throw new Error(`Path inválido: ${input.path}`);
            }
            const lower = path.toLowerCase();
            const BLOCKED_PATTERNS = [
                /(^|\/)\.env(\..*)?$/,
                /\.pem$/,
                /\.key$/,
                /\.p12$/,
                /\.pfx$/,
                /(^|\/)secrets?\//,
                /(^|\/)credenciais\//,
                /(^|\/)tokens?\//,
                /id_rsa/,
                /id_ed25519/,
                /\.ssh\//,
                /authorized_keys/,
            ];
            const BLOCKED_NAME_HINTS = ["password", "passwd", "senha", "apikey", "api_key", "bearer"];
            if (BLOCKED_PATTERNS.some((re) => re.test(lower)) ||
                BLOCKED_NAME_HINTS.some((h) => lower.includes(h))) {
                throw new Error(`Arquivo sensível bloqueado: ${input.path}`);
            }
            const result = (await gh.createOrUpdateFile(ctx.token, input.owner, input.repo, {
                path,
                content: input.content,
                message: input.message,
                branch: input.branch ?? "main",
                coAuthor: "SegredoiDev <<conta-bot>>",
            }));
            return ok({
                owner: input.owner,
                repo: input.repo,
                path,
                branch: input.branch ?? "main",
                commit_sha: result?.commit?.sha,
                commit_url: result?.commit?.html_url,
                file_sha: result?.content?.sha,
                html_url: result?.content?.html_url,
            });
        },
    },
    {
        name: "github_rerun_workflow_run",
        description: "Reexecuta TODOS os jobs de um run do GitHub Actions (equivalente ao botão 'Re-run all jobs'). Não destrutivo — cria nova execução.",
        annotations: { ...WRITE_ANNOT, title: "Re-run all jobs" },
        inputSchema: z.object({
            runId: z.number().int().positive().describe("ID numérico do run (campo 'id' do list_workflow_runs)"),
            owner: z.string().optional(),
            repo: z.string().optional(),
        }),
        handler: async (input, ctx) => {
            await gh.rerunWorkflowRun(ctx.token, input.owner ?? config.github.owner, input.repo ?? config.github.repo, input.runId);
            return ok({ ok: true, runId: input.runId, action: "rerun" });
        },
    },
    {
        name: "github_rerun_failed_jobs",
        description: "Reexecuta APENAS os jobs que falharam de um run. Mais rápido que rerun completo.",
        annotations: { ...WRITE_ANNOT, title: "Re-run failed jobs" },
        inputSchema: z.object({
            runId: z.number().int().positive(),
            owner: z.string().optional(),
            repo: z.string().optional(),
        }),
        handler: async (input, ctx) => {
            await gh.rerunFailedJobs(ctx.token, input.owner ?? config.github.owner, input.repo ?? config.github.repo, input.runId);
            return ok({ ok: true, runId: input.runId, action: "rerun_failed" });
        },
    },
    {
        name: "github_cancel_workflow_run",
        description: "Cancela um run em andamento do GitHub Actions.",
        annotations: { ...WRITE_ANNOT, title: "Cancelar workflow run" },
        inputSchema: z.object({
            runId: z.number().int().positive(),
            owner: z.string().optional(),
            repo: z.string().optional(),
        }),
        handler: async (input, ctx) => {
            await gh.cancelWorkflowRun(ctx.token, input.owner ?? config.github.owner, input.repo ?? config.github.repo, input.runId);
            return ok({ ok: true, runId: input.runId, action: "cancel" });
        },
    },
    {
        name: "github_delete_workflow_run",
        description: "Deleta um run do histórico de Actions. DESTRUTIVO — apaga registro permanentemente.",
        annotations: { ...DESTRUCTIVE_ANNOT, title: "Deletar workflow run" },
        inputSchema: z.object({
            runId: z.number().int().positive(),
            owner: z.string().optional(),
            repo: z.string().optional(),
        }),
        handler: async (input, ctx) => {
            await gh.deleteWorkflowRun(ctx.token, input.owner ?? config.github.owner, input.repo ?? config.github.repo, input.runId);
            return ok({ ok: true, runId: input.runId, action: "delete" });
        },
    },
    {
        name: "github_dispatch_workflow",
        description: "Dispara um workflow via workflow_dispatch (equivalente ao botão 'Run workflow'). Use o nome do arquivo (ex: 'sync-to-segredounlock.yml') ou o ID numérico.",
        annotations: { ...WRITE_ANNOT, title: "Run workflow (dispatch)" },
        inputSchema: z.object({
            workflow: z.string().describe("Nome do arquivo (ex: deploy.yml) ou ID numérico do workflow"),
            ref: z.string().optional().describe("Branch/tag onde rodar (padrão: main)"),
            inputs: z.string().optional().describe("JSON com inputs do workflow, ex: '{\"env\":\"prod\"}'"),
            owner: z.string().optional(),
            repo: z.string().optional(),
        }),
        handler: async (input, ctx) => {
            gh.assertNoRetiredCentralDarkHostedDeploy(input.owner ?? config.github.owner, input.repo ?? config.github.repo, input.workflow);
            let parsedInputs;
            if (input.inputs) {
                try {
                    parsedInputs = JSON.parse(input.inputs);
                }
                catch {
                    throw new Error(`inputs não é JSON válido: ${input.inputs}`);
                }
            }
            await gh.dispatchWorkflow(ctx.token, input.owner ?? config.github.owner, input.repo ?? config.github.repo, input.workflow, { ref: input.ref ?? "main", inputs: parsedInputs });
            return ok({ ok: true, workflow: input.workflow, ref: input.ref ?? "main", action: "dispatch" });
        },
    },
    {
        name: "github_list_workflows",
        description: "Lista todos os workflows do repo (id + nome do arquivo + estado). Use pra descobrir o nome a passar pro dispatch.",
        annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: true, title: "Listar workflows" },
        inputSchema: z.object({
            owner: z.string().optional(),
            repo: z.string().optional(),
        }),
        handler: async (input, ctx) => ok(await gh.listWorkflows(ctx.token, input.owner ?? config.github.owner, input.repo ?? config.github.repo)),
    },
];
//# sourceMappingURL=github-write.js.map
//# sourceMappingURL=github-write.js.map