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
- **Paridade administrativa Hermes (2026-12-27; delta parcial, não FIXED_POINT):** o MCP `CENTRALDARK-ADMIN` foi cadastrado no mecanismo nativo de cada perfil (`default` Hermes, `hermes-casa` SOL e `jarvis` Jarvis); a conta autorizou separadamente o OAuth `mcp admin`. A configuração preservou os demais campos: duas linhas adicionadas por perfil. Três retornos de autorização e três chamadas nativas de leitura `mcp_admin_status` concluídas, com `ok=true` e `is_error=false`. Descoberta: 145 → 146; 118 leitura, 28 não leitura; `mcp_admin_call` presente sem execução. O catálogo `/tools.json` do mesmo serviço contém 164 descritores, 145 não destrutivos e 19 destrutivos incluindo o dispatcher; 18 não são anunciados diretamente. `runtimeTools=159` é a métrica distinta do registro administrativo. 168/169 são números históricos anteriores; não restaurar pela contagem. Os três `mcp_account_info` retornaram erro de sessão de conta. O registro de OAuth confirmou `mcp admin` e `mode=cockpit_session` nos três grants, não `account_session`; a identidade da conta ainda precisa ser reconciliada. Não copiar tokens ou inventar principal. O aviso de recarga do default referia-se a Buildkite e Cloudflare, não ao MCP CentralDark Admin. O Jarvis nativo recebeu a frente de investigação independente do catálogo para coordenar SOL/Hermes; aguarda retorno fiscalizado, não presumir entrega em cascata. Preservar todos os verdes, sem alterar a conexão ChatGPT nem chamar/destruir recursos. [Correção anterior da MAIN](https://github.com/ServerVpss/CentralDark/commit/5c3784562e8c148851cc457744972b9e7743c559) · [Mecanismo oficial de OAuth por perfil](https://github.com/NousResearch/hermes-agent/blob/03425d7634dfdbb7975386bcf4d44bbd205a4d08/apps/docs/content/en/reference/mcp-config-reference.md#L350-L353).

```yaml
MISSION_ID: CD-MCP-PARIDADE-3PERFIS
CHECKPOINT_ID: MCP-REMOTE-PARITY-20261218
DELTA_ID: CD-MCP-ADMIN-3PERFIS-20261227
FINDING_ID: CD-MCP-ACCOUNT-LEGACY-20261227
DATA_ISO: "2026-12-27T05:53:46Z"
AGENTE: DOT/JARVIS
OWNER: CentralDark-Core/apps/modulos/mcp
REPO: ServerVpss/CentralDark
BRANCH: main
MAIN_SHA: 5c3784562e8c148851cc457744972b9e7743c559
HEAD_SHA: 2c53bc246a6f1d931e0eed3e4b27267fe02d3b75
BLOB_SHA: 80b639934f5f65da3d10e02c29437858bc5c1d5c
ARQUIVO: CentralDark-Core/apps/modulos/mcp/src/oauth.js
LINHA: "509-510,635-642,689-715"
DESCOBERTA: "Catálogo administrativo 146 nos três perfis; identidade da conta ausente"
HIPOTESE: "Origem/formato da requisição ou divergência do runtime impede ramo de conta"
CAUSA: "OAuth registrou cockpit_session legado em vez de account_session; causa do seletor ainda em investigação"
BASELINE_T0: "Hermes 145; Jarvis e SOL inicialmente sem cadastro; depois 145 por perfil, scope mcp"
MENOR_DELTA: "Cadastrar os dois perfis faltantes; oauth.scope mcp admin nos três; consentimento OAuth individual"
TESTE: "Descoberta + mcp_admin_status + mcp_account_info somente leitura por perfil"
RESULTADO_T1: "3/3 status PASS e 146 descobertas; 0/3 identidade de conta PASS"
CONTRAPROVA: "GET /tools.json 164; 145 não destrutivos + dispatcher; logs scope mcp admin e cockpit_session"
EVIDENCIA_SHA256: aaa8f147ef50e7e5a60faf16aa4587ae90a70925b5bdb71bd359f6c99820a793
RECIBO: "Resumo sanitizado dos três canários; autorização 05:51:20, 05:52:35, 05:53:45 UTC; nenhum segredo"
STATUS: PENDENTE
DEPENDENCIAS: "Consentimento Cockpit, ramo account grant, catálogo nativo existente"
ULTIMO_PASS: "3/3 OAuth admin, descoberta 146 e status do MCP; 7/1/1 servidores preservados"
NEXT_CURSOR: "Identificar o seletor legacy; contraprovar mcp_account_info com papel admin e scope mcp admin nos três; recuperar parecer Jarvis/SOL"
FIXED_POINT: PENDENTE
```

- **Correção comprovada da identidade administrativa (27/12/2026, mesma frente):** PID 1 do MCP DEV executava `node src/index.js` e importava `./oauth.js` da pasta do host montada em `/srv/centraldark/source/CentralDark-Core/apps/modulos/mcp/src`. A imagem tinha o `dist` corrigido, mas o `src` carregado ainda emitia grants legados. Reaplicado somente o delta canônico [5c378456](https://github.com/ServerVpss/CentralDark/commit/5c3784562e8c148851cc457744972b9e7743c559) no arquivo efetivo: T0 falhou e T1 passou 30/30 em bancada isolada; reinício apenas MCP DEV. O primeiro OAuth real recusou `access_denied`: helper do bind ainda apontava ao Supabase cloud antigo e recusava a chave anon self-host. Reconciliados [a0d8147](https://github.com/ServerVpss/CentralDark/commit/a0d8147b2ac3c093156602b04dd7322d2101a0c1) (origem canônica fixa e chave anon/publishable) e [9a938979](https://github.com/ServerVpss/CentralDark/commit/9a9389799bc6e8b9f9b37503f88b7a819ab8ebbe) (emissor self-host autorizado após validação do Auth). Testes T1 posteriores: 30/30 HTTP + 5/5 configuração + 4/4 issuer, sem rede/dados de produção, e sintaxe PASS. Aplicados apenas dois arquivos no bind exclusivo do DEV; reinício isolado, catálogo preservado 164, anônimo 401, configuração válida, grants anteriores de Hermes/SOL/Jarvis preservados. OAuth individual dos três perfis renovado pela UI: eventos `account_session` às 06:14:10, 06:15:17 e 06:16:22 UTC e escopo `mcp admin`. **3/3** `mcp_account_info` e `mcp_admin_status` sem erro; role=admin, admin_authorized=true, 146 nomes exatamente iguais a 145 não destrutivas + dispatcher, 118 leitura/27 escrita/1 dispatcher destrutivo. 7/1/1 servidores por perfil, nenhum dispatcher/destrutiva invocado. ChatGPT conector preexistente respondeu status OK sem reautenticação. Não alegar que todas as 146 operações foram executadas nem que todo o roadmap foi concluído. O aceite do alvo de identidade é comprovado; o parecer independente de catálogo CD-MCP-CATALOGO-ADMIN-20261227 está pendente na cadeia Jarvis→SOL→Hermes (recibos de enfileiramento `9d73f160dc232992edbd004f007fa358c82bb39adece3f77606817091feda92a` e `77f25fdb57de85b52c50937f67e1042a50644501557f577e8f08bbc9d3d7179f`, processo `proc_af21dde7c5e1`; não reexecutar). Reutilizar a validação do arquivo realmente carregado, não apenas artefato compilado. Prova de não regressão limitada aos canários e controles citados.

```yaml
MISSION_ID: CD-MCP-PARIDADE-3PERFIS
CHECKPOINT_ID: MCP-REMOTE-PARITY-20261218
DELTA_ID: CD-MCP-ACCOUNT-SELFHOST-20261227
FINDING_ID: CD-MCP-SRC-BIND-SELFHOST-20261227
DATA_ISO: "2026-12-27T06:16:22Z"
AGENTE: DOT/JARVIS
OWNER: CentralDark-Core/apps/modulos/mcp
REPO: ServerVpss/CentralDark
BRANCH: main
MAIN_SHA: d233e9453500a9fab08940080c6ed3cd5592e6d2
HEAD_SHA: 2c53bc246a6f1d931e0eed3e4b27267fe02d3b75
BLOB_SHA: "oauth.js 80b639934f5f65da3d10e02c29437858bc5c1d5c; desktop-pairing-config.js baefb8c55f3880be9ef95a437e399bccfacb5200"
ARQUIVO: "CentralDark-Core/apps/modulos/mcp/src/oauth.js; CentralDark-Core/apps/modulos/mcp/src/desktop-pairing-config.js"
LINHA: "OAuth 85-92,509-510,635-642; helper 3,10-22 na MAIN"
DESCOBERTA: "O runtime usa o src do bind, não o dist da imagem; origem/issuer do Supabase próprio estavam obsoletos"
HIPOTESE: "Fluxo legado emitia grants sem principal; alteração do src carregado e helper corrige"
CAUSA: "Confirmada divergência dos dois componentes carregados em DEV, com código canônico já na MAIN"
BASELINE_T0: "146 ferramentas e 0/3 mcp_account_info; grant cockpit_session; primeiro OAuth conta negado antes do fetch por configuração antiga"
MENOR_DELTA: "Reaplicar 5c378456, a0d8147 e 9a938979 somente nos dois arquivos src do bind DEV; reautorizar individualmente"
TESTE: "T0 28/30; T1 30/30; self-host T1 39/39; três canários reais positivos de identidade/status e lista exata"
RESULTADO_T1: "3/3 role admin, scope mcp admin, admin_authorized true; 146 tools cada; chat GPT status OK"
CONTRAPROVA: "HTTP anônimo401, helper config válido, negativos URL/chave/issuer, grants antigos preservados; 164 catálogo e 146 nomes coincidentes"
EVIDENCIA_SHA256: 90b30a7abd4f2f615c2d4b7761c8b16abe8bea89eee331be5c9e0bde93cf8b6e
RECIBO: "OAuth T1 src SHA256 e0842acb06ec9c3661fa85ffb95ee842b0fb76ae3f985b136a6aeb32cc6fbede; helper SHA256 755b39411e56e1ce841a506ddc021dbc08a5413e17c3ee12807c40ed4ac70c2b; PID DEV final 4101573"
STATUS: "APROVADO no subescopo identidade administrativa; missão geral PENDENTE"
DEPENDENCIAS: "Supabase próprio, grant individual nativo, bind source DEV, validador e tokens existentes"
ULTIMO_PASS: "3/3 identidade/admin/status, catálogo e conector ChatGPT anterior; source efetivo validado"
NEXT_CURSOR: "Recuperar parecer independente SOL ao Jarvis; preservar demais conexões"
FIXED_POINT: "APROVADO identidade do CENTRALDARK-ADMIN nos três perfis; PENDENTE missão de catálogo/paridade global"
```

  Contraprova anti-falso-verde cristalizada: [commit 7a38e49](https://github.com/ServerVpss/CentralDark/commit/7a38e49a4545dc38e1fae1e3b01c33d4677e07f2), fixture `CentralDark-Core/apps/modulos/mcp/tests/account-oauth.test.mjs`, blob `0c40dbd68d8d9e8738e51f2783a6e87e75609e17`, SHA256 `90e7425af7d18996b52a1510b09bb5b0446fd05472628dfe3dab98c55226c5ca`, base integral `d233e9453500a9fab08940080c6ed3cd5592e6d2`. `CD_ACCOUNT_TEST_TARGET=src/dist CD_TEST_DURABLE=1`: 30/30 + 30/30, containers independentes sem rede e sem dados de produção; readback MAIN byte a byte igual ao candidato. Teste de identidade, role, scope e step-up permanece no owner, sem alterar código/runtime. CI do novo commit é etapa separada.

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



<<<<<<< HEAD


### Registro histórico preservado do PR #2332 — rodada 25/26 de dezembro

O bloco original abaixo é histórico do mesmo checkpoint. Pendências e métricas antigas não reabrem os PASS posteriores da MAIN. O cursor vigente permanece nos incrementos seguintes.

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


### Continuidade incremental — Gateway Integral (27/12/2026)

Aproveitar o Gateway nativo Hermes pelo MC-ADMIN existente, sem cadastro duplicado. Mesmo ambiente: @menções / `message_agent` já demonstram o retorno; A2A permanece para interoperabilidade e não é requisito do circuito local. MCP é entrada principal do Dot; painel é contraprova de delegação, estado e retorno. Não ampliar para outras situações. Decisão CHEFE: promoção incremental, uma caneta por escopo, testes e contraprova, 29 campos no checkpoint e no RASTRO #2332.

**Checklist do delta (não substitui o checklist geral):**
- [x] Descoberta/descrição nativa, autenticação e preservação do catálogo legados em produção.
- [x] Piloto de leitura em bancada e contraprova nativa (64/64 MC-ADMIN); candidato de promoção com SHA256 `db8d5ba944bf06b0770d22a72216b1b9a2a02d55c4eb62bcfc48d05f6a900059` relido na VPS.
- [ ] Promover o piloto na janela segura, executar pelos dois conectores e preservar negativas/contagem/fingerprint. Hermes ainda claimed no recibo `42e975e1d3ae03ce55c0ff914d6792b0f1401c3dfb13d5d7dd8c7e32365eca2b` às 19:03 UTC; não interromper o retorno em andamento.
- [ ] Publicar código validado pelo fluxo vigente e reler; fechar ficha técnica e FIXED_POINT apenas no escopo solicitado.
=======
### RASTRO — Reconciliação MCP VPS pós-merge #2332
>>>>>>> origin/main

```yaml
MISSION_ID: "CD-MCP-ADMIN-OAUTH-TUNNEL-20261226"
CHECKPOINT_ID: "MCP-REMOTE-PARITY-20261218"
<<<<<<< HEAD
DELTA_ID: "CD-MCP-GATEWAY-INTEGRAL-20261227"
FINDING_ID: "CD-GATEWAY-DISCOVERY-PROD-20261227"
DATA_ISO: "2026-12-27T19:03:00Z"
AGENTE: "DOT/JARVIS"
OWNER: "CentralDark-Core/apps/modulos/mcp; Gateway Hermes nativo, gateway/platforms/api_server.py"
REPO: "ServerVpss/CentralDark"
BRANCH: "main"
MAIN_SHA: "d163b24f8d72b9eb2e3b983218724e9f99d019d9"
HEAD_SHA: "d163b24f8d72b9eb2e3b983218724e9f99d019d9"
BLOB_SHA: "20b48037320f175095fc582f09e75b1744be331c"
ARQUIVO: "CentralDark-Core/apps/modulos/mcp/src/tools/core/hermes_delegar_tarefa.js"
LINHA: "84-106, 114-172 na base Git relida; candidato amplia o mesmo owner"
DESCOBERTA: "O Gateway nativo pode descobrir e descrever MCPs autorizados dinamicamente; o MCP administrativo existente reutiliza a mesma ferramenta."
HIPOTESE: "Reusar catálogo/runtime e autenticação do Hermes, sem cadastrar uma segunda vez; execução direta somente após validação do contrato nativo."
CAUSA: "A delegação anterior expunha somente status/delegar/consultar; não entregava descoberta/descrição direta. O catálogo nativo está em outro registro, não na lista estática do MCP."
BASELINE_T0: "MC-ADMIN/12323 com runtimeTools=159, fingerprint b526d18f8701a14ec3a2628ae71ee3af04b67e75d538e9c3ae0ca0ca2b7835aa; EasyPanel conectado ao Hermes, 4 ferramentas."
MENOR_DELTA: "GET autenticado no Gateway + duas ações descobrir/descrever no owner hermes_delegar_tarefa, mesma conexão existente; segredo privado montado somente leitura. POST ainda bloqueado em produção."
TESTE: "Gateway 12/12 e MC-ADMIN 62/62 em bancada; em produção ambos conectores descobriram 4 EasyPanel, descrição da busca; GitHub 33 e Composio 14 pelo mesmo catálogo; 200 resultados gerais truncados."
RESULTADO_T1: "APROVADO descoberta/descrição em produção nas duas conexões, sem pareamento adicional. Candidato de execução direta de leitura passou 64/64 e contraprova nativa, ainda NÃO implantado."
CONTRAPROVA: "Gateway anônimo 401, POST piloto ainda 405; mesmos 159 runtimeTools e fingerprint nos dois conectores; base de autorização anterior preservada. Busca real nativa list projects devolveu 5 procedures, não os dados dos projetos."
EVIDENCIA_SHA256: "e610c35c9cb0d5cf53336d0e318787f839ac7c274adb30366fa2d2b988c8e8c1"
RECIBO: "Base Git: https://github.com/ServerVpss/CentralDark/blob/d163b24f8d72b9eb2e3b983218724e9f99d019d9/CentralDark-Core/apps/modulos/mcp/src/tools/core/hermes_delegar_tarefa.js ; SHA256 base no campo evidencia. Runtime Gateway 05639ea58cf7730614668bb8616acb850855332800a66521a91bcbf6b1f42a62; MCP src 55bea97815523c3ae98575bdc8913b3b9e981e6b52e7c9abac45ce89c72c687b; correlações 704cba42-209b-4e1b-b78f-15f9fb7d8bd5 e 7ed48a69-8a37-4048-87a7-cb4c5b576277. Este recibo não é publicação do código candidato."
STATUS: "APROVADO descoberta e descrição; PENDENTE chamada direta em produção e publicação código"
DEPENDENCIAS: "Gateway Hermes, MC-ADMIN existente, sessão admin e credencial privada autorizada; mesma rota nativa; janela segura do esquadrão."
ULTIMO_PASS: "Descoberta e descrição reais nos dois conectores, sem regressão do catálogo legado; piloto 64/64 isolado."
NEXT_CURSOR: "Promover somente piloto de leitura validado após término seguro da missão Hermes ainda claimed; verificar ambos dispatchers reais e 159 fingerprint; não reiniciar missão ativa. Usar @/message_agent local, A2A interoperável separado, MCP como entrada e painel como contraprova."
FIXED_POINT: "PENDENTE: execução real do piloto pela conexão existente, MAIN código e checkpoint/RASTRO readback; não ampliar escopo."
```


**Incremento publicado (27/12/2026, 19:10 UTC):** estágio 1 já funcional foi preservado na [MAIN 01fd196](https://github.com/ServerVpss/CentralDark/commit/01fd196cc215fc7c2126d22fa61db883b2270721), oito arquivos e readback 8/8; nenhum restart. O checklist anterior permanece histórico; a condição "publicar código validado" está APROVADA para descoberta/descrição e PENDENTE para piloto. Não declarar todos os critérios concluídos.
=======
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
>>>>>>> origin/main

```yaml
MISSION_ID: "CD-MCP-ADMIN-OAUTH-TUNNEL-20261226"
CHECKPOINT_ID: "MCP-REMOTE-PARITY-20261218"
<<<<<<< HEAD
DELTA_ID: "CD-MCP-GATEWAY-INTEGRAL-20261227"
FINDING_ID: "CD-GATEWAY-DISCOVERY-MAIN-20261227"
DATA_ISO: "2026-12-27T19:10:00Z"
AGENTE: "DOT/JARVIS"
OWNER: "CentralDark-Core/apps/modulos/mcp; Gateway Hermes nativo"
REPO: "ServerVpss/CentralDark"
BRANCH: "main"
MAIN_SHA: "01fd196cc215fc7c2126d22fa61db883b2270721"
HEAD_SHA: "01fd196cc215fc7c2126d22fa61db883b2270721"
BLOB_SHA: "882190421e1fdfdc7e0833a6142ce057b34a654e"
ARQUIVO: "CentralDark-Core/apps/modulos/mcp/src/tools/core/hermes_delegar_tarefa.js"
LINHA: "owner hermes_delegar_tarefa, ações descobrir/descrever"
DESCOBERTA: "Estágio 1 já provado em produção preservado na MAIN, sem esperar o piloto."
HIPOTESE: "Publicar só os oito arquivos já validados evita interromper Hermes e não habilita chamada direta."
CAUSA: "A etapa de descoberta/descrição tinha runtime comprovado, mas código ainda não publicado."
BASELINE_T0: "MAIN cb1c131f5e051520ec4ce856a2be6c86ac9da05e apenas checkpoint; fonte ainda com status/delegar/consultar."
MENOR_DELTA: "Commit atômico dos oito caminhos verificados: src/dist, manifesto, dois testes MCP, API Gateway, teste de catálogo e README existente; sem force, sem reinício."
TESTE: "Candidatos stage 1 12/12 Gateway e 62/62 MCP; hash dos oito candidatos, diff restrito e zero hits na busca dirigida de padrões de segredo; readback 8/8 no SHA publicado."
RESULTADO_T1: "Commit 01fd196cc215fc7c2126d22fa61db883b2270721, referência MAIN atualizada fast-forward e 8/8 blobs relidos. Fonte idêntica à em produção. Nenhum POST piloto liberado."
CONTRAPROVA: "Comparação somente oito caminhos, teste do catálogo 159/fingerprint nas duas conexões já comprovado no estágio 1; nenhuma alteração nova em runtime nesta publicação."
EVIDENCIA_SHA256: "55bea97815523c3ae98575bdc8913b3b9e981e6b52e7c9abac45ce89c72c687b"
RECIBO: "https://github.com/ServerVpss/CentralDark/commit/01fd196cc215fc7c2126d22fa61db883b2270721 ; https://github.com/ServerVpss/CentralDark/blob/01fd196cc215fc7c2126d22fa61db883b2270721/CentralDark-Core/apps/modulos/mcp/src/tools/core/hermes_delegar_tarefa.js ; fiscal anterior 29/29 PASS, PR #2332 https://github.com/ServerVpss/CentralDark/pull/2332#issuecomment-8128164583"
STATUS: "APROVADO estágio 1 publicado, CI é verificação separada; PENDENTE piloto de execução direta"
DEPENDENCIAS: "Autorização CHEFE promoção incremental; MAIN/PR e escopo reconciliados; preservação de autorização e runtime previamente validado."
ULTIMO_PASS: "Stage 1 produção + 8/8 arquivos MAIN relidos; fiscal do recibo anterior PASS."
NEXT_CURSOR: "Confirmar retorno/checkout seguro Hermes e promover o piloto restrito validado em bancada. Externo em ambos os conectores; preservar catálogo legado e negativos."
FIXED_POINT: "PENDENTE piloto direto, ficha técnica final e readback de promoção; estágio 1 APROVADO."
```


**Primeiro piloto / recuperação (27/12):** a descoberta do Gateway não passou na janela de prontidão original. Reversão automática efetiva, ambas as conexões retornaram as quatro ferramentas, sem alteração do catálogo legado. A correção do script altera só espera/telemetria, não a política de autorização. Segunda tentativa em curso.
=======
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
>>>>>>> origin/main

```yaml
MISSION_ID: "CD-MCP-ADMIN-OAUTH-TUNNEL-20261226"
CHECKPOINT_ID: "MCP-REMOTE-PARITY-20261218"
<<<<<<< HEAD
DELTA_ID: "CD-MCP-GATEWAY-INTEGRAL-20261227"
FINDING_ID: "CD-GATEWAY-PILOT-READINESS-20261227"
DATA_ISO: "2026-12-27T19:40:00Z"
AGENTE: "DOT/JARVIS"
OWNER: "CentralDark-Core/apps/modulos/mcp; Gateway Hermes nativo"
REPO: "ServerVpss/CentralDark"
BRANCH: "main"
MAIN_SHA: "fc38ff8650a94f4b239281a82ea8d3ec95be891a"
HEAD_SHA: "01fd196cc215fc7c2126d22fa61db883b2270721"
BLOB_SHA: "882190421e1fdfdc7e0833a6142ce057b34a654e"
ARQUIVO: "CentralDark-Core/apps/modulos/mcp/src/tools/core/hermes_delegar_tarefa.js"
LINHA: "Ações descobrir/descrever, referência da etapa 1 recuperada"
DESCOBERTA: "Primeira promoção piloto abortou na descoberta após restart; rollback restaurou estágio 1 e ambas as conexões."
HIPOTESE: "Janela de prontidão 60s pode ser insuficiente para inicialização do Gateway/MCP; confirmação depende da nova telemetria HTTP."
CAUSA: "FAIL discovery após 30 polls, exit 1; início serviço 19:33:25, rollback 19:34:26 UTC. Causa interna ainda não conclusiva porque script ocultava status e contagem por tentativa."
BASELINE_T0: "Stage 1 live 4 EasyPanel em ambos os conectores, código MAIN 01fd196; Hermes settled e sem entregas claimed/queued antes de reiniciar."
MENOR_DELTA: "Restaurar automaticamente etapa 1; no script existente aumentar readiness de 30 para 90 polls e registrar somente HTTP/contagem por transição. Nenhuma permissão ou condição de sucesso afrouxada."
TESTE: "Primeira promoção script db8d5ba944bf06b0770d22a72216b1b9a2a02d55c4eb62bcfc48d05f6a900059 exit 1; bash -n nova revisão PASS; retry único em curso."
RESULTADO_T1: "Rollback confirmado SHA Gateway 05639ea58cf7730614668bb8616acb850855332800a66521a91bcbf6b1f42a62, MCP 55bea97815523c3ae98575bdc8913b3b9e981e6b52e7c9abac45ce89c72c687b, ambas discovery HTTP200 e quatro ferramentas."
CONTRAPROVA: "Hashes ativos voltaram ao stage1; localhost health 200, chamados externos retornaram as quatro ferramentas. A segunda tentativa não relaxa 401, parâmetros ou nome permitido."
EVIDENCIA_SHA256: "55bea97815523c3ae98575bdc8913b3b9e981e6b52e7c9abac45ce89c72c687b"
RECIBO: "https://github.com/ServerVpss/CentralDark/blob/01fd196cc215fc7c2126d22fa61db883b2270721/CentralDark-Core/apps/modulos/mcp/src/tools/core/hermes_delegar_tarefa.js ; rollback TkcHxD; script revisado SHA256 b257e36e93255c3ab430f04571b597552d0a7b4d34df55c808fbfcc9e8cb8139, PID Casa 30304, rollback Axa3LA; não afirmar sucesso do retry."
STATUS: "FALHOU primeiro piloto; APROVADO recuperação estágio 1; PENDENTE segunda prova"
DEPENDENCIAS: "Gateway readiness após restart, sessão admin, chave privada existente, catálogo e contrato nativo; uma caneta por escopo."
ULTIMO_PASS: "Descoberta real stage1 recuperada nas duas conexões; piloto isolado 64/64."
NEXT_CURSOR: "Aguardar PID 30304, verificar status e contagem observados, teste direto e negativos no ambiente final; sem novo retry automático."
FIXED_POINT: "PENDENTE chamada direta em produção; preservar etapa 1 e A2A separado."
```


### Promoção piloto comprovada — 27/12/2026

- [x] Readiness do Gateway e descoberta de quatro ferramentas.
- [x] Execução de leitura focal `mcp__EASYPANEL_MCP__search_procedures` com argumentos exatos, 5 resultados nos dois conectores; 159 e fingerprint preservados.
- [x] Contraprovas de acesso, parâmetros e regressão, suite permanente 7/7 no código ativo.
- [ ] Readback da publicação e fiscal; não declarar catálogo executável universal nem A2A corrigido.
=======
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
>>>>>>> origin/main

```yaml
MISSION_ID: "CD-MCP-ADMIN-OAUTH-TUNNEL-20261226"
CHECKPOINT_ID: "MCP-REMOTE-PARITY-20261218"
<<<<<<< HEAD
DELTA_ID: "CD-MCP-GATEWAY-INTEGRAL-20261227"
FINDING_ID: "CD-GATEWAY-READ-PILOT-PROD-20261227"
DATA_ISO: "2026-12-27T19:41:00Z"
AGENTE: "DOT/JARVIS"
OWNER: "CentralDark-Core/apps/modulos/mcp; gateway/platforms/api_server.py; tools/calls.py; tools/registry.py"
REPO: "ServerVpss/CentralDark"
BRANCH: "main"
MAIN_SHA: "2bf5f070ee582544784f4e6e54a2b5107c657e3c"
HEAD_SHA: "01fd196cc215fc7c2126d22fa61db883b2270721"
BLOB_SHA: "882190421e1fdfdc7e0833a6142ce057b34a654e"
ARQUIVO: "CentralDark-Core/apps/modulos/mcp/src/tools/core/hermes_delegar_tarefa.js"
LINHA: "Adapter existente, ações descobrir/descrever/executar_leitura; base publicada"
DESCOBERTA: "Piloto focal pela conexão MC-ADMIN existente executa a busca de procedimentos EasyPanel pelo Gateway nativo, sem novo pareamento."
HIPOTESE: "A primeira falha era de prontidão; a segunda tentativa observou HTTP0 no início e HTTP200 com 4 ferramentas na tentativa 12. Não afirmar exclusivamente timeout como causa interna."
CAUSA: "Gateway sem resposta durante inicialização; janela maior e telemetria permitiram confirmar readiness e execução, sem alterar autenticação."
BASELINE_T0: "Stage 1 em produção e MAIN; primeira promoção piloto FAIL discovery, rollback 200 nos dois conectores."
MENOR_DELTA: "Promover somente POST read piloto com nome/args exatos list projects risk=query, guard final nativo, adapter e manifesto focal; teste permanente sem caminho temporário fixo e sem dependência pytest. Sem chamada genérica ou escrita/destrutiva."
TESTE: "64/64 MC-ADMIN src/dist/OAuth/dispatcher; contraprova native fixture; nova suite permanente 7/7 usando runtime real isolado. Segunda promoção exit0; HTTP200 5 procedure matches e listProjects; 401 anônimo e 403 argumento adulterado."
RESULTADO_T1: "MC-ADMIN e 12323 reais 2/2 HTTP200 HERMES_NATIVE_READ_PILOT_SEARCHED, 5 procedures cada; status 159 runtime,23 destructive,16 rotas, fingerprint idêntico b526d18f8701a14ec3a2628ae71ee3af04b67e75d538e9c3ae0ca0ca2b7835aa."
CONTRAPROVA: "Anon401, showSecrets403, nome indevido/guard/policy/middleware negados na suite; 159/fingerprint preservados, sem efeito mutante. Busca não é listagem dos projetos; não prova capacidade universal."
EVIDENCIA_SHA256: "55bea97815523c3ae98575bdc8913b3b9e981e6b52e7c9abac45ce89c72c687b"
RECIBO: "Base relida https://github.com/ServerVpss/CentralDark/blob/01fd196cc215fc7c2126d22fa61db883b2270721/CentralDark-Core/apps/modulos/mcp/src/tools/core/hermes_delegar_tarefa.js ; produção src a7bba789f7ac1e9feb8c114d4cfc50068dc610e8b195aacb94a8ce0074df5905, API 283ed21825a9f70998cd974da0af6a1cc0ba78e70d1045c8aed2a52c35b589b0; correlações bc29ea3b-95e6-4738-9727-9342bc6c17a9 e 56728207-b1c0-4f61-9f9c-7fa16e66751a; rollback Axa3LA; suite SHA 47100f48bac5a566c2574d055b9c45db1ff60c47727b6d86d9426f51efcd04f7."
STATUS: "APROVADO piloto focal em produção nas duas conexões; publicação código e fiscal em verificação."
DEPENDENCIAS: "Gateway nativo perfil default, registry/guard/policy, EasyPanel autenticado, MC-ADMIN existente. A2A diferente do caminho local; retorno tardio ainda PENDENTE separado."
ULTIMO_PASS: "Stage 2 pilot HTTP200 real 2/2, 5 procedures, negativos e catálogo preservado; 7/7 teste permanente."
NEXT_CURSOR: "Publicar somente candidato exato acompanhado de testes e recibo; conferir MAIN/RASTRO/fiscal 29/29. Manter execução universal e outras operações fora deste piloto; recuperar retorno SOL/Jarvis separado."
FIXED_POINT: "APROVADO funcional do piloto específico; PENDENTE readback publicação/RASTRO e demais critérios do objetivo Gateway completo não demonstrados."
```


### Consulta real dos projetos EasyPanel — 27/12/2026

- [x] Contrato nativo estrito `execute_query`/`listProjects`, sem novo conector.
- [x] Dois projetos reais por ambas as conexões, busca anterior preservada e catálogo 159/fingerprint idêntico.
- [x] 66 testes de adapter, 9/9 suite Gateway e negativas de autorização, args e retorno.
- [ ] Readback e fiscal do compromisso publicado. Não afirmar execução irrestrita.
=======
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
>>>>>>> origin/main

```yaml
MISSION_ID: "CD-MCP-ADMIN-OAUTH-TUNNEL-20261226"
CHECKPOINT_ID: "MCP-REMOTE-PARITY-20261218"
<<<<<<< HEAD
DELTA_ID: "CD-MCP-GATEWAY-INTEGRAL-20261227"
FINDING_ID: "CD-GATEWAY-EASYPANEL-PROJECTS-PROD-20261227"
DATA_ISO: "2026-12-27T20:06:05Z"
AGENTE: "DOT/JARVIS + CODEX TERRA"
OWNER: "CentralDark-Core/apps/modulos/mcp; gateway/platforms/api_server.py"
REPO: "ServerVpss/CentralDark"
BRANCH: "main"
MAIN_SHA: "e46789638e2c0d7cf3cb30dfeadcfcfeaa89ee46"
HEAD_SHA: "e46789638e2c0d7cf3cb30dfeadcfcfeaa89ee46"
BLOB_SHA: "e4c63a4a0a9607a829b81388bf5ba134087ce8be"
ARQUIVO: "CentralDark-Core/apps/modulos/mcp/src/tools/core/hermes_delegar_tarefa.js"
LINHA: "Ação executar_leitura, allowlist de search_procedures e nova execute_query listProjects"
DESCOBERTA: "Consulta real listProjects por MC-ADMIN e 12323 retornou centraldark e centraldarkbot; CHEFE já contraprovara busca anterior no ChatGPT em 136ms."
HIPOTESE: "Reutilizar o guard final e contrato da única porta para mais uma operação focal de leitura, sem duplicar integração nem credenciais."
CAUSA: "Etapa 2 só permitia search_procedures; EasyPanel execute_query real exige procedure e recebe input, showSecrets opcional proibido no piloto."
BASELINE_T0: "Etapa 2 funcional: busca 5 procedures, 159 runtime e fingerprint original; listagem real ainda bloqueada."
MENOR_DELTA: "Somente nome mcp__EASYPANEL_MCP__execute_query e args {procedure:'listProjects',input:{}}; resposta projetada somente nomes, máx200, sem showSecrets; preserve busca anterior e guard native. Um escritor por escopo Gateway e adapter; candidato Compose focal, mesmas conexões."
TESTE: "Native 9/9 testes duráveis e contraprova real isolada 2 projetos; adapter 66 funcionais, build/typecheck, E2E isolado quatro combinações src/dist. Promoção exit0, discovery attempt13 HTTP200 4, busca200 5, projetos200 2; anon401 e extras/other procedure403."
RESULTADO_T1: "2/2 conectores HERMES_NATIVE_PROJECTS_LISTED HTTP200, centraldark e centraldarkbot; busca anterior 2/2 HTTP200 5; status 159 runtime/23 destructive/16 rotas e fingerprint b526d18f8701a14ec3a2628ae71ee3af04b67e75d538e9c3ae0ca0ca2b7835aa."
CONTRAPROVA: "Sem novo pareamento, 401 anônimo, 403 showSecrets mesmo false e listProjectsAndServices fora da allowlist; policy denial, middleware nested rewrite, validadores de saída. Nenhuma execução mutante ou destrutiva. A2A recovery pela sessão Jarvis original 310e4dbb... retornou SOL, mas late wake continua falho; não confundir."
EVIDENCIA_SHA256: "a7bba789f7ac1e9feb8c114d4cfc50068dc610e8b195aacb94a8ce0074df5905"
RECIBO: "Base https://github.com/ServerVpss/CentralDark/blob/e46789638e2c0d7cf3cb30dfeadcfcfeaa89ee46/CentralDark-Core/apps/modulos/mcp/src/tools/core/hermes_delegar_tarefa.js ; produção src 410f934e7ea3747eb6acbad3c726a88b62f68eabc28022db3b4e482be8c525d8 API 5eb9aef74253e52a55668decb80309a7409135346429a179517d0567a79345c2; correlações 3eba0d28-d747-460f-979b-d3abea30280e e beab0732-d66e-478f-bcbe-aa2e27e7eeff; rollback hRRt7Q; PR #2332 atualizado a303a026e779207b508ac342d781f30d4f4320f9 sem conflito; CI separado."
STATUS: "APROVADO consulta real em produção 2/2; publicação e fiscal em verificação."
DEPENDENCIAS: "Gateway nativo perfil default, EasyPanel autenticado, MC-ADMIN existente, native registry guard. PR #2332 e CI independentes; sem liberar execução geral."
ULTIMO_PASS: "Etapa 3 real 2 projetos; etapa 2 busca 5 preservada, 159 e fingerprint idênticos."
NEXT_CURSOR: "Publicar lote exato e reler, fiscalizar 29/29 e PR. A seguir, CHEFE determinou tratar AGENTS cap separadamente; retorno tardio SOL/Jarvis com parecer recuperado mas correção pendente. Não ampliar leitor para operações não provadas."
FIXED_POINT: "APROVADO subescopo consulta de projetos; PENDENTE publicação/RASTRO e objetivo Gateway integral além das duas chamadas focalizadas."
```


### PR #2332 — correção focal do limite AGENTS

CHEFE autorizou o AGENTS conciso, apontando owners vigentes, sem cortar regra ou elevar cap. Correção de governança de entrada, separada do runtime MCP já aprovado. Não fechar CI inteiro por este delta; contraprova de carregamento no contexto 128k e guard original, preservar os outros gates.
=======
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
>>>>>>> origin/main

```yaml
MISSION_ID: "CD-MCP-ADMIN-OAUTH-TUNNEL-20261226"
CHECKPOINT_ID: "MCP-REMOTE-PARITY-20261218"
<<<<<<< HEAD
DELTA_ID: "CD-PR2332-AGENTS-CAP-20261227"
FINDING_ID: "CD-AGENTS-OWNER-PROGRESSIVE-READ-20261227"
DATA_ISO: "2026-12-27T20:22:00Z"
AGENTE: "DOT/JARVIS + CODEX TERRA + leitores independentes"
OWNER: "CentralDark-Core/AGENTS.md; Skill Mãe e owners existentes"
REPO: "ServerVpss/CentralDark"
BRANCH: "main"
MAIN_SHA: "aa7eeab4035b944716a50bbba97e78bbc31661ac"
HEAD_SHA: "6557185978af9e59b99747db625d16609fefd4da"
BLOB_SHA: "8a629e642ef05d52bf06fe08cd8121839ea73565"
ARQUIVO: "CentralDark-Core/AGENTS.md"
LINHA: "Arquivo integral, entrada canônica, referências e vínculos consumidos"
DESCOBERTA: "CI do PR #2332 acusa Core 181883 caracteres >32000; cadeia root+Core+descendente 202704 >30600. Teto real Core 9779."
HIPOTESE: "AGENTS como índice nativo enxuto e regras nos owners existentes, leitura por intenção, preserva comportamento sem truncagem."
CAUSA: "Acúmulo de 83 seções, muitas duplicadas ou históricas, acima do cap nativo; não elevar cap nem reduzir governança por corte cego."
BASELINE_T0: "AGENTS Core 181883, root11946, maior descendente8875, cadeia202704, guard exit1. CI anterior também falha profile exports, shebang e literal caminho temporário; estes não são a causa do tamanho."
MENOR_DELTA: "16 documentos existentes: AGENTS e Skill Mãe + 14 owners, 75 seções preservadas com âncoras e rebasing, 3 dedup exatos/5 pointers, 6 whitespace não significativo normalizados; 89 bindings críticos preservados. Históricos frequência AUTO/PR-mãe e ledger #175 segregados sem alterar política vigente."
TESTE: "Guard nativo tamanho baseline FAIL→candidato PASS; 83/83 fontes, 75/75 migrações e 115/115 referências; loader real 128k 30420 chars, tails3/3 sem truncagem; diff check PASS, no_tmp PASS, portable-kernel/frequency/lineage251/portability PASS; auditoria independente."
RESULTADO_T1: "AGENTS candidato 9529 caracteres, maior cadeia30350 (<30600), 250 caracteres de margem no Core, redução 94,76% do arquivo. Manifesto e hashes dos 16 paths exatos verificados; nenhuma alteração em runtime, guards ou cap."
CONTRAPROVA: "Identidade/total-deploy/verify_repo_contract continuam falhando pela mesma ausência prévia de CLAUDE.md/workflow; entrada 22→19 erros baseline, sem novos; SOUL anchor já stale antes, não alegar fiscal global verde. Provas de tamanho, preservação e loader são escopos distintos, não consumo universal."
EVIDENCIA_SHA256: "9de6192b9f64fa74b939fbca69d378d453629ce935b6d605ba7e671aaee39410"
RECIBO: "Base relida https://github.com/ServerVpss/CentralDark/blob/6557185978af9e59b99747db625d16609fefd4da/CentralDark-Core/AGENTS.md ; candidato SHA 550aff5233c6f9d147dd0dfaa596ebb2c975efa2d332c3755232794685c9bd04, pacote SHA d607e8f2e33a321c266d625bc02c6d68f4b24d29880b4ec1e6cff0f2f8e32759, patch 7a8f884103de1386a1770d4bed8f6adb0c3e3b53d4feec8247679b05677bf8fb, migration manifest bb26b84cd8c5b4038d2012c7938dcd06655e4d717eaa2de010f37ff46991df06; CI anterior https://github.com/ServerVpss/CentralDark/actions/runs/52164659938."
STATUS: "APROVADO tamanho e contraprovas focalizadas em candidato; publicação e CI do HEAD exato em verificação."
DEPENDENCIAS: "BOOT/LEIA, RULES, SOUL, Skill Mãe e owners atuais; cap guard original, escopo por intenção, writer único e consumidores literais."
ULTIMO_PASS: "Candidato 9529/30350, loader native 128k sem truncar, 83/75/115 provas, zero novos failures nos testes comparados; diff e no_tmp PASS."
NEXT_CURSOR: "Publicar lote de 16 owners + recibo na MAIN, reler, fiscalizar 29/29 e atualizar PR sem merge. Conferir CI cap no HEAD exato; falhas independentes não são parte desta correção."
FIXED_POINT: "PENDENTE readback/CI do HEAD novo e contratos globais preexistentes; aprovado tamanho e leitura nativa no candidato."
```


**Confirmação CI — AGENTS e caminho temporário:** ambos os steps passaram no HEAD do PR atualizado. Export/shebang permanecem falhas independentes; o CI geral não está aprovado.

```yaml
MISSION_ID: "CD-MCP-ADMIN-OAUTH-TUNNEL-20261226"
CHECKPOINT_ID: "MCP-REMOTE-PARITY-20261218"
DELTA_ID: "CD-PR2332-AGENTS-CAP-20261227"
FINDING_ID: "CD-AGENTS-CI-CAP-PASS-20261227"
DATA_ISO: "2026-12-27T20:32:00Z"
AGENTE: "DOT/JARVIS"
OWNER: "CentralDark-Core/AGENTS.md; Skill Mãe e owners atuais"
REPO: "ServerVpss/CentralDark"
BRANCH: "main"
MAIN_SHA: "e198d8951bf025b6ff07012d8c05704c2fd13145"
HEAD_SHA: "e198d8951bf025b6ff07012d8c05704c2fd13145"
BLOB_SHA: "015381bdd15e131a0d51244a756f3ee8a2d43bf2"
ARQUIVO: "CentralDark-Core/AGENTS.md"
LINHA: "Índice conciso e vínculos normativos integralmente relidos"
DESCOBERTA: "CI do PR #2332 confirmou o guard de cap dos AGENTS e o guard de caminhos temporários no código atualizado."
HIPOTESE: "Redução por owners e correção descritiva do recibo eliminam somente os dois impedimentos respectivos."
CAUSA: "Core e cadeia excediam cap; texto do próprio recibo continha referência literal a caminho temporário, sem depender dele."
BASELINE_T0: "CI 52164659938: cap, caminho temporário, export e shebang falhavam."
MENOR_DELTA: "Sem alteração de guard: AGENTS 9529 chars e migração por owners, errata da frase. PR atualizou para MAIN sem merge."
TESTE: "CI run 52167377629 Repository guards job161314516539, steps Keep every AGENTS.md under its truncation cap e Forbid literal paths outside the baseline completed success."
RESULTADO_T1: "2 steps anteriormente vermelhos agora success; MAIN e198d895, PR HEAD 33d3490b21b4efa0c664fce02125fec2738a9052, mergeable true, 17/17 paths readback, fiscal anterior 29/29 PASS."
CONTRAPROVA: "Export profile e portable Bash shebang steps continuam failure preexistente; CI geral não verde. Native loader e links já provados. Não alterar cap, não confundir guard com consumo universal."
EVIDENCIA_SHA256: "550aff5233c6f9d147dd0dfaa596ebb2c975efa2d332c3755232794685c9bd04"
RECIBO: "https://github.com/ServerVpss/CentralDark/blob/e198d8951bf025b6ff07012d8c05704c2fd13145/CentralDark-Core/AGENTS.md ; https://github.com/ServerVpss/CentralDark/actions/runs/52167377629/job/161314516539 ; https://github.com/ServerVpss/CentralDark/pull/2332#issuecomment-8129795902"
STATUS: "APROVADO correção AGENTS cap e caminhos temporários no CI real. Não é CI global aprovado."
DEPENDENCIAS: "Owners vigentes, guard nativo, PR atualizado, outros guards separados."
ULTIMO_PASS: "AGENTS 9529 chars, 83/75/115 provas, loader native, CI dois steps success; fiscal e MAIN readback completos da etapa anterior."
NEXT_CURSOR: "Preservar a aprovação; não repetir guard sem mudança. Export e shebang fora do delta AGENTS, lidar se autorizado; retorno tardio A2A em curso. Não mergear PR com falhas."
FIXED_POINT: "APROVADO subescopo limite AGENTS/caminho temporário; PENDENTE CI global e retorno tardio A2A."
```


### Gateway Integral — prova nativa Jarvis sem clique

Credencial de serviço própria do perfil, gerada e guardada internamente conforme autorização CHEFE, sem valor em Git. Autenticação/perfil e canário de RUN comprovados; adapter para status e execução via MC-ADMIN continua candidato, não declarar toda execução disponível.

```yaml
MISSION_ID: "CD-MCP-ADMIN-OAUTH-TUNNEL-20261226"
CHECKPOINT_ID: "MCP-REMOTE-PARITY-20261218"
DELTA_ID: "CD-GATEWAY-INTEGRAL-NATIVE-JARVIS-20261227"
FINDING_ID: "CD-GATEWAY-JARVIS-PROFILE-CANARY-20261227"
DATA_ISO: "2026-12-27T20:52:00Z"
AGENTE: "DOT/JARVIS + CODEX TERRA"
OWNER: "gateway/platforms/api_server.py; CentralDark-Core/infra/api/hermes/README.md"
REPO: "ServerVpss/CentralDark"
BRANCH: "main"
MAIN_SHA: "deeb04c894c35c8d1685639021a6c96e8a43681c"
HEAD_SHA: "deeb04c894c35c8d1685639021a6c96e8a43681c"
BLOB_SHA: "25cd72cbbcfa958c29b35999f16790faac15c1b1"
ARQUIVO: "gateway/platforms/api_server.py"
LINHA: "Profile prefix middleware; list/get session; _admit_to_live_bot_chat; RUN API"
DESCOBERTA: "Gateway nativo alcança diretamente o Bot Chat canônico Jarvis pela API autenticada do perfil, sem clique e sem compartilhar a chave default."
HIPOTESE: "Reutilizar prefixo nativo por perfil, segredo próprio e RUN/receipt existente para observar/delegar, sem outro Gateway."
CAUSA: "Default key não autentica Jarvis e resolver nativo do perfil não tinha API_SERVER_KEY; adapter atual cria sessão própria default e delegação mutante está em quarentena."
BASELINE_T0: "GET profile Jarvis com default key 401; API_SERVER_KEY ausente no resolver escopado; CLI nativa recuperava sessão, não endpoint MCP."
MENOR_DELTA: "CHEFE autorizou gestão de credencial interna: provisionar exclusivamente chave própria do Jarvis pelo save_env_value nativo, no perfil privado, mode0600, sem restart/valor exibido; canário sem ferramentas via RUN para Bot Chat existente. Preparar key-file privado e Compose candidato, ainda não aplicar adapter."
TESTE: "GET perfil/session200 exact Bot Chat; own capabilities200, default→Jarvis401, Jarvis→default401, Jarvis→SOL401. GET lista título exato + include_hidden true 200, 1 sessão, has_more false. POST canário 202 run_94dad659c57248ad9b3fdf7fdc2a4ca1; polling GET200 completed session_id exato, saída nonce confirmada."
RESULTADO_T1: "Acesso e canário nativos do Jarvis APROVADOS, sem novo pareamento humano e sem restart. Não é ainda chamada pelo MC-ADMIN; adapter status em candidato."
CONTRAPROVA: "Isolamento cross-profile 3 recusas, nenhuma ação externa solicitada, sem ferramenta/redelegação no canário. Recebimento202 não foi tratado como conclusão; retorno completed verificado. Runner estruturado/aprovação humana geral permanece não comprovado; readOnlyHint não autoriza."
EVIDENCIA_SHA256: "5eb9aef74253e52a55668decb80309a7409135346429a179517d0567a79345c2"
RECIBO: "https://github.com/ServerVpss/CentralDark/blob/deeb04c894c35c8d1685639021a6c96e8a43681c/gateway/platforms/api_server.py ; Run run_94dad659c57248ad9b3fdf7fdc2a4ca1, idempotency CD-GATEWAY-JARVIS-API-CANARY-20261227; Compose candidato SHA 3e17a6a0b3ffbb832fe66e33e362e1fec517631ef88cc8b5bfa7a771ce176997 config PASS; segredo não registrado."
STATUS: "APROVADO autenticação e canário de transporte nativo Jarvis; PENDENTE adapter MC-ADMIN e autorização de delegação genérica."
DEPENDENCIAS: "Perfil Jarvis com chave própria, transporte privado já existente, API native, Bot Chat único; sem chave default como fallback. Native policy/approval e gate para delegação, sem nova política paralela."
ULTIMO_PASS: "RUN native Jarvis 202→completed, sessão exata e nonce; GET capabilities200, 3 cross-profile 401, sem restart."
NEXT_CURSOR: "Selar docs/checkpoint, implementar status Jarvis com key-file fixo no mesmo adapter e prova isolada; promover somente após teste. Delegação genérica e aprovação nativa real continuam em investigação; não classificar RUN mutante como leitura."
FIXED_POINT: "APROVADO subescopo autenticação/retorno nativo Jarvis; PENDENTE MC-ADMIN target status/execução e fluxo de autorização."
```


### Gateway Integral — status Jarvis pelo MC-ADMIN em produção

A fatia de observação está comprovada; não amplia autorização de execução.

```yaml
MISSION_ID: "CD-MCP-ADMIN-OAUTH-TUNNEL-20261226"
CHECKPOINT_ID: "MCP-REMOTE-PARITY-20261218"
DELTA_ID: "CD-GATEWAY-INTEGRAL-STATUS-JARVIS-20261227"
FINDING_ID: "CD-GATEWAY-JARVIS-STATUS-MC-ADMIN-PROD-20261227"
DATA_ISO: "2026-12-27T21:02:49Z"
AGENTE: "DOT/JARVIS + CODEX TERRA + contraprova independente"
OWNER: "CentralDark-Core/apps/modulos/mcp/README.md; adapter Hermes existente"
REPO: "ServerVpss/CentralDark"
BRANCH: "main"
MAIN_SHA: "ea1ccfd19fdd772abcfe1d5eee8bf516ddae06dc"
HEAD_SHA: "ea1ccfd19fdd772abcfe1d5eee8bf516ddae06dc"
BLOB_SHA: "7e2a439fa956e5632e47b4637f49777b9f6b1675"
ARQUIVO: "CentralDark-Core/apps/modulos/mcp/src/tools/core/hermes_delegar_tarefa.js"
LINHA: "config, exactJarvisStatus, canonicalJarvisBotChat, STATES e handler status_jarvis"
DESCOBERTA: "Gateway já comprovava perfil Jarvis e Bot Chat por API nativa; MC-ADMIN não expunha esse acompanhamento sem clique e não reconhecia waiting_for_approval."
HIPOTESE: "Reutilizar mesmo dispatcher, perfil fixo, segredo próprio, listagem única e detalhe do Bot Chat; distinguir metadados, aprovação pendente e execução."
CAUSA: "Adapter anterior usava apenas destino default; não havia chave própria Jarvis montada nem ação limitada para observar seu Bot Chat."
BASELINE_T0: "MAIN ea1ccfd19fdd772abcfe1d5eee8bf516ddae06dc, blob anterior do adapter 7e2a439fa956e5632e47b4637f49777b9f6b1675; descoberta/descrição e dois pilotos EasyPanel funcionais, 159 ferramentas e fingerprint b526d18f8701a14ec3a2628ae71ee3af04b67e75d538e9c3ae0ca0ca2b7835aa. Credencial do perfil nativo e canário RUN já comprovados separadamente."
MENOR_DELTA: "Adicionar somente status_jarvis ao adapter existente, lista única e detalhe com ID exato, projeção de metadados e waiting_for_approval no enum; key-file Jarvis fixo, sem aceitar parâmetros ou fallback de chave default. Dist, fixture, manifesto informativo e Compose existente atualizados. Guard, quarentena de delegar, fingerprint e dois pilotos preservados."
TESTE: "Build e typecheck PASS; tests/hermes-native 14/14 src + 14/14 dist; OAuth real fixture 14/14 src + 14/14 dist; dispatcher 14 internos; guard 46/46; QA independente 26/26 + 28/28 regressão; teste de caminho inválido corrigido com 14+14 novamente. JARVIS_STATUS_INTERNAL_PASS, PID7412 exit0. Provas reais MC-ADMIN e 12323 HTTP200."
RESULTADO_T1: "MC-ADMIN e 12323: HERMES_NATIVE_JARVIS_AUTH_READ_VERIFIED, profile jarvis, capabilitiesHTTP200, canonicalFound true, messageCount238, archived false, effectVerified false; 159 ferramentas preservadas, fingerprint b526d18f8701a14ec3a2628ae71ee3af04b67e75d538e9c3ae0ca0ca2b7835aa. Promoção sem restart Hermes; ListProjects real 2/2 (centraldark e centraldarkbot), busca anterior 2/2 cinco resultados. Código e docs publicados em 828ca4878201f5f118615a1c0fc321594a5bdf06, 7/7 readback. Esta errata corrige apenas a cerca YAML da mensagem de commit."
CONTRAPROVA: "Fixtures negam chave default, token incorreto, key-file ausente/inválido, campos adicionais, perfil/URL/token fornecidos pelo cliente, sessão ambígua/ausente/arquivada, ID divergente/inválido, conta não admin; nenhum ID bruto/preview/output/segredo retornado. Quarentena mutante preservada. ended_at não prova RUN; metadados não provam execução; aprovação humana de operação genérica não comprovada."
EVIDENCIA_SHA256: "410f934e7ea3747eb6acbad3c726a88b62f68eabc28022db3b4e482be8c525d8"
RECIBO: "https://github.com/ServerVpss/CentralDark/blob/ea1ccfd19fdd772abcfe1d5eee8bf516ddae06dc/CentralDark-Core/apps/modulos/mcp/src/tools/core/hermes_delegar_tarefa.js ; https://github.com/ServerVpss/CentralDark/pull/2332 ; evidência SHA256 do blob imutável anterior; correlações MC-ADMIN 80f7913a-442e-4cfa-b9e7-bad422f0edf7 e 12323 9b7480df-f167-4eef-b83c-126160a1c271; patch ccbed3f635562a4b4b7fee88d3642aac5b340ac4eeb55afda085dfefcf619feb, fonte aa14af40fd55253b3f33d1f4f04c5a8ef7d608d6b6511f10f733658faa9a18d0, dist b7c59cd1ddd5a68699798bf02f1ffdee5884354993b6fb3618f0eac5a63e0a2b; Compose live SHA 0def730e8a920126681b5e0d1f968c0044798b6ddb37466712c09ab74457b7ed; manifesto live SHA d257c97ea43f7120ae6ab5e0e6c86df31e42d8ec1a8f9e7f3193be2e58d315c7. Patch final 5c6f9229d69cace8d05f496155cc91fc403096cbc9ad244e8c63acbabbb5f2c9 (somente literal de fixture inválido ajustado antes da publicação; fonte/dist/manifesto intactos); rollback stage3 preservado; nenhum valor de segredo no recibo."
STATUS: "APROVADO status Jarvis como leitura de metadados via ambos conectores em produção; MAIN publicada e relida; PENDENTE fiscal e execução delegada autorizada."
DEPENDENCIAS: "OAuth admin e identidade auditável, key-file próprio e prefixo fixo Jarvis, transporte privado existente, sessão nativa canônica, guard/manifesto de destrutivas e rollback stage3."
ULTIMO_PASS: "JARVIS_STATUS_INTERNAL_PASS exit0; ambas chamadas reais HERMES_NATIVE_JARVIS_AUTH_READ_VERIFIED HTTP200, 159 e fingerprint intactos; build/typecheck e suites aprovadas; sem restart Hermes."
NEXT_CURSOR: "Fiscalizar 29 campos do recibo corrigido no PR vigente. Preservar status; delegação mutante deve passar contrato canônico e aprovação por operação com compensação comprovada, sem abrir quarentena nem prometer rollback externo por cancelamento."
FIXED_POINT: "APROVADO subescopo acompanhamento de metadados Jarvis no MC-ADMIN; MAIN publicada e relida; PENDENTE fiscal e delegação integral autorizada. Não é status RUN nem FIXED_POINT geral."
```


### Gateway Integral — consulta de estado do RUN Jarvis pelo MC-ADMIN em produção

Leitura de RUN existente, sem criar tarefa e sem abrir quarentena.

```yaml
MISSION_ID: "CD-MCP-ADMIN-OAUTH-TUNNEL-20261226"
CHECKPOINT_ID: "MCP-REMOTE-PARITY-20261218"
DELTA_ID: "CD-GATEWAY-INTEGRAL-RUN-STATUS-JARVIS-20261227"
FINDING_ID: "CD-GATEWAY-JARVIS-RUN-STATUS-MC-ADMIN-PROD-20261227"
DATA_ISO: "2026-12-27T21:12:50Z"
AGENTE: "DOT/JARVIS + CODEX TERRA + QA independente"
OWNER: "CentralDark-Core/apps/modulos/mcp/README.md; adapter Hermes existente"
REPO: "ServerVpss/CentralDark"
BRANCH: "main"
MAIN_SHA: "6f29ed5607b83a6104cc6cf728f5d681d304e982"
HEAD_SHA: "6f29ed5607b83a6104cc6cf728f5d681d304e982"
BLOB_SHA: "0de16739dab0ab95a6eaaa40e6128c78691b1484"
ARQUIVO: "CentralDark-Core/apps/modulos/mcp/src/tools/core/hermes_delegar_tarefa.js"
LINHA: "exactJarvisRun, inputSchema, classifyInvocation e handler consultar_jarvis; GET nativo após resolução canônica"
DESCOBERTA: "O acompanhamento status_jarvis já comprovava metadados de Bot Chat, mas não o estado de um RUN; era necessário ler diretamente o RUN existente."
HIPOTESE: "Reutilizar key-file Jarvis e resolução canônica para consulta GET restrita a run_id exato, validando que o RUN pertence à sessão identificada e projetando somente estado."
CAUSA: "A ação consultar anterior era vinculada a recibo de admissão default; a API nativa Jarvis já expunha estado por GET com run_id e session_id, mas esse caminho não estava integrado ao MC-ADMIN."
BASELINE_T0: "MAIN 6f29ed5607b83a6104cc6cf728f5d681d304e982, blob fonte 0de16739dab0ab95a6eaaa40e6128c78691b1484 e SHA256 aa14af40fd55253b3f33d1f4f04c5a8ef7d608d6b6511f10f733658faa9a18d0. status_jarvis em produção; dois pilotos EasyPanel previamente funcionais; 159 ferramentas e fingerprint b526d18f8701a14ec3a2628ae71ee3af04b67e75d538e9c3ae0ca0ca2b7835aa. Canário existente run_94dad659c57248ad9b3fdf7fdc2a4ca1."
MENOR_DELTA: "Adicionar consultar_jarvis estritamente {acao,run_id}; reusar configuração de perfil Jarvis e verificação listagem+detalhe Bot Chat, apenas GET de RUN existente. Validar id, sessão, estado e perfil quando declarado. Projeção de estado sem output ou segredo. Atualizar dist, fixtures e manifesto informativo, sem alterar guard, quarentena ou delegar."
TESTE: "Build/typecheck PASS; adapter 14+14, OAuth HTTP fixture 14+14, dispatcher 14 internos, guard 46/46 (116 verificações). QA 34+28; GET real canário existente HTTP200 runIdMatches true/sessionMatches true, profile ausente, completed, sem conteúdo. JARVIS_RUN_STATUS_INTERNAL_PASS PID21660 exit0. MC-ADMIN e 12323 HTTP200 depois da promoção."
RESULTADO_T1: "Ambas conexões HERMES_NATIVE_JARVIS_RUN_STATUS HTTP200 completed, readbackRequired true, effectVerified false. MC-ADMIN primeira tentativa timeout de transporte, repetição somente leitura passou; 12323 passou. status_jarvis 2/2, 159 ferramentas e fingerprint preservados. Contraprovas de regressão reais PASS: listProjects 2/2 centraldark+centraldarkbot e busca de procedimentos 2/2 cinco resultados."
CONTRAPROVA: "Rejeita argumentos extras, ID vazio/fora do padrão, conta não admin, sessão canônica ambígua/arquivada/ID divergente, RUN de outra sessão, run_id divergente, perfil explícito incorreto e estado desconhecido. Não expõe IDs de sessão/saída/segredo. O perfil Jarvis é garantido por prefixo e segredo próprios, sem fallback; resposta nativa atual não inclui profile. completed não prova efeito externo; leitura não é admissão/recibo vinculado ao ator. Não foi criado RUN novo."
EVIDENCIA_SHA256: "aa14af40fd55253b3f33d1f4f04c5a8ef7d608d6b6511f10f733658faa9a18d0"
RECIBO: "https://github.com/ServerVpss/CentralDark/blob/6f29ed5607b83a6104cc6cf728f5d681d304e982/CentralDark-Core/apps/modulos/mcp/src/tools/core/hermes_delegar_tarefa.js ; https://github.com/ServerVpss/CentralDark/pull/2332 ; JARVIS_RUN_STATUS_INTERNAL_PASS PID21660 exit0; canário run_94dad659c57248ad9b3fdf7fdc2a4ca1; correlações MC-ADMIN 8dc3b536-2ef4-4056-90c8-ea238cc8ac42 e 12323 b6a39fc0-95ba-455c-a7f7-5bef87ac7829; patch c6e282f58161916e15fb46122c999daa0b960ebc25588a893420dc5fd7b69165, fonte 71cd4e96303f3b5ccdec714c01f182e5d37d8fafdd1a3eaaeca2561ac5cee90b, dist c4a0de0c3210faada8761b07eac5ea70587e4069ea5d12dc21d4b28e42af4a89, Compose live SHA8329c0e1a1c49286baf0f1ff3a553619af5c8b046e504225eb213f7929c32010, manifesto live c5d1efc03152e5bc265263be719f696763415b68e68d5cbfcae9928f444e926b. Regressões reais listProjects 2/2 e search 2/2, status 2/2 e fingerprint intacto; QA GET nativo independente HTTP200. Nenhum segredo no recibo."
STATUS: "APROVADO leitura estado RUN existente em ambas conexões produção; Regressões dos pilotos PASS 2/2 cada; PENDENTE selar MAIN, delegação mutante continua em quarentena."
DEPENDENCIAS: "OAuth admin e identidade auditável, chave própria Jarvis e rota privada/prefixo fixo, Bot Chat canônico único, RUN existente, guard/manifesto e política de aprovação nativa."
ULTIMO_PASS: "JARVIS_RUN_STATUS_INTERNAL_PASS exit0; MC-ADMIN e 12323 200 completed com readbackRequired true/effectVerified false; status_jarvis 2/2 e 159/fingerprint preservados; 116 verificações e QA independente aprovadas; listProjects e busca 2/2 cada."
NEXT_CURSOR: "Publicar arquivos e docs exatos, reler e fiscalizar 29 campos no PR vigente. Preservar leitura; delegar Jarvis e execução mutante genérica exigem contrato canônico próprio, autorização/compensação comprovadas, sem bypass."
FIXED_POINT: "APROVADO subescopo leitura de estado RUN existente no Bot Chat Jarvis via MC-ADMIN; PENDENTE selo MAIN e execução/delegação integral autorizada. Não comprova efeito externo."
```

```yaml
MISSION_ID: "CD-MCP-KIT-CANONICAL-20261227"
CHECKPOINT_ID: "CD-MCP-KIT-READ-PATHS-01"
DELTA_ID: "DELTA-READ-CANONICAL-PATHS-01"
FINDING_ID: "FINDING-LEIA-ROOT-404"
DATA_ISO: "2026-12-27T23:21:23+00:00"
AGENTE: "Dot Jarvis orquestrador; Codex Terra Médio adaptador Kit; Codex Terra Médio QA independente"
OWNER: "CentralDark MCP consciência/aprendizado, leitura"
REPO: "ServerVpss/CentralDark"
BRANCH: "PR #2332 rascunho; pacote MAIN aguardando CHEFE"
MAIN_SHA: "da0e712a3715e64abe37851ce5bac9ff1b8c8593"
HEAD_SHA: "da0e712a3715e64abe37851ce5bac9ff1b8c8593"
BLOB_SHA: "934fa798c84b2e9c6689fe96788b63aa96eb0105"
ARQUIVO: "CentralDark-Core/apps/modulos/mcp/src/tools/consciencia/consciencia.js"
LINHA: "99-104"
DESCOBERTA: "LEIA em MAIN está em CentralDark-Core/LEIA-ME-IA.md; atalho rodando na VPS buscava LEIA-ME-IA.md na raiz antiga e recebia 404."
HIPOTESE: "Corrigir literais canônicos e índice BOOT→LEIA sem mudar ferramentas de escrita resolve a falha."
CAUSA: "Quatro atalhos read-only e índice Kit tinham caminhos legados, não token/escopo."
BASELINE_T0: "MC e 12323 404, leitura direta caminho correto já 200. Source 5b333eb... e aprendizado276504...; 14 caminhos canônicos existentes, um legado ausente."
MENOR_DELTA: "4 JS (2 src carregados, 2 dist compilados locais), quatro leituras e índice Kit ordenado; preservar funções mutantes byte-identical."
TESTE: "18/18 src/dist owner e QA independente, build/typecheck, leitura BOOT e LEIA pelos conectores via MAIN; PID16412 exit0 src ativo e dist local compilado; kit_boas_vindas 2/2 string len4863 BOOT antes LEIA, ler_regras_inviolaveis 2/2 CANÔNICO sem HTTP404."
RESULTADO_T1: "Kit LEIA e Professor funcionando nos dois conectores via GitHub MAIN; código ativo na VPS fonte; dist no host para pacote."
CONTRAPROVA: "Sem novo token ou login, nenhuma ferramenta de escrita alterada; QA diff e bases exatas. Não afirmar enforcement automático global por índice."
EVIDENCIA_SHA256: "5b333eb276da3c429e40a7ccb0adcfdaadf552e5175b2d3b8978b6ee0aa2d529"
RECIBO: "PID16412 exit0; rollback /srv/centraldark/mcp-kit-canonical-rollback.O9kO93; patch e9346f4540b641ed5857b939060fea10101a0f36387696963adec04f96d77849; src consciência99915f40bbd3a8bb5b74aa9ec9b1738a502259ba1e86416a1d6ae8f6488d1b40 aprendizado a1ec31f5c74192503d6d27d4517c06568ec230caaaf5fc1a4431be9e802ffba5; https://github.com/ServerVpss/CentralDark/blob/da0e712a3715e64abe37851ce5bac9ff1b8c8593/CentralDark-Core/apps/modulos/mcp/src/tools/consciencia/consciencia.js#L99-L104 ; PR https://github.com/ServerVpss/CentralDark/pull/2332"
STATUS: "APROVADO"
DEPENDENCIAS: "Índice não obriga todo agente; versão dist da imagem não usada pelo runtime atual; host dist compilado para futuro pacote. MAIN aguarda lote."
ULTIMO_PASS: "Kit Professor e LEIA 4/4 live via dois conectores, 404 corrigido."
NEXT_CURSOR: "Consolidar quatro JS e testes no pacote aprovado; manter arquivos canônicos MAIN e não reintroduzir raízes antigas."
FIXED_POINT: "APROVADO para os quatro atalhos read-only e Kit, missão MCP integral pendente."
```

```yaml
MISSION_ID: "CD-MCP-OMNI-HEALTH-20261227-01"
CHECKPOINT_ID: "CD-MCP-OMNI-HEALTH-PROD-01"
DELTA_ID: "DELTA-OMNI-NATIVE-READ-01"
FINDING_ID: "FINDING-OMNI-READ-METADATA-AND-AUTHORITY"
DATA_ISO: "2026-12-27T23:40:47+00:00"
AGENTE: "Dot Jarvis único escritor; Codex Terra Médio produtor+Gateway, adaptador, fiscal de política, QA independente e CI"
OWNER: "CentralDark MCP / Hermes Gateway e OmniRoute existente"
REPO: "ServerVpss/CentralDark"
BRANCH: "VPS + PR #2332; fatia aprovada aguardando pacote canônico exato"
MAIN_SHA: "a7c3b0e1f5b4bdef76fbe15a4308857fc0c196f1"
HEAD_SHA: "a7c3b0e1f5b4bdef76fbe15a4308857fc0c196f1"
BLOB_SHA: "687b2140b3d9b8568ab2c2f0f8d91ddc2c8f0fea"
ARQUIVO: "CentralDark-Core/apps/modulos/mcp/src/tools/core/hermes_delegar_tarefa.js"
LINHA: "23-44; base imutável do adaptador"
DESCOBERTA: "OmniRoute health descoberto mas provider v3.8.55 omitia readOnlyHint; bridge original admitia só dois reads EasyPanel."
HIPOTESE: "Provar código produtor GET read-only, anotar apenas health, usar autorização explícita nativa por ferramenta e mesmo endpoint, revalidar registry/args/policy/wire e projetar saúde segura."
CAUSA: "Metadados ausentes e lista piloto fixa. Self-declared hint isolado não é autoridade, QA demonstrou sham provider."
BASELINE_T0: "110 ferramentas Omni; producer image cf580ab2...; app MCP 159/23/16; native Gateway88b73... adapter8e8f68ae...; health execução bloqueada."
MENOR_DELTA: "Chunk2990 +54 bytes único health annotations; derived image exata; uma autorização nativa allow sem argumentos; endpoint /v1/mcp/tools/read reaproveitado e adapter comunica retorno restrito; nenhuma nova conexão."
TESTE: "Isolated Omni image real network none: tools/list110, health200; produção PID18604 one-service readiness200, Redis igual; probe live110/readOnlyHint true. Native candidate QA HTTP6.76s guard negatives, root PID24300 health200+dois pilotos+old v2 cancelled; cfg matched1 deciding1. Adapter 134 testes+QA26/26 src/dist; PID4012 exit0. MC Admin e 12323 HERMES_NATIVE_DYNAMIC_READ_EXECUTED HTTP200 version3.8.55, uptime/memory, degraded0."
RESULTADO_T1: "APROVADO health real pelos dois conectores, não mera descoberta; strict zero args e retorno saúde. Genericamente autorização dinâmica depende de contrato provado e regra nativa explícita; não liberar outros por hint."
CONTRAPROVA: "HTTP403/invalid mock unknown, sham hint, absence/ask/deny/native drift no dispatch, both real unexpected args INPUT_INVALIDO; old EasyPanel 2 projetos ambos, 159/23/16 fingerprint b526d18f8701a14ec3a2628ae71ee3af04b67e75d538e9c3ae0ca0ca2b7835aa. Redis e v2 cancelled preservados."
EVIDENCIA_SHA256: "71cd4e96303f3b5ccdec714c01f182e5d37d8fafdd1a3eaaeca2561ac5cee90b"
RECIBO: "Producer PID18604 rollback /srv/centraldark/omniroute-health-read-rollback.SKB4Bn, image880b0f1eff0af4e998b71dafa560f7ed8c7cf023b2a955bd550e640190a56a81, chunk d6fa1ea91265d4aa1a5aae0bdaf2f858ff0704f485ad15152dbc75c852a95a27, compose8a90c0883bb3a03c50d2e3e3a831e51ebd8807f701ed3e28ec997387cc97e8f1; native f96098fa82e893ce3c5f86c2fc12ab918b41c759a6ce1b7bf642eea5c0c28ff6 rollback /srv/centraldark/gateway-omni-read-rollback.DLadEV; adapter1351aa64d8660b48d1e0d6ea4a8f6cc4bf5952e3cc0d76afed56219057a58caa rollback /srv/centraldark/mcp-omni-read-adapter-rollback.PfjLlk. https://github.com/ServerVpss/CentralDark/blob/a7c3b0e1f5b4bdef76fbe15a4308857fc0c196f1/CentralDark-Core/apps/modulos/mcp/src/tools/core/hermes_delegar_tarefa.js#L23-L44 ; PR https://github.com/ServerVpss/CentralDark/pull/2332"
STATUS: "APROVADO"
DEPENDENCIAS: "Receita reconstrução no owner Omni, bridge source pacote compatível com outras fatias; MAIN não contém ainda novo read. Generic writes/canary effect pending. Config allow exact health, não credencial."
ULTIMO_PASS: "Omni saúde real MC/12323 HTTP200, duas leituras existentes e catálogo preservados."
NEXT_CURSOR: "Selar produtor e bridge testados em MAIN com receita reprodutível e testes; não publicar efeito canário NÃO provado. Continuar integração de outros contratos de leitura via native owner approval."
FIXED_POINT: "APROVADO health Omni; missão integral MCP ainda pendente."
```

## RASTRO — GitHub MC-ADMIN: 401→200, PAT único

Checkpoint local VPS: CentralDark-Core/apps/modulos/checkpoint/mcp.md. MAIN preservada; pacote aguarda fechamento do CHEFE.

```yaml
MISSION_ID: "CD-MCP-ADMIN-OAUTH-TUNNEL-20261226"
CHECKPOINT_ID: "MCP-REMOTE-PARITY-20261218"
DELTA_ID: "CD-MCP-GITHUB-TOKEN-UNICO-20261227"
FINDING_ID: "CD-MCP-GITHUB-ENV-ALIAS-REMOVIDO-20261227"
DATA_ISO: "2026-12-27T21:52:00Z"
AGENTE: "DOT/JARVIS + CODEX TERRA + contraprova de bancada"
OWNER: "CentralDark-Core/apps/modulos/mcp (resolvers GitHub, OAuth e health); MCP runtime legado na VPS"
REPO: "ServerVpss/CentralDark"
BRANCH: "main"
MAIN_SHA: "da0e712a3715e64abe37851ce5bac9ff1b8c8593"
HEAD_SHA: "da0e712a3715e64abe37851ce5bac9ff1b8c8593"
BLOB_SHA: "22e3ff0af2fadcb92f6f5bacb612f697131fd135"
ARQUIVO: "CentralDark-Core/apps/modulos/mcp/src/index.js"
LINHA: "729–731 getInternalGhToken; src/health-deep.js:157–158; src/admin.js:670; src/oauth.js:180–183; src/tools/github/github-tools.js:24–27; src/mcp-server.js:514–522 serveStdio"
DESCOBERTA: "O mcp.env privado e o container ativo já continham somente GITHUB_TOKEN; a fonte aceitava GH_TOKEN em fallback/check. Runtime legado tinha seis fontes, inclusive hub-mission-consumer.js ausente da MAIN pinada. GitHub /user inicial HTTP401. CHEFE atualizou PAT; arquivo HTTP200 mas container antigo HTTP401. Após recarregar apenas MC-ADMIN, token ativo /user200. Conexões OAuth ainda divergiam: legacy owner-admin fixava GH_CLI_OWNER_MARKER e account admin consultava gh CLI antes do token canônico atual. A segunda causa específica estava no túnel stdio: `/srv/centraldark/mcp-dev-tunnel-stdio` executa `node src/mcp-server.js --stdio --admin`; serveStdio não preenchia options.token, logo ctx.token ausente apesar de env válido. O HTTP 12323 e túnel MC-ADMIN são entradas distintas do mesmo módulo."
HIPOTESE: "Eliminar fallback/check GH_TOKEN e preferir GITHUB_TOKEN não vazio antes da sessão gh apenas nos fluxos owner-admin já autorizados. Não elevar conta comum nem apagar credenciais distintas. Preencher apenas contexto confiável --admin stdio com GITHUB_TOKEN canônico quando nenhuma opção token explícita foi fornecida, sem tocar HTTP, provenance ou guard."
CAUSA: "Alias redundante e runtime legado; além disso, a escolha administrativa privilegiava sessão gh anteriormente guardada sobre o PAT canônico atualizado. 401 inicial do container resolveu com reload do token; 401 externo persistente e erro CLI mostram que apenas recarregar env não corrige todo o roteamento de identidade. MC-ADMIN permaneceu 401 após prioridade owner porque usa stdio; token faltava no contexto tool, não no env_file."
BASELINE_T0: "MAIN=da0e712a3715e64abe37851ce5bac9ff1b8c8593, checkpoint blob e8fd85afe8739e4216ef9fc31c96e74d8bcca675, src/index.js blob 22e3ff0af2fadcb92f6f5bacb612f697131fd135, SHA256 7877605c485b250be9aede079baff48d825437da1329faf5530b5251a2aa0273. Base exact clean-env suite 34/38; GH_TOKEN ausente do env privado e container antes da alteração; GITHUB_TOKEN presente. Não expor valores."
MENOR_DELTA: "Cinco fontes e seus cinco dist na MAIN candidata: health-deep.js, admin.js, index.js, oauth.js, tools/github/github-tools.js. Remover apenas fallback, check de presença e mensagem GH_TOKEN; MCP_OWNER_TOOL_TOKEN preservado em oauth, ctx.token preservado em github-tools. Não ressuscitar hub-mission-consumer.js na MAIN porque ausente do git tree da base. Runtime legado: corrigir somente seis referências ativas necessárias; preservar github.js que remove tokens de ambiente herdado e passa credencial escolhida ao subprocesso gh de forma efêmera. Sem alterar permissões, guard, manifesto, Gateway, adapter ou credencial. Evolução após recarga: em oauth.js getOwnerToolToken prefere GITHUB_TOKEN não vazio antes da sessão gh; em index.js somente predicado legado exato gh_scope owner-admin + gh_login centraldark-admin reutiliza getOwnerToolToken, não fixa marker. Não alterar regra de role+scope nem revalidação da conta, OAuth ordinário mantém at.gh_token. Sem token canônico configurado preserva CLI e owner distinto. Fatia stdio: serverOptions preserva ...options, injeta GITHUB_TOKEN não vazio apenas --admin CLI + admin efetivo e conta sem restrição, somente se não há token explícito (inclusive null/undefined respeitados); sem injetar em público ou conta não admin. HTTP, buildServer e authProvenance permanecem byte idênticos. Atualizar src/dist mcp-server.js: total do candidato MAIN 12 arquivos."
TESTE: "Node24.23.0 typecheck PASS e build PASS. Prova própria src/dist em ambiente vazio, sem binário gh disponível e fetch mockado: GH_TOKEN isolado rejeitado antes da rede; GITHUB_TOKEN sozinho passa, ctx.token mantém precedência, MCP_OWNER_TOOL_TOKEN permanece distinto, resolver interno sem alias; duas chamadas mock por superfície. Suite OAuth/login/health clean-env BASE 34/38 e CANDIDATO 34/38, mesmas quatro falhas nominais (account OAuth fixture, Hermes envelope, Cockpit consent e extensão compilada ausente na base). Health Telegram owner e demais OAuth/PKCE/login da suite passaram. Não chamar 38/38 nem testar mutações externas. Incremento owner-priority typecheck/build PASS, fixture SRC/DIST com gh falso disponível prova PAT canônico vence sem chamar CLI, fallback CLI e MCP_OWNER_TOOL_TOKEN mantidos, predicado legado exato, conta admin revalidada, conta não admin/escopo insuficiente/revogada/ausente sem owner, OAuth comum usa token próprio; network=0. Prova GH-only mock SRC/DIST repetida PASS. Suite clean-env final após prioridade: 34/38 idênticos à BASE e ao primeiro candidato, mesmas 4 falhas nominais. Stdio final Node24 typecheck/build PASS, SRC/DIST 12 casos por superfície via função exata e buildServer mock: admin, público, override admin false, admin por option sem flag, token explícito/null/undefined, conta reader, conta admin sem escopo, admin válido, GH_TOKEN isolado, canonical branco; 0 rede. Prova byte a byte fora de serveStdio em ambas superfícies. Runtime PID28132 exit0 STDIO_GITHUB_VIEWER_PASS / STDIO_TUNNEL_GITHUB_RUNTIME_PASS; viewers reais MC-ADMIN e 12323 2/2. Suite clean-env final com stdio: 34/38 mesmos quatro nomes de falha que BASE; sem regressão nominal. Depois do alinhamento real, 4/4 leituras de viewer e get_repo nas duas conexões confirmadas."
RESULTADO_T1: "VPS alias: PID27808 exit0, seis fontes legadas mínimas conferidas SHA256, env GITHUB_TOKEN único, health200, Hermes intacto; /user401. CHEFE atualizou PAT; arquivo /user200 e container antigo401. Recriação somente MC-ADMIN PID30484 exit0 ACTIVE_GITHUB_TOKEN_HTTP200 TOKEN_RELOAD_PASS, env único igual ao privado; sem restart Hermes. Primeira prova: viewer MC-ADMIN401, 12323 CLI error, 12323 get_repo success e MC timeout. Prioridade owner aplicada PID26084 exit0, rollback 1ombat, 12323 viewer passou (corr390d66db), MC-ADMIN ainda401 (corr42dd471f). Identificada causa stdio sem ctx.token, corrigido exclusivamente túnel PID28132 exit0 STDIO_GITHUB_VIEWER_PASS e STDIO_TUNNEL_GITHUB_RUNTIME_PASS, reiniciado apenas túnel. Prova final real 2/2 viewer `segredounlock`: MC-ADMIN corr0d459ea5-ff2f-4e52-a491-fac0e5fdf0b4; 12323 corr75e35510-60dd-4a12-bd29-3441e9ec9964. Hermes intacto, sem valor de segredo registrado. Candidato MAIN completo 12 arquivos não publicado nesta fatia; checkpoint/PR aguardam selo local. Alinhamento final do bloco serveStdio real ao candidato dos 12 casos: PID24456 exit0 STDIO_ALIGNMENT_PASS, SHA live 330e301707531a6974a0340721fe4ec5c702fa4a55d8a656a5101d48ce32fb5b, rollback qH2rM5, somente túnel reiniciado. Contraprova final alinhada 4/4 SUCCESS: viewer segredounlock e get_repo ServerVpss/CentralDark em ambas conexões. MC-ADMIN viewer e repo corr794a18d8-039d-4a38-88f5-3f974c3b9599; 12323 viewer corr65e8c50f-407d-4911-9ebf-8e1cc7cbc4f9 e repo corrcb3b2a1d-4fef-4036-944b-772aea2d663f."
CONTRAPROVA: "GH_TOKEN sozinho não autoriza resolver nem leitura; GITHUB_TOKEN sozinho opera no mock, sem tocar conta real; OAuth/ctx explícito e owner distinto conservados. Busca nominal na fonte/dist dos cinco alvos não encontra GH_TOKEN; sanitização/atribuição efêmera ao subprocesso gh em github.js intencional e preservada. hub-mission-consumer.js inexistente no git tree MAIN, não restaurado. BASE e candidato repetem as mesmas quatro falhas; health200 não significa OAuth/GitHub autenticado. /user401 antes e /user200 após recarga provam que a credencial atual funciona diretamente, mas viewer externo 401/CLI error requer resolução do caminho de owner. Contraprova de prioridade com fake gh evita credencial real e não amplia o escopo de OAuth comum; não confundir token válido com as duas conexões funcionais. Rollback xa2HZW preservado. Stdio sem flag --admin, admin efetivo false, reader, admin sem escopo e GH_TOKEN sozinho não recebem fallback; token explícito preservado, inclusive opção vazia, e nenhum authProvenance novo. HTTP e buildServer intactos. Regressão de viewer: 2/2 respostas reais titular `segredounlock` após ajuste; não confundir com prova de todas operações GitHub ou Gateway. Contraprova final após alinhamento 4/4 reais: ambas viewer identidade titular e repo correto; timeout anterior não reincidiu nessa leitura. Não comprova todas as operações GitHub."
EVIDENCIA_SHA256: "7877605c485b250be9aede079baff48d825437da1329faf5530b5251a2aa0273"
RECIBO: "https://github.com/ServerVpss/CentralDark/blob/da0e712a3715e64abe37851ce5bac9ff1b8c8593/CentralDark-Core/apps/modulos/mcp/src/index.js ; https://github.com/ServerVpss/CentralDark/blob/da0e712a3715e64abe37851ce5bac9ff1b8c8593/CentralDark-Core/apps/modulos/checkpoint/mcp.md ; https://github.com/ServerVpss/CentralDark/pull/2332 ; PID27808 exit0; rollback xa2HZW preservado. SHA256 candidato src/health-deep.js=5a2e65ae8ccbaa5f451d69d1b81ca2cc10824968139fc4785b22a928e0d2c68c, dist/health-deep.js=cb7c8539cfa27f0a8ec04a58e2b53c3fa444766d6805857a93021996dcc81c23, src/admin.js=1b3bdcc5bfda40e1cb1ab24b508fb9327d64c79153fd4e98c3d5bd88ecb77ba6, dist/admin.js=c1d5dc4ce6e560822310fae6cb62e470522d7410410b64f6fd3120ada2036cb3, src/index.js=9acd306de7b953dfe4c31e885b0e3008e363e85c9851d26d59d996c8deef4926, dist/index.js=a8a817c4ba37858d77463f7e377296a7d9aa1d0e9bcc67e8ff8bd0ce4c11a56d, src/oauth.js=fd514dd5274cb3432046628f5c1040c2da8f5b215be714f5c71b849d8460e3cc, dist/oauth.js=8f2e487ebe30ff08a414f045ed028f5f7aea3995bbe06d4fe6e3fc60e6cb908e, src/tools/github/github-tools.js=c5d2590d749bb4d2424c7f924c4702753dfdc12b58fe98405962116af885189c, dist/tools/github/github-tools.js=789d5d028c217ffd6514c064332f6825279b089a2eb0c29ccb8dc8bd9d733e10. Runtime ativo etapa alias/reload 6/6 SHA256: hub-mission-consumer.js b16779fb33f5bec296e568f4dec4bc28d8e3e733c6c1a5871eafe199e8592e7a; health-deep.js 2cef817f478cd030c16967bd07ebcf137a03247dfa4e0370d9a08eaa6cc8d6ca; admin.js 1b3bdcc5bfda40e1cb1ab24b508fb9327d64c79153fd4e98c3d5bd88ecb77ba6; index.js 5e2c638d2a7a7e23eb0f644684456d9fc13a678b3bbae00afbac48e2d3a908b0; oauth.js c8acde97d83e39f9664e69d093d44978d195365c447263692a9b27a5b98d8df3; github-tools.js 426ea1c35144fbf31d6ee552314a74231548d9cd26d39593230354534b313e05. PID30484 exit0 TOKEN_RELOAD_PASS; corr externos 9553cdb8,07bb5c24,dbe6859b. Env/token não registrados. Prioridade owner live PID26084 exit0, rollback 1ombat, index9151c3be1d95e4046c5764fbcb9158fb07284601bf48c74c77b98654913010e4 oauth bf658eb732545027dd81ced75c41510c94d7e88de86c2de95c582002296feac2; stdio live PID28132 exit0 STDIO_GITHUB_VIEWER_PASS e STDIO_TUNNEL_GITHUB_RUNTIME_PASS, mcp-server.js antes cf1c29aa725141de8be2228ed38a5e748665343f425adf7305ad84ba572018dd depois f7d464cf6c1af9d6427f22861d678a29454c5d09897b3fce138890f63a503ec8; viewer final MC-ADMIN corr0d459ea5-ff2f-4e52-a491-fac0e5fdf0b4 e 12323 corr75e35510-60dd-4a12-bd29-3441e9ec9964. MAIN candidate src/mcp-server.js base e6f45666b807dc2111a6a20a3b083f445bb368cb8db05cf701bcfa78278cddca -> 7ef2b401ed0d781f5fb3aac207124392f9049d060b52c9772c3fd3083f05bd9a; dist base 5a9f3a05a44691d4b0c1cabf0200620ffc6b224e7f451419aa290afc39862c7f -> 616a8c909a1e28bceb1fd952244fbf0f69de85ec34a49f4557e262d674f6da2b. https://github.com/ServerVpss/CentralDark/blob/da0e712a3715e64abe37851ce5bac9ff1b8c8593/CentralDark-Core/apps/modulos/mcp/src/mcp-server.js PID24456 exit0 STDIO_ALIGNMENT_PASS; mcp-server.js live SHA256 330e301707531a6974a0340721fe4ec5c702fa4a55d8a656a5101d48ce32fb5b, rollback qH2rM5. Contraprova alinhada 4/4: MC-ADMIN viewer/get_repo corr794a18d8-039d-4a38-88f5-3f974c3b9599; 12323 viewer 65e8c50f-407d-4911-9ebf-8e1cc7cbc4f9, get_repo cb3b2a1d-4fef-4036-944b-772aea2d663f."
STATUS: "APROVADO remoção alias runtime, recarga PAT /user200, prioridade owner e contexto stdio, contraprova real alinhada 4/4 (viewer titular correto e get_repo nas duas conexões); PENDENTE selo local/PR fiscal e publicação MAIN em lote quando autorizada. Suite ampla não integralmente verde (baseline igual)."
DEPENDENCIAS: "GITHUB_TOKEN configurada com segurança no mcp.env existente, OAuth/ctx.token e MCP_OWNER_TOOL_TOKEN distintos, sessão nativa gh e sanitização de subprocesso, owner MCP, rollback preservado."
ULTIMO_PASS: "PID24456 exit0 STDIO_ALIGNMENT_PASS, viewer + get_repo reais MC-ADMIN e 12323 4/4; PID28132 exit0 runtime, PID26084 owner e PID30484 TOKEN_RELOAD_PASS, sem restart Hermes. Build/typecheck e testes específicos src/dist aprovados; suite ampla 34/38 iguais à BASE."
NEXT_CURSOR: "Salvar/aprovar este mesmo append canônico local e RASTRO no PR vigente sem publicar MAIN antes da autorização de lote; reler 29 campos e hashes. Preservar código stdio/HTTP e contexto admin; nenhuma nova credencial ou GH_TOKEN; separar repo timeout anterior e restante Gateway."
FIXED_POINT: "APROVADO subescopo eliminação GH_TOKEN, identidade GitHub e leitura de repo reais em ambos MCPs 4/4, preservação Hermes. PENDENTE selo local/PR e publicação MAIN em lote autorizada; não implica execução geral Gateway ou todas operações GitHub."
```

```yaml
MISSION_ID: "CD-MCP-ADMIN-OAUTH-TUNNEL-20261226"
CHECKPOINT_ID: "MCP-REMOTE-PARITY-20261218"
DELTA_ID: "CD-MCP-STDIO-DIAGNOSTIC-20261228"
FINDING_ID: "CD-MCP-STDIO-ADMIN-ACCESS-DIAGNOSTIC-20261228"
DATA_ISO: "2026-12-28T02:12:54.504Z"
AGENTE: "Duas sessões Codex na VPS: implementação e QA"
OWNER: "CentralDark-Core/apps/modulos/mcp"
REPO: "ServerVpss/CentralDark"
BRANCH: "PR #2332 rascunho"
MAIN_SHA: "9a2f1d7f9bc3564fbc4c57c22a4e14ef296856a4"
HEAD_SHA: "c51451f7ddcf536bd367901e746db87b204dece9"
BLOB_SHA: "Live mcp-server.js 7ee23c961431c6967e8b753226d8afe6a36643b4; mcp-admin.js 087690a0fed3b5293273ef80bd991ffc8784fe29; Hermes 507929bf95aaa8517752f31e8cec34b8f0368296 inalterado."
ARQUIVO: "CentralDark-Core/apps/modulos/mcp/src/mcp-server.js; CentralDark-Core/apps/modulos/mcp/src/tools/core/mcp-admin.js"
LINHA: "serveStdio, contexto do servidor e mcp_admin_status"
DESCOBERTA: "Histórico de 26 de dezembro: MC-ADMIN usa túnel OpenAI STDIO sem OAuth adicional. Serviço systemd ativo com filho docker exec -i centraldark_mcp_dev-mcp-1 node src/mcp-server.js --stdio --admin."
HIPOTESE: "Distinguir lançamento administrativo local confiável de autenticação HTTP de conta por marcador de transporte interno e diagnóstico, sem atribuir identidade verificada ao usuário OpenAI."
CAUSA: "Contexto admin do lançamento STDIO e autenticação comprovada de sessão OAuth ou HUB representam fatos diferentes; proveniência OAuth nula não invalida por si só o lançamento nativo."
BASELINE_T0: "MAIN e PR HEAD conforme hashes acima; status live com adminContext true, sem conta CentralDark e proveniência OAuth null. Especificação oficial MCP de autorização 2026-07-28 distingue credenciais STDIO no ambiente de OAuth HTTP."
MENOR_DELTA: "Marcador STDIO definido no servidor; adminAccessMode trusted_stdio_launch e adminAccessReady somente diagnósticos. Preservar autenticação HTTP, guard destrutivo e autorização específica por operação."
TESTE: "Prova focal final informada 4/4, PID33504 exit0; duas sessões Codex na VPS para implementação e QA. Boot HTTP isolado não ficou pronto."
RESULTADO_T1: "Readback live adminAccessMode trusted_stdio_launch, adminAccessReady true, adminSessionAuthenticated false, statusAuthorizesOperation false; auditoria pronta; catálogo 159/23/16 e fingerprint b526d18f8701a14ec3a2628ae71ee3af04b67e75d538e9c3ae0ca0ca2b7835aa."
CONTRAPROVA: "Lançamento local não comprova identidade de usuário OpenAI nem sessão OAuth/HUB; status não autoriza operações. STDIO comum, HTTP admin, marcador externo e identidade de auditoria ausente não devem produzir falso positivo. Boot HTTP isolado não comprovado; sem prova de delegação geral."
EVIDENCIA_SHA256: "src/mcp-server.js ebf72b96b115ae9f2b3561eaaf53614165392da6e63a6db33fba7ec1550ddfec; src/tools/core/mcp-admin.js 0121c08b4946bf69d386c504090c4cd523d62dd1b5c03126f5ba117269906f90; teste 8a9051ffdfdc54dfc6080f0888dd41114fb6fe4de824d5083761a8b890706d83."
RECIBO: "https://github.com/ServerVpss/CentralDark/pull/2332#issuecomment-8136434409 ; PID33504 exit0."
STATUS: "Diagnóstico STDIO local comprovado no readback informado; PR rascunho, sem alegação de publicação em MAIN."
DEPENDENCIAS: "Lançamento local confiável, contexto e identidade de auditoria; autenticação HTTP, guard destrutivo e autorização por operação preservados. PR existente com testes Python instáveis 1/6, lints Python e checks obrigatórios pendentes."
ULTIMO_PASS: "Focal 4/4 PID33504 exit0 e readback live do modo STDIO, auditoria pronta e fingerprint preservado."
NEXT_CURSOR: "Reconciliar boot HTTP isolado e checks existentes do PR; manter limites de autorização e avaliar delegação ampla sem presumir sua comprovação."
FIXED_POINT: "Subescopo diagnóstico STDIO local comprovado; publicação MAIN e missão ampla de delegação não concluídas."
```


### RASTRO ? corre??o das causas reais de CI do PR #2332

```yaml
MISSION_ID: "CD-MCP-ADMIN-OAUTH-TUNNEL-20261226"
CHECKPOINT_ID: "MCP-REMOTE-PARITY-20261218"
DELTA_ID: "CD-MCP-PR2332-CI-CAUSES-20261228"
FINDING_ID: "CD-PR2332-PYTHON-CI-CAUSES"
DATA_ISO: "2026-12-28T02:26:26.510296+00:00"
AGENTE: "SOL coordena??o; tr?s Codex na VPS, escopos independentes"
OWNER: "CI e owners existentes; depend?ncia de publica??o do MCP"
REPO: "ServerVpss/CentralDark"
BRANCH: "docs/mcp-admin-oauth-tunnel-rastro-20261226"
MAIN_SHA: "9a2f1d7f9bc3564fbc4c57c22a4e14ef296856a4"
HEAD_SHA: "ab6670bbadd139624f9c66d94a6a7fb9aee26ca6"
BLOB_SHA: "Base checkpoint a4fde9bbfe6392291f55d221500e4b7b6720fc16; seis candidatos conferidos por SHA256 e blobs base."
ARQUIVO: "tests/ci/docker_preview/test_preview_workflow.py; .github/CODEOWNERS; tests/hermes_cli/test_workspace_git_version_cache.py; tests/tools/test_web_tools_config.py; CentralDark-Core/.agents/skills/implementing-file-integrity-monitoring-with-aide/scripts/agent.py; CentralDark-Core/scripts/hermes/test_reconciliacao_diaria_centraldark.py"
LINHA: "Falhas indicadas nos jobs Python tests 1/6 e Python lints do run 52203106984."
DESCOBERTA: "Logs reais: expectativa Blacksmith obsoleta, aus?ncia de owner do manifesto assinado, cinco falhas de SDK com mock antigo, dois testes macOS sem marcador e 12 diagn?sticos Ruff em dois arquivos."
HIPOTESE: "Alinhar os testes ao runner autorizado e ? fronteira atual de provisioning, preservar revis?o de artefatos assinados, marcar os dois casos macOS e corrigir lint na origem."
CAUSA: "Teste do runner antigo ap?s migra??o de 26/12; regra CODEOWNERS ausente; mock tools.lazy_deps.ensure aposentado; marcadores ausentes e c?digo fora das regras Ruff."
BASELINE_T0: "Run 52203106984, jobs 161429734613 e 161429734293 falharam; agregado 161441861286 falhou. MCP STDIO j? publicado no PR ab6670bbadd139624f9c66d94a6a7fb9aee26ca6, readback 6/6."
MENOR_DELTA: "Seis arquivos CI, sem alterar workflows, config lint, runtime MCP, credenciais ou regras de branch. Manter SHA1 apenas em fixtures de IDs Git, usedforsecurity=False; cp falha explicitamente se c?pia AIDE falhar."
TESTE: "Tr?s programadores retornaram candidatos; parse AST dos cinco Python e verifica??es estruturais passaram. Ruff e pytest completos n?o executados nesta pasta; CI ? prova restante."
RESULTADO_T1: "Corre??es candidatas das causas reais preparadas para mesmo PR, sem declarar aprova??o de CI ou produ??o."
CONTRAPROVA: "Asser??es de isolamento de preview preservadas, owner existente mantido e caminho assinado inclu?do; mock s? nos dois fixtures SDK; sem desativar gates, sem rodar AIDE, sem alterar Hermes/MCP."
EVIDENCIA_SHA256: "ci-preview.candidate.py 8198aa5fbfdcf5a6cbdf585b050cbd3e61b81308c18a3c13be085764db6367e9; ci-codeowners.candidate 3b9a3d222ea3e8205b2395d83582b965e9a92c7c85e2121b1edc8bf466d9f647; ci-workspace-git-version.candidate.py da92a6816aee6f6df77915bc4511371b4eb566f92846191926a9032c9fab1c8a; ci-web-tools-config.candidate.py ed2c260b6771166a8428da29f13212260196ea0b2d14ad78290abba8776167e5; ci-aide-agent.candidate.py d2b0b98f93158e63318f25a09f7d3ba1ca8a103c4132826ff586d59e350a15de; ci-hermes-reconcile.candidate.py 2ba3e4da1c32548e4bb7b268c3541b644b2cdb38b5cd88a1028e92687c602916"
RECIBO: "https://github.com/ServerVpss/CentralDark/actions/runs/52203106984 ; https://github.com/ServerVpss/CentralDark/commit/ab6670bbadd139624f9c66d94a6a7fb9aee26ca6 ; Codex VPS PIDs 32224,12572,15536."
STATUS: "Candidatos CI com AST PASS; aguarda CI no novo SHA. Publica??o MAIN e delega??o geral n?o conclu?das."
DEPENDENCIAS: "Ruff/pytest no CI existente, revis?o e checks obrigat?rios. Sem alterar configura??o de aprova??o ou prote??o."
ULTIMO_PASS: "MCP STDIO DEV real e commit ab6670bbadd139624f9c66d94a6a7fb9aee26ca6 readback 6/6; corre??es CI sintaxe/estrutura."
NEXT_CURSOR: "Conferir execu??o CI no SHA publicado, corrigir somente nova falha real, promover pelo fluxo vigente quando todos checks requeridos passarem."
FIXED_POINT: "PENDENTE CI e promo??o MAIN; diagn?stico MCP STDIO comprovado em DEV."
```


### RASTRO — Busca e execução MCP no Gateway nativo

```yaml
MISSION_ID: "CD-MCP-ADMIN-OAUTH-TUNNEL-20261226"
CHECKPOINT_ID: "MCP-REMOTE-PARITY-20261218"
DELTA_ID: "CD-MCP-BUSCAR-EXECUTAR-20261228"
FINDING_ID: "CD-GATEWAY-DUAS-ACOES"
DATA_ISO: "2026-12-28T05:02:13+00:00"
AGENTE: "Codex"
OWNER: "CentralDark MCP e Gateway nativo Hermes"
REPO: "ServerVpss/CentralDark"
BRANCH: "docs/mcp-admin-oauth-tunnel-rastro-20261226 (base do candidato local)"
MAIN_SHA: "9a2f1d7f9bc3564fbc4c57c22a4e14ef296856a4"
HEAD_SHA: "acf7f06c06eb3a451e3dfd9d84b7a9056dc933df"
BLOB_SHA: "b1967b6c52a34087491b57c349e700f357d180e6"
ARQUIVO: "CentralDark-Core/apps/modulos/mcp/src/tools/core/hermes_delegar_tarefa.js"
LINHA: "inputSchema, classifyInvocation e handler no adaptador existente."
DESCOBERTA: "MAIN e PR expõem descobrir, descrever e executar_leitura no mesmo blob do adaptador."
HIPOTESE: "Acoplar descrição à busca por nome e conservar o caminho nativo de execução com as autorizações existentes."
CAUSA: "A listagem e o detalhe do catálogo nativo estavam mapeados para ações separadas do dispatcher."
BASELINE_T0: "OAuth HTTP isolado no HEAD da PR passou 14/14 antes do delta."
MENOR_DELTA: "Buscar sem filtro ou com query lista, buscar com name retorna detalhe sanitizado, executar usa o mesmo endpoint e as mesmas regras por operação. Atualização de src, dist, manifesto, testes e documentação do owner."
TESTE: "Build do adaptador PASS, testes focais 19/19 em src e 19/19 em dist, suíte OAuth/HTTP 14/14 em src e 14/14 em dist com Gateway simulado e servidor MCP real local."
RESULTADO_T1: "Candidato local com duas ações de integração e mesmas operações autorizadas."
CONTRAPROVA: "As três ações antigas, busca ambígua, argumentos indevidos, perfil forjado, ausência de escopo admin e negativa nativa foram rejeitados. Delegação, recibos e consentimento exercitados pelas regressões."
EVIDENCIA_SHA256: "a07cbfeeb004ec4bbc60ce6794eb7b4254d381e03d81891f067b81693682faba"
RECIBO: "PENDENTE: candidato local, sem commit remoto ou comentário nesta rodada."
STATUS: "APROVADO em bancada. Publicação e runtime produtivo pendentes."
DEPENDENCIAS: "Dispatcher administrativo, consentimento OAuth e rotas existentes do Gateway nativo no perfil default."
ULTIMO_PASS: "19/19 testes focais e 14/14 testes OAuth/HTTP em cada alvo src e dist."
NEXT_CURSOR: "Reconciliar o HEAD antes de publicação autorizada. Conferir os dois conectores e o retorno de uma chamada permitida e uma negada."
FIXED_POINT: "PENDENTE publicação e prova no runtime real."
```


### RASTRO — Correções de CI e build Docker da PR #2332

```yaml
MISSION_ID: "CD-MCP-ADMIN-OAUTH-TUNNEL-20261226"
CHECKPOINT_ID: "MCP-REMOTE-PARITY-20261218"
DELTA_ID: "CD-PR2332-CI-CORRECOES-20261228"
FINDING_ID: "CD-PR2332-DOCKER-GUARDS-DESKTOP"
DATA_ISO: "2026-12-28T05:36:20+00:00"
AGENTE: "Codex e GH CLI autenticado na Casa"
OWNER: "GitHub Actions, guardas do repositório e Desktop Hermes"
REPO: "ServerVpss/CentralDark"
BRANCH: "docs/mcp-admin-oauth-tunnel-rastro-20261226"
MAIN_SHA: "9a2f1d7f9bc3564fbc4c57c22a4e14ef296856a4"
HEAD_SHA: "14b4b3fbfff759e5c693849fef5da1eb6c1a7c39"
BLOB_SHA: "PENDENTE: este recibo inclui vários arquivos com prova Git no commit da PR"
ARQUIVO: ".github/workflows/docker.yml; contributors/emails; CentralDark-Core/scripts; apps/desktop/src"
LINHA: "Condição de build Docker, caminhos temporários e contratos de acessibilidade/i18n Desktop"
DESCOBERTA: "O CI anterior falhou em guardas, catálogo e duas frações de JS/TS. Os jobs Docker ficaram pulados."
HIPOTESE: "Reconciliar os consumidores e fixtures com o runner e os contratos nativos do Hermes."
CAUSA: "O build Docker filtrava o repo oficial; caminhos temporários fixos e autoria da automação bloqueavam guardas; fixtures ignoravam PT-BR e UI local violava regras de status e acessibilidade."
BASELINE_T0: "CI do HEAD 14b4b3f: quatro jobs com falhas observadas e veredito agregado pendente."
MENOR_DELTA: "Permitir build de PR interna com mudança Docker, conservar guards de publicação, resolver scratch e autoria, corrigir fixtures e consumidores Desktop. Retirar da revisão a edição alheia ao escopo em referência de segurança, igualando esse arquivo à MAIN."
TESTE: "28 testes Docker e runner; 137 testes Desktop focais; 43 testes de navegação e guardas UI. Shell parse e resolvedor de autoria aprovados."
RESULTADO_T1: "Primeiro lote validado localmente. Novo CI decide os jobs de integração e build ARM64."
CONTRAPROVA: "PR externa, alteração sem impacto Docker e push do fork permanecem fora da build local desta regra; publicação permanece bloqueada."
EVIDENCIA_SHA256: "e9ae4416461acb72948926f8a2cfaa367a97f7a8a73c4aaea2a004c08c129075"
RECIBO: "https://github.com/ServerVpss/CentralDark/actions/runs/52229356701 ; atividade de push autenticada no GH CLI da Casa comprova a conta responsável pela automação."
STATUS: "APROVADO no escopo focal de bancada. CI geral pendente."
DEPENDENCIAS: "GitHub Actions, runner nativo ARM64, contratos de sandbox, catálogo e Desktop."
ULTIMO_PASS: "28 testes Docker/runner, 137 Desktop focais e 43 de navegação/guardas de interface."
NEXT_CURSOR: "Conferir build ARM64 e CI no novo SHA. Medir o corpus de identidade de plugins dividido e migrar imports internos restantes da casca."
FIXED_POINT: "PENDENTE CI geral."
```


### RASTRO — Tempo limite do teste de identidade no catálogo

```yaml
MISSION_ID: "CD-MCP-ADMIN-OAUTH-TUNNEL-20261226"
CHECKPOINT_ID: "MCP-REMOTE-PARITY-20261218"
DELTA_ID: "CD-PR2332-CATALOG-FILE-TIMEOUT-20261228"
FINDING_ID: "CD-PLUGIN-IDENTITY-CATALOG-SPLIT"
DATA_ISO: "2026-12-28T05:39:47+00:00"
AGENTE: "Codex e GH CLI autenticado na Casa"
OWNER: "Suíte de catálogo e identidade de plugins Hermes"
REPO: "ServerVpss/CentralDark"
BRANCH: "docs/mcp-admin-oauth-tunnel-rastro-20261226"
MAIN_SHA: "9a2f1d7f9bc3564fbc4c57c22a4e14ef296856a4"
HEAD_SHA: "e27e98b3ff19d156ad3cb1d297c70ad97e7d3fb8"
BLOB_SHA: "PENDENTE: delta em múltiplos arquivos"
ARQUIVO: "tests/hermes_cli/test_plugin_identity_property.py"
LINHA: "Parametrização por plugin e distribuição entre dois arquivos"
DESCOBERTA: "O job chegou a 1772 testes aprovados. O arquivo da propriedade foi encerrado aos 300 segundos depois de 18 dos 19 parâmetros."
HIPOTESE: "Separar parâmetros independentes em dois arquivos preserva o corpus e permite ao executor nativo usar seu limite por arquivo."
CAUSA: "Uma única unidade de trabalho superou o limite de 300 segundos com a suíte rodando em paralelo."
BASELINE_T0: "Execução 52229356701, job 161513761451. A reprodução local do arquivo único levou 269,8 segundos."
MENOR_DELTA: "Dividir os 19 parâmetros em conjuntos disjuntos de 10 e 9 com a mesma função de teste e 120 cenários por plugin. Corrigir a referência histórica a caminho temporário e a superfície Forja, que perdeu a diretiva anterior ao ordenar imports. A prévia agora declara diretamente o estado inativo já exibido."
TESTE: "Runner nativo: 19/19, 10 em 131,1 segundos e 9 em 119,3 segundos. Ruff aprovado. O detector nativo do catálogo incluiu ambos os arquivos. Typecheck Desktop e 17/17 testes de acessibilidade e cores passaram."
RESULTADO_T1: "Mesmo corpus executado com ambos os arquivos abaixo de 300 segundos em bancada."
CONTRAPROVA: "Preservados critérios de identidade, ordem de precedência, casos de referência, contagem e limite do runner. Nenhuma atualização de engine, fixture de identidade ou relaxamento de gate."
EVIDENCIA_SHA256: "20d918ae0568f14437ac93408a4756e11b186870e6c2e5e815eabc9533a1704a"
RECIBO: "https://github.com/ServerVpss/CentralDark/actions/runs/52229356701/job/161513761451"
STATUS: "APROVADO localmente. Validação do catálogo no novo SHA pendente."
DEPENDENCIAS: "Runner Hermes com timeout por arquivo e descoberta automática pelo catálogo."
ULTIMO_PASS: "19/19 sob o runner nativo, 131,1 segundos de tempo total."
NEXT_CURSOR: "Conferir o job de catálogo do novo HEAD e concluir a migração de imports da casca Desktop."
FIXED_POINT: "PENDENTE CI agregado."
```


### RASTRO — Shebang documental e isolamento da bancada Desktop

```yaml
MISSION_ID: "CD-MCP-ADMIN-OAUTH-TUNNEL-20261226"
CHECKPOINT_ID: "MCP-REMOTE-PARITY-20261218"
DELTA_ID: "CD-PR2332-DOC-SHEBANG-E-ISOLAMENTO-20261228"
FINDING_ID: "CD-CI-SHEBANG-E-REDE-FIXTURE"
DATA_ISO: "2026-12-28T05:47:30+00:00"
AGENTE: "Codex e GH CLI autenticado na Casa"
OWNER: "Guarda de documentação e bancada Desktop Hermes"
REPO: "ServerVpss/CentralDark"
BRANCH: "docs/mcp-admin-oauth-tunnel-rastro-20261226"
MAIN_SHA: "9a2f1d7f9bc3564fbc4c57c22a4e14ef296856a4"
HEAD_SHA: "5041617457a130440949e794c29bda05a98ebe47"
BLOB_SHA: "PENDENTE: delta em múltiplos arquivos"
ARQUIVO: "Referência CentralDark de auditoria Linux e fixture Desktop use-gateway-boot-reroute.test.tsx"
LINHA: "Seções de revisão de sudo e cron; isolamento da fixture e SDK de visibilidade."
DESCOBERTA: "As guardas de caminho temporário e autoria passaram. A restauração da referência à MAIN revelou a guarda global de shebang. A revisão automática bloqueou uma saída HTTPS da fixture de interface."
HIPOTESE: "Substituir exemplos problemáticos por revisão defensiva e manter o transporte HTTP da fixture em memória."
CAUSA: "Um exemplo histórico continha cabeçalho de shell não portátil. O teste tinha WebSocket falso, mas deixava HTTP escapar para fora da fixture."
BASELINE_T0: "CI 52233523239, job 161526930531. Build Docker ativou ARM64 sem publicação na PR."
MENOR_DELTA: "Reescrever apenas as duas seções em auditoria defensiva. Mock de HTTP no teste e uso do SDK nativo para visibilidade e repouso do renderer."
TESTE: "Guardas locais de caminho e shebang aprovadas. 67/67 testes da fixture e 5/5 de pausa, visibilidade e intervalo. Typecheck aprovado."
RESULTADO_T1: "O escopo focal passou em bancada. Novo CI necessário para validar o HEAD inteiro."
CONTRAPROVA: "A fixture mantém WebSocket falso e recusa tráfego externo. O SDK reutiliza visibilidade e pausa do Hermes sem política de energia paralela."
EVIDENCIA_SHA256: "2e672c8894e900ab458b0abe65ed8d4dbdfa76853f96ca9b29c3438247f66ceb"
RECIBO: "https://github.com/ServerVpss/CentralDark/actions/runs/52233523239/job/161526930531"
STATUS: "APROVADO no escopo focal. CI geral pendente."
DEPENDENCIAS: "Guardas nativas, plugin SDK e matriz de CI da PR."
ULTIMO_PASS: "67/67 testes de reroute, 5/5 de renderer e typecheck Desktop."
NEXT_CURSOR: "Conferir guardas, catálogo e ARM64 do próximo HEAD. Migrar os imports de host restantes sem suprimir a barreira do SDK."
FIXED_POINT: "PENDENTE CI geral."
```


### RASTRO — Originais Windows no contexto Docker

```yaml
MISSION_ID: "CD-MCP-ADMIN-OAUTH-TUNNEL-20261226"
CHECKPOINT_ID: "MCP-REMOTE-PARITY-20261218"
DELTA_ID: "CD-PR2332-DOCKER-ASSET-CONTEXT-20261228"
FINDING_ID: "CD-DOCKER-ORIGINAL-WINDOWS-ART"
DATA_ISO: "2026-12-28T05:50:43+00:00"
AGENTE: "Codex e GH CLI autenticado na Casa"
OWNER: "Contexto Docker e gerador nativo de ícones Hermes"
REPO: "ServerVpss/CentralDark"
BRANCH: "docs/mcp-admin-oauth-tunnel-rastro-20261226"
MAIN_SHA: "9a2f1d7f9bc3564fbc4c57c22a4e14ef296856a4"
HEAD_SHA: "5041617457a130440949e794c29bda05a98ebe47"
BLOB_SHA: "PENDENTE: delta em múltiplos arquivos"
ARQUIVO: ".dockerignore"
LINHA: "Inclusões de assets para generate_icons.py"
DESCOBERTA: "As builds ARM64 e AMD64 executaram e falharam ao gerar os ícones."
HIPOTESE: "Incluir exclusivamente os insumos originais já versionados exigidos pelo gerador."
CAUSA: "O contexto Docker excluía assets/centraldark-windows, mas o gerador nativo exige esses originais para os ícones estáveis."
BASELINE_T0: "Run 52233523025, etapa de geração falhou para slim ARM64 e AMD64 e desktop ARM64."
MENOR_DELTA: "Reincluir assets/centraldark-windows no contexto. Preservar gerador nativo e proteções de publicação."
TESTE: "Prova isolada antes e depois: o gerador falhou sem os originais, passou 99/99 após incluí-los. Ícone ICO e apple-touch-icon conferidos byte a byte."
RESULTADO_T1: "Causa reproduzida e corrigida no contexto local. Nova matriz Docker pendente."
CONTRAPROVA: "A ausência dos originais continua gerando falha explícita. Os dois arquivos verificados mantiveram os mesmos bytes."
EVIDENCIA_SHA256: "0d1cf54bd2532a0feea260758411691ce326076ded5f77a2b2fa612f4704f7cf"
RECIBO: "https://github.com/ServerVpss/CentralDark/actions/runs/52233523025/job/161526842719"
STATUS: "APROVADO na reprodução local. Build completa em CI pendente."
DEPENDENCIAS: "Originais versionados, Docker Buildx e gerador nativo."
ULTIMO_PASS: "99/99 saídas do gerador, confirmação de bytes dos dois arquivos de identidade."
NEXT_CURSOR: "Conferir etapa de build e integração real no próximo SHA e manter publicação desabilitada na PR."
FIXED_POINT: "PENDENTE matriz Docker e CI geral."
```

### RASTRO — Fronteira do SDK Desktop e fixture do catálogo

```yaml
MISSION_ID: "CD-MCP-ADMIN-OAUTH-TUNNEL-20261226"
CHECKPOINT_ID: "MCP-REMOTE-PARITY-20261218"
DELTA_ID: "CD-PR2332-DESKTOP-SDK-PARITY-20261228"
FINDING_ID: "CD-DESKTOP-FENCE-CATALOG-FIXTURE"
DATA_ISO: "2026-12-28T06:08:55+00:00"
AGENTE: "Codex e GH CLI autenticado na Casa"
OWNER: "SDK Desktop, navegação CentralDark e catálogo nativo Hermes"
REPO: "ServerVpss/CentralDark"
BRANCH: "docs/mcp-admin-oauth-tunnel-rastro-20261226"
MAIN_SHA: "9a2f1d7f9bc3564fbc4c57c22a4e14ef296856a4"
HEAD_SHA: "65a62a3b5e1498d8b554f0ad5221ba79dd24c9d2"
BLOB_SHA: "PENDENTE: delta em múltiplos arquivos"
ARQUIVO: "apps/desktop/src/sdk, apps/desktop/oxlint-plugins, tests/hermes_cli"
LINHA: "Operações da Sala de Controle e do Organograma, imports de plugin e fixture do catálogo"
DESCOBERTA: "O CI registrou imports fora da fronteira do plugin, testes de navegação com contratos antigos e uma redefinição da fixture do catálogo."
HIPOTESE: "Levar as operações ao SDK nativo, manter a fronteira e alinhar as provas à navegação atual."
CAUSA: "A casca acessava átomos internos do host. Parte da suíte ainda assumia geometria e idioma anteriores. A segunda suíte do catálogo importava e sombreava a fixture."
BASELINE_T0: "Run 52234797579: duas verificações JS/TS e a verificação Python falharam. Guardas e catálogo passaram."
MENOR_DELTA: "Expor operações verificadas pelo SDK, limitar imports relativos ao próprio plugin, corrigir acessibilidade do botão em modo compacto e compartilhar a fixture pelo conftest."
TESTE: "Lint e typecheck do Desktop, 50/50 testes de SDK e ícones, 68/68 de navegação e perfis, 2/2 de fronteira. Ruff e verificador de saúde passaram. Catálogo preserva 19 casos coletados."
RESULTADO_T1: "Validação local aprovada. CI do novo SHA ainda pendente."
CONTRAPROVA: "O teste de fronteira rejeita acesso ao host e a outro plugin. A abertura de rascunho rejeita sobrescrita e geração antiga e exige confirmação do texto."
EVIDENCIA_SHA256: "bcc1f6a8cdff6f8ad91e1de4771968edb3294552d558f6d3f7826569afc3dfac"
RECIBO: "https://github.com/ServerVpss/CentralDark/actions/runs/52234797579"
STATUS: "APROVADO nas verificações locais. CI pendente."
DEPENDENCIAS: "SDK nativo Hermes, tabela de rotas e stores nativos, OXLint e suíte nativa de catálogo."
ULTIMO_PASS: "50/50 SDK e ícones, 68/68 navegação e perfis, 2/2 fronteira, Ruff, typecheck e saúde."
NEXT_CURSOR: "Conferir a matriz remota do novo SHA e registrar o resultado nesta PR em rascunho."
FIXED_POINT: "PENDENTE: CI completo no novo SHA."
```

### RASTRO — Coleta da prova de fronteira no Vitest

```yaml
MISSION_ID: "CD-MCP-ADMIN-OAUTH-TUNNEL-20261226"
CHECKPOINT_ID: "MCP-REMOTE-PARITY-20261218"
DELTA_ID: "CD-PR2332-VITEST-BOUNDARY-COLLECTION-20261228"
FINDING_ID: "CD-ROOT-SUITE-TEST-RUNNER"
DATA_ISO: "2026-12-28T06:24:27+00:00"
AGENTE: "Codex e GH CLI autenticado na Casa"
OWNER: "Suíte raiz de JavaScript e guarda do SDK Desktop"
REPO: "ServerVpss/CentralDark"
BRANCH: "docs/mcp-admin-oauth-tunnel-rastro-20261226"
MAIN_SHA: "9a2f1d7f9bc3564fbc4c57c22a4e14ef296856a4"
HEAD_SHA: "ec36c5a6f21ea44077c92f7870420999ebbd080f"
BLOB_SHA: "PENDENTE: ajuste e seu registro"
ARQUIVO: "tests-js/desktop-plugin-boundary.test.mjs"
LINHA: "Importação e registro dos casos da fronteira de plugins"
DESCOBERTA: "A segunda divisão JS/TS falhou em tests-js apesar dos testes do Desktop passarem."
HIPOTESE: "Executar o arquivo com o mesmo Vitest da CI para verificar a descoberta dos casos."
CAUSA: "O teste usava node:test dentro de um pacote executado com Vitest. O Vitest via o arquivo e registrava zero casos."
BASELINE_T0: "Reprodução local com o runner do pacote: zero casos registrados e saída 1."
MENOR_DELTA: "Registrar os mesmos dois casos com test do Vitest."
TESTE: "Vitest coletou e aprovou 2/2. Lint do arquivo sem avisos e typecheck do pacote raiz aprovados."
RESULTADO_T1: "O runner nativo do pacote executa as duas verificações. Nova execução GitHub pendente."
CONTRAPROVA: "Testes seguem cobrindo imports internos em Linux e Windows e bloqueando imports, reexports e imports dinâmicos que cruzam a fronteira."
EVIDENCIA_SHA256: "80af10fe3bc90c882fe4ac710e0aa6a6939dd21eee5c9d7754d7d56d4883abb2"
RECIBO: "https://github.com/ServerVpss/CentralDark/actions/runs/52237146644/job/161538481794"
STATUS: "APROVADO no Vitest local e verificações focadas. CI pendente."
DEPENDENCIAS: "Vitest da suíte raiz e plugin de lint Desktop."
ULTIMO_PASS: "2/2 no runner Vitest e lint focado, typecheck do pacote, 19/19 do catálogo com runner nativo."
NEXT_CURSOR: "Acompanhar CI, Docker e Nix no novo SHA e reconciliar o resultado final na PR."
FIXED_POINT: "PENDENTE: nova matriz remota no SHA que contém o ajuste."
```

### RASTRO — Resolução nativa de executáveis na casca

```yaml
MISSION_ID: "CD-MCP-ADMIN-OAUTH-TUNNEL-20261226"
CHECKPOINT_ID: "MCP-REMOTE-PARITY-20261218"
DELTA_ID: "CD-PR2332-NATIVE-RUNTIME-LOOKUPS-20261228"
FINDING_ID: "CD-MANAGED-RUNTIME-SHELL-SCOPE"
DATA_ISO: "2026-12-28T06:51:31+00:00"
AGENTE: "Codex e GH CLI autenticado na Casa"
OWNER: "Resolvedor nativo do Hermes e ferramentas independentes da casca CentralDark"
REPO: "ServerVpss/CentralDark"
BRANCH: "docs/mcp-admin-oauth-tunnel-rastro-20261226"
MAIN_SHA: "9a2f1d7f9bc3564fbc4c57c22a4e14ef296856a4"
HEAD_SHA: "24d4c7dced195677ccecbf1b5e260a0d755e025d"
BLOB_SHA: "PENDENTE: delta em múltiplos arquivos"
ARQUIVO: "tests/test_managed_runtime_resolution.py e três consumidores de Node da CentralDark"
LINHA: "Classificação de scripts, allowlist de processos independentes e resolução de Node"
DESCOBERTA: "O lote Python 4/6 registrou duas falhas na guarda de resolução."
HIPOTESE: "Aplicar aos diretórios equivalentes a mesma separação de responsabilidades do Hermes e usar o resolvedor nativo onde o runtime é gerenciado."
CAUSA: "A guarda tratava skills independentes como código proprietário do runtime e três consumidores de Node consultavam diretamente o PATH."
BASELINE_T0: "Run 52239176735, lote 4/6. Duas falhas persistentes na guarda. Um teste nativo de delegação passou na repetição isolada."
MENOR_DELTA: "Classificar skills, scripts e testes conforme o contrato nativo, manter o verificador de Node nos scripts CentralDark, migrar três consumidores e documentar três buscas de ferramentas do serviço ou processo."
TESTE: "Guarda nativa de resolução, fixture de relógio, contraprova de sintaxe da template, escolha do Node pelo helper nativo, Ruff e code health."
RESULTADO_T1: "As verificações focadas passaram no checkout de trabalho. Matriz do novo SHA pendente."
CONTRAPROVA: "O teste de escopo comprova que o produto continua na guarda e que uma busca direta de Node em script CentralDark continua aparecendo."
EVIDENCIA_SHA256: "ece4e075a3650517a0c1e1fc7f6f003717d224588ffb42921ee341d3e22de103"
RECIBO: "https://github.com/ServerVpss/CentralDark/actions/runs/52239176735/job/161544922959"
STATUS: "APROVADO na validação focada. Matriz do GitHub pendente."
DEPENDENCIAS: "find_node_executable do Hermes, shell do serviço para Docker e PM2, Git do processo doctor."
ULTIMO_PASS: "Docker 4/4, Nix e as duas divisões JS/TS no SHA anterior. Validação focada de runtime local."
NEXT_CURSOR: "Conferir CI geral e Docker no novo SHA e fechar o resultado no mesmo rastro."
FIXED_POINT: "PENDENTE: execução completa no novo SHA."
```

### RASTRO — Limite do preparo SQLite no macOS

```yaml
MISSION_ID: "CD-MCP-ADMIN-OAUTH-TUNNEL-20261226"
CHECKPOINT_ID: "MCP-REMOTE-PARITY-20261218"
DELTA_ID: "CD-PR2332-BROWSE-DURABILITY-DEADLINE-20261228"
FINDING_ID: "CD-MAC-BROWSE-DURABILITY-SETUP-DEADLINE"
DATA_ISO: "2026-12-28T07:27:16+00:00"
AGENTE: "Codex e GH CLI autenticado na Casa"
OWNER: "Reconciliador SQLite nativo do Hermes e teste de concorrência do gateway"
REPO: "ServerVpss/CentralDark"
BRANCH: "docs/mcp-admin-oauth-tunnel-rastro-20261226"
MAIN_SHA: "9a2f1d7f9bc3564fbc4c57c22a4e14ef296856a4"
HEAD_SHA: "66ba8396050e1129f1b37334f67f5cbe7056a2f0"
BLOB_SHA: "PENDENTE: delta em múltiplos arquivos"
ARQUIVO: "persistence/sqlite/admin/_reconcile.py e tests/hermes_cli/test_browse_schema_drift.py"
LINHA: "Limite de evolução durante configuração de durabilidade e início da transação"
DESCOBERTA: "No macOS o gateway identificou a manutenção de leitura, aguardou cinco segundos e ainda encontrou o perfil bloqueado."
HIPOTESE: "Retardar a máquina virtual do SQLite na fase de preparação para exercitar a lacuna no limite de tempo."
CAUSA: "O SQLite executava as instruções de durabilidade antes de instalar o verificador do prazo. A espera do gateway podia vencer durante essa fase."
BASELINE_T0: "macOS no run 52242983617. Reprodução com configuração de durabilidade lenta falhou localmente com o mesmo OwnershipConflict."
MENOR_DELTA: "Instalar o verificador antes de qualquer SQL de durabilidade, conferir o prazo antes de abrir a transação e preservar as barreiras, o limite e o bloqueio exclusivo."
TESTE: "Suíte de drift de schema, concorrência de montagem com preparo lento e DDL lento, contraprova de rollback e Ruff."
RESULTADO_T1: "Validação local aprovada para preparo e DDL. Fila macOS do novo SHA pendente."
CONTRAPROVA: "O teste verifica 503 recuperável, banco intacto, coluna ausente e reserva posterior pelo gateway dentro do contrato de espera."
EVIDENCIA_SHA256: "5abb436b03b36685861234fe8da66968b74fc1f78b5c32487d4ac37ae64601f0"
RECIBO: "https://github.com/ServerVpss/CentralDark/actions/runs/52242983617/job/161557003375"
STATUS: "APROVADO na verificação local. CI pendente."
DEPENDENCIAS: "Limite nativo de browse do Hermes, barreiras de durabilidade SQLite e flock existente."
ULTIMO_PASS: "Docker, JS/TS, catálogo, guardas e os seis lotes Python passaram no SHA anterior. Suíte de drift local passou."
NEXT_CURSOR: "Acompanhar CI, com atenção ao macOS, e registrar o resultado final nesta mesma PR."
FIXED_POINT: "PENDENTE: execução completa no novo SHA."
=======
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
>>>>>>> origin/main
```
