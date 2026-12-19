// Cliente mínimo da API do GitHub. Usa fetch nativo do Node 20+.
import { execFileSync } from "node:child_process";
import { log } from "../../log.js";
const GITHUB_API = "https://api.github.com";
export const GH_CLI_OWNER_MARKER = "centraldark-owner-cli-session";
export function ghCliCall(path, init = {}, token = GH_CLI_OWNER_MARKER) {
    const endpoint = String(path || "");
    const method = String(init.method || "GET").toUpperCase();
    if (!endpoint.startsWith("/") || endpoint.startsWith("//") || (endpoint.includes(String.fromCharCode(10)) || endpoint.includes(String.fromCharCode(13))) || !["GET", "POST", "PUT", "PATCH", "DELETE"].includes(method)) {
        throw new Error("GITHUB_CLI_INVALID_REQUEST");
    }
    // gh api usa exclusivamente o login guardado pelo proprio gh; nenhum segredo e lido ou emitido.
    const { GH_TOKEN, GITHUB_TOKEN, GH_ENTERPRISE_TOKEN, GITHUB_ENTERPRISE_TOKEN, ...safeEnv } = process.env;
    const args = ["api", endpoint, "--method", method, "--header", "Accept: application/vnd.github+json"];
    if (init.body !== undefined)
        args.push("--input", "-");
    try {
        const result = execFileSync("gh", args, {
            env: token === GH_CLI_OWNER_MARKER ? safeEnv : promotionCliEnv(token), encoding: "utf8", timeout: 12000, maxBuffer: 4000000,
            input: init.body, stdio: ["pipe", "pipe", "pipe"],
        }).trim();
        return result ? JSON.parse(result) : null;
    }
    catch (error) {
        if (error?.code === "ENOENT" || error?.code === "ENOTDIR") {
            throw Object.assign(new Error("GITHUB_CLI_RUNTIME_UNAVAILABLE"), { code: error.code, syscall: "spawn" });
        }
        throw new GitHubError(502, "GitHub CLI: chamada autorizada nao concluiu", null);
    }
}
export function ghCliAvailable() {
    try {
        return Boolean(ghCliCall("/user")?.login);
    }
    catch {
        return false;
    }
}
const LABEL_ALIASES = new Map([
    ["assign:chatgpt", ["🧠 AGENTE-CHATGPT"]],
    ["assign:claude", ["🧠 AGENTE-CLAUDE"]],
    ["assign:codex", ["🧠 AGENTE-CODEX"]],
    ["assign:grok", ["🧠 AGENTE-GROK"]],
    ["assign:supabase-bot", ["🧠 AGENTE-SUPABASE"]],
    ["assign:lovable", ["🎨 FRONTEND"]],
    ["auto", ["🤖 AUTO"]],
    ["bug", ["🐞 BUG"]],
    ["p0", ["🔴 PRIORIDADE-ALTA"]],
    ["p1", ["🔴 PRIORIDADE-ALTA"]],
    ["p2", ["🟡 PRIORIDADE-MÉDIA"]],
    ["p3", ["🟢 PRIORIDADE-BAIXA"]],
    ["severidade:p0", ["🔴 PRIORIDADE-ALTA"]],
    ["severidade:p1", ["🔴 PRIORIDADE-ALTA"]],
    ["severidade:p2", ["🟡 PRIORIDADE-MÉDIA"]],
    ["severidade:p3", ["🟢 PRIORIDADE-BAIXA"]],
    ["sentinela", ["🛡️ SENTINELA"]],
    ["vigia", ["🛡️ SENTINELA"]],
    ["revisao-humana", ["🆘 AJUDA-NECESSÁRIA"]],
    ["needs-codex-review", ["🟡 IA-PRECISA-REVISAR", "🧠 AGENTE-CODEX"]],
    ["permito-segredo", ["👑 PERMITO-SEGREDO"]],
    ["👑 permito-segredo", ["👑 PERMITO-SEGREDO"]],
    ["permito-pivete", []],
    ["stale", ["🧊 PARADO"]],
    ["superseded", ["SUPERSEDED"]],
]);
function foldLabelName(value) {
    return String(value?.name || value || "")
        .trim()
        .toLocaleLowerCase("pt-BR");
}
export function canonicalLabels(labels = []) {
    const out = [];
    for (const raw of labels || []) {
        const name = String(raw?.name || raw || "").trim();
        if (!name)
            continue;
        const mapped = LABEL_ALIASES.get(foldLabelName(name));
        if (mapped)
            out.push(...mapped);
        else if (/^assign:/i.test(name))
            continue;
        else
            out.push(name);
    }
    return [...new Set(out)];
}
export function normalizeRepoRef(owner, repo) {
    const clean = (value) => String(value ?? "").trim().replace(/^\/+|\/+$/g, "");
    const explicitOwner = clean(owner);
    const repoInput = clean(repo);
    if (!repoInput)
        throw new Error("GitHub repo ausente");
    const parts = repoInput.split("/").filter(Boolean);
    if (parts.length > 2)
        throw new Error(`GitHub repo inválido: ${repoInput}`);
    let resolvedOwner = explicitOwner;
    let resolvedRepo = parts[0];
    if (parts.length === 2) {
        const [embeddedOwner, embeddedRepo] = parts;
        if (resolvedOwner && resolvedOwner.toLocaleLowerCase("en-US") !== embeddedOwner.toLocaleLowerCase("en-US")) {
            throw new Error(`GitHub owner/repo conflitantes: owner=${resolvedOwner} repo=${repoInput}`);
        }
        resolvedOwner = embeddedOwner;
        resolvedRepo = embeddedRepo;
    }
    if (!resolvedOwner)
        throw new Error("GitHub owner ausente");
    if (!resolvedRepo)
        throw new Error("GitHub repo ausente");
    return {
        owner: resolvedOwner,
        repo: resolvedRepo,
        fullName: `${resolvedOwner}/${resolvedRepo}`,
    };
}
function repoBase(owner, repo) {
    const normalized = normalizeRepoRef(owner, repo);
    return `/repos/${encodeURIComponent(normalized.owner)}/${encodeURIComponent(normalized.repo)}`;
}
export class GitHubError extends Error {
    status;
    body;
    constructor(status, message, body) {
        super(message);
        this.status = status;
        this.body = body;
        this.name = "GitHubError";
    }
}
async function ghFetch(token, path, init) {
    if (token === GH_CLI_OWNER_MARKER)
        return ghCliCall(path, init);
    const res = await fetch(`${GITHUB_API}${path}`, {
        ...init,
        headers: {
            Accept: "application/vnd.github+json",
            Authorization: `Bearer ${token}`,
            "X-GitHub-Api-Version": "2022-11-28",
            "User-Agent": "MCP-CentralDark/0.1",
            ...(init?.headers ?? {}),
        },
    });
    if (!res.ok) {
        const text = await res.text().catch(() => "");
        log.warn("github_api_error", { path, status: res.status });
        throw new GitHubError(res.status, `GitHub API ${res.status}: ${path}`, text);
    }
    if (res.status === 204)
        return null;
    return res.json();
}
async function ghJson(token, method, path, body) {
    return ghFetch(token, path, {
        method,
        headers: { "Content-Type": "application/json" },
        body: body !== undefined ? JSON.stringify(body) : undefined,
    });
}
// Promotion uses the existing GitHub client and native CLI; credentials never
// change identity on fallback. Only read operations may be retried by route.
function promotionCliEnv(token) {
    if (typeof token !== "string" || !token.trim())
        throw new Error("GITHUB_AUTH_REQUIRED");
    const { GH_TOKEN, GITHUB_TOKEN, GH_ENTERPRISE_TOKEN, GITHUB_ENTERPRISE_TOKEN, ...safeEnv } = process.env;
    return {
        ...safeEnv, GH_HOST: "github.com", GH_PROMPT_DISABLED: "1",
        ...(token === GH_CLI_OWNER_MARKER ? {} : { GH_TOKEN: token }),
    };
}
async function promotionRead(token, endpoint) {
    if (!token)
        throw new Error("GITHUB_AUTH_REQUIRED");
    try {
        return await ghFetch(token, endpoint, { signal: AbortSignal.timeout(12000) });
    }
    catch (error) {
        // No alternate account and no retry around denied permissions/rate limits.
        if (token === GH_CLI_OWNER_MARKER ||
            (error instanceof GitHubError && ![502, 503, 504].includes(error.status)))
            throw error;
        return ghCliCall(endpoint, {}, token);
    }
}
export async function promotionState(token, owner, repo, pullNumber) {
    const prefix = repoBase(owner, repo);
    const pr = await promotionRead(token, prefix + "/pulls/" + pullNumber);
    const base = await promotionRead(token, prefix + "/git/ref/heads/" + encodeURIComponent(pr.base.ref));
    return {
        number: pr.number, state: pr.state, merged: pr.merged === true, mergeable: pr.mergeable,
        headSha: pr.head.sha, headRef: pr.head.ref, headRepo: pr.head.repo?.full_name ?? null,
        baseSha: base.object.sha, baseRef: pr.base.ref, baseRepo: pr.base.repo?.full_name ?? null,
        mergeSha: pr.merged === true ? pr.merge_commit_sha : null, url: pr.html_url,
    };
}
export async function promotionCommit(token, owner, repo, sha) {
    return promotionRead(token, repoBase(owner, repo) + "/git/commits/" + sha);
}
export async function promotionAdvanceHead(token, owner, repo, branch, candidateSha) {
    // The caller pins the parent and current head. Never force-update a ref.
    return ghJson(token, "PATCH", repoBase(owner, repo) + "/git/refs/heads/" + encodeURIComponent(branch), { sha: candidateSha, force: false });
}
export async function promotionRoutes(token, owner, repo) {
    if (!token)
        throw new Error("GITHUB_AUTH_REQUIRED");
    const rest = token === GH_CLI_OWNER_MARKER ? null : await Promise.allSettled([
        getViewer(token), getRepo(token, owner, repo),
    ]);
    let cli = null;
    try {
        const actor = ghCliCall("/user", {}, token);
        const target = ghCliCall(repoBase(owner, repo), {}, token);
        cli = { available: Boolean(actor?.login), actor: actor?.login ?? null, admin: target?.permissions?.admin === true };
    }
    catch {
        cli = { available: false, actor: null, admin: false };
    }
    return {
        rest: rest ? { available: rest.every(r => r.status === "fulfilled"),
            actor: rest[0].value?.login ?? null, admin: rest[1].value?.permissions?.admin === true } :
            { available: false, reason: "NATIVE_CLI_BINDING" },
        cli, fallback: "READ_ONLY_SAME_CREDENTIAL_ON_TRANSPORT_FAILURE",
        administrativeMerge: cli.available && cli.admin,
        mutationRetry: "NO_AUTOMATIC_RETRY_OR_CROSS_ACCOUNT_FALLBACK",
    };
}
export async function promotionAdminMerge(token, owner, repo, pullNumber, input) {
    if (normalizeRepoRef(owner, repo).fullName.toLowerCase() !== "servervpss/centraldark" ||
        !Number.isSafeInteger(pullNumber) || pullNumber <= 0 ||
        !/^[a-f0-9]{40}$/i.test(input.sha) ||
        !["squash", "merge", "rebase"].includes(input.merge_method))
        throw new Error("ADMIN_MERGE_SCOPE_INVALID");
    // The same verified credential is used for the permission check and CLI.
    const routes = await promotionRoutes(token, owner, repo);
    if (!routes.administrativeMerge)
        throw new Error("GITHUB_ADMIN_CLI_UNAVAILABLE_OR_UNAUTHORIZED");
    const args = ["pr", "merge", String(pullNumber), "--repo", "github.com/ServerVpss/CentralDark",
        "--" + input.merge_method, "--admin", "--match-head-commit", input.sha];
    if (input.commit_title)
        args.push("--subject=" + input.commit_title);
    if (input.commit_message)
        args.push("--body=" + input.commit_message);
    try {
        execFileSync("gh", args, { env: promotionCliEnv(token), encoding: "utf8", timeout: 30000,
            maxBuffer: 4000000, stdio: ["ignore", "pipe", "pipe"] });
    }
    catch {
        // Never replay a mutation after an uncertain exit; caller must read back.
        throw new Error("GITHUB_ADMIN_MERGE_UNCERTAIN_READBACK_REQUIRED");
    }
}
export async function promotionVerify(token, owner, repo, pullNumber, expectedHeadSha, paths = []) {
    const state = await promotionState(token, owner, repo, pullNumber);
    if (!state.merged || !state.mergeSha || state.headSha !== expectedHeadSha) {
        return { ok: false, status: "PROMOTION_NOT_PROVEN", ...state, expectedHeadSha };
    }
    const [candidate, merged, comparison] = await Promise.all([
        promotionCommit(token, owner, repo, expectedHeadSha),
        promotionCommit(token, owner, repo, state.mergeSha),
        state.baseSha === state.mergeSha ? Promise.resolve(null) :
            promotionRead(token, repoBase(owner, repo) + "/compare/" + state.mergeSha + "..." + state.baseSha),
    ]);
    const containedInBase = state.baseSha === state.mergeSha ||
        (comparison?.merge_base_commit?.sha === state.mergeSha && comparison?.status === "ahead");
    const files = await Promise.all(paths.map(async (path) => {
        const blobAt = async (sha) => {
            try {
                const item = await promotionRead(token, repoBase(owner, repo) + "/contents/" +
                    path.split("/").map(encodeURIComponent).join("/") + "?ref=" + sha);
                return { found: Boolean(item?.sha), sha: item?.sha ?? null };
            }
            catch (error) {
                if (error instanceof GitHubError && error.status === 404)
                    return { found: false, sha: null };
                throw error;
            }
        };
        const [expected, actual] = await Promise.all([blobAt(expectedHeadSha), blobAt(state.mergeSha)]);
        return { path, expected, actual, matches: expected.sha === actual.sha && expected.found === actual.found };
    }));
    const treeMatches = Boolean(candidate.tree?.sha && candidate.tree.sha === merged.tree?.sha);
    const verified = containedInBase && treeMatches && files.every(file => file.matches);
    return { ok: verified, status: verified ? "MAIN_READBACK_VERIFIED" : "MERGED_READBACK_MISMATCH",
        ...state, expectedHeadSha, containedInBase, treeMatches, candidateTree: candidate.tree?.sha,
        mergedTree: merged.tree?.sha, files, ciProven: false, deployed: false };
}
export async function getViewer(token) {
    return ghFetch(token, "/user");
}
// Checa o token: tipo, scopes (classic), permissões no repo, rate limit e se dá pra Actions write.
export async function checkToken(token, owner, repo) {
    if (token === GH_CLI_OWNER_MARKER) {
        const user = ghCliCall("/user");
        let permissions;
        if (owner && repo) {
            try {
                permissions = ghCliCall(repoBase(owner, repo))?.permissions;
            }
            catch { /* permissao nao provada */ }
        }
        return {
            ok: Boolean(user?.login), status: user?.login ? 200 : 503,
            user: user?.login || null, tokenType: "gh-cli", tokenPrefix: "cli",
            expiresAt: null, scopes: [], acceptedScopesForUserEndpoint: [],
            rateLimit: { limit: null, remaining: null, reset: null },
            repoCheck: owner && repo ? { owner, repo, permissions } : undefined,
            actionsWriteHint: "unknown",
            advice: "Sessao gh CLI autenticada; permissao de escrita requer prova por operacao.",
        };
    }
    const res = await fetch(`${GITHUB_API}/user`, {
        headers: {
            Accept: "application/vnd.github+json",
            Authorization: `Bearer ${token}`,
            "X-GitHub-Api-Version": "2022-11-28",
            "User-Agent": "MCP-CentralDark/0.1",
        },
    });
    const scopes = (res.headers.get("x-oauth-scopes") ?? "")
        .split(",").map((s) => s.trim()).filter(Boolean);
    const acceptedScopes = (res.headers.get("x-accepted-oauth-scopes") ?? "")
        .split(",").map((s) => s.trim()).filter(Boolean);
    const tokenExpiration = res.headers.get("github-authentication-token-expiration");
    let user = {};
    try {
        user = (await res.json());
    }
    catch { /* ignora */ }
    let tokenType = "unknown";
    if (token.startsWith("ghp_"))
        tokenType = "classic-pat";
    else if (token.startsWith("github_pat_"))
        tokenType = "fine-grained-pat";
    else if (token.startsWith("gho_"))
        tokenType = "oauth-app";
    else if (token.startsWith("ghs_") || token.startsWith("ghu_"))
        tokenType = "github-app";
    let repoPermissions;
    let actionsWriteHint = "unknown";
    if (owner && repo) {
        try {
            const r = (await ghFetch(token, `${repoBase(owner, repo)}`));
            repoPermissions = r.permissions;
            const hasWorkflowScope = scopes.includes("workflow") || scopes.includes("repo");
            const canPush = !!(repoPermissions?.push || repoPermissions?.maintain || repoPermissions?.admin);
            if (tokenType === "classic-pat")
                actionsWriteHint = hasWorkflowScope && canPush ? "yes" : "no";
            else
                actionsWriteHint = canPush ? "yes" : "no";
        }
        catch {
            actionsWriteHint = "unknown";
        }
    }
    return {
        ok: res.ok,
        status: res.status,
        user: user.login ?? null,
        tokenType,
        tokenPrefix: token.slice(0, 4) + "…",
        expiresAt: tokenExpiration || null,
        scopes,
        acceptedScopesForUserEndpoint: acceptedScopes,
        rateLimit: {
            limit: res.headers.get("x-ratelimit-limit"),
            remaining: res.headers.get("x-ratelimit-remaining"),
            reset: res.headers.get("x-ratelimit-reset"),
        },
        repoCheck: owner && repo ? { owner, repo, permissions: repoPermissions } : undefined,
        actionsWriteHint,
        advice: actionsWriteHint === "no"
            ? tokenType === "classic-pat"
                ? "PAT classic SEM scope 'workflow'. Regenere em github.com/settings/tokens marcando 'workflow' (e 'repo')."
                : "Token SEM permissão de escrita no repo. Em fine-grained: marque 'Actions: Read and write' e 'Contents: Read and write' pro repo alvo."
            : actionsWriteHint === "yes"
                ? "Token aparenta ter permissão pra reexecutar/disparar workflows."
                : "Passa owner+repo pra checar permissões do repo.",
    };
}
export async function listRepos(token, opts = {}) {
    const perPage = opts.perPage ?? 30;
    const page = opts.page ?? 1;
    return ghFetch(token, `/user/repos?per_page=${perPage}&page=${page}&sort=updated`);
}
export async function getRepo(token, owner, repo) {
    return ghFetch(token, `${repoBase(owner, repo)}`);
}
export async function listIssues(token, owner, repo, opts = {}) {
    const state = opts.state ?? "open";
    const perPage = opts.perPage ?? 30;
    const page = opts.page ?? 1;
    return ghFetch(token, `${repoBase(owner, repo)}/issues?state=${state}&per_page=${perPage}&page=${page}`);
}
export async function listPullRequests(token, owner, repo, opts = {}) {
    const state = opts.state ?? "open";
    const perPage = opts.perPage ?? 30;
    const page = opts.page ?? 1;
    return ghFetch(token, `${repoBase(owner, repo)}/pulls?state=${state}&per_page=${perPage}&page=${page}`);
}
export async function getFileContent(token, owner, repo, path, ref) {
    const q = ref ? `?ref=${encodeURIComponent(ref)}` : "";
    const data = await ghFetch(token, `${repoBase(owner, repo)}/contents/${encodeURIComponent(path)}${q}`);
    if (data && typeof data === "object" && "content" in data && typeof data.content === "string") {
        const decoded = Buffer.from(data.content, "base64").toString("utf-8");
        return { ...data, decoded };
    }
    return data;
}
// ---------- Escrita ----------
export async function createIssue(token, owner, repo, input) {
    const labels = canonicalLabels(input.labels || []);
    return ghJson(token, "POST", `${repoBase(owner, repo)}/issues`, {
        ...input,
        ...(input.labels ? { labels } : {}),
    });
}
export async function getIssue(token, owner, repo, issueNumber) {
    return ghFetch(token, `${repoBase(owner, repo)}/issues/${issueNumber}`);
}
export async function commentIssue(token, owner, repo, issueNumber, body) {
    return ghJson(token, "POST", `${repoBase(owner, repo)}/issues/${issueNumber}/comments`, { body });
}
export async function closeIssue(token, owner, repo, issueNumber, input = {}) {
    if (input.body && input.body.trim()) {
        await commentIssue(token, owner, repo, issueNumber, input.body);
    }
    return ghJson(token, "PATCH", `${repoBase(owner, repo)}/issues/${issueNumber}`, {
        state: "closed",
        state_reason: input.stateReason ?? "completed",
    });
}
export async function createPullRequest(token, owner, repo, input) {
    return ghJson(token, "POST", `${repoBase(owner, repo)}/pulls`, input);
}
export async function mergePullRequest(token, owner, repo, pullNumber, input = {}) {
    return ghJson(token, "PUT", `${repoBase(owner, repo)}/pulls/${pullNumber}/merge`, input);
}
// Pega o SHA de uma branch.
export async function getBranchSha(token, owner, repo, branch) {
    const data = await ghFetch(token, `${repoBase(owner, repo)}/git/ref/heads/${encodeURIComponent(branch)}`);
    return data.object.sha;
}
// Cria uma branch nova a partir de outra (default: main).
export async function createBranch(token, owner, repo, input) {
    const fromSha = await getBranchSha(token, owner, repo, input.fromBranch ?? "main");
    return ghJson(token, "POST", `${repoBase(owner, repo)}/git/refs`, {
        ref: `refs/heads/${input.newBranch}`,
        sha: fromSha,
    });
}
export async function deleteBranch(token, owner, repo, branch) {
    return ghJson(token, "DELETE", `${repoBase(owner, repo)}/git/refs/heads/${encodeURIComponent(branch)}`);
}
// Últimos N commits de uma branch.
export async function listCommits(token, owner, repo, opts = {}) {
    const sha = opts.branch ?? "main";
    const perPage = opts.perPage ?? 20;
    const page = opts.page ?? 1;
    const path = opts.path ? `&path=${encodeURIComponent(opts.path)}` : "";
    return ghFetch(token, `${repoBase(owner, repo)}/commits?sha=${encodeURIComponent(sha)}&per_page=${perPage}&page=${page}${path}`);
}
// Lista os últimos runs do GitHub Actions.
export async function listWorkflowRuns(token, owner, repo, opts = {}) {
    const perPage = opts.perPage ?? 10;
    const params = new URLSearchParams();
    params.set("per_page", String(perPage));
    if (opts.branch)
        params.set("branch", opts.branch);
    if (opts.status)
        params.set("status", opts.status);
    return ghFetch(token, `${repoBase(owner, repo)}/actions/runs?${params.toString()}`);
}
// Reexecuta um run inteiro do GitHub Actions.
export async function rerunWorkflowRun(token, owner, repo, runId) {
    return ghJson(token, "POST", `${repoBase(owner, repo)}/actions/runs/${runId}/rerun`);
}
// Reexecuta apenas os jobs que falharam de um run.
export async function rerunFailedJobs(token, owner, repo, runId) {
    return ghJson(token, "POST", `${repoBase(owner, repo)}/actions/runs/${runId}/rerun-failed-jobs`);
}
// Cancela um run em andamento.
export async function cancelWorkflowRun(token, owner, repo, runId) {
    return ghJson(token, "POST", `${repoBase(owner, repo)}/actions/runs/${runId}/cancel`);
}
// Deleta um run (limpeza de histórico).
export async function deleteWorkflowRun(token, owner, repo, runId) {
    return ghJson(token, "DELETE", `${repoBase(owner, repo)}/actions/runs/${runId}`);
}
// Dispara workflow_dispatch num workflow (por id numérico ou nome do arquivo, ex: deploy.yml).
// Cadeado GLOBAL de rota: o workflow hospedado legado não integra o deploy.
export function assertNoRetiredCentralDarkHostedDeploy(owner, repo, workflowIdOrFile) {
    if (`${owner}/${repo}` !== "ServerVpss/CentralDark")
        return;
    const raw = String(workflowIdOrFile ?? "").trim();
    const basename = raw.replaceAll("\\", "/").split("/").at(-1)?.toLowerCase() ?? "";
    if (basename === "vps-ssh-exec.yml" || raw === "301288932") {
        throw new Error("CENTRALDARK_HOSTED_DEPLOY_ROUTE_LOCKED: " +
            "receita prioridade 0 exige MCP CentralDark → " +
            "centraldark_deploy_micro_fallback → VPS; não disparar runner hospedado.");
    }
}
export async function dispatchWorkflow(token, owner, repo, workflowIdOrFile, input) {
    assertNoRetiredCentralDarkHostedDeploy(owner, repo, workflowIdOrFile);
    return ghJson(token, "POST", `${repoBase(owner, repo)}/actions/workflows/${encodeURIComponent(String(workflowIdOrFile))}/dispatches`, { ref: input.ref, inputs: input.inputs });
}
// Lista workflows do repo (id + nome do arquivo).
export async function listWorkflows(token, owner, repo) {
    return ghFetch(token, `${repoBase(owner, repo)}/actions/workflows?per_page=100`);
}
// Busca de código no repo (GitHub Search API).
export async function searchCode(token, query, opts = {}) {
    const perPage = opts.perPage ?? 20;
    const page = opts.page ?? 1;
    return ghFetch(token, `/search/code?q=${encodeURIComponent(query)}&per_page=${perPage}&page=${page}`);
}
// Cria ou atualiza um arquivo no repo via Contents API.
// Se o arquivo já existe, busca o SHA atual primeiro (UPDATE).
// Senão, faz CREATE puro.
export async function createOrUpdateFile(token, owner, repo, input) {
    // Tenta pegar SHA atual (se arquivo existe)
    let sha;
    try {
        const existing = await ghFetch(token, `${repoBase(owner, repo)}/contents/${encodeURIComponent(input.path)}${input.branch ? `?ref=${encodeURIComponent(input.branch)}` : ""}`);
        if (existing && typeof existing === "object" && "sha" in existing) {
            sha = existing.sha;
        }
    }
    catch (err) {
        if (!(err instanceof GitHubError) || err.status !== 404)
            throw err;
        // 404 = arquivo novo, segue sem sha
    }
    const fullMessage = input.coAuthor
        ? `${input.message}\n\nCo-authored-by: ${input.coAuthor}`
        : input.message;
    const body = {
        message: fullMessage,
        content: Buffer.from(input.content, "utf-8").toString("base64"),
        ...(input.branch ? { branch: input.branch } : {}),
        ...(sha ? { sha } : {}),
    };
    return ghJson(token, "PUT", `${repoBase(owner, repo)}/contents/${encodeURIComponent(input.path)}`, body);
}
//# sourceMappingURL=github.js.map
//# sourceMappingURL=github.js.map