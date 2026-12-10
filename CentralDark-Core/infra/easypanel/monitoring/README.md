# Monitoramento Compose no EasyPanel

`monitorOld.getDockerTaskStats` permanece Swarm-only (`listServices` e
`listTasks`). O caminho Compose existente é `getMonitorTableData`, baseado em
`listContainers` e `com.docker.compose.project`.

`compose-health.mjs` é o contrato de classificação a ser ligado ao consumidor
real, sem fabricar tarefas Swarm: `healthy` exige todos os esperados ativos e
saudáveis; `stopped` exige evidência de parada; `degraded` indica insalubridade
ou quantidade ativa incompleta; `unknown` representa execução sem healthcheck
ou evidência insuficiente.
