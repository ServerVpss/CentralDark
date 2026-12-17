---
title: "CentralDark Live Execution Fabric"
status: CANONICAL_ARCHITECTURE_BINDING
updated: 2026-09-25
authority: SEGREDO/CHEFE
owner: docs/ARQUITETURA/
runtime_owner: centraldark-omni-router
panel: https://admin.centralldark.com/omni
truth_rule: REALIDADE_IS_JUDGE
---

# CentralDark Live Execution Fabric

> **CURRENT 06/12/2026 — infraestrutura:** o delta visual abaixo distingue vínculos atuais, históricos e não provados; ler o [mapa SSH](https://github.com/ServerVpss/CentralDark/blob/main/CentralDark-Core/docs/CONSCIENCIA/05-SSH-VPS.md#mapa-current-de-acesso--06122026-bahia), [EasyPanel](https://github.com/ServerVpss/CentralDark/blob/main/CentralDark-Core/infra/easypanel/README.md#snapshot-current--06122026) e [API Hermes](https://github.com/ServerVpss/CentralDark/blob/main/CentralDark-Core/infra/api/hermes/README.md#current--06122026). Cinza = referência histórica/conceitual, não destino de execução. Verde = prova datada; âmbar = pendente/UNKNOWN. Não confundir a seta lógica com execução comprovada.
>
> **Reconciliação 16/12/2026 — Forja local:** openKylin WSL2 da Casa removido; Linux próprio opcional pelo instalador, terminal ou modo visual homologado. Demais dados do diagrama continuam snapshot datado, não novo probe. [Recibo](https://github.com/ServerVpss/CentralDark/pull/2199#issuecomment-7770590742).

O fluxo original e sua sequência permanecem como arquitetura lógica de 25/09; endpoint Omni, execução automática e root antigos não foram revalidados pela leitura de 06/12.

Esta arquitetura cristaliza um fluxo unico para o CHEFE iniciar, observar e continuar execucoes reais da CentralDark pelo painel admin, pelo Hermes Desktop/CASA ou por qualquer agente autorizado.

O objetivo nao e criar um segundo painel, segundo router ou segundo MCP. O objetivo e ligar o painel existente `admin.centralldark.com/omni` a uma rota viva: API CentralDark -> MCP -> alvos reais -> receipts -> grafo vivo -> consumidores de inteligencia.

## Regra curta

```text
BOTAO_ADMIN_OU_HERMES
-> CENTRALDARK_API
-> JOB_DETERMINISTICO
-> MCP_OU_ADAPTER_REAL
-> VPS_CASA_GITHUB_TELEGRAM
-> OUTPUT_REAL
-> RECEIPT
-> GRAFO_VIVO
-> HUD_ADMIN
-> NEXT_TIK_TAK
```

## Entradas suportadas

```text
ADMIN_PANEL=https://admin.centralldark.com/omni
HERMES_DESKTOP_CASA=K:\
VPS_RUNTIME=/root/CentralDark
GITHUB_REPO=ServerVpss/CentralDark
MCP_RUNTIME=http://127.0.0.1:9100
OMNI_ROUTER=http://127.0.0.1:8099
```

## Botoes canonicos no painel

```text
HERMES_FIXED_POINT_LOOP="🌀 Hermes Loop — ate quebrar"
MEASURE_CURRENT="🔎 Medir CURRENT"
MICRODEPLOY_GREEN_SCOPE="🚀 Micro-deploy escopo verde"
COUNTERPROOF="⚖️ Contraprovar"
OPEN_RECEIPTS="🧾 Abrir receipts"
LIVE_GRAPH="🕸️ Grafo vivo"
```

O botao principal nao dispara prompt solto. Ele cria um job deterministico com escopo, locks, fontes de receipt e condicoes de parada.

## Topologia viva

```mermaid
flowchart LR
    CHEFE["👑 CHEFE / Admin"]
    ADMIN["📊 admin.centralldark.com/omni"]
    API["🧠 CentralDark API / Omni Router"]
    MCP["🔌 MCP CentralDark"]
    HERMES["🤖 Hermes / SOL"]
    GRAFO["🕸️ Grafo Vivo"]
    RECEIPTS["🧾 Receipts"]
    VPS["🖥️ VPS /root/CentralDark"]
    CASA["🏠 CASA K:\\"]
    GITHUB["🐙 GitHub"]
    TELEGRAM["✈️ Telegram / HubBot"]

    CHEFE --> ADMIN
    ADMIN --> API
    HERMES --> API
    API --> MCP
    MCP --> VPS
    MCP --> CASA
    MCP --> GITHUB
    MCP --> TELEGRAM
    API --> RECEIPTS
    RECEIPTS --> GRAFO
    API --> GRAFO
    GRAFO --> ADMIN
    GRAFO --> HERMES

    %% Snapshot 06/12; Forja local reconciliada em 16/12/2026. Recibo https://github.com/ServerVpss/CentralDark/pull/2199#issuecomment-7770590742
    subgraph CD26_INFRA["Snapshot 06/12 - Forja local atualizada 16/12"]
        CD26_WIN["Windows SEGREDO"]
        CD26_FORJA["Forja local: Linux proprio WSL2 opcional<br/>registrado, parado; homologacao pendente"]
        CD26_SSH["ssh.exe contabo - Windows nativo<br/>exit 0, root, sem senha"]
        CD26_VPS["Contabo vmi3790535<br/>IP documentado: 144.91.114.42"]
        CD26_EP["EasyPanel / Docker<br/>Compose base + override"]
        CD26_MCP["MCP producao :9100<br/>health 200"]
        CD26_HERMES["Hermes Swarm :8642<br/>container UP; API pendente"]
        CD26_DEV["MCP DEV<br/>separado da producao"]
        CD26_WIN --> CD26_FORJA
        CD26_OLDWSL["openKylin WSL2 Casa<br/>removido em 16/12"]
        CD26_WIN -. "binding historico, nao reativar" .-> CD26_OLDWSL
        CD26_WIN --> CD26_SSH
        CD26_SSH --> CD26_VPS
        CD26_VPS --> CD26_EP
        CD26_EP --> CD26_MCP
        CD26_EP --> CD26_HERMES
        CD26_EP --> CD26_DEV
        CD26_MCP -. "DNS ENOTFOUND; URL ausente" .-> CD26_HERMES
    end
    classDef cd26ok fill:#e3f3e8,stroke:#38844a,color:#173d24
    classDef cd26pending fill:#fff3d4,stroke:#aa791e,color:#543b13
    classDef cd26hist fill:#e8e8e8,stroke:#777,color:#444,stroke-dasharray:5 5
    class CD26_SSH,CD26_MCP cd26ok
    class CD26_HERMES,CD26_FORJA cd26pending
    class CD26_OLDWSL cd26hist
    CD26_LEGACY["K: e /root/CentralDark<br/>caminhos historicos; resolver owner"]
    CD26_LEGACY -.-> CASA
    CD26_LEGACY -.-> VPS
    CASA -. "host local atual" .-> CD26_WIN
    VPS -. "alvo externo atual" .-> CD26_VPS
    MCP -. "runtime medido" .-> CD26_MCP
    HERMES -. "motor; API nao provada" .-> CD26_HERMES
    class CASA,VPS,CD26_LEGACY cd26hist
```

## Fluxo de execucao

```mermaid
sequenceDiagram
    autonumber
    participant C as CHEFE
    participant P as Admin Panel
    participant A as CentralDark API
    participant H as Hermes/SOL
    participant M as MCP/Adapters
    participant V as VPS/CASA/GitHub
    participant R as Receipts
    participant G as Grafo Vivo

    C->>P: clica Hermes Loop
    P->>A: POST /api/live-fabric/start
    A->>R: cria receipt inicial
    A->>G: registra job e locks
    A->>H: entrega missao deterministica
    H->>M: solicita tool real
    M->>V: executa medicao/mutacao segura
    V-->>M: output real
    M-->>H: output real
    H->>A: PASS/FAIL/UNKNOWN
    A->>R: grava receipt
    A->>G: atualiza last_good/breakpoint/next_cursor
    G-->>P: HUD atualizado
```

## Contrato de job

```yaml
schema: centraldark.live-execution-job.v1
job_id: required
scope: required
entrypoint: admin_panel | hermes_desktop | api | telegram
mode: fixed_point_breakpoint_loop
locks:
  UNKNOWN_IS_NOT_PASS: true
  UNKNOWN_IS_NOT_LIXO: true
  ACTION_IS_NOT_PROOF: true
  PRINTED_COMMAND_IS_NOT_EXECUTED: true
  NO_BLIND_DELETE: true
  NO_BLIND_PULL_OVER_DIRTY_RUNTIME: true
  SECRET_EXPOSED: false
required_outputs:
  - current_head
  - dirty_count_before
  - dirty_count_after
  - crystal_preserved
  - junk_deleted
  - unknown_kept
  - tests
  - health
  - receipt_path
  - next_cursor
```

## HUD minimo

```text
LAST_GOOD_POINT=<ultimo PASS comprovado>
FIRST_FAILURE_POINT=<primeiro FAIL material>
UNKNOWN_CONE=<pendencias que nao podem virar verde>
CURRENT_ROUTE=<rota em execucao>
RECEIPT_ATUAL=<arquivo ledger>
NEXT_CURSOR=<de onde continuar>
```

## Condicao de parada

```text
FIXED_POINT quando:
- CURRENT remedido;
- nenhum delta causal conhecido restante no escopo;
- testes PASS ou not_applicable com motivo;
- health PASS quando runtime foi tocado;
- receipt gravado;
- NEXT_CURSOR escrito.

BLOCKED real quando:
- tool ausente;
- segredo/autenticacao humana inevitavel;
- servico externo indisponivel;
- escolha destrutiva sem owner seguro.
```

## Contrato local-first medido na Casa (2026-10-28)

**Uma API, um owner:** `apps/modulos/elite-gateway/scripts/centraldark_omni_router.py`. Porta canônica privada por host: `127.0.0.1:8099`. **`9101` é Casa Commander; nunca equivale a Omni Router.** O domínio `api.centralldark.com` é entrada pública/reverse proxy, não dependência para a API funcionar no próprio host. O Cockpit usa `CENTRALDARK_API_BASE_URL` como override opcional; por padrão consulta `http://127.0.0.1:8099`, tanto na Casa quanto numa instalação VPS que rode o mesmo owner.

Rotas read-only locais do mesmo FastAPI owner: `GET /health`, `GET /api/omni/status`, `GET /api/omni/models`, `GET /api/live-fabric/status`, `GET /api/live-fabric/graph`, `GET /api/microdeploy/receipts/index.json` e `GET /heartbeat`. As duas rotas do Live Fabric nesta implementação são **projeções limitadas de Git e receipts locais** — sem mutação nem alegação de grafo completo ou invocação. O endpoint heartbeat prova apenas o processo do Router; o Gateway Hermes e o Commander exigem sensores independentes.

Portabilidade: `scripts/launch_omni_router_direct.py` descobre a raiz pelo caminho do próprio script ou `CENTRALDARK_ROOT`; a aplicação valida o marker do owner. Casa Windows e VPS Linux reutilizam a **mesma fonte** com configurações/dependências por host. O Router foi iniciado somente em loopback na Casa e confirmou HTTP 200 nas rotas; reinício automático, Caddy/VPS e execução dos providers ainda exigem testes próprios. `LOCAL_API_200 != VPS_DEPLOY_PASS != PROVIDER_INVOCATION_PASS`.

## Frase canonica

> O Live Execution Fabric e a rota unica que transforma clique no painel ou comando Hermes em execucao real medida, com receipt, grafo vivo e continuidade por NEXT_TIK_TAK.


## Binding da Forja Linux — 2026-11-01T19:53:38.439908+00:00

@code_ref: apps/modulos/elite-gateway/scripts/centraldark_omni_router.py; apps/instinto-superior/src/lib/cockpit.functions.ts; apps/instinto-superior/src/components/central/StatusPanel.tsx
@last_updated: 2026-11-01T19:53:38.439908+00:00
Omni canônico em loopback8099 via launcher portátil e venv do módulo; cockpit8080 autentica catálogo local server-side. Sonda do site aceita papel CASA no Linux. Screenpipe oficial0.4.51 usa serviço nativo3030 e dados privados locais; KylinBot existente é reutilizado. A projeção consome também MODULES/HUB/receipts sem outro store e preserva NOT_REVALIDATED. Evidências e limites: MODULES/HUB/receipts/2026-11-01-forja-linux-mcp-cockpit.md. VPS permanece separada.
