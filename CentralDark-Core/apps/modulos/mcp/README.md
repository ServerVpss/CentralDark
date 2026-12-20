# 🔌 MCP CentralDark — o "cardápio" de ferramentas das IAs

> **Em 1 frase:** este é o servidor que permite qualquer IA (Claude, Grok, ChatGPT, Gemini)
> usar as ferramentas da CentralDark — mexer no GitHub, na VPS, ler a consciência, lembrar do
> seu jeito — tudo de forma segura e com login.

🔒 **PASTA TRANCADA** — consolidada e testada (30/06/2026). Outra IA só mexe aqui com
autorização **"PERMITO SEGREDO"** (ver `CLAUDE.md` Seção 9).

---

## O básico (pra quem não é técnico)

- **Onde roda:** na VPS, processo PM2 `CentralDark-MCP`, porta interna `9100`.
- **Endereço público:** `https://mcp.centralldark.com` (precisa de login OAuth).
- **Quantas ferramentas:** **102** (96 originais + 4 cognitivas + 2 Gemini).
- **Versão:** 0.4.0.

Pra ligar/reiniciar/ver:
```bash
pm2 restart CentralDark-MCP      # reinicia
curl http://localhost:9100/health   # mostra se está no ar + nº de tools
pm2 logs CentralDark-MCP         # vê os logs
```

---

## 🗂️ As 102 ferramentas, por categoria

| Categoria | Qtd | Pra que serve |
|-----------|----:|---------------|
| 🐙 GitHub | ~37 | Ler/escrever/administrar repositório, issues, PRs, workflows |
| 🖥️ VPS | ~10 | Ler/escrever arquivos, rodar comandos seguros, PM2 (com trava) |
| 🧠 Consciência | 7 | Ler/atualizar as regras e o estado do projeto |
| 📋 Pendências | 3 | Abrir, fechar e listar tarefas |
| 💡 Aprendizado | 3 | Registrar e puxar aprendizados |
| ⚡ Skills | 4 | Instalar/listar/atualizar skills |
| 🗄️ Supabase | 4 | Consultar banco, schema, migrations |
| 🚀 Deploy | 1–2 | Status de deploy |
| 📡 Integrações | 13 | Notion, Linear, Sentry |
| 🌐 Elite Gateway | 3 | Falar com os modelos via proxy próprio (claude.ap7.site) |
| 📊 Painel/Admin | ~9 | Atualizar painel, admin e diagnóstico do próprio MCP |
| 🧩 Outras | 2 | Code reviewer, ferramenta de teste do Pivete |
| **🧠 Cognitivas** | **4** | **Lembranças + governança cognitiva — ver abaixo** |
| **🤖 Gemini** | **2** | **leitura rápida via API do Google Gemini (cérebro auxiliar)** |

### 🧠 As 4 ferramentas cognitivas (governança + memória cruzada)

| Ferramenta | O que faz |
|------------|-----------|
| `consultar_memoria_reserva` | Lê as **Lembranças** do Pivete (padrão de pensamento, por eixo de tempo) |
| `consolidar_pensamento` | Grava uma lembrança nova (validade de 30 dias) |
| `injetar_consciencia_centraldark` | Entrega as regras de conduta (zero enrolação, pragmatismo, foco) |
| `analise_de_estado_cognitivo` | Lê as últimas lembranças e diz o foco atual do Pivete |

> As Lembranças vivem em [`docs/CONSCIENCIA/LEMBRANCAS/`](../../../docs/CONSCIENCIA/LEMBRANCAS/).
> Detalhes técnicos em [`docs/`](docs/).

---

## 📁 Estrutura da pasta

```
apps/modulos/mcp/
├── README.md          ← você está aqui (mapa leigo)
├── package.json       ← dependências e scripts
├── tsconfig.json      ← config TypeScript
├── .gitignore         ← versiona o dist/, esconde .env e lixo
├── .env               ← segredos (NUNCA versionado)
├── docs/              ← documentação técnica (arquitetura + tools cognitivas)
└── dist/              ← CÓDIGO VIVO (o que roda hoje) — versionado no Git
    ├── index.js           entrypoint (servidor Express, rotas, OAuth)
    ├── mcp-server.js      protocolo MCP, registro de tools
    ├── oauth.js           login OAuth 2.1 + ponte GitHub
    ├── sessions.js        sessões e tokens
    ├── config.js          configuração via .env
    ├── audit-logger.js    log auditado de cada chamada
    └── tools/             as 102 ferramentas, por domínio
        ├── github/  vps/  consciencia/  pendencias/  aprendizado/
        ├── skills/  supabase/  deploy/  elite/  painel/  core/
        ├── cognitivo/     ← as 4 tools cognitivas (Lembranças)
        └── gemini/        ← as 2 tools do Gemini (cérebro auxiliar)
```

> **Nota técnica importante:** hoje o código vive no `dist/` (JavaScript compilado), que é a
> única cópia. A fonte TypeScript (`src/`) será reconstruída numa etapa futura. Por isso o
> `dist/` é versionado no Git — ver [`docs/ARQUITETURA.md`](docs/ARQUITETURA.md).

## Retorno de chamadas do dispositivo

`@code_ref`: `src/tools/casa/casa-private.js` · `@last_updated`: 2026-12-18T20:22:19Z

`centraldark_device_call` aguarda por tempo limitado o resultado da chamada
enfileirada, filtrando a leitura por chamada, conta e dispositivo. Um retorno
`pending` não significa execução concluída. Por segurança, enquanto não houver
proteção administrativa comprovada para ferramentas mutantes, esta rota aceita
somente `list_processes`. O fluxo HTTP autenticado e o retorno ao ChatGPT ainda
precisam de prova no ambiente publicado.

Atualização `@code_ref` `src/tools/casa/casa-private.js` · `@last_updated`
2026-12-19T20:43:42Z: chamadas `start_process` recebem diagnóstico específico,
mantendo o mesmo estado de bloqueio e sem enfileirar nem ecoar argumentos.
O diagnóstico não autoriza execução nem retira o Notepad da quarentena.

Atualização `@code_ref` `src/tools/casa/casa-private.js` · `@last_updated`
2026-12-18T20:46:49Z: o ID do registro de pareamento online é resolvido para
o ID da fila pela mesma conta e nome, somente quando ambos os lados são únicos.
O ID direto da fila continua aceito com conferência de propriedade. Registros
offline ou ambíguos não são resolvidos por nome.

Atualização `@code_ref` `src/tools/casa/casa-private.js` · `@last_updated`
2026-12-18T20:52:20Z: `centraldark_device_call_result` consulta uma chamada
existente por `call_id` e conta autenticada, sem criar outra chamada ou
reexecutar a ferramenta. Estados `pending` e `executing` permanecem distintos.

Atualização `@code_ref` `src/tools/casa/casa-private.js` · `@last_updated`
2026-12-18T21:16:02Z: `centraldark_device_start_notepad` é candidato restrito
ao dispatcher administrativo existente. Exige conta proprietária, dispositivo
online e opt-in anunciado no heartbeat. Permanece em revisão no manifesto:
sem os gates e a compensação reais, não pode ser executado.

## Reconciliação do Gateway — 2026-12-19

`@code_ref` `dist/`, `tests/account-oauth.test.mjs`,
`tests/admin-guard-core.test.mjs`, `tests/mcp-readonly-dispatch.test.mjs`,
`tests/pairing-consent-flow.test.mjs` · `@last_updated` 2026-12-19T00:23:55Z:
o build recompila o `dist` a partir do `src` na revisão base `1e38f052`.
As fixtures de teste acompanham a origem Supabase atual, a verificação de
conta no pareamento e as contagens atuais do manifesto. O teste administrativo
também exige que `centraldark_device_start_notepad` permaneça em quarentena;
nenhuma aprovação foi alterada. Testes locais de OAuth, auditoria, catálogo,
pareamento e dispatcher não demonstram deploy ou chamada autenticada real.

Atualização `@code_ref` `src/tools/deploy/centraldark-capabilities.js`,
`scripts/vps/main-pinned-microdeploy.sh` · `@last_updated` 2026-12-19T00:45:16Z:
o candidato de executor admite um conjunto fechado de 40 entradas vinculado ao
SHA `729fdcf02e1fbdb5e931ef436e2eb7bc92fc4e54`, além dos conjuntos estreitos
anteriores. Dezesseis fontes são verificadas sem cópia; três fontes e o dist
formam o conjunto de promoção. O build é comparado ao commit fixado. O código
não remove confirmação, auditoria ou rollback; a integração e o deploy precisam
de teste na bancada e de rota autenticada.
O entrypoint foi exercitado com comandos simulados: falha na oitava cópia
restaurou 24 alvos por hash, preservando 16 fontes, e binding incorreto foi
recusado antes de copiar. Não é prova de Docker real nem de autorização no
serviço. A ferramenta de microdeploy continua em quarentena no manifesto.
