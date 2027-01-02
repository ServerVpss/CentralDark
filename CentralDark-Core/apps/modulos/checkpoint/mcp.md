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



### RASTRO — Reconciliação MCP VPS pós-merge #2332

```yaml
MISSION_ID: "CD-MCP-ADMIN-OAUTH-TUNNEL-20261226"
CHECKPOINT_ID: "MCP-REMOTE-PARITY-20261218"
DELTA_ID: "CD-PR2332-VPS-CANONICAL-BUSCAR-EXECUTAR-20261228"
FINDING_ID: "CD-MCP-VPS-DIVERGENT-ADAPTER-MANIFEST"
DATA_ISO: "2026-12-28T19:40:00Z"
AGENTE: "Jarvis/Dot escritor; frentes independentes adaptador, manifesto, dispatcher, Gateway nativo e contraprova"
OWNER: "CentralDark MCP / Hermes Gateway"
REPO: "ServerVpss/CentralDark"
BRANCH: "main (PR #2332 integrado; reconciliacao focal VPS sem novo commit)"
MAIN_SHA: "809be03f9c3b8a2a84e494d3ed7f83129ff9dd1f"
HEAD_SHA: "f65c8c21438e443bff39314475d9cfd45da8e600 (checkout VPS; alteracoes locais preservadas)"
BLOB_SHA: "73d69f103be63b711ab0c314914e5e7a177ad88e (adapter MAIN); SHA256 candidato operacional f73ca84ee55c5d19117ad39703b0911928dab51e4cc967c62a4eb1540f96f8c3; manifesto 24e5d31be487a4b4d962946f9d7a5354505b70116f5e088139442e4fc47fdff8"
ARQUIVO: "CentralDark-Core/apps/modulos/mcp/src/tools/core/hermes_delegar_tarefa.js e manifesto-destrutivas.json montado no MCP"
LINHA: "inputSchema, normalizeCanonicalGatewayInput, classifier, dispatcher read handlers e descricao da entrada Hermes no manifesto"
DESCOBERTA: "MAIN ja tinha buscar/executar; runtime real consumia src antigo mais controles locais do canario; dist nao e entrypoint ativo. Manifesto externo e consumido pelo container."
HIPOTESE: "Mapear as duas acoes canonicas aos handlers de leitura provados preservando os controles locais de operacao e recibos."
CAUSA: "Divergencia local por checkout f65c8c2; copiar MAIN integralmente retiraria controles de operacao/recibo da VPS. Nao fazer reset ou merge historico."
BASELINE_T0: "Adapter SHA256 1351aa64d8660b48d1e0d6ea4a8f6cc4bf5952e3cc0d76afed56219057a58caa; manifesto ativo 3c5ec5b9c1699e4b395a0587ee1526327a8f8e75642af6f1594106eb23f6383a; 159 ferramentas, 23 destrutivas, 16 rotas, fingerprint b526d18f8701a14ec3a2628ae71ee3af04b67e75d538e9c3ae0ca0ca2b7835aa."
MENOR_DELTA: "Acoes publicas buscar/executar nas leituras; validacao estrita por query ou name; aliases anteriores internos apenas. Manifesto muda exclusivamente descricao Hermes; gates, subacoes e demais entradas preservados. Recarregado somente MCP existente."
TESTE: "Node --check e 19/19 testes MAIN hermes-native e hermes-dynamic-health-read, container isolado sem rede/credencial. Dez consultas reais HTTP200: 5 por conector."
RESULTADO_T1: "Busca 4 ferramentas EasyPanel, descricao OmniRoute, 5 procedimentos, 2 projetos, saude OmniRoute 3.8.55 sem circuitos degradados em ambas as conexoes. Identidade de container MCP preservada e novo start; Hermes mesmo start. Runtime hashes conferidos."
CONTRAPROVA: "Testes MAIN rejeitam nomes antigos e argumentos indevidos; catalogo 159/23/16 e fingerprint integral preservados nos dois conectores, autoria e permissao nao ampliadas. Reinicio perdeu sessao stdio temporariamente; nova leitura passou. Nenhuma mutacao de provider. Dist antigo preservado pois guard dist nao tem operação local; sem alegar paridade completa."
EVIDENCIA_SHA256: "c5197f41fe6a06132850b14217b50df45bb08f4ff80bd33c29c80c36496bfece"
RECIBO: "https://github.com/ServerVpss/CentralDark/pull/2332 ; fonte oficial https://github.com/ServerVpss/CentralDark/blob/809be03f9c3b8a2a84e494d3ed7f83129ff9dd1f/CentralDark-Core/apps/modulos/mcp/src/tools/core/hermes_delegar_tarefa.js ; 19 testes + 10 leituras reais + readback hashes."
STATUS: "APROVADO para buscar/executar leitura na VPS e duas conexoes; PENDENTE convergencia total src/dist e execucao administrativa integral."
DEPENDENCIAS: "Gateway Hermes nativo /v1/mcp/tools e /read; dispatcher e manifesto ativos existentes; OAuth/stdio; EasyPanel e OmniRoute. Sem nova permissao."
ULTIMO_PASS: "19/19 e 10/10; catalogo e Hermes preservados; rollback candidato guardado."
NEXT_CURSOR: "Unificar todas as ferramentas do Gateway pelas duas acoes, reutilizar gate de operacao nativo; preservar outras interfaces de missao, provas e contraprovas. Concluir canario mutante somente apos autorizacao real e prova. Planejar convergencia dos demais deltas e deploy pelo conector depois."
FIXED_POINT: "APROVADO no subescopo de nomenclatura e leituras comprovadas; FALSE no MCP integral."
```


### RASTRO — Retirada canário legado e interface pública Gateway

```yaml
MISSION_ID: "CD-MCP-ADMIN-OAUTH-TUNNEL-20261226"
CHECKPOINT_ID: "MCP-REMOTE-PARITY-20261218"
DELTA_ID: "CD-PR2332-RETIRE-OLD-CANARY-TWO-ACTIONS-20261228"
FINDING_ID: "CD-MCP-LEGACY-CANARY-RETIRED"
DATA_ISO: "2026-12-28T19:54:00Z"
AGENTE: "Jarvis/Dot escritor; setores adapter, dispatcher, policy, native gateway e contraprova independente"
OWNER: "CentralDark MCP / Hermes Gateway"
REPO: "ServerVpss/CentralDark"
BRANCH: "main; reconciliacao focal em producao; PR #2332 integrado"
MAIN_SHA: "b1b73d1b2ece83ab94603d89452be7be6cc951d3"
HEAD_SHA: "f65c8c21438e443bff39314475d9cfd45da8e600 (checkout VPS preservado; novo delta local)"
BLOB_SHA: "SHA256 adapter 99544c2b6342db02a24203e9361394bdcc2863a356aeca62ac8ff7629b7a93d9 ; dispatcher 8160e4ff266867ee8c24cdd911eabd0e4e7a310b6222d58d5993f4427bd272f3 ; manifesto c001fa0a7cc6030011227c61213dd6e5384ad1b01ee31475b65b436bd2ee7d33"
ARQUIVO: "CentralDark-Core/apps/modulos/mcp/src/tools/core/hermes_delegar_tarefa.js, src/tools/core/mcp-admin.js e manifesto-destrutivas.json ativo"
LINHA: "schema acao; normalizeInvocation no owner; guarda normalizada; historicoSubacoesEncerradas"
DESCOBERTA: "Canario antigo cancelado permanecia publicamente admitivel e manifesto registrava admission_only; CHEFE determinou retirar caminho executavel, preservando historia."
HIPOTESE: "Remover nova admissao e nomes antigos, conservar recibos v1/v2 e guard; usar somente buscar/executar para ferramentas Gateway."
CAUSA: "Divergencia entre runtime local e interface canonica; canario antigo nao e criterio de execucao geral."
BASELINE_T0: "Adapter f73ca84ee55c5d19117ad39703b0911928dab51e4cc967c62a4eb1540f96f8c3; manifesto 24e5d31be487a4b4d962946f9d7a5354505b70116f5e088139442e4fc47fdff8; catalogo 159/23/16, fingerprint b526d18f8701a14ec3a2628ae71ee3af04b67e75d538e9c3ae0ca0ca2b7835aa."
MENOR_DELTA: "Eliminar a admissao e acao publicas legadas; preservar subacao estruturada interna em quarentena, consulta de recibos e guard. Mover recibo do prepare integral para historico nao autoritativo. Normalizar payload interno antes da guarda. Recarregar somente MCP."
TESTE: "24/24 SRC integrado e 24/24 DIST em bancada isolada; QA independente 19/19 SRC; dispatcher binding 2/2 isolado; suite ampla 9/14 base e candidato, mesmas cinco falhas conhecidas, zero regressao nominal; Docker target canario zero containers/servicos/redes/volumes; 6/6 leituras HTTP200 e 4/4 entradas legadas rejeitadas."
RESULTADO_T1: "MCP real recuperado com tres SHA idênticos aos candidatos; catalogo 159/23/16 e fingerprint iguais nos dois conectores; busca EasyPanel 4, listProjects 2, saude OmniRoute 200; prepare_gateway_canary e executar_gateway rejeitados por schema em ambos. A2A status/delegar/consultar preservados. Hermes nao reiniciado nesta fatia."
CONTRAPROVA: "Canario antigo sem alvo e nova admissao removida; consulta historica v1/v2 GET-only comprovada em fixture, nenhum efeito real. 5 falhas da suite ampla identicas na base e candidato; dist live antigo nao copiado porque guard dist nao tem consumeAuthorizedOperation."
EVIDENCIA_SHA256: "6b835b9c6b2e7b2e057f18cd3fd7b910aac499b7ff63fa30c3c11a6ef82c9538"
RECIBO: "https://github.com/ServerVpss/CentralDark/pull/2332#issuecomment-8162140823 ; logs baseline 38df2ff57a2b22bab7b12b9bdca77757d7726fcb075eba3ad305f276d1d129bf, candidato a37d8bf9788f5c1826fe1037843f029b245d6821c857888db75c05a8dd81a4d6; readback real 6+4."
STATUS: "APROVADO: retirada do canario legado e duas acoes publicas para Gateway; PENDENTE execucao generica administrativa autorizada e paridade src/dist integral."
DEPENDENCIAS: "Guard existente, manifesto ativo, perfil default Hermes, fila native Runs, OAuth/stdio e receptor de aprovacao nativa exata ainda pendente."
ULTIMO_PASS: "24/24 em bancada e 6/6 positivos + 4/4 negativos reais; catalogo preservado; sem mutacao em provider."
NEXT_CURSOR: "Candidato Gateway exact dispatch isolado passou com native allow sintetico sem provider real; preparar admissao generica pendente via mesmo FIFO, sem efeito, approval independentemente atribuivel, sem reutilizar grant expirado; depois validar matrix completa e efeito autorizado."
FIXED_POINT: "APROVADO retirada da admissao antiga e interface publica; FALSE para execucao integral."
```


### RASTRO — Bancada integrada da autorização e execução nativas

```yaml
MISSION_ID: "CD-MCP-ADMIN-OAUTH-TUNNEL-20261226"
CHECKPOINT_ID: "MCP-REMOTE-PARITY-20261218"
DELTA_ID: "CD-PR2332-INTEGRAL-CONFIG-NATIVE-BENCH-20261228"
FINDING_ID: "CD-MCP-INTEGRAL-CONFIG-NATIVE-BENCH-PASS"
DATA_ISO: "2026-12-28T20:15:00Z"
AGENTE: "Jarvis/Dot escritor; cinco setores: native router, adapter, guard/owner, fiscal policy, contraprova independente"
OWNER: "CentralDark MCP / Hermes Gateway"
REPO: "ServerVpss/CentralDark"
BRANCH: "main; PR #2332 integrado; bancada e reconciliacao focal, sem publicacao"
MAIN_SHA: "b1b73d1b2ece83ab94603d89452be7be6cc951d3"
HEAD_SHA: "MCP checkout f65c8c21438e443bff39314475d9cfd45da8e600; Hermes native 2c53bc24 (prefixo observado), ambos preservados"
BLOB_SHA: "SHA256 adapter04a79ce8356b9a80a951b83196ee866d2f955c5db5e41fd799a8012e12294e5e; guard ae11eec3b64dfca025c78b1b026a158f540e405cfe4d5daa67388cc9391d1d81; manifesto45b31797301ee34aa810b734631c6dd396c3fa531259f37731b3e468c1ce1611; manifest native a9edf7bbf5e3330d31178094cc622f11de68b7ed55706b7f8e797a4d1019f806"
ARQUIVO: "CentralDark-Core/apps/modulos/mcp/src/tools/core/hermes_delegar_tarefa.js, src/tools/core/mcp-admin.js, src/lib/admin-guard.js, manifesto-destrutivas.json; gateway native Runs/FIFO, ledger/restore, config_loader e dispatcher nativo."
LINHA: "Contrato BUSCAR/EXECUTAR; pedido exato; autorizacao individual nativa; revalidacao config/owner/schema/args/conexao; CAS one-use antes do dispatch."
DESCOBERTA: "Candidato integrado real HTTP+WS com provider ficticio executa uma vez apos decisao nativa, sem LLM; tunnel stdio nao propaga conta verificada. A entrada HTTP OAuth existente propaga identidade valida. Runtime real tem sete arquivos com conflitos materiais de rebase."
HIPOTESE: "Reutilizar mesma fila/dispatcher, sem outra ferramenta publica ou gateway. Separar recibo approval-only de pedido de efeito; preservar historico e ultima leitura comprovada."
CAUSA: "Gate de execucao generica e divergencia local do runtime; nao confundir transport OpenAI autenticado com identidade de conta. Native owner real 127.0.0.1:8642 hermes-native.service via bridge 172.18.0.1:8643; Docker Hermes nao e owner desse listener."
BASELINE_T0: "MCP ativo adapter99544c2b..., dispatcher8160e4ff..., guard d7646f21..., manifesto c001fa0a; last PASS catalogo159/23/16; checkpoint anterior 32db321e465a5096b9ce691415447b18a1060b0ecac90663847a5bc357c207c3."
MENOR_DELTA: "Candidato config-native default false literal, decisao scoped native once e verificacao antes do dispatch; rebase 3-way dos donos reais preservando A2A/recibos; nenhum mecanismo paralelo. Sem implantar ate contraprova integrada no rebase."
TESTE: "Adapter 31/31 SRC e 31/31 DIST. Guard 7/7. Fixture HTTP/WS 58.32s exit0 integrada real em rede isolada e config literal, provider simulado; deny0 once1, stop0, uncertainty unknown sem retry, replay mesmo RUN/recibo, REST403, cross-actor deny. Expiry/schema/args/conn/owner/policy/config drift, oversized/obscured, review-only preservados."
RESULTADO_T1: "APROVADO bancada integrada com config nativa e efeito ficticio; prova de efeito real PENDENTE. Seven files/52 conflict markers in scratch actual rebase; no live writes, no MAIN push."
CONTRAPROVA: "Native config fixture independente exit0 31.67s log identico59d3e147717742ba7b3677eaf56bec9154013bc1cd08a2c370fd4059690dac69; guard/manifest review independent 6/6, historico preservado; adapter admission-only integrada QA independent; rebase final e provider real ainda pendentes."
EVIDENCIA_SHA256: "9f0d7aa2d4dd106f2d765de76d2d8d6f32dbbf56d6b45c347dff8b1e5d3567cb"
RECIBO: "https://github.com/ServerVpss/CentralDark/pull/2332#issuecomment-8162469955 ; fixture integrada79a420a78e96abefe7b09d4de837de4b9861a230011c259fcbd5c0ebc79dab8a; native manifest a9edf7bbf5e3330d31178094cc622f11de68b7ed55706b7f8e797a4d1019f806."
STATUS: "APROVADO bancada; PENDENTE rebase dos 7 arquivos, QA do candidato efetivo, deploy, teste real e selagem na MAIN. Sem efeito real. TUNEL stdio permanece leitura."
DEPENDENCIAS: "Native OAuth verificado; decisao real individual; owner config literal; rebase dos arquivos gateway; mesmo MCP/manifesto e fila native. Nenhuma autorizacao anterior reutilizada."
ULTIMO_PASS: "31/31 SRC+DIST; 7/7 guard; HTTP/WS integrado 58.32s exit0 (fake provider); leitura anterior provada em producao."
NEXT_CURSOR: "Router api/runs/op/config; planner authority/ingress/queue; fiscal ledger/restore; integrar scratch sobre runtime vivo capturado, repercutir A2A/recibos/contraprova, implantar pacote unico e fazer teste focal real pelo OAuth. Tunnel effect so com provenance comprovada."
FIXED_POINT: "FALSE; bancada aprovada, execucao integral e producao nao comprovadas."
```


### RASTRO — Implantação reconciliada e prova real de leitura / ocorrência de perfil

```yaml
MISSION_ID: "CD-MCP-ADMIN-OAUTH-TUNNEL-20261226"
CHECKPOINT_ID: "MCP-REMOTE-PARITY-20261218"
DELTA_ID: "CD-PR2332-INTEGRAL-NATIVE-DEPLOY-20261228"
FINDING_ID: "CD-MCP-INTEGRAL-DEPLOY-READS-PASS-PROFILE-BIND-BUG"
DATA_ISO: "2026-12-28T20:46:00Z"
AGENTE: "Jarvis/Dot escritor e implantador; router, adapter/integrador, guard/owner, fiscal policy, contraprova independente"
OWNER: "CentralDark MCP / Hermes Gateway nativo"
REPO: "ServerVpss/CentralDark"
BRANCH: "main; PR #2332 integrado; novo delta em VPS, MAIN ainda nao alterada"
MAIN_SHA: "b1b73d1b2ece83ab94603d89452be7be6cc951d3 (base da conciliacao)"
HEAD_SHA: "MCP f65c8c21438e443bff39314475d9cfd45da8e600; Hermes native 2c53bc24 (prefixo); sem reset ou merge bruto"
BLOB_SHA: "Bundle595190e7229254b1e48e582cd8636d1a3ac6dbab474b3b32fd0070c37a65fe60; rebase0416ac3fe3973c7e0ead939a1d8b5d36385b159c009312d3286cddec6a7284fa; config d52fa2cf7218a27de83204a202a06cbc1f3bbaea53bb74f984ddb022db177917;"
ARQUIVO: "CentralDark-Core/apps/modulos/mcp/src/tools/core/hermes_delegar_tarefa.js, src/lib/admin-guard.js, src/tools/core/mcp-admin.js; manifesto ativo; native gateway/config_loader.py, gateway/platforms/api_server.py, api_server_runs.py, gateway/session_authority.py, session_ingress.py, session_prompt_ledger.py, session_prompt_restore.py, session_queue_batch.py, session_tool_admission_operation.py e tools/mcp/handlers.py."
LINHA: "Native session_tool_admission_operation.py:108 revalidate profile scope; api_server.py:1492 e get_profile_dir."
DESCOBERTA: "7 arquivos/52 marcadores reconciliados; deploy aprovado e real, leituras preservadas. Quota generic inicialmente 403 policy; regra temporaria targeted canCreateProject levou a 409 sessao Bot Chat nao anexada. Depois session.resume existente, pedido real run_1123f3a7f1884cf8acccaec077b6d1f3 admitido, terminal failed. Causa exata ValueError: authority.profile_id e HOME canonico, nao slug esperado."
HIPOTESE: "Corrigir exclusivamente resolucao profile_id canonico versus slug antes de nova prova; nao refazer deploy integral nem simular aprovacao."
CAUSA: "OAuth 12323 admin de fato, stdio trusted launch sem provenance por conta; native policy tem somente Omni health. No production run generic, profile ID '/var/lib/hermes-native/data' foi passado como nome de perfil. Nenhum prompt/efeito."
BASELINE_T0: "Checkpoint 8e2eb134148c62394903d40577737bce41815550e6a62ff44dc3fbbe9d3eafdf; catalogo159/23/16 fingerprint b526d18f8701a14ec3a2628ae71ee3af04b67e75d538e9c3ae0ca0ca2b7835aa; native actual control active0, leases/admissoes0 antes do deploy."
MENOR_DELTA: "Implantar 14 arquivos congelados + config literal no owner native systemd e MCP/tunel compose existentes. Nenhum restart de Docker Hermes paralelo. Snapshot reversao /srv/centraldark/gateway-integral-final-rollback.RVewce. Regra temporaria quota-only foi retirada, readback do config original da implantacao exato."
TESTE: "Rebase HTTP/WS integrado/historico 50.99s exit0. 118 testes nativos PASS; 6 testes historicos esperavam antiga ativacao canario, base6/6, novo tombstone e recibos GET/stop PASS. Health/auth/capabilities/metadata smoke PASS; 10/10 consultas reais HTTP200 nos dois conectores, status catalogo identico. Preflight real quota true, alvo ausente, Docker58/12/15/25."
RESULTADO_T1: "Deploy exit0, arquivos relidos com hashes do bundle e config, native health e MCP health, tunnel restabelecido. OAuth admin verified, stdio trusted. Busca, descricao, procedimentos, 2 projetos e Omni health reais em ambas rotas; generic real quota queued canonicalSessionBound true e GET terminal failed, effectVerified false. Nenhum recurso criado/apagado."
CONTRAPROVA: "Independent native QA log e5251f850b4d500eec614df4c1dd93376e8d878e028401a0d9ebd57da810af50; integrated9f0d7aa2d4dd106f2d765de76d2d8d6f32dbbf56d6b45c347dff8b1e5d3567cb; historic dda4c329b445115334214c69671b709ed138b62a636917e2b62cca0c730733e7. Quota service-owned existing Bot Chat resume only, temp subscriber released. Config restored SHA d52fa2cf...; zero mutacao provider."
EVIDENCIA_SHA256: "595190e7229254b1e48e582cd8636d1a3ac6dbab474b3b32fd0070c37a65fe60"
RECIBO: "https://github.com/ServerVpss/CentralDark/pull/2332#issuecomment-8162998560 ; user update 20:33 Bahia-local17:33; run_1123f3a7f1884cf8acccaec077b6d1f3, status failed, canonicalSessionBound true; auth HERMES_NATIVE_403 and retry 409 terminal."
STATUS: "APROVADO implantacao e leituras. PENDENTE generic efeito real, erro profile resolver, consentimento native owner, tunnel provenance e MAIN. Nao afirmar 124/124 nem FIXED_POINT."
DEPENDENCIAS: "Owner config native, canonical Bot Chat existente, OAuth verified admin, resolucao profile_id confiavel, native policy per procedure, dispatch once e Reality Judge efeito real."
ULTIMO_PASS: "Pacote implantado em producao, 10/10 leituras reais, 159/23/16 catalogo identico; generic admission real indicada sem efeito."
NEXT_CURSOR: "Router corrige perfil em scratch via resolver canonico; teste com HOME real-like, revalide one-use, aplique somente arquivo necessario e recupere Bot Chat existente. Teste quota com regra temporaria e native decision; remover regra apos teste. Evolucao ask nativo focal depois que perfil estiver comprovado, nenhuma allow ampla."
FIXED_POINT: "FALSE; implantacao e leitura APROVADAS, execucao generica real nao comprovada."
```


### RASTRO — Webapp nativa e execução genérica real de leitura

```yaml
MISSION_ID: "CD-MCP-ADMIN-OAUTH-TUNNEL-20261226"
CHECKPOINT_ID: "MCP-REMOTE-PARITY-20261218"
DELTA_ID: "CD-PR2332-NATIVE-WEBAPP-GENERIC-READ-20261228"
FINDING_ID: "CD-MCP-GENERIC-NATIVE-READ-REAL-PASS"
DATA_ISO: "2026-12-28T21:28:00Z"
AGENTE: "Jarvis/Dot escritor e operador autorizado; native router, guard/owner, fiscal policy e contraprova independente"
OWNER: "CentralDark MCP / Hermes Gateway nativo (Webapp como superficie do mesmo owner)"
REPO: "ServerVpss/CentralDark"
BRANCH: "main; PR #2332 integrado; delta VPS ainda nao publicado na MAIN"
MAIN_SHA: "04e60a69f777b19560305fe59723ac195a5d0422 (HEAD relido; base conciliada b1b73d1; remocao comercial nao deve voltar)"
HEAD_SHA: "Hermes native 2c53bc24 dirty; MCP f65c8c21438e443bff39314475d9cfd45da8e600 preservado"
BLOB_SHA: "SHA256 profile fix 777799f91a01586acf123981a0129d30892aaee44cd2cd9e2850c6f4a40e43c1; config restaurado d52fa2cf7218a27de83204a202a06cbc1f3bbaea53bb74f984ddb022db177917; native dist manifest b2cd1ae139e31ab1a290e4e1eb66f9dce0fb3741e96a69b5986731c4e1d491fd"
ARQUIVO: "gateway/session_tool_admission_operation.py (native), auth/config native existente, webapp_listener nativo e Traefik existente /etc/easypanel/traefik/config/centraldark-hermes-gateway.yaml sem alteracao"
LINHA: "revalidate/exact_worker _api_profile_name bound profile; listener webapp port9119; approval.request / once; same run receipt."
DESCOBERTA: "A falha profile HOME vs slug foi corrigida; outra falha operacional: dashboard legado ocupava9119, portanto Webapp native ficava unavailable. Webapp real compilada, dominio ja aponta 9119. A sessao original foi aberta no browser e autenticada."
HIPOTESE: "Resolver nome do perfil pelo resolver canonico, deixar interface nativa assumir o endereco existente; usar somente card exato da consulta autorizada e ler recibo terminal."
CAUSA: "authority.profile_id HOME era passado ao get_profile_dir; dashboard legado no bind9119 impedia Webapp nativa. Primeira troca acusou 503 cold runtime, nao bundle/auth; runtime_ready exige endpoint pronto."
BASELINE_T0: "Checkpoint c51408d39b496f64895046a15be044ed0239f92bc4b51762ff1651f7d5413e1c; profile base e04a736500d3ba7feabfa23618e655e7358255c1918dc4389a0a3385fae66e79; pacote ativo595190e7...; catalogo159/23/16 preservado."
MENOR_DELTA: "+21 helper/check_target e duas substituicoes _profile_scope; um unico arquivo aplicado com rollback; Webapp via porta ja existente, parar apenas dashboard legado preservado (restart unless-stopped), sem criar rota, sem alterar auth ou credenciais. Regra de quota targeted temporaria, removida apos terminal."
TESTE: "Native fixture actual HTTP/WS 13 cenarios, independente log identico667ea8e94603e9de313f33e27fb636adb5feca3ae7bbdb75b636e4dc54bf8518 (54.11s). Perfil canonico default HOME PASS, named/arbitrary/ref mismatch denied. Health/auth/caps/metadata smoke PASS. Webapp nativa root anon302, login200, protected /api/sessions401, API8642 health200; browser authenticated new CentralDark/Hermes default Bot Chat. Quota actual once UI e GET."
RESULTADO_T1: "Native Webapp PID3917208 owns8642/9119, antigo dashboard stopped preserve container; Webapp cloud browser real new UI 3 agents, Bot Chat session local-a44ebe47f... connected. New exact query run_53e36410a9694a668b8b33e7de53e252 queued→waiting_for_approval→completed, HERMES_NATIVE_GENERIC_EXECUTION_REPORTED HTTP200, nativeResult canCreateProject true. UI card exactly execute_query arguments input{} procedure canCreateProject and one-run approval, operator Jarvis/Dot under CHEFE explicit direction. No project created, effectVerified false appropriate."
CONTRAPROVA: "Native SDK read-only separately returned canCreateProject true, target absent, Docker baseline58/12/15/25. Prior run_f718b6c... expired cancelled, no effect; current run no duplicate POST retries. Temporary allow restored byte-for-byte by CAS, no additional grant/restart. Current provider read result real, not proof mutating."
EVIDENCIA_SHA256: "667ea8e94603e9de313f33e27fb636adb5feca3ae7bbdb75b636e4dc54bf8518"
RECIBO: "https://github.com/ServerVpss/CentralDark/pull/2332#issuecomment-8163820109 ; run_53e36410a9694a668b8b33e7de53e252; exact request SHA ec6f883952d63d93243ca037207697939bc7904c8d5a5e14d79016ad52a81a8f; plan SHA9e203fc51acd1d624f192838ed6d0db3d46aceb27d6dd8059604dd8d7a8ef440."
STATUS: "APROVADO Webapp nativa e generic MCP OAuth READ with actual once. PENDENTE mutacao real (create/modify/destroy), native policy ask focal, tunnel stdio verified provenance, MAIN publication. No blanket grant."
DEPENDENCIAS: "Existing OAuth admin identity, native Webapp same owner, Bot Chat canonical, rule by procedure plus explicit owner once, native exact CAS, effect external readback. Native explicit ask path needs correct policy integration, no broad allow."
ULTIMO_PASS: "Webapp correct and authenticated; actual dynamic generic query completed true via UI once; configuration restored identical; previous reads preserve159 tools."
NEXT_CURSOR: "Prove exact scoped mutation and cleanup without blanket native allow, reuse native ask policy plus same one-time card; test no generic bypass. Reconcile and publish validated code on current MAIN excluding commercial fork removal; no old dashboard reactivation. Stdio-only read until verified service/account provenance."
FIXED_POINT: "FALSE full generalization; TRUE focal Webapp native route and dynamic OAuth read trial."
```

### RASTRO — BUSCAR/EXECUTAR via túnel: ciclo real autorizado e restaurado

```yaml
MISSION_ID: "CD-MCP-ADMIN-OAUTH-TUNNEL-20261226"
CHECKPOINT_ID: "MCP-REMOTE-PARITY-20261218"
DELTA_ID: "CD-PR2332-GATEWAY-EXACT-TUNNEL-LIFECYCLE-20261228"
FINDING_ID: "CD-MCP-BUSCAR-EXECUTAR-NATIVE-LIFECYCLE-REAL-PASS"
DATA_ISO: "2026-12-28T21:53:00Z"
AGENTE: "Jarvis/Dot único escritor e operador autorizado; cinco frentes: Gateway native router, guard/owner, native policy fiscal, MCP adapter, Reality Judge contraprova independente"
OWNER: "CentralDark MCP / Hermes Gateway nativo"
REPO: "ServerVpss/CentralDark"
BRANCH: "main; PR #2332 integrado; lote focal publicado direto na MAIN pelo GH CLI autorizado, sem force ou bypass"
MAIN_SHA: "ab6a1dc3bbe5969373f053280dcd8665c2a9d0a5 (parent 04e60a69f777b19560305fe59723ac195a5d0422; 21/21 readback PASS)"
HEAD_SHA: "VPS final8 bundle congelado 8c9ad1f5e8b9f4f8e76688a72a7e6c8d0d54c6406d1963fbde0e86b253292357"
BLOB_SHA: "runs e7ad9d1ada1061faa8f6a51f13e096ff6f4b741968311facaa034d6adaa1b2d9; operation b607ad44994d4c24c664b4b37fbdaea4f9268230c05117cfdc4472155bd54027; policy 86fbc103d0c02c4f40d6a12b72a8f9af282c807f621e860097ec45a507260917; publication manifest SHA256 6d4302a12bf2e5cece5d044894f6042e1998f44f15fceefd8ed2a99e6f6733a8"
ARQUIVO: "CentralDark-Core/apps/modulos/mcp/src/tools/core/hermes_delegar_tarefa.js; src/mcp-server.js; src/modes/admin/guards/admin-guard.js e dispatcher/manifesto existentes; gateway/session_tool_admission_operation.py; gateway/session_tool_admission_runs.py e policy nativas"
LINHA: "native exact tool admission, approval once, typed canonical digest, trusted service ingress and receipt readback; nomes públicos buscar/execução executar; sem nova fila"
DESCOBERTA: "Tunnel service ingress autenticado não contém identidade OAuth humana; decisão exata nativa no Bot Chat preserva autonomia autorizada. Política nativa ask focal por procedimento precisava integrar a execução dinâmica sem permitir chamada irrestrita."
HIPOTESE: "MCP reutiliza identidade técnica do túnel, descobre e admite chamada exata, Gateway revalida contrato e aprovação do titular por operação; Reality Judge mede efeito real fora do recibo."
CAUSA: "Aprovação native ask e comparação de tipos JSON não eram conciliadas com a admissão genérica; stdio carecia de proveniência técnica estável e não podia se passar por humano OAuth."
BASELINE_T0: "2 projetos originais centraldark/centraldarkbot; 58 containers/12 serviços/15 redes/25 volumes; projeto temporário ausente; hash inventário Docker 843b52884475ae8d523c736f5dbfce0ff7f1b74958b602c70c6afca4f6b8f015; config base d52fa2cf7218a27de83204a202a06cbc1f3bbaea53bb74f984ddb022db177917."
MENOR_DELTA: "8 arquivos VPS final8 em mecanismo existente; identidade técnica por ingress local fixo, guarda privada e comprovante estável, sem impersonação; typed digest; 2 regras temporárias ask apenas para createProject/destroyProject, retiradas após conclusão. Sem nova credencial, servidor, fila, ou reinício adicional após prova."
TESTE: "35/35 HTTP/WS reais isolados em dois setores com provedor fictício; SDK stdio real isolado 4 processos, guard Linux8/8, adapter31/31 src/dist anteriormente; catálogo OAuth e túnel159 preservado. Na VPS, busca e leitura reais, createProject e destroyProject via executar usando mesmo túnel, aprovações nativas únicas com autorização expressa CHEFE."
RESULTADO_T1: "Create run_86804ec279de4306b75d68aa09b8f5e6 HTTP200 completed; result createdAt 2026-12-28T21:49:36.335Z e nome cd-qa-20261228-2143; listProjects 3; destroy run_2a0696afe02c485abc3559b21679d9ab HTTP200 completed; listProjects volta aos dois originais. Projeto vazio, sem serviços ou containers. Regras temporárias removidas, config base idêntica."
CONTRAPROVA: "Native SDK inspectProject serviceCount0; lista original+target somente; rede exclusiva com 0 endpoints. Docker durante teste 58/12/16/25; após teste 58/12/15/25, alvo zero em todas as famílias; baseline e final byte-idênticos; nenhum recurso preexistente alterado; provider read-only log final idêntico ao preflight."
EVIDENCIA_SHA256: "Docker baseline/final 843b52884475ae8d523c736f5dbfce0ff7f1b74958b602c70c6afca4f6b8f015; during 4006fd2777142152d7d212fd4b78a3841fa04f58b7c3cd79e3a3a181b9edf892; provider before/after 8d139dfb4568ae67943ff205b9099743f445ef577bc3be1fd342cc84746b7cba; inspect during 2e01957e71836f9c010912aa3823620d926623c8e73931932532a84d6651919e; native independent 35/35 fa8618c18e1c971c8f6a1715febe000f70bf2c5e3f623aa2153332be84779830"
RECIBO: "PR #2332 anterior https://github.com/ServerVpss/CentralDark/pull/2332#issuecomment-8164886105 ; create run_86804ec279de4306b75d68aa09b8f5e6 exact request SHA a04e26e5db611494c6672e2616205fc056af9836fc7c39198f1c3ec8dfdbe71d; destroy run_2a0696afe02c485abc3559b21679d9ab exact request SHA a3e1e5887e7f6ba45ae5cb56507eca23510514dc302f006d0864c661c8c8d640; recibos nativos consultados sem reexecução; commit https://github.com/ServerVpss/CentralDark/commit/ab6a1dc3bbe5969373f053280dcd8665c2a9d0a5"
STATUS: "APROVADO ciclo real buscar/executar, criação e remoção autorizadas no túnel; restauração integral comprovada; lote 21/21 publicado MAIN; CI ainda pendente"
DEPENDENCIAS: "Gateway, native Webapp e Bot Chat canônicos; tunnels MC Admin existentes; config exata com autorização por operação; respetivo contrato do provedor. Não equivale a provar cada ferramenta do catálogo ou toda mutação."
ULTIMO_PASS: "Ciclo real create→readback independente→destroy→readback independente com inventário original intacto, regras temporárias retiradas; catálogo159 preservado"
NEXT_CURSOR: "Acompanhar CI do commit ab6a1dc3bbe5969373f053280dcd8665c2a9d0a5; nenhuma repetição da prova real sem mudança material; não reativar o canário antigo."
FIXED_POINT: "TRUE ciclo focal real buscar/executar e restauração; MAIN 21/21 PASS; CI de publicação PENDENTE. Não implica prova de cada ferramenta."
```
