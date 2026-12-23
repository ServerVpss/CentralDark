---
name: centraldark-hub-credential-control-plane
description: Use quando o CHEFE trabalhar com Hub, conectores, OAuth, API keys temporarias, providers, Abacus, Tailscale, Supabase, Gmail, GitHub, Google Drive, Casa/VPS ou catalogo de modelos pelo painel CentralDark.
metadata:
  type: operational
  version: "1.0"
  owner: SEGREDO/CHEFE
centraldark_autosync: true
centraldark_autosync_policy: main-runtime-lock
oracle_review_on_change: true
---

# CENTRALDARK HUB CREDENTIAL CONTROL PLANE

## Quando usar

Use quando a intencao for conectar provider/capacidade pelo owner autorizado existente, testar rota, aplicar credencial temporaria, trocar token ou validar modelos. O HUB legado foi aposentado; não recriá-lo.

## Regra curta

```text
CHEFE -> OWNER_AUTORIZADO -> CONNECTOR -> OWNER_SECRET_OR_OAUTH -> TEST -> EFFECT -> RECEIPT_SEM_VALOR
```

## Secret transit

- usar somente no owner pedido;
- nao ecoar segredo;
- nao commitar segredo;
- nao gravar valor em receipt;
- nao transformar segredo em memoria;
- nao levar segredo para Git, log, PR, issue, comentario ou artefato permanente;
- se pacote vier com segredo, sinalizar tipo/caminho/funcao sem valor e continuar o delta util;
- cofre/local/origem segura sao donos do valor; Git guarda prova e receita sem valor;
- limpar logs sob controle quando aplicavel;
- registrar apenas provider, owner, destino, status e resultado.

```text
SEGREDO_DETECTADO=true
VALOR_EXIBIDO=false
VALOR_COMMITADO=false
VALOR_LOGADO=false
VALOR_PERSISTIDO_EM_RECEIPT=false
COFRE_E_DONO_DO_VALOR=true
DELTA_UTIL_CONTINUA=true
```

## Leitura de status

```text
CONNECTED = conexao/canal visivel
ACTIVE_MASKED = segredo existe no painel com mascara
HTTP_200 = endpoint respondeu
MODEL_COUNT = inventario respondeu
PASS = somente quando a chamada real do escopo passa
UNKNOWN = tudo que ainda nao foi testado no runtime/owner real
```

## Cadeados

```text
HUB_CONNECTED != PROVIDER_RUNTIME_PASS
OAUTH_ACTIVE != TOOL_CALL_PASS
MODEL_COUNT != MODEL_ROUTE_PASS
HTTP_200 != FEATURE_READY
SESSION_EXPIRED = LOGIN_REQUIRED_NOT_FAILURE
UNKNOWN != PASS
```

## Donos

- contrato de segurança: `docs/CONSCIENCIA/04-MCP-E-CONECTORES/BOAS-PRATICAS-MCP.md`
- executor: `apps/modulos/mcp` e owner autorizado de cada conector, sem novo dispatcher.
- receipts sem segredo: RASTRO existente; registros antigos no histórico Git.

## Recuperacao de credenciais de provedor — evidência por campo

Reutilizar o controlador do provedor e o cofre/owner existentes. Resolver a
intenção, o destino e o binding autorizado antes de testar. Não criar cofre,
dispatcher ou login paralelo. Não pedir valores de segredos no chat.

Contabo: o owner `scripts/vps/contabo-control.py` usa
`CONTABO_CLIENT_ID`, `CONTABO_CLIENT_SECRET`, `CONTABO_API_USER`,
`CONTABO_API_PASSWORD` e `CONTABO_AUTH_URL` para autenticação;
`CONTABO_API_BASE` é exigido separadamente para chamadas de API.
O nome legado `CLIENTSECRETCONTABO` não substitui o binding canônico
`CONTABO_CLIENT_SECRET`; resolver a equivalência no owner autorizado,
sem copiar ou expor o valor. Não assumir que um alias já está configurado.

- Reutilizar presença/binding comprovados; distinguir o campo ausente de
  autenticação rejeitada, token ausente ou chamada de API ainda não testada.
- Usar a saída sanitizada `MISSING_ENV` para isolar somente os campos que
  faltam. Pode haver mais de um campo; `password` não é universalmente
  o único bloqueio. Não variar credenciais por tentativa e erro.
- Quando a intervenção humana for indispensável, usar o gate seguro
  existente, sem solicitar ou registrar o segredo no chat. Manter
  aprovação de plataforma e autorização efetiva do alvo.
- `auth` real pode fazer chamada de rede; só executar com autorização
  e destino verificados. Seu PASS não prova a feature/API solicitada.

Contraprova Ômega, 03/12/2026: funções `env`, `die`, `get_token` e
`api_get` extraídas por AST do blob
`aa963a8a686344879792b291dc8d7f903b1da2a2`, executadas na Contabo com
ambiente sintético e sem rede/credenciais reais: todos os campos ausentes,
somente password ausente e API base ausente, 3/3 PASS. Esta prova delimita
a classificação do bloqueio, não autenticação real, persistência de
credencial ou efeito no provedor.
