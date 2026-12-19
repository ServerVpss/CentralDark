// Tool unificada de status do deploy: junta GitHub Actions + último commit + PM2 + commit atual na VPS
// #OBSERVACOES# @owner apps/modulos/mcp/src/tools/deploy/deploy.js
// @doc_ref docs/CONSCIENCIA/RECEIPTS/2026-10-06-mcp-unified-capability-catalog-metabolism.md
// @last_updated 2026-10-21T20:15:38.717Z
// @implementado explicit PM2 runtime PATH and pipeline exitCode classification
// @pendente CI T1, exact runtime PID/source identity
// @estado SOURCE_CANARY @next_cursor PR_HEAD_CI_CANARY_T1
// num resumo único com veredito OK / ALERTA / ERRO.
import { z } from "zod";
import { config } from "../../config.js";
import * as gh from "../github/github.js";
import { runShell } from "../vps/vps.js";
import { centraldarkCapabilityTools } from "./centraldark-capabilities.js";
function validCommitSha(value) {
    return typeof value === "string" && /^[0-9a-f]{40}$/i.test(value) && !/^0{40}$/.test(value);
}
function ok(data) {
    return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
}
export const deployTools = [
    ...centraldarkCapabilityTools,
    {
        name: "deploy_status",
        description: "Resumo unificado do estado do deploy: último commit no GitHub vs commit atual na VPS, status dos últimos workflows, processos PM2 com restart anormal. Devolve STATUS: OK | ALERTA | ERRO + detalhes. Apenas leitura.",
        annotations: {
            readOnlyHint: true,
            destructiveHint: false,
            idempotentHint: true,
            openWorldHint: true,
            title: "Status do deploy (unificado)",
        },
        inputSchema: z.object({
            owner: z.string().optional(),
            repo: z.string().optional(),
            branch: z.string().optional().describe("Branch (padrão: main)"),
        }),
        handler: async (input, ctx) => {
            const owner = input.owner ?? config.github.owner;
            const repo = input.repo ?? config.github.repo;
            const branch = input.branch ?? "main";
            const alerts = [];
            const errors = [];
            // 1. Último commit no GitHub
            let githubCommit = {};
            try {
                const commits = (await gh.listCommits(ctx.token, owner, repo, { branch, perPage: 1 }));
                if (!validCommitSha(commits[0]?.sha))
                    throw new Error("GITHUB_COMMIT_SHA_UNVERIFIED");
                if (commits[0]) {
                    githubCommit = {
                        sha: commits[0].sha.slice(0, 7),
                        fullSha: commits[0].sha.toLowerCase(),
                        message: commits[0].commit.message.split("\n")[0].slice(0, 100),
                        date: commits[0].commit.author.date,
                    };
                }
            }
            catch (e) {
                errors.push(`github_commits: ${String(e)}`);
            }
            // 2. Últimos workflow runs
            let workflowRuns = [];
            try {
                const runs = (await gh.listWorkflowRuns(ctx.token, owner, repo, { perPage: 5, branch }));
                workflowRuns = (runs.workflow_runs ?? []).map((r) => ({
                    name: r.name,
                    status: r.status,
                    conclusion: r.conclusion ?? undefined,
                    created_at: r.created_at,
                    url: r.html_url,
                }));
                const failed = workflowRuns.filter((r) => r.conclusion === "failure");
                if (failed.length > 0) {
                    errors.push(`${failed.length} workflow run(s) com conclusion=failure nos últimos 5`);
                }
                const running = workflowRuns.filter((r) => r.status === "in_progress" || r.status === "queued");
                if (running.length > 0) {
                    alerts.push(`${running.length} workflow run(s) ainda em execução`);
                }
            }
            catch (e) {
                errors.push(`github_workflows: ${String(e)}`);
            }
            // 3. Commit atual na VPS
            let vpsCommit = {};
            try {
                // HEAD identity is mandatory. Never turn a failed Git command into "0".
                const res = await runShell("git rev-parse --verify HEAD && git log -1 --format=%s", { cwd: config.vps.repoPath, timeoutMs: 15_000 });
                if (res.exitCode !== 0)
                    throw new Error(`VPS_GIT_PROBE_FAILED_EXIT_${res.exitCode}`);
                const [fullSha, ...messageLines] = res.stdout.trim().split(/\r?\n/);
                if (!validCommitSha(fullSha))
                    throw new Error("VPS_COMMIT_SHA_UNVERIFIED");
                vpsCommit = { sha: fullSha.slice(0, 7), fullSha: fullSha.toLowerCase(), message: messageLines.join(" ").slice(0, 100), behind: null };
                if (validCommitSha(githubCommit.fullSha)) {
                    // Only use the verified SHA as the Git argument, not an interpolated branch.
                    if (vpsCommit.fullSha === githubCommit.fullSha)
                        vpsCommit.behind = false;
                    else {
                        const distance = await runShell(`git rev-list --count HEAD..${githubCommit.fullSha}`, { cwd: config.vps.repoPath, timeoutMs: 15_000 });
                        const value = distance.stdout.trim();
                        if (distance.exitCode === 0 && /^\d+$/.test(value)) {
                            const behind = Number(value);
                            if (Number.isSafeInteger(behind)) {
                                vpsCommit.behind = behind > 0;
                                if (behind > 0)
                                    alerts.push(`VPS está ${behind} commit(s) atrás do SHA GitHub observado`);
                            }
                        }
                    }
                }
            }
            catch (e) {
                errors.push(`vps_commit: ${String(e)}`);
            }
            // 4. PM2 — processos com restart anormal ou parados
            let pm2Summary = [];
            try {
                // Projeta só campos não sensíveis ANTES de runShell sanitizar a saída.
                // Isso evita corromper o JSON bruto do PM2 (que contém env/secrets) e fixa o daemon canônico.
                // Não esconder falha PM2 sob JSON truncado: pipefail preserva exitCode.
                // A projeção Python recebe o JSON inteiro via pipe, nunca expõe env/secrets.
                const res = await runShell("set -o pipefail; command -v pm2 >/dev/null || exit 127; PM2_HOME=/root/.pm2 pm2 jlist 2>/dev/null | python3 -c 'import sys,json; d=json.load(sys.stdin); print(json.dumps([[p.get(\"name\"),p.get(\"pm2_env\",{}).get(\"status\"),p.get(\"pm2_env\",{}).get(\"restart_time\",0),p.get(\"pm2_env\",{}).get(\"pm_uptime\",0)] for p in d]))'", { timeoutMs: 15_000 });
                if (res.exitCode === 127)
                    throw new Error("PM2_NOT_IN_RUNTIME_PATH");
                if (res.exitCode !== 0)
                    throw new Error(`PM2_PROBE_FAILED_EXIT_${res.exitCode}`);
                const projected = res.stdout.trim();
                if (!projected)
                    throw new Error("PM2_PROBE_EMPTY_OUTPUT");
                let list;
                try {
                    list = JSON.parse(projected);
                }
                catch {
                    throw new Error("PM2_SUMMARY_JSON_INVALID");
                }
                if (!Array.isArray(list))
                    throw new Error("PM2_SUMMARY_NOT_ARRAY");
                const now = Date.now();
                pm2Summary = list.map(([name, status, restarts, pmUptime]) => ({
                    name,
                    status,
                    restarts,
                    uptime_min: Math.round((now - pmUptime) / 60_000),
                }));
                const stopped = pm2Summary.filter((p) => p.status !== "online");
                if (stopped.length > 0) {
                    const real = stopped.filter((p) => p.name !== "whatsapp-server");
                    if (real.length > 0) {
                        errors.push(`PM2 com status≠online: ${real.map((p) => p.name).join(", ")}`);
                    }
                    else {
                        alerts.push(`PM2 stopped (esperado): ${stopped.map((p) => p.name).join(", ")}`);
                    }
                }
                const looping = pm2Summary.filter((p) => p.status === "online" && p.uptime_min < 2 && p.restarts > 5);
                if (looping.length > 0) {
                    errors.push(`PM2 em restart loop: ${looping.map((p) => p.name).join(", ")}`);
                }
            }
            catch (e) {
                errors.push(`vps_pm2: ${String(e)}`);
            }
            // 5. Sync GitHub ↔ VPS
            const haveIdentity = validCommitSha(githubCommit.fullSha) && validCommitSha(vpsCommit.fullSha);
            const syncState = !haveIdentity ? "UNKNOWN" : githubCommit.fullSha === vpsCommit.fullSha ? "MATCH" : "DIVERGENT";
            const synced = syncState === "MATCH";
            if (syncState === "UNKNOWN")
                errors.push("SYNC_SHA_UNVERIFIED");
            if (syncState === "DIVERGENT")
                alerts.push("SHA GitHub e HEAD VPS divergentes (sincronização não comprovada)");
            const status = errors.length > 0 ? "ERRO" : alerts.length > 0 ? "ALERTA" : "OK";
            return ok({
                status,
                resumo: {
                    erros: errors,
                    alertas: alerts,
                    ok: status === "OK" ? "Tudo sincronizado e rodando." : undefined,
                },
                github: {
                    owner,
                    repo,
                    branch,
                    ultimoCommit: githubCommit,
                    ultimosWorkflows: workflowRuns,
                },
                vps: {
                    repoPath: config.vps.repoPath,
                    commitAtual: vpsCommit,
                    pm2: pm2Summary,
                },
                sincronizado: synced,
                sync_state: syncState,
                verificadoEm: new Date().toISOString(),
            });
        },
    },
];
//# sourceMappingURL=deploy.js.map
//# sourceMappingURL=deploy.js.map