# Checkpoint único — MCP CentralDark

> Owner: mcp. Arquivo único de continuidade deste módulo, não nova governança, segundo ledger ou substituto do RASTRO/HUD canônico. A criação do checkpoint é documental: não redefine missões técnicas em andamento.

## Contrato permanente de continuidade (decisão do CHEFE)

**!COMPACTAR / !CHECKPOINT / !CHECKPOINTS:** consumir [RULES — COMPACTAR](../../../RULES.md#compactar). Este é o checkpoint único do módulo: preservar intenção, critérios, estados do roadmap/checklist, último PASS, provas, recibos, pendências e NEXT_CURSOR na síntese; detalhes materiais permanecem recuperáveis no mesmo RASTRO/owner. Não substituir histórico, alterar missão ativa, criar arquivo concorrente ou declarar conclusão por compactação. Novo chat recupera o mesmo arquivo pelo BOOT e revalida somente estado material alterado. <!-- CENTRALDARK_COMPACTAR_CONTINUIDADE_20261210 -->


1. Usar sempre este mesmo arquivo, na pasta checkpoint, ao lado da pasta fonte deste módulo. Não criar CHECKLIST-2, ROADMAP-V2, arquivos por agente/data/fase ou cópias ativas concorrentes.
2. Na entrada, ler BOOT → LEIA → owner → este checkpoint → RASTRO da missão. Recuperar o último estado comprovado, HEAD, provas e NEXT_CURSOR. Se a missão estiver EM_ANDAMENTO ou PENDENTE, retomá-la sem limpar nem reiniciar o checklist.
3. Um escritor por escopo. Atualizar este arquivo após cada delta material: intenção, ação, motivo, arquivos, comando/versão, exit code, evidência, contraprova, SHA/recibo e próximo passo. Manter roadmap e checklist coerentes; UNKNOWN nunca é PASS.
4. Ao alcançar o FIXED_POINT, concluir todos os critérios obrigatórios e marcar ROADMAP=CONCLUIDO e CHECKLIST=CONCLUIDO. Preservar o estado final completo, com receitas reproduzíveis, limitações resolvidas e links de prova. Commitar pelo fluxo Git vigente, conferir a revisão publicada na MAIN e o readback. Não substituir um snapshot final ainda não preservado.
5. Uma nova arquitetura só inicia após a anterior estar concluída e preservada na fonte da verdade. Registrar o commit final anterior, recuperar a última arquitetura funcional e suas receitas. Reutilizar este MESMO caminho: substituir apenas o bloco da missão corrente por novo GOAL, roadmap e checklist do delta. Manter este contrato, links dos owners e referência ao último snapshot concluído. Não acumular roadmaps antigos no arquivo ativo. O histórico Git preserva as versões anteriores; nunca reescrever ou apagar esse histórico.
6. Consolidar aprendizado e arquitetura funcional nos owners existentes (documentação, testes e receitas pertinentes deste módulo). Cada receita deve indicar propósito, pré-requisitos, revisão, caminho relativo, comando, resultado esperado, prova real, contraprova e rollback. Referenciar a receita, não duplicá-la nem inventar PASS. Não apagar código, dados, provas, receitas ou documentação funcional quando reiniciar o checklist.
7. Em handoff, gravar e reler o mesmo checkpoint e o RASTRO/HUD correspondente. A nova sessão lê o arquivo e continua pela primeira pendência causal; não troca de método por mudança de agente. Se MAIN ou gates estiverem bloqueados, preservar o candidato, registrar a fronteira e manter a missão PENDENTE. A publicação de documento não comprova integração do consumidor nem deploy.


8. **Checklist vivo e inventário incremental (decisão do CHEFE, 12/12/2026):** o ROADMAP ordena as fases e suas dependências; o CHECKLIST deste mesmo arquivo contém os itens executáveis e candidatos descobertos; o CHECKPOINT conserva a posição, último PASS, prova e NEXT_CURSOR. Não são três inventários. Antes de agir, ler o item e registrar escritor/ambiente; ao encontrar candidato material, anexá-lo ao item responsável com ID estável, arquivo/linha ou referência verificável, SHA/ambiente, motivo, evidência, dependência, estado e próximo passo. Deduplicar pelo owner e ID; referenciar de outro módulo sem duplicar a tarefa. 🟢 APROVADO = prova aplicável; 🟡 PENDENTE = descoberto, em execução, bloqueado ou sem prova (explicitar subestado); 🔴 FALHOU = falha observada, conservar causa/prova até correção e contraprova; ⚪ FUTURO = não iniciado. Candidato não validado não é falha nem PASS. Registrar descarte motivado com prova, não excluir silenciosamente. Atualizar após cada descoberta/delta/teste e antes de entrega ou handoff, sem depender do encerramento da missão. Respeitar sequência causal; paralelismo apenas entre itens independentes, um escritor por escopo. Informar CHEFE de bloqueios materiais e avanço consolidado, não esperar autorização redundante. A mesma versão lógica do checklist deve existir no caminho do owner em DEV CASA/DEV VPS aplicável e GitHub pelo PR equivalente; registrar ref/SHA e reler ambos, não criar arquivo concorrente nem substituir o RASTRO. Divergência de publicação, sincronização ou prova fica PENDENTE com cursor; preservar WIP e último verde. O PR registra recibos e referencia IDs/revisões do checklist, não mantém uma segunda lista autônoma. Contar critérios-pai e candidatos separadamente; só concluir o pai com todos os critérios aplicáveis comprovados.


Histórico: a partir da raiz Git, `git log --follow -- CentralDark-Core/apps/modulos/checkpoint/mcp.md` e `git show <SHA-final>:CentralDark-Core/apps/modulos/checkpoint/mcp.md`. Não usar reset destrutivo, force push ou apagar commits para iniciar outro ciclo.

> **Corte de owner — CD-PRODUCT-BOUNDARY-20261219, efetivado documentalmente em 20/12/2026:** este checkpoint e a PR Core #2236 conservam somente a continuidade do MCP geral integrado ao Hermes. Para site, API, backend, cliente, pareamento ou publicação do DesktopCommanderMCP comercial, seguir [PR #3 do fork oficial](https://github.com/ServerVpss/CentralDarkDesktopCommanderMCP/pull/3) e seu [checkpoint único `checkpoint/README.md`](https://github.com/ServerVpss/CentralDarkDesktopCommanderMCP/pull/3) (na raiz do repositório comercial; consultar a MAIN após integração). PR fork #1 integrada e recibos comerciais anteriores da #2236 são histórico, não destino de novos deltas. Histórico comercial anterior ao novo PASS C08 (erro HTTPS superado, ver checkpoint do fork): [recibo 7891461553](https://github.com/ServerVpss/CentralDark/pull/2236#issuecomment-7891461553). Não retomar C08 neste checkpoint Core, não usar `api.centralldark.com` como API comercial, não migrar catálogo interno. [Fronteira vigente](../../../docs/ARQUITETURA/CENTRALDARK-REMOTE-MCP-GATEWAY.md#cd-product-boundary-20261219). Preservar todas as provas anteriores e o NEXT_CURSOR interno; FIXED_POINT comercial permanece PENDENTE no fork.

## Missão corrente — continuidade do owner existente

### Continuidade MCP-REMOTE-PARITY-20261218 — 2026-12-19

**Delta da mesma missão — CD-PRODUCT-BOUNDARY-20261219 (CHEFE):** recuperar [arquitetura-alvo e contrato C01–C26](../../../docs/ARQUITETURA/CENTRALDARK-REMOTE-MCP-GATEWAY.md#cd-product-boundary-20261219) antes de qualquer alteração. O MCP geral é interno ao Core/Hermes; DesktopCommanderMCP é o produto comercial separado. Preservar todos os verdes e pendências abaixo. O registro documental, publicação, recuperação pelos consumidores e isolamento técnico são provas distintas. Último PASS da rodada: inventário de 63/63 PRs, conforme [RASTRO Core](https://github.com/ServerVpss/CentralDark/pull/2236#issuecomment-7873796218). Provas de publicação e entendimento ficam no mesmo RASTRO, com [continuidade do fork](https://github.com/ServerVpss/CentralDarkDesktopCommanderMCP/pull/1#issuecomment-7861122364). NEXT_CURSOR do delta: readback dos documentos, teste 8/8 e contraprova 4/4 por consumidor autorizado em sessão nova; reconciliar divergências; sem parar, migrar ou publicar runtime por este registro. FIXED_POINT deste delta: PENDENTE.

- Base `1e38f052a07c053767ad34124d1f47d4588c11f7`; Gateway observado no
  container `centraldark_centraldark-mcp-commander-mcp-1`, imagem
  `centraldark/mcp:prod-device-dispatch`, executando `node dist/index.js`.
- Build local concluído; 19 JavaScript e duas sourcemaps rastreadas alteradas.
  Fixtures de testes foram atualizadas para os contratos atuais; os testes de
  quarentena mantêm Notepad bloqueado. Prova física e deploy não decorrem disso.
- Próximo passo: promover o artefato pelos gates e rota autorizada existentes,
  confirmar catálogo e heartbeat reais, e preservar quarentena. Rastro anterior:
  [investigação e primeiro resultado dos gates](https://github.com/ServerVpss/CentralDarkDesktopCommanderMCP/pull/1#issuecomment-7857222111).
- Candidato de deploy integral: grupo fixo de 40 entradas, SHA da base fixado,
  comparação de build com blobs e preservação de 16 fontes. Teste integrado com
  Docker/Git simulados restaurou 24 alvos após falha parcial e recusou container
  incorreto. Microdeploy continua em quarentena; sem prova de runtime nem
  autorização para contornar o dispatcher. [Rastro anterior](https://github.com/ServerVpss/CentralDarkDesktopCommanderMCP/pull/1#issuecomment-7857835544).
- Em 2026-12-19T01:21:17Z, três pesquisas somente de leitura foram reconciliadas:
  o Gateway observado usa rootfs somente leitura, incompatível com a cópia
  para `/app` proposta no microdeploy sem uma rota gravável comprovada. O
  Compose ativo usa imagem local sem `build`; o Dockerfile do MCP não compila
  o `dist`. **Correção:** o padrão `dist/` no `.dockerignore` da raiz não
  exclui o `dist` aninhado do MCP: fixture isolada com Docker/BuildKit 29.10.1
  comprovou inclusão do aninhado e exclusão do `dist` na raiz. A afirmação
  anterior de exclusão do `dist` MCP estava incorreta. O contexto histórico da
  imagem ativa ainda não foi identificado. Não presumir que um redeploy pelo
  painel produza a imagem correta. Estado MCP e registro de
  dispositivos apontam para `/data/mcp`; preservação após recriação continua
  sem prova. O container estava healthy e `/health` retornou 200.
  Próximo passo: provar build e conteúdo de imagem fixada, identificar o
  mecanismo autorizado do serviço e testar retorno independente e sessão antes
  de promover. Não promover os gates de microdeploy ou Notepad por fixture.
- Contraprova de 2026-12-19: o projeto EasyPanel ativo usa checkout distinto
  (`CentralDarkDesktopCommanderMCP`) com `docker-compose.yml` modificado;
  preservar esse arquivo. O serviço MCP usa imagem local sem `build` no Compose.
  Build candidato do Core `28e06e5d16f539c4415eb5e9bbd6fe9534413a36`
  iniciado em contexto isolado com o Dockerfile existente; seu término e
  validação de imagem são estados separados deste registro. A instalação de
  dependências reportou uma vulnerabilidade crítica; escopo e impacto ainda
  precisam ser avaliados, sem alterar dependências por inferência.
- **Deploy do Gateway em 2026-12-19 (imagem completa):** MAIN de código
  `9017b8b4a4` foi a referência da imagem. Candidata
  `centraldark/mcp:candidate-9017b8b4a4`, Image ID
  `sha256:266376757e2e5e81f9ede3443b90136e4f64d9a81c9a9679ec381fa202cae68d`,
  label de revisão `9017b8b4a4`. Os 93 arquivos `dist` embutidos coincidem byte
  a byte com os blobs da MAIN; sintaxe e arranque isolado (rootfs read-only,
  `cap_drop ALL`, `no-new-privileges`, sem rede e sem credenciais reais)
  passaram com health OK. O Compose ativo foi atualizado somente na referência
  da imagem e aplicado com `docker compose -p centraldark_centraldark-mcp-commander`.
  Novo container `c4a182bd483b`, healthy; `/health` 200; mesmos volumes
  `centraldark-mcp-stage-data:/data/mcp` e `centraldark-mcp-prod-gh:/run/gh:ro`;
  rootfs read-only e `unless-stopped` preservados. Catálogo público 169 (168
  antes + `centraldark_device_start_notepad`); rota administrativa existente
  `/device/devices` respondeu 200 com 4 dispositivos e 1 online. Notepad e
  microdeploy continuam no manifesto como 12 aprovadas/12 em revisão; a
  quarentena não foi removida. `tools/list` e `list_processes` por OAuth não
  foram executados nesta sessão; exigem cliente autorizado. Rollback: imagem
  anterior `centraldark/mcp:prod-device-dispatch` (ID `24ea9bcc529a`) e Compose
  preservado em `/var/backups/centraldark-mcp-9017b8b4/`.
- **Exposição de ferramentas ao ChatGPT (2026-12-19):** com uma sessão OAuth
  administrativa válida já existente, consumida de forma opaca (nenhum token
  impresso), `initialize → tools/list` respondeu 200 com **150 ferramentas**,
  sem duplicatas nem schemas inválidos, incluindo `mcp_my_devices`,
  `mcp_admin_catalog`, `mcp_admin_call`, `centraldark_device_call` e
  `centraldark_device_call_result`. `mcp_account_info` confirmou papel
  `admin`; `/tools.json` declara 169 e o endpoint administrativo oculta as
  destrutivas, exceto o dispatcher. Condição exata de `adminAllowed`:
  `admin === true` **e** papel da conta `admin` **e** escopo OAuth conter
  `admin`; há concessões válidas só `mcp` e outras `admin mcp`, portanto uma
  sessão que use token só `mcp` recebe apenas o catálogo de conta
  (`mcp_account_info`, `mcp_my_devices`, e `mcp_admin_status` quando o papel é
  admin). O servidor entregou o catálogo completo ao token administrativo; a
  falha de exibição no ChatGPT não foi reproduzida no servidor e fica do lado
  do cliente/plataforma. Os dois App IDs não podem ser associados pelo servidor
  porque ele não recebe o App ID. Sem delta de servidor: NOOP_JUSTIFIED.
- **Chamada ao dispositivo provada ponta a ponta:** `centraldark_device_call`
  para o dispositivo SEGREDO `6260b886-7226-4770-aa78-1707f864af38` com
  `list_processes` retornou `completed`, `call_id`
  `9c17da7c-a45f-431a-8b1c-93a7b58ff7fa`; a consulta por
  `centraldark_device_call_result` no mesmo `call_id` retornou `completed`
  com 364 linhas de processo. A Casa havia medido 366 em outro instante; a
  diferença é temporal e a igualdade exata não é afirmada sem a saída local
  bruta. Nenhuma segunda chamada foi criada e nenhum conteúdo de processo foi
  publicado. Quarentena do Notepad e das demais ferramentas mantida.
- **Adaptador Win32 do cliente manual (2026-12-19):** `notepad-windows.mjs`
  ganhou `createWindowsNotepadAdapter` com captura por handle direto e hook de
  criação de janela, inspeção de identidade e `WM_CLOSE` revalidado; sem kill
  forçado. Estado de documentos só é marcado quando uma única aba/documento,
  texto vazio e ausência de diálogo modal são observados. A suíte do cliente
  passou com 79 testes e 1 ignorado; o bloco C# embutido e o uso contra Notepad
  real continuam sem prova física Windows, e a quarentena permanece.
- **Compatibilidade PowerShell 5.1 (2026-12-19):** a Casa reproduziu falha de
  compilação do C# embutido: conflito de nome entre o parâmetro do delegate e a
  variável local do hook, e `Environment.TickCount64` inexistente no framework
  do Windows PowerShell 5.1. Correção no mesmo owner: parâmetro `hookHandle`,
  variável `eventHook` e `Stopwatch.StartNew()/ElapsedMilliseconds`. Testes
  Node locais 9/9 no owner e 79 PASS/1 SKIP na suíte; a compilação real no
  PowerShell 5.1 continua pendente na Casa, assim como a homologação física.
- **Ativação UWP e fluxo de recibo (2026-12-19):** o adaptador passou a usar a
  ativação oficial do Notepad empacotado no Windows 11 e correlaciona a janela
  por evento de criação posterior, exigindo janela nova mesmo com processo
  preexistente. O recibo agora carrega geração, sessão e criação da janela e é
  aceito pelo CAS com readback pelo mesmo `call_id`; o fluxo único prepara o
  recibo antes de revalidar `WM_CLOSE`. Suíte do cliente: 91 testes, 90 PASS,
  1 SKIP. A compilação real do C# no PowerShell 5.1 e a prova física UWP
  continuam pendentes na Casa; quarentena mantida.

```yaml
INTENT_ID: "CENTRALDARK_REMOTE_AGENT_HALO_RADEON (frente MCP; recuperar subintenção no RASTRO)"
GOAL: "Consolidar o MCP existente, paridade de fonte/artefato, transporte autenticado e presença dos dispositivos"
STATUS: PENDENTE
ROADMAP: EM_ANDAMENTO
CHECKLIST: EM_ANDAMENTO
REPO: ServerVpss/CentralDark
MAIN_BASE: 28755c717df251bf56c9d2bf66be3685244e2871
BOOT_BLOB: 6d374990c2d143f92a41affded3ea51950d37f69
LEIA_BLOB: bf655a95352755ea97b519cec5a463d9397c31af
OWNER_CURRENT: CentralDark-Core/apps/modulos/mcp
OWNER_TREE: a2764f706c810a281f3f11a4e550aff7b5c84a21
PR_RASTRO: "2236; recibo CDREMOTE-20261220: https://github.com/ServerVpss/CentralDark/pull/2236#issuecomment-7877545152; runtime/fila: https://github.com/ServerVpss/CentralDark/pull/2236#issuecomment-7877887833; integração candidata RPC/guardas: https://github.com/ServerVpss/CentralDark/pull/2236#issuecomment-7878080911; 2255 (recibo histórico)"
CHECKPOINT_PATH: CentralDark-Core/apps/modulos/checkpoint/mcp.md
LAST_CLOSED_MAIN_SHA: PENDENTE_RECUPERAR_ULTIMO_VERDE
LAST_RELEVANT_COMMIT: 80218481fd3c468551b7edda5b304a7f2da68913
CHECKLIST_PROVED: 3/13
FIXED_POINT: PENDENTE
R6_RECEIPT: https://github.com/ServerVpss/CentralDark/pull/2236#issuecomment-7663372455
R6_OBSERVED_MAIN: 9f3be54e9e0701b150b34dad168c340ed4a79102
R6_OBSERVED_PR_HEAD: 88882e3c891174d765e42b51c8480239afa46de6
NEXT_CURSOR: "Reconciliar os oito caminhos Casa sem correspondência e o ACK Hermes; verificar presença e reconexão durável, auditoria/testes do pacote exato e gates no HEAD vigente; promover apenas componentes independentes autorizados e validados, preservando quarentena, consentimento e Remotes pagos até homologação e rollback."
```

### Delta material CDREMOTE-20261220 — revisão dos oito caminhos Casa

- [Save Game Windows](https://github.com/ServerVpss/CentralDark/pull/2236#issuecomment-7879248174): dos oito caminhos sem correspondência anterior, `web/public/_headers` é equivalente após normalizar BOM, CRLF e espaço final; sete têm diferenças de conteúdo. A comparação é relatada pela frente Windows e não equivale a revisão funcional.
- Quatro arquivos MJS de Notepad passaram `node --check`; testes funcionais permanecem `NOT_RUN`. README tem delta textual; `package.json` e `package-lock.json` têm diferenças e exigem revisão própria. Casa relata versão `0.3.6`; candidato da PR #2 do fork, `0.3.3`. Coerência de manifestos/lock e sintaxe não comprovam instalação, segurança nem compatibilidade; não promover downgrade por inferência.
- Segundo o recibo, ambos Remotes estavam vivos; presença atual deve ser relida. ACK Hermes não comprovado no fio do fork. Preservar quarentena, consentimento e os arquivos sob responsabilidade Windows. Próximo cursor: separar cones independentes, validar dependências e comportamento no artefato exato e publicar somente delta elegível pelo fluxo autorizado. `CHECKLIST_PROVED: 3/13`; `FIXED_POINT: PENDENTE`.

### Delta material CDREMOTE-20261220 — CAMPANHA 02 Windows: homologação dos Chefões 1–3

- Notepad (Chefão 1): matriz isolada com `run` simulado e arquivos temporários, sem documentos reais — Casa implementação+testes 22 pass, 0 fail, 2 skipped; testes Casa × impl. candidato 630c2ed 15 pass, 7 fail (compensação tentava relançar via `captureEvidence`; transporte `-EncodedCommand` sem filtro causal/>32767); testes candidato × impl. Casa 15 pass, 5 fail (evolução de interface). Sintaxe 4/4 nos dois lados; sonda genérica de `runScript`/stdin PASS; suíte completa `centraldark/test` na árvore reconciliada 87 pass, 0 fail, 10 skipped. Blobs Casa `7932bce6`/`12c869d5` e testes `8cfba140`/`804f1576` publicados no fork PR #2 (`efcb273`); prova física e observador nativo seguem PENDENTES.
- Dependências (Chefão 2): Casa `0.3.6` mantida e ranges do candidato `0.3.3` rejeitados — 32 ranges, zero dependências diretas adicionadas/removidas, coerência root manifesto/lock 0 mismatches nos dois lados, `supabase-js` resolvido `2.90.0` nos dois locks, lock 1087 vs 1109 pacotes (33 só Casa, 55 só candidato, 94 versões distintas excluindo root). Majors `glob/open/typescript/jsdom/mcpb/ext-apps/shx` sem prova de build nesta frente: bump NÃO publicado (`package.json`/`package-lock.json` do fork intactos, blobs `4a445feb`/`05ef1ed1`), aguardando `npm ci`+build+testes isolados.
- Documentação (Chefão 3): `centraldark/README.md` mesclado por união (fronteira do produto do candidato no topo + prova focal Windows da Casa no fim), SHA-256 `f035b193d591832559a9be1bcebfa6cf423c0f5dddd7166e9ec6d69aea89df7a`, blob `ab8ad6d3`, publicado no fork (`370475e`) e byte-idêntico na Casa; `web/public/_headers` preservado (fork `5cc9b9ab` sem toque; Casa difere só por CRLF×7). Casa local: HEAD `238f0e96` e 97 entradas intactos, dois Remotes preservados, quarentena sem execução. `CHECKLIST_PROVED: 3/13`; `FIXED_POINT: PENDENTE`. Próximo: CI do novo HEAD do fork, prova de build das dependências Casa, observador nativo/ciclo físico do Notepad e ACK Hermes.

### Delta material CDREMOTE-20261220 — CAMPANHA 02: dependências 0.3.6 homologadas em isolamento

- CI do fork em `370475e`: `contract`, `build` e spelling PASSOU nos três checks. Homologação das dependências Casa em worktree isolado de `370475e` (cliente ativo não substituído, nenhum servidor iniciado): `npm ci` exit 0 (1023 pacotes; `prepare`→build incluso), `npm run build` exit 0 (helper C# `BUILT`, `tsc` TypeScript 6), suíte `centraldark/test` 87 pass / 0 fail / 10 skipped preservada, `build:mcpb` exit 0 com cache novo (primeira falha foi `ENOENT` do cache npm compartilhado, não incompatibilidade) e `validate:tools` 25/25 após `build:mcpb` (o `ENOENT` inicial era o manifesto gerado ainda ausente). Auditoria do `npm ci`: 49 vulnerabilidades (4 low, 21 moderate, 22 high, 2 critical) — informativo; comparativo com o lock candidato não medido.
- Dez ignorados classificados: 9 por `O_NOFOLLOW indisponível` no Windows (`constants.O_NOFOLLOW` indefinido; 7 via `testStore` em `notepad-receipts.test.mjs` + 2 em `notepad-compensation.test.mjs`, implementação fail-closed `RECEIPT_NOFOLLOW_UNAVAILABLE`) e 1 de plataforma inversa (`fallback não Windows`). Não são falhas nem regressão de dependências; seguem skipped no win32.
- Publicado somente o delta elegível ao fork PR #2: `package.json`/`package-lock.json` Casa (`04394bc`, fast-forward sobre `370475e`; blobs `0530b0ce`/`afbe676b` — o lock publicado é LF normalizado pelo git, JSON profundo igual ao lock Casa CRLF `ff1888ef`). Artefatos do isolamento (`dist/`, `mcpb-bundle/`, `.mcpb`, `.exe`) não publicados. `CHECKLIST_PROVED: 3/13`; `FIXED_POINT: PENDENTE`. Próximo: CI do novo HEAD do fork; observador nativo/ciclo físico e ACK Hermes permanecem em seus cones.

### Delta material CDREMOTE-20261220 — CAMPANHA 02 Windows: retomada e fechamento do cone de dependencias

- Retomada pelo Save Game 7879414179: dependencias 0.3.6, build MCPB e testes pertinentes concluidos na homologacao isolada registrada em 7879594268 (`npm ci`/`build`/`build:mcpb`/`validate:tools` exit 0; suite 87 pass / 0 fail / 10 skipped classificados por plataforma), com delta publicado no fork (`04394bc`). Nesta retomada nenhum novo delta de codigo do MCP foi publicado; checkout Casa preservado (HEAD `238f0e96`, 97 entradas, dois Remotes).
- CI do fork @`04394bc` segue QUEUED na rechecagem (run criado 2026-12-20T03:15:34Z, attempt 1) — fila externa pendente, nao falha local nem PASS; o verde 3/3 de `370475e` anterior nao e transferido a este HEAD.
- Campanha 01 (Bot PR #7) devolvida ao Greeting com diagnostico C31 preservado em comentario naquela PR, sem edicao concorrente de codigo/checkpoint naquele repo; fora do cone desta frente.
- `CHECKLIST_PROVED: 3/13`; `FIXED_POINT: PENDENTE` ate CI @`04394bc` verde e provas proprias dos demais cones (fisico Notepad, auditoria de vulnerabilidades, ACK Hermes).

### Delta material CDREMOTE-20261220 — CAMPANHA 02 Windows: vulnerabilidades tratadas no escopo elegivel

- Audit dedicado da 0.3.6 em isolamento: 50 vulnerabilidades (5 low, 21 moderate, 22 high, 2 critical; a base viva difere do resumo de 49 do `npm ci` anterior). `npm audit fix` nao-breaking (`--package-lock-only`, segunda passada sem mudanca adicional) reduziu para 29 (4 low, 12 moderate, 12 high, 1 critical), alterando somente `package-lock.json` (174+/152-); eliminados incluem o critico `cross-spawn` e os clusters `body-parser`/`brace-expansion`/`browserslist`/`lodash`/`serialize-javascript`/`hono`/`puppeteer`.
- Homologacao no worktree isolado de `04394bc`: `npm ci` exit 0 (1022 pacotes, helper BUILT via prepare), `npm run build` exit 0 e suite pertinente 87 pass / 0 fail / 10 skipped preservada. MCPB/validate nao repetidos: sem mudanca de major ou manifesto neste delta.
- Restantes 29 por raiz: sem fix `zod` + `@anthropic-ai/mcpb` (2); majors `aedes` 2.1.0, `nexe` 1.1.6, `c8` 10.1.3, `exceljs` (13) — incluindo sugestões de downgrade nao forcadas; bloqueados por pais major/override (14: subarvore `nexe`/`download`/`got` com o critico `decompress`, cadeia `inquirer` via mcpb, `nodemon`/`minimatch` sob override). Cada raiz e cone futuro proprio, sem `audit fix --force` em bloco.
- Publicado somente o lock ao fork (`12cd4bd`, fast-forward sobre `04394bc`, blob `541e6ad4` LF normalizado); `package.json`, Casa/cliente ativo e Remotes intactos. `CHECKLIST_PROVED: 3/13`; `FIXED_POINT: PENDENTE` (CI do novo HEAD e raizes restantes).

### Delta material CDREMOTE-20261220 — CAMPANHA 02 Windows: cadeia critica nexe/decompress eliminada por desnecessidade

- Necessidade verificada na arvore `12cd4bd`: varredura com fronteira de palavra (sem lock/node_modules) encontra `nexe` somente na declaracao devDependency `package.json:164`; nenhum script, workflow, CI ou codigo do produto usa o pacote. A subarvore dev trazia `download` 8.0.0 -> `decompress` 4.2.1 (critico, sem release corrigido pela cadeia) e `got` 8.3.2 aninhado.
- Remocao isolada por dependencia separada (`npm uninstall nexe`): `package.json` -1 linha; lock 1086 -> 811 pacotes (275 removidos, 0 adicionados, 0 versoes alteradas nos pacotes comuns por comparacao integral dos locks). Audit 29 -> 20, criticos 1 -> 0; eliminados: decompress, download, got, cacheable-request, http-cache-semantics, normalize-url, query-string, decode-uri-component e o proprio nexe.
- Homologacao em worktree de `12cd4bd`: `npm ci` exit 0 (747 pacotes, prepare/build incluso), `npm run build` exit 0, suite pertinente 87 pass / 0 fail / 10 skipped preservada. MCPB/validate nao repetidos: remocao dev-only sem mudanca de versao em nenhum pacote comum (entradas do bundle inalteradas).
- Publicado commit separado ao fork (`355e123`, fast-forward sobre `12cd4bd`; blobs package `74798525` / lock `2f60c83f`). Restantes 20 por raiz (majors aedes/exceljs/c8 = 11, sem fix zod/mcpb = 2, bloqueados por pais = 7) fora deste delta; Casa/cliente ativo e Remotes intactos. `CHECKLIST_PROVED: 3/13`; `FIXED_POINT: PENDENTE`.

### Delta material CDREMOTE-20261220 — CAMPANHA 02 Windows: vulnerabilidades por origem e homologacao funcional do MCP

- Por dependencia de origem, commits separados no fork: override nodemon minimatch 11.0.9 -> 11.0.19 (`0db982b`, audit 20 -> 19); declaracao direta de yauzl ^3.4.0 (`e88f685`) corrigindo a dependencia fantasma de `download-all-ripgrep.cjs` revelada pela remocao do nexe (build:mcpb volta a passar); override global tmp 0.2.7 (`9541e99`, cadeia external-editor/inquirer limpa, lows zerados); aedes 0.51.3 -> 2.1.0 exato com adaptacao minima da fixture MQTT para `Aedes.createBroker()` (`93f7035`, teste doorbell PASS). Audit final: 12 (0 low, 8 moderate, 4 high, 0 critical).
- Homologacao funcional do MCP Windows no estado final: `npm ci` limpo exit 0, build exit 0, suite 87 pass / 0 fail / 10 skipped e probe MCP stdio isolado (HOME temporario, sem onboarding/telemetria, nenhuma tool chamada) com initialize, tools/list = 25 e ping, encerramento exit 0. Observado: serverInfo declara versao 0.3.3 divergente do pacote 0.3.6 (cone futuro de sincronizacao de versao, nao corrigido aqui).
- Restantes 12 nao forcados: cadeia exceljs de producao (archiver/unzipper/zip-stream — correcao exige major ou override arriscado na leitura Excel), cadeia c8 de cobertura dev (sugestao e downgrade c8 12 -> 10.1.3, reprovada; nos glob/minimatch sao copias antigas dev, top glob 14.0.6 e minimatch 11.0.19 fora das faixas), rimraf via fstream e zod/mcpb sem fix. Nenhum downgrade ou update em bloco.
- Publicado incrementalmente ao fork (4 commits FF: 0db982b, e88f685, 9541e99, 93f7035); Casa/cliente ativo e Remotes intactos, divergencia conhecida entre lock Casa local e branch publicada ate promocao separada. `CHECKLIST_PROVED: 3/13`; `FIXED_POINT: PENDENTE` (CI dos novos HEADs e raizes restantes).

### Delta material CDREMOTE-20261220 — bancada MCP Windows e limite de reproducibilidade

- PR #2 `93f703521e10`: `npm ls --all` exit 0; audit do lock efetivo 12 (0 low, 8 moderate, 4 high, 0 critical). `build:mcpb` canônico exit 0, `validate:tools` 25/25; artefato temporario `F:/.tmp/camp02-vuln2/desktop-commander-0.3.6.mcpb`, 60626632 bytes, SHA-256 `ebfd99c6916b07481ffd8ea04da54b25b546e1e7bf3308c017d919460372d974`. O builder usa `npm install` no bundle a partir do manifesto, nao o lock raiz: hash identifica esta construcao, nao prova reproducibilidade nem instalacao; preservar artefato ate definir armazenamento duravel.
- Bancada stdio com HOME/APPDATA isolados: `list_directory` e `read_file` em fixture sintetica, e `list_processes` sem publicar payload, passaram antes e depois de interrupcao controlada. Encerramento pela stdin expirou apos 10 s e exigiu terminacao: recuperacao de leitura parcial PASS, desligamento limpo FAIL, causa ainda nao identificada. Nao confundir com pareamento ou quarentena remota.
- Registro MCP da conta retornou um vinculo online com heartbeat recente, mas `remote_execution=not_verified` e `source_verified=false`; nao comprova execucao remota nem associacao ao SHA candidato. Pareamento, heartbeat persistente, bloqueio remoto, instalacao limpa e rollback permanecem pendentes de contraprova. CI do HEAD segue pending. Subagentes nao entregaram resultados por limite de uso; nao contar analises como prova. `FIXED_POINT: PENDENTE`.

### Delta material CDREMOTE-20261220 — Casa, publicação incremental e CI

- Regra de publicação incremental: `CentralDark-Core/RULES.md`, commit
  `c816a006575f56dc2b6302aa7ee001a03450491c`. Comparar blobs-base, revisão
  vigente, escritor e cone causal; publicar somente componentes autorizados e
  validados, sem exigir reconciliação integral do checkout nem contornar gates.
- Casa relatou início do cliente próprio existente e heartbeat às 02:00:46 UTC,
  com Remote pago preservado: [recibo](https://github.com/ServerVpss/CentralDark/pull/2236#issuecomment-7878670318).
  É presença pontual relatada, não prova de estado atual, reconexão durável,
  execução protegida ou causa definitiva do offline.
- [Comparação Casa](https://github.com/ServerVpss/CentralDarkDesktopCommanderMCP/pull/2#issuecomment-7878944626):
  94/102 caminhos corresponderam em pelo menos uma das quatro árvores, 74 com
  normalização CRLF; oito sem correspondência e um excluído. Igualdade de blob
  entre repositórios não autoriza copiar conteúdo ou promover o cone.
- PR #2 do fork: HEAD `630c2ed7c4dfed5a5edc4e7e2608e21f24857822`, checks
  `contract`, `build` e ortografia concluídos com sucesso. No Core, check
  `pairing` passou no HEAD `b44faa670f812870bb1499cf5418cced109af684`.
  Essas provas são vinculadas aos HEADs observados; não comprovam execução
  física, revisão de cada componente ou gates de um HEAD posterior.
- Subagente anterior de homologação retornou limite de uso; não confundir esse
  retorno com causa de outra falha cujo log não foi recuperado. O teste completo
  de dependências estava em andamento na última leitura, sem resultado aceito;
  auditorias com zero ainda exigem vínculo comprovado ao lock e artefato atuais.
- Próximo cursor: reconciliar os oito caminhos e o ACK Hermes Casa; verificar
  dispositivo e reconexão, testes e auditoria no artefato exato; separar cones
  independentes elegíveis e publicar somente pelo fluxo autorizado. Preservar
  quarentena, consentimento e Remotes pagos. `CHECKLIST_PROVED: 3/13` e
  `FIXED_POINT: PENDENTE` permanecem inalterados.


### Delta material CDREMOTE-20261220 — HEAD atual e provas isoladas

- MAIN lida: `28755c717df251bf56c9d2bf66be3685244e2871`; árvore do owner
  `apps/modulos/mcp`: `a2764f706c810a281f3f11a4e550aff7b5c84a21`.
  PR #2236 aberta na mesma branch `fix/casa-own-engine-binding-20261204`,
  atualizada por fast-forward normal para `6015c6e3549c557d38e41f0efc711769dbfbc81b`.
  O merge commit tem pais PR `b3dc420dff267fec2ee105de17f5e7c2be92860d` e MAIN
  `28755c717df251bf56c9d2bf66be3685244e2871`. Não foi integrada à MAIN.
- COSTURA encontrou conflito em dois hunks do teste
  `tests/admin-guard-core.test.mjs`: MAIN valida resumo/hash do manifesto; PR
  valida quarentena específica, inclusive Notepad. A composição preservou as
  duas famílias de assertions. Sem `Accept Both` cego: `npm run build`,
  `npm run typecheck` e `node --test tests/*.test.mjs` passaram no candidato,
  Node 24.23.0, 425/425, sem falhas/skips. Build regenerou três artefatos `dist`
  que foram incluídos no merge para manter src/dist alinhados.
- Contraprova SQL feita somente em fixture descartável PostgreSQL 18.7,
  container com `--network none`, rootfs somente leitura, armazenamento tmpfs e
  sem volume persistente. `fixture-run.sh` exit 0: rollback da migração
  candidata restaurou o guard; legado foi bloqueado; corrida ordenada de
  revogação/claim passou 100/100; claim direto queue-first foi recusado e a
  revogação concluiu sem SQLSTATE `40P01`; duas sessões produziram um claim
  único. É fixture sintética local, não Supabase hospedado nem prova de runtime.
- RASTRO estruturado de 29 campos:
  [CDREMOTE-20261220](https://github.com/ServerVpss/CentralDark/pull/2236#issuecomment-7877545152).
  No readback após o push, PR estava `OPEN`, 73 arquivos,
  `MERGEABLE=true`, `mergeStateStatus=UNSTABLE`; checks do HEAD 6015 estavam
  `QUEUED`, sem decisão de review. Não declarar promoção/conclusão.
- Correção de integridade do recibo: o `BLOB_SHA` do comentário anterior
  descrevia incorretamente um SHA-256 como se fosse o Git blob. No HEAD
  `6015c6e3549c557d38e41f0efc711769dbfbc81b`, o blob Git real do
  `admin-guard-core.test.mjs` é `4259fbbbf1e823532e81d590cef301dff2388e2c`;
  SHA-256 do arquivo no checkout é
  `8657f8754cc8619cc29ccba5b3c551441fccce9b3fb0e19f56f989ff1c9c5136`.
  O RASTRO de correção/readback deve distinguir os dois algoritmos e registrar
  também o blob do checkpoint quando este for publicado.
- O checkout histórico `53af286` permanece 1 commit à frente e 94.059 atrás da
  MAIN medida; o untracked administrativo `<caminho-vps>` foi preservado, sem
  leitura/cópia. A fixture PostgreSQL e seus logs ficam no scratch aprovado
  `/tmp/opencode/commander-current-candidate-proof/`, fora da árvore do projeto.
- Permanecem pendentes: checks same-HEAD concluídos, investigação de falhas
  aplicáveis, Windows PowerShell 5.1/Notepad físico da Casa, runtime autorizado
  VPS Linux, compatibilidade do DesktopCommanderMCP em ambiente real e rollback
  operacional. A quarentena não foi reduzida e Remotes pagos não foram
  desativados. `FIXED_POINT=PENDENTE`.

### Delta material CDREMOTE-20261220 — leitura real Gateway/Casa, bloqueios de start_process e fila CI

- No HEAD `1ae48457ea37c722fe0c9c76fa1d5fea9f9dc812` (pai
  `6015c6e3549c557d38e41f0efc711769dbfbc81b`), Node v24.23.0, `npm run build`,
  `npm run typecheck` e `node --test tests/*.test.mjs` passaram com 425/425,
  0 falhas/skips. A alteração do HEAD é documental; `dist` permaneceu alinhado
  ao `src`.
- O Gateway de produção `centraldark_centraldark-mcp-commander-mcp-1` (imagem
  `centraldark/mcp:candidate-c1744a931de1`, image
  `sha256:5d437caeb04104ecabc20a98b46188c9decf99f7df0bdd62533cfe1d2fc9d300`,
  healthy, RestartCount=0) executou leitura real na Casa pela rota
  `CASA_TAILSCALE_NATIVE`: `centraldark_casa_status` em duas sessões MCP novas
  (HTTP 200, `engine_connected=true`, `remote_vendor=false`, `httpStatus=200`)
  e `centraldark_casa_list_processes` (HTTP 200, `isError=false`, 390 linhas de
  processos Windows reais, resultContent SHA-256
  `33507b4bd5f6a9575610a2af41bc0d99434532e2d6fafe3fa7a214d4df20c160`). É prova
  de leitura autenticada Gateway→Casa, não de `start_process`, pareamento
  durável ou reconexão.
- Bloqueios exatos preservados: os 3 dispositivos de `mcp_my_devices` estão
  offline (último heartbeat de `6260b886` em `2026-12-19T20:31:50.632Z`);
  `centraldark_device_call` com `list_processes` retorna `DEVICE_NOT_ONLINE` e
  com `start_process` retorna `DEVICE_CALL_PROTECTED_TOOL_UNAVAILABLE` antes de
  enfileirar; `centraldark_casa_tool_call` está em quarentena no manifesto, não
  está nas 150 ferramentas de `tools/list` e a chamada direta responde
  `Tool desconhecida`. Nenhum gate foi contornado e nenhum processo foi
  iniciado.
- Fila CI: PR #2236 com 11 checks `queued` e 4 `skipping`; repositório com 987
  runs `queued` (250 de 2026-12-19, 40 de 2026-12-20, 686 antigos de set/out) e
  85 recentes desde 23:00Z (55 `workflow_run`, 29 `pull_request`, 1 `push`).
  Quatro runs `pull_request_target` no HEAD concluíram `startup_failure` em
  00:30/00:36Z, padrão também visto em 15+ branches em 23:42–23:46Z; jobs
  `ubuntu-24.04` de runs anteriores ainda iniciavam às 00:54Z. Nenhuma falha
  atribuível ao código do PR foi concluída.
- RASTRO estruturado de 29 campos e evidências sanitizadas em
  `/tmp/opencode/cdremote-20261220-proof/`:
  [CDREMOTE-20261220 runtime/fila](https://github.com/ServerVpss/CentralDark/pull/2236#issuecomment-7877887833).
  `FIXED_POINT=PENDENTE`.

### Delta material CDREMOTE-20261220 — integração candidata de RPC/guardas e diagnóstico de start_process

- No worktree isolado `/tmp/opencode/centraldark-integration-pr2236`, a branch
  `fix/casa-own-engine-binding-20261204` recebeu por fast-forward normal 18
  commits sobre `da503c623b97b1a62205014716d9874a8c7ac19a` (HEAD exato testado
  `80218481fd3c468551b7edda5b304a7f2da68913`, pai
  `d065bd27939f0c953668882448ce4c7cc4f1cf8a`, árvore
  `52217c6b450fe946ff883be82dd56cc27b0bcdbc`; 34 arquivos, +1708/-61). Foram
  conciliadas as cadeias candidatas de identidade/sessão RPC no Gateway, claim/
  finish/enqueue/result restritos a `list_processes`, retry/refresh e logs
  sanitizados no cliente, políticas locais independentes de Notepad e
  diagnóstico, guarda `nodeVersionDiagnosticAllowed` ainda inativa e diagnóstico
  sanitizado de `start_process` sem ecoar argumentos. A quarentena de
  `centraldark_casa_tool_call` e Notepad e a fixture SQL candidata
  (`mcp_commander_claim`) permanecem preservadas; nenhuma migração foi aplicada
  e `<caminho-vps>` não foi lido nem copiado.
- Provas no HEAD exato: Node v24.23.0, npm 11.21.3; `npm run build` exit 0,
  `npm run typecheck` exit 0, `node --test tests/*.test.mjs` exit 0 com **481
  PASS/0 FAIL/0 SKIP** e `node --test centraldark/test/*.test.mjs` exit 0 com
  **106 PASS/0 FAIL/1 SKIP** (`O_NOFOLLOW` indisponível no ambiente). `git diff
  --check` e varredura de padrões de token nos arquivos alterados sem achados.
  Logs sanitizados em `/tmp/opencode/integration-{build,typecheck,tests,client-tests}-pr2236.log`
  (SHA-256 registrados no recibo). `src`/`dist` foram reconstruídos e testados
  em conjunto.
- Publicação e readback: `git push` normal (sem force) de
  `da503c623b..80218481fd` para `refs/heads/fix/casa-own-engine-binding-20261204`.
  PR #2236 permanece `OPEN`, `MERGEABLE=true`, `mergeStateStatus=UNSTABLE`, 104
  arquivos alterados, 11 checks `QUEUED` e 4 `COMPLETED/SKIPPED` no novo HEAD.
  [Recibo estruturado de 29 campos #2236/7878080911](https://github.com/ServerVpss/CentralDark/pull/2236#issuecomment-7878080911).
- Limite material preservado: não houve promoção à MAIN, deploy, restart,
  migração ou prova nova de runtime nesta rodada. Os 3 dispositivos de
  `mcp_my_devices` continuam offline, `centraldark_casa_tool_call` continua
  ausente/quarentenado e `start_process node --version`, reconexão durável e
  provas físicas Windows/Casa permanecem PENDENTES. `FIXED_POINT=PENDENTE`.

Prioridade inicial: 23 commits de desenvolvimento não merge/não atualização automática de dependências na janela de atividade de 02–09/12/2026, medida no levantamento anterior. Atividade Git não é frequência de uso nem prova de execução. Não reiniciar missões técnicas já existentes nem descartar seus verdes; reconciliar seus recibos ao mesmo arquivo.

### Arquitetura atual e raízes

Fonte `CentralDark-Core/apps/modulos/mcp/`: `src/` (inclui mcp-server.js, device-pairing.js e tools), `dist/` (artefato versionado, entrypoint dist/index.js), `tests/`, `scripts/`, `docs/`, `CentralDark-DesktopCommanderMCP/`. O package.json fixa o pacote @centraldark/mcp 0.3.0 e o comando start. Os documentos antigos descrevem dist como única fonte e PM2 como instalação histórica; não usar isso como prova do runtime atual. A arquitetura operacional exige OAuth, autorização por rota, isolamento do proprietário do dispositivo e um executor por sessão. Medir Casa/VPS, imagem, catálogo e transporte sem copiar credenciais; preservar a rota de produção até a promoção autorizada.

A localização física deve ser resolvida no ambiente autorizado. Na Casa, manter este arquivo na pasta checkpoint irmã do módulo, sincronizado com a revisão canônica. Não criar outra cópia ativa por máquina/agente. Dados persistentes e credenciais ficam fora do Git.

### Roadmap

| Fase | Entrega | Estado |
| --- | --- | --- |
| 01 | Identificar fonte, artefato, contratos e últimos recibos | APROVADO_DOCUMENTAL |
| 02 | Recuperar o RASTRO/HEAD ativo e reconciliar mudanças src/dist (M04–M05) | 🟡 EM_ANDAMENTO |
| 03 | Corrigir compatibilidade do motor, presença e pareamento no owner (M06–M08) | 🟡 EM_ANDAMENTO; teste local verde |
| 04 | Provar catálogo, OAuth, autorização, tools/list e chamadas autorizadas (M09–M10) | 🟡 PENDENTE |
| 05 | Validar DEV, contraprova, publicação e readback do runtime (M11–M13) | 🟡 EM_ANDAMENTO |

### Checklist cumulativo (3/13 comprovados)

#### Fonte e continuidade
- [x] 🟢 **M01** — Identificar owner mcp e árvore na MAIN fixada.
- [x] 🟢 **M02** — Ler README, arquitetura e package.json; distinguir fonte de runtime.
- [x] 🟢 **M03** — Recuperar referência dos deltas históricos #2236 e #2255.
- [ ] 🟡 **M04** — Revalidar HEAD, escritor e cursor de cada frente no RASTRO correspondente.
  - M04.1 🟢 **HEAD/recibo R6 recuperados:** MAIN 9f3be54e9e07, PR #2236 HEAD 88882e3c8911; [R6 PASS e PONGs](https://github.com/ServerVpss/CentralDark/pull/2236#issuecomment-7663372455). Sincronização do checklist comprovada em M12.1; publicação do delta de código continua PENDENTE.

#### Contrato técnico
- [ ] 🟡 **M05** — Reconciliar pares src/dist e entradas reais do servidor.
  - M05.1 🟡 **Candidato — revisão divergente:** fork [ServerVpss/CentralDarkDesktopCommanderMCP](https://github.com/ServerVpss/CentralDarkDesktopCommanderMCP/tree/5d849e9b6d0f1198455e8a60544508ce31c90f57) HEAD 5d849e9b6d0f; DEV CASA checkout em `CentralDark-Core/apps/modulos/mcp/CentralDark-DesktopCommanderMCP/` HEAD 238f0e96a656. Comparar deltas e paridade src/dist/versão efetiva sem resetar a Casa; divergência não é regressão comprovada.
  - M05.2 🟢 **Paridade dirigida src/dist — correção local comprovada:** [CI run 49049684094/job 150875475502](https://github.com/ServerVpss/CentralDark/actions/runs/49049684094/job/150875475502) falhou no passo `git diff --exit-code`, após testes e build verdes. No HEAD cc447673f6f6, DEV CASA verificou 251/251 blobs (208 reutilizados, 43 recuperados), `npm ci` e `npm run build` exit 0. Reconstituição de dependências relativas/markers pelo SHA, sem modificar teste. PID 47864 exit 0: fonte 24/24, compilado 3/3 (CENTRALDARK_PAIRING_TEST_TARGET=dist). Três artefatos regenerados coincidem com hashes do CI: desktop-pairing-config.js 19cecd5e437b31eb459462a52ccec077893c267d; index.js 0a3ec83fca4a669159520a2023d17619cc3768c0; oauth.js e9dcb402b7eb4f6fa9e0765cbb88fe1e3b564683. device-pairing.js e oauth-redirect-match.js preservados. [Falha e recibo causal](https://github.com/ServerVpss/CentralDark/pull/2236#issuecomment-7663455286). Contraprova GitHub no HEAD 94b33517983e: [job pairing SUCCESS](https://github.com/ServerVpss/CentralDark/actions/runs/49050278678/job/150877452038). Paridade global, integração MAIN e transporte autenticado permanecem PENDENTES; não extrapolar teste local.
  - M05.3 🟡 **!BUSCA + !PEGATUDO — antecipação incremental (CHEFE 12/12):** frente causal resolve conflito textual → contrato/build/teste → aprovação/entrega em ordem de dependência; frente antecipatória busca a mesma invariante em arquivos/serviços semelhantes, termos em português e inglês, reutilizando o owner e o lote já medido. Registrar todo candidato antes de concluir, sem tratar similaridade como falha; preservar PASS e não bloquear trabalho independente. PID 46464: 91 artefatos rastreados, 80 iguais após M05.2, 11 divergências; 91 sourcemaps gerados não rastreados são excluídos pelo `.gitignore` vigente (`dist/**/*.map`). PID 48272: comparação pelo printer TypeScript sem comentários, 6 representações normalizadas iguais e 5 diferentes; isto não é prova universal de equivalência semântica. 56 PRs conferidos, dois caminhos sobrepostos no #2237. Lote independente isolado PID 46516 exit 0: 60/60 saúde/Hermes/guardas e 3/3 pareamento compilado; 4/11 regenerados, 7/11 pendentes. Provas do lote de 6 também preservadas (PID 37648, 60/60).
    - M05.3.01 🟢 `dist/config.js` — normalizado igual; blob regenerado 1e80cae62b04b73e63c08e5a68b8ac09e9480622.
    - M05.3.02 🟢 `dist/health-families.js` — normalizado igual; blob 44e1f6026cd80414391c3341b62d7594ec99df46.
    - M05.3.03 🟢 `dist/sessions.js` — normalizado igual; blob 2a8ff58bac3fd7d6ce86e251ac151251795eadbc.
    - M05.3.04 🟢 `dist/tools/core/mcp-policy.js` — normalizado igual; blob b1cec31bc727667c003804b3bb03c15adf1b0204.
    - M05.3.05 🟡 `dist/tools/core/hermes_delegar_tarefa.js` — normalizado igual no #2236; candidato 5e6fccb2964babe1b0b1a5094231340dcbee6b5a; #2237 HEAD 8f1535c7b7bb blob diferente 6432befa3b2227ff4132584f79f4a5a627cbdc18. Reconciliar escritor/merge-base, não sobrescrever.
    - M05.3.06 🟡 `dist/tools/core/mcp-admin.js` — normalizado igual no #2236; candidato 69df9c481ed3be82de58acf881b012f5fc3fea3c; #2237 blob diferente 3bcb9821a07f0e378866aa212a8d663a31ef2386. Mesma dependência.
    - M05.3.07 🟡 `dist/events.js` — diferença normalizada, primeira linha 4; candidato 964729ffc7aad7f64e49078d89e845143fc1617f. Comparar src/dist e contratos de eventos, testar.
    - M05.3.08 🟡 `dist/mcp-server.js` — diferença normalizada, linha 92; candidato c5c4a5174665a847480412d1edca98501d27cdf1. Testar catálogo e autorização.
    - M05.3.09 🟡 `dist/tools/aprendizado/aprendizado.js` — diferença normalizada, linha 69; candidato fa1adf8c02a6d89ea0ca9961ed072ea2eb5688c5. Testar persistência e contrato.
    - M05.3.10 🟡 `dist/tools/deploy/centraldark-capabilities.js` — diferença normalizada, linha 18; candidato c7eb3209c7eead4e7776d2f5fc0a1bad2305f58f. Testar autorização/receitas, sem deploy.
    - M05.3.11 🟡 `dist/tools/deploy/deploy.js` — diferença normalizada, linha 6; candidato d5a4821820f0ded9d1a556193b3d5460ddeb34be. Testar prova de deploy e guardas, sem deploy.
    - As sete versões geradas ainda não promovidas foram preservadas por hash em `F:/.tmp/cd-mcp-api-motor-20261212/pairing-parity-cc44767-root/deferred-generated-candidates-94b3351/`; o candidato de quatro mantém os sete blobs publicados originais. NEXT_CURSOR: reconciliar M05.3.05–06 com #2237 e M05.3.07–11 em ordem causal; avançar A10.1/M07/M08/M09.1 sem aguardar fila independente.
- [ ] 🟡 **M06** — Provar compatibilidade do DesktopCommanderMCP (schemas, Zod e versão consumida).
  - M06.1 🟢 **Motor local comprovado no candidato isolado**, 25/25 ferramentas, um filho, chamada e encerramento reais, 1/1 Rust PASS. Prova e alterações pertencem ao [checklist A17](segredo-agente-remoto.md#checklist-cumulativo-936-comprovados), não duplicar executor. Ainda falta paridade fonte/artefato e pin Zod.
  - M06.2 🟡 **Referência única A17.4:** [falha e protocolo de 29 campos no checkpoint Agente Remoto](segredo-agente-remoto.md#checklist-cumulativo-936-comprovados), [recibo](https://github.com/ServerVpss/CentralDark/pull/2236#issuecomment-7716214474). Release e integridade PASS, handshake Tauri FALHOU; probe isolado initialize/list 25 PASS. CLI local privada `@centraldark/desktop-commander@0.3.3` confirmou `remote --check` exit 0; isso não prova pareamento, transporte ou publicação NPM. Preservar sessões e source/dist; causa e correção no owner A17.4, sem duplicar achado, checkpoint ou executor. M06/M09 permanecem pendentes de provas aplicáveis.
- [ ] 🟡 **M07** — Validar OAuth, isolamento por proprietário, pareamento, consentimento e revogação.
  - M07.1 🟡 **Candidato — identidade persistente:** `src/device-pairing.js:151-180` no HEAD 88882e3; preview `pairing_only` não autoriza heartbeat/refresh/execução. Reutilizar DPAPI do Tauri (A21) e conta/owner/consentimento; validar isolamento, revogação e ausência de escalada. Diagnóstico do worker em A10.1.
  - M07.2 🟢 **CLI-PAIR-TEST-20261214 — teste temporário observado:** [recibo](https://github.com/ServerVpss/CentralDark/pull/2236#issuecomment-7716787178). Reutilizar fluxo no Agente Remoto A10 e logs A09.1; M07 pai permanece PENDENTE.

    ```yaml
    MISSION_ID: "CENTRALDARK_REMOTE_AGENT_HALO_RADEON"
    CHECKPOINT_ID: "CentralDark-Core/apps/modulos/checkpoint/mcp.md"
    DELTA_ID: "CD-CLI-PAIR-20261214"
    FINDING_ID: "M07.2/CLI-PAIR-TEST-20261214"
    DATA_ISO: "2026-12-14 (data da evidência; hora UTC exata UNKNOWN)"
    AGENTE: "CHEFE (execução e evidência visual); ChatGPT (revisão e registro)"
    OWNER: "CentralDark-Core/apps/modulos/mcp/CentralDark-DesktopCommanderMCP"
    REPO: "ServerVpss/CentralDark"
    BRANCH: "fix/casa-own-engine-binding-20261204"
    MAIN_SHA: "8c42f91632ce0d9eef4bbcdce63f16a08a20afdc"
    HEAD_SHA: "26b507e22371642d9b92dc8ada826ee4d2430995"
    BLOB_SHA: "91f4d44a641771e78ac3b211c671c4a2f8486a7a (fonte revisada; blob local executado UNKNOWN)"
    ARQUIVO: "centraldark/pairing-test.mjs"
    LINHA: "67–94"
    DESCOBERTA: "CHEFE executou CLI 0.3.3 remote --pair-test; navegador confirmou autorização; terminal exibiu aprovação, sessão revogada e execução remota desabilitada."
    HIPOTESE: "Reutilizar protocolo existente no botão Vincular dispositivo e eventos PT-BR A09.1; integração nativa ainda não comprovada."
    CAUSA: "NAO_APLICAVEL ao teste aprovado; ausência de integração persistente e handshake A17.4 permanecem abertas."
    BASELINE_T0: "M06.2 remote --check confirmado; M07 pendente."
    MENOR_DELTA: "Registro no checkpoint existente; nenhum código, sessão ou permissão alterados."
    TESTE: "npm run start:centraldark -- remote --pair-test; confirmação humana e saída APROVADO observadas na imagem."
    RESULTADO_T1: "PASS_EVIDENCIA_VISUAL do pareamento temporário; sem comprovar conexão durável."
    CONTRAPROVA: "Fonte revisada exige pairing_only=true, revogação bem-sucedida e HTTP 401 antes de emitir APROVADO; respostas HTTP brutas e hash local não coletados."
    EVIDENCIA_SHA256: "facead5b4aa68c3d16010fd7ba26ad12fc0c7b79382298f3074b2add418691c9 (imagem original da conversa, não publicada)"
    RECIBO: "https://github.com/ServerVpss/CentralDark/pull/2236#issuecomment-7716787178"
    STATUS: "APROVADO — teste temporário observado; integração nativa PENDENTE"
    DEPENDENCIAS: "A09.1/A10/A17.4/A18; M07.1/M08/M09; consentimento, owner e revogação preservados."
    ULTIMO_PASS: "CLI próprio: autorização temporária e revogação observadas; A17.1 offline preservado."
    NEXT_CURSOR: "Reutilizar o fluxo no app nativo; código temporário real, confirmação autorizada e logs PT-BR por evento. Provar sessão de produção persistente em armazenamento seguro, presença, chamada permitida e revogação; não reutilizar token de teste para execução."
    FIXED_POINT: "PENDENTE"
    ```

  - M07.2 🟡 **Referência única A10.2 — PAIRING-UX-01:** [checkpoint Agente Remoto](segredo-agente-remoto.md#checklist-cumulativo-936-comprovados), [recibo atualizado #2236/7664679859](https://github.com/ServerVpss/CentralDark/pull/2236#issuecomment-7664679859). CHEFE quer edição viva do candidato com backend e vínculo persistente de produção. Tauri dev --release iniciado na Casa, Vite loopback pronto; janela nativa, vínculo e motor ainda pendentes. Preservar fluxo CLI/VS Code/OAuth, consentimento, owner e cofre. Não converter teste temporário em credencial permanente nem criar outro executor. A10.2 é o único owner da tarefa.
- [ ] 🟡 **M08** — Validar heartbeat autenticado com expiração e recuperação.
  - M08.1 🟡 **Candidato — presença:** intervalo histórico de manutenção 60 s versus janela 45 s (recibo #2236/7539601561); medir heartbeat autenticado no runtime autorizado, expiração e recuperação; não assumir 30 s aprovado.
- [ ] 🟡 **M09** — Validar catálogo e chamadas permitidas; preservar guardas de ações destrutivas.
  - M09.1 🟡 **Candidato — despacho existente:** no fork `src/remote-device/device.ts:821-824` (callClientTool) e `remote-channel.ts:1048-1100` (claim). Reusar API CentralDark, mcp_devices/mcp_remote_calls, Realtime e mesmo filho Tauri (A17.3); validar owner, escopo, consentimento, claim único, replay, timeout, resultado isError e revogação. Referências conferidas no PR 88882e3, parecer A04; sem prova E2E ainda.
  - M09.2 🟡 **Candidato — rota legada:** `src/tools/casa/casa-private.js:8` e `src/tools/core/mcp-admin.js:79`. Não retirar Tailscale/fallback antes de contraprovar substituição autenticada pela API existente.
  - M09.3 🔴 **Última falha observada no conector ChatGPT:** catálogo no servidor não equivale a tools expostas ao cliente; mcp_status indisponível na última observação (R5/R6). CURRENT remoto não revalidado. Retomar após presença/dispatch; não usar outro conector como prova.

#### Provas e entrega
- [ ] 🟡 **M10** — Executar suites pertinentes ao HEAD, casos negativos e contraprova.
  - M10.1 🟡 **Contraprova integrada a executar:** casos positivos/negativos/adversariais, usuário/owner diferente, token preview, revogação, claim duplicado, timeout e erro de ferramenta. A03/A04 são revisões estáticas, não E2E.
- [ ] 🟡 **M11** — Provar runtime DEV CASA, imagem/artefato e transporte; distinguir health de autorização.
  - M11.1 🟡 **DEV CASA:** teste nativo do motor aprovado, transporte autenticado ainda não. Produção permanece no último estado comprovado; não promover candidato isolado por compilação.
- [ ] 🟡 **M12** — Promover pelo fluxo vigente, conferir MAIN e runtime alvo.
  - M12.1 🟢 **Sincronização DEV CASA ↔ GitHub comprovada:** PID 24468 exit 0, HEAD 87acbc91d647, blob 0f86524a833348b16abc27d40cfc3ba381947fc6, EXACT_BYTES=True, 2/2 arquivos. Cópia local no caminho canônico; branch CASA main anterior preservada, arquivos ainda não rastreados nessa revisão. Cada novo delta exige novo readback. DEV VPS não executou esta frente; publicação MAIN e runtime continuam PENDENTES.
  - M12.2 🟡 **Gates de promoção — fila, não falha nova:** HEAD 94b33517983e, 8 jobs queued com labels `self-hosted`, `Linux`. PID 46708: runner de organização `centraldark-runner-contabo-1` online e busy; `centraldark-hostinger-1` legado offline. Não atribuir fila à indisponibilidade da Contabo, não desativar proteção. Verificar próximo HEAD e manter checks obrigatórios; pareamento anterior verde comprovado. MAIN ainda 9f3be54e9e07.
  - M12.3 🟡 **INF04.3 — webhook ingress / edição viva:** candidato DEV validado, publicação e distribuição pendentes. [Recibo estruturado #2236/7664251683](https://github.com/ServerVpss/CentralDark/pull/2236#issuecomment-7664251683), MISSION_ID CD-INFRA-SUPABASE-20261212, DELTA_ID CD-WEBHOOK-INGRESS-20261212, FINDING_ID INF04.3.1, DATA_ISO 2026-12-13T02:15:48.6816883Z. Owner `src/github-deploy-webhook.js`, base blob 5b623d43f6c8dca67d8beb69dc4416574a135645, candidato bdddc97b66bf2c6740d72a5112de9c87f8a0cf1f (linhas 14,52,67,83,102), MAIN 9f3be54e9e07, HEAD 37e0cb209af4.
    - M12.3.1 🟢 T0 HTTP401 → T1 HTTP200 ping Commander em DEV, chaves sintéticas; 20/20 verificações HTTP/Express reais em loopback, PID 47408 exit0. HMAC por origem, repository.id/full_name, rejeição cruzada, duplicada, adulteração, ref não autorizada e SHA inválido; Commander push MAIN recebe 503 e não executa sync. Ping canônico 200. Candidato `F:/.tmp/cd-mcp-api-motor-20261212/webhook-ingress-37e0cb2`, fonte SHA256 f3846d81ebd98f92c9d8c485dba2e96a0e023ad0c823f576ca7c5fd433b1e94b, teste `tests/github-deploy-webhook.test.mjs` SHA256 22597f932511c2af5b297919815dfe40b53fa3e2ba5aa99895507d6bb0f3177a. PID 38876 exit0 confirmou hashes e 56 PRs (sem outro PR no checkpoint ou arquivos do candidato); A12 PONG exit0, A13 revisão read-only PID 33496 ainda sem parecer final recuperado. Não confundir com assinatura real GitHub nem deploy.
    - M12.3.2 🟢 **Rota seletiva comprovada em DEV isolado:** `CentralDark-Core/infra/easypanel/traefik/centraldark-api.yaml` base 7a1cf1bab1873b61c0e0e3cd2de14da00eb9bdbe → candidato 0e34f27026c7fd8389559ad1550c91a142d14115, SHA256 20db73c0d161c4768aaca3d4d75d19f8eeba1fc185e2733ff97359a4262b09bd. Novo router apenas Host api.centralldark.com + Path /webhook + Method POST, backend MCP e TLS/entrypoints existentes. PID 45968: harness falhou ao remover newline de resposta vazia, cleanup PASS; corrigido parser, PID 42960 exit0: Traefik real 3.7.13 em network none, backend e certificado sintéticos, T0 418 → T1 200 em ambos entrypoints, GET/PUT e caminhos/host adjacentes negados, rotas MCP existentes preservadas, 13/13 e cleanup PASS. Não é publicação ou ping GitHub real.
    - M12.3.3 🟡 **Suíte original e despacho por SHA:** A13 PID 33496 PONG exit0 confirmou vínculo de identidade; suíte original `src/github-deploy-webhook.test.js` ampliada (blob 5f4f9a35350b0e4dc1e71f98c8fbdf6416692201, SHA256 c7bb3c551c06e7c851302be82dc6b911576ccb7793f52817c6d7b39635721448). PID 39776 exit0: 11/11 fonte + tsc do cone isolado exit0 + 11/11 dist (blob 251bd1ee2fb7425ce95d41fc70972c3616f28db2, SHA256 8b15c6ee24cc17d812b92ff1877b19ea8c70d93c159085bfa55a60de81fa285d); 20/20 HTTP anterior preservado no mesmo blob de fonte. PID 30944 exit0: 56 PRs, nenhum outro writer nos cinco caminhos; readback dos quatro artefatos. A14 PID 41312 e A15 PID 47504 revisões independentes iniciadas, pareceres finais ainda não recuperados. [Recibo completo #2236/7664335494](https://github.com/ServerVpss/CentralDark/pull/2236#issuecomment-7664335494), DATA_ISO 2026-12-13T02:22:30.439Z, DELTA_ID CD-WEBHOOK-TRAEFIK-20261212. Candidato no mesmo DEV CASA `F:/.tmp/cd-mcp-api-motor-20261212/webhook-ingress-37e0cb2`.
      - **Bloqueio material do dispatcher:** fork Commander Compose blob 51d92c717de51dcfce1d72e632884ecc09bcfe4e referencia imagem fixa `centraldark/mcp:prod-dual-protocol-20261212`, sem build. `auto-sync-main.sh` prova checkout e mantém runtime UNKNOWN; `deploy-guards-dispatcher.sh` exige origin monorepo e TARGET_SHA=current main. Não chamar o sincronizador do monorepo por evento do fork, nem confundir SHA recebido com digest executado. Próximo delta: vincular SHA promovido/digest ao owner da imagem, deduplicação e recibo de despacho no mecanismo existente. Hook 724379253 permanece inativo; publicar conjunto coerente, ping GitHub real e só então distribuição. Código/rota ainda no candidato DEV; nenhuma alteração de produção. FIXED_POINT=PENDENTE.
    - M12.3.3.1 🟢 **WEBHOOK-PIN-01 — SHA do checkout vinculado ao evento em DEV:** [recibo estruturado #2236/7664957811](https://github.com/ServerVpss/CentralDark/pull/2236#issuecomment-7664957811), 2026-12-13T03:11:25Z, MAIN c107faa8c5e8, HEAD 40de39bd38b3. Reutiliza `scripts/vps/auto-sync-main.sh` e main-pulse; --target-sha, SHA divergente/branch/lock rejeitados, recibo exato de checkout e runtime UNKNOWN; não confundir sync com deploy. PID 20140 exit0: 7 cenários de evento e regressões da suíte shell em repositórios descartáveis. PID 40680 exit0: 13/13 src, tsc do cone isolado, 13/13 dist; hashes no recibo. Erro inicial de interpolação e incompatibilidade ESM Node18 da fixture preservados no RASTRO e corrigidos. A15 PONG exit0; A14 sessão indisponível; A18 PONG recuperado e confirma lacuna source SHA/digest. Candidato no mesmo webhook-ingress-37e0cb2, backups pin-delta-baseline/pin-receipt-test-baseline. Próximo cursor M12.3.3.2: owner/digest do Commander, entrega/replay e seleção de serviços. Commander push 503 até prova; hook inativo. Publicação no PR comprovada em M12.3.4; FIXED_POINT=PENDENTE.
    - M12.3.4 🟡 **WEBHOOK-PROMOTION-01 — publicação solicitada pelo CHEFE:** [registro permanente de 29 campos #2236/7665419941](https://github.com/ServerVpss/CentralDark/pull/2236#issuecomment-7665419941), [commit df39b1594e39](https://github.com/ServerVpss/CentralDark/commit/df39b1594e395b357fbb1c2afabc0f1b792bb6ba). PID 46828 exit0, 57 PRs, sem escritor concorrente nos sete caminhos; sete blobs conferidos após criação e HEAD/branch confirmados pela API. Auto Merge squash preservado. PID 41396 exit0: Contabo MCP healthy/HTTP200, SSL verify 0, hook 724379253 inativo, URL e JSON/push confirmados; GET /webhook 418 não comprova POST. [Falha Nix do HEAD anterior](https://github.com/ServerVpss/CentralDark/actions/runs/49058988913/job/150906049240): import release-feed-dev ausente no recorte `nix/webapp.nix:7-18`; A19 PID 28684 em revisão, PONG final pendente. Corrigida perda de caracteres observada na linha M12.3.3.1, sem apagar a prova anterior. MAIN, imagem/digest e publicação Contabo ainda PENDENTES; manter hook inativo, não ativar antes de ping e despacho aprovados. INF04.3 do [owner de infraestrutura](../../../infra/easypanel/README.md) referencia esta frente. Próximo passo: aplicar delta Nix no owner após verificar concorrência, promover pelo gate existente, microdeploy e prova real. FIXED_POINT=PENDENTE.
- [ ] ⚪ **M13** — Testar rollback, consolidar receitas no owner, concluir ROADMAP/CHECKLIST e preservar SHA final.

### Checkpoint técnico recuperável

- [Commit de mutação](https://github.com/ServerVpss/CentralDark/commit/c056877dd743df7e27c4a322badcd01d6b323e70): classificador de desvios e correção de falso verde de deploy; mensagem registra contraprova de transporte por hash, sem deploy.
- [#2255 / recibo histórico](https://github.com/ServerVpss/CentralDark/commit/2dfb0aefb7207cc8b56dd7a3740b59284886043f): mensagem registra build/typecheck, HTTP/OAuth src/dist 26/26, envelopes 40/40, microdeploy 23/23 e Linux 10/10 em DEV. Não extrapolar a prova para a MAIN atual ou produção.
- [Rastro presença #2236](https://github.com/ServerVpss/CentralDark/pull/2236#issuecomment-7539601561): intervalo de manutenção de 60 s e janela de presença 45 s; a proposta 30 s requer prova no runtime autorizado. Preservar SSE; não trocar Supervisor, token ou rota por inferência.
- [Rastro de regressão de Zod](https://github.com/ServerVpss/CentralDark/pull/2236#issuecomment-7472371533): restauração Zod 3 anteriormente provada; mudanças posteriores reintroduziram incompatibilidade. Recuperar último verde e confirmar o pin efetivamente consumido antes de novo build.

Aprovações acima se referem à leitura de fonte/contrato e recuperação de recibos históricos, não a novos testes de runtime. Nenhum build, deploy, mudança de instalação, credencial, processo ou baseline executado por esta inclusão documental. Resolver intenções e gates no RASTRO antes de editar código.

### Receitas verificáveis e fontes (reusar, evoluir no owner)

- [CentralDark-Core/CENTRALDARK_AI_BOOT.yaml](https://github.com/ServerVpss/CentralDark/blob/5737e152d71d65c64ec7703c662c084efa6177ea/CentralDark-Core/CENTRALDARK_AI_BOOT.yaml)
- [CentralDark-Core/LEIA-ME-IA.md](https://github.com/ServerVpss/CentralDark/blob/5737e152d71d65c64ec7703c662c084efa6177ea/CentralDark-Core/LEIA-ME-IA.md)
- [CentralDark-Core/RULES.md](https://github.com/ServerVpss/CentralDark/blob/5737e152d71d65c64ec7703c662c084efa6177ea/CentralDark-Core/RULES.md)
- [CentralDark-Core/.agents/skills/centraldark-operational-method/SKILL.md](https://github.com/ServerVpss/CentralDark/blob/5737e152d71d65c64ec7703c662c084efa6177ea/CentralDark-Core/.agents/skills/centraldark-operational-method/SKILL.md)
- [CentralDark-Core/docs/BRAIN/00-MAPA-SISTEMA/CHECK-LIST-DIARIO.md](https://github.com/ServerVpss/CentralDark/blob/5737e152d71d65c64ec7703c662c084efa6177ea/CentralDark-Core/docs/BRAIN/00-MAPA-SISTEMA/CHECK-LIST-DIARIO.md)
- [CentralDark-Core/docs/ARQUITETURA/CENTRALDARK-TRIGGER-FABRIC/RASTRO.md](https://github.com/ServerVpss/CentralDark/blob/5737e152d71d65c64ec7703c662c084efa6177ea/CentralDark-Core/docs/ARQUITETURA/CENTRALDARK-TRIGGER-FABRIC/RASTRO.md)
- [CentralDark-Core/apps/modulos/mcp/README.md](https://github.com/ServerVpss/CentralDark/blob/5737e152d71d65c64ec7703c662c084efa6177ea/CentralDark-Core/apps/modulos/mcp/README.md)
- [CentralDark-Core/apps/modulos/mcp/docs/ARQUITETURA.md](https://github.com/ServerVpss/CentralDark/blob/5737e152d71d65c64ec7703c662c084efa6177ea/CentralDark-Core/apps/modulos/mcp/docs/ARQUITETURA.md)
- [CentralDark-Core/apps/modulos/mcp/package.json](https://github.com/ServerVpss/CentralDark/blob/5737e152d71d65c64ec7703c662c084efa6177ea/CentralDark-Core/apps/modulos/mcp/package.json)
- [CentralDark-Core/apps/modulos/mcp/src/mcp-server.js](https://github.com/ServerVpss/CentralDark/blob/5737e152d71d65c64ec7703c662c084efa6177ea/CentralDark-Core/apps/modulos/mcp/src/mcp-server.js)
- [CentralDark-Core/apps/modulos/mcp/src/device-pairing.js](https://github.com/ServerVpss/CentralDark/blob/5737e152d71d65c64ec7703c662c084efa6177ea/CentralDark-Core/apps/modulos/mcp/src/device-pairing.js)
- [CentralDark-Core/apps/modulos/mcp/tests/device-pairing.test.mjs](https://github.com/ServerVpss/CentralDark/blob/5737e152d71d65c64ec7703c662c084efa6177ea/CentralDark-Core/apps/modulos/mcp/tests/device-pairing.test.mjs)
- [CentralDark-Core/apps/modulos/mcp/tests/centraldark-capabilities.test.mjs](https://github.com/ServerVpss/CentralDark/blob/5737e152d71d65c64ec7703c662c084efa6177ea/CentralDark-Core/apps/modulos/mcp/tests/centraldark-capabilities.test.mjs)
- [RASTRO do módulo e missões existentes](https://github.com/ServerVpss/CentralDark/pulls): recuperar PR equivalente pelo owner; preservar o fio vigente e não abrir PR concorrente.

**Receita técnica de referência:** Na raiz mcp do candidato identificado, restaurar dependências com o lockfile existente, executar `npm run typecheck`, `npm run build` e a suite dirigida (por exemplo `node --test tests/device-pairing.test.mjs` e `node --test tests/centraldark-capabilities.test.mjs`). Registrar exit code e paridade src/dist. Confirmar o entrypoint `node dist/index.js` apenas em instância DEV autorizada e isolada; não iniciar segundo servidor sobre portas/sessões ativas. Verificar /health, catálogo e chamadas autenticadas positivas/negativas. Os comandos de package.json foram lidos; não executados nesta rodada documental. Rollback pelo último artefato/commit comprovado, preservando sessão, dados e configuração.

### Régua do FIXED_POINT

Concluir 100% dos critérios obrigatórios do escopo; preservar suite, cenários positivos, negativos e adversariais, regressão, mutação controlada, contraprova independente e rastreabilidade; mínimo de 30 cenários integrados quando a missão material exigir essa régua do CHEFE. Registrar prova de runtime real quando aplicável, publicação e readback no mesmo HEAD, e rollback comprovado quando houver mudança operacional. Sem falso verde, sem afrouxar gates. Ao concluir, ROADMAP e CHECKLIST ficam CONCLUIDOS e o snapshot final é preservado na MAIN antes de substituir somente o bloco da missão no mesmo arquivo.

