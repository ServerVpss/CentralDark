# Monitoramento Compose no EasyPanel

`monitorOld.getDockerTaskStats` permanece Swarm-only (`listServices` e
`listTasks`). O caminho Compose existente é `getMonitorTableData`, baseado em
`listContainers` e `com.docker.compose.project`.

`compose-health.mjs` é o contrato de classificação a ser ligado ao consumidor
real, sem fabricar tarefas Swarm: `healthy` exige todos os esperados ativos e
saudáveis; `stopped` exige evidência de parada; `degraded` indica insalubridade
ou quantidade ativa incompleta; `unknown` representa execução sem healthcheck
ou evidência insuficiente.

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
