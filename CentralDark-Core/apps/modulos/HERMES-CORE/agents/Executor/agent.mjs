#!/usr/bin/env node
// Agente Executor — executa a etapa decidida pelo core com trava de segurança.
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { writeFile, readFile, mkdir } from 'node:fs/promises';
import { dirname, resolve, isAbsolute, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const pexec = promisify(execFile);
import { registrar as registrarNoLedger } from '../Knowledge-Collector/agent.mjs';
import { handle as handlerUniversal } from '../Universal-Handler/agent.mjs';
const ROOT = '/root/CentralDark';
const ARSENAL_APRENDIZADOS = join(ROOT, 'docs/CONSCIENCIA/ARSENAL/APRENDIZADOS.md');

const BLOQUEIOS = [
  /\breboot\b/i, /\bshutdown\b/i, /\bhalt\b/i, /\bpoweroff\b/i,
  /\brm\s+-rf\s+\/(\s|$)/i, /\brm\s+-rf\s+\/\*/i,
  /whatsapp-server/i,
  /git\s+push\s+.*--force/i,
  /pm2\s+(delete|stop|restart)\s+(1|whatsapp)/i,
];

function bloqueia(cmd) {
  for (const rx of BLOQUEIOS) if (rx.test(cmd)) return `bloqueio: ${rx}`;
  if (/\b(rm|mv|cp|chmod|chown)\b/.test(cmd)) {
    const paths = cmd.match(/\/root\/[^\s'";]+/g) || [];
    for (const p of paths) if (!p.startsWith(ROOT)) return `path fora do CentralDark: ${p}`;
  }
  return null;
}

function pathSafe(p) {
  const abs = isAbsolute(p) ? p : resolve(ROOT, p);
  if (!abs.startsWith(ROOT + '/') && abs !== ROOT) throw new Error(`path fora do CentralDark: ${abs}`);
  return abs;
}

// Redator de segredos — nenhum token/chave persiste em state.json, hermes.log ou notificação.
// Todo retorno de _executar passa por aqui como defesa em profundidade para qualquer ferramenta.
const PADROES_SEGREDO = [
  /sk-elite-[A-Za-z0-9_-]{6,}/g,
  /sk-[A-Za-z0-9_-]{20,}/g,
  /Bearer\s+[A-Za-z0-9._-]{20,}/gi,
  /eyJ[A-Za-z0-9._-]{20,}/g, // JWT (Supabase/anon keys)
];
function redigirSegredos(s) {
  let t = String(s ?? '');
  for (const rx of PADROES_SEGREDO) {
    t = t.replace(rx, m => m.slice(0, 6) + '…REDACTED');
  }
  return t;
}

// Binding explícito ao PR existente da missão. Não inventar número nem escolher
// outro repo. O publicador canônico ainda verifica a rota e o readback.
export function resolveWriterTrace(args = {}, env = process.env) {
  const requested = String(args.pr_number ?? '').trim();
  const configured = String(env.WRITER_TRACE_PR ?? '').trim();
  const repo = String(env.WRITER_TRACE_REPO ?? 'ServerVpss/CentralDark').trim();
  if (repo.toLowerCase() !== 'servervpss/centraldark') {
    return { ok: false, saida: 'PUBLISH_BLOCKED_TRACE_REPO_MISMATCH' };
  }
  if (requested && configured && requested !== configured) {
    return { ok: false, saida: 'PUBLISH_BLOCKED_TRACE_PR_CONFLICT' };
  }
  const pr = requested || configured;
  if (!/^[1-9][0-9]*$/.test(pr)) {
    return { ok: false, saida: 'PUBLISH_BLOCKED_TRACE_PR_REQUIRED: recuperar PR existente da missão; não inventar outro' };
  }
  return { ok: true, pr, repo: 'ServerVpss/CentralDark' };
}

// Keep authoritative markers ahead of truncated verbose output. A published
// SHA is not proof of teardown. Never retry a confirmed push just for cleanup.
export function classifyWriterResult(stdout = '', stderr = '', exitCode = 0) {
  const output = String(stdout);
  const errors = String(stderr);
  const remote = output.match(/^REMOTE_HEAD_VERIFIED=([0-9a-f]{40})\s*$/m);
  const cleanup = /^HERMES_EXECUTOR_WORKTREE_CLEANUP=PASS\s*$/m.test(stdout);
  const pending = /(?:^|\n)HERMES_EXECUTOR_(?:PENDING_CLEANUP|WORKTREE_PRESERVED)(?:\s|=)/m.test(output + '\n' + errors);
  const detail = (output + '\n' + errors).trim();
  if (remote && (exitCode !== 0 || !cleanup || pending)) {
    return {
      ok: false,
      publication_verified: true,
      cleanup_verified: false,
      saida: 'PUBLISH_VERIFIED_CLEANUP_PENDING: não repetir push; reconciliar somente a bancada e o recibo\n' +
        'REMOTE_HEAD_VERIFIED=' + remote[1] + '\n' +
        detail.slice(-3500),
    };
  }
  if (exitCode !== 0 || !remote) {
    return {
      ok: false,
      publication_verified: false,
      cleanup_verified: false,
      saida: (pending ? 'PUBLISH_UNVERIFIED_CLEANUP_PENDING\n' : '') +
        'PUBLISH_BLOCKED_REMOTE_READBACK_MISSING\n' + detail.slice(-3500),
    };
  }
  return {
    ok: true,
    publication_verified: true,
    cleanup_verified: true,
    saida: 'REMOTE_HEAD_VERIFIED=' + remote[1] + '\nHERMES_EXECUTOR_WORKTREE_CLEANUP=PASS\n' +
      detail.slice(-3500),
  };
}

export async function executar(ferramenta, args) {
  const r = await _executar(ferramenta, args);
  return { ...r, saida: redigirSegredos(r.saida) };
}

async function _executar(ferramenta, args) {
  switch (ferramenta) {
    case 'shell': {
      const cmd = String(args.comando || '').trim();
      if (!cmd) return { ok: false, saida: 'comando vazio' };
      const bloq = bloqueia(cmd);
      if (bloq) return { ok: false, saida: `🚫 ${bloq}` };
      try {
        const { stdout, stderr } = await pexec('bash', ['-lc', `cd ${ROOT} && ${cmd}`], {
          maxBuffer: 5 * 1024 * 1024,
          timeout: 300_000,
        });
        return { ok: true, saida: (stdout + (stderr ? '\n[stderr]\n' + stderr : '')).slice(0, 4000) };
      } catch (e) {
        return {
          ok: false,
          saida: `exit=${e.code} ${(e.stdout || '').slice(0, 1500)}\n${(e.stderr || e.message).slice(0, 1500)}`,
        };
      }
    }

    case 'darkai': {
      const modelo = args.modelo || 'openai/gpt-5';
      const prompt = String(args.prompt || '');
      if (!prompt) return { ok: false, saida: 'prompt vazio' };
      try {
        const p = pexec('darkai', ['--model', modelo, prompt], {
          env: { ...process.env },
          maxBuffer: 10 * 1024 * 1024,
          timeout: 180_000,
        });
        p.child.stdin.end(); // darkai lê stdin quando não é TTY; pipe aberto trava até o timeout.
        const { stdout } = await p;
        return { ok: true, saida: stdout.slice(0, 4000) };
      } catch (e) {
        return { ok: false, saida: `${(e.stderr || '').trim()} ${e.message}`.trim().slice(0, 1500) };
      }
    }

    case 'aprender': {
      const categoria = String(args.categoria || 'geral').toLowerCase().replace(/[^a-z0-9_-]/g, '') || 'geral';
      const licao = String(args.licao || '').trim().slice(0, 300);
      if (!licao) return { ok: false, saida: 'lição vazia' };
      try {
        const registro = registrarNoLedger('licao', `hermes-runtime cat=${categoria}`, '-', licao, 'hermes');

        // Read-back do owner único antes de emitir verde.
        const ledgerDepois = await readFile(ARSENAL_APRENDIZADOS, 'utf8');
        const ledgerOk = ledgerDepois.includes(licao);
        if (!ledgerOk) {
          return {
            ok: false,
            saida: `LEARNING_PERSISTENCE_VERIFIED=false ledger=false learning_ref=${registro?.ref || 'UNKNOWN'}`,
          };
        }

        return {
          ok: true,
          saida: `LEARNING_PERSISTENCE_VERIFIED=true categoria=${categoria} ledger=true learning_ref=${registro?.ref || 'UNKNOWN'} deduped=${registro?.deduped === true}`,
        };
      } catch (e) {
        return {
          ok: false,
          saida: `LEARNING_PERSISTENCE_VERIFIED=false falha ao salvar/verificar aprendizado: ${e.message.slice(0, 200)}`,
        };
      }
    }

    case 'git': {
      const acao = args.acao || 'status';
      try {
        if (acao === 'status') {
          const { stdout } = await pexec('bash', ['-lc', `cd ${ROOT} && git status --short`]);
          return { ok: true, saida: stdout || '(limpo)' };
        }
        if (acao === 'commit_push') {
          const msg = String(args.mensagem || 'chore(hermes): auto-commit').slice(0, 200);
          const brutos = Array.isArray(args.paths) ? args.paths : [];
          const invalidPath = brutos.find((value) => {
            const raw = String(value);
            return !raw || raw.startsWith('/') || raw.includes('..') || /[\0\r\n\s]/.test(raw);
          });
          if (invalidPath !== undefined) {
            return { ok: false, saida: 'PUBLISH_BLOCKED_PATH_FORMAT: caminho relativo sem .., whitespace ou controle' };
          }
          const limpos = brutos.map(x => String(x)).filter(Boolean);
          const scope = String(args.scope || '').trim();
          const trace = resolveWriterTrace(args);
          if (!trace.ok) return trace;
          const env = {
            ...process.env,
            WRITER_TAG: 'HERMES_EXECUTOR',
            WRITER_SPARSE: '1',
            WRITER_TRACE_PR: trace.pr,
            WRITER_TRACE_REPO: trace.repo,
            COMMIT_MESSAGE: msg,
            ...(limpos.length
              ? { PATHS: limpos.join(' ') }
              : { AUTO_DISCOVER: '1', AUTO_DISCOVER_SCOPE: scope }),
          };
          if (!limpos.length && !scope) {
            return { ok: false, saida: 'PUBLISH_BLOCKED_SCOPE_REQUIRED: informe scope do owner ou paths explícitos' };
          }
          try {
            const { stdout, stderr } = await pexec('bash', [
              '-lc',
              `cd ${ROOT} && bash scripts/lupa/writer-safe-push-main.sh`,
            ], { env, timeout: 180_000 });
            return classifyWriterResult(stdout, stderr, 0);
          } catch (error) {
            return classifyWriterResult(error.stdout || '', error.stderr || error.message, error.code || 1);
          }
        }
        return { ok: false, saida: `ação git desconhecida: ${acao}` };
      } catch (e) {
        const detalhe = `${e.stdout || ''}\n${e.stderr || e.message}`.trim().slice(0, 3000);
        return { ok: false, saida: `git ${acao} falhou: ${detalhe}` };
      }
    }

    case 'escrever_arquivo': {
      try {
        const abs = pathSafe(args.path);
        await mkdir(dirname(abs), { recursive: true });
        await writeFile(abs, String(args.conteudo ?? ''));
        return { ok: true, saida: `✅ escrito ${abs} (${(args.conteudo || '').length} bytes)` };
      } catch (e) {
        return { ok: false, saida: e.message };
      }
    }

    case 'ler_arquivo': {
      try {
        const abs = pathSafe(args.path);
        const txt = await readFile(abs, 'utf8');
        return { ok: true, saida: txt.slice(0, 4000) };
      } catch (e) {
        return { ok: false, saida: e.message };
      }
    }

    case 'notificar_progresso':
      return { ok: true, saida: `📢 ${args.mensagem || ''}` };

    case 'handler': {
      // Ponte universal: HTTP/webhook/deploy/ping/pm2 para serviços externos.
      try {
        const r = await handlerUniversal(args.acao, args);
        return { ok: !!r.ok, saida: String(r.saida ?? '') };
      } catch (e) {
        return { ok: false, saida: `handler falhou: ${e.message.slice(0, 300)}` };
      }
    }

    default:
      return { ok: false, saida: `ferramenta desconhecida: ${ferramenta}` };
  }
}
