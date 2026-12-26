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
MAIN_BASE: 5737e152d71d65c64ec7703c662c084efa6177ea
BOOT_BLOB: 6d374990c2d143f92a41affded3ea51950d37f69
LEIA_BLOB: bf655a95352755ea97b519cec5a463d9397c31af
OWNER_CURRENT: CentralDark-Core/apps/modulos/mcp
OWNER_TREE: fb70bd90a464f3ee29380d912a56b5ef59cde40c
PR_RASTRO: "2236; 2255 (recibo histórico)"
CHECKPOINT_PATH: CentralDark-Core/apps/modulos/checkpoint/mcp.md
LAST_CLOSED_MAIN_SHA: PENDENTE_RECUPERAR_ULTIMO_VERDE
LAST_RELEVANT_COMMIT: c056877dd743df7e27c4a322badcd01d6b323e70
CHECKLIST_PROVED: 3/13
FIXED_POINT: PENDENTE
NEXT_CURSOR: "Recuperar o escritor e HEAD do #2236; validar o intervalo de presença autenticada e a paridade src/dist antes de promover qualquer delta."
```

Prioridade inicial: 23 commits de desenvolvimento não merge/não atualização automática de dependências na janela de atividade de 02–09/12/2026, medida no levantamento anterior. Atividade Git não é frequência de uso nem prova de execução. Não reiniciar missões técnicas já existentes nem descartar seus verdes; reconciliar seus recibos ao mesmo arquivo.

### Arquitetura atual e raízes

Fonte `CentralDark-Core/apps/modulos/mcp/`: `src/` (inclui mcp-server.js, device-pairing.js e tools), `dist/` (artefato versionado, entrypoint dist/index.js), `tests/`, `scripts/`, `docs/`, `CentralDark-DesktopCommanderMCP/`. O package.json fixa o pacote @centraldark/mcp 0.3.0 e o comando start. Os documentos antigos descrevem dist como única fonte e PM2 como instalação histórica; não usar isso como prova do runtime atual. A arquitetura operacional exige OAuth, autorização por rota, isolamento do proprietário do dispositivo e um executor por sessão. Medir Casa/VPS, imagem, catálogo e transporte sem copiar credenciais; preservar a rota de produção até a promoção autorizada.

A localização física deve ser resolvida no ambiente autorizado. Na Casa, manter este arquivo na pasta checkpoint irmã do módulo, sincronizado com a revisão canônica. Não criar outra cópia ativa por máquina/agente. Dados persistentes e credenciais ficam fora do Git.

### Roadmap

| Fase | Entrega | Estado |
| --- | --- | --- |
| 01 | Identificar fonte, artefato, contratos e últimos recibos | APROVADO_DOCUMENTAL |
| 02 | Recuperar o RASTRO/HEAD ativo e reconciliar mudanças src/dist | PENDENTE |
| 03 | Corrigir compatibilidade do motor, presença e pareamento no owner | PENDENTE |
| 04 | Provar catálogo, OAuth, autorização, tools/list e chamadas autorizadas | PENDENTE |
| 05 | Validar DEV, contraprova, publicação e readback do runtime | FUTURO |

### Checklist cumulativo (3/13 comprovados)

#### Fonte e continuidade
- [x] Identificar owner mcp e árvore na MAIN fixada.
- [x] Ler README, arquitetura e package.json; distinguir fonte de runtime.
- [x] Recuperar referência dos deltas históricos #2236 e #2255.
- [ ] Revalidar HEAD, escritor e cursor de cada frente no RASTRO correspondente.

#### Contrato técnico
- [ ] Reconciliar pares src/dist e entradas reais do servidor.
- [ ] Provar compatibilidade do DesktopCommanderMCP (schemas, Zod e versão consumida).
- [ ] Validar OAuth, isolamento por proprietário, pareamento, consentimento e revogação.
- [ ] Validar heartbeat autenticado com expiração e recuperação.
- [ ] Validar catálogo e chamadas permitidas; preservar guardas de ações destrutivas.

#### Provas e entrega
- [ ] Executar suites pertinentes ao HEAD, casos negativos e contraprova.
- [ ] Provar runtime DEV CASA, imagem/artefato e transporte; distinguir health de autorização.
- [ ] Promover pelo fluxo vigente, conferir MAIN e runtime alvo.
- [ ] Testar rollback, consolidar receitas no owner, concluir ROADMAP/CHECKLIST e preservar SHA final.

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

## Continuidade do MCP administrativo - OAuth e tunel (25/12/2026 BRT; 26/12 UTC)

**Missao:** CD-MCP-ADMIN-OAUTH-TUNNEL-20261226. Escopo: MCP geral interno / DEV Contabo, nao DesktopCommanderMCP comercial. Este delta preserva integralmente o checkpoint anterior e os recibos historicos. PR #2236 fechado; este e o novo fio documental, sem merge nesta etapa. Owner operacional: MCP existente; escritor desta entrega: ChatGPT via GH CLI da Casa, sem alterar checkout ativo.

**Aceite CHEFE:** manter a tela de login e o 401 no dominio externo para clientes futuros; conectar o MCP administrativo do workspace por tunel autorizado sem login manual redundante, apenas apos comprovar mecanismo nativo e identidade/permissoes. Meta informada: 168 ferramentas; contagem ainda nao medida. Nao tratar credencial do tunel como identidade de usuario nem remover verificacao de acesso.

### Roadmap cumulativo e HUD da missao

- C01 PASS - cliente runtime v0.0.23 instalado (readback binario 4076364); chave carregada de forma mascarada na sessao SSH (32680).
- C02 PASS - MCP DEV 127.0.0.1:9102/mcp identificado, exige Bearer; dominio antigo mcp-dev sem resposta nos testes efetuados.
- C03 PASS focal - mudar origem OAuth e regra do Traefik existentes; metadata 200, issuer correto, autorizacao redireciona, tela 200, 401 preservado, Cockpit 200.
- C04 PENDENTE - login/consentimento do cliente real, escopo administrativo e tools/list; verificar recurso canonico /api/mcp e alias /mcp.
- C05 PENDENTE - conexao do tunel e identidade/autorizacao suportada, sem segundo login manual; nao houve implementacao de mTLS ou outro mecanismo neste delta.
- C06 PENDENTE - contagem real de ferramentas (meta 168), contraprova de acesso negado e registro de persistencia do runtime no owner; CI/MAIN e FIXED_POINT.

**Enderecos:** [MCP admin](https://admin.centralldark.com/mcp), [consentimento](https://admin.centralldark.com/mcp-autorizar), [metadata](https://admin.centralldark.com/.well-known/oauth-protected-resource). O 401 anuncia o metadata novo; o resource declarado e /api/mcp. O cliente de teste foi registrado e /authorize retornou 302; tela de consentimento respondeu HTTP 200. Nao confundir com login final. Um teste via urllib retornou 403; a repeticao via curl confirmou as respostas acima. A causa da divergencia de cliente nao foi medida.

**Delta operacional realizado na VPS:** `/srv/centraldark/mcp-dev.override.yml` (MCP_PUBLIC_URL); `/etc/easypanel/traefik/config/centraldark-admin-mcp.yaml` (encaminhamento exato de /mcp, /api/mcp, /authorize, /token, /register e endpoints de descoberta OAuth). Compose validado, apenas servico DEV recriado. Cockpit preservado. Nao foi removido DNS antigo; URL anterior apenas substituida na configuracao DEV. Rollback operacional previsto no executor; nao acionado. Nao publicar segredo, chave OpenAI, Bearer, cookies, OAuth state ou registros de sessao.

**NEXT_CURSOR:** concluir C04/C05 pelo cliente real, preservar 401 externo e registrar resultado positivo/negativo; somente entao validar C06. Nao reinstalar cliente, nao refazer C01-C03 sem mudanca material. Credencial carregada em sessao interativa nao prova persistencia. Status de tunel ativo nao confirmado.

**Proveniencia:** BOOT blob 240374de45674bece4b1381aa6ddad9384de6fae; LEIA blob 63aa1df0330fd86c2a03febbd6879e63aa55f76c; Skill Mae blob e47551cdb230dd8abb9052e2719c56fa64224337. MAIN medida no GH da Casa: c6ff45f39fc0f87e463c6664ded2d0054f7e1b89. Os HEAD_SHA abaixo sao a revisao fonte observada antes do commit documental, nao SHA de deploy. Hashes de fonte Git nao sao hashes de configuracoes operacionais externas. A publicacao do PR nao comprova CI, merge ou deploy.

### !MCCC - recibos de 29 campos

```yaml
MISSION_ID: "CD-MCP-ADMIN-OAUTH-TUNNEL-20261226"
CHECKPOINT_ID: "CD-MCP-CHECKPOINT"
DELTA_ID: "D01-DOMINIO-ADMIN-E-TUNEL"
FINDING_ID: "F01-OAUTH-DOMINIO"
DATA_ISO: "2026-12-26T02:33:26.537315+00:00"
AGENTE: "ChatGPT / GH CLI Casa SEGREDO"
OWNER: "CentralDark-Core/apps/modulos/mcp (MCP geral interno, nao fork comercial)"
REPO: "ServerVpss/CentralDark"
BRANCH: "docs/mcp-admin-oauth-tunnel-rastro-20261226"
MAIN_SHA: "c6ff45f39fc0f87e463c6664ded2d0054f7e1b89"
HEAD_SHA: "c6ff45f39fc0f87e463c6664ded2d0054f7e1b89"
BLOB_SHA: "24525b6831300f9835949f59bfa72d01b9d9b915"
ARQUIVO: "CentralDark-Core/apps/modulos/mcp/src/oauth.js"
LINHA: "322-340 (MAIN; runtime DEV distinto); config.js:79; index.js:617-657"
DESCOBERTA: "O 401 de /mcp anunciava metadata do antigo mcp-dev; o host novo encaminhava apenas /mcp, demais rotas davam 404."
HIPOTESE: "Alinhar MCP_PUBLIC_URL e rotas OAuth no mesmo DEV preserva o Bearer e o Cockpit."
CAUSA: "MCP_PUBLIC_URL antigo no override Compose DEV e regra Traefik restrita a /mcp."
BASELINE_T0: "Contabo: /mcp 401 com resource_metadata antigo; metadata e /authorize no host novo 404; porta 9102 loopback com 401; origem antiga sem resposta."
MENOR_DELTA: "Na VPS, substituir MCP_PUBLIC_URL no override DEV, validar Compose e recriar somente o servico mcp; ampliar a regra existente para endpoints OAuth e alias /api/mcp. Nao alterar o Cockpit nem a autorizacao."
TESTE: "RDC Casa SSH PID 30988 exit 0: issuer novo no DEV e regra aplicada. VPS PIDs 4148439, 4150782, 4152888: metadata e issuer corretos, /mcp e /api/mcp 401, /mcp-autorizar e /sala-controle 200. Registro OAuth de cliente de teste PID 4151981: sucesso; authorize 302."
RESULTADO_T1: "Dominio https://admin.centralldark.com funcional para descoberta OAuth; login/consentimento final e tools/list autenticado ainda nao comprovados. SHA-256 refere-se a fonte Git relida, nao ao runtime."
CONTRAPROVA: "Sem Bearer, ambos aliases mantiveram 401; Cockpit continuou 200. /authorize sem client_id devolve 400 invalid_client, comportamento esperado. Nao houve retirada de autenticao."
EVIDENCIA_SHA256: "138f5b51bafb2a09bca32ac07f9bd4c9b390f6145e986d389a4766eb2d0af3e9"
RECIBO: "https://github.com/ServerVpss/CentralDark/blob/c6ff45f39fc0f87e463c6664ded2d0054f7e1b89/CentralDark-Core/apps/modulos/mcp/src/oauth.js"
STATUS: "PASS_FOCAL_OAUTH_ROTAS; PENDENTE_LOGIN_E_CATALOGO"
DEPENDENCIAS: "Mesmo container centraldark_mcp_dev-mcp-1, Compose e Traefik existentes; OAuth/PKCE; validar fluxo cliente real e escopo admin."
ULTIMO_PASS: "Metadata publica 200, issuer novo, 401 preservado; tela de consentimento HTTP 200; Cockpit 200."
NEXT_CURSOR: "Abrir conector no ChatGPT com https://admin.centralldark.com/mcp, autenticar via fluxo oficial, conferir consentimento e tools/list com contagem real."
FIXED_POINT: "PENDENTE: login OAuth completo, catalogo administrativo, persistencia do delta operacional e CI/MAIN nao comprovados."
```

```yaml
MISSION_ID: "CD-MCP-ADMIN-OAUTH-TUNNEL-20261226"
CHECKPOINT_ID: "CD-MCP-CHECKPOINT"
DELTA_ID: "D01-DOMINIO-ADMIN-E-TUNEL"
FINDING_ID: "F02-TUNEL-ESTADO"
DATA_ISO: "2026-12-26T02:33:26.537315+00:00"
AGENTE: "ChatGPT / GH CLI Casa SEGREDO"
OWNER: "CentralDark-Core/apps/modulos/mcp (MCP geral interno, nao fork comercial)"
REPO: "ServerVpss/CentralDark"
BRANCH: "docs/mcp-admin-oauth-tunnel-rastro-20261226"
MAIN_SHA: "c6ff45f39fc0f87e463c6664ded2d0054f7e1b89"
HEAD_SHA: "c6ff45f39fc0f87e463c6664ded2d0054f7e1b89"
BLOB_SHA: "22e3ff0af2fadcb92f6f5bacb612f697131fd135"
ARQUIVO: "CentralDark-Core/apps/modulos/mcp/src/index.js"
LINHA: "646-657 e 815 em diante (challenge OAuth de /mcp na MAIN; runtime precisa ser comparado)"
DESCOBERTA: "Cliente OpenAI tunnel runtime instalado na Contabo, chave carregada em sessao SSH interativa; MCP DEV exige Bearer. A sessao ainda nao teve conexao e catalogo autenticado comprovados."
HIPOTESE: "O cliente de tunel pode fornecer acesso com autorizacao suportada sem segundo login manual, mantendo o dominio externo protegido; validar contrato oficial antes de qualquer alteracao."
CAUSA: "Destino administrativo retornava 401 sem Bearer; identidade e autorizacao por workspace/tunel ainda nao validadas de ponta a ponta."
BASELINE_T0: "VPS 4097241: 127.0.0.1:9102/mcp 401 e 0 processos tunnel-client antes da tentativa."
MENOR_DELTA: "Instalado tunnel-client-runtime 0.0.23; chave inserida de forma mascarada e apenas em sessao SSH; enviado comando de inicio ao MCP DEV ja existente. Nenhuma credencial persistida nesta documentacao."
TESTE: "VPS 4076364 confirmou 0.0.23, git SHA 72a71696e39463b60e1b9a9eb87fe98d75c3aec1. Casa 32680: CHAVE_CARREGADA, sem revelar valor. Casa 9904: comando enviado uma vez; conexao nao comprovada."
RESULTADO_T1: "Instalacao e presenca da variavel na sessao: PASS; processo ativo, autenticacao do tunel e tools/list: UNKNOWN. Hash deste recibo identifica fonte Git, nao binario nem chave."
CONTRAPROVA: "MCP publico e alias continuaram 401 sem credencial apos alteracao de dominio; nao houve bypass do Bearer, nem teste destrutivo."
EVIDENCIA_SHA256: "7877605c485b250be9aede079baff48d825437da1329faf5530b5251a2aa0273"
RECIBO: "https://github.com/ServerVpss/CentralDark/blob/c6ff45f39fc0f87e463c6664ded2d0054f7e1b89/CentralDark-Core/apps/modulos/mcp/src/index.js"
STATUS: "PASS_INSTALACAO_E_ENTRADA_MASCARADA; PENDENTE_CONEXAO"
DEPENDENCIAS: "Tunel tunnel_...6744 (ID completo no workspace OpenAI autorizado); cliente OpenAI, credencial autorizada em sessao existente, MCP DEV local 9102 e politica de acesso do workspace."
ULTIMO_PASS: "Versao instalada 0.0.23; CHAVE_CARREGADA; desafio 401 ativo no MCP."
NEXT_CURSOR: "Revalidar processo/tunel e status oficial; confirmar identidade e permissoes do workspace, depois autenticar sem expor credenciais; validar catalogo read-only. Nao desligar autenticacao nem presumir conexao."
FIXED_POINT: "PENDENTE: conexao ativa, autenticacao real e contagem de 168 ferramentas nao medidas."
```
