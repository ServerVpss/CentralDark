# Arquitetura

```mermaid
flowchart TD
  A["!CENTRALDARK + #ACORDAR"] --> B["Coletor Casa"]
  A --> C["Heartbeat VPS"]
  A --> D["GitHub main/issues/PRs"]
  A --> E["Screenpipe read-only"]
  B --> F["Ledger SQLite + hash chain"]
  C --> F
  D --> F
  E --> F
  F --> G["Policy + contraprova"]
  G -->|"2 amostras estáveis"| H["Fixed Point Receipt"]
  G -->|"FAIL/BLOCKED/STALE"| I["Reconciliar e medir de novo"]
  %% CD26_INFRA_SCOPE: delimitar heartbeat e autenticação
  CD26_SOURCE["Owner SSH e runtime medidos<br/>Windows contabo / EasyPanel"]
  CD26_SSH["SSH exit 0 sem prompt<br/>prova administrativa"]
  CD26_HEALTH["MCP :9100 / health 200<br/>prova local de 06/12"]
  CD26_H["Hermes :8642<br/>DNS e binding pendentes"]
  CD26_SOURCE -. "resolver alvo" .-> C
  CD26_SOURCE --> CD26_SSH
  CD26_SOURCE --> CD26_HEALTH
  CD26_HEALTH -. "nao prova API Hermes" .-> CD26_H
  CD26_H -. "UNKNOWN ou FAIL no escopo" .-> I
  click CD26_SOURCE "https://github.com/ServerVpss/CentralDark/blob/main/CentralDark-Core/docs/CONSCIENCIA/05-SSH-VPS.md" "Mapa SSH CURRENT"
  click CD26_HEALTH "https://github.com/ServerVpss/CentralDark/blob/main/CentralDark-Core/infra/easypanel/README.md" "Mapa do runtime"
  classDef cd26pending fill:#fff3d4,stroke:#aa791e,color:#543b13
  class CD26_H cd26pending
```

O Fabric não cria outro cérebro. Ele estende os contratos do Trigger Fabric já presentes no
CentralDark e fornece a peça executável que faltava: um denominador temporal único.

## Invariantes

1. Um escritor por escopo, com lease.
2. Nenhum `UNKNOWN`, `BLOCKED` ou `STALE` vira verde.
3. Screenpipe é sensor, nunca autoridade de merge.
4. Segredos entram por ambiente e são redigidos antes do ledger.
5. Main só muda por PR provado no mesmo HEAD.
6. Duas amostras iguais são o mínimo; aumente para três em ambientes instáveis.
