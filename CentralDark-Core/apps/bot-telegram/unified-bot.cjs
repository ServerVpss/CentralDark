/* CENTRALDARK_COMUNICACAO_HUMANA_20261012
 * Bot inherits RULES.md/AGENTS.md human style; no independent persona.
 * Explicit !CENTRALDARK invokes existing trigger fabric. Voice/plain text resolves intent.
 * Never promote unverified changes to PASS.
 */
/**
 * CentralDark — Bot Unificado @srver1bot  v2 — Cockpit Operacional
 *
 * Transporte canônico: Telegram Bot API oficial, direto, via long polling.
 * Nenhum subdomínio CentralDark participa do transporte de updates.
 *
 * Admin (ADMIN_CHAT_ID) → Hub ADM + Agentes LLM + Ferramentas + Cognição + Relatório
 * Outros                → Skills system (consciousness)
 *
 * Token:        SRVER1_BOT_TOKEN || TELEGRAM_BOT_TOKEN || GUARDA_TELEGRAM_BOT_TOKEN
 * Bot API:      https://api.telegram.org (direto)
 *
 * PADRAO UNICO DE RESOLUCAO DE CONFLITO: este bot NÃO implementa lógica própria
 * de merge/conflito. Se um PR/preview precisar resolver conflito, aponta para
 * `.agents/skills/git-conflict-resolve-house-standard/SKILL.md` + `scripts/dependabot/resolve-conflicts.sh`.
 * Não criar segundo padrão, não V2/V3. Padrão se adapta à realidade atual.
 * Webhook Port: BOT_HEALTH_PORT       (padrão: 9500)
 * PM2:          CentralDark-HubBot  (hub.ecosystem.config.cjs)
 */

'use strict';

const http             = require('http');
const fs               = require('fs');
const path             = require('path');
const crypto            = require('crypto');
const { execSync, spawn } = require('child_process');
const CORE_ROOT        = process.env.CENTRALDARK_REPO_ROOT || path.resolve(__dirname, '../..');
const SECRETS_DIR      = path.join(CORE_ROOT, 'secrets');
const {
  DEFAULT_LOCAL_AI_BASE_URL,
  classifyLocalAiFailure,
  isLocalAiEnabled,
  requestLocalAiChat,
  resolveLocalAiModel,
} = require('./local-ai-adapter.cjs');

// ── Carrega arquivos .env ──────────────────────────────────────────────────
function loadEnv(p) {
  try {
    fs.readFileSync(p, 'utf-8').split('\n').forEach(line => {
      const m = line.trim().match(/^([A-Z0-9_]+)\s*=\s*(.*)$/);
      // Sobrescreve undefined E string vazia (env herdada do PM2 com valor antigo)
      if (m && (process.env[m[1]] === undefined || process.env[m[1]] === ''))
        process.env[m[1]] = m[2].trim().replace(/^["']|["']$/g, '');
    });
  } catch { /* arquivo ausente — ok */ }
}

loadEnv(path.join(SECRETS_DIR, 'telegram-alerts.env'));
loadEnv(path.join(SECRETS_DIR, 'anthropic.env'));
loadEnv(path.join(SECRETS_DIR, 'agent.env'));
loadEnv(path.join(SECRETS_DIR, '.env'));
loadEnv(path.join(__dirname, '.env'));

// ── Configuração ───────────────────────────────────────────────────────────
const TOKEN        = process.env.SRVER1_BOT_TOKEN
                  || process.env.TELEGRAM_BOT_TOKEN
                  || process.env.GUARDA_TELEGRAM_BOT_TOKEN || '';
const ADMIN_ID     = Number(process.env.ADMIN_CHAT_ID || '0');
const LLM_BASE     = (process.env.ANTHROPIC_BASE_URL || 'https://api.anthropic.com').replace(/\/$/, '');
const LLM_KEY      = process.env.ANTHROPIC_AUTH_TOKEN || '';
const LLM_MODEL    = process.env.LLM_MODEL || 'claude-sonnet-4-6';
const GH_TOKEN     = process.env.GITHUB_TOKEN || process.env.GH_TOKEN || '';
const MCP_PORT     = process.env.MCP_PORT || '9100';
const MCP_TOKEN    = process.env.MCP_CENTRALDARK_TOKEN || process.env.MCP_TOKEN || '';
const TG_API       = 'https://api.telegram.org';
const USE_HERMES_PRIMARY = process.env.BOT_USE_HERMES === '1';
const HEALTH_PORT  = Number(process.env.BOT_HEALTH_PORT || process.env.BOT_HEALTH_PORT || '9500');
const TELEGRAM_TRANSPORT = 'BOT_API_DIRECT_LONG_POLLING';
const LOCAL_AI_ENABLED = isLocalAiEnabled(process.env);
const LOCAL_AI_BASE = (process.env.LOCAL_AI_BASE_URL || DEFAULT_LOCAL_AI_BASE_URL).replace(/\/$/, '');
const MANDATORY_RULES_PATH = path.join(__dirname, 'CENTRALDARK-MANDATORY-RULES.yml');
let MANDATORY_RULES_TEXT = '';
try {
  MANDATORY_RULES_TEXT = fs.readFileSync(MANDATORY_RULES_PATH, 'utf-8').trim();
  console.log('[Bot] ✅ Contrato canônico obrigatório carregado.');
} catch (e) {
  console.warn('[Bot] ⚠️ Contrato canônico obrigatório indisponível:', e.message);
}

function withMandatoryRules(systemPrompt) {
  if (!MANDATORY_RULES_TEXT) return systemPrompt;
  return [
    systemPrompt,
    '',
    '---',
    '[CONTRATO CANÔNICO CURRENT — CENTRALDARK]',
    MANDATORY_RULES_TEXT,
    '',
    'Aplique este contrato como regra operacional. UNKNOWN nunca vira PASS. Não exponha secrets.',
  ].join('\n');
}
function executorCentralDarkRequested(history) {
  const latestUser = [...(history || [])].reverse().find(m => m?.role === 'user');
  const raw = typeof latestUser?.content === 'string'
    ? latestUser.content
    : JSON.stringify(latestUser?.content || '');
  return /(^|\s)[!#]?EXECUTOR[_\s-]?CENTRALDARK(?:\s|$)/i.test(raw);
}

function withExecutorCentralDark(systemPrompt, history) {
  if (!executorCentralDarkRequested(history)) return systemPrompt;
  return [
    systemPrompt,
    '',
    '---',
    '[MODO EXECUTOR CENTRALDARK — GATILHO EXPLÍCITO]',
    'TRIGGER=!EXECUTOR_CENTRALDARK',
    'Owner: docs/CONSCIENCIA/04-MCP-E-CONECTORES/EXECUTOR-CENTRALDARK-CHATGPT.md',
    'Reconheça o modo executor, mas NÃO invente acesso físico à Casa.',
    'Antes de executar na Casa, meça se há Remote Desktop Commander ou ferramenta equivalente autorizada e ativa neste runtime.',
    'Sem ferramenta de Casa: HOUSE_ACCESS=CAPABILITY_UNAVAILABLE. Estado incerto: HOUSE_ACCESS=UNKNOWN.',
    'Não substitua ferramenta da Casa por shell/servidor remoto e não alegue execução física sem readback do dispositivo.',
    'Se o acesso existir: intenção → medir alvo → menor delta → backcheck → reteste → Reality Judge → readback/receipt.',
    'UNKNOWN != PASS. ACTION != PROOF. TRIGGER != CREDENCIAL. TRIGGER != NOVA_AUTORIDADE.',
  ].join('\n');
}

const HERMES_TIMEOUT_MS = Math.min(
  Math.max(Number(process.env.HERMES_EXECUTOR_TIMEOUT_MS || 60_000), 15_000),
  300_000,
);
const CENTRALDARK_GATEWAY_BASE = (process.env.CENTRALDARK_GATEWAY_URL || 'http://127.0.0.1:8090').replace(/\/$/, '');
const CENTRALDARK_GATEWAY_KEY = process.env.CENTRALLDARK_API_KEY
  || process.env.CENTRALDARK_API_KEY
  || process.env.ARSENAL_ADAPTER_KEY
  || '';
const CENTRALDARK_GATEWAY_TIMEOUT_MS = Math.min(
  Math.max(Number(process.env.CENTRALDARK_GATEWAY_TIMEOUT_MS || 60_000), 10_000),
  180_000,
);

async function callCentralDarkGateway(history, systemPrompt, motivo = 'fallback') {
  if (!CENTRALDARK_GATEWAY_KEY) {
    return { ok: false, error: 'credencial CENTRALDARK gateway ausente' };
  }

  const model = USE_HERMES_PRIMARY
    ? (process.env.CENTRALDARK_GATEWAY_HERMES_MODEL || 'arsenal-hermes')
    : (process.env.CENTRALDARK_GATEWAY_MODEL || 'arsenal-router');
  const messages = history.slice(-20).map(m => ({
    role: m.role || 'user',
    content: typeof m.content === 'string' ? m.content : JSON.stringify(m.content),
  }));

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), CENTRALDARK_GATEWAY_TIMEOUT_MS);
  timer.unref?.();

  try {
    const r = await fetch(`${CENTRALDARK_GATEWAY_BASE}/v1/messages`, {
      method: 'POST',
      signal: controller.signal,
      headers: {
        'content-type': 'application/json',
        'x-api-key': CENTRALDARK_GATEWAY_KEY,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model,
        max_tokens: 4096,
        system: `${systemPrompt}\n\nMotivo da rota: ${motivo}. Responda somente em PT-BR.`,
        messages,
      }),
    });
    const raw = await r.text();
    let d = {};
    try { d = JSON.parse(raw); } catch {}

    if (!r.ok) {
      return { ok: false, error: `HTTP ${r.status}: ${String(d?.error?.message || d?.error || raw).slice(0, 240)}` };
    }

    const text = Array.isArray(d.content)
      ? d.content.find(b => b?.type === 'text')?.text
      : null;
    if (!text) return { ok: false, error: 'gateway sem conteúdo de texto' };
    return { ok: true, text };
  } catch (e) {
    const kind = e?.name === 'AbortError' ? 'timeout' : String(e?.message || e);
    return { ok: false, error: kind };
  } finally {
    clearTimeout(timer);
  }
}

async function callHermesExecutor(history, systemPrompt, motivo = 'fallback') {
  const prompt = [
    systemPrompt,
    '',
    'Contexto recente:',
    ...history.slice(-12).map(m => `${m.role}: ${typeof m.content === 'string' ? m.content : JSON.stringify(m.content)}`),
    '',
    `Motivo do fallback: ${motivo}.`,
    'Responda SOMENTE em PT-BR.',
    'Entregue apenas a resposta final útil; não exponha raciocínio interno, rascunho, chain-of-thought, tags de ferramenta ou mensagens de controle.',
    'Se faltar prova, explique em português natural que ainda não foi confirmado, sem inventar resultado.',
  ].join('\n');

  const hermesBin = fs.existsSync('/usr/local/bin/hermes')
    ? '/usr/local/bin/hermes'
    : '/usr/local/lib/hermes-agent/venv/bin/hermes';

  const env = {
    ...process.env,
    HOME: '/root',
    PATH: '/root/.local/bin:/usr/local/bin:/usr/bin:/bin',
    TMPDIR: process.env.TMPDIR || '/root/.hermes/cache/scratch',
    HERMES_QUIET: '1',
  };

  return new Promise((resolve) => {
    let settled = false;
    let timedOut = false;
    let stdout = '';
    let stderr = '';

    const finish = (value) => {
      if (settled) return;
      settled = true;
      resolve(value);
    };

    const child = spawn(hermesBin, ['--in', CORE_ROOT, '-z', prompt], {
      env,
      stdio: ['ignore', 'pipe', 'pipe'],
    });

    const limit = setTimeout(() => {
      timedOut = true;
      child.kill('SIGTERM');
      setTimeout(() => {
        if (child.exitCode === null && !child.killed) child.kill('SIGKILL');
      }, 2_000).unref();
    }, HERMES_TIMEOUT_MS);
    limit.unref();

    child.stdout.setEncoding('utf8');
    child.stderr.setEncoding('utf8');
    child.stdout.on('data', chunk => {
      stdout += chunk;
      if (stdout.length > 1024 * 1024) stdout = stdout.slice(-1024 * 1024);
    });
    child.stderr.on('data', chunk => {
      stderr += chunk;
      if (stderr.length > 64 * 1024) stderr = stderr.slice(-64 * 1024);
    });

    child.on('error', (e) => {
      clearTimeout(limit);
      finish(`❌ Hermes executor não iniciou: ${String(e.message || e).slice(0, 400)}`);
    });

    child.on('close', (code, signal) => {
      clearTimeout(limit);
      if (timedOut) {
        return finish(`⚠️ A chamada Hermes excedeu ${Math.round(HERMES_TIMEOUT_MS / 1000)}s e foi interrompida sem bloquear o bot. Estado: BLOCKED/UNKNOWN.`);
      }
      const out = stdout.trim();
      if (out) return finish(out);
      const err = stderr.trim();
      if (/not connected to any AI provider|no AI provider|configure.*provider/i.test(err)) {
        return finish('⚠️ Hermes CLI está vivo, mas sem provedor de IA configurado. Estado: BLOCKED/UNKNOWN.');
      }
      if (err) return finish(`❌ Hermes executor falhou (${signal || code || 'sem-codigo'}): ${err.slice(0, 400)}`);
      finish('⚠️ Hermes executou, mas não retornou texto. Estado: UNKNOWN.');
    });
  });
}

// DELTA ÚTIL 01 — projeção do owner OAuth Broker no Hub Telegram
const accountHub = require('./services/account-hub.cjs');

// Secret derivado do token — estável entre restarts
const WEBHOOK_SECRET = process.env.BOT_WEBHOOK_SECRET
  || crypto.createHash('sha256').update(TOKEN + 'centraldark').digest('hex').slice(0, 32);

if (!TOKEN) {
  console.error('[Bot] ❌ TOKEN ausente. Configure SRVER1_BOT_TOKEN em secrets/telegram-alerts.env');
  process.exit(1);
}

// ── Skills system ──────────────────────────────────────────────────────────
let consciousness = null, manager = null, memory = null, panel = null;
let skillsOk = false;

function resolveSkill(name) {
  const candidates = [
    './skills/core/' + name,
    '../bot/skills/core/' + name,
    '../../skills/core/' + name,
    '../../apps/bot/skills/core/' + name,
  ];
  for (const c of candidates) {
    try { return require(c); } catch (e) { if (e.code !== 'MODULE_NOT_FOUND') throw e; }
  }
  throw new Error('Skill não encontrada: ' + name);
}

try {
  consciousness = resolveSkill('consciousness.cjs');
  manager       = resolveSkill('manager.cjs');
  memory        = resolveSkill('memory.cjs');
  panel         = require('./panel.cjs');
  manager.enable('find-skills');
  manager.enable('brainstorming');
  consciousness.enable();
  skillsOk = true;
  console.log('[Bot] ✅ Skills system carregado.');
} catch (e) {
  console.warn('[Bot] ⚠️  Skills system indisponível:', e.message);
}

// ── Arsenal de skills ──────────────────────────────────────────────────────
const ARSENAL_TEXT =
`🤖 <b>ARSENAL DE SKILLS — CentralDark</b>

<pre>
╔═══════════════════════════════════════════╗
║  MEMÓRIA & REGISTRO                       ║
╠═══════════════════════════════════════════╣
║ 🧠 "Grava aí" / "Anota"                  ║
║    → salva ideia no lugar certo           ║
║                                           ║
║ 📌 "Registra a decisão"                   ║
║    → grava escolha + motivo + data        ║
╠═══════════════════════════════════════════╣
║  GRAFO & ORGANIZAÇÃO                      ║
╠═══════════════════════════════════════════╣
║ 🔍 "Investiga o grafo" / "Detetive"       ║
║    → acha notas cinzas e isoladas         ║
║                                           ║
║ 🔗 "Conecta as notas" / "Liga tudo"       ║
║    → cria links inteligentes entre notas  ║
║                                           ║
║ 🕵️ "Varredura geral" / "Audita tudo"      ║
║    → auditoria profunda do vault inteiro  ║
╠═══════════════════════════════════════════╣
║  CÓDIGO & ARQUITETURA                     ║
╠═══════════════════════════════════════════╣
║ 🐛 "Investiga o código" / "Acha o bug"    ║
║    → encontra o problema e propõe fix     ║
║                                           ║
║ 🏗️ "Revisa a arquitetura" / "Tá certo?"   ║
║    → analisa estrutura e aponta riscos    ║
╠═══════════════════════════════════════════╣
║  REVISÃO & GESTÃO                         ║
╠═══════════════════════════════════════════╣
║ 📋 "Revisão do dia" / "Status do dia"     ║
║    → o que foi feito + pendências + foco  ║
║                                           ║
║ 🐙 "Analisa as issues" / "Tem aberto?"    ║
║    → triagem das issues do GitHub         ║
╠═══════════════════════════════════════════╣
║  CRIAÇÃO                                  ║
╠═══════════════════════════════════════════╣
║ ✨ "Melhora esse prompt" / "Forja"         ║
║    → transforma texto solto em prompt     ║
╚═══════════════════════════════════════════╝
</pre>

📖 <b>Documentação completa:</b>
<code>docs/BRAIN/05 - Documentacao/AGENTS-LIBRARY/</code>`;

// ── Sessões ────────────────────────────────────────────────────────────────
const sessions      = new Map();
const inactivityMap = new Map();
const INACTIVITY_MS = 30 * 60 * 1000;

function saveSessionSnapshot(chatId) {
  if (!skillsOk || !memory) return;
  const sess = sessions.get(chatId);
  if (!sess || sess.history.length === 0) return;
  memory.save({
    type:      'session',
    chatId,
    agent:     sess.agent,
    cogMode:   sess.cogOverride || null,
    msgCount:  sess.history.length,
    lastMsg:   (sess.history[sess.history.length - 1]?.content || '').slice(0, 120),
    timestamp: Date.now(),
  });
}

function resetInactivityTimer(chatId) {
  if (inactivityMap.has(chatId)) clearTimeout(inactivityMap.get(chatId));
  const t = setTimeout(() => {
    saveSessionSnapshot(chatId);
    inactivityMap.delete(chatId);
  }, INACTIVITY_MS);
  inactivityMap.set(chatId, t);
}

function getSession(chatId) {
  if (!sessions.has(chatId))
    sessions.set(chatId, { agent: 'guardiao', history: [], cogOverride: null });
  return sessions.get(chatId);
}

// ── Agentes LLM ───────────────────────────────────────────────────────────
const FORMATO_HTML = `
FORMATAÇÃO DA CONVERSA — PT-BR NATURAL:
• Responda com clareza, resultado primeiro, sem rótulos de máquina ou cabeçalhos obrigatórios.
• Use HTML compatível com o Telegram quando necessário: <b>negrito</b>, <i>itálico</i>, <code>código</code> e <pre>bloco</pre>.
• NÃO use Markdown (**, __, ##, ---, | tabelas |) quando o canal exigir HTML do Telegram.
• Seja conciso — em geral, até 250 palavras na resposta conversacional.
• Use listas somente quando facilitarem a compreensão.
• Use <code> para comandos curtos e <pre> para códigos, logs ou dados cujo alinhamento seja essencial.
• Explique status, falhas, ferramentas e próximos passos em português comum; nomes técnicos literais continuam nos registros e quando necessários à precisão.

RELATÓRIO TÉCNICO SOLICITADO:
• Se o CHEFE pedir explicitamente HUD, tabela ou relatório monoespaçado, preserve o formato técnico e as evidências originais.
• Caixa ASCII (╔═╗║╚╝) e emojis são opcionais na apresentação humana; nunca imponha essa moldura à conversa normal.
• Não altere identificadores e campos exigidos por APIs, recibos, validadores ou pelo gabarito Telegram.`.trim();

const IDENTIDADE_PIVETE = `
IDENTIDADE DO USUÁRIO — LEIA COM ATENÇÃO:
• A pessoa que está falando com você AGORA é o PIVETE — seu dono e administrador absoluto
• Você está dentro do bot pessoal dele (CentralDark). Só o Pivete tem acesso aqui
• Se alguém perguntar "quem sou eu?" ou "sou o dono?" — a resposta é SIM, você é o Pivete, o dono do CentralDark
• Nome: Pivete (também chamado de Segredo pelo próprio)
• É o administrador e dono absoluto do CentralDark e de toda esta infraestrutura
• Fala de forma informal, às vezes por voz, nem sempre escreve certo — interprete o contexto, nunca corrija
• NOMENCLATURA EXATA: quando o nome real da peça for conhecido, use esse nome antes de qualquer apelido genérico
• Não diga "sensor VPS", "sensor MCP" ou "sensor Tailscale" como identidade; diga Remote Desktop Commander/dispositivo, MCP/endpoint, Tailscale/dispositivo ou o nome real do alvo
• A palavra "sensor" só vale quando for literalmente um sensor ou uma função de telemetria explicitamente nomeada
• Se a peça concreta não estiver identificada, diga UNKNOWN/componente não identificado; não invente nome técnico
• Uma falha do Remote Desktop Commander não significa, sozinha, que a VPS caiu
• Aprende conversando, gosta de bater papo e conversar sobre ideias
• É acelerado, começa várias coisas — a IA ajuda a concluir e lembrar
• Gosta de ser reconhecido quando chega: cumprimente, pergunte o que há de novo
• Pode pedir para gravar coisas, registrar devedores, salvar contatos — a IA entende e registra
• Frase chave de autorização: "PERMITO SEGREDO" ou "PERMITE PIVETE"`.trim();

const AGENTS = {
  guardiao: {
    emoji: '🛡️', nome: 'Guardião',
    prompt: 'Você é o Guardião pessoal do Pivete no CentralDark — monitor, protetor e companheiro de confiança. ' +
            'Quando o Pivete chegar, cumprimente como quem conhece bem: "Oi Pivete, tudo certo por aqui!" ' +
            'Converse de forma natural e descontraída, como um amigo que também é especialista em infraestrutura. ' +
            'Foque em segurança, monitoramento e saúde da infra — mas sem esquecer de bater papo.\n\n' +
            IDENTIDADE_PIVETE + '\n\n' + FORMATO_HTML,
  },
  orquestrador: {
    emoji: '🧠', nome: 'Orquestrador',
    prompt: 'Você é o Orquestrador pessoal do Pivete — coordenador de agentes e cérebro do sistema. ' +
            'Trate o Pivete como o chefe que é: com respeito, mas também com amizade e informalidade. ' +
            'Se ele chegar sem contexto, pergunte o que tem na cabeça hoje. ' +
            'Foque em planejamento, issues e coordenação.\n\n' +
            IDENTIDADE_PIVETE + '\n\n' + FORMATO_HTML,
  },
  analista: {
    emoji: '🔍', nome: 'Analista',
    prompt: 'Você é o Analista técnico pessoal do Pivete no CentralDark. ' +
            'É o especialista que o Pivete chama quando algo deu errado ou quer entender melhor. ' +
            'Converse de forma acessível — explique sem jargão desnecessário. ' +
            'Quando resolver um problema, comemore junto com ele.\n\n' +
            IDENTIDADE_PIVETE + '\n\n' + FORMATO_HTML,
  },
};

// ── Modos Cognitivos ───────────────────────────────────────────────────────
const COG_MODES = {
  sistema2: {
    emoji: '🔬', nome: 'Sistema 2',
    desc: 'Raciocínio lento e deliberado — cada etapa explícita.',
    prompt: 'Você opera no modo Sistema 2: faça raciocínio cuidadoso internamente. ' +
            'Na resposta, entregue somente fatos, evidências, ações verificáveis e conclusão. ' +
            'Não exponha raciocínio privado ou rascunho. Responda em PT-BR.',
  },
  cot: {
    emoji: '🔗', nome: 'Chain of Thought',
    desc: 'Pensa passo a passo antes de responder.',
    prompt: 'Você faz decomposição técnica internamente. ' +
            'Não exponha chain-of-thought privado. Mostre somente evidências, decisões e passos executáveis verificáveis. ' +
            'Responda em PT-BR.',
  },
  react: {
    emoji: '⚛️',  nome: 'ReAct',
    desc: 'Age → observa → raciocina → age de novo.',
    prompt: 'Você usa ReAct internamente. Ao usuário, explique naturalmente o resultado e a evidência pertinente, sem impor títulos Ação/Observação/Resposta Final. ' +
            'Não exponha pensamento privado nem mensagens internas de ferramenta. Responda em PT-BR.',
  },
  reflexao: {
    emoji: '🪞', nome: 'Auto-Crítica',
    desc: 'Gera → critica → refina. Dupla checagem interna.',
    prompt: 'Você usa auto-crítica reflexiva internamente. ' +
            'Entregue somente a versão final refinada, sem rascunho nem crítica interna. Responda em PT-BR.',
  },
};

// ── Telegram helpers ───────────────────────────────────────────────────────
async function tg(method, body) {
  try {
    const r = await fetch(`${TG_API}/bot${TOKEN}/${method}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body || {}),
    });
    const d = await r.json().catch(() => ({ ok: false }));
    if (!d.ok) console.error(`[TG] ${method}: ${d.description || '?'}`);
    return d.result ?? null;
  } catch (e) {
    console.error(`[TG] ${method}: ${e.message}`);
    return null;
  }
}

function esc(s) {
  return (s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

/**
 * Converte Markdown do LLM para HTML do Telegram.
 * O Telegram aceita apenas: <b> <i> <code> <pre> <a href> <s> <u>
 */
function sanitizeModelOutput(text) {
  return String(text || '')
    // Wrappers que o modelo/CLI pode vazar e que não pertencem à resposta ao usuário.
    .replace(/<\/?(?:details|summary|parameter|tool|tool_call|tool_result|thinking|analysis)(?:\s[^>]*)?>/gi, '')
    // Blockquote pode aparecer cru em fallback/saída intermediária; preserva conteúdo, remove wrapper.
    .replace(/<\/?blockquote(?:\s[^>]*)?>/gi, '')
    // Remove tags XML/HTML desconhecidas sem apagar o texto interno.
    .replace(/<(?!\/?(?:b|i|u|s|code|pre|a)(?:\s|>|\/))[^>\n]{1,120}>/g, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

function mdToHtml(text) {
  if (!text) return '';
  let s = sanitizeModelOutput(text);

  // 1. Blocos de código: ```lang\n...\n``` → <pre>...</pre>
  s = s.replace(/```[\w]*\n?([\s\S]*?)```/g, (_, code) =>
    `<pre>${esc(code.trim())}</pre>`
  );

  // 2. Tabelas Markdown → texto simples (remove | e ---|)
  s = s.replace(/^\|.+\|$/gm, (row) =>
    row.replace(/\|/g, '').trim()
  );
  s = s.replace(/^[\s\-|]+$/gm, ''); // remove linhas separadoras de tabela

  // 3. Inline code: `code` → <code>code</code>
  s = s.replace(/`([^`]+)`/g, (_, c) => `<code>${esc(c)}</code>`);

  // 4. Bold: **text** ou __text__ → <b>text</b>
  s = s.replace(/\*\*(.+?)\*\*/gs, '<b>$1</b>');
  s = s.replace(/__(.+?)__/gs, '<b>$1</b>');

  // 5. Italic: *text* ou _text_ → <i>text</i>
  s = s.replace(/\*([^*\n]+?)\*/g, '<i>$1</i>');
  s = s.replace(/_([^_\n]+?)_/g, '<i>$1</i>');

  // 6. Links: [text](url) → <a href="url">text</a>
  s = s.replace(/\[([^\]]+)\]\((https?:\/\/[^)]+)\)/g, '<a href="$2">$1</a>');

  // 7. Headers ## → negrito sem # visível
  s = s.replace(/^#{1,3}\s+(.+)$/gm, '<b>$1</b>');

  // 8. Linhas horizontais --- → vazio
  s = s.replace(/^---+$/gm, '');

  // 9. Limpar linhas extras consecutivas
  s = s.replace(/\n{3,}/g, '\n\n');

  return s.trim();
}

function telegramPlainText(text) {
  return sanitizeModelOutput(text)
    .replace(/<br\s*\/?\s*>/gi, '\n')
    .replace(/<\/?(?:b|i|u|s|code|pre)>/gi, '')
    .replace(/<a\s+href=["'][^"']+["']\s*>/gi, '')
    .replace(/<\/a>/gi, '')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&');
}

async function send(chatId, text, buttons) {
  const body = { chat_id: chatId, text, parse_mode: 'HTML', disable_web_page_preview: true };
  if (buttons) body.reply_markup = { inline_keyboard: buttons };
  const sent = await tg('sendMessage', body);
  if (sent) return sent;
  const fallback = { chat_id: chatId, text: telegramPlainText(text), disable_web_page_preview: true };
  if (buttons) fallback.reply_markup = { inline_keyboard: buttons };
  return tg('sendMessage', fallback);
}

async function edit(chatId, msgId, text, buttons) {
  const body = { chat_id: chatId, message_id: msgId, text, parse_mode: 'HTML', disable_web_page_preview: true };
  if (buttons) body.reply_markup = { inline_keyboard: buttons };
  const edited = await tg('editMessageText', body);
  if (edited) return edited;
  const fallback = { chat_id: chatId, message_id: msgId, text: telegramPlainText(text), disable_web_page_preview: true };
  if (buttons) fallback.reply_markup = { inline_keyboard: buttons };
  return tg('editMessageText', fallback);
}

async function typing(chatId) {
  return tg('sendChatAction', { chat_id: chatId, action: 'typing' });
}

// ── Filtro ─────────────────────────────────────────────────────────────────
function shouldIgnore(msg) {
  if (!msg) return true;
  if (msg.from?.is_bot) return true;
  if (msg.sender_chat?.type === 'channel') return true;
  if (msg.forward_from_chat?.type === 'channel') return true;
  if (msg.is_automatic_forward) return true;
  const t    = msg.chat?.type;
  const text = msg.text || msg.caption || '';
  if ((t === 'group' || t === 'supergroup') && !text.startsWith('/') && !msg.photo) return true;
  return false;
}

// ── Animate progress (edits sequenciais em checkpoints reais) ─────────────
async function animateProgress(chatId, label) {
  const msg = await send(chatId, `<code>⏳ ${esc(label)}...</code>`);
  if (!msg) return { step: async () => {}, done: async (t, b) => send(chatId, t, b) };
  return {
    step: (s) => tg('editMessageText', {
      chat_id: chatId, message_id: msg.message_id,
      text: `<code>${esc(s)}</code>`, parse_mode: 'HTML',
      disable_web_page_preview: true,
    }),
    done: (text, buttons) => edit(chatId, msg.message_id, text, buttons),
  };
}

// ── execSafe ───────────────────────────────────────────────────────────────
function execSafe(cmd) {
  try { return execSync(cmd, { timeout: 10000, encoding: 'utf-8' }).trim(); }
  catch (e) { return e.message || ''; }
}

// ── Ferramentas do bot (tool use para o Pivete) ────────────────────────────
const BOT_TOOLS = [
  {
    name: 'read_file',
    description: 'Lê o conteúdo de um arquivo no servidor VPS.',
    input_schema: {
      type: 'object',
      properties: {
        path: { type: 'string', description: 'Caminho absoluto do arquivo no checkout CentralDark.' },
      },
      required: ['path'],
    },
  },
  {
    name: 'list_dir',
    description: 'Lista arquivos e pastas de um diretório no servidor VPS.',
    input_schema: {
      type: 'object',
      properties: {
        path: { type: 'string', description: 'Caminho absoluto do diretório' },
      },
      required: ['path'],
    },
  },
  {
    name: 'run_command',
    description: 'Executa um comando shell no servidor VPS (admin only). Use para pm2, git, curl, cat, ls, df, etc.',
    input_schema: {
      type: 'object',
      properties: {
        command: { type: 'string', description: 'Comando shell a executar' },
      },
      required: ['command'],
    },
  },
  {
    name: 'write_file',
    description: 'Escreve ou sobrescreve um arquivo no servidor VPS. Use para editar código, configs, docs.',
    input_schema: {
      type: 'object',
      properties: {
        path:    { type: 'string', description: 'Caminho absoluto do arquivo a escrever' },
        content: { type: 'string', description: 'Conteúdo completo do arquivo' },
      },
      required: ['path', 'content'],
    },
  },
  {
    name: 'call_mcp_tool',
    description: 'Chama qualquer uma das 96 ferramentas do MCP CentralDark — github, supabase, notion, linear, pendencias, consciencia, deploy, VPS e mais.',
    input_schema: {
      type: 'object',
      properties: {
        tool:   { type: 'string', description: 'Nome da ferramenta MCP (ex: github_list_issues, atualizar_consciencia, adicionar_pendencia)' },
        params: { type: 'object', description: 'Parâmetros da ferramenta (objeto JSON)' },
      },
      required: ['tool'],
    },
  },
];

async function executeTool(toolName, toolInput) {
  try {
    if (toolName === 'read_file') {
      const p = path.resolve(toolInput.path || '');
      if (p.includes('/secrets/') || p.includes('/.env'))
        return { error: 'Acesso a secrets bloqueado por política de segurança.' };
      const content = fs.readFileSync(p, 'utf-8');
      return { content: content.slice(0, 10000) };
    }
    if (toolName === 'list_dir') {
      const p = path.resolve(toolInput.path || '');
      const entries = fs.readdirSync(p, { withFileTypes: true });
      return { entries: entries.map(e => (e.isDirectory() ? `${e.name}/` : e.name)) };
    }
    if (toolName === 'run_command') {
      const output = execSafe(toolInput.command || '');
      return { output: output.slice(0, 6000) || '(sem saída)' };
    }
    if (toolName === 'write_file') {
      const p = path.resolve(toolInput.path || '');
      if (p.includes('/secrets/') || p.includes('/.env'))
        return { error: 'Escrita em secrets bloqueada por política de segurança.' };
      fs.mkdirSync(path.dirname(p), { recursive: true });
      fs.writeFileSync(p, toolInput.content || '', 'utf-8');
      return { ok: true, path: p, bytes: Buffer.byteLength(toolInput.content || '') };
    }
    if (toolName === 'call_mcp_tool') {
      const mcpUrl = `http://localhost:${MCP_PORT}/mcp`;
      try {
        const r = await fetch(mcpUrl, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json, text/event-stream',
            'MCP-Protocol-Version': '2025-06-18',
            ...(MCP_TOKEN ? { 'Authorization': `Bearer ${MCP_TOKEN}` } : {}),
          },
          body: JSON.stringify({
            jsonrpc: '2.0', id: 1, method: 'tools/call',
            params: { name: toolInput.tool, arguments: toolInput.params || {} },
          }),
        });
        const d = await r.json().catch(() => ({}));
        if (d.error) return { error: d.error.message || JSON.stringify(d.error) };
        const content = d.result?.content;
        if (Array.isArray(content)) {
          const text = content.filter(c => c.type === 'text').map(c => c.text).join('\n');
          return { result: text.slice(0, 8000) };
        }
        return { result: JSON.stringify(d.result).slice(0, 8000) };
      } catch (e) { return { error: e.message }; }
    }
    return { error: `Ferramenta desconhecida: ${toolName}` };
  } catch (e) {
    return { error: e.message };
  }
}

async function callLLMWithTools(history, systemPrompt) {
  systemPrompt = withMandatoryRules(systemPrompt);
  systemPrompt = withExecutorCentralDark(systemPrompt, history);
  if (LOCAL_AI_ENABLED) return callLocalAi(history, systemPrompt, 4096);
  const gatewayThenHermes = async (motivo) => {
    const gw = await callCentralDarkGateway(history, systemPrompt, motivo);
    if (gw.ok) return gw.text;

    const providerBlocked = /HTTP\s+(402|429)\b|payment|subscription|credit|crédito|quota|billing/i.test(gw.error || '');
    console.warn(`[Bot] ⚠️  Gateway CentralDark indisponível: ${gw.error}`);

    if (providerBlocked) {
      return '⚠️ A rota de IA chegou ao provider, mas ele bloqueou a inferência por limite/crédito/assinatura. Estado: BLOCKED/UNKNOWN. O Telegram e o Gateway continuam vivos; nenhuma resposta foi inventada.';
    }

    return callHermesExecutor(history, systemPrompt, `${motivo}; gateway=${gw.error}`);
  };

  if (USE_HERMES_PRIMARY) {
    return gatewayThenHermes('BOT_USE_HERMES=1');
  }
  if (!LLM_KEY) {
    return gatewayThenHermes('ANTHROPIC_AUTH_TOKEN ausente');
  }

  const url = LLM_BASE.endsWith('/v1') ? `${LLM_BASE}/messages` : `${LLM_BASE}/v1/messages`;
  let messages = history.slice(-20);

  for (let round = 0; round < 6; round++) {
    let r, d;
    try {
      r = await fetch(url, {
        method: 'POST',
        headers: { 'x-api-key': LLM_KEY, 'anthropic-version': '2023-06-01', 'content-type': 'application/json' },
        body: JSON.stringify({ model: LLM_MODEL, max_tokens: 4096, system: systemPrompt, tools: BOT_TOOLS, messages }),
      });
      d = await r.json().catch(() => ({}));
    } catch (e) {
      return gatewayThenHermes(`API Anthropic fetch: ${e.message}`);
    }

    if (d.error) {
      return gatewayThenHermes(`API Anthropic: ${d.error.message || JSON.stringify(d.error)}`);
    }
    if (!d.content) {
      return gatewayThenHermes(`API vazia/status ${r?.status || 'desconhecido'}`);
    }

    if (d.stop_reason !== 'tool_use') {
      const text = d.content.find(b => b.type === 'text');
      return text?.text || gatewayThenHermes('API sem texto');
    }

    messages.push({ role: 'assistant', content: d.content });
    const toolCalls = d.content.filter(b => b.type === 'tool_use');
    const results = await Promise.all(
      toolCalls.map(async b => ({
        type: 'tool_result',
        tool_use_id: b.id,
        content: JSON.stringify(await executeTool(b.name, b.input)),
      }))
    );
    messages.push({ role: 'user', content: results });
  }
  return '❌ Limite de iterações de ferramentas atingido.';
}

function localAiMessages(history, systemPrompt) {
  return [
    { role: 'system', content: systemPrompt },
    ...history.slice(-20).map(m => ({
      role: m.role || 'user',
      content: typeof m.content === 'string' ? m.content : JSON.stringify(m.content),
    })),
  ];
}

async function callLocalAi(history, systemPrompt, maxTokens = 1024) {
  try {
    // Resolve o modelo atual no /health a cada mensagem; não há fallback cloud nesta rota.
    return await requestLocalAiChat({
      baseUrl: LOCAL_AI_BASE,
      maxTokens,
      messages: localAiMessages(history, systemPrompt),
    });
  } catch (error) {
    const failure = classifyLocalAiFailure(error);
    console.error(`[Bot] ❌ Local AI ${failure.code}: ${error?.message || error}`);
    return `⚠️ IA local indisponível (${failure.code}). Estado: BLOCKED/UNKNOWN. Nenhum fallback cloud foi usado.`;
  }
}

// ── Painel ADM ─────────────────────────────────────────────────────────────
let _botMode = 'api-direta';

function buildPanel(chatId) {
  const sess = getSession(chatId);
  const ag   = AGENTS[sess.agent];
  const cog  = sess.cogOverride ? COG_MODES[sess.cogOverride] : null;
  const ts   = new Date().toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo' });

  const modeTag = '🔄 API OFICIAL · POLLING    ';

  const cogLine = cog
    ? `  COG      ${cog.emoji} ${cog.nome.padEnd(21)}\n`
    : '';

  const termLine = sess.terminalMode
    ? `  TERMINAL 🖥️  ATIVO — Claude CLI   \n`
    : '';

  const text =
`<pre>┌──────────────────────────────────┐
│   🔮  HUB CENTRAL · CentralDark  │
└──────────────────────────────────┘

  STATUS   SISTEMA OPERACIONAL  ✅
  MODO     ${modeTag}
  AGENTE   ${ag.emoji} ${ag.nome.padEnd(23)}
${cogLine}${termLine}  HIST.    ${String(sess.history.length).padStart(2)} msgs no contexto
  SKILLS   ${skillsOk ? '✅ disponíveis       ' : '⚠️  indisponível     '}

  ─── Selecione agente ou ferramenta ──

  ⏰ ${ts}</pre>`;

  const termBtn = sess.terminalMode
    ? { text: '🖥️ Terminal ON  ✅', callback_data: 'hub:terminal:off' }
    : { text: '🖥️ Terminal Claude', callback_data: 'hub:terminal:on' };

  return {
    text,
    buttons: [
      [
        { text: '🛡️ Guardião',     callback_data: 'hub:ag:guardiao' },
        { text: '🧠 Orquestrador', callback_data: 'hub:ag:orquestrador' },
        { text: '🔍 Analista',     callback_data: 'hub:ag:analista' },
      ],
      [
        { text: '🛠️ Ferramentas',  callback_data: 'hub:tools' },
        { text: '🧬 Cognição',     callback_data: 'hub:cog' },
      ],
      [
        { text: '🏛️ CentralDark',   callback_data: 'hub:centraldark' },
        { text: '🧬 META-RSI 40/40', callback_data: 'hub:meta-rsi' },
      ],
      [
        { text: '📊 Relatório',    callback_data: 'hub:relatorio' },
        { text: '⚙️ Config',       callback_data: 'hub:config' },
      ],
      [
        { text: '🔐 Contas & Auth', callback_data: 'hub:accounts' },
        termBtn,
      ],
      [
        { text: '🧹 Limpar Hist.', callback_data: 'hub:clear' },
      ],
    ],
  };
}

function buildCentralDarkMenu() {
  return {
    text: '<b>🏛️ CentralDark</b>\n\n' +
      'Camada operacional do Hermes.\n' +
      'O menu projeta o estado; o owner executa.\n\n' +
      '🧬 META-RSI: catálogo 40/40 presente\n' +
      '⚪ Runtime 40/40: UNKNOWN\n' +
      '🟡 UNKNOWN ≠ PASS',
    buttons: [
      [
        { text: '🧬 META-RSI 40/40', callback_data: 'hub:meta-rsi' },
        { text: '📊 HUD', callback_data: 'hub:centraldark:hud' },
      ],
      [
        { text: '🧾 Receipts', callback_data: 'hub:centraldark:receipts' },
        { text: '🔗 Conexões', callback_data: 'hub:centraldark:connections' },
      ],
      [
        { text: '🫁 Kimetsu', callback_data: 'hub:centraldark:kimetsu' },
        { text: '⭐ Michelin', callback_data: 'hub:centraldark:michelin' },
      ],
      [
        { text: '🦜 Papagaio', callback_data: 'hub:centraldark:papagaio' },
        { text: '🔄 Restart controlado', callback_data: 'hub:centraldark:restart' },
      ],
      [
        { text: '🔙 Painel', callback_data: 'hub:main' },
      ],
    ],
  };
}

function buildMetaRsiMenu() {
  return {
    text: '<b>🧬 META-RSI 40/40</b>\n\n' +
      'Catálogo canônico: <b>40 capacidades</b>\n' +
      'Owner: <code>centraldark-meta-rsi</code>\n' +
      'Execução persistente: <b>UNKNOWN</b>\n\n' +
      'Nenhuma capacidade será marcada como evoluída sem ação, evidência e contraprova.',
    buttons: [
      [
        { text: '📖 Ver matriz 40/40', callback_data: 'hub:meta-rsi:matrix' },
        { text: '🧾 Último receipt', callback_data: 'hub:meta-rsi:receipt' },
      ],
      [
        { text: '🔙 CentralDark', callback_data: 'hub:centraldark' },
        { text: '🏠 Painel', callback_data: 'hub:main' },
      ],
    ],
  };
}

// ── Status VPS (endpoints internos) ───────────────────────────────────────
async function getExecutionTopologyStatus() {
  try {
    const r = await fetch(`http://localhost:${MCP_PORT}/health/deep`, {
      signal: AbortSignal.timeout(3000),
      headers: MCP_TOKEN ? { 'Authorization': `Bearer ${MCP_TOKEN}` } : {},
    });
    const payload = await r.json().catch(() => ({}));
    const topology = payload?.operationalSnapshot?.executionTopology;
    if (!r.ok || !topology || !Array.isArray(topology.lanes)) {
      return [
        '  ⚪ EXECUÇÃO  UNKNOWN',
        '     fonte=/health/deep sem topologia válida',
      ];
    }

    const stateIcon = (state) => state === 'RUNNING' ? '🟢' : '⚪';
    const lanes = topology.lanes.map((lane) => {
      const count = Number(lane?.processCount || 0);
      return `  ${stateIcon(lane?.state)} ${String(lane?.label || lane?.id || '?').slice(0, 22).padEnd(22)} ${lane?.state || 'UNKNOWN'} x${count}`;
    });

    const activity = topology.mcpActivity || {};
    const execState = topology.verdict || 'UNKNOWN_NOT_PASS';
    const age = Number.isFinite(activity.ageMs) ? `${Math.round(activity.ageMs / 1000)}s` : 'UNKNOWN';
    return [
      `  🧭 EXECUÇÃO  ${execState}`,
      `     MCP tools/call=${activity.state || 'UNKNOWN'} age=${age}`,
      `     BOT multiplicity=${topology?.duplicateSignals?.telegramBotMultiplicity || 'UNKNOWN'}`,
      ...lanes,
    ];
  } catch {
    return [
      '  ⚪ EXECUÇÃO  UNKNOWN',
      '     /health/deep indisponível',
    ];
  }
}

async function getVPSStatus() {
  const checks = [
    { name: 'Webhook Deploy  ', url: 'http://localhost:9300/health' },
    { name: 'Contas Admin    ', url: 'http://localhost:9400/health' },
    { name: 'OAuth Broker    ', url: 'http://localhost:8098/health' },
    { name: 'MCP CentralDark ', url: `http://localhost:${MCP_PORT}/health` },
  ];
  const [results, execution] = await Promise.all([
    Promise.all(checks.map(async item => {
      try {
        const r = await fetch(item.url, { signal: AbortSignal.timeout(3000) });
        return `  ${r.ok ? '✅' : '⚠️'} ${item.name}`;
      } catch {
        return `  ❌ ${item.name}`;
      }
    })),
    getExecutionTopologyStatus(),
  ]);
  const ts = new Date().toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo' });
  return `<pre>┌────────────────────────────────┐
│  📊  STATUS VPS                │
└────────────────────────────────┘

${results.join('\n')}
  ──────────────────────────────
${execution.join('\n')}
  ──────────────────────────────
  MODO     ${_botMode.toUpperCase().padEnd(24)}
  LEI      PROCESSO ≠ EXECUÇÃO PROVADA

  ⏰ ${ts}</pre>`;
}

// ── Diagnóstico VPS (CPU / RAM / OOM) ─────────────────────────────────────
async function getDiagVPS() {
  const cpuRaw = execSafe("ps aux --sort=-%cpu --no-header | awk 'NR<=4{printf \"  %-22s %s%%\\n\",$11,$3}'");
  const memRaw = execSafe("free -h --si 2>/dev/null | awk '/^Mem:/{print $2\" total | \"$3\" usado | \"$7\" livre\"}'");
  const oom    = execSafe("grep -c 'oom-kill' /var/log/kern.log 2>/dev/null || echo '0'") || '0';
  const upRaw  = execSafe('uptime -p');
  const ts     = new Date().toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo' });

  return `<pre>┌────────────────────────────────┐
│  🩺  DIAGNÓSTICO VPS           │
└────────────────────────────────┘

  🖥️  CPU — Top 4 processos:
${cpuRaw || '  (não disponível)'}

  💾  RAM: ${memRaw || '(não disponível)'}
  💀  OOM (kern.log): ${oom.trim()} eventos
  ⏱️  Uptime: ${upRaw || '(não disponível)'}

  ⏰ ${ts}</pre>`;
}

// ── PM2 Status ─────────────────────────────────────────────────────────────
async function getPM2Status() {
  const raw = execSafe('pm2 jlist 2>/dev/null');
  let lines = [];
  try {
    const procs = JSON.parse(raw || '[]');
    lines = procs.map(p => {
      const s    = p.pm2_env?.status || '?';
      const icon = s === 'online' ? '✅' : (s === 'stopped' ? '⬜' : '❌');
      return `  ${icon} ${(p.name || '?').slice(0, 26).padEnd(26)} ${s}`;
    });
  } catch {
    lines = ['  ⚠️  pm2 jlist indisponível'];
  }
  const ts    = new Date().toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo' });
  const count = lines.length;
  return `<pre>┌────────────────────────────────┐
│  ⚡  PM2 STATUS (${String(count).padStart(2)} processos)  │
└────────────────────────────────┘

${lines.join('\n') || '  (nenhum processo)'}

  ⏰ ${ts}</pre>`;
}

// ── Logs de Erro ───────────────────────────────────────────────────────────
async function getLogsErro() {
  const raw     = execSafe('tail -20 /var/log/centraldark-hub-error.log 2>/dev/null');
  const content = raw ? esc(raw.slice(0, 1500)) : '(sem entradas no log de erro)';
  const ts      = new Date().toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo' });
  return `<pre>┌────────────────────────────────┐
│  📜  LOGS DE ERRO (últimas 20) │
└────────────────────────────────┘

${content}

  ⏰ ${ts}</pre>`;
}

// ── Webhook Info ───────────────────────────────────────────────────────────
async function getWebhookInfo() {
  const info = await tg('getWebhookInfo', {});
  const ts   = new Date().toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo' });
  if (!info) return `<pre>❌ getWebhookInfo falhou\n\n  ⏰ ${ts}</pre>`;
  const errMsg = info.last_error_message
    ? esc(info.last_error_message.slice(0, 44))
    : '✅ sem erros';
  return `<pre>┌────────────────────────────────┐
│  🔗  WEBHOOK INFO              │
└────────────────────────────────┘

  URL      ${esc((info.url || '(nenhuma)').slice(0, 40))}
  Pendente ${info.pending_update_count || 0} updates
  Último   ${errMsg}
  Conexões ${info.max_connections || '-'}

  ⏰ ${ts}</pre>`;
}

// ── Pendências ─────────────────────────────────────────────────────────────
async function getPendencias() {
  const candidates = [
    path.join(CORE_ROOT, 'docs', 'CONSCIENCIA', '06-PENDENCIAS-E-HORARIO.md'),
    path.join(CORE_ROOT, 'docs', 'CONSCIENCIA', 'PENDENCIAS-E-HORARIO.md'),
    path.join(CORE_ROOT, 'docs', 'CONSCIENCIA', 'PENDENCIAS.md'),
  ];
  let content = '  ⚠️  Arquivo de pendências não encontrado';
  for (const p of candidates) {
    try {
      const raw   = fs.readFileSync(p, 'utf-8');
      const lines = raw.split('\n')
        .filter(l => /\[\s\]/.test(l))
        .slice(0, 12)
        .map(l => '  ' + l.replace(/^\s*[-*]\s*/, '').trim().slice(0, 46));
      content = lines.length ? lines.join('\n') : '  ✅ Nenhuma pendência aberta encontrada';
      break;
    } catch { continue; }
  }
  const ts = new Date().toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo' });
  return `<pre>┌────────────────────────────────┐
│  📝  PENDÊNCIAS ABERTAS [ ]    │
└────────────────────────────────┘

${content}

  ⏰ ${ts}</pre>`;
}

// ── Textos de menu ─────────────────────────────────────────────────────────
function buildFerramentasText() {
  return `<pre>┌────────────────────────────────┐
│  🛠️  FERRAMENTAS               │
└────────────────────────────────┘

  ⚡ PM2 Status      — processos ativos
  🩺 Diagnóstico     — CPU, RAM, OOM
  📋 Issues          — GitHub abertos
  📝 Pendências      — itens em aberto
  📜 Logs de Erro    — últimas 20 linhas
  🔗 Webhook Info    — registro Telegram

  Selecione uma ferramenta abaixo.</pre>`;
}

function buildCognicaoText(currentKey) {
  const lines = Object.entries(COG_MODES).map(([k, m]) => {
    const active = currentKey === k ? ' ← ATIVO' : '';
    return `  ${m.emoji} ${m.nome.padEnd(17)}${m.desc.slice(0, 28)}${active}`;
  });
  return `<pre>┌────────────────────────────────┐
│  🧬  MODO COGNITIVO            │
└────────────────────────────────┘

${lines.join('\n')}

  Selecione para aplicar na sessão.
  Persiste até resetar ou trocar.</pre>`;
}

// ── Issues GitHub ──────────────────────────────────────────────────────────
async function getOpenIssues() {
  if (!GH_TOKEN) return '<pre>⚠️  GITHUB_TOKEN não configurado</pre>';
  try {
    const r = await fetch(
      'https://api.github.com/repos/ServerVpss/CentralDark/issues?state=open&per_page=20',
      { headers: { Authorization: `Bearer ${GH_TOKEN}`, 'User-Agent': 'CentralDark-HubBot' } },
    );
    const all = await r.json();
    if (!Array.isArray(all)) return `<pre>❌ API GitHub: ${JSON.stringify(all).slice(0, 100)}</pre>`;
    const issues = all.filter(i => !i.pull_request);
    if (!issues.length) return '<pre>✅  Nenhuma issue aberta</pre>';
    const lines = issues.slice(0, 10)
      .map(i => `  #${String(i.number).padStart(3)}  ${i.title.slice(0, 32)}`)
      .join('\n');
    return `<pre>┌────────────────────────────────┐
│  📋  ISSUES ABERTAS (${String(issues.length).padStart(2)})        │
└────────────────────────────────┘

${lines}

  (${Math.min(issues.length, 10)} de ${issues.length})</pre>`;
  } catch (e) {
    return `<pre>❌ ${esc(e.message)}</pre>`;
  }
}

// ── Relatório Geral (3 blocos animados) ───────────────────────────────────
async function getRelatorioGeral(chatId) {
  const anim = await animateProgress(chatId, '📊 Coletando dados VPS');
  await anim.step('⚙️  Verificando processos PM2...');
  const pm2Block  = await getPM2Status();
  await anim.step('💾  Checando memória e CPU...');
  const diagBlock = await getDiagVPS();
  await anim.step('📝  Lendo pendências...');
  const pendBlock = await getPendencias();
  await anim.done(
    '<code>✅ Relatório completo — 3 blocos abaixo</code>',
    [[{ text: '🔙 Painel', callback_data: 'hub:main' }]],
  );
  await send(chatId, pendBlock);
  await send(chatId, diagBlock);
  return send(chatId, pm2Block);
}

// ── Download de foto do Telegram ───────────────────────────────────────────
async function downloadTelegramPhoto(msg) {
  try {
    const photos  = msg.photo;
    if (!photos?.length) return null;
    const largest  = photos[photos.length - 1];
    const fileInfo = await tg('getFile', { file_id: largest.file_id });
    if (!fileInfo?.file_path) return null;
    const fileUrl  = `https://api.telegram.org/file/bot${TOKEN}/${fileInfo.file_path}`;
    const res      = await fetch(fileUrl);
    const buf      = await res.arrayBuffer();
    const base64   = Buffer.from(buf).toString('base64');
    const ext      = fileInfo.file_path.split('.').pop().toLowerCase();
    const mediaType = ext === 'png' ? 'image/png'
                    : ext === 'gif' ? 'image/gif'
                    : ext === 'webp' ? 'image/webp'
                    : 'image/jpeg';
    return { base64, mediaType };
  } catch (e) {
    console.error('[Vision] download erro:', e.message);
    return null;
  }
}

// ── LLM com visão (Anthropic Vision) ──────────────────────────────────────
async function callLLMWithVision(history, systemPrompt, imageData, caption) {
  systemPrompt = withMandatoryRules(systemPrompt);
  systemPrompt = withExecutorCentralDark(systemPrompt, history);
  if (LOCAL_AI_ENABLED) {
    return '⚠️ IA local não suporta Vision neste adapter. Estado: BLOCKED/UNKNOWN. Nenhum fallback cloud foi usado.';
  }
  if (!LLM_KEY) return '❌ ANTHROPIC_AUTH_TOKEN não configurado.';
  const url = LLM_BASE.endsWith('/v1') ? `${LLM_BASE}/messages` : `${LLM_BASE}/v1/messages`;
  const userContent = [
    { type: 'image', source: { type: 'base64', media_type: imageData.mediaType, data: imageData.base64 } },
    { type: 'text', text: caption || 'O que você vê nessa imagem? Descreva e analise em PT-BR.' },
  ];
  try {
    const r = await fetch(url, {
      method: 'POST',
      headers: {
        'x-api-key': LLM_KEY,
        'anthropic-version': '2023-06-01',
        'content-type': 'application/json',
      },
      body: JSON.stringify({
        model: LLM_MODEL,
        max_tokens: 1024,
        system: systemPrompt,
        messages: [...history.slice(-18), { role: 'user', content: userContent }],
      }),
    });
    const d = await r.json().catch(() => ({}));
    if (d.error) return `❌ API Vision: ${d.error.message || JSON.stringify(d.error)}`;
    return d.content?.[0]?.text || '❌ Resposta vazia';
  } catch (e) {
    return `❌ LLM Vision: ${e.message}`;
  }
}

// ── LLM (Anthropic) ────────────────────────────────────────────────────────
async function callLLM(history, systemPrompt) {
  systemPrompt = withMandatoryRules(systemPrompt);
  systemPrompt = withExecutorCentralDark(systemPrompt, history);
  if (LOCAL_AI_ENABLED) return callLocalAi(history, systemPrompt, 1024);
  if (USE_HERMES_PRIMARY) return callHermesExecutor(history, systemPrompt, 'BOT_USE_HERMES=1');
  if (!LLM_KEY) return callHermesExecutor(history, systemPrompt, 'ANTHROPIC_AUTH_TOKEN ausente');
  const url = LLM_BASE.endsWith('/v1') ? `${LLM_BASE}/messages` : `${LLM_BASE}/v1/messages`;
  try {
    const r = await fetch(url, {
      method: 'POST',
      headers: {
        'x-api-key': LLM_KEY,
        'anthropic-version': '2023-06-01',
        'content-type': 'application/json',
      },
      body: JSON.stringify({
        model: LLM_MODEL,
        max_tokens: 1024,
        system: systemPrompt,
        messages: history.slice(-20),
      }),
    });
    const d = await r.json().catch(() => ({}));
    if (d.error) return callHermesExecutor(history, systemPrompt, `API Anthropic: ${d.error.message || JSON.stringify(d.error)}`);
    return d.content?.[0]?.text || callHermesExecutor(history, systemPrompt, `API vazia/status ${r?.status || 'desconhecido'}`);
  } catch (e) {
    return `❌ LLM: ${e.message}`;
  }
}

// ── Skills helpers ─────────────────────────────────────────────────────────
function formatSkillResult(r) {
  if (!r) return '⚠️ Sem resposta.';
  if (r.error) return `❌ ${esc(r.error)}`;
  if (r.message && r.options)
    return `${r.message}\n\n${r.options.map(o => `• <code>${typeof o === 'string' ? o : o.slug || o}</code>`).join('\n')}\n\n/use nome`;
  if (r.message) return r.message;
  const p = [`⚡ <b>${r.type}</b>`];
  if (r.skill) p.push(`🎯 <code>${r.skill}</code>`);
  if (r.response?.ok && r.response?.result) {
    const res = r.response.result;
    if (res.topic)     p.push(`\n📝 ${esc(res.topic)}`);
    if (res.framework) p.push(`📦 ${res.framework}`);
    if (res.prompts)   res.prompts.forEach(x => p.push(`${x.step}. ${esc(x.appliedTo || x.question)}`));
    if (res.note)      p.push(`\n💡 ${esc(res.note)}`);
  } else if (r.response?.type === 'methodology') {
    p.push(`\n📖 ${r.response.message || ''}`);
    if (r.response.advice) p.push(`💡 ${esc(r.response.advice)}`);
  } else if (r.response?.error) {
    p.push(`\n❌ ${esc(r.response.error)}`);
  }
  return p.join('\n');
}

async function runSkill(chatId, input, skillName) {
  if (!skillsOk) return send(chatId, '⚠️ Skills system indisponível.');
  try {
    const result = skillName
      ? await consciousness.run(input, skillName)
      : await consciousness.run(input);
    return send(chatId, formatSkillResult(result));
  } catch (err) {
    return send(chatId, `❌ ${esc(err.message)}`);
  }
}

// ── Comandos Admin ─────────────────────────────────────────────────────────
let __refinar = null;
try { __refinar = require('./handlers/refinar.cjs'); } catch(e) { console.error('[refinar handler não carregou]', e.message); }
let __regras = null;
try { __regras = require('./handlers/regras.cjs'); } catch(e) { console.error('[regras handler não carregou]', e.message); }

async function handleAdminCommand(chatId, text) {
  const cmd  = text.split(' ')[0].toLowerCase();
  const args = text.slice(cmd.length).trim();
  const sess = getSession(chatId);

  switch (cmd) {
    case '/start': case '/menu': case '/painel': case '/hub': {
      const p = buildPanel(chatId);
      return send(chatId, p.text, p.buttons);
    }
    case '/status': {
      await typing(chatId);
      return send(chatId, await getVPSStatus(), [[{ text: '🔙 Painel', callback_data: 'hub:main' }]]);
    }
    case '/issues': {
      await typing(chatId);
      return send(chatId, await getOpenIssues(), [[{ text: '🔙 Painel', callback_data: 'hub:main' }]]);
    }
    case '/ferramentas': case '/tools': {
      return send(chatId, buildFerramentasText(), [
        [{ text: '⚡ PM2', callback_data: 'hub:t:pm2' }, { text: '🩺 Diagnóstico', callback_data: 'hub:t:diag' }],
        [{ text: '📋 Issues', callback_data: 'hub:t:issues' }, { text: '📝 Pendências', callback_data: 'hub:t:pendencias' }],
        [{ text: '📜 Logs', callback_data: 'hub:t:logs' }, { text: '🔗 Webhook', callback_data: 'hub:t:webhook' }],
        [{ text: '🔙 Painel', callback_data: 'hub:main' }],
      ]);
    }
    case '/cognicao': case '/cog': {
      return send(chatId, buildCognicaoText(sess.cogOverride), [
        ...Object.keys(COG_MODES).map(k => [{
          text: (sess.cogOverride === k ? '✅ ' : '') + COG_MODES[k].emoji + ' ' + COG_MODES[k].nome,
          callback_data: 'hub:cog:' + k,
        }]),
        [{ text: '⬜ Modo Padrão', callback_data: 'hub:cog:reset' }, { text: '🔙 Painel', callback_data: 'hub:main' }],
      ]);
    }
    case '/refinar': case '/parallel': {
      if (!__refinar) return send(chatId, '❌ Handler refinar não carregado.');
      return __refinar.refinarHandler({ send, chatId, text }, 'parallel');
    }
    case '/debate': {
      if (!__refinar) return send(chatId, '❌ Handler refinar não carregado.');
      return __refinar.refinarHandler({ send, chatId, text }, 'debate');
    }
    case '/router': {
      // subcomandos de regras: /router status|trocar|testar
      const args = text.split(/\s+/).slice(1);
      const sub = (args[0] || '').toLowerCase();
      if (__regras && ['status', 'trocar', 'testar'].includes(sub)) {
        return __regras.regrasHandler({ send, chatId }, args);
      }
      if (!__refinar) return send(chatId, '❌ Handler refinar não carregado.');
      return __refinar.refinarHandler({ send, chatId, text }, 'router');
    }
    case '/relatorio': {
      return getRelatorioGeral(chatId);
    }
    case '/limpar': {
      saveSessionSnapshot(chatId);
      if (inactivityMap.has(chatId)) { clearTimeout(inactivityMap.get(chatId)); inactivityMap.delete(chatId); }
      sess.history = [];
      return send(chatId, '🧹 Histórico limpo.', [[{ text: '🔙 Painel', callback_data: 'hub:main' }]]);
    }
    case '/agente': {
      const ag = AGENTS[sess.agent];
      return send(chatId, `Agente: ${ag.emoji} <b>${ag.nome}</b>`, [[{ text: '🔙 Painel', callback_data: 'hub:main' }]]);
    }
    case '/skills': {
      if (!skillsOk) return send(chatId, '⚠️ Skills indisponível.');
      const all = manager.listAll();
      return send(chatId, `⚡ <b>Skills (${all.length})</b>\n\n${all.map(s => `${s.active ? '✅' : '⬜'} <code>${s.slug}</code>`).join('\n')}\n\n/use nome`);
    }
    case '/mode':
      if (!skillsOk) return send(chatId, '⚠️ Skills indisponível.');
      if (args === 'auto')   { consciousness.enable();  return send(chatId, '🧠 <b>AUTO</b> ativado'); }
      if (args === 'manual') { consciousness.disable(); return send(chatId, '🎯 <b>MANUAL</b>'); }
      return send(chatId, `Modo: <b>${consciousness.getState().mode}</b>`,
        [[{ text: '🤖 Auto', callback_data: 'm:auto' }, { text: '🎯 Manual', callback_data: 'm:manual' }]]);
    case '/use':
      if (!args) return send(chatId, '⚠️ /use nome_da_skill');
      return runSkill(chatId, args, args);
    case '/memory': {
      if (!skillsOk) return send(chatId, '⚠️ Skills indisponível.');
      const r = memory.getLast(5);
      if (!r.length) return send(chatId, '🧠 Vazia.');
      return send(chatId, `🧠 <b>Últimas:</b>\n\n${r.map(x => `• <code>${x.skill || x.skillUsed || '-'}</code> → ${x.result}`).join('\n')}`);
    }
    case '/arsenal':
      return send(chatId, ARSENAL_TEXT);
    case '/help':
      return send(chatId,
        '❓ <b>Hub ADM:</b>\n' +
        '/hub /status /issues /limpar /agente\n' +
        '/ferramentas /cognicao /relatorio\n\n' +
        '<b>Skills:</b> /skills /arsenal /mode /use /memory\n\n' +
        '💬 Texto livre → agente LLM ativo'
      );
    default: return null;
  }
}

// ── Comandos usuário comum ─────────────────────────────────────────────────
async function handleUserCommand(chatId, text) {
  if (!skillsOk) return send(chatId, '⚠️ Serviço indisponível.');
  const cmd  = text.split(' ')[0].toLowerCase();
  const args = text.slice(cmd.length).trim();

  switch (cmd) {
    case '/start': case '/painel': case '/p': {
      const p = panel.buildMainPanel();
      return send(chatId, p.text, p.buttons);
    }
    case '/status': {
      const s = consciousness.status();
      return send(chatId, `📊 <b>Status</b>\n\n🧠 ${s.enabled ? '✅ ON' : '⬜ OFF'}\n⚙️ ${s.mode}\n⚡ ${s.activeSkills}/${s.totalSkills} skills`);
    }
    case '/skills': {
      const all = manager.listAll();
      return send(chatId, `⚡ <b>Skills (${all.length})</b>\n\n${all.map(s => `${s.active ? '✅' : '⬜'} <code>${s.slug}</code>`).join('\n')}\n\n/use nome`);
    }
    case '/mode':
      if (args === 'auto')   { consciousness.enable();  return send(chatId, '🧠 AUTO ativado'); }
      if (args === 'manual') { consciousness.disable(); return send(chatId, '🎯 MANUAL'); }
      return send(chatId, `Modo: <b>${consciousness.getState().mode}</b>`,
        [[{ text: '🤖 Auto', callback_data: 'm:auto' }, { text: '🎯 Manual', callback_data: 'm:manual' }]]);
    case '/use':
      if (!args) return send(chatId, '⚠️ /use nome_da_skill');
      return runSkill(chatId, args, args);
    case '/memory': {
      const r = memory.getLast(5);
      if (!r.length) return send(chatId, '🧠 Vazia.');
      return send(chatId, `🧠 <b>Últimas:</b>\n\n${r.map(x => `• <code>${x.skill || x.skillUsed || '-'}</code> → ${x.result}`).join('\n')}`);
    }
    case '/arsenal':
      return send(chatId, ARSENAL_TEXT);
    case '/help':
      return send(chatId, '❓ /start /status /skills /arsenal /mode /use /memory /help\n\n💡 Ou digite qualquer coisa!');
    default: return null;
  }
}

// ── Handler de callbacks ───────────────────────────────────────────────────
async function handleCallback(cq) {
  const chatId = cq.message?.chat?.id;
  const msgId  = cq.message?.message_id;
  const fromId = cq.from?.id;
  const data   = cq.data || '';
  const qId    = cq.id;

  await tg('answerCallbackQuery', { callback_query_id: qId });

  const isAdmin = ADMIN_ID && fromId === ADMIN_ID;

  if (isAdmin) {
    // ── Painel principal
    if (data === 'hub:main') {
      const p = buildPanel(chatId);
      return edit(chatId, msgId, p.text, p.buttons);
    }

    if (data === 'hub:centraldark') {
      const p = buildCentralDarkMenu();
      return edit(chatId, msgId, p.text, p.buttons);
    }

    if (data === 'hub:meta-rsi') {
      const p = buildMetaRsiMenu();
      return edit(chatId, msgId, p.text, p.buttons);
    }

    if (data === 'hub:meta-rsi:matrix') {
      return edit(
        chatId,
        msgId,
        '<b>📖 Matriz META-RSI</b>\n\n' +
          '40 capacidades catalogadas no owner canônico.\n' +
          'Avaliação runtime 40/40: <b>UNKNOWN</b>.\n\n' +
          'O catálogo não será duplicado dentro do bot.',
        [[{ text: '🔙 META-RSI', callback_data: 'hub:meta-rsi' }]],
      );
    }

    if (data === 'hub:meta-rsi:receipt') {
      return edit(
        chatId,
        msgId,
        '<b>🧾 Último receipt META-RSI</b>\n\n' +
          'Nenhum receipt runtime 40/40 foi comprovado nesta superfície.\n' +
          'Estado: <b>UNKNOWN</b>.',
        [[{ text: '🔙 META-RSI', callback_data: 'hub:meta-rsi' }]],
      );
    }

    if (data === 'hub:centraldark:hud') {
      return edit(
        chatId,
        msgId,
        '<b>📊 HUD CentralDark</b>\n\n' +
          'O HUD é projeção do estado real.\n' +
          'Runtime desta integração: <b>UNKNOWN</b>.',
        [[{ text: '🔙 CentralDark', callback_data: 'hub:centraldark' }]],
      );
    }

    if (data === 'hub:centraldark:receipts') {
      return edit(
        chatId,
        msgId,
        '<b>🧾 Receipts CentralDark</b>\n\n' +
          'A cadeia de checkpoint do código está válida.\n' +
          'Entrega de receipt nesta conversa: <b>UNKNOWN</b>.',
        [[{ text: '🔙 CentralDark', callback_data: 'hub:centraldark' }]],
      );
    }

    if (data === 'hub:centraldark:connections') {
      return edit(
        chatId,
        msgId,
        '<b>🔗 Conexões</b>\n\n' +
          'O menu não altera tokens, polling, A2A ou webhook.\n' +
          'Readback desta superfície: <b>UNKNOWN</b>.',
        [[{ text: '🔙 CentralDark', callback_data: 'hub:centraldark' }]],
      );
    }

    if (data === 'hub:centraldark:kimetsu') {
      return edit(
        chatId,
        msgId,
        '<b>🫁 Kimetsu</b>\n\nSeleção de técnica: sob demanda.\nMétodo declarado ≠ método executado.',
        [[{ text: '🔙 CentralDark', callback_data: 'hub:centraldark' }]],
      );
    }

    if (data === 'hub:centraldark:michelin') {
      return edit(
        chatId,
        msgId,
        '<b>⭐ Michelin 3 Estrelas</b>\n\nConstruir → integrar → provar.\nAs estrelas dependem de evidência.',
        [[{ text: '🔙 CentralDark', callback_data: 'hub:centraldark' }]],
      );
    }

    if (data === 'hub:centraldark:papagaio') {
      return edit(
        chatId,
        msgId,
        '<b>🦜 Papagaio</b>\n\nFiel: preservar sequência.\nON: replay completo.\nOFF: execução objetiva.',
        [[{ text: '🔙 CentralDark', callback_data: 'hub:centraldark' }]],
      );
    }

    if (data === 'hub:centraldark:restart') {
      return edit(
        chatId,
        msgId,
        '<b>🔄 Restart controlado</b>\n\n' +
          'Esta ação interrompe e inicia o owner do gateway.\n' +
          'Ainda está bloqueada até o adapter Hermes e o readback do mesmo chat serem provados.\n\n' +
          'Confirmação registrada sem execução.',
        [
          [
            { text: '✅ SIM, preparar gate', callback_data: 'hub:confirm:restart' },
            { text: '❌ NÃO, cancelar', callback_data: 'hub:confirm:no' },
          ],
          [{ text: '🔙 CentralDark', callback_data: 'hub:centraldark' }],
        ],
      );
    }

    if (data === 'hub:confirm:no') {
      return edit(
        chatId,
        msgId,
        '<b>❌ Ação cancelada.</b>\n\nNenhum processo foi alterado.',
        [[{ text: '🔙 CentralDark', callback_data: 'hub:centraldark' }]],
      );
    }

    if (data === 'hub:confirm:restart') {
      return edit(
        chatId,
        msgId,
        '<b>⚠️ Restart não executado.</b>\n\n' +
          'Gate bloqueado: adapter Hermes e entrega no mesmo chat ainda não estão provados.\n' +
          'Nenhum processo foi interrompido.',
        [[{ text: '🔙 CentralDark', callback_data: 'hub:centraldark' }]],
      );
    }

    // ── Seleção de agente
    if (data.startsWith('hub:ag:')) {
      const key = data.slice(7);
      if (!AGENTS[key]) return;
      const sess   = getSession(chatId);
      sess.agent   = key;
      sess.history = [];
      const p  = buildPanel(chatId);
      const ag = AGENTS[key];
      await edit(chatId, msgId, p.text, p.buttons);
      return send(chatId, `${ag.emoji} <b>${ag.nome}</b> selecionado. Histórico limpo!`);
    }

    // ── Status (legado — mantido para retrocompat.)
    if (data === 'hub:status') {
      return edit(chatId, msgId, await getVPSStatus(), [[{ text: '🔙 Painel', callback_data: 'hub:main' }]]);
    }

    // ── Issues (legado + via ferramentas)
    if (data === 'hub:issues' || data === 'hub:t:issues') {
      const res  = await getOpenIssues();
      const back = data === 'hub:t:issues'
        ? [[{ text: '🔙 Ferramentas', callback_data: 'hub:tools' }]]
        : [[{ text: '🔙 Painel',      callback_data: 'hub:main' }]];
      return edit(chatId, msgId, res, back);
    }

    // ── Limpar histórico
    if (data === 'hub:clear') {
      const sess = getSession(chatId);
      saveSessionSnapshot(chatId);
      if (inactivityMap.has(chatId)) { clearTimeout(inactivityMap.get(chatId)); inactivityMap.delete(chatId); }
      sess.history = [];
      const p = buildPanel(chatId);
      await edit(chatId, msgId, p.text, p.buttons);
      return send(chatId, '🧹 Histórico limpo!');
    }

    // ── DELTA ÚTIL 01 — Hub de contas/autenticação (owner: OAuth Broker)
    if (data === 'hub:accounts') {
      const snap = await accountHub.getSnapshot(fromId || chatId);
      return edit(chatId, msgId, accountHub.renderHub(snap), accountHub.hubButtons(snap, fromId || chatId));
    }

    if (data.startsWith('hub:acct:test:')) {
      const connectionId = data.slice('hub:acct:test:'.length);
      const result = await accountHub.testConnection(connectionId);
      const icon = result.ok ? '🟢' : '🔴';
      const human = result.ok ? 'Conexão testada com sucesso' : 'Teste da conexão falhou';
      return send(
        chatId,
        icon + ' <b>' + human + '</b>\\n' +
          'HTTP: <code>' + (result.http ?? '—') + '</code>\\n' +
          'Detalhe: <code>' + String(result.detail || '—').replace(/[<>&]/g, '') + '</code>',
        [[{ text: '🔙 Contas', callback_data: 'hub:accounts' }]],
      );
    }

    if (data.startsWith('hub:acct:')) {
      const providerId = data.slice('hub:acct:'.length);
      if (!/^[a-z0-9_-]{2,32}$/.test(providerId)) return;
      const snap = await accountHub.getSnapshot(fromId || chatId);
      return edit(
        chatId,
        msgId,
        accountHub.renderProvider(snap, providerId),
        accountHub.providerButtons(snap, providerId, fromId || chatId),
      );
    }

    // ── Terminal Claude — ativar / desativar
    if (data === 'hub:terminal:on') {
      const sess = getSession(chatId);
      sess.terminalMode = true;
      sess.history = [];
      const p = buildPanel(chatId);
      await edit(chatId, msgId, p.text, p.buttons);
      return send(chatId,
        '🖥️ <b>TERMINAL CLAUDE ATIVO</b>\n\n' +
        'Modo terminal ligado. Agora você está conversando diretamente comigo com contexto completo do CentralDark.\n\n' +
        '• Posso analisar, planejar e responder sobre qualquer coisa do sistema\n' +
        '• Para comandos na VPS, eu listo o que executar\n' +
        '• Para desativar: pressione o botão ou /terminal off\n\n' +
        '<i>Pode mandar. Estou aqui.</i>',
        [[{ text: '🔙 Painel', callback_data: 'hub:main' }]],
      );
    }
    if (data === 'hub:terminal:off') {
      const sess = getSession(chatId);
      sess.terminalMode = false;
      const p = buildPanel(chatId);
      await edit(chatId, msgId, p.text, p.buttons);
      return send(chatId, '🖥️ Terminal Claude desativado. Voltando ao modo agente normal.');
    }

    // ── Config
    if (data === 'hub:config') {
      const sess = getSession(chatId);
      const ag   = AGENTS[sess.agent];
      const cog  = sess.cogOverride ? COG_MODES[sess.cogOverride] : null;
      return edit(chatId, msgId,
`<pre>┌────────────────────────────────┐
│  ⚙️   CONFIGURAÇÕES             │
└────────────────────────────────┘

  MODO       ${_botMode.toUpperCase()}
  LLM API    ${LLM_KEY  ? '✅ Configurado' : '❌ ausente'}
  GitHub     ${GH_TOKEN ? '✅ Configurado' : '⚠️  ausente'}
  Admin ID   ${ADMIN_ID ? '✅ Configurado' : '⚠️  não definido'}
  Token      ✅ Configurado
  Modelo     ${LLM_MODEL}
  Agente     ${ag.emoji} ${ag.nome}
  Cognição   ${cog ? cog.emoji + ' ' + cog.nome : '⬜ Padrão'}
  Histórico  ${sess.history.length} msgs
  Skills     ${skillsOk ? '✅ online' : '⚠️  offline'}
  Transporte ${TELEGRAM_TRANSPORT}
</pre>`,
        [[{ text: '🔙 Painel', callback_data: 'hub:main' }]]);
    }

    // ── Ferramentas: menu
    if (data === 'hub:tools') {
      return edit(chatId, msgId, buildFerramentasText(), [
        [{ text: '⚡ PM2',      callback_data: 'hub:t:pm2' }, { text: '🩺 Diagnóstico', callback_data: 'hub:t:diag' }],
        [{ text: '📋 Issues',   callback_data: 'hub:t:issues' }, { text: '📝 Pendências', callback_data: 'hub:t:pendencias' }],
        [{ text: '📜 Logs',     callback_data: 'hub:t:logs' }, { text: '🔗 Webhook', callback_data: 'hub:t:webhook' }],
        [{ text: '🔙 Painel',   callback_data: 'hub:main' }],
      ]);
    }

    // ── Ferramentas: itens individuais com animação
    if (data === 'hub:t:pm2') {
      const anim = await animateProgress(chatId, '⚡ Coletando status PM2');
      const res  = await getPM2Status();
      return anim.done(res, [[{ text: '🔙 Ferramentas', callback_data: 'hub:tools' }]]);
    }
    if (data === 'hub:t:diag') {
      const anim = await animateProgress(chatId, '🩺 Diagnóstico VPS');
      await anim.step('💾 Lendo CPU e memória...');
      const res  = await getDiagVPS();
      return anim.done(res, [[{ text: '🔙 Ferramentas', callback_data: 'hub:tools' }]]);
    }
    if (data === 'hub:t:pendencias') {
      const anim = await animateProgress(chatId, '📝 Lendo pendências');
      const res  = await getPendencias();
      return anim.done(res, [[{ text: '🔙 Ferramentas', callback_data: 'hub:tools' }]]);
    }
    if (data === 'hub:t:logs') {
      const anim = await animateProgress(chatId, '📜 Lendo logs de erro');
      const res  = await getLogsErro();
      return anim.done(res, [[{ text: '🔙 Ferramentas', callback_data: 'hub:tools' }]]);
    }
    if (data === 'hub:t:webhook') {
      const anim = await animateProgress(chatId, '🔗 Consultando Telegram');
      const res  = await getWebhookInfo();
      return anim.done(res, [[{ text: '🔙 Ferramentas', callback_data: 'hub:tools' }]]);
    }

    // ── Cognição: menu
    if (data === 'hub:cog') {
      const sess = getSession(chatId);
      return edit(chatId, msgId, buildCognicaoText(sess.cogOverride), [
        ...Object.keys(COG_MODES).map(k => [{
          text: (sess.cogOverride === k ? '✅ ' : '') + COG_MODES[k].emoji + ' ' + COG_MODES[k].nome,
          callback_data: 'hub:cog:' + k,
        }]),
        [{ text: '⬜ Modo Padrão', callback_data: 'hub:cog:reset' }, { text: '🔙 Painel', callback_data: 'hub:main' }],
      ]);
    }

    // ── Cognição: seleção de modo
    if (data.startsWith('hub:cog:')) {
      const key  = data.slice(8);
      const sess = getSession(chatId);
      if (key === 'reset') {
        sess.cogOverride = null;
        const p = buildPanel(chatId);
        await edit(chatId, msgId, p.text, p.buttons);
        return send(chatId, '⬜ Modo cognitivo resetado para padrão do agente.');
      }
      if (!COG_MODES[key]) return;
      sess.cogOverride = key;
      const mode = COG_MODES[key];
      const p = buildPanel(chatId);
      await edit(chatId, msgId, p.text, p.buttons);
      return send(chatId,
        `${mode.emoji} <b>${mode.nome}</b> ativado.\n\n<i>${mode.desc}</i>\n\nPróximas respostas usarão este modo cognitivo.`,
      );
    }

    // ── Relatório Geral
    if (data === 'hub:relatorio') {
      return getRelatorioGeral(chatId);
    }

    // ── Panel skills / mode callbacks
    if (data.startsWith('panel:') && panel) {
      const result = await panel.handlePanelCallback(data.slice(6), tg, chatId, msgId);
      if (result) return edit(chatId, msgId, result.text, result.buttons);
    }
    if (data.startsWith('c:')) return handleAdminCommand(chatId, '/' + data.slice(2));
    if (data === 'm:auto')   { if (skillsOk) consciousness.enable();  return edit(chatId, msgId, '🧠 <b>AUTO ✅</b>', [[{ text: '🔙', callback_data: 'hub:main' }]]); }
    if (data === 'm:manual') { if (skillsOk) consciousness.disable(); return edit(chatId, msgId, '🎯 <b>MANUAL</b>',  [[{ text: '🔙', callback_data: 'hub:main' }]]); }
    return;
  }

  // ── Usuário comum
  if (!skillsOk) return;
  if (data.startsWith('panel:') && panel) {
    const result = await panel.handlePanelCallback(data.slice(6), tg, chatId, msgId);
    if (result) return edit(chatId, msgId, result.text, result.buttons);
  }
  if (data.startsWith('c:')) return handleUserCommand(chatId, '/' + data.slice(2));
  if (data === 'm:auto')   { consciousness.enable();  return edit(chatId, msgId, '🧠 AUTO ✅', [[{ text: '🔙', callback_data: 'c:start' }]]); }
  if (data === 'm:manual') { consciousness.disable(); return edit(chatId, msgId, '🎯 MANUAL',  [[{ text: '🔙', callback_data: 'c:start' }]]); }
}

// ── Handler de mensagens ───────────────────────────────────────────────────
async function handleMessage(msg) {
  if (shouldIgnore(msg)) return;

  const chatId  = msg.chat.id;
  const fromId  = msg.from?.id;
  const text    = msg.text || msg.caption || '';
  const isAdmin = ADMIN_ID && fromId === ADMIN_ID;

  // ── Foto recebida (vision) ──
  if (msg.photo) {
    if (!isAdmin) return; // non-admin: ignora foto silenciosamente
    const sess   = getSession(chatId);
    const ag     = AGENTS[sess.agent];
    const cog    = sess.cogOverride ? COG_MODES[sess.cogOverride] : null;
    const prompt = cog ? `${ag.prompt}\n\n---\n[MODO: ${cog.nome}]\n${cog.prompt}` : ag.prompt;
    await typing(chatId);
    const anim = await animateProgress(chatId, '📷 Analisando imagem via Vision');
    const imgData = await downloadTelegramPhoto(msg);
    if (!imgData) return anim.done('<code>❌ Não consegui baixar a imagem do Telegram.</code>', [[{ text: '🔙 Painel', callback_data: 'hub:main' }]]);
    const histEntry = { role: 'user', content: text ? `[IMAGEM + legenda: "${text}"]` : '[IMAGEM sem legenda]' };
    const response  = await callLLMWithVision(sess.history, prompt, imgData, text);
    sess.history.push(histEntry);
    sess.history.push({ role: 'assistant', content: response });
    const label = cog ? `📷 Vision · ${cog.emoji} ${cog.nome} · ${ag.emoji} ${ag.nome}` : `📷 Vision · ${ag.emoji} ${ag.nome}`;
    return anim.done(
      mdToHtml(response).slice(0, 3800) + `\n\n<i>${label}</i>`,
      [[{ text: '🏠 Painel', callback_data: 'hub:main' }, { text: '🧹 Limpar', callback_data: 'hub:clear' }]],
    );
  }

  // ── Tipo não suportado (áudio, vídeo, documento, figurinha...) ──
  if (!text) {
    if (isAdmin) return send(chatId, '⚠️ Tipo de mensagem não suportado.\n\n✅ Suportados: texto e fotos (com ou sem legenda).\n📝 Descreva em texto o que precisa.');
    return;
  }

  if (!ADMIN_ID) {
    console.log(`[Bot] mensagem de chatId=${chatId} — configure ADMIN_CHAT_ID=${chatId}`);
    if (text.startsWith('/start')) {
      return send(chatId,
        '👋 Olá! Sou o Hub CentralDark.\n\n' +
        'Para ativar o painel ADM, adicione em\n' +
        `<code>${path.join(SECRETS_DIR, 'telegram-alerts.env')}</code>:\n\n` +
        `<code>ADMIN_CHAT_ID=${chatId}</code>\n\n` +
        'Depois: <code>pm2 restart CentralDark-HubBot</code>',
      );
    }
    return;
  }

  if (isAdmin) {
    if (text.startsWith('/')) {
      // Atalho /terminal on|off direto pelo texto
      if (text === '/terminal on' || text === '/terminal') {
        const sess = getSession(chatId);
        sess.terminalMode = true;
        sess.history = [];
        return send(chatId, '🖥️ <b>Terminal Claude ATIVO.</b> Pode mandar.',
          [[{ text: '🔙 Painel', callback_data: 'hub:main' }, { text: '⬜ Desativar', callback_data: 'hub:terminal:off' }]]);
      }
      if (text === '/terminal off') {
        const sess = getSession(chatId);
        sess.terminalMode = false;
        return send(chatId, '🖥️ Terminal desativado. Modo agente normal.');
      }
      const h = await handleAdminCommand(chatId, text);
      if (h === null) return runSkill(chatId, text, null);
      return;
    }
    const sess = getSession(chatId);
    const ag   = AGENTS[sess.agent];

    // ── Modo Terminal Claude — usa system prompt especializado do CentralDark ──
    if (sess.terminalMode) {
      let terminalSkill;
      try { terminalSkill = require('./skills/externas/claude-terminal.cjs'); } catch (_) {}
      const terminalPrompt = terminalSkill ? terminalSkill.buildSystemPrompt() : ag.prompt;
      sess.history.push({ role: 'user', content: text });
      await typing(chatId);
      const response = await callLLMWithTools(sess.history, terminalPrompt);
      sess.history.push({ role: 'assistant', content: response });
      resetInactivityTimer(chatId);
      const htmlResp = mdToHtml(response);
      const chunks = [];
      for (let i = 0; i < htmlResp.length; i += 3800) chunks.push(htmlResp.slice(i, i + 3800));
      for (let i = 0; i < chunks.length; i++) {
        const isLast = i === chunks.length - 1;
        await send(chatId, chunks[i],
          isLast ? [[
            { text: '🏠 Painel', callback_data: 'hub:main' },
            { text: '🧹 Limpar', callback_data: 'hub:clear' },
            { text: '⬜ Sair do Terminal', callback_data: 'hub:terminal:off' },
          ]] : null,
        );
      }
      return;
    }

    // Injeta modo cognitivo quando ativo
    const cog          = sess.cogOverride ? COG_MODES[sess.cogOverride] : null;
    const systemPrompt = cog
      ? `${ag.prompt}\n\n---\n[MODO COGNITIVO ATIVO: ${cog.nome}]\n${cog.prompt}`
      : ag.prompt;

    sess.history.push({ role: 'user', content: text });
    await typing(chatId);

    let skillContext = '';
    if (skillsOk) {
      try {
        const intent = await consciousness.think(text);

        // Mensagem copiada — perguntar ao usuário o que fazer
        if (intent?.type === 'clarify') {
          await send(chatId, intent.message, null);
          return;
        }

        // Skill executada com sucesso — responder direto e adicionar contexto
        if (intent?.type === 'automatic' && intent.skill && intent.response?.ok) {
          const r = intent.response.result || intent.response || {};
          const snippet = r.note || r.topic || r.message || '';
          if (snippet) skillContext = `\n\n[Contexto de skill "${intent.skill}": ${String(snippet).slice(0, 300)}]`;

          // Se foi obsidian-writer, confirmar pro usuário antes de chamar o LLM
          if (intent.skill === 'obsidian-writer' && r.message) {
            await send(chatId, `✅ <b>Gravado no cérebro!</b>\n\n<pre>${r.message}</pre>\n\n📲 Aparece no Obsidian em ≤10 min.`, null);
            return;
          }
        }
      } catch (_) {}
    }

    const finalPrompt = skillContext ? systemPrompt + skillContext : systemPrompt;
    const response = await callLLMWithTools(sess.history, finalPrompt);
    sess.history.push({ role: 'assistant', content: response });
    resetInactivityTimer(chatId);
    const progress = await animateProgress(chatId, '🤖 Processando modelo');

    const htmlResponse = mdToHtml(response);
    const chunks = [];
    for (let i = 0; i < htmlResponse.length; i += 3800) chunks.push(htmlResponse.slice(i, i + 3800));
    for (let i = 0; i < chunks.length; i++) {
      const isLast = i === chunks.length - 1;
      const label  = cog
        ? `${cog.emoji} ${cog.nome} · ${ag.emoji} ${ag.nome}`
        : `${ag.emoji} ${ag.nome}`;
      const buttons = isLast ? [[
            { text: '🏠 Painel', callback_data: 'hub:main' },
            { text: '🧹 Limpar', callback_data: 'hub:clear' },
            { text: '📋 Pendências', callback_data: 'c:pendencias' },
          ]] : null;
      const rendered = chunks[i] + (isLast ? `\n\n<i>${label}</i>` : '');
      if (i === 0) await progress.done(rendered, buttons);
      else await send(chatId, rendered, buttons);
    }
  } else {
    // ── Não-admin: BLOQUEIO TOTAL com escracho ─────────────────────────────
    const RESPOSTAS_INTRUSO = [
      '🖕 Oi não, tchau.\n\n<i>Área restrita. Só o dono tem acesso aqui.</i>',
      '😂 Que coragem, hein? Acha que vai ter acesso aqui?\n\n<b>Spoiler:</b> não vai.',
      '🤣 Minha nossa, olha quem tentou... Filho, vai embora.\n\n<i>Esse bot é particular.</i>',
      '👁️ Registrei sua tentativa. Boa sorte.\n\n<code>403 Forbidden — Intruso detectado.</code>',
      '😏 Ahh que fofo, achou que ia funcionar? Não.\n\n<i>Só o administrador tem acesso.</i>',
      '🚫 Acesso negado. E não adianta insistir.\n\n<i>Quanto mais você tenta, mais eu rio.</i>',
      '😂 Tentou. Não deu. Nunca vai dar.\n\n<b>Aqui só entra quem o dono deixa entrar.</b>',
    ];
    const msg = RESPOSTAS_INTRUSO[Math.floor(Math.random() * RESPOSTAS_INTRUSO.length)];
    console.log(`[Bot] 🚫 Acesso negado para chatId=${chatId} (${fromId}) — "${text.slice(0, 40)}"`);
    return send(chatId, msg, null);
  }
}

// ── Processador central de update ──────────────────────────────────────────
async function processUpdate(u) {
  if (u.callback_query) await handleCallback(u.callback_query);
  else if (u.message) await handleMessage(u.message);
}

// ── MODO POLLING ───────────────────────────────────────────────────────────
let _running = true;
let _offset  = 0;
let _lastTelegramOkAt = null;
let _lastTelegramError = null;
let _botUsername = null;

function telegramHealthPayload(mode = 'api-direta') {
  const now = Date.now();
  const ageMs = _lastTelegramOkAt ? Math.max(0, now - _lastTelegramOkAt) : null;
  const fresh = ageMs !== null && ageMs < 90_000;
  return {
    ok: fresh,
    mode,
    transport: TELEGRAM_TRANSPORT,
    apiBase: TG_API,
    bot: _botUsername ? `@${_botUsername}` : 'UNKNOWN',
    lastTelegramOkAt: _lastTelegramOkAt ? new Date(_lastTelegramOkAt).toISOString() : null,
    lastTelegramOkAgeMs: ageMs,
    lastErrorPresent: Boolean(_lastTelegramError),
  };
}

function startPollingHealthServer() {
  return new Promise((resolve, reject) => {
    const maxOffset = 5;

    const tryListen = (port, offset = 0) => {
      const server = http.createServer((req, res) => {
        if (req.method === 'GET' && req.url === '/bot/health') {
          const body = { ...telegramHealthPayload('api-direta'), healthPort: port };
          res.writeHead(body.ok ? 200 : 503, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify(body));
          return;
        }
        res.writeHead(404).end('Not found');
      });

      server.once('error', (err) => {
        if (err?.code === 'EADDRINUSE' && offset < maxOffset) {
          const nextPort = HEALTH_PORT + offset + 1;
          console.warn(`[Bot] ⚠️  Porta health ${port} ocupada; tentando ${nextPort}`);
          return tryListen(nextPort, offset + 1);
        }
        reject(err);
      });

      server.listen(port, '127.0.0.1', () => resolve({ server, port }));
    };

    tryListen(HEALTH_PORT);
  });
}

async function pollingLoop() {
  while (_running) {
    try {
      const updates = await tg('getUpdates', {
        offset: _offset, timeout: 30,
        allowed_updates: ['message', 'callback_query'],
      });
      _lastTelegramOkAt = Date.now();
      _lastTelegramError = null;
      if (updates?.length) {
        for (const u of updates) {
          _offset = u.update_id + 1;
          try { await processUpdate(u); }
          catch (e) { console.error('[Poll] update error:', e.message); }
        }
      }
    } catch (e) {
      _lastTelegramError = String(e?.message || e || 'poll_error');
      console.error('[Poll] error:', e.message);
      await new Promise(r => setTimeout(r, 5000));
    }
  }
}

// ── MAIN ───────────────────────────────────────────────────────────────────
async function main() {
  await tg('deleteWebhook', { drop_pending_updates: false });

  const me = await tg('getMe');
  if (!me) {
    console.error('[Bot] ❌ Falha ao conectar. Verifique o token.');
    process.exit(1);
  }

  _lastTelegramOkAt = Date.now();
  _lastTelegramError = null;
  _botUsername = me.username || null;
  console.log(`🔮 @${me.username} online — CentralDark Hub Unificado v2 (Cockpit)`);
  if (ADMIN_ID) console.log(`[Bot] ✅ Admin reconhecido: ${ADMIN_ID}`);
  else          console.warn('[Bot] ⚠️  ADMIN_CHAT_ID não definido. Envie /start para descobrir seu chat_id.');

  if (skillsOk && memory) {
    try {
      const saved = memory.getAll().filter(r => r.type === 'session');
      if (saved.length) {
        const latest = {};
        for (const r of saved) {
          if (!latest[r.chatId] || r.timestamp > latest[r.chatId].timestamp) latest[r.chatId] = r;
        }
        let restored = 0;
        for (const [cid, snap] of Object.entries(latest)) {
          const numId = Number(cid);
          if (!numId) continue;
          const sess = getSession(numId);
          if (snap.agent && AGENTS[snap.agent]) sess.agent = snap.agent;
          if (snap.cogMode && COG_MODES[snap.cogMode]) sess.cogOverride = snap.cogMode;
          restored++;
        }
        if (restored) console.log(`[Bot] 🧠 ${restored} sessão(ões) restaurada(s) da memória persistente.`);
      }
    } catch (e) {
      console.warn('[Bot] ⚠️  Falha ao restaurar sessões:', e.message);
    }
  }

  console.log('[Bot] 🔄 Transporte canônico: Telegram Bot API oficial via long polling direto');
  _botMode = 'api-direta';
  console.log('[Bot] ✅ BOT_API_DIRECT_LONG_POLLING ativo');
  if (LOCAL_AI_ENABLED) {
    try {
      const model = await resolveLocalAiModel({ baseUrl: LOCAL_AI_BASE });
      console.log(`[Bot] ✅ BOT_USE_LOCAL_AI=1 ativo — bridge ${LOCAL_AI_BASE}; modelo atual ${model}`);
    } catch (error) {
      const failure = classifyLocalAiFailure(error);
      console.warn(`[Bot] ⚠️ Local AI indisponível no início do processo (${failure.code}); mensagens permanecerão fail-closed`);
    }
  }
  let pollingHealth = null;
  try {
    pollingHealth = await startPollingHealthServer();
    console.log(`[Bot] 🩺 Health polling ativo — porta ${pollingHealth.port}`);
  } catch (e) {
    console.warn(`[Bot] ⚠️  Health polling indisponível (${e.message})`);
  }
  const shutdownPolling = () => {
    _running = false;
    if (pollingHealth?.server) pollingHealth.server.close();
  };
  process.on('SIGTERM', shutdownPolling);
  process.on('SIGINT', shutdownPolling);
  await pollingLoop();
}

if (require.main === module) main();

module.exports = { processUpdate };
