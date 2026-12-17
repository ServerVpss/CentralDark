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
