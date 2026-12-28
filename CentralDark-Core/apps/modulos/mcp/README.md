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


## Gateway Integral — acompanhamento Jarvis pelo mesmo MC-ADMIN (2026-12-27)

`@code_ref` `src/tools/core/hermes_delegar_tarefa.js`,
`dist/tools/core/hermes_delegar_tarefa.js`, `manifesto-destrutivas.json`;
`@last_updated` 2026-12-27T21:02:49Z.

Pelo dispatcher existente `mcp_admin_call`, chamar `hermes_delegar_tarefa`
com `input: {"acao":"status_jarvis"}`. A conexão administrativa já
autenticada continua a mesma: nenhuma ferramenta, provedor ou pareamento
adicional. O serviço usa exclusivamente a chave própria do perfil Jarvis
pelo arquivo privado fixo indicado em
`CENTRALDARK_HERMES_JARVIS_API_KEY_FILE`. Não aceita chave, URL ou perfil do
cliente, nem usa a chave default como fallback.

O retorno confirma a leitura de capacidades e de metadados do Bot Chat
canônico (título exato, fonte local, único, não arquivado; confirmação no
detalhe). Não entrega ID bruto, conteúdo da conversa ou credencial. Contagem
de mensagens não é prova de RUN ativo. O estado nativo
`waiting_for_approval` pode ser observado pelo recibo existente; ele não
constitui aprovação ou execução efetuada.

**Prova em produção:** MC-ADMIN e 12323 devolveram
`HERMES_NATIVE_JARVIS_AUTH_READ_VERIFIED`, profile jarvis, HTTP 200,
canonicalFound true, messageCount 238, archived false,
effectVerified false. As 159 ferramentas existentes e o fingerprint
`b526d18f8701a14ec3a2628ae71ee3af04b67e75d538e9c3ae0ca0ca2b7835aa`
foram preservados. A promoção não reiniciou Hermes. O valor da credencial
não é registrado.

A descoberta, descrição e os dois pilotos EasyPanel de leitura continuam
no escopo anterior. **Delegação mutante e execução direta genérica
continuam em quarentena**; a leitura de metadados não libera essas
operações, não oferece um endpoint de aprovação ao modelo e não confirma
efeito externo. Ver o [checkpoint MCP](../checkpoint/mcp.md), no mesmo
responsável, para recibos, testes e continuidade.


## Gateway Integral — estado de RUN Jarvis pelo MC-ADMIN (2026-12-27)

`@code_ref` `src/tools/core/hermes_delegar_tarefa.js`,
`dist/tools/core/hermes_delegar_tarefa.js`, `manifesto-destrutivas.json`;
`@last_updated` 2026-12-27T21:12:50Z.

No mesmo dispatcher `mcp_admin_call`, chamar `hermes_delegar_tarefa`
com `input: {"acao":"consultar_jarvis","run_id":"<run_id nativo existente>"}`.
O ID deve ser exatamente `run_` seguido de 32 caracteres hexadecimais
minúsculos. A consulta utiliza o perfil fixo Jarvis e sua chave privada
existente, resolve o Bot Chat canônico (listagem única e detalhe exatos) e
lê o RUN por GET. O ID retornado deve coincidir com o pedido e a sessão
retornada deve pertencer ao Bot Chat resolvido. Caso a resposta declare
um perfil, ele tem de ser Jarvis; o endpoint nativo atual não inclui esse
campo, e a autenticação segregada protege a rota. Não aceita perfil, URL,
token ou outros campos fornecidos pelo cliente.

A resposta retorna apenas o ID de RUN já conhecido pelo solicitante,
perfil, estado e evidência de leitura. Não retorna ID de sessão, texto,
saída, credencial ou pedido de aprovação. É observação administrativa do
RUN existente no Bot Chat compartilhado; não constitui recibo de admissão
vinculado ao ator, nem permite criar, aprovar, cancelar ou repetir RUN.
`waiting_for_approval` é estado de espera. `completed` não comprova efeito
externo; `effectVerified` permanece false, `readbackRequired` true.

**Prova em produção:** ambos MC-ADMIN e 12323 devolveram
`HERMES_NATIVE_JARVIS_RUN_STATUS`, HTTP 200, completed,
`readbackRequired=true` e `effectVerified=false`, usando o canário já
existente. A primeira tentativa MC-ADMIN sofreu timeout de transporte;
a repetição exclusivamente de leitura passou. Nenhum RUN novo foi
criado. Status Jarvis anterior 2/2 e catálogo de 159 ferramentas
preservado; os dois pilotos EasyPanel passaram em ambas conexões: listProjects retornou centraldark e centraldarkbot, e a busca retornou cinco resultados. A delegação mutante e as chamadas diretas genéricas
continuam em quarentena.

Recibos, SHA e contraprovas no [checkpoint MCP](../checkpoint/mcp.md).


## Gateway Integral - entrada de servico stdio (2026-12-28)

@code_ref `src/mcp-server.js`, `src/tools/core/mcp-admin.js`,
`src/lib/admin-guard.js`, `src/tools/core/hermes_delegar_tarefa.js` e
`manifesto-destrutivas.json`.

A porta publica do Gateway permanece `buscar` e `executar` no
`mcp_admin_call`. A operacao estruturada usa nome, argumentos e identificador
estavel; a guarda autoriza somente a solicitacao nativa exata, nao o efeito
do provider. A aprovacao humana individual pertence ao Bot Chat canonico do
Gateway; nao se transfere por token, parametro do cliente ou recibo.

Na implantacao, reutilizar o launcher restrito do tunel existente: o owner
do servico inicia o processo MC-ADMIN com `--stdio --admin` e a marca de
transporte `CENTRALDARK_SERVICE_INGRESS=centraldark-mcp-admin-main-v1`.
O launcher e privado, sob controle do owner; nao integra o repositorio.
A marca nao e credencial nem permissao humana. O processo emite a identidade
de servico internamente, sem aceitar objeto de autoridade do cliente. Stdio
comum, conta restrita e autoridade forjada continuam negados.

A identidade de servico e usada somente na solicitacao estruturada do Gateway
e na consulta dos recibos `.e.`/`.g.`. O ator permanece estavel entre
sessoes do mesmo servico; outro ator nao consulta o recibo. A repeticao do
identificador preserva a mesma admissao. O retorno nativo mantem
`effectVerified:false` ate contraprova externa; resultado incerto nao autoriza
nova tentativa de efeito.

Validacao: SDK stdio isolado, guarda real e HTTP/WS nativos; entrada comum
e forjada negadas, principal cruzado negado e recibo/idempotencia preservados.
A prova de efeito real, quando autorizada, fica separada no
[RASTRO da missao](https://github.com/ServerVpss/CentralDark/pull/2332).
