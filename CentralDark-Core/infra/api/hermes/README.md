# Hermes

Owner do motor: [receita de build Docker](../../../../Dockerfile) e [gateway nativo](../../../../gateway/). A integração declarada `POST /integrations/hermes/events` pertence ao [servidor MCP](../../../apps/modulos/mcp/src/index.js), não implica rota pública no domínio oficial. Motor e esteira têm responsabilidades distintas. O [inventário EasyPanel](../../easypanel/README.md) registra o motor ativo e a lacuna de proveniência. Não publicar listeners internos nem criar um motor concorrente.

## Login do Dashboard — atualização 07/12/2026

O Dashboard local `:9119` usa autenticação basic. Em caso de 401 após troca de senha no Docker, consultar [recuperação canônica do Dashboard Hermes](../../../docs/DOMINIOS/API-CENTRALDARK.md#recuperacao-da-senha-do-dashboard-hermes-na-contabo) antes de modificar configurações. A receita existente coordena config.yaml e ambiente S6, com backup e reinício restrito ao Dashboard. Não confundir login do Dashboard com credencial MCP/API, nem com os snapshots históricos abaixo. A correção foi confirmada pelo CHEFE; persistência após recriação permanece não comprovada.

## CURRENT — 06/12/2026

A rota administrativa SSH nativa Windows → `contabo` voltou a ser comprovada sem senha ([mapa SSH](../../../docs/CONSCIENCIA/05-SSH-VPS.md#mapa-current-de-acesso--06122026-bahia)). O [inventário EasyPanel vivo](../../easypanel/README.md#snapshot-current--06122026) distingue a tarefa Hermes em execução do MCP produtivo e do DEV.

- Dispatcher administrativo existente reconhece `hermes_delegar_tarefa` / `acao: status`; retornou `HERMES_NATIVE_URL_REQUIRED`. O adapter não precisa ser recriado por não aparecer na chamada direta; catálogo administrativo inclui itens mutantes quando solicitado.
- `CENTRALDARK_HERMES_API_URL` ausente nos dois Compose ativos e no ambiente MCP. URL contratada `http://centraldark_centraldark-agent:8642` continua candidata a binding; resolução dentro do MCP retornou EAI_AGAIN/ENOTFOUND e health UNREACHABLE. A associação de ambos à rede easypanel não prova DNS/HTTP.
- Configuração preparada no PR #2236, commit `d082a86c34cb`; não implantada. Inventário dinâmico de ferramentas/plugins/adaptadores preparado no mesmo PR; CI e consulta autenticada real pendentes. A prova autenticada de 29/11 abaixo é histórica, não estado corrente. Credencial de serviço e ação mutante continuam sujeitas ao owner e gates existentes. Não ampliar allowlist, publicar listeners, iniciar motor extra ou contornar recusa da ferramenta para corrigir DNS/credencial.

### Vínculo privado e estado observado (Mermaid)

```mermaid
flowchart LR
    CLIENT["Cliente MCP autorizado"]
    MCP["MCP Contabo :9100<br/>health local 200"]
    ADMIN["mcp_admin_call<br/>hermes_delegar_tarefa / status"]
    URL["CENTRALDARK_HERMES_API_URL<br/>MISSING"]
    DNS["DNS interno<br/>EAI_AGAIN / ENOTFOUND"]
    MOTOR["Hermes nativo :8642<br/>Swarm UP"]
    AUTH["API autenticada / capacidades<br/>PENDENTE"]
    INV["Catalogo Hermes /v1/toolsets<br/>candidato no PR 2236"]
    CLIENT -. "contrato OAuth / admin" .-> MCP
    MCP --> ADMIN
    ADMIN --> URL
    URL -. "alvo contratado, sem efeito provado" .-> DNS
    DNS -. "nao resolveu" .-> MOTOR
    MOTOR -. "health e credencial do owner" .-> AUTH
    AUTH -. "nao implantado / nao medido" .-> INV
    classDef cd26ok fill:#e3f3e8,stroke:#38844a,color:#173d24
    classDef cd26pending fill:#fff3d4,stroke:#aa791e,color:#543b13
    classDef cd26hist fill:#e8e8e8,stroke:#777,color:#444,stroke-dasharray:5 5
    class MCP cd26ok
    class URL,DNS,AUTH,INV cd26pending
```

NEXT_CURSOR: diagnosticar DNS do serviço pela rota administrativa autorizada, validar health privado, aplicar apenas binding autorizado com reversão, medir status e catálogo reais. Nenhum segredo, restart ou mudança produtiva nesta medição.

## Contrato nativo reutilizado — Contabo, 29/11/2026 (histórico)

- Motor ativo observado: `centraldark_centraldark-agent`, API HTTP :8642 na rede interna do EasyPanel. O MCP alcançou `http://centraldark_centraldark-agent:8642/health` com HTTP 200. `/v1/models` e `/v1/capabilities` anônimos: HTTP 401; autenticados a partir do contêiner MCP: HTTP 200, capacidade Runs anunciada. A prova usou credencial de serviço existente apenas em memória dos processos, sem persistência adicional ou exposição de valor.
- A2A :9900: loopback, Agent Card HTTP 200, 32 skills declaradas. Não alargar seu bind para integrar Runs. Webhook :8644 e Dashboard :9119 fechados na medição.
- Contrato nativo: [API server](../../../../website/docs/user-guide/features/api-server.md), [Runs](../../../../gateway/platforms/api_server_runs.py). HTTP 202 significa admissão, nunca efeito; idempotência nativa tem janela de retenção de 24h após a última atualização, não garantia eterna.
- Owner reaproveitado: [hermes_delegar_tarefa.js](../../../apps/modulos/mcp/src/tools/core/hermes_delegar_tarefa.js), registrado no dispatcher `mcp_admin_call`. Mantém o nome; substitui o método A2A legado `tasks/create` pela API nativa. Chamadas diretas MCP continuam independentes de inferência.

### Catálogo e vínculo

| Ação | Contrato | Estado |
| --- | --- | --- |
| `status` | GET /health e /v1/capabilities | Leitura autenticada; não cria run |
| `delegar` | POST /v1/runs | Mutante; classificada no manifesto existente como em revisão, sem aprovação automática |
| `consultar` | GET /v1/runs/:run_id | Recibo autenticado e vinculado ao solicitante; estado não equivale a efeito |

Bindings de serviço no MCP, ainda não persistidos na medição: `CENTRALDARK_HERMES_API_URL=http://centraldark_centraldark-agent:8642` e `CENTRALDARK_HERMES_API_KEY` (referência privada à credencial nativa do Hermes; nunca inserir valor no repositório). O adapter aceita apenas origem interna conhecida, sem redirects ou URLs fornecidas por cliente. Recibos são assinados pelo serviço e deixam de validar após rotação da chave. O identificador estável é obrigatório para delegação; dados do cliente não concedem novas permissões nem callbacks externos.

Testes: [hermes-native.test.mjs](../../../apps/modulos/mcp/tests/hermes-native.test.mjs), 8/8 fonte e 8/8 artefato dist em bancada isolada na Casa com dependências existentes. Nenhum run real foi admitido por esse adapter. `delegar` permanece sujeita ao [manifesto-destrutivas.json](../../../apps/modulos/mcp/manifesto-destrutivas.json); não chamar diretamente o handler para contornar o dispatcher. Não publicar 8642/9900 no Traefik, não criar outro motor ou fila. Próximo passo: vínculo privado persistente e microdeploy do MCP autorizado, validar OAuth/admin e leitura do catálogo, comprovar efeito delimitado antes de liberar a ação mutante.

## Contraprova e candidato de promoção — 29/11/2026

Regra do CHEFE incorporada ao [EXECUTION_FIRST_PROTOCOL](../../../RULES.md) na revisão `1c4d870a0fcdce5e14dee19c999fe2f01e99f10e`, blob `441e0b43a7dbfec9851a10e494710d10a4fcb978`: primeira tentativa frustrada é indício; refutar diagnóstico por rota independente autorizada, medir bytes e efeito separadamente. Checkout Contabo sincronizado com essa revisão e limpo.

### Proveniência do runtime e candidato

A imagem MCP ativa, `centraldark/mcp:b4bd434d-durable-candidate` (ID `sha256:4a8dd431adbb187bc094d41cd69f120887e388d4198e8ca48dfe5ccdb0755336`), declara a revisão b4bd434d. Comparação de 93 arquivos Git de dist, package/lock e manifesto: 87 correspondem byte a byte; ausente `dist/events.js`; divergentes `dist/github-deploy-webhook.js`, `dist/intent-cycle-adapter.js`, `dist/mcp-server.js`, `dist/sessions.js`, `dist/tools/cognitivo/semantic.js`. A normalização CRLF/LF não elimina as cinco divergências. Não atribuir identidade integral da main à imagem. O arquivo sessions.js ativo tem SHA-256 `6a46352f2f46b4587e52c6c79d4c878416003dc7d61066a80600cb6d443ff41f`, coincidente com o candidato histórico já registrado no owner da API. Os demais deltas históricos ainda requerem reconciliação; não sobrescrevê-los às cegas.

Reutilizado o microdeploy seletivo sobre a imagem ativa, sem instalar dependências ou criar outro serviço. Candidato local `centraldark/mcp:94e0aa19-hermes-native-candidate`, ID `sha256:396a47188b16fbb3dab5785aae7eaa6f09b2d50bb213722f0343c5fa79409c33`. Contexto isolado `/srv/centraldark/mcp-hermes-native-build.gljFX6`. Docker build --pull=false --network none, base acima; COPY apenas adapter compilado e manifesto nas posições do runtime existente. 19 camadas originais idênticas, 2 camadas novas. Label de proveniência escopada ao delta `94e0aa190bafb5b0d10fff86acf8abb0cac6a21a`; revisão integral permanece unknown.

| Artefato | SHA-256 checkout = candidato |
| --- | --- |
| dist/tools/core/hermes_delegar_tarefa.js | `52fa4b3e9c0b5d8b0b3d048b02571fe64e7254a3168c1edb0159589226db86cf` |
| manifesto-destrutivas.json | `de68006a70855bb5f3e93dc6424b8a3367a2f09ed5aa3f7da4f8c33a5a9d6af8` |

Sintaxe e 8/8 regressões do artefato dentro de contêiner isolado Node 22, sem rede, PASS. Candidato não implantado. O teste de ligação do candidato à credencial real foi bloqueado pelo controle de segurança da ferramenta antes de executar; não contornar essa recusa. O vínculo persistente de serviço continua pendente.

### Contraprova real por outra interface

A API Hermes nativa respondeu GET health 200, GET capabilities autenticado 200; recursos Runs, status, SSE, stop, steer e approval anunciados. Sonda de texto delimitada pelo endpoint nativo documentado (sem comandos ou ferramentas solicitados), com chave de idempotência: POST /v1/runs HTTP 202; repetição exata HTTP 202, mesmo run_id `run_800dc5899a514cdaa3e6afc0fac7b1c1`. GET do run HTTP 200, estado terminal failed, nonce não reproduzido. Não declarar efeito. Leitura independente dos logs em janela de 30 minutos: um registro correlacionado ao run, sete indicadores de autenticação do provedor na janela e nenhum indicador de quota pelos padrões utilizados. Indício de falha de autenticação do motor; não atribuir causalidade somente pela contagem de logs. O transporte e a idempotência estão provados, a inferência não.

Conector ChatGPT em sessão real: papel admin, oauth_scope mcp, admin_authorized=false; não promover esse papel a escopo sem consentimento real. MCP ativo health 200, ID de imagem anterior preservado. Nenhuma troca de imagem produtiva, alteração de firewall, credencial persistida ou restart foi realizada nesta rodada. Próximo passo: vínculo de serviço pelo caminho administrativo autorizado, consentimento OAuth admin, diagnóstico nativo do provedor de inferência quando necessário para a tarefa autônoma, microdeploy seletivo e prova autenticada do mesmo catálogo/recibo. Não liberar automaticamente a ação mutante em revisão. As chamadas MCP diretas não dependem de uma segunda inferência.

## Contraprova HTTP e envelope MCP corrigido — 29/11/2026

Revisão de código `dd86ee6e0b6c61cc1bf353fa497c0a9f7fb574e6`. O teste do adaptador isolado anterior não provava o transporte MCP: a suíte HTTP com OAuth fictício revelou `content.length=0` e `structuredContent` sem o resultado; o status estava apenas em campos de topo. Corrigido no owner `hermes_delegar_tarefa.js`, serializando uma vez o payload e devolvendo o mesmo resultado em content e structuredContent.result, com isError coerente. A primeira correção detectou discrepância de undefined em memória versus JSON; a normalização resolveu. Corrigida também a codificação UTF-8 das descrições. Nenhuma regra de autorização foi removida.

Casa: sintaxe PASS; src 8/8 e dist 8/8. Transferência de quatro arquivos comprovada por SHA-256 independente (SHA256 .NET na Casa e sha256sum na Contabo após ausência de Get-FileHash). Candidato `centraldark/mcp:dd86ee6e-hermes-native-candidate`, ID `sha256:fe8f5c9242e33a3b93c6fd5a25f408155c67f94bde3e47d77204ee97e0690972`; 19 camadas base preservadas, duas camadas de delta. Revisão integral ainda unknown.

| Arquivo | SHA-256 Casa = Contabo |
| --- | --- |
| src/tools/core/hermes_delegar_tarefa.js | `e610c35c9cb0d5cf53336d0e318787f839ac7c274adb30366fa2d2b988c8e8c1` |
| dist/tools/core/hermes_delegar_tarefa.js | `c4a71c519a372c8ebc21938d8acbba37542c8cbf867b224c183839e199e2b7b9` |
| tests/hermes-native.test.mjs | `e8ae3a3e5873109bc63aeb3c568a2a09de36d2973f870b8647e26ee39ece9a93` |
| tests/account-oauth.test.mjs | `65adb5a3b9ebcf73b4bbc907efa5fc683d84c9b799d4d705632ebb81ba1b049e` |

Docker isolado, sem rede: bytes do adaptador compilado e manifesto conferidos; dist 8/8; suíte HTTP OAuth durável 12/12; legada 12/12; exit 0. Nova regressão no owner account-oauth.test.mjs comprova usuário admin com escopo comum sem dispatcher, sessão admin fictícia com dispatcher, igualdade dos envelopes, erro HTTP 401 do Hermes representado como erro da tool e delegação mutante em quarentena. Identidades, credenciais e respostas upstream dos testes são fixtures; não equivalem à execução autenticada em produção.

Releitura real dos dois domínios oficiais: discovery OAuth authorization-server anuncia mcp/admin, protected-resource anuncia apenas mcp. A sessão ChatGPT ainda tem role admin, scope mcp, admin_authorized=false. A divergência de metadados está provada; a causa da seleção do escopo pelo cliente não foi demonstrada. Não alterar consentimento nem escopos por inferência. O vínculo de serviço real permanece pendente após recusa explícita anterior do controle da ferramenta; não se repetiu aquela operação. Nenhum serviço reiniciado, nenhum segredo real transferido e nenhuma promoção da imagem nesta rodada. O candidato anterior e os contextos isolados estão preservados para rollback/continuidade. Próximo passo: autorização administrativa real e vínculo de serviço pelo mecanismo legítimo, depois promover somente MCP e repetir o teste autenticado no destino; inferência autônoma continua uma frente distinta.

## Busca e execução MCP

No dispatcher `mcp_admin_call`, a ferramenta `hermes_delegar_tarefa` expõe duas ações de integração com o Gateway.

| Ação | Entrada | Rota nativa |
| --- | --- | --- |
| `buscar` | `query` opcional para listar, ou `name` exato para obter descrição e schema sanitizado | `GET /v1/mcp/tools` ou `GET /v1/mcp/tools/{tool_name}` |
| `executar` | `name` exato e `arguments` autorizados para a operação | `POST /v1/mcp/tools/read` |

A busca retorna metadados do perfil default. A execução conserva as restrições dos pilotos EasyPanel e da leitura MCP sem argumentos, verificadas pelo Gateway antes da chamada. Use `buscar` em chamadas antes feitas com `descobrir` ou `descrever`. Use `executar` em chamadas antes feitas com `executar_leitura`, com o mesmo nome e os mesmos argumentos.

## CONTINUIDADE — Gateway Integral — 27/12/2026

Estado de bancada, não publicação nem deploy. CHEFE definiu a porta única MC-ADMIN → Gateway Hermes nativo: descoberta dinâmica das conexões autorizadas por perfil, sem criar provider EasyPanel paralelo, duplicar MCPs ou reautorizar o cliente. A integração existente `hermes_delegar_tarefa` continua como owner do adapter, delegação e consulta de recibo continuam distintas de chamadas diretas.

**Provas convergentes (15h–15h40 Bahia):**
- EasyPanel 403 originado pelo JWT Access residual em `/etc/centraldark/panel-edge/proxy.mjs`, apesar de Access não cadastrado no Cloudflare. Removido somente JWT antigo; SHA256 106c401d42e64677714d8ea72f5955411b6b8e32a729005e0d6bd63948d9eec9; público 200, navegador exibiu login nativo, MCP anônimo 401, host inválido 403, firewall preservado.
- CHEFE concedeu Docker ao Hermes e confirmou listagem sem sudo. Perfil default EASYPANEL MCP conectado, quatro ferramentas. Contraprova como hermes-svc: `search_procedures` → procedimento `listProjects` → `execute_query` retornou 2 projetos, sem mostrar segredos; política nativa full, flags de leitura true apenas search/query e false mutation/destructive. A leitura direta do MCP não equivale à aprovação de um endpoint genérico.
- Ponte existente privada: MCP tunnel service executa `docker exec centraldark_mcp_dev-mcp-1` com `src/mcp-server.js`. Docker network atual 172.20; ponte existente socat 172.18.0.1:8643 → 127.0.0.1:8642 só aceita sua rede. Contêiner descartável anexado a docker_gwbridge comprovou health 200 e capabilities autenticado 200 (25 endpoints); gateway anônimo 401. Sem novo listener ou porta pública.
- Credencial do owner Hermes guardada no diretório privado do serviço, arquivo `/etc/easypanel/centraldark-private/centraldark_hermes_api_key` modo 0600, sem copiar valor para chat, repositório ou env público. Mount somente leitura testado em container descartável: capabilities 200. Candidato Compose `/srv/centraldark/mcp-dev.gateway-integral.candidate.yml` SHA256 fa9e7d8edd4b349d2db949fe070a6345450f68b7c8c5f93770aa05321dbc377e preserva redes anteriores e anexa docker_gwbridge com gw_priority -1; ainda não aplicado.
- MAIN d163b24f8d72b9eb2e3b983218724e9f99d019d9 (consulta); runtime Hermes 2c53bc246a6. Candidato Gateway no scratch `cd-gateway-integral-candidate`: descoberta/descrição no API existente, 12 smoke HTTP com fixture; pytest ausente no runtime, catálogo de produção ainda não provado pelo endpoint candidato. Candidato MC-ADMIN `cd-gateway-mcadmin-candidate-20261227/gateway-mcadmin.patch` SHA256 4fd38e5fe6784c584a070b77313f6089497bb667b52b614ed13edfe830f3701c, typecheck/build e 62/62 testes (fonte/dist, OAuth/dispatcher). Execução direta continua bloqueada até guard nativa e sessão/perfil comprovados, inclusive parâmetros reescritos pelo middleware e showSecrets. Não liberar quarentena por anotação nominal.
- Contra-prova MC-ADMIN 12323 e túnel em 18:38 UTC: ambos status OK, runtime 159, catalogFingerprint b526d18f8701a14ec3a2628ae71ee3af04b67e75d538e9c3ae0ca0ca2b7835aa; nenhum serviço reiniciado nesta fase.
- Esquadrão: missão EasyPanel original Jarvis→SOL 7729d97045fa72d862bf9e82c48aca0dcd47b88b6ef6ba6ef7fb504c60abd39e, SOL→Hermes d9532e972a793c959e943491b150b527a930048cd6f133a37ce45b874d3ded47 / proc_fbb99d770127. Jarvis recebeu delta de direção do CHEFE e comunicou à SOL: somente finalizar leituras e fiscalização, nenhum provider separado. Parecer final ainda pendente. Frente de retorno A2A e objetivo pausado preservados. Um escritor por escopo.

NEXT_CURSOR: concluir prova combinada dos candidatos e prova nominal de descoberta real no perfil; testar chamada direta somente por dispatch nativo com guard final e validação sem showSecrets, contraprova para escrita/destruição e erro sem vazamento; revalidar contrato MAIN e gates antes de promoção autorizada. Sem merge/deploy nesta rodada. FIXED_POINT PENDENTE.

### Promoção parcial comprovada — produção, 15h50 Bahia

CHEFE autorizou promoção gradual da fase de descoberta/descrição. Gateway nativo reiniciado de modo controlado, somente arquivo `gateway/platforms/api_server.py` (base MAIN e runtime anterior SHA256 303513d455c67605b9d9a42188ffa63807257707f61451ac2ebe34da1a8cc4a6, ativo candidato SHA256 05639ea58cf7730614668bb8616acb850855332800a66521a91bcbf6b1f42a62). Rollback local /srv/centraldark/gateway-integral-rollback.BJV1Wk. Prova live: health 200; discovery 200 quatro EasyPanel; describe 200 schema; anônimo 401; POST 405 (bloqueado). Candidato GET passou 12 smoke e consulta real isolada. Dois candidatos interoperaram 8 checks HTTP em namespace isolado + paridade schema; patch MC-ADMIN atualizado 6d7275e3338026fff3cedbe8a01c4e104c345267e3c6db5774461ae6a71f13bd; 62/62 regressões src/dist/HTTP.

MC-ADMIN: aplicado somente adapter fonte (SHA256 55bea97815523c3ae98575bdc8913b3b9e981e6b52e7c9abac45ce89c72c687b) e um campo do manifesto ativo, mantendo todas as demais entradas e gates; SHA256 manifesto live 13099bd339ed420aca152361c95ebb626d415b51f01cce77cfd95100e205dd2b. Compose incremental /srv/centraldark/mcp-dev.gateway-integral.candidate.yml SHA256 b5b4f9f89a62b999fcb2fc0a44c7492af3113d2b3fe44327516abde1081baf0a; mesma imagem, redes anteriores mais docker_gwbridge, key-file mount somente leitura. Recriado só container centraldark_mcp_dev-mcp-1 e reiniciado túnel centraldark-mcp-admin.service; ambos e Gateway ativos; MCP health200 e gateway privativo 200 4 tools. Rollback local /srv/centraldark/mcp-integral-rollback.OT8uTg.

Dispatcher externo MC-ADMIN e 12323 ambos HERMES_NATIVE_TOOLS_DISCOVERED HTTP200, ~4 nomes EasyPanel, profile default, classification unknown (não autorização de execução), correlationIds 704cba42-209b-4e1b-b78f-15f9fb7d8bd5 e 7ed48a69-8a37-4048-87a7-cb4c5b576277. Describe search_procedures HTTP200 query obrigatório; busca GitHub 33 e Composio 14. MCP status ambos runtime 159 e mesmo fingerprint b526d18f8701a14ec3a2628ae71ee3af04b67e75d538e9c3ae0ca0ca2b7835aa, 16 rotas; sem regressão medida nesse escopo. Não afirmar execução direta completa nem paridade nominal 146 sem teste específico.

Esquadrão retornou via Jarvis: SOL delivery beab9a72be3d70e9864fab78551ed1d8f36c4119ca3bd21d64c82ce3d03c2629 settled, saída0; EasyPanel 2.42.0 via getUpdateStatus, listProjectsAndServices dois projetos, docker ps sem sudo como hermes-svc; encerrada fase de leitura, não repetir. A2A 5aa1013f… interrompida no restart anterior de Docker, CHEFE autorizou retomar do último ponto, mensagem única de retomada enviada ao Jarvis após promoção; preservar objetivo pausado e recuperar prova/efeito anterior antes de reexecução.

Execução direta fase 2: candidato separado cd-gateway-integral-read-candidate, POST piloto com nome e args exatos search_procedures list projects risk=query, saída projetada nomes/risk/destructive; prova HTTP200 5 matches com registry e política nativa e locks reais em subprocesso isolado, smoke negativo (sem bearer, adulteração showSecrets, trust denial, normal sem guard preservado). SHA API 283ed21825a9f70998cd974da0af6a1cc0ba78e70d1045c8aed2a52c35b589b0; calls b370f83ef95ea19a231e7d7d4025aac132eeda7b987b3e8efaa325f1844d8af8; registry 16695434ac539fe5f0fdb76d3d297b464e3e13ed6024146b9543bbbaafc98f07. Adapter MC-ADMIN piloto em teste separado. Não promover chamada universal, manter mutantes em quarentena; fase 1 produção APROVADA, fase 2 PENDENTE. MAIN ainda não recebeu os deltas; preservar owner e publicar somente pelo gate canônico sobre candidato exato.



### Promoção do piloto de leitura — produção, 27/12/2026

A etapa 1 anterior foi publicada na [MAIN 01fd196](https://github.com/ServerVpss/CentralDark/commit/01fd196cc215fc7c2126d22fa61db883b2270721). Primeiro piloto falhou na descoberta na inicialização; rollback comprovado nas duas conexões. Segunda tentativa expandiu apenas janela de prontidão e telemetria, HTTP0 inicial e HTTP200 quatro tools na tentativa 12. Resultado: `executar_leitura` com `name=mcp__EASYPANEL_MCP__search_procedures` e argumentos exatos `{query:"list projects",risk:"query"}` retornou cinco procedimentos, inclusive `listProjects`, em MC-ADMIN e 12323. Não são dados dos projetos; não libera query/mutation/destructive arbitrários. Anônimo 401, parâmetro indevido 403, política e guard final preservados. Catálogo legado 159 e fingerprint b526d18f8701a14ec3a2628ae71ee3af04b67e75d538e9c3ae0ca0ca2b7835aa em ambos. 64/64 tests MC-ADMIN e 7/7 suíte permanente Gateway sem caminhos temporários. Fonte em produção a7bba789f7ac1e9feb8c114d4cfc50068dc610e8b195aacb94a8ce0074df5905 e API 283ed21825a9f70998cd974da0af6a1cc0ba78e70d1045c8aed2a52c35b589b0; rollback local Axa3LA. Ver [checkpoint único](../../../apps/modulos/checkpoint/mcp.md) e [RASTRO #2332](https://github.com/ServerVpss/CentralDark/pull/2332). Retorno tardio A2A continua separado: `@`/`message_agent` é o caminho local, A2A é interoperabilidade, MCP é entrada e painel contraprova.


### Etapa 3 — consulta real dos projetos em produção

`executar_leitura` admite também `name=mcp__EASYPANEL_MCP__execute_query`, `arguments={procedure:"listProjects",input:{}}` estritamente. Projeção de resultados: somente objetos `name`; rejeita outros procedimentos, `showSecrets` inclusive false, argumentos ou formas de saída indevidas. O Gateway e ambas as conexões MC-ADMIN/12323 retornaram HTTP200, dois projetos (`centraldark`, `centraldarkbot`), preservando busca de cinco procedimentos, anônimo401, negativos403, catálogo159 e fingerprint original. 66 testes adapter, 9/9 suite Gateway. Não é execução geral de ferramentas. Rollback local hRRt7Q; API SHA 5eb9aef74253e52a55668decb80309a7409135346429a179517d0567a79345c2; src SHA 410f934e7ea3747eb6acbad3c726a88b62f68eabc28022db3b4e482be8c525d8. Ver [checkpoint único](../../../apps/modulos/checkpoint/mcp.md) e [RASTRO #2332](https://github.com/ServerVpss/CentralDark/pull/2332).


### Jarvis nativo — acesso por perfil e canário (27/12/2026)

O API server multiplexado usa autenticação por escopo. Chave própria Jarvis gerada pelo `hermes_cli.config.save_env_value` no perfil privado autorizado, mode0600, sem restart; chave default não serve para Jarvis. `GET /p/jarvis/v1/capabilities` próprio 200; default para Jarvis e Jarvis para default/SOL 401. `GET /p/jarvis/api/sessions?title=Bot%20Chat&include_hidden=true&limit=20` 200, `data` tem uma sessão local exata não arquivada, `has_more=false`; verificar detalhe via GET sessão. Não divulgar preview/user_id nem inferir RUN ativo por ended_at. Canário `POST /p/jarvis/v1/runs` com session_id canônico e idempotency key 202, `GET /p/jarvis/v1/runs/{id}` 200 completed com sessão exata e nonce; não solicitou ferramentas ou delegação, não prova execução geral. Reusar mesmo transporte privado e arquivo de segredo restrito, nunca fallback de perfil. Adapter candidato status Jarvis ainda não promovido; native approval/caller binding para delegação continua pendente. [Checkpoint](../../../apps/modulos/checkpoint/mcp.md) e [RASTRO #2332](https://github.com/ServerVpss/CentralDark/pull/2332).

## CD-CASCA-PLUGIN-20261230 - base oficial limpa e plugin independente (vigente)

**Estado comprovado em 30/12/2026, apos aceite explicito do CHEFE (13h07 Bahia).** O Admin usa a base oficial NousResearch/hermes-agent `4596b6bd3a1c8cf4a8da0d7a66d4fb112394d178` (arvore `53a1c74ffba214d3875ac4b033175143bc4332b1`), fixada e validada na bancada; nenhum arquivo rastreado do motor ou interface oficial foi modificado. O novo checkout preserva o Core como area propria e o plugin independente em `CentralDark-Core/apps/modulos/HERMES-CORE/plugins/centraldark-visual/`.

- Admin: Cloudflare -> Caddy TLS :2087 -> Webapp oficial :9119; Gateway :8642; MCP administrativo :9102. Dominios, dados, credenciais e portas preservados. HERMES_HOME permanece `/var/lib/hermes-native/data`. Caddy e hermes-native ativos; hermes-native habilitado no boot.
- A instalacao efetiva esta em `/var/lib/hermes-native/upstream-candidate.f373H4K3`, acessivel pelo caminho estavel `/var/lib/hermes-native/hermes-agent`; o nome historico da pasta nao significa ambiente de teste. O drop-in `CentralDark-Core/infra/systemd/hermes-native.service.d/92-official-release.conf` aponta para o executavel e o bundle oficiais. O antigo HMR Vite :5174 foi desligado, desabilitado e a unidade/destino foram retirados. O arquivo `CentralDark-Core/infra/caddy/admin.Caddyfile` confere byte a byte com o runtime.
- Plugin nativo instalado em `/var/lib/hermes-native/data/plugins/centraldark-visual`, metade visual materializada pelo mecanismo oficial em `desktop-plugins/centraldark-visual`; SHA256 do bundle `7833f2cb2e478b230989d6b9d71dd9511471e52b2b4d256f43f922f3b478fbbd`. O interruptor do Hermes Market desliga a Casca e restaura a barra oficial, preservando Kanban, mascote e motor nativos. Grupos agora abrem paginas de navegacao do SDK (aceite do CHEFE), nao flyouts antigos.
- Edicao: compilar somente o plugin e utilizar a paleta nativa **Reload desktop plugins**. O teste alterou temporariamente o titulo no bundle isolado, confirmou a recarga manual sem restart do motor e restaurou o arquivo original; recarga automatica em 12 s nao ocorreu. O fluxo nao depende de Vite customizado.
- Prova: 17/17 testes focais; ensaio OFF/ON/restart; producao /health, /api/status e /login 200; /api/auth/me, /api/sessions e /v1/models anonimos 401. Obsidian real com sessao persistente: client e backend vgit.4596b6b, seis grupos, cursor Ragnarok, Sala CPU/RAM/disco reais, Revisao Noturna com cabecalho aprovado e conversa existente aberta. Market ON -> OFF (somente barra oficial e Kanban) -> ON (seis grupos/cursor retornam). Config comparada antes/depois: somente plugins mudou; Webapp identica.
- Recuperacao: copia privada offline dos bancos/config e checkout anterior preservados em `/var/lib/hermes-native/rollback-casca-20261230-final`, fora da base ativa; nao restaurar bancos automaticamente. Nenhuma dependencia visual do codigo antigo em execucao.
- Atualizacao: rotina existente `.github/workflows/centraldark-hermes-upstream.yml` foi mantida com script/testes proprios em `CentralDark-Core/scripts/auto-sync/` (limites originais; 6 testes deterministas verificados). A MAIN oficial e movel: o snapshot testado e publicado fica fixado; novos commits oficiais exigem nova validacao, nao alteracao do motor para acomodar a Casca. Nao prometer recarga automatica nem merge de toda atualizacao sem teste.
- Escopo: credencial Nous Portal ja revogada antes da troca e aviso do Grafo Vivo 525 preexistente, nao alterados. Nenhuma inferencia real de modelo foi executada nesta missao. Grafo e MCP comercial nao foram migrados ou reiniciados.

Recibos históricos (nomes dos arquivos temporários): `cd-upstream-native-reload-proof.log` SHA256 6f83af05ccc6fe4af14474d2d8dc34f77c48d28af3c385d4c71c72cfc5a2c4b0; `cd-official-cutover-final-proof.log` SHA256 cdab4fac9aef6e9a38186bcef7be35ef12facc125fa6099972eadc7018c296f7; Caddy SHA256 4a108a8fc66e36e589fe957cc98f06db17c52d8836cab319c16f858cb050d2d8; systemd drop-in SHA256 72294b7c0a91da43fb8acf7817ec6af2edca203ecbed2aa256bf93400a652eb1. Rastro: `CentralDark-Core/apps/modulos/checkpoint/HERMES-CORE.md`.

As secoes CD-ADMIN-HMR anteriores registram historico e nao sao a configuracao atual.
