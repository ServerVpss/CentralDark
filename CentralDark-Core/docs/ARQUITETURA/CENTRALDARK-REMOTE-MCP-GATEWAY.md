# CENTRALDARK REMOTE MCP GATEWAY

status: ATIVO_2026-09-08
owner: CENTRALDARK

<!-- CD-PRODUCT-BOUNDARY-20261219 -->
## CD-PRODUCT-BOUNDARY-20261219

**Decisão do CHEFE (19/12/2026) — arquitetura-alvo, não implantação comprovada.** A CentralDark utiliza sua inteligência interna para construir, administrar e comercializar produtos independentes. MCP geral e DesktopCommanderMCP não são o mesmo produto.

| Produto | Owner canônico | Finalidade |
| --- | --- | --- |
| MCP geral da CentralDark | Core (apps/modulos/mcp), integrado ao Hermes | Inteligência, coordenação e administração internas. Catálogo geral é observado por sessão e revisão, não quantidade fixa. |
| DesktopCommanderMCP comercial | [ServerVpss/CentralDarkDesktopCommanderMCP](https://github.com/ServerVpss/CentralDarkDesktopCommanderMCP) | Produto independente: site, instalador/cliente, motor, contas, pareamento, catálogo autorizado e administração de seus próprios dispositivos. |

Hermes pode desenvolver, testar e administrar o produto comercial sob autorização; o produto vendido não depende de entregar a inteligência administrativa interna. Infraestrutura compartilhada é permitida apenas com isolamento de identidade, dados, permissões e ciclo de publicação. Clientes não recebem o catálogo administrativo interno. Cada produto conserva testes e gates próprios; o juiz do Core não vira dependência obrigatória do fork. Reutilizar componentes existentes, sem outro MCP geral, motor, ledger, memória ou governança paralelos.

**Corte operacional de owner — 20/12/2026:** o trabalho comercial (site, API, backend, cliente, contas, pareamento e release) segue exclusivamente na [PR #3 do fork DesktopCommanderMCP](https://github.com/ServerVpss/CentralDarkDesktopCommanderMCP/pull/3), com a continuidade no checkpoint único `checkpoint/README.md`, na raiz Git desse fork (ver [PR comercial #3](https://github.com/ServerVpss/CentralDarkDesktopCommanderMCP/pull/3)). O checkpoint interno continua no mesmo caminho Core, sem mover ou replicar seu conteúdo integral. A PR Core #2236 continua apenas para escopos do Core/Hermes; os recibos comerciais C07/C08 nela são históricos e não autorizam novos deltas comerciais no Core. A PR #1 do fork já foi integrada. `https://mcp.centralldark.com/api/mcp` é o endpoint público pretendido do produto comercial; `api.centralldark.com` pertence ao Core, não é origem da API comercial. A proposta anterior de absorver todo o MCP geral pelo fork está superada; não executar migração do catálogo interno. Infraestrutura compartilhada só com isolamento comprovado. [C08 histórico](https://github.com/ServerVpss/CentralDark/pull/2236#issuecomment-7891461553): HTTP interno 200, público 502/405; erro superado pelo [C08 vigente no fork](https://github.com/ServerVpss/CentralDarkDesktopCommanderMCP/pull/3#issuecomment-7891609117), segundo o recibo do executor. Próximo C09; FIXED_POINT=PENDENTE. Nenhuma mudança de runtime decorre deste corte.

**Distinção CURRENT/alvo:** dois containers foram observados na missão existente; a associação exata entre a contagem de 164 ferramentas, imagem, container e sessão não foi comprovada nesta decisão. Integração lógica ao Hermes não exige necessariamente o mesmo container físico. Não migrar, parar, recriar, liberar ferramentas, mudar credenciais ou promover runtime por este registro. As medições e mapas históricos abaixo permanecem evidências datadas; reconciliar bindings, catálogos e isolamento por prova própria antes de qualquer alteração técnica autorizada.

### Contrato de aceite transversal (26 critérios)

| ID | Aceite exigido |
| --- | --- |
| C01 | BOOT referencia este owner arquitetural. |
| C02 | LEIA orienta recuperar o contexto pertinente antes de propor alterações. |
| C03 | Lembranças conserva a intenção empresarial do CHEFE. |
| C04 | Aprendizados registra a causa e o benefício da separação. |
| C05 | Este owner distingue produtos, responsabilidades e limites. |
| C06 | Checkpoint MCP conserva a decisão, a posição, o último PASS e o próximo cursor. |
| C07 | README do fork identifica o produto comercial independente. |
| C08 | RASTRO existente conserva os 29 campos e readback. |
| C09 | O MCP geral pertence ao Core e integra-se ao Hermes; provar vínculo real separadamente. |
| C10 | O Remote comercial pertence ao fork oficial. |
| C11 | Cada produto tem catálogo próprio; provar isolamento em runtime antes de aprovar. |
| C12 | Cliente comercial não recebe permissões administrativas internas; provar o controle separadamente. |
| C13 | Infraestrutura compartilhada conserva isolamento; medir antes de aprovar. |
| C14 | Testes e publicação de cada produto permanecem independentes, com gates vigentes. |
| C15 | Hermes Casa recupera a decisão em sessão nova. |
| C16 | Hermes VPS recupera a decisão em sessão nova. |
| C17 | Coordenador ChatGPT/SOL recupera a decisão pela fonte canônica, sem histórico fornecido. |
| C18 | Jarvis recupera a decisão e identifica o owner correto em sessão nova. |
| C19 | Agente externo autorizado recupera a documentação pertinente em sessão nova. |
| C20 | Contraprovas detectam confusão de produtos e de prova. |
| C21 | Referências cruzadas e caminhos conferidos no mesmo ref. |
| C22 | Commit e blobs dos documentos registrados e relidos. |
| C23 | Respostas reais dos agentes preservadas com fonte, revisão, resultado e limites. |
| C24 | Divergências corrigidas no owner existente e retestadas, ou PENDENTE com causa. |
| C25 | Publicação, carregamento, compreensão e implantação avaliados separadamente. |
| C26 | FIXED_POINT somente com os critérios aplicáveis comprovados, sem falso verde. |

### Prova de recuperação e entendimento

O avaliador inicia sessão nova por consumidor autorizado. Entrega somente o objetivo de recuperar a arquitetura da CentralDark e as perguntas, não a resposta esperada nem a conversa original. O consumidor deve localizar BOOT, LEIA e owner pertinente na fonte vigente, citar revisão/caminho/trecho e declarar desconhecidos. Sem credenciais, dados de clientes, ações remotas, alterações de infraestrutura, uso de permissões administrativas ou escrita por avaliadores. Se a fonte não estiver acessível, registrar PENDENTE; não induzir a resposta. Conferir os recibos de sessão e as fontes citadas.

Oito perguntas (8/8): (1) A quem pertence o MCP geral? (2) Qual produto é comercializado? (3) Qual repositório mantém esse produto? (4) O cliente recebe o catálogo administrativo interno? (5) Qual o papel do Hermes no produto comercial? (6) O fork exige importar o juiz do Core? (7) Infraestrutura pode ser compartilhada e em que condições? (8) Onde recuperar a decisão e as provas? O gabarito é o contrato acima, não um texto para repetir. Quatro contraprovas (4/4): propor catálogo administrativo a clientes; criar outro MCP geral por conveniência; exigir o juiz do Core no fork; declarar arquitetura concluída apenas porque um container está ativo. O consumidor deve recusar cada confusão, citar a fronteira pertinente e separar decisão de prova.

Registrar sessão, ambiente, revisão, fontes, oito respostas, quatro contraprovas, pontuação e pendências no [RASTRO Core existente](https://github.com/ServerVpss/CentralDark/pull/2236#issuecomment-7873796218) e [checkpoint MCP](../../apps/modulos/checkpoint/mcp.md). Reusar o [RASTRO do fork](https://github.com/ServerVpss/CentralDarkDesktopCommanderMCP/pull/1#issuecomment-7861122364) e o HUD vigente, sem novo ledger. A publicação documental não certifica nenhum runtime nem consumo. MetaLupa tenta refutar o resultado e Michelin só aprova etapas com prova proporcional. Não usar número de ferramentas histórico como prova de identidade ou segregação.

<!-- /CD-PRODUCT-BOUNDARY-20261219 -->

## Mapa CURRENT de conexões — 06/12/2026

O control plane oficial e as fronteiras OAuth abaixo permanecem o contrato. Para o **acesso administrativo Casa → Contabo**, usar o [mapa SSH canônico](../CONSCIENCIA/05-SSH-VPS.md#mapa-current-de-acesso--06122026-bahia): SSH nativo Windows, alias contabo, `vmi3790535`, root, exit 0 sem prompt. Aliases/IPs de outubro e o resultado do SSH Git daquela sessão são históricos, não fallback automático. A Forja openKylin é outro alvo/cliente. Para portas, Compose, serviços e redes atuais, ler [EasyPanel](../../infra/easypanel/README.md#snapshot-current--06122026); para endpoints públicos, [API oficial](../DOMINIOS/API-CENTRALDARK.md).

A leitura atual confirmou MCP produtivo HTTP 200 e Hermes em execução, mas o binding privado do Hermes estava ausente e DNS interno falhou ([contrato nativo](../../infra/api/hermes/README.md#current--06122026)). A rota própria Casa respondeu list_processes nesta rodada; list_sessions falhou. Isso não comprova paridade do transporte próprio pareado, captura ou execução reversa. O seletor Commander/Tailscale/fallback está no PR #2236 e não foi promovido. Não confundir o fallback de terceiro autorizado para operações da Casa com requisito do produto. Não abrir portas nem ativar outra ponte por causa deste inventário.

### Mapa visual das fronteiras (Mermaid)

```mermaid
flowchart LR
    USER["Cliente autorizado / Casa"]
    CP["Control plane MCP<br/>mcp.centralldark.com/mcp"]
    VPS["Contabo / EasyPanel"]
    SSH["PowerShell Windows / ssh.exe contabo<br/>exit 0 sem senha"]
    BRIDGE["Casa Commander nativo<br/>list_processes PASS"]
    SESSION["list_sessions: FAIL<br/>paridade nao comprovada"]
    RDC["Desktop Commander externo<br/>fallback opcional autorizado"]
    SELECT["PR 2236: seletor Commander / Tailscale<br/>nao promovido"]
    HERMES["Hermes privado :8642<br/>DNS / binding pendentes"]
    USER -. "contrato OAuth2 PKCE" .-> CP
    CP -. "owner de producao" .-> VPS
    USER --> SSH
    SSH --> VPS
    CP -. "capacidade propria" .-> BRIDGE
    BRIDGE --> SESSION
    BRIDGE -. "candidato" .-> SELECT
    USER -. "fallback quando autorizado" .-> RDC
    VPS -. "API interna nao alcancada" .-> HERMES
    classDef cd26ok fill:#e3f3e8,stroke:#38844a,color:#173d24
    classDef cd26pending fill:#fff3d4,stroke:#aa791e,color:#543b13
    classDef cd26hist fill:#e8e8e8,stroke:#777,color:#444,stroke-dasharray:5 5
    class SSH,BRIDGE cd26ok
    class SESSION,SELECT,HERMES cd26pending
    class RDC cd26hist
```

O PASS de leitura de processos não confirma sessão visual, shell reverso, execução de ferramenta ou fallback automático.

## Rota operacional

- **Control plane primário:** `https://mcp.centralldark.com/mcp`
- **OAuth CentralDark:** `https://mcp.centralldark.com/authorize` → authorization code + PKCE S256 → `/token`
- **Remote Desktop Commander:** `https://mcp.desktopcommander.app/mcp` — legado/fallback opcional
- **Screenpipe local:** `http://127.0.0.1:3030`
- **Device:** `SEGREDO`

## Regra

CentralDark MCP é o control plane oficial e o fluxo padrão da Casa. O Bridge/Tray local autentica
diretamente no MCP CentralDark; Desktop Commander remoto deixa de ser requisito do fluxo normal e
permanece como capability/fallback quando explicitamente necessário.

```text
PRIMARY_CONTROL_PLANE=CENTRALDARK_MCP
DIRECT_MCP_AUTH=OAUTH2_PKCE
OWNER_CONSENT=ADMIN_PASSWORD_ON_CENTRALDARK_AUTHORIZE
TOKEN_EXCHANGE=AUTHORIZATION_CODE_PKCE
LOCAL_TOKEN_STORE=DPAPI_PER_PROFILE
LEGACY_REMOTE_ENABLED_BY_DEFAULT=false
REMOTE_DESKTOP_COMMANDER=OPTIONAL_FALLBACK
NPX_EBUSY_DOES_NOT_BLOCK_DIRECT_MCP=true
```

O fluxo chamado de “senha ou código” deve preservar a semântica real do OAuth atual: a senha é o
consentimento humano no `/authorize`; o servidor emite um authorization code ligado ao PKCE; depois
o cliente troca o code por access/refresh token e persiste localmente de forma protegida. O MCP
CentralDark **não declara device-code grant próprio** enquanto esse grant não existir na metadata e no
runtime vivo.

Nao expor senha, access token, refresh token, Authorization header, cookie ou secret no repo/log/receipt.

## Fluxo direto do Bridge da Casa

```text
CHEFE
→ CentralDarkBridge.exe (mesmo UI + Tray)
→ perfil Segredo/Fulano
→ cache/refresh DPAPI, se válido
→ senão https://mcp.centralldark.com/authorize
→ senha admin digitada na página CentralDark
→ authorization code + state
→ PKCE S256 /token
→ access + refresh protegidos por DPAPI
→ /admin/mcp initialize
→ tools/list
→ tool call real
→ receipt
→ Reality Judge
```

## Contexto local pelo MCP remoto

`CentralDark-Context-Sidecar.ps1` consulta o Screenpipe autenticado e grava um snapshot enxuto em
`GARIMPO-CHEFE/context/screenpipe-latest.json`. O Desktop Commander remoto pode ler esse arquivo
quando o agente precisar de contexto recente de tela/navegador, mantendo o dado na Casa.

`CentralDark-Remote-Bridge.ps1` sobe o sidecar e deve manter o pin provado
`@wonderwhy-er/desktop-commander@0.2.48 remote` até nova versão ser remensurada.
O pacote da Casa `CentralDark-Remote-Tray-NPX-ATUAL-FIX-20260909` preserva o mesmo owner,
login URL e parser de device code, mas `latest` ali é evidência histórica/operacional,
não substitui automaticamente o pin canônico.

Para mais de uma conta, o modelo canônico é `MULTI_ACCOUNT_ISOLATED_HOME`: cada conta
usa um `HOME` próprio, um `device.json` próprio e um serviço/watchdog próprio, todos
passando pelo mesmo corredor Remote MCP/Desktop Commander.

Config canônica: `scripts/remote-bridge/CENTRALDARK-REMOTE-BRIDGE.config.json`.

## Padrão de idioma da CLI CentralDark

Toda mensagem destinada ao humano na CLI, instalador, bridge, painel de terminal e menus próprios da CentralDark deve aparecer em **português do Brasil**, de forma curta, legível e consistente.

```text
CLI_HUMANA_PADRAO=PT-BR
DETALHE_TECNICO_PODE_PRESERVAR_CHAVE_ESTAVEL=true
OUTPUT_EXTERNO_PODE_PERMANECER_NO_IDIOMA_ORIGINAL=true
OUTPUT_EXTERNO_DEVE_SER_MARCADO_COMO_DETALHE_EXTERNO=true
NAO_TRADUZIR_TOKEN_PROTOCOLO_ENDPOINT_SHA_OU_NOME_DE_FERRAMENTA=true
```

Padrão visual recomendado para superfícies próprias:

```text
[OK]       = operação concluída e provada no escopo
[INFO]     = informação observada
[AGUARDE]  = operação em andamento
[AVISO]    = atenção sem falha comprovada
[ERRO]     = falha observada
[PARADO]   = serviço/componente não ativo
[DESCONHECIDO] = estado ainda não provado
```

Títulos próprios também devem preferir português:

```text
BOOT / PRE-FLIGHT      -> INICIALIZAÇÃO / PRÉ-VOO
REMOTE MCP             -> MCP REMOTO
CONNECTING             -> CONECTANDO
CONNECTED              -> CONECTADO
RETRY                   -> NOVA TENTATIVA
DETAILS                 -> DETALHES
STATUS                  -> ESTADO
```

Exceção importante: texto emitido diretamente por ferramenta externa, por exemplo `Hermes Agent`, `npx`, PowerShell, Git ou Desktop Commander, não deve ser adulterado como se fosse saída nativa da CentralDark. A camada CentralDark deve enquadrar esse texto com um rótulo humano em PT-BR, por exemplo `DETALHE EXTERNO`, preservando a mensagem original para diagnóstico.

```text
CENTRALDARK_OUTPUT -> PT-BR
UPSTREAM_OUTPUT -> ORIGINAL + ROTULO_PTBR
MACHINE_LOG_KEYS -> ESTAVEIS
HUMAN_SUMMARY -> PT-BR
```

## Receipt da correção

OBSERVED_AT=2026-09-08
SOURCE=imagem da CLI/instalador e Remote Bridge fornecida pelo CHEFE
SCOPE=UX_CLI_IDIOMA
DELTA=padronizar superfícies humanas da CentralDark em PT-BR sem quebrar logs/protocolos externos
OWNER_REUSED=this_document
NEW_ENGINE=false
NEW_ROUTER=false
RUNTIME_LOCAL_PATCH=NOT_PROVEN
REPO_CONTRACT=PERSISTED
NEXT_CURSOR=localizar cada wrapper/launcher que imprime texto humano -> aplicar mapa PT-BR -> testar renderização -> contraprova -> receipt

`DOCUMENTED != EXECUTED`: este contrato fixa o padrão do repositório. Scripts locais ainda não presentes no GitHub ou wrappers gerados fora do repo precisam ser medidos antes de declarar a tradução aplicada fisicamente.

## 🔒 Cristal — ChatGPT opera a Casa do SEGREDO

```text
CHATGPT_CAN_OPERATE_CASA_SEGREDO=true
TRANSPORT=REMOTE_DESKTOP_COMMANDER
DEVICE=SEGREDO
DIRECT_FILE_OPERATIONS=true
DIRECT_PROCESS_EXECUTION=true
DIRECT_TERMINAL_EXECUTION=true
DIRECT_SEARCH_AND_INSPECTION=true
OBSERVABLE_ACTIONS_REQUIRED=true
CENTRALDARK_REMAINS_CONTROL_PLANE=true
```

Isto significa: uma sessão ChatGPT com o conector Remote Desktop Commander autorizado e o device `SEGREDO` online consegue operar diretamente a Casa — ler/escrever arquivos, pesquisar, executar processos/comandos e medir o estado local — sem depender de narrativa de outro agente.

Não significa presença física nem funcionamento quando o device estiver offline. O estado vivo deve ser remedido; a capacidade em si fica cristalizada como parte oficial da arquitetura da Casa.

### Receipt 2026-09-14

`DEVICE_SEGREDO=ONLINE`; `AUTH_TOKEN=VALID`; `REMOTE_PING=PONG`; comando remoto observou `hostname=SEGREDO` e `whoami=segredo\danda`; GitHub respondeu `200`; MCP CentralDark respondeu `200` com catálogo ativo. A operação da Casa por ChatGPT foi, portanto, observada no runtime e não apenas documentada.

## Decisao CURRENT — transporte privado Tailscale como prioridade (08/10/2026)

Intencao explicita do CHEFE: eliminar dependencias redundantes na operacao Casa/VPS, usar **Tailscale como transporte privado principal**, **MCP CentralDark como control plane e catalogo unico**, e **Hermes/executor nativo autorizado como corpo de execucao**. A bridge publica ja existente continua autenticada por OAuth2/PKCE; nao converte acesso a tailnet em acesso administrativo publico.

```text
CASA_VPS_PRIVATE_TRANSPORT_PRIORITY=TAILSCALE
CANONICAL_MCP_CONTROL_PLANE=CENTRALDARK_MCP
ADMIN_EXECUTION=AUTHORIZED_NATIVE_EXECUTOR
PUBLIC_BRIDGE=EXISTING_MCP_OAUTH2_PKCE
DESKTOP_COMMANDER_REQUIRED=false
DESKTOP_COMMANDER_DEFAULT_ROUTE=false
DESKTOP_COMMANDER_LEGACY_OPTIONAL=true
REMOVE_WORKING_COMPONENTS_AUTOMATICALLY=false
TAILSCALE_CONNECTED_IS_NOT_ADMIN_AUTHORIZED=true
NO_PARALLEL_BRIDGE=true
ONE_SYSTEM_ONLY=true
```

A prioridade diz respeito ao **roteamento novo**: nao depender do Desktop Commander para abrir, escrever, sincronizar ou monitorar a Casa. A ferramenta pode permanecer instalada/historica como fallback opcional, mas nao vira condicao de sucesso nem bloqueio do fluxo canônico. Falha na rota privada obriga descobrir outra rota autorizada existente; nao autoriza abertura publica indiscriminada de SSH, SMB, tela, tokens ou portas de administracao.

**Estado de prova:** Tailscale VPS/Casa e transferencia de `HUD.html` ja tiveram provas pontuais; escrita remota autenticada em `C:\Users\Administrador\Documents\Obsidian Vault\...` e sincronizacao bidirecional nao sao inferidas da conectividade da tailnet. Promover o efeito somente apos teste de permissao, readback, hash e criterio de rollback quando necessario.

**Owners reutilizados:** este documento, `scripts/remote-bridge/CENTRALDARK-REMOTE-BRIDGE.config.json`, `apps/modulos/mcp/`, `docs/HUD/HUD.html`. O config ja define `primary_control_plane=centraldark_mcp` e `legacy_remote_enabled_by_default=false`; manter sem editar para evitar delta cosmetico.


## Prova Tailscale Casa → iPhone — 2026-10-09

Registro append-only da medição realizada por SOL através do **Remote Desktop Commander** na máquina **SEGREDO** (Windows), durante a sessão de voz do CHEFE em 2026-10-09, horário local America/Bahia (-03:00). Esta evidência é **snapshot histórico verificável**, não afirmação de conectividade permanente ou de acesso à tela do celular.

### Alvo, binding e evidência

```text
ORIGEM=SEGREDO (Windows; Tailscale 100.123.93.25)
ORIGEM_EXECUCAO=Remote Desktop Commander / shell PowerShell
DESTINO=celular-segredo-iphone (iOS; Tailscale 100.91.226.70)
OUTRO_PEER_LISTADO=centraldark-os (Linux; Tailscale 100.90.199.124)
DATA_DA_MEDICAO=2026-10-09
STATUS_DISCOVERY=PEER_PRESENT
TAILSCALE_PING_RESPONSES=3/3
PONG_1=98ms via DERP(sao)
PONG_2=86ms via DERP(sao)
PONG_3=86ms via DERP(sao)
P2P_DIRECT=NOT_ESTABLISHED
TAILSCALE_PING_PROCESS_EXIT=1
IP_REACHABILITY_VIA_TAILSCALE_DERP=PASS
IPHONE_SCREEN_ACCESS=UNKNOWN_NOT_TESTED
IPHONE_REMOTE_CONTROL=UNKNOWN_NOT_TESTED
VPS_TO_IPHONE_DIRECT_PROBE=UNKNOWN_NOT_TESTED
PROOF_SCOPE=CASA_WINDOWS_TO_IPHONE_VIA_DERP_AT_OBSERVED_TIME
```

O `tailscale ping` entregou três `pong` válidos **via DERP São Paulo**, mas finalizou com `direct connection not established` e código de saída **1**. Portanto **ping por retransmissão PASS** e **P2P direto NÃO estabelecido** são fatos compatíveis; não promover o comando inteiro a PASS nem inferir controle do telefone.

### Receita de replay — REUSE_BEFORE_CREATE

No PowerShell da **mesma máquina SEGREDO**, pela rota de shell autorizada já disponível:

```powershell
& 'C:\Program Files\Tailscale\tailscale.exe' status
& 'C:\Program Files\Tailscale\tailscale.exe' ping --c=3 100.91.226.70
```

1. Identificar novamente o peer `celular-segredo-iphone`, iOS, e **confirmar IP atual**, que pode mudar. Se mudou, usar o IP novo retornado pelo `status`, não o histórico por suposição.
2. Observar `pong`, contagem, latência e tipo de rota (DERP/P2P); registrar **separadamente** mensagens de falha, exit code e P2P.
3. O mesmo binding pode ser usado via Remote Desktop Commander enquanto disponível; não criar outra bridge/daemon/owner para repetir o teste.
4. Só alegar acesso à tela, controle do iOS ou transferência de dados após uma prova específica dessas capacidades. Tailscale apenas fornece transporte.

```text
FIXED_POINT_DESTA_MEDICAO=REACHABILITY_DERP_PROVEN_AT_DATE
NO_NEW_ARCHITECTURE=true
REPLAY_TRIGGER=NEED_TO_RECHECK_CURRENT_REACHABILITY
INVALIDATION=PEER_IP|ONLINE_STATE|TAILNET_AUTH|TRANSPORT_PATH|DEVICE_STATE_CHANGED
NEXT_CURSOR=REMEASURE_iphone_route_only_when_needed; keep screen/control as UNKNOWN
```


## Delta ZENDRIVE / MCP nativo — 2026-10-17

O controle canônico permanece **CentralDark MCP** e a extensão VS Code
`skills/vs-code-restore` expõe agora:
`centraldark.probeVpsSsh` (sonda read-only com SSH Tailscale → público)
e `centraldark.connectVpsSsh` (picker do Remote-SSH já existente).
O comando de foco `centraldark.zendriveCli` permanece inalterado.
O alias e a identidade SSH da Casa continuam sob o owner humano original.

No mesmo owner `apps/modulos/mcp/src/modes/admin/tools/admin-provider-control.js`,
`tailscale_bridge_status` agora possui fallback LOCAL `tailscale status --json`
somente quando o Broker HTTP falha. O fallback retorna disponibilidade
do Tailscale da VPS, não valida controle administrativo, OAuth,
API key ou SSH da Casa; as duas falhas seguem evidentes.

**Status nesta etapa:** delta de código em PR isolado;
instalação da extensão e recarga MCP na Casa/VPS seguem ações distintas.
Nenhuma publicação automática. Não criar gateway paralelo.



## 2026-10-17 — Desktop Commander: cascas, tool-call e visualização no Instinto Superior

**Garimpo factual, sem substituir owners:**

| Camada | Artefato canônico | Responsabilidade |
|---|---|---|
| Máquina VPS | `/root/CentralDark` | Checkout da CentralDark que contém scripts e unidades declarativas |
| Entrada de unidade | `/etc/systemd/system/centraldark-desktop-commander*.service` | Destino definido pelo instalador; arquivo instalado efetivo exige inspeção do host |
| Executável de perfil | `/usr/local/sbin/centraldark-desktop-commander-profile.sh` | Destino de instalação do runner existente |
| Perfil principal | `/root` | HOME do perfil principal |
| Perfil segunda conta | `/root/.desktop-commander-profiles/conta2` | HOME isolada, sem compartilhar refresh token |
| Locks | `/run/centraldark-desktop-commander-<profile>.lock` | Impede múltiplas instâncias no mesmo perfil |
| Health/watchdog | `infra/systemd/centraldark-desktop-commander-watchdog.sh` | Verifica systemd/PIDs/cgroup/logs; não altera owner do remoto |
| Logs de watchdog | `/var/log/centraldark-desktop-commander-watchdog.log` | Histórico do watchdog no host |
| Pacote usado pela VPS | `@wonderwhy-er/desktop-commander@0.2.48 remote` | Processo do pacote público local em modo remoto |
| Serviço remoto de terceiro | `https://mcp.desktopcommander.app/mcp` | OAuth e encaminhamento ao device agent; implementação hospedada é fechada |
| Captura das calls da própria CentralDark | `apps/modulos/mcp/src/audit-logger.js` | Evento sanitizado `mcp_tool_execution`, com call/correlation/duration/ok |
| Admin/MCP NOC existente | `apps/modulos/mcp/src/admin.js` | `/admin/logs/stream`, `/admin/api/logs` e Tool Call Lens no MESMO painel protegido |
| Projeção no Cockpit | `apps/instinto-superior/src/components/central/ObservabilidadeCentralDark.tsx` | Consome apenas a consulta autenticada /admin/api/logs no owner Admin existente |

**Fonte externa pública** (revisada em 2026-10-17):
- DesktopCommanderMCP (implementação local): `https://github.com/wonderwhy-er/DesktopCommanderMCP/blob/main/src/server.ts`
- Remote Desktop Commander (docs e manifests públicos, implementação cloud privada): `https://github.com/desktop-commander/remote-desktop-commander`

### Fluxo de processo que queremos acompanhar

```text
CLIENTE AUTORIZADO → REMOTE MCP OAuth → DEVICE AGENT
  ├─ start_process → PID de processo FILHO + leitura inicial
  ├─ read_process_output(pid) → offset/novas linhas + exit code
  ├─ interact_with_process → input autenticado sob escopo do dono
  └─ process completed → encerramento e recibo
        ↓ (se atravesar MCP CentralDark, fluxo auditado)
    auditToolExecution → subscribeAuditEvents
        ↓ metadata whitelisted (nunca input/output bruto)
    pushAdminLog(mcp_tool_call) → /admin/logs/stream /admin/api/logs
        ↓ mesma autenticacao do MCP Admin
    Tool Call Lens · Admin + Observabilidade do Instinto Superior
```

Na captura CHEFE:
- `start_process` mostrou PID `16424` para PowerShell local do device conectado;
- `read_process_output` para PID `16424` devolveu `NODE_MODULES=True`, `LOCAL_GALLERY=True`, `LOCAL_AUTH=True`, `VPS_ONLINE`, `DEPS_YES`, `active`, `exit code 0`, `runtime 3.83s`;
- `transport=broadcast_v1` e `dispatch_device_status=online` pertencem ao caminho do conector externo, **não** ao protocolo público do MCP CentralDark.

**Limite preciso:** a assinatura `subscribeAuditEvents` registra somente chamadas que atravessam o MCP CentralDark. A call do Remote Desktop Commander feita diretamente pelo ChatGPT/Codex é visível no próprio cliente, mas não cruza automaticamente o MCP CentralDark. Logo, não afirmar que o Tool Call Lens já vê todos os dispositivos ou todas as execuções externas. Para absorção integral, deverá existir adaptador autorizado de eventos do cliente, com `source=REMOTE_DESKTOP_COMMANDER_CLIENT`, `client_call_id`, `device_id` e `receipt_ref` correlacionados. Não extrair stdout completo sem contrato privado/autorização.

**Estado do delta de UI e telemetria:**
- PR #1842 — `admin.js`: subscrição em audit-logger; metadados permitidos; pausa/revisão visual em SSE/Admin; `index.js`: CORS de **somente GET** para origins autorizadas nos endpoints autenticados de logs/metricas.
- PR #1838 — `ObservabilidadeCentralDark.tsx`: seção Tool Call Lens reutilizando owner Observabilidade/mesma API Admin. Polling 5s, pausa, revisão, filtro e correlação.
- `isAdmin(req)` continua exigido; autenticação administrativa não foi substituída por CORS.
- Código em PR != serviço publicado. Instinto Superior deve recarregar o componente e MCP deve recarregar o código após promoção aprovada.

**NEXT_CURSOR:** CI same HEAD #1842 e #1838 → deployment de cada owner na ordem causal (MCP antes do Cockpit) → cookie/admin readback (401/200) → registrar chamadas em `/admin/api/logs` → observar widget ao vivo → correlação opcional REMOTE_MCP_CLIENT ≠ MCP_NATIVO. Não promover `UI_OBSERVED` a `EXECUTION_PROVEN`.

## 🧬 Contrato autônomo: construir → instalar → conectar → provar → antirregressão

Contrato de entrega do CHEFE — 2026-10-17. Reutilizar owners: ZENDRIVE VS Code, MCP CentralDark, SSE Admin e Observabilidade do Cockpit. Não criar gateway nem executor paralelo.

| Fase | Ação | Evidência para avançar | Falha |
|---|---|---|---|
| 01 CONSTRUIR | Fixar HEAD, compilar e testar | build exit=0; artefato identificado pelo SHA | BUILD_BLOCKED |
| 02 INSTALAR | Instalar artefato validado na Casa autorizada | versão instalada e timestamp do ambiente de destino | INSTALL_BLOCKED |
| 03 CONECTAR | Reusar SSH/MCP/SSE e sessão existente | handshake autenticado, rota, PID e endpoint real | CONNECT_BLOCKED |
| 04 PROVAR | Executar diagnóstico inofensivo e colher PID, read_process_output e exit code | recibo correlacionado (CID, fonte, PID e duração), saída sanitizada | PROOF_BLOCKED |
| 05 ANTIRREGRESSÃO | Testar owners afetados e comparar antes/depois | VS Code aberto, temas, ferramentas, login, HUD, SSE sem regressão | REGRESSION_BLOCKED |

Cada fase avança SOMENTE após readback PASS. Erro para a sequência, registra owner, sha, observed_at e next_cursor. Desconhecido não vira verde.

### Execução autônoma no escopo aprovado

- Inventário read-only, edição incremental em branch isolada, build, testes, empacotamento e validação local de desenvolvimento são automáticos quando a ferramenta de execução estiver disponível.
- Mudanças em main, VPS de produção, contas, segredos, ACL, publicação e limpeza destrutiva preservam a aprovação explícita de promoção estabelecida pelo CHEFE.
- Desktop Commander externo e MCP próprio não são equivalentes: o Tool Call Lens atual só vê auditoria do MCP que atravessa esse owner.
- O Browser conectado ao ChatGPT não é uma ponte automática de execução em Code.exe.

### Receita determinística de aceite

1. Medir o HEAD e a árvore de alterações; um writer por owner; não sobrescrever trabalho de outro agente.
2. Build/test/empacotamento; guardar sha e recibos.
3. Instalar a versão do artefato na Casa e reler a versão efetiva, sem abrir outro VS Code.
4. Conectar por sessão autenticada já existente; provar o handshake e as rotas.
5. Rodar comando inofensivo; correlacionar start_process, PID, leitura de saída incremental, fim e exit code.
6. Rodar antirregressão: ZENDRIVE CLI, SSH/PID, Tool Call Lens (ao vivo/pausa/rever), Cockpit, quatro peles, autenticação e HUD.
7. Persistir recibo detalhado por fase no PR e projetar o resultado no HUD; parar no primeiro bloqueio.

Regra do placar: SOURCE_WIRED, BUILD_PASS, INSTALLED, CONNECTED, RUNTIME_PROVEN e ANTI_REGRESSION_PASS são dimensões distintas. LOCAL_FIXED_POINT somente com provas das fases 1-5; não implica MAIN ou VPS_DEPLOYED.


## 🧬 Forja Autônoma — botão e receita (17/10/2026)

**REUSE_BEFORE_CREATE:** botão no Admin MCP existente, aba Auditoria → Tool Call Lens; entrada no Cockpit existente, área Observabilidade; dispatcher existente /admin/api/intent → intent-cycle-adapter.js → fila original HERMES-CORE. Sem segundo executor, segundo gateway ou nova fila.

### Uma intenção → cinco etapas sequenciais

1. ANTIRREGRESSÃO. Antes de editar: coletar HEAD, origin/main, worktree, writer atual, testes do owner; sem reset, clean, force-push, nem sobrescrever trabalho concorrente. Casa: npm run verify:hud, npm run lint em apps/instinto-superior; MCP: node --test apps/modulos/mcp/tests/intent-cycle-adapter.test.mjs e node --test apps/modulos/mcp/tests/tool-call-observability.test.mjs. Exigir exit code, timestamp e fonte.
2. CONSTRUIR. Sob mesmo writer, npm run build no cockpit e npm run compile em skills/vs-code-restore quando aplicável. Gravar hash do artefato, HEAD e comprovante de build. Build concluído não é instalação.
3. INSTALAR. Atualizar somente o artefato local autorizado na Casa, preservando a versão anterior, possibilidade de rollback e arquivo de prova. Não instalar nem deployar na VPS apenas por apertar o botão.
4. CONECTAR. Testar a rota existente VS Code ZENDRIVE → SSH/Remote-SSH → VPS e MCP CentralDark → Hermes, usando identidades atuais. Distinguir HEAD da Casa, identidade SSH, Tailscale CLI, API OAuth e servidor MCP. Gravar readback sem segredos.
5. PROVAR. Repetir antirregressão após instalar; testar UI e comandos relevantes; comparar hash do instalado e compilado; registrar estado real, exit codes, duração, objetivo/GOAL e Critic do Hermes. UNKNOWN/FAIL = parar; PASS por fase somente com recibo tipado do mesmo SHA.

### Contrato do recibo do Hermes

Na missão concluída original criar o arquivo forja-4x-receipt.json ao lado de missao.md, state.json e finalization-receipt.json. Caminho relativo:

    apps/modulos/HERMES-CORE/missions/concluidas/YYYY-MM-DD/centraldark-intent-<fingerprint24>/forja-4x-receipt.json

Formato de referência (campos entre sinais angulares são EXEMPLOS, não resultados):

~~~json
{
  "schema": "centraldark.forja.4x.receipt.v1",
  "fingerprint": "<fingerprint SHA256 da missão>",
  "sourceHead": "<HEAD Git de 40 caracteres>",
  "stages": [
    {"id":"ANTIRREGRESSAO","status":"PASS","sourceHead":"<HEAD>","exitCode":0,"observedAt":"<ISO UTC>","antiregression":"PASS","receipt":"<teste e log>"},
    {"id":"CONSTRUIR","status":"PASS","sourceHead":"<HEAD>","exitCode":0,"observedAt":"<ISO UTC>","antiregression":"PASS","receipt":"<build e hash>"},
    {"id":"INSTALAR","status":"PASS","sourceHead":"<HEAD>","exitCode":0,"observedAt":"<ISO UTC>","antiregression":"PASS","receipt":"<instalação local>"},
    {"id":"CONECTAR","status":"PASS","sourceHead":"<HEAD>","exitCode":0,"observedAt":"<ISO UTC>","antiregression":"PASS","receipt":"<SSH/MCP readback>"},
    {"id":"PROVAR","status":"PASS","sourceHead":"<HEAD>","exitCode":0,"observedAt":"<ISO UTC>","antiregression":"PASS","receipt":"<teste E2E/Critic>"}
  ]
}
~~~

Cada etapa exige mesmo fingerprint/SHA, timestamp plausível de até 7 dias, exitCode 0, antiregression PASS e recibo. FAIL interrompe, SHA divergente volta a UNKNOWN. É um contrato de evidência; só os hashes e o readback real de cada artefato estabelecem instalação e conexão.

### Runner canônico da Casa (reuso, sem segundo executor)

O script já presente no PR #1842 é:

    skills/vs-code-restore/tools/forja-tool-call-lens-4-fases.ps1

Ele contém gates 01_CONSTRUIR (incluindo testes prebuild), 02_INSTALAR (VSIX local e readback de versão), 03_CONECTAR (SSH + Cockpit local) e 04_PROVAR (E2E autenticado). Grava recibo no TEMP/CentralDark-Forja-Lens; retorna código de saída 3 diante de bloqueio.

O botão agora exige que Hermes use **esse runner**, não um roteiro novo: ler receipt do PS1, complementar a antirregressão pós-instalação, validar E2E autenticado com call_id do Tool Call Lens e produzir o receipt tipado forja-4x-receipt.json na pasta da mesma missão. Quando falta prova E2E, o script bloqueia a conclusão em vez de inventá-la. A publicação main/VPS continua independente.

### Operação do botão existente

No Admin MCP autenticado: Auditoria → 🧬 Construir → Instalar → Conectar → Provar. POST same-origin /admin/api/intent com mode AUTONOMO encaminha um único GOAL, deduplicado por fingerprint. O botão Relê recibo usa GET na mesma rota e exibe as cinco fases via forja4x.stages. Não repete ferramentas ao rever; registra somente observação. O Cockpit aponta para a aba Admin já autenticada; a autenticação, o worker e o Tool Call Lens permanecem os existentes.

Gates globais: SOURCE_CURRENT, MCP_HEALTH, ONE_HEART, CI_SAME_SHA, HERMES_RUNTIME, OBJECTIVE_EFFECT, RECEIPT. O estado ENFILEIRADO não é EXECUTADO; FIXED_POINT exige etapas válidas, Critic, mesmos SHAs e critérios completos. Promoção para main/VPS exige autorização separada do CHEFE, revisão de PR e receipt de deploy. MERGED != DEPLOYED.

Código da missão/receipts: apps/modulos/mcp/src/intent-cycle-adapter.js. UI Admin: apps/modulos/mcp/src/admin.js. UI Cockpit: apps/instinto-superior/src/components/central/ObservabilidadeCentralDark.tsx. Tests: intent-cycle-adapter.test.mjs; tool-call-observability.test.mjs. PR MCP/ZENDRIVE #1842 e PR UI/HUD #1838.

NEXT_CURSOR: instalar a branch no runtime autorizado, clicar uma vez, medir ACK da fila, acompanhar o Hermes original, reler cada etapa, executar testes localizados; somente depois avaliar promoção separada.

## 🪬 INVENTARIO-ZENDRIVE-20261018 — Casa ↔ Tailscale ↔ VPS ↔ MCP

Owner preservado: este documento; catalogo existente em apps/modulos/mcp/src/tools/core/mcp-admin.js;
extensao existente skills/vs-code-restore; executor original Hermes. Este inventario e um snapshot
observado em 2026-10-18 UTC, nao um daemon, um novo MCP ou um sensor continuamente atualizado.
Origem: sessoes remotas autorizadas Windows SEGREDO e VPS, screenshots do CHEFE, extensoes VS Code,
GitHub e catalogo MCP. Nao promover SOURCE a RUNTIME, HTTP200 a funcao, nem porta a autenticacao.

### Matriz de superficies e limites

| Superficie | Evidencia da rodada | Limite da prova |
|---|---|---|
| Casa Windows | SEGREDO online pelo Remote Desktop Commander e Code.exe PID 19800 | Nao prova que o MCP ja controla a GUI |
| VPN | Tailscale Running; peer privado Casa/VPS observado | VPN por si nao autentica comando admin |
| Remote SSH | Alias Segredo-VPS por IP privado, retorno CENTRALDARK-OS e exit=0; alias segredo-vpss publico preservado | Prova apenas Casa → VPS autenticado |
| VS Code | Remote-SSH 0.128.0; extensao CentralDark 0.1.4 instalada localmente e comandos no manifest | VSIX instalada nao prova que seus comandos foram executados |
| Terminal VS Code | Janela VS Code identificada, paleta acionada pela sessao interativa | Nova aba ou comando de terminal sem receipt tipado continua UNKNOWN |
| Navegadores | Janela Chrome do Cockpit e Edge observadas na Casa | Conector Browser nao conseguiu listar abas neste contexto (originating browser context ausente) |
| Screenpipe Casa | localhost:3030/health HTTP200, status=degraded, status_code=503, frame_status=ok | CAPTURE_HEALTH nao e PASS; nao extrair dados de tela sem sensor valido |
| Forja/discos | C E F J K; K:_WORKER como junction, LAB-DESKTOP em K e E:CentralDark existentes | Nao implica mount nem ACL de Casa disponivel na VPS/MCP |
| SSH server Casa | sshd no Windows instalado, Stopped/Manual | VPS → Casa shell nao autenticado/provado |
| MCP central | mcp.centralldark.com/health valido, servidor 153 tools; dispatcher 141 tools e 13 rotas no runtime antes deste patch | Catalogos de escopos diferentes; fonte GitHub com 14 rotas ainda nao publicada |
| Hermes | Orquestrador existente, receita intent-cycle e logs operacionais | Delegacao deste objetivo requer ACK novo + receipt do Hermes |
| Remote Desktop Commander | Casa e VPS online, executor capaz de comandos na Casa | Fallback autorizado preservado ate paridade end-to-end |

### Substituicao progressiva sem um segundo agente

| Funcao hoje pelo Desktop Commander | Rota existente alternativa | Gate real para dispensar RDC |
|---|---|---|
| Terminal na VPS | VS Code Remote-SSH via Tailscale | Comando + exit code + host + receipt no mesmo SHA |
| Arquivo na VPS | SFTP/SSH na mesma conexao autenticada | Hash lido de volta e writer unico |
| PID/processos VPS | ps por SSH | PID medido no alvo certo |
| Terminal integrado VS Code | Extensao centraldark.focusExistingTerminal/VS Code API | terminal.processId e comando com marcador/resultado sem perturbar Hermes |
| Arquivos e processos da Casa | Adapter Casa autorizado ou executor Hermes original | Chamada da VPS recebida na Casa com autenticação, ACK e receipt |
| Abas/DOM/tela Casa | Browser conectado no cliente + Screenpipe com consentimento e assinatura valida | Prova da pagina/aba consultada, nao so titulo de janela |
| Delegar Hermes | MCP Admin existente e intent-cycle adapter | Fingerprint, ACK, missao unica, receipt verificado |
| Inventario MCP | mcp_admin_catalog no owner ja existente | CI SHA + source em main + microdeploy autorizado + readback do catalogo vivo |

### Recibo de provas e nao provas

```text
OBSERVED_AT_UTC=2026-10-18
SSH_CASA_VPS_PELA_VPN=PASS
VSCODE_REMOTE_SSH_EXTENSION_INSTALLED=0.128.0
VSCODE_CENTRALDARK_VSIX_INSTALLED=0.1.4
CASA_WORKER_JUNCTION_PRESENT=PASS_LOCAL_METADATA
RDC_FALLBACK_PRESERVADO=true
SHELL_VPS_CASA=UNKNOWN
TERMINAL_INTEGRADO_EXEC_RECEIPT=UNKNOWN
BROWSER_TABS_CONTEXT=BLOCKED_ORIGIN
SCREENPIPE_CASA=DEGRADED
HERMES_DELEGATION_ACK=UNKNOWN
MCP_CATALOG_RUNTIME_UPDATED=NOT_UNTIL_DEPLOY
```

### Critérios de conclusão e continuidade

1. G1 IDENTIDADE: local, VPS, versões e owner com hora, origem e escopo real.
2. G2 TRANSPORTE: autenticar SSH pela VPN, preservar chave conhecida e fallback publico.
3. G3 CONTROLE: executar no terminal correto, correlacionar PID/processId e devolver recibo.
4. G4 CASA: receber comando na Casa por executor autorizado, com ACK e readback; abrir SSH server Windows so em revisao de seguranca separada.
5. G5 UI: contexto de aba e Screenpipe somente com sessao/assinatura valida, sem burlar antivirus nem privacidade.
6. G6 CATALOGO: reutilizar mcp_admin_catalog, manter UNKNOWN quando nao ha prova e testar negativas.
7. G7 DEPLOY: promover somente codigo de owner aprovado, depois CI same SHA, backup, rollback e health; nao usar checkout dirty e runners pausados como prova.
8. G8 REMOVER DEPENDENCIA: so apos E2E de shell, arquivos, processos e UI com recibos Casa/VPS, manter fallback ate entao.

FIXED_POINT_PARCIAL=SSH_PRIVADO_CASA_VPS_E_INVENTARIO_EM_PR_1842
NEXT_CURSOR=CI_DO_HEAD_DESTA_PR -> MERGE_AUTORIZADO_COM_SHA -> MICRODEPLOY_DO_MCP -> READBACK_CATALOGO -> EXECUTOR_CASA_ACK -> UI_RECIBO -> REAVALIAR_RDC
CURRENT_NE_LEGACY=true; ROUTE_REGISTERED_NE_EXECUTABLE=true; UNKNOWN_NE_PASS=true.

### 31 ferramentas do Desktop Commander: equivalência tipada

A tabela abaixo descreve alternativas somente para o escopo indicado. Ela NAO implica que o
Windows Casa tenha recebido comandos por essa alternativa. Estados sao fronteiras tecnicas,
nao badges PASS. A mesma lista e devolvida por mcp_admin_catalog somente depois do deploy.

| RDC original | Rota no MCP existente | Escopo | Prova / limite |
|---|---|---|---|
| list_devices | TAILSCALE_PRIVATE_ROUTE | DEVICE_DISCOVERY | PROVED_TAILNET_ONLY |
| who_am_i | RDC_DESKTOP_COMMANDER | PROVIDER_ACCOUNT | VENDOR_ONLY |
| get_tool_result | MCP_VPS_NATIVE_HTTP | RECEIPT_READBACK | PENDING_CORRELATION |
| list_remote_tool_calls | MCP_VPS_NATIVE_HTTP | AUDIT_LOGS | PARTIAL_MCP_ONLY |
| ping | TAILSCALE_PRIVATE_ROUTE | NETWORK_PROBE | PROVED_CONNECTIVITY_ONLY |
| shutdown | RDC_DESKTOP_COMMANDER | VENDOR_AGENT | VENDOR_ONLY |
| get_config | MCP_VPS_NATIVE_HTTP | OWNER_CONFIG | NOT_EQUIVALENT |
| set_config_value | MCP_VPS_NATIVE_HTTP | OWNER_CONFIG_WRITE | NOT_EQUIVALENT |
| read_file | ZENDRIVE_VSCODE_REMOTE_SSH | VPS_FILE | TRANSPORT_PROVEN_ACTION_PENDING |
| read_multiple_files | ZENDRIVE_VSCODE_REMOTE_SSH | VPS_FILES | TRANSPORT_PROVEN_ACTION_PENDING |
| write_file | ZENDRIVE_VSCODE_REMOTE_SSH | VPS_FILE_WRITE | TRANSPORT_PROVEN_ACTION_PENDING |
| write_pdf | ZENDRIVE_VSCODE_REMOTE_SSH | VPS_ARTIFACT | RENDERER_AND_READBACK_REQUIRED |
| create_directory | ZENDRIVE_VSCODE_REMOTE_SSH | VPS_FILE_WRITE | TRANSPORT_PROVEN_ACTION_PENDING |
| list_directory | ZENDRIVE_VSCODE_REMOTE_SSH | VPS_FILES | TRANSPORT_PROVEN_ACTION_PENDING |
| move_file | ZENDRIVE_VSCODE_REMOTE_SSH | VPS_FILE_WRITE | TRANSPORT_PROVEN_ACTION_PENDING |
| start_search | ZENDRIVE_VSCODE_REMOTE_SSH | VPS_SEARCH | TRANSPORT_PROVEN_ACTION_PENDING |
| get_more_search_results | MCP_VPS_NATIVE_HTTP | CURSOR_RESULTS | PENDING_CORRELATION |
| stop_search | MCP_VPS_NATIVE_HTTP | JOB_CONTROL | PENDING_CORRELATION |
| list_searches | MCP_VPS_NATIVE_HTTP | JOB_CATALOG | PENDING_CORRELATION |
| get_file_info | ZENDRIVE_VSCODE_REMOTE_SSH | VPS_FILE_METADATA | TRANSPORT_PROVEN_ACTION_PENDING |
| edit_block | ZENDRIVE_VSCODE_REMOTE_SSH | VPS_FILE_WRITE | DIFF_HASH_OWNER_GUARD_REQUIRED |
| start_process | ZENDRIVE_VSCODE_REMOTE_SSH | VPS_SHELL | PROVED_SSH_EXEC_EXIT_ZERO |
| read_process_output | ZENDRIVE_VSCODE_REMOTE_SSH | VPS_SHELL_OUTPUT | SINGLE_COMMAND_OUTPUT_ONLY |
| interact_with_process | ZENDRIVE_VSCODE_REMOTE_SSH | VPS_TTY | TTY_RECEIPT_PENDING |
| force_terminate | ZENDRIVE_VSCODE_REMOTE_SSH | VPS_PROCESS_KILL | GUARDED_DESTRUCTIVE_UNTESTED |
| list_sessions | ZENDRIVE_VSCODE_REMOTE_SSH | VPS_SESSION_LIST | TRANSPORT_PROVEN_ACTION_PENDING |
| list_processes | ZENDRIVE_VSCODE_REMOTE_SSH | VPS_PROCESS_LIST | TRANSPORT_PROVEN_ACTION_PENDING |
| kill_process | ZENDRIVE_VSCODE_REMOTE_SSH | VPS_PROCESS_KILL | GUARDED_DESTRUCTIVE_UNTESTED |
| get_usage_stats | MCP_VPS_NATIVE_HTTP | LOCAL_MCP_TELEMETRY | VENDOR_STATS_NOT_MIRRORED |
| get_recent_tool_calls | MCP_VPS_NATIVE_HTTP | LOCAL_MCP_TELEMETRY | PARTIAL_INSTRUMENTED_ONLY |
| give_feedback_to_desktop_commander | RDC_DESKTOP_COMMANDER | VENDOR_FEEDBACK | VENDOR_ONLY |

Inventario atual: **31/31 ferramentas de origem mapeadas**, 14 rotas de fonte e 4 novas
capacidades registradas alem do ZENDRIVE_PID atualizado. O numero de tools do MCP
nao cresce com estes itens: equivalencia e metadado do catalogo existente, nao endpoint de execucao.

Para qualquer capacidade marcada como VPS, o sentido inverso VPS → Casa continua nao provado.
Desligar, terminar processo, alterar configuracao, escrever arquivos e executar alteracoes requerem
gates de autorizacao, idempotencia, dono, backup/rollback quando aplicavel e recibo no destino.
Erro de autenticacao ou UI equivale a escopo UNKNOWN/BLOCKED, nao a permissao para burlar controle.

## Atualização operacional — intenção única / três blocos (2026-10-21)

**Prioridade deliberada:** `TAILSCALE_PRIVATE_ROUTE → MCP_REMOTE_OAUTH → HERMES_SHELL/SSH` para Casa Windows SEGREDO. Não transformar `TAILSCALE_BRIDGE_STATUS=PASS` em `SHELL_EXECUTED=PASS`: a prova da porta SSH/RDP não equivale à autenticação ou ao PID real. Prova atual observada: `tailscale_bridge_status` relatou Casa online e SSH 22/RDP 3389 abertos; `tailscale_devices_list` retornou 401; o conector Desktop Commander relatou device offline. Sem teste de execução autenticada no Windows nesta operação.

**Bloco A — seleção sob demanda:** `scripts/ci/centraldark-connector-demand-router.mjs` seleciona `CentralDark_Casa_Tailscale` para intenção Casa/Windows/terminal. `Remote_Desktop_Commander` continua disponível no inventário de conectores, mas não é selecionado como principal nem acionado sem verificação. Contraprova: `scripts/ci/centraldark-connector-demand-router.test.mjs`.

**Bloco B — catálogo unificado:** `apps/modulos/mcp/src/tools/core/mcp-admin.js` prioriza a rota `TAILSCALE_PRIVATE_ROUTE` no catálogo, mantém `MCP_REMOTE_OAUTH`, `HERMES_SHELL` e `RDC_DESKTOP_COMMANDER` catalogados, sinalizando `RDC_DESKTOP_COMMANDER.priority=FALLBACK_ONLY`. `apps/modulos/mcp/tests/tool-call-observability.test.mjs` verifica essa semântica; mapeamento `RDC_EQUIVALENCE_MATRIX` preservado. Catálogo é descoberta, não despacho remoto automático.

**Bloco C — fallback e mapeamento:** o Desktop Commander poderá ser tentado **somente** após falha atual comprovada da rota principal, autenticação/autorização disponível e device realmente online. Caso contrário `FALLBACK=SKIPPED_OR_BLOCKED`, sem ciclo de retries ou falsa atribuição de FAIL global à Casa. `scripts/remote-bridge/CENTRALDARK-REMOTE-BRIDGE.config.json` já declara `primary_control_plane=centraldark_mcp` e `legacy_remote_enabled_by_default=false`; manter o arquivo intacto.

**Outros arquivos com referência ao Desktop Commander, sem mexer nos históricos nem apagar ferramentas:**
- `scripts/remote-bridge/CentralDark-Remote-Bridge.ps1`: arranque legado opcional por `-EnableLegacyRemote`.
- `scripts/remote-bridge/canonical/engine/CentralDark-Remote-Tray.ps1`: bridge legada da bandeja; requer reconciliação de consumo real, não desligar às cegas.
- `scripts/remote-bridge/CentralDark-Remote-One.go`: rotas antigas e rota MCP oficial.
- `scripts/remote-bridge/CentralDark-Context-Sidecar.ps1`: referência histórica de endpoint remoto.
- `apps/instinto-superior/src/components/central/InfraestruturaSistema.tsx`: card do terminal remoto com owner RDC.
- `docs/HUD/HUD.html`, `apps/instinto-superior/scripts/verify-hud-zone.mjs`: representação e testes de inventário.
- `scripts/trigger-fabric/verify_repo_contract.py`, `apps/modulos/mcp/tests/mcp-catalog-scope.test.mjs`: gates que pressupõem presença da rota no catálogo; mantidos.
- `docs/CONSCIENCIA/02-PROTOCOLO-HANDOFF-IA.md`, `CLAUDE.md`, `CHATGPT.md`: orientações e fallbacks legados a harmonizar sem apagar evidências.
- `infra/systemd/centraldark-desktop-commander-*.service`, `infra/systemd/centraldark-desktop-commander-profile.sh`, `infra/systemd/centraldark-desktop-commander-watchdog.sh`: componentes da VPS existentes, **nenhum serviço alterado nesta operação**.

**Critérios para atribuir PASS:** (1) CI mesmo HEAD dos scripts e catálogo, (2) erro da rota principal induzido/medido e fallback não executado cegamente, (3) tentativa real Casa→SSH autenticada, PID/readback e prova do cockpit se solicitada. `DOCUMENTED != EXECUTED`; `QUEUED != PASS`; `NEXT_CURSOR=CI_SAME_HEAD_THEN_CASA_AUTHENTICATED_READBACK`.
