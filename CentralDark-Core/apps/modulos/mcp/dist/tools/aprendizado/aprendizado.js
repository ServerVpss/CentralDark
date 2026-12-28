// CentralDark: handlers de memória/pendências devem manter repo oficial e espelho passivo. Sem mudança de runtime.
// Tools de APRENDIZADO CONTÍNUO.
// O MCP CentralDark age como "professor" — qualquer IA conectada
// pode puxar de uma vez só TODA a memória/aprendizado vivo do projeto
// (consciência, regras, pendências, memória operacional, sync, snapshot da VPS,
// aprendizados anotados) e registrar novos aprendizados pra próxima IA herdar.
//
// Tudo passa pelo sanitizer antes de gravar (sem segredos, sem IP).
import { z } from "zod";
import * as gh from "../github/github.js";
import { sanitizeFields } from "../../lib/sanitize.js";
function textBlock(text) {
    return { content: [{ type: "text", text }] };
}
const READ_ANNOT = {
    readOnlyHint: true,
    destructiveHint: false,
    idempotentHint: true,
    openWorldHint: true,
};
const WRITE_ANNOT = {
    readOnlyHint: false,
    destructiveHint: false,
    idempotentHint: false,
    openWorldHint: true,
};
const CO_AUTHOR = "SegredoDev <segredounlock@users.noreply.github.com>";
const APRENDIZADOS_PATH = "docs/CONSCIENCIA/APRENDIZADOS.md";
const OFFICIAL_OWNER = "ServerVpss";
const OFFICIAL_REPO = "CentralDark";
const PASSIVE_MIRROR_OWNER = "segredounlock";
const PASSIVE_MIRROR_REPO = "clone-deck";
function repoAlvoOficial() {
    return { owner: OFFICIAL_OWNER, repo: OFFICIAL_REPO };
}
function bloquearEspelhoPassivo(owner, repo) {
    if (owner === PASSIVE_MIRROR_OWNER && repo === PASSIVE_MIRROR_REPO) {
        throw new Error("Operação bloqueada: segredounlock/clone-deck é espelho passivo. Use ServerVpss/CentralDark como repositório oficial.");
    }
}
async function lerArquivo(token, path) {
    try {
        const file = await gh.getFileContent(token, repoAlvoOficial().owner, repoAlvoOficial().repo, path);
        if (typeof file === "string")
            return file;
        const f = file;
        if (f.decoded)
            return f.decoded;
        if (f.content)
            return Buffer.from(f.content, "base64").toString("utf-8");
        return "";
    }
    catch (error) {
        // Falha de leitura não significa arquivo vazio: impedir sobrescrita do histórico.
        throw new Error(`Falha ao ler ${path} no GitHub; gravação bloqueada para preservar aprendizados`, { cause: error });
    }
}
async function escreverArquivo(token, path, conteudo, mensagem) {
    const result = await gh.createOrUpdateFile(token, repoAlvoOficial().owner, repoAlvoOficial().repo, {
        path,
        content: conteudo,
        message: mensagem,
        coAuthor: CO_AUTHOR,
    });
    const r = result;
    return { sha: r?.commit?.sha ?? null, url: r?.commit?.html_url ?? null };
}
function dataBR() {
    return new Intl.DateTimeFormat("sv-SE", {
        timeZone: "America/Sao_Paulo",
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
    }).format(new Date());
}
// Lista oficial e ordenada de fontes vivas.
// Editar aqui = todas as IAs conectadas passam a herdar a fonte nova.
const FONTES_APRENDIZADO = [
    { path: "CentralDark-Core/CENTRALDARK_AI_BOOT.yaml", titulo: "Lei do Ciclo Completo e observabilidade obrigatória" },
    { path: "CentralDark-Core/LEIA-ME-IA.md", titulo: "Porta de entrada canônica (LEIA)" },
    { path: "CentralDark-Core/.agents/skills/centraldark-operational-method/SKILL.md", titulo: "Skill-Mãe: observabilidade obrigatória e faxina após o teste" },
    { path: "CentralDark-Core/docs/CONSCIENCIA/04-MCP-E-CONECTORES/BOAS-PRATICAS-MCP.md", titulo: "Boas Práticas do MCP" },
    { path: "CentralDark-Core/docs/BRAIN/03-DOCUMENTACAO/02-BIBLIOTECA/Boas-praticas-para-pastas-e-arquivos-digitais.pdf", titulo: "Manual do TCU: organização de pastas e arquivos digitais" },
    { path: "CentralDark-Core/docs/CONSCIENCIA/CONSCIENCIA.md", titulo: "Consciência mestra" },
    { path: "CentralDark-Core/docs/PENDENCIAS.md", titulo: "Setor único de pendências" },
    { path: "CentralDark-Core/docs/INSTALADOR/README.md", titulo: "Índice do instalador" },
    { path: "CentralDark-Core/docs/SYNC_REPOS.md", titulo: "Fluxo oficial de sync entre repos" },
    { path: "CentralDark-Core/docs/CONSCIENCIA/09-ESTADO-ATUAL.md", titulo: "Snapshot atual da VPS (auto a cada 6h)" },
    { path: "CentralDark-Core/docs/CONSCIENCIA/10-FALLBACK-LOVABLE.md", titulo: "Fallback Lovable↔GitHub" },
    { path: "CentralDark-Core/docs/CONSCIENCIA/02-PERMISSOES.md", titulo: "Permissões e proibições" },
    { path: "CentralDark-Core/docs/CONSCIENCIA/05-SSH-VPS.md", titulo: "SSH na VPS (regra inviolável)" },
    { path: "CentralDark-Core/docs/CONSCIENCIA/APRENDIZADOS.md", titulo: "Aprendizados anotados pelas IAs (histórico vivo)" },
];
export const aprendizadoTools = [
    {
        name: "kit_boas_vindas",
        description: "PROFESSOR — chame isso primeiro ao conectar. Retorna apenas TL;DR e indice de caminhos vivos, sem despejar documentos inteiros. Use read_file/github_read/search_files para carregar so o trecho necessario.",
        annotations: { ...READ_ANNOT, title: "Kit de boas-vindas (professor)" },
        inputSchema: z.object({}),
        handler: async (_input, _ctx) => {
            const partes = [];
            partes.push(`# Kit de boas-vindas — MCP CentralDark`);
            partes.push(``);
            partes.push(`TL;DR: voce conectou no MCP operacional do CentralDark. Comece read-only, carregue contexto sob demanda, nunca abra secrets/sessoes, e use confirmacao humana para acoes sensiveis.`);
            partes.push(``);
            partes.push(`Gerado em ${dataBR()} (America/Sao_Paulo). Este kit e lazy-loading: ele NAO retorna documentos inteiros.`);
            partes.push(``);
            partes.push(`## Regras rapidas`);
            partes.push(``);
            partes.push(`- Leia somente o necessario: use \`read_file\` com \`maxLines\`, \`tailLines\` ou \`maxBytes\`.`);
            partes.push(`- Para procurar contexto, use \`search_files\` antes de abrir arquivos grandes.`);
            partes.push(`- Para continuidade entre conversas, use \`personal_context_search\`; não peça ao SEGREDO/CHEFE o que a memória consegue recuperar.`);
            partes.push(`- Para GitHub, use \`github_read\`, \`github_commit\` e \`github_dispatch\` quando tiver permissao.`);
            partes.push(`- Para shell, use \`execute_command\`; ele respeita \`MCP_ALLOW_VPS_COMMANDS\`, timeout e truncamento.`);
            partes.push(`- Nao abrir .env, secrets, tokens, sessoes, bancos locais, chaves ou credenciais.`);
            partes.push(``);
            partes.push("## Boas práticas obrigatórias antes de editar");
            partes.push("- **Trabalhe por setor.** Leia o BOOT, a seção pertinente da Skill-Mãe e o owner. Localize arquivos e dependências com busca, índice e leitura por caminho. Não baixe nem clone o projeto inteiro por padrão. Se precisar isolar, copie apenas os arquivos do setor alterado e as dependências indispensáveis. Amplie somente com motivo registrado.");
            partes.push("- **Organize pelo owner.** Reuse a hierarquia existente por setor, assunto e função; dê nomes estáveis aos arquivos e guarde recibos no local canônico. Consulte o manual do TCU para organização. Não duplique pastas, Skills, coletores ou fontes da verdade.");
            partes.push("- **Comprove o ciclo completo.** No alvo autorizado, prove o efeito esperado e uma falha controlada quando aplicável. Cruze o log seguro com uma leitura independente do efeito e registre revisão, alvo, resultado e limites no recibo. Teste isolado, commit e deploy não provam execução no alvo. Sem prova, não marque CONCLUIDO ou FIXED_POINT.");
            partes.push("- **Toda ferramenta nova, integração ou mudança de fluxo exige log seguro.** Registre etapa, estado e código estável; separe solicitação, aguardando, sucesso verificado e falha. Não registre senhas, tokens, códigos de pareamento ou payloads brutos.");
            partes.push("- **Erros em duas camadas.** Para o cliente, PT-BR simples, próxima ação segura e referência copiável. No log do app e do servidor, use a mesma referência e capture causa, arquivo, linha e stack sanitizado na origem quando disponíveis. Não presuma a causa nem exponha códigos internos ao cliente. Se o efeito for incerto, verifique antes de repetir.");
            partes.push("- **Faça a faxina após o teste.** Registre a prova antes da limpeza; confira caminho, dono e uso. Remova somente temporários autorizados da tarefa, preserve os arquivos do usuário, o trabalho alheio e a evidência necessária. Confira o estado depois, mesmo se o teste falhar; sem temporários, registre SEM_TEMPORARIOS.");
            partes.push(``);
            partes.push(`## Indice de caminhos vivos`);
            partes.push(``);
            FONTES_APRENDIZADO.forEach((fonte, index) => {
                partes.push(`${index + 1}. \`${fonte.path}\` — ${fonte.titulo}`);
            });
            partes.push(``);
            partes.push("Fonte histórica conexao-ia/MEMORIA_OPERACIONAL_IA.md: indisponível na MAIN; não usar como fonte vigente.");
            partes.push(`## Proximas chamadas recomendadas`);
            partes.push(``);
            partes.push("Primeiro leia BOOT, depois LEIA, no mesmo ref canônico main; confirme SHA. O kit é apenas índice.");
            partes.push(`- \`github_read\` com \`path="CentralDark-Core/docs/PENDENCIAS.md"\` para pendencias oficiais.`);
            partes.push(`- \`github_read\` com \`path="CentralDark-Core/docs/CONSCIENCIA/APRENDIZADOS.md"\` para memoria operacional.`);
            partes.push(`- \`personal_context_search\` com consulta autossuficiente quando a resposta depender de sessão anterior.`);
            partes.push(`- \`search_files\` com \`query\` especifica antes de abrir logs ou arvores grandes.`);
            partes.push(`- \`read_file\` com \`tailLines=500\` para logs grandes.`);
            return textBlock(partes.join("\n"));
        },
    },
    {
        name: "puxar_aprendizados",
        description: "Versão enxuta do kit de boas-vindas: lista as fontes vivas de aprendizado e devolve só as escolhidas. Use no meio de uma conversa pra revalidar contexto sem repuxar tudo. Sem 'fontes', retorna só o índice + o arquivo de APRENDIZADOS.md acumulado.",
        annotations: { ...READ_ANNOT, title: "Puxar aprendizados (seletivo)" },
        inputSchema: z.object({
            fontes: z
                .string()
                .optional()
                .describe("Caminhos separados por vírgula. Vazio = só índice + APRENDIZADOS.md. Use 'tudo' pra equivalente do kit_boas_vindas."),
        }),
        handler: async (input, ctx) => {
            const pedido = (input.fontes ?? "").trim();
            const indice = [
                `# 📚 Fontes vivas de aprendizado`,
                ``,
                `Gerado em ${dataBR()}. Para puxar uma, chame \`puxar_aprendizados\` com \`fontes\` = caminho (ou \`tudo\`).`,
                ``,
                ...FONTES_APRENDIZADO.map((f) => `- \`${f.path}\` — ${f.titulo}`),
                ``,
            ].join("\n");
            let alvos = [];
            if (!pedido) {
                const apr = FONTES_APRENDIZADO.find((f) => f.path === "CentralDark-Core/docs/CONSCIENCIA/APRENDIZADOS.md");
                if (apr)
                    alvos = [apr];
            }
            else if (pedido.toLowerCase() === "tudo") {
                alvos = FONTES_APRENDIZADO;
            }
            else {
                const pedidos = pedido.split(",").map((s) => s.trim()).filter(Boolean);
                alvos = FONTES_APRENDIZADO.filter((f) => pedidos.includes(f.path));
                if (alvos.length === 0) {
                    // fallback: tenta ler os paths crus mesmo que não estejam no catálogo
                    alvos = pedidos.map((p) => ({ path: p, titulo: p }));
                }
            }
            const partes = [indice];
            for (const fonte of alvos) {
                const conteudo = await lerArquivo(ctx.token, fonte.path);
                partes.push(`---`, ``, `## 📄 ${fonte.titulo}`, `*Fonte:* \`${fonte.path}\``, ``);
                partes.push(conteudo.trim() || "_(arquivo vazio ou inexistente)_");
                partes.push(``);
            }
            return textBlock(partes.join("\n"));
        },
    },
    {
        name: "registrar_aprendizado",
        description: "Anota um aprendizado novo em `docs/CONSCIENCIA/APRENDIZADOS.md` pra próxima IA conectada herdar. Use sempre que descobrir um erro+correção, um atalho que funcionou, uma regra nova validada, ou uma armadilha pra evitar. O servidor sanitiza credenciais, IPs e caminhos sensíveis antes de gravar.",
        annotations: { ...WRITE_ANNOT, title: "Registrar novo aprendizado" },
        inputSchema: z.object({
            titulo: z.string().min(3).describe("Título curto em PT-BR"),
            contexto: z.string().min(3).describe("O que estava acontecendo / problema"),
            aprendizado: z.string().min(3).describe("Conclusão / regra prática que ficou"),
            categoria: z
                .enum(["erro-correcao", "atalho", "regra", "armadilha", "outro"])
                .optional()
                .describe("Tipo de aprendizado"),
        }),
        handler: async (rawInput, ctx) => {
            const limpo = sanitizeFields({
                titulo: rawInput.titulo,
                contexto: rawInput.contexto,
                aprendizado: rawInput.aprendizado,
            });
            const categoria = rawInput.categoria ?? "outro";
            const atual = await lerArquivo(ctx.token, APRENDIZADOS_PATH);
            const base = atual.trim() ||
                [
                    `# 🧠 Aprendizados acumulados das IAs conectadas`,
                    ``,
                    `Histórico vivo — cada item é uma lição aprendida por alguma IA conectada no MCP CentralDark.`,
                    `A IA seguinte herda automaticamente via \`kit_boas_vindas\` / \`puxar_aprendizados\`.`,
                    ``,
                    `---`,
                    ``,
                ].join("\n");
            const numeros = [...base.matchAll(/^###\s+(\d+)\./gm)].map((m) => parseInt(m[1], 10));
            const proximo = numeros.length ? Math.max(...numeros) + 1 : 1;
            const bloco = [
                ``,
                `### ${proximo}. ${limpo.titulo}`,
                `- **Categoria:** ${categoria}`,
                `- **Data:** ${dataBR()}`,
                `- **Contexto:** ${limpo.contexto}`,
                `- **Aprendizado:** ${limpo.aprendizado}`,
                ``,
            ].join("\n");
            const novoConteudo = base.trimEnd() + "\n" + bloco;
            const r = await escreverArquivo(ctx.token, APRENDIZADOS_PATH, novoConteudo, `aprendizado(#${proximo}): ${limpo.titulo}`);
            return textBlock(JSON.stringify({ ok: true, numero: proximo, categoria, commit: r, arquivo: APRENDIZADOS_PATH }, null, 2));
        },
    },
];
//# sourceMappingURL=aprendizado.js.map
//# sourceMappingURL=aprendizado.js.map