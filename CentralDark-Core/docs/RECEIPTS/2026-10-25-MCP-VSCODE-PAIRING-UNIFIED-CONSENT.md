# MCP CentralDark — pareamento VS Code no Cockpit (25/10/2026)

## Intencao do CHEFE
O mesmo codigo mostrado pela extensao VS Code deve aparecer na pagina do Cockpit para confirmacao humana, sem expirar antes da abertura da pagina e sem aprovacoes automaticas.

## CURRENT e causa demonstrada
- Screenshots: VS Code informa codigo; navegador recebe invalid_request: Pareamento expirado ou ja concluido; extensao relata timeout.
- apps/modulos/mcp/src/index.js e dist/index.js montavam DOIS routers /device com stores distintas. O POST /device/pair/start era consumido pela primeira store; /authorize consultava a segunda, gerando 404.
- A extensao iniciava TTL de 120 segundos antes de aguardar clique em caixa modal do VS Code.
- A URL do Cockpit nao levava codigo exibido nem nonce de confirmacao, enquanto o POST do MCP usava nonce local sem verificar nonce enviado.

## DELTA de menor escopo
1. Um unico createDevicePairingStore serve createDevicePairingRouter e configureDevicePairingForOAuth, mantendo cookieAdmin. src/dist consistentes.
2. /authorize entrega pair_code e pair_nonce efemeros para apps/instinto-superior/src/routes/mcp-autorizar.tsx; a tela mostra o mesmo codigo e exige clique Confirmar pareamento.
3. O POST valida nonce enviado contra a store, codigo e cookie admin; token de posse nao entra no URL da pagina.
4. A extensao skills/vs-code-restore/src/extension.ts abre o navegador imediatamente sem modal anterior; a confirmacao administrativa continua obrigatoria.
5. Teste atualizado ao redirecionamento canonico; checks estaticos garantem store unica e codigo visivel.

## Provas locais
- node --check JS afetados: PASS.
- Sintaxe React TSX e extensao por esbuild: PASS.
- tsc --noEmit da extensao VS Code: PASS.
- Runtime do VS Code usa skills/vs-code-restore/out/extension.js; o artefato existente estava obsoleto e nao continha pairVsCode. Regenerados e incluidos out/extension.js, autoUpdater.js e remote-terminal.js (+ sourcemaps) via npm run compile. Teste de contrato valida a distribuicao compilada.
- pairing-consent-flow.test.mjs + device-pairing.test.mjs: 12/12 PASS.
- Cobertura inclui anonimo negado, nonce incorreto, codigo incorreto, replay, expiracao, token one-shot e heartbeat.
- git diff --check: PASS.
- Dados de teste sao ficticios; nenhum codigo real dos screenshots ou segredo de posse foi registrado.

## Estado e NEXT_CURSOR
Prova local de codigo e integracao. COMMIT != CI_PASS != DEPLOYED != PAREADO. A autorizacao final exige o clique humano. Publicar pelo owner existente, verificar CI/deploy do mesmo SHA e comprovar tentativa nova VS Code -> navegador -> clique -> status/heartbeat.

<!-- CENTRALDARK_NEIGHBOR_ROOT_CAUSE_REPAIR_20261109 -->
## 09/11/2026 — Pareamento portátil + costura de registros no MCP

**Intenção do CHEFE:** fechar o pareamento do CentralDark Remote Bridge com MCP sem caminho preso a Windows, raiz antiga ou VPS, corrigindo falhas vizinhas da mesma causa no owner existente e preservando o que funciona.

**Causa observada:** apps/modulos/mcp/src/device-pairing.js tinha registro padrão apontando para diretório. A aprovação em /authorize chamava readRegistry(), que tentava ler a pasta como JSON e devolvia EISDIR/HTTP 500. audit-logger.js, log-funnel.js e lib/audit.js continham defaults presos a /root/CentralDark/logs. Um teste mostrou que a identidade clientLabel não era projetada em actor no registro do agente.

**Menor delta:**
- src/device-pairing.js + dist/device-pairing.js: homedir()/.centraldark/mcp-device-registry.json, independentemente do diretório atual. Rejeitar caminho relativo, diretório em vez de arquivo e JSON danificado sem apagar dados; manter escrita atômica e permissões originais.
- src/audit-logger.js + dist/audit-logger.js: fallback dinâmico para a pasta de logs do repositório quando não configurada; preservar clientLabel como nome do agente.
- src/log-funnel.js + dist/log-funnel.js: preferir CENTRALDARK_LOG_ROOT/LOG_DIR e, na ausência, resolver logs pela localização do módulo.
- src/lib/audit.js + dist/lib/audit.js: preferir MCP_AUDIT_DIR/LOG_DIR/CENTRALDARK_LOG_ROOT e, na ausência, resolver pela localização do módulo.
- Tests ampliados nos owners já existentes tests/device-pairing.test.mjs e tests/agent-observability.test.mjs.

**Resultado observado na VPS da Casa openKylin (checkout local):** 18/18 testes de pareamento/OAuth e 4/4 de observabilidade; total 22/22. Sintaxe node --check e git diff --check dos arquivos afetados passaram. Testes com dados fictícios e isolamento de HOME, verificando caminhos, permissões, códigos, expiração, registros e heartbeat. O teste agent-observability que falhava por ignorar clientLabel passou depois da correção.

**Limite:** uma bateria mais ampla mostrou falhas em quatro testes de interface/contratos fora do cone afetado, que não estão sendo declarados verdes. src/oauth.js, dist/oauth.js e Cockpit têm trabalho local de outro writer, preservado sem sobrescrita. Não houve aprovação humana de novo dispositivo nem execução de tools/list autenticado nestes testes. Arquivos e registros administrativos anteriores não foram removidos.

**Próximo passo:** reconciliar o checkout local com main sem apagar trabalho alheio; em janela autorizada, recarregar somente centraldark-native-mcp-http.service e fazer pareamento novo, com confirmação humana, status, heartbeat e tools/list autenticado. DOC != SERVIÇO RECARREGADO != DISPOSITIVO PAREADO.
<!-- /CENTRALDARK_NEIGHBOR_ROOT_CAUSE_REPAIR_20261109 -->

<!-- HISTORICO_CONFIRMAR_CODIGO_20261108 -->
## Apresentação da confirmação

@code_ref: apps/instinto-superior/src/routes/mcp-autorizar.tsx
@last_updated: 2026-11-08T22:47:36Z

Quando o servidor já entrega o código, a confirmação reutiliza o painel dourado do acesso do Cockpit. A página destaca o código e o botão de confirmação. O formulário continua enviando o identificador, o nonce e o código ao mesmo endpoint. Os estados de digitação, login, erro e sucesso continuam disponíveis.
<!-- /HISTORICO_CONFIRMAR_CODIGO_20261108 -->

<!-- COSTURA_VM_DEVICE_PAIRING_20261112 -->
## 12/11/2026 ? COSTURA: identidade de dono e revogacao do proprio dispositivo

@code_ref: apps/modulos/mcp/src/device-pairing.js
@code_ref: apps/modulos/mcp/dist/device-pairing.js
@code_ref: apps/modulos/mcp/tests/device-pairing.test.mjs
@last_updated: 2026-11-12T22:14:42Z

O checkout VMware continha alteracoes locais uteis nao publicadas: ownerUserId opcional na aprovacao do dispositivo, persistencia de owner_user_id e revokeSelf autenticado pelo token do proprio dispositivo na rota /device/devices/self/revoke. Preservados no owner existente, incluindo o espelho dist e a contraprova de token incorreto, rotacao, revogacao e heartbeat.

Prova local VMware: node --check nos tres arquivos e node --test tests/device-pairing.test.mjs com 11/11 PASS. A publicacao de fonte nao comprova consumo do servico, login Supabase nem tools/list autenticado. SOURCE_ONLY; RUNTIME=UNKNOWN; NEXT_CURSOR=validar integracao no consumer e pareamento autorizado sem reiniciar servicos por este commit.
<!-- /COSTURA_VM_DEVICE_PAIRING_20261112 -->

<!-- CENTRALDARK_OAUTH_SINGLE_SURFACE_SAMBA_20261117 -->
## 17/11/2026 — consentimento OAuth e pareamento na mesma tela compacta

#OBSERVACOES#
@owner: apps/instinto-superior/src/routes/mcp-autorizar.tsx
@code_ref: apps/instinto-superior/src/routes/mcp-autorizar.tsx
@doc_ref: docs/RECEIPTS/2026-10-25-MCP-VSCODE-PAIRING-UNIFIED-CONSENT.md
@last_updated: 2026-11-17T21:27:49.471Z
@escopo: apresentacao e formulario da rota /mcp-autorizar; sem novo OAuth, servidor ou store
@implementado: UI com largura maxima 480px, simbolo ROV do template E:, tokens do Instinto Superior e dois contextos reais por client_id
@estado: SOURCE_TESTED_LOCAL; RUNTIME_DEPLOY_NOT_PROVED
@next_cursor: comprobar build e consumo do mesmo SHA na Forja; ligar Hermes/Bridge por cliente real; ler logs sem revelar segredos

**Intencao do CHEFE:** adaptar o fluxo visual do `C:\Users\Administrador\Downloads\CentralDark-MCP-OAuth-Conceito.html` diretamente no owner existente na Forja (SMB `V:\apps\instinto-superior\src\routes\mcp-autorizar.tsx`), promover somente o delta verificado à `main` e sincronizar o arquivo correspondente da Casa sem sobrescrever seu checkout sujo.

**Duas modalidades no mesmo /mcp-autorizar:** cliente OAuth MCP comum mostra consentimento e envia somente parametros existentes `client_id`, `redirect_uri`, `state`, `scope`, `code_challenge`, `code_challenge_method` ao `POST /authorize`. `centraldark.remote-bridge` e `centraldark.centraldark-vscode-restore` mostram pareamento, com `pair_id`, `pair_nonce` e `pair_code` da tentativa iniciada **pelo cliente real**. Credenciais/segredo de posse e tokens ficam exclusivamente no backend e no dispositivo solicitante. A UI nao fabrica logins, tokens ou transicoes de refresh do prototipo HTML.

**Correção funcional do fluxo:** o botao generico `Gerar codigo de pareamento` no navegador foi retirado do consentimento MCP porque sua chamada `/device/pair/start` criava `executor=hermes` e recebia `pair_secret` apenas no navegador, nao no cliente que precisa consultar `/device/pair/status`. O fluxo real do Bridge/VS Code preserva o gerador no **cliente** e o codigo confirmado pelo dono nesta mesma rota; sem outro motor ou roteador.

**Provas de fonte:** o owner na Forja foi escrito diretamente via Samba; TSX `typescript.transpileModule` sem erros de sintaxe; regressao isolada MCP `node --test apps/modulos/mcp/tests/pairing-consent-flow.test.mjs` = **9 PASS / 0 FAIL / exit 0** usando TEMP em F:\TEMP. O mesmo `/authorize` foi exercitado com Hermes, Bridge, VS Code, nonce, code, PKCE e token entregue somente ao cliente autorizado. Nenhum teste usou credencial real. Build completo de Cockpit, autenticacao humana ao vivo e deploy do mesmo SHA continuam provas separadas.

**Invariantes:** `CSS_TOKENS_REUSED`, `ROV_LOGO_REUSED`, `SAME_AUTH_OWNER`, `NO_PASSWORD_FIELD`, `NO_SIMULATED_TOKEN_UI`, `MCP_AUTH != DEVICE_PAIRING`, `SOURCE != DEPLOYED`. Formulario real e clique humano preservados; sem mudanca em `apps/modulos/mcp/src/oauth.js` nem em regras de seguranca.
<!-- /CENTRALDARK_OAUTH_SINGLE_SURFACE_SAMBA_20261117 -->

<!-- CENTRALDARK_OAUTH_LAYOUT_UTF8_REPAIR_20261117 -->
### 17/11/2026 — correção da renderização 480px e UTF-8 na mesma rota

@owner: apps/instinto-superior/src/routes/mcp-autorizar.tsx
@doc_ref: docs/RECEIPTS/2026-10-25-MCP-VSCODE-PAIRING-UNIFIED-CONSENT.md
@status: SOURCE_ONLY; FULL_BUILD_AND_DEPLOY_UNKNOWN
@next_cursor: validar componente renderizado na Forja no mesmo SHA, depois fluxo real com consentimento humano

**Sintomas observados visualmente pelo CHEFE:** o painel ocupava quase toda a largura (utilitário Tailwind `max-w-[480px]` não foi respeitado no consumer) e os rótulos apresentavam `PROPRIET?RIO`, `Permiss?es`, `CENTRALDARK ? OS`. O defeito não é da regra de pareamento nem do OAuth: a fonte TSX tinha interrogações literais no lugar de caracteres UTF-8, introduzidas no transporte de texto, e a restrição de largura não se manifestava na renderização observada.

**Menor delta no mesmo owner (Samba V:):** preservar todas as classes semânticas e handlers, acrescentar restrição CSS inline de 480px no section e alinhamento flex explícito no main para não depender exclusivamente da geração Tailwind dinâmica; substituir somente as cadeias textuais corrompidas (incluindo proprietário, permissões, confirmação, sessão, conexão, código, título, links) por Unicode correto. GitHub blob transmitido com escapes ASCII do JSON, conferido contra SHA Git blob dos bytes UTF-8 da Forja.

**Invariantes:** mesmo `POST /authorize`, `pair_id`, `pair_nonce`, PKCE, credenciais no backend, clique humano e nenhum segredo novo no navegador. Layout responsivo `width:100%; maxWidth:480px`. `SOURCE_SAVED != DEPLOYED`; verificações funcionais e screenshot após rebuild são provas separadas.

**Aprendizado:** nunca diagnosticar acentuação quebrada como CSS quando o próprio TSX já contém `?` nos textos. Verificar bytes UTF-8 no owner antes de construir, transmitir sem perda de Unicode e exigir readback de rótulos acentuados na `main` e na Casa.
<!-- /CENTRALDARK_OAUTH_LAYOUT_UTF8_REPAIR_20261117 -->

<!-- CENTRALDARK_OAUTH_COCKPIT_SUPABASE_CONSENT_20261117 -->
## 2026-11-17 — sessão Cockpit para o consentimento OAuth MCP e Bridge

Owner: `apps/modulos/mcp/src/oauth.js` e `apps/instinto-superior/src/routes/mcp-autorizar.tsx`.
Intenção: corrigir o erro `Senha inválida` no consentimento de usuário já autenticado em `admin.centralldark.com`, sem criar outro autenticador, sem senha repetida, sem contornar papéis.
Causa confirmada no código: o Cockpit guarda sessão Supabase; o `POST` HTML anterior para `mcp.centralldark.com/authorize` não carregava o `cd_admin` do MCP nem JWT Supabase. O servidor caía no fallback de `MCP_ADMIN_PASSWORD` e retornava `Senha inválida`, independentemente do login no Cockpit.

Menor delta aplicado diretamente no owner da Forja via Samba `V:\`:
- A rota React obtém `supabase.auth.getSession()` apenas no clique humano, envia o access JWT em `Authorization: Bearer` por `fetch` `POST /authorize` com `credentials: omit`, sem token em query, URL ou campo oculto.
- O owner OAuth reutiliza a validação Supabase preexistente: `/auth/v1/user` e `user_roles.role=admin`; nega sessão inexistente e usuário comum. O modo JSON é limitado a `Origin: https://admin.centralldark.com`; mantém o fallback HTML legado sem inventar autenticação.
- Após autorização, o servidor retorna `redirect_to` somente ao Cockpit verificado; a UI verifica origem/caminho registrados do callback antes de navegar. O pareamento VS Code/Bridge responde sucesso JSON, mantém segredo de posse somente no cliente e exige clique, código e nonce.

Contraprova isolada sem usar credenciais reais: `node --test apps/modulos/mcp/tests/pairing-consent-flow.test.mjs` = **10/10 PASS**, inclusive negação de JWT ausente, negação de role não-admin, negação de Origin externo, callback PKCE/state preservado e pareamento VS Code com JWT admin. `node --check` do owner e do teste = PASS; compilação TypeScript/transpile da rota = 0 erros.
Estado: SOURCE_TESTED=PASS; OWNER_BRANCH_DEPLOYED=UNKNOWN; PRODUCTION_BROWSER_SESSION=NOT_TESTED; SUPABASE_CONFIG_RUNTIME=UNKNOWN. Não confundir fonte publicada com serviço atualizado.
Aprendizado: sessão no Cockpit não se torna automaticamente cookie de outro domínio. Reutilizar identidade **validada no backend** via JWT e roles; nunca pedir senha administrativa de novo ou permitir token de usuário comum autorizar MCP.
<!-- /CENTRALDARK_OAUTH_COCKPIT_SUPABASE_CONSENT_20261117 -->

<!-- CENTRALDARK_OAUTH_FORMDATA_AWAIT_FIX_20261117 -->
### 17/11/2026 — FormData antes do await no consentimento OAuth

**Sintoma real:** `Failed to construct 'FormData': parameter 1 is not of type 'HTMLFormElement'` ao autorizar no Cockpit. **Causa comprovada na fonte:** `new FormData(event.currentTarget)` executava **depois** de `await supabase.auth.getSession()`. O `currentTarget` de evento React é válido durante a chamada síncrona, não necessariamente após a suspensão assíncrona. Não é erro de senha nem da configuração do MCP.

**Menor delta no mesmo owner:** capturar `event.currentTarget`, validar `instanceof HTMLFormElement` e serializar `FormData` antes do primeiro `await`. Preservados os campos OAuth, o JWT, `redirect_uri`, PKCE, o owner `/authorize` e o consentimento explícito. Regressão acrescentada no teste existente para travar a ordem das operações. Prova local: TSX parse 0 erros; `pairing-consent-flow.test.mjs` **10 PASS / 0 FAIL**. Deploy e autorização humana pós-rebuild: UNKNOWN.
<!-- /CENTRALDARK_OAUTH_FORMDATA_AWAIT_FIX_20261117 -->

<!-- REMOTE_BRIDGE_PAIR_CODE_PREFILL_20261219 -->
### 19/12/2026 — prefill do código e apresentação única no pareamento Remote Bridge

#OBSERVACOES#
@owner: apps/instinto-superior/src/routes/mcp-autorizar.tsx + centraldark-halo-main/BridgePanel.jsx
@code_ref: apps/instinto-superior/src/routes/mcp-autorizar.tsx
@code_ref: apps/modulos/centraldark-halo-main/src/components/BridgePanel.jsx
@doc_ref: docs/RECEIPTS/2026-10-25-MCP-VSCODE-PAIRING-UNIFIED-CONSENT.md
@last_updated: 2026-12-19T05:30:00Z
@escopo: reaproveitar o desafio pendente, recuperar o código público do fragmento local e eliminar a apresentação duplicada no painel
@implementado: rota aceita o código query legado ou o fragmento #pair_code validado por client_id, pair_id, nonce e scope; consome o fragmento uma vez e limpa o endereço; BridgePanel não repete start enquanto WAITING_OWNER_CONSENT e mostra o código uma vez quando o diálogo está aberto; bloqueia cliques repetidos enquanto start/confirm está em andamento, mas mantém a retomada quando o servidor exige novo pareamento ou verificação local.
@invariantes: clique humano obrigatório; sem aprovação automática, segredo no navegador, nova store, novo executor ou alteração de tokens/nonce/TTL
@pendente: teste local, build do Cockpit, deploy e readback do mesmo SHA; consentimento humano ao vivo
@next_cursor: executar pairing-consent-flow.test.mjs, build da rota e conferir prefill e um único clique no pacote publicado

A captura de 19/12 mostrou uma janela de navegador com o campo manual vazio e o mesmo código repetido no aviso e no diálogo local. A fonte lia pair_code somente da query e não consumia #pair_code; o helper de retorno do fluxo Bridge já preservava o fragmento local. O botão de vínculo também chamava start_remote_pairing mesmo quando a UI já tinha um desafio pendente. O backend já torna o start idempotente; a UI agora reutiliza o estado pendente e não repete a chamada.

O código continua visível no painel local e é recuperado do fragmento somente após validar o cliente, o UUID do pareamento, o nonce e o escopo. O parser também exige que o grupo capturado exista antes de devolver o código ao formulário. O fragmento é removido do endereço após a captura. O fallback manual e o código legado em query permanecem para compatibilidade. O consentimento continua a exigir clique humano no formulário do Cockpit; nenhum fluxo foi aprovado automaticamente.

A linha de estado não repete o código enquanto o diálogo de confirmação está aberto. O status AUTH_RESULT_PENDING informa que a confirmação foi enviada e que o dispositivo ainda precisa concluir o vínculo; não orienta digitação redundante.
<!-- /REMOTE_BRIDGE_PAIR_CODE_PREFILL_20261219 -->

<!-- MCP_JSON_NO_REDIRECT_PKCE_20261117 -->
### 17/11/2026 — resposta JSON no erro de PKCE para o consentimento do Cockpit
**Diagnóstico público com navegador real em origem admin:** preflight `OPTIONS /authorize` = HTTP 204, cabeçalhos `Authorization,Content-Type` permitidos, e Chrome cross-origin leu HTTP 400 JSON de cliente inexistente. Logo, CORS/TLS/DNS não explicam todos os `Failed to fetch` observados. A causa comprovada no **código** de uma classe de falhas: `redirectWithOAuthError()` ainda emitia HTTP 302 para callback em `POST` JSON de PKCE inválido, enquanto o Cockpit usa `fetch(..., redirect: "error")`, que rejeita redirecionamentos com TypeError. O caso concreto do CHEFE ainda exige tentativa autenticada real para provar a causa final.

**Menor delta existente:** em `apps/modulos/mcp/src/oauth.js`, somente para `res.locals.cockpitConsentJson` devolver HTTP 400 `{ok:false,error,error_description}` e `Cache-Control:no-store` sem navegar; o fluxo OAuth HTML legado mantém HTTP 302. Teste no owner `apps/modulos/mcp/tests/pairing-consent-flow.test.mjs` prova JSON 400 sem Location e preservação de state, PKCE, autenticação e pareamento: 10/10 PASS. Nenhuma alteração em segredos, CORS global, credenciais ou scopes.

**Estado:** SOURCE_TEST=PASS; LIVE_OPTIONS=PASS; LIVE_BROWSER_CORS_INVALID_CLIENT=PASS; LIVE_REAL_CLIENT_OAUTH=UNKNOWN; DEPLOY=UNKNOWN. Não declarar FIXED_POINT antes do teste autenticado.
<!-- /MCP_JSON_NO_REDIRECT_PKCE_20261117 -->

<!-- MCP_DIST_OAUTH_CONSUMPTION_20261117 -->
**17/11/2026 ? Build m?nimo do mesmo owner para consumo:** \`apps/modulos/mcp/package.json\` define \`start: node dist/index.js\`; portanto publicar somente \`src/oauth.js\` n?o prova que o processo consome o delta. A leitura na Forja detectou \`dist/oauth.js\` compilado em 16/11, sem a valida??o de sess?o Cockpit e sem a resposta JSON de erro OAuth. Recompilei **apenas** \`src/oauth.js\` com TypeScript (target ES2022/ESNext/allowJs) diretamente para o \`dist/oauth.js\` existente; sa?da sem erros de compilador, \`node --check\` = PASS, hash readback conferido. Nenhum segundo owner ou motor criado. **Falta:** comprovar rebuild/restart do processo que serve /authorize e o clique de autoriza??o real ap?s atualiza??o (DEPLOY=UNKNOWN).
<!-- /MCP_DIST_OAUTH_CONSUMPTION_20261117 -->

<!-- MCP_RUNTIME_CODE_PROOF_20261118 -->
### 18/11/2026 — prova de que o processo em execução consome o dist corrigido

**Problema:** GitHub atualizado e arquivo corrigido no disco não provam que o servidor que atende `/authorize` carregou o código novo.

**Antes → evidência → depois:**
- Antes: `POST /authorize` com `Origin: https://outro.invalid` + `Accept: application/json` devolvia **HTTP 400**, igual ao caso legítimo — resposta **não discriminante**.
- Evidência: o processo HTTP (PID `857060`, `dist/index.js`) iniciou às `00:02:55 +0300`, enquanto `dist/oauth.js` foi escrito às `02:49:21 +0300`. O processo carregava código anterior. O teste discriminante: o código novo exige **403** para origem não autorizada (`res.locals.cockpitConsentJson` em `oauth.js:320`).
- Depois: reiniciado **somente** `centraldark-native-mcp-http.service` (o túnel STDIO não foi tocado). Novo PID `1064786`. O mesmo probe passou a devolver **HTTP 403** `access_denied / Origem de consentimento não autorizada`, tanto na LAN `192.168.35.130:9100` quanto em `https://mcp.centralldark.com/authorize`.

**Contraprovas:** `OPTIONS /authorize` = **204** com `Access-Control-Allow-Origin: *` e headers `Authorization,Content-Type,Accept`; `/health` local e público = **200**, 160 tools, `catalogVersion 160-45340263b107`; suíte existente `pairing-consent-flow.test.mjs` + `device-pairing.test.mjs` = **21 PASS / 0 FAIL**; hashes de `src/oauth.js` e `dist/oauth.js` na Forja idênticos aos da `main` `a55449dc3b`.

**Invariantes:** nenhuma senha nova, nenhum segredo no navegador, nenhuma alteração em CORS/DNS/Cloudflare, nenhum segundo túnel, nenhum segundo OAuth, nenhum `reset`/`clean`/`force`. Consentimento humano permanece obrigatório.

**Armadilha registrada:** um HTTP 400 serviu inicialmente como falso sinal de "já corrigido" porque **ambas** as versões respondem 400 para cliente inexistente. Somente o teste com origem não autorizada (400 → 403) separou código antigo de código novo.

**Estado:** RUNTIME_CODE=PASS; OPTIONS=PASS; TESTES=21/21 PASS; HEALTH=PASS; CLICK_HUMANO=UNKNOWN; FIXED_POINT=NÃO declarado sem clique e retorno OAuth do CHEFE.

**NEXT_CURSOR:** apresentar `https://admin.centralldark.com/mcp-autorizar` ao CHEFE para o clique humano e conferir o retorno PKCE com `state`/`scope` preservados.
<!-- /MCP_RUNTIME_CODE_PROOF_20261118 -->

<!-- MCP_SUPABASE_PUBLISHABLE_KEY_DIVERGENCE_20261118 -->
### 18/11/2026 — causa da rejeição da sessão: chave Supabase divergente no backend

**Sintoma:** tela de autorização MCP devolvia `Sessão do Cockpit ausente ou sem permissão de administrador`, embora a conta tivesse role `admin` no Supabase.

**Diagnóstico discriminante (sem usar o token do CHEFE):** `verifyRemoteBridgeSupabaseAdmin()` em `apps/modulos/mcp/src/oauth.js:30` envia `apikey` junto do JWT do usuário. O processo HTTP (PID `1094355`) tinha `VITE_SUPABASE_PUBLISHABLE_KEY` com **36 chars, JWT legado `eyJ…`**; o frontend em `apps/instinto-superior/.env.local` tinha **46 chars, `sb_publishable_…`** do **mesmo projeto** (`lyoigsqluyktoclwdaft.supabase.co`). A chave antiga devolvia **`Invalid API key`** (401) em `/auth/v1/user` e `/rest/v1/user_roles` — a validação morria **antes** de ler o JWT. A mensagem genérica não distinguia as cinco saídas `false` da função.

**Correção mínima aplicada na Forja:** alinhado `VITE_SUPABASE_PUBLISHABLE_KEY` no `EnvironmentFile` do próprio serviço (`/home/CentralDark-OS/CentralDark/.env`) ao valor **já existente** no owner do frontend. Nenhuma chave nova criada, nenhum valor exposto em log/chat/Git, nenhum segredo versionado. Reiniciado **somente** `centraldark-native-mcp-http.service`; túnel STDIO e cloudflared intactos.

**Contraprova:** a chave em memória do novo PID passou a ter 46 chars / prefixo `sb_publishable_`; `/auth/v1/user` com token inválido mudou de `Invalid API key` para **`bad_jwt`**; `/rest/v1/user_roles` passou a devolver **`42501 permission denied`** (RLS) em vez de chave inválida — provando que a chave foi aceita e a cadeia chegou ao JWT/role. `POST /authorize` com origem não autorizada = **403**; health LAN/público = **200**; suíte existente = **21 PASS / 0 FAIL**.

**Escopo preservado:** OAuth, PKCE, escopos, Cloudflare Access, Supabase, senha, CORS/DNS. Nenhum `reset`/`clean`/`force`. Clique humano do CHEFE permanece obrigatório.

**Estado:** ROOT_CAUSE=PASS; RUNTIME_KEY=PASS; TESTES=21/21; HEALTH=PASS; CLICK_HUMANO=UNKNOWN; FIXED_POINT=NÃO declarado.

**NEXT_CURSOR:** CHEFE clicar em `https://admin.centralldark.com/mcp-autorizar`; conferir retorno OAuth com `state`/`scope` preservados e `AUTHORIZATION_PROVED`.
<!-- /MCP_SUPABASE_PUBLISHABLE_KEY_DIVERGENCE_20261118 -->


### 2026-12-19 — confirmação nativa sem segunda etapa de navegador (continuação #2312)

- O owner Tauri já inicia e aprova o desafio pela API nativa: `RemoteAgentLogin.tsx` → `approve_remote_pairing` em `session_vault.rs`. O clique humano local é obrigatório; a rota web permanece para consumidores externos.
- Causa adicional observada no `BridgePanel.jsx`: o callback de confirmação descartava o retorno `AUTH_RESULT_PENDING` e incluía uma consulta de status na mesma operação. A falha de leitura podia ser apresentada como falha de aprovação; o recibo de aprovação era perdido mesmo quando a leitura retornava normalmente.
- Delta: devolver diretamente o resultado nativo ao executor de ações, usar o monitor já existente para leitura posterior, fechar o diálogo somente após `PAIRED_VERIFIED` e orientar a confirmação nesta tela. Não abrir navegador, não gerar novo desafio, não modificar cofres nem autorizar ferramentas remotas.
- Teste de contrato no arquivo de regressão existente; execução e readback do novo HEAD pendentes. CI da base [50445681839](https://github.com/ServerVpss/CentralDark/actions/runs/50445681839) e do HEAD anterior [50447754553](https://github.com/ServerVpss/CentralDark/actions/runs/50447754553) falharam em guardas, Python e Windows. Pareamento do HEAD anterior [50447754500](https://github.com/ServerVpss/CentralDark/actions/runs/50447754500) preservado como prova histórica, não como aprovação do novo SHA.
- Casa: sonda somente leitura sem processo SegredoAgenteRemoto/aliases conhecidos; nenhuma janela aberta e nenhum novo pareamento iniciado. A origem histórica da janela Chrome da captura não foi comprovada.
- NEXT_CURSOR: executar regressão do HEAD e conferir gates obrigatórios; homologar clique local e readback no pacote efetivamente consumido, sem aprovação automática. FIXED_POINT=PENDENTE.
