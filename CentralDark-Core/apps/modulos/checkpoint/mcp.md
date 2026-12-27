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

```yaml
MISSION_ID: "CD-MCP-ADMIN-OAUTH-TUNNEL-20261226"
CHECKPOINT_ID: "MCP-REMOTE-PARITY-20261218"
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

```yaml
MISSION_ID: "CD-MCP-ADMIN-OAUTH-TUNNEL-20261226"
CHECKPOINT_ID: "MCP-REMOTE-PARITY-20261218"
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

```yaml
MISSION_ID: "CD-MCP-ADMIN-OAUTH-TUNNEL-20261226"
CHECKPOINT_ID: "MCP-REMOTE-PARITY-20261218"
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

```yaml
MISSION_ID: "CD-MCP-ADMIN-OAUTH-TUNNEL-20261226"
CHECKPOINT_ID: "MCP-REMOTE-PARITY-20261218"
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

```yaml
MISSION_ID: "CD-MCP-ADMIN-OAUTH-TUNNEL-20261226"
CHECKPOINT_ID: "MCP-REMOTE-PARITY-20261218"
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

```yaml
MISSION_ID: "CD-MCP-ADMIN-OAUTH-TUNNEL-20261226"
CHECKPOINT_ID: "MCP-REMOTE-PARITY-20261218"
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
