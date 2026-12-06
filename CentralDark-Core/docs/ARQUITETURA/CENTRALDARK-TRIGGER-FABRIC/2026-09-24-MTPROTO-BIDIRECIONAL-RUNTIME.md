# MTProto bidirecional — fluxo runtime sem duplicar cérebro

> **Referência de infraestrutura — 06/12/2026:** [SSH Windows/Contabo](https://github.com/ServerVpss/CentralDark/blob/main/CentralDark-Core/docs/CONSCIENCIA/05-SSH-VPS.md), [EasyPanel/Docker](https://github.com/ServerVpss/CentralDark/blob/main/CentralDark-Core/infra/easypanel/README.md) e [Hermes nativo](https://github.com/ServerVpss/CentralDark/blob/main/CentralDark-Core/infra/api/hermes/README.md). A topologia medida não converte uma arquitetura pretendida, hipótese ou evidência de outubro/setembro em deploy atual.

O endpoint `:8790` e a sessão MTProto são evidências/contratos do recorte de 24/09; não foram medidos novamente. O mapa vigente do MCP não substitui nem comprova a rota do Telegram.

> Data: 2026-09-24  
> Escopo: Telegram Bot API + MTProto user bridge + VPS runtime  
> Regra: `ONE_SYSTEM_ONLY=true`, `REUSE_BEFORE_CREATE=true`, `REALITY_IS_JUDGE=true`

## Veredito

O fluxo correto não cria um cérebro por bot. O Telegram é superfície de entrada/saída; o MTProto é bridge de conta pessoal; SOL coordena; Hermes/MCP executa; Reality Judge valida.

```text
CHEFE fala com SOL
SOL entende intenção
Capability Router escolhe papel/agente
Hermes/MCP executa
Security/Telegram notifica e responde
MTProto entra somente quando precisar da conta pessoal
Reality Judge valida
SOL devolve ao CHEFE
```

O fluxo proibido é:

```text
cada bot vira um cérebro próprio
cada bot decide sozinho
cada bot cria regra própria
```

## Diagrama canônico

```mermaid
flowchart TD
  CHEFE[CHEFE / SEGREDO] --> SOL[SOL / Orquestrador]
  SOL --> ROUTER[Capability Router]

  ROUTER --> SECURITY[Security / Guardião<br/>Bot API]
  ROUTER --> GREG[Greg<br/>Auditoria determinística]
  ROUTER --> IAN[Ian<br/>Guardrails]
  ROUTER --> GEOFF[Geoff<br/>Loops]
  ROUTER --> DEX[Dex<br/>Deploy]
  ROUTER --> HERMES[Hermes / MCP<br/>Executor]
  ROUTER --> MTPROTO[MTProto user bridge<br/>scripts/telegram-mtproto/server.js]

  SECURITY --> NOTIFY[Notificação / conversa / painel]
  MTPROTO --> USERSESSION[Conta pessoal Telegram<br/>session.txt fora do Git]
  HERMES --> VPS[VPS Runtime]
  VPS --> HEALTH[/health :8790]
  HEALTH --> JUDGE[Reality Judge]
  JUDGE --> SOL
  SOL --> CHEFE

  JUDGE -. bloqueia .-> FALSEGREEN[Falso-verde]
  FALSEGREEN -. não promove .-> SOL
  %% CD26_INFRA_SCOPE: distinguir o health do recorte MTProto do MCP atual
  CD26_HIST["Health :8790 / MTProto: recorte 24/09<br/>estado atual nao medido"]
  CD26_EP["Contabo / EasyPanel Docker"]
  CD26_MCP["MCP prod :9100<br/>health 200 em 06/12"]
  CD26_H["Hermes :8642<br/>API pendente"]
  CD26_HIST -.-> HEALTH
  VPS -. "resolver owner atual" .-> CD26_EP
  CD26_EP --> CD26_MCP
  CD26_EP --> CD26_H
  CD26_MCP -. "DNS / URL pendentes" .-> CD26_H
  CD26_MCP -. "prova apenas do MCP" .-> JUDGE
  click CD26_EP "https://github.com/ServerVpss/CentralDark/blob/main/CentralDark-Core/infra/easypanel/README.md" "Infraestrutura atual"
    classDef cd26hist fill:#e8e8e8,stroke:#777,color:#444,stroke-dasharray:5 5
    classDef cd26pending fill:#fff3d4,stroke:#aa791e,color:#543b13
    classDef cd26ok fill:#e3f3e8,stroke:#38844a,color:#173d24
  class HEALTH,CD26_HIST cd26hist
  class CD26_MCP cd26ok
  class CD26_H cd26pending
```

## Estado medido nesta cristalização

```text
MTPROTO_SOURCE = PASS
MTPROTO_PROCESS = ONLINE no perfil PM2 remoto medido
PORTA_8790 = PASS
HEALTH = PASS
CONFIG_TELEGRAM = CONFIG_BLOCKED até credenciais existirem
CONTA_PESSOAL = UNKNOWN até login MTProto ser confirmado
OWNER_CANONICO_PM2 = PENDENTE_RECONCILIAR
```

Payload vivo observado no `/health`:

```json
{
  "ok": true,
  "service": "telegram-mtproto",
  "transport": "TELEGRAM_MTPROTO_DIRECT",
  "configured": false,
  "status": "CONFIG_BLOCKED",
  "hasSession": false
}
```

## Patch lógico versionado

O `scripts/telegram-mtproto/server.js` não deve encerrar o processo quando `TELEGRAM_APP_API_ID` ou `TELEGRAM_APP_API_HASH` estiverem ausentes. A forma segura é subir em modo `CONFIG_BLOCKED`, responder `/health`, bloquear `/start` e `/confirm` com HTTP 503 e manter segredo fora do Git.

Esse comportamento preserva observabilidade sem fingir que a conta pessoal está conectada.

## Invariantes

- `CONFIG_BLOCKED != READY`
- `PROCESSO_ONLINE != CONTA_CONECTADA`
- `HEALTH_200 != LOGIN_PASS`
- `BOT_API != MTPROTO`
- `MTProto != cérebro novo`
- `Security/SOL/Greg/Ian/Geoff/Dex = papéis/superfícies`, não owners paralelos
- `session.txt` fica fora do Git
- `REALITY_IS_JUDGE`

## NEXT_CURSOR

```text
1. Reconciliar PM2 do perfil remoto com owner canônico sem matar processo vivo.
2. Confirmar variáveis TELEGRAM_APP_API_ID / TELEGRAM_APP_API_HASH fora do Git.
3. Testar /health :8790 depois da reconciliação.
4. Só então conectar conta pessoal via /start + /confirm.
5. Registrar receipt com HEAD, PID, PM2_HOME, health payload e decisão READY/CONFIG_BLOCKED.
```
