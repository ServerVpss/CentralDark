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


<!-- CENTRALDARK_ONE_CLOCK_HERMES_RECIPES_20261205 -->
## Continuidade operacional e receitas comprovadas — 05/12/2026

**Missão:** ONE_CLOCK_EASYPANEL_MCP. Funil [#1977](https://github.com/ServerVpss/CentralDark/pull/1977), candidato [#2237](https://github.com/ServerVpss/CentralDark/pull/2237), head testado bee6968c4a1f95908a7ee6644537f179fd11b4a3, base 6587c2bcbd88e02c62eef446738ca69ba46c810a. BOOT b24bdd8846cd; LEIA b459afd3b579. Preservar um relógio executor, múltiplas famílias, um escritor por escopo, Megazord como composição mínima e Execution First. Nenhum merge, deploy, reinício, duplicação de serviço ou transferência de segredo neste registro. A medição abaixo complementa a anterior de 29/11; não apaga o histórico.

### R1 — Fonte persistente do relógio (executado; job ainda pausado)

O scratch anterior /opt/data/cache/scratch/CentralDark desapareceu. Recuperado checkout parcial e esparso dedicado em /opt/data/state/centraldark-auto-sync/source, com marcador de propriedade existente, HEAD 6587c2bc e árvore rastreada limpa na contraprova. Redirecionado atomicamente o wrapper /opt/data/scripts/centraldark-auto-sync.sh, preservando modo e backup. Reutilizar o job centraldark-auto-sync 4920cd4f84b9, não criar outro relógio. Backup: /opt/data/state/centraldark-auto-sync/wrapper-before-persistent-source-20261205T201757Z.sh.

Receita de conferência no contêiner Hermes, com UID do owner (somente leitura):

~~~sh
set -eu
source=/opt/data/state/centraldark-auto-sync/source
wrapper=/opt/data/scripts/centraldark-auto-sync.sh
test "$(git -C "$source" rev-parse HEAD)" = 6587c2bcbd88e02c62eef446738ca69ba46c810a
test -z "$(git -C "$source" status --porcelain -uno)"
printf '%s  %s\n' cf3b760ac20cec05b25907f8e06cdfa87f9ea20c7c698c2174bf75d4916b25d1 "$wrapper" | sha256sum -c -
~~~

Fingerprint anterior do wrapper: a0fe5f796d5c04423630f3f9076de91893715fd5da16ca5f05eb0605a348289c. Se algum material mudar, revalidar apenas o cone afetado; não restaurar backup ou repetir mutação automaticamente. A prova preserva a fonte, não a reativação do relógio. Na inspeção anterior: 3 jobs ativos/3 pausados; 7 famílias/20 bindings, equivalência física raiz/Core 0/20 (19 ausentes, 1 divergente); preflight de skills timeout exit 124; credencial de dispatcher não comprovada. Reconciliar os owners físicos antes de religar, sem promoção/merge automático. [Recibo](https://github.com/ServerVpss/CentralDark/pull/1977#issuecomment-7444998179).

### R2 — Correção mínima do adaptador Hermes (18/18, bancada isolada)

O nome anterior na porta 8642 falhou em DNS a partir do MCP; rota privada já existente centraldark-hermes-active:8643 respondeu health 200 e capabilities anônima 401. Não confundir processo vivo com serviço Swarm 0/1. Preservar volumes, motor e autenticação. A correção permite apenas o par observado, mantém os destinos anteriores e rejeita outros hosts/portas/path/credenciais em URL. Não expor listener publicamente.

Receita efetivamente executada na Contabo, usando a imagem e suas dependências existentes. Antes de executar, confirmar os três hashes Git abaixo e o ID da imagem; se faltar qualquer dependência ou o candidato, revalidar, não instalar nem alterar produção.

~~~sh
set -eu
d=/srv/centraldark/hermes-private-route-candidate.4VvbNt
p=/app/CentralDark-Core/apps/modulos/mcp/candidate
image=sha256:c6f4b47cfc6c979772c961d60e3da2b2994bf6b7353ce20fbbc80225bddbab0d
for target in src dist; do
  docker run --rm --network none --read-only --cap-drop ALL \
    --security-opt no-new-privileges -e MCP_TEST_TARGET="$target" \
    --mount "type=bind,src=$d,dst=$p,readonly" \
    --entrypoint node "$image" --test "$p/tests/hermes-native.test.mjs"
done
~~~

| Arquivo no módulo MCP | Git blob conferido com #2237 |
|---|---|
| src/tools/core/hermes_delegar_tarefa.js | 05fd049994f264d1ceaff72fa356662c21119213 |
| dist/tools/core/hermes_delegar_tarefa.js | 6432befa3b2227ff4132584f79f4a5a627cbdc18 |
| tests/hermes-native.test.mjs | 8e31211777e287a9e3a4e815d5741ef00a6554ef |

Resultado: 9/9 src + 9/9 dist, exit 0, blobs idênticos. Primeira falha de bancada por zod ausente foi corrigida apenas montando o candidato sob o workdir existente, onde a imagem já possui node_modules. Não confundir fixture com autorização real. Guardar deltas em commit atômico: ler HEAD e tree, criar blobs, comparar hashes testados, criar tree/commit sobre o pai exato e atualizar somente a branch com lease expected_sha e sem force; ler novamente PR, arquivos e HEAD. Não repetir testes verdes sem mudança do fingerprint.

### R3 — Cooperação e continuidade nomeada (executado)

Reutilizado Kanban nativo: tarefa t_9e85d5cc, chave CD-EASYPANEL-ONE-CLOCK-20261205-HERMES-VPS, run #74, 217s, terminal; resultado substantivo PARTIAL. Não criar outra tarefa para repetir esse PASS. A consulta existente é hermes kanban show t_9e85d5cc. O resultado não prova binding autenticado.

Reutilizados os adaptadores já instalados /opt/hermes/CentralDark-Core/scripts/hermes/verified-checkpoint.py (blob eb639cff05917321434c54568c1f6d0ff122932f) e centraldark-entry.py (17910484e5f695c8d76c9054d4496803c5e6d381). Checkpoint ONE_CLOCK_EASYPANEL_MCP persistido em /opt/data/.hermes/centraldark/verified-execution/ONE_CLOCK_EASYPANEL_MCP. LAST_PASS=PERSISTENT_SOURCE_READBACK, log 2f639e18ade0, receipt 4987190bc77e6aa0e509476d5e204d6d2f2250c9d867120e700db3c23c9112df. Verify/status/resume em processos separados confirmaram o mesmo hash. [Recibo](https://github.com/ServerVpss/CentralDark/pull/1977#issuecomment-7445171693). Não provar retomada após restart ou entre contas por essa medição.

### R4 — Replay verificável, sem modificar estado vivo (3/3)

Primeira tentativa interrompida por REPLAY_CONSUMER_DRIFT: loader instalado blob 44f831bb12aeb2620fd673bdd9655a8ba192c242, main b287cfe26ed6109079ba8c74906fe9d73c15ad2e. Materializados apenas loader e helper canônicos em diretório temporário, helper 376ce245d62ae5abfd533704a429e381aca98890, conferidos contra a fonte fixada. O owner de checkpoints pode reparar ponteiro ao ler; por isso a receita copia journal e current.json para bancada privada temporária e verifica os bytes originais antes/depois, sem expor o conteúdo do journal. Sem substituir o loader instalado.

Receita executável no [registro de claims existente](../../../docs/ARQUITETURA/CENTRALDARK-TRIGGER-FABRIC/PROVEN-CLAIMS.lock.json), chave HERMES_NAMED_CHECKPOINT_READBACK, fingerprint c0d76faa64645253fc27a8c848eab15949e3b6926973a0c0a807833762d78483. O estado SEALED_PROVEN refere-se estritamente à recuperação do checkpoint testado com o consumidor canônico isolado; a ativação automática pelo consumidor instalado permanece PENDENTE. Não usar fingerprint antigo se o receipt, owner, loader, helper ou alvo mudar.

| Contraprova real na VPS | Resultado |
|---|---|
| Fingerprint e receipt corretos | exit 0 REUSE_CRYSTAL, execution_pass=true, proof_pass=true |
| Fingerprint incompatível | exit 7 REVALIDATE, executed=false |
| Receipt incompatível | exit 7 DELTA_NEW, expected_effect_match=false |

Para reutilizar, materializar os dois blobs canônicos no mesmo diretório temporário e conferir seus hashes, medir os seis materiais do fingerprint no alvo, usar a registry do mesmo HEAD e chamar o replay-run existente com --repo apontando para o Core válido, --registry para o arquivo verificado, --claim HERMES_NAMED_CHECKPOINT_READBACK, --owner scripts/hermes/verified-checkpoint.py, --dependency-fingerprint medido, --binding EXPECTED_RECEIPT=<hash verificado> e --timeout 25. Não passar --allow-mutation. Os comandos e as contraprovas exatas estão na entrada do registro; não reimplementar outro executor. O teste usou registry temporária com a mesma entrada e o CLI real. Esta receita é leitura de snapshot; não automatiza reparo ou evolução do checkpoint.

### R5 — Handoff de autenticação (público aprovado; serviço pendente)

Iniciar consentimento pelo cliente MCP legítimo, abrir a tela oficial de autorização e permitir ao humano confirmar os escopos solicitados. O usuário autorizou admin mcp. Readback real: mcp_account_info({}) -> ok=true, role=admin, oauth_scope=admin mcp, admin_authorized=true. Depois, mcp_admin_call({tool:"hermes_delegar_tarefa",input:{acao:"status"},confirmAdmin:""}) retornou HERMES_NATIVE_URL_REQUIRED, effectVerified=false. Preservar a distinção: autorização OAuth da sessão não é credencial de serviço. Não copiar segredo de outro runtime, registrar valores de credenciais, ampliar escopos ou contornar recusa. Binding CENTRALDARK_HERMES_API_URL e credencial de serviço no owner administrativo legítimo; nenhuma alteração de configuração nesta rodada. [Recibo](https://github.com/ServerVpss/CentralDark/pull/1977#issuecomment-7445254839). Validar GET /v1/capabilities autenticado e efeito de delegação após promoção autorizada pelo owner, não pelo candidato ainda aberto. Promoção main-pinned existente e ausência de autorização de merge continuam limites.

### R6 — Observabilidade aplicada ao comportamento do agente (intenção; implementação pendente)

A intenção humana é tornar visíveis no chat do Harness as chamadas reais, início/fim, resultado, erro, duração, prova, bloqueio e próximo cursor, para depurar código e comportamento operacional. Reaproveitar dispatcher, logs, ledger de notificações, History Rendezvous, sino e eventos do motor já existentes. Não tratar resumo de contexto ou código exibido como prova de execução; não reproduzir raciocínio privado nem payloads com segredos. Classificar e deduplicar eventos observáveis com correlation_id, mission_id, tool, fase, status e referências de prova; autenticação e acesso de cada consumidor devem ser medidos. Não criar novo brain/MCP/relógio/ledger por esta nota.

**Fio integral preservado:** concluir binding interno autenticado, reconciliar as 20 ligações do relógio, integrar MCP nativo do EasyPanel no provider existente, vigilância independente cruzada de heartbeat/infra e entrega de eventos ao sino, depois provar observabilidade no Harness e recuperação entre sessões. Halo/Casa permanecem em seus próprios escopos e rastros. LAST_PASS=REPLAY_SNAPSHOT_3_OF_3; NEXT_CURSOR=AUTHORIZED_HERMES_SERVICE_BINDING; FIXED_POINT=OPEN.
<!-- /CENTRALDARK_ONE_CLOCK_HERMES_RECIPES_20261205 -->

<!-- CENTRALDARK_ONE_CLOCK_LOGICAL_PHYSICAL_READBACK_20261205 -->
### R7 — Contraprova lógica/física do relógio e observabilidade de resultado

Continuidade de 05/12/2026, sobre main 6587c2bcbd88e02c62eef446738ca69ba46c810a. BOOT b24bdd8846cd; LEIA b459afd3b579. Predecessor [receitas preservadas](https://github.com/ServerVpss/CentralDark/pull/1977#issuecomment-7445542551).

- OAuth público: nova leitura real confirmou role=admin, oauth_scope=admin mcp, admin_authorized=true. Consulta somente leitura ao adaptador devolveu HERMES_NATIVE_URL_REQUIRED, effectVerified=false. Não é novo pedido de consentimento. Vínculo de serviço continua pendente.
- Divergência do replay instalado preservada: loader 44f831bb12aeb2620fd673bdd9655a8ba192c242 vs main b287cfe26ed6109079ba8c74906fe9d73c15ad2e. A prévia autorizada admin_ssh_microdeploy(mode=dry_run, owner=hermes, file=scripts/trigger-fabric/centraldark_full_trigger_boot.py, sourceSha=6587c2bcbd88e02c62eef446738ca69ba46c810a) retornou INVALID_CAUSAL_FILESET_OR_SOURCE_SHA; o perfil Hermes do owner existente não inclui esse caminho. Não forçar apply, não copiar arquivo no runtime por outra rota, não declarar deploy. A promoção requer reconciliação legítima do fileset/owner Docker.
- Exemplo real de observabilidade: resposta do dispatcher admin_ssh_microdeploy, correlation_id e6affbe6-d133-443e-9d83-f8b85963e087: envelope tool-call.v1 state=SUCCESS e action_is_proof=false, resultado interno ok=false/status=INVALID_CAUSAL_FILESET_OR_SOURCE_SHA. O sucesso do transporte/chamada é distinto do resultado operacional. No Harness, mostrar ambos e classificar a tarefa pelo resultado/efeito, nunca pelo envelope verde isolado.

**Contraprova na Contabo, sem dispatch:** reutilizado checkout persistente; árvore rastreada limpa antes/depois; materializado em diretório temporário somente o componente de 74 workflows lógicos, registro, dispatcher e radar. Cada blob comparado ao tree Git do HEAD fixado; nenhum arquivo de produção alterado. Blobs: registro e712e5ecffeb92482e5a54733b264b362656f5fe, dispatcher 1e967f095ed781a9a10e9835505bf3b2a999cd2d, radar 79731044e55938ee6f9ccd8955fcde68e4cd979d.

| Verificação | Resultado observado |
|---|---|
| Contrato lógico do dispatcher | exit 0, 74 workflows, 7 famílias, 20 bindings, 20 capacidades; clock_scheduler_active=false |
| Equivalência física raiz/Core | 0/20: 19 ausentes na raiz; 1 definição divergente |
| Plano 23 3 * * * | exit 0, WORKFLOW_DEDUPE_RADAR; GITHUB_WORKFLOW_DISPATCH + VPS_LOCAL_COMMAND |
| Self-test radar | exit 0, WORKFLOW_DEDUPE_SELF_TEST=PASS |
| Radar sobre snapshot completo, sem baseline Git | exit 5, 16 violações de cânone visual, 0 jobs duplicados exatos, JSON e Markdown gerados |
| Fonte rastreada e ausência de ativação | PASS, nenhum dispatch, job ou serviço alterado |

**Receita executada** (diretório temporário privado com os 74 blobs lógicos e os três owners verificados contra o commit acima; executar da raiz desse snapshot, não da raiz de produção):

~~~sh
set -eu
node scripts/trigger-fabric/workflow-family-dispatcher.mjs --verify
node scripts/trigger-fabric/workflow-family-dispatcher.mjs --plan --cron '23 3 * * *'
python3 scripts/ci/workflow_dedupe_radar.py --self-test
python3 scripts/ci/workflow_dedupe_radar.py --root . --json-out ./report.json --markdown-out ./report.md --fail-on-visual-canon
~~~

O último comando retornou 5 nesta bancada sem baseline; não mascarar esse exit nem atribuir as 16 violações automaticamente ao diff do PR. Não executar --dispatch, não criar scheduler extra. A rotina workflow_clock_tick exige equivalência física antes do router, portanto o braço local declarado não demonstra funcionamento automático nem autoriza contornar esse gate. Reconciliar o contrato de elegibilidade por braço no owner existente antes de qualquer ativação.

**COSTURA preservada:** raiz .github/workflows/dependabot-auto-merge.yml blob 4d251c953fa2bf8aa02850f0845b3dbf96a2f39f reutiliza o owner com COSTURA_RECONCILIATION_ONLY=1; histórico CentralDark-Core/.github/workflows/dependabot-auto-merge.yml blob cff3b1abbb8984cc8e83d8f19a76dbb0efc1b5be tem outras permissões e promoção. A divergência é intencional conforme [Skill existente](../../../.agents/skills/git-conflict-resolve-house-standard/SKILL.md). Não substituir a entrada raiz por histórico, não copiar 19 workflows cegamente (eventos, paths, permissões e efeito exigem reconciliação), não ativar auto-merge. O contrato lógico PASS não demonstra a publicação física.

LAST_PASS=LOGICAL_WORKFLOW_CONTRACT_AND_RADAR_SELF_TEST; NEXT_CURSOR=AUTHORIZED_HERMES_SERVICE_BINDING_AND_PHYSICAL_ARM_RECONCILIATION; FIXED_POINT=OPEN. Preservados checkpoint, OAuth e PR #2237 aberto. Nenhum deploy, merge, reinício, credencial ou workflow publicado por este delta.
<!-- /CENTRALDARK_ONE_CLOCK_LOGICAL_PHYSICAL_READBACK_20261205 -->
