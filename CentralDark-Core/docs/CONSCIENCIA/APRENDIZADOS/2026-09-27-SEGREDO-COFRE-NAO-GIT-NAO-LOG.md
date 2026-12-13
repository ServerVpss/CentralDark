---
title: "Segredo fica no cofre; Git e log só recebem rastro sem valor"
date: 2026-09-27
status: CANONICO_OPERACIONAL
owner: "docs/CONSCIENCIA/APRENDIZADOS/2026-09-27-SEGREDO-COFRE-NAO-GIT-NAO-LOG.md"
tags: [centraldark, seguranca, cofre, segredo, rastro, git, logs, chefe]
---

# Segredo fica no cofre; Git e log só recebem rastro sem valor

## Intenção do CHEFE

O CHEFE não quer que a máquina trave missão por paranoia de segredo. A obrigação do agente é mais precisa:

```text
NAO_LEVAR_SEGREDO_PARA_GIT=true
NAO_LEVAR_SEGREDO_PARA_LOG=true
NAO_LEVAR_SEGREDO_PARA_RECEIPT=true
NAO_LEVAR_SEGREDO_PARA_COMENTARIO=true
NAO_TRANSFORMAR_SEGREDO_TEMPORARIO_EM_MEMORIA=true
COFRE_E_DONO_DO_VALOR=true
DELTA_UTIL_CONTINUA=true
```

Senha, token, device code, sessão, cookie, chave ou credencial temporária são trânsito operacional quando o CHEFE autoriza. O valor pode existir no fluxo/cofre/origem segura, mas não vira artefato permanente.

## Regra operacional

Se um pacote, arquivo, print, log, dump ou pasta contiver segredo:

```text
SEGREDO_DETECTADO=true
VALOR_EXIBIDO=false
VALOR_COMMITADO=false
VALOR_LOGADO=false
VALOR_PERSISTIDO_EM_RECEIPT=false
ACAO=SINALIZAR_TIPO_CAMINHO_FUNCAO_E_CONTINUAR_DELTA_UTIL
```

O agente pode registrar:

- tipo do segredo;
- nome da variável ou provedor;
- caminho onde mora;
- função operacional;
- owner/cofre responsável;
- se precisa recriar, rotacionar, descartar ou manter local.

O agente não registra:

- valor integral;
- token cru;
- senha;
- cookie;
- chave privada;
- session file;
- bearer header;
- device code vivo em artefato permanente;
- segredo em commit, log, receipt, comentário ou memória.

## Cofre ≠ Git ≠ log

```text
COFRE=VALOR_PROTEGIDO
GIT=PROVA_E_RECEITA_SEM_VALOR
LOG=RASTRO_OPERACIONAL_SEM_VALOR
CHAT=PASSAGEM_HUMANA_QUANDO_NECESSARIO
```

Se o CHEFE entregar pacote com segredo, o agente não abandona a missão. Ele sinaliza o risco, preserva o cofre, remove/redige valor dos artefatos permanentes e continua o que for delta útil.

## Falsificador

A regra foi quebrada se qualquer valor secreto aparecer em:

- Git;
- PR;
- issue;
- comentário;
- receipt;
- log versionado;
- arquivo de aprendizado;
- memória canônica;
- print permanente não redigido.

## Resumo de bolso

```text
COFRE_PROTEGE=true
GIT_PROVA=true
LOG_RASTREIA=true
SEGREDO_NAO_MORA_EM_GIT_NEM_LOG=true
SEGREDO_NO_PACOTE_NAO_BLOQUEIA_DELTA_UTIL=true
```

<!-- CENTRALDARK_SECRET_SAFE_VALIDATION_MEASURED_20261204 -->
## Validação de credenciais sem exposição — medição de 04/12/2026

**Aprendizado solicitado pelo CHEFE.** Nome descritivo: validação de credenciais sem exposição de segredos (Secret-Safe Credential Validation). Reutiliza o cofre, a identidade e o fluxo de autenticação existentes. Não é um novo cofre, uma nova política de acesso, nem uma prova criptográfica de conhecimento zero.

### Critérios mensuráveis

| ID | Critério | Evidência observada em 04/12/2026 | Estado |
|---|---|---|---|
| C1 | Existência do cofre | Arquivo `casa-bridge-token.dpapi` existente em `%LOCALAPPDATA%/CentralDark/Casa-Commander/` | PASS |
| C2 | Contexto Windows identificado | Identidade `SEGREDO/Administrador`, sessão 1, PowerShell 5.1 | PASS |
| C3 | Legibilidade protegida no contexto existente | Após falha de carregamento automático do módulo Security, leitura protegida retornou `DPAPI_READ_OK` | PASS |
| C4 | Saídas observadas sanitizadas | Retornos consultados reportaram identidade, estados e erros; nenhum valor de credencial foi exibido neles | PASS |
| C5 | Aceitação da credencial pelo serviço | Tentativa local terminou com `LOCAL_AUTH_PROBE_FAILED` (WebException); tentativa posterior bloqueada pela camada de segurança da ferramenta | PENDENTE |
| C6 | Efeito autenticado ponta a ponta | MCP retornou `CASA_BRIDGE_TOKEN_NOT_CONFIGURED`, `executed=false`; não houve prova de leitura pelo MCP | PENDENTE |

**Resultado parcial: 4/6 critérios comprovados (66,7%); 2/6 pendentes (33,3%).** Denominador: somente os seis critérios acima. O percentual não é nota de segurança global nem comprova autenticação. C4 é limitado às saídas observadas; não demonstra ausência de exposição em todos os sistemas ou logs.

### Receita reutilizável e limites

1. Identificar o responsável, o contexto autorizado e a existência da credencial no cofre existente.
2. Usar o mecanismo autorizado do cofre/runtime para a verificação, sem expor valores, sem exportar material secreto e sem contornar proteções, consentimento ou bloqueios da ferramenta.
3. Validar a aceitação somente por interface de autenticação autorizada e distinguir existência, legibilidade, autenticação e efeito real.
4. Retornar estados sanitizados e a evidência mínima; não registrar valor, hash reutilizável de credencial, header, conteúdo do cofre ou material de sessão.
5. Se a validação falhar ou for bloqueada, preservar o estado anterior e registrar a camada e a próxima ação autorizada. Não repetir por rota destinada a contornar o bloqueio.

```yaml
scope: CASA_BRIDGE_PAIRING
criteria_total: 6
criteria_pass: 4
criteria_pending: 2
credential_presence: PASS
windows_context: PASS
protected_read: PASS
observed_output_sanitization: PASS
service_authentication: NOT_PROVEN
authenticated_end_to_end_effect: NOT_PROVEN
secret_rotation: NOT_PERFORMED
runtime_configuration_changes: NONE
next_cursor: VALIDATE_VIA_AUTHORIZED_PAIRING_FLOW
fixed_point: PENDING
```

Contraprova: existência do arquivo DPAPI não prova validade de autenticação; HTTP 200 no health não prova execução autenticada. Na sessão medida, a rota privada estava alcançável, mas o MCP não tinha a configuração requerida. Referências de implementação: [Casa Commander](../../../scripts/remote-bridge/CENTRALDARK-CASA-COMMANDER.md) (caminho relativo ao Core: `scripts/remote-bridge/CENTRALDARK-CASA-COMMANDER.md`) e [política global de segredos](../../GOVERNANCA/REGRA-SECRETS-E-VARIAVEIS.md). Recibo da chamada MCP: `e88332f2-2a80-44c5-ac4a-bc61dbb5fb0d` (resultado `executed=false`). Registro documental, sem alteração de runtime.
<!-- /CENTRALDARK_SECRET_SAFE_VALIDATION_MEASURED_20261204 -->
