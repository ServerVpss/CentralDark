# Monitoramento Compose no EasyPanel

`monitorOld.getDockerTaskStats` permanece Swarm-only (`listServices` e
`listTasks`). O caminho Compose existente é `getMonitorTableData`, baseado em
`listContainers` e `com.docker.compose.project`.

`compose-health.mjs` é o contrato de classificação a ser ligado ao consumidor
real, sem fabricar tarefas Swarm: `healthy` exige todos os esperados ativos e
saudáveis; `stopped` exige evidência de parada; `degraded` indica insalubridade
ou quantidade ativa incompleta; `unknown` representa execução sem healthcheck
ou evidência insuficiente.

`@code_ref monitoring/compose-health.mjs` — `@last_updated 2026-12-11T05:30:45Z`:
na contraprova local do PR #2279, `expected=1` com um contêiner saudável e
outro em `restarting` retornava `healthy`. O candidato agora classifica essa
transição como `degraded`, sem confundir um contêiner antigo `exited` com a
substituição já concluída. O consumidor EasyPanel real segue pendente.

`sidebar-health-contract.mjs` é o candidato de integração do consumidor
lateral: mantém o mapa Swarm legado em `swarm` e expõe Compose em `compose`,
separando `runtime`, `health`, `availability`, `state` e contagens. O envelope
não deve ser ligado ao bundle até que o consumidor lateral seja alterado para
ler `compose`; passar contagens Compose diretamente ao antigo `Dke` produziria
falso verde ou falso parado.

`dke-sidebar-adapter.mjs` é o candidato de consumidor: para Compose ele lê o
`state` explícito e produz cor/tooltip sem reinterpretar `unknown`; para Swarm
mantém exatamente a regra legada `actual/desired`. A aplicação no bundle
`index-gO1gc34r.js` continua protegida por hash, backup e rollback.

`compose-health-rpc.mjs` é a fronteira do RPC/backend candidato. Ela só aceita
um snapshot Docker Compose que contenha todos os estados dos contêineres; a
saída running-only de `getMonitorTableData` é recusada, pois a ausência de um
contêiner não prova parada. O retorno preserva `swarm` e expõe `compose` para o
adaptador Dke. O owner live `/app/backend.js` ainda precisa fornecer essa
consulta antes de qualquer promoção.

`compose-monitor-rpc.mjs` é o candidato de handler que liga essa fronteira ao
contrato existente: chama `listContainers({all:true})`, faz `inspect` por ID,
usa a receita Compose para `expectedCount`, preserva as linhas legadas de
estatísticas somente para contêineres ativos e devolve o envelope Compose em
namespace separado. Ele falha fechado quando a enumeração ou a quantidade
esperada não é completa; não converte Compose em tarefas Swarm. O teste
`compose-monitor-rpc.test.mjs` contraprova PROD saudável, DEV sem healthcheck e
um contêiner parado na mesma resposta.

## Fonte real Docker e normalização

`docker-compose-snapshot.mjs` é o adaptador de entrada do RPC: recebe os
registros completos produzidos por `docker ps -a` + `docker inspect`, agrupa por
`com.docker.compose.project`/`com.docker.compose.service` e preserva
`State.Status` e `State.Health.Status`. O `expectedCount` vem da declaração
Compose (`expectedByService`); nunca é inferido da quantidade de contêineres
encontrada. Sem enumeração completa ou sem quantidade esperada conhecida,
`snapshotComplete` fica `false` e o RPC rejeita a promoção do snapshot.

Contraprova live somente leitura em `vmi3790535`, 10/12/2026: o projeto
`centraldark_centraldark-mcp-commander`, serviço `mcp`, foi enumerado pelo
Compose com `-p` explícito e o Docker reportou o contêiner
`centraldark_centraldark-mcp-commander-mcp-1` como `running (healthy)`. A
passagem do registro real normalizado pelo RPC produziu `running=1/1`,
`availability=available`, `health=healthy`, `state=healthy` e indicador Dke
verde. Essa é uma prova de caminho Docker → normalizador → RPC → Dke para um
serviço; não é autorização para alterar o bundle EasyPanel nem prova de todos
os projetos/serviços.

Na mesma leitura live, `docker compose ls --all` enumerou os projetos atuais
`centraldark_centraldark-mcp-commander` e `centraldark_mcp_dev`, ambos
`running(1)`, cada um com o serviço `mcp` e `expected=1` confirmado por
`config --format json --no-interpolate --no-env-resolution`. O processamento
conjunto dos registros Docker produziu PROD `running=1/1`, `health=healthy`,
`availability=available`, `state=healthy`/verde; DEV `running=1/1`,
`health=unknown`, `availability=available`, `state=unknown`/cinza. O projeto
`centraldark_mcp` foi observado como `exited(1)` usando compose de recovery e
permanece explicitamente fora do owner atual; não é promovido por inferência.

## Fronteira de execução

O readback de mounts confirma que `centraldark_mcp_dev-mcp-1` não possui
`/var/run/docker.sock`; ele só monta o volume de dados e os binds de código
DEV. O contêiner EasyPanel, por outro lado, monta `/var/run/docker.sock` junto
com `/etc/easypanel`. Portanto, o MCP DEV não pode ser promovido a coletor do
Docker host por uma alteração apenas no seu código. Fazer isso exigiria ampliar
privilégios/montagens e criaria um owner de segurança novo. O próximo ponto de
integração legítimo é o processo EasyPanel ou uma extensão oficial que execute
o coletor junto ao owner que já possui o socket; o normalizador versionado não
abre socket nem inventa uma segunda fonte de monitoramento.

## Reconciliação do artefato live

Leitura somente no host `vmi3790535`: o serviço EasyPanel executa
`easypanel/easypanel:latest`, versão `2.41.2`, digest
`sha256:f4c3c4f2900404cd78590c707e2d8e3a6ce8880da3b5dccd58fece8438012ad9`.
O contêiner monta apenas `/etc/easypanel` e `/var/run/docker.sock`; a imagem
não expõe label de repositório/commit e não contém source map para
`backend.js` ou para o bundle frontend. Assim, o artefato confirma o owner
runtime, mas não fornece um owner fonte versionável. O candidato permanece no
PR até a origem ser recuperada por rota autorizada.

A pesquisa da origem oficial também separa produto de fonte: a organização
verificada `easypanel-io` publica os repositórios públicos de comunidade,
templates, CLI, instalador e compose, enquanto `easypanel/easypanel` é a
imagem oficial publicada no Docker Hub. Isso confirma a procedência do
artefato, mas não fornece o código-fonte versionável de `backend.js` ou do
frontend; origem da imagem não é owner fonte do bundle.

## Contrato oficial de monitoramento

A documentação pública do EasyPanel define `getDockerTaskStats` como contagem
de tarefas desejadas/em execução, e `getMonitorTableData`/`getDockerContainers`
como dados de contêineres em execução. `getComposeDockerServices` lista os
nomes definidos no Compose e `inspectComposeService` entrega configuração e
detalhes de deployment. Nenhum desses contratos documenta, sozinho, um
snapshot completo de todos os contêineres Compose com estado parado e saúde.
Por isso o candidato não converte a saída running-only em `stopped` ou
`healthy`: a integração deve combinar a configuração Compose com inspeção
Docker autorizada e então aplicar `compose-health-rpc.mjs`.

## Contraprova da rota oficial no runtime 10/12/2026

O bundle live `/app/backend.js` foi extraído somente para identificar os
handlers, sem alteração no contêiner EasyPanel 2.41.2. A extração confirmou:

| RPC | O que realmente entrega | Serve como snapshot Compose completo? |
| --- | --- | --- |
| `getComposeDockerServices` | nomes declarados por `docker compose config --services` | não; não contém estado Docker |
| `inspectComposeService` | registro/configuração do serviço e deployment URL | não; não contém `State.Status` por contêiner |
| `getDockerContainers` | `listContainers()` filtrado para `State === "running"` | não; ausência não prova parada |
| `getMonitorTableData` | `listContainers()` filtrado para contêineres running, com stats | não; é a mesma limitação |
| `getDockerTaskStats` | `listServices`/`listTasks` do Swarm | não para Compose; contrato legado preservado |

Assim, consumir apenas esses RPCs no bundle permitiria, no máximo, pintar
execução ativa. Não permitiria distinguir parada, transição e ausência de
evidência sem falso positivo. O candidato só pode ser ligado a um consumidor
real quando o owner que possui `/var/run/docker.sock` fornecer uma consulta
equivalente a `docker ps -a` + `docker inspect`, com `snapshotComplete` e a
quantidade esperada derivada da receita Compose.

O EasyPanel live monta o socket somente no próprio contêiner EasyPanel; o
Panel Edge e o MCP DEV não o montam. Portanto, adicionar o coletor em um
desses componentes criaria um novo owner/privilégio e não é uma integração
equivalente. Até existir um hook oficial ou autorização explícita para alterar
o processo EasyPanel, a integração visual permanece `UNKNOWN`; os testes de
bancada Docker/RPC/Dke não devem ser promovidos como prova de UI live.
