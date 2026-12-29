---
title: "GITHUB LABELS OPERACIONAIS"
date: 2026-08-27
tags: ["consciencia"]
updated: 2026-09-09
---

# Labels Operacionais CentralDark

## Identidade e autoridade

```text
SEGREDO/CHEFE = humano e autoridade final
SOL = coordenadora
HERMES = papel histórico/operacional quando aplicável
MODELO = capacidade substituível
REALIDADE = juiz
```

Label roteia trabalho; **nunca concede autoridade humana**.

A autorização humana canônica é:

```text
👑 PERMITO-SEGREDO
```

`expressão de autorização revogada`, `expressão de autorização revogada` e outros aliases históricos não pertencem à taxonomia operacional ativa. O histórico permanece nos registros antigos, sem promover HERMES/modelo/bot a autoridade.

## Regra model-neutral

A CentralDark não deriva obrigação, capacidade, permissão, Writer ou rota operacional a partir do nome do modelo.

```text
MODEL_NAME = PROVENIENCIA_OPCIONAL
MODEL_NAME != AUTHORITY
MODEL_NAME != CAPABILITY
MODEL_NAME != WRITER_LEASE
MODEL_NAME != ROUTING_KEY
MODEL_NAME != PROMOTION_GATE

ROUTING_INPUT = INTENCAO + ESCOPO + CAPACIDADES_NECESSARIAS + SUPERFICIE + PERMISSOES + WRITER_SCOPE
```

As labels `🧠 AGENTE-*` permanecem aceitas somente para proveniência/auditoria histórica e compatibilidade. Elas não entram no baseline obrigatório, não escolhem executor e não podem bloquear ou liberar promoção.

## Padrão operacional global (TODO PR elegível)

Não é opcional e não vale só para um PR. O motor de autonomia materializa o padrão em **todos** os PRs com recibo válido.

```text
SELO_CANONICO_DE_PROMOCAO
= 👑 PERMITO-SEGREDO
+ 🔄 GIT
+ 🤖 AUTO

BASELINE_OPERACIONAL
= 🟡 IA-PRECISA-REVISAR

PADRAO_COMPLETO = SELO + BASELINE
```

Capacidades são expressas por labels funcionais quando materiais ao escopo:

```text
🤖 IA-PESQUISAR
🤖 IA-REVISAR
🤖 IA-VALIDAR
🤖 IA-DOCUMENTAR
🤖 IA-EXECUTAR
🤖 IA-INFRA
🤖 IA-FRONTEND
🤖 AGENTIC-DEVOPS
🔧 SELF-HEAL
```

Owner: `scripts/github-autonomia-varredura.mjs` (`requiredOperationalLabels` + promote sweep).

```text
PR_ELEGIVEL + RECIBO_VALIDO
→ materializa labels faltantes do PADRAO_COMPLETO
→ recheck autonomia
→ só então promove
```

O campo `Writer:` continua necessário como receipt de caneta/lease/proveniência no escopo, mas o texto desse campo não adiciona requisito por marca/modelo.

## Resultado confirmado de PR

A confirmação visual canônica é:

```text
✅ PR CONFIRMADO
```

Ela fica semanticamente **ao lado** de `👑 PERMITO-SEGREDO`, mas representa outra camada:

```text
👑 PERMITO-SEGREDO = AUTORIDADE HUMANA DELEGADA / INTENÇÃO
✅ PR CONFIRMADO   = RESULTADO DERIVADO APÓS PROVA OBSERVADA
🟢 SUCESSO         = RESULTADO PÓS-MERGE DO PROMOTOR
```

`✅ PR CONFIRMADO` e `🟢 SUCESSO` **nunca** entram no selo de entrada. O CI só materializa confirmação depois de observar, no mesmo PR:

```text
PR_MERGED=true
+ 👑 PERMITO-SEGREDO presente
+ 🟢 SUCESSO presente
+ comentário canônico de promoção presente
+ HEAD_PROVADO == PR.head.sha
+ MERGE_SHA == PR.merge_commit_sha
+ JUDGE_RECEIPT_SHA256 = 64 hex válido
→ ✅ PR CONFIRMADO
```

```text
PR_CONFIRMED_IS_DERIVED_RESULT=true
PR_CONFIRMED_IS_AUTHORITY=false
PR_CONFIRMED_IS_PROMOTION_INPUT=false
PR_CONFIRMED_CANNOT_SELF_PROVE=true
UNKNOWN != CONFIRMED
```

Owner do mecanismo: `scripts/github-pr-confirmado-label.mjs`, executado dentro de `.github/workflows/autonomia-promocao.yml` depois do promotor canônico.

## PARECE RESENHA, MAS É SÉRIO

A etiqueta canônica de integridade de pacote é:

```text
🕊️ POMBO-CHECKSUM OBRIGATÓRIO DE PACOTE
```

Aplica-se quando PR, issue ou handoff produz ou transporta **pacote/material verificável**. Ela sinaliza que a entrega exige checksum, receipt e proveniência; não se aplica indiscriminadamente a todo conteúdo.

```text
PACKAGE_OR_MATERIAL_HANDOFF
→ 🕊️ POMBO-CHECKSUM OBRIGATÓRIO DE PACOTE
→ CONTENT_SHA256 / SHA256SUMS.txt
→ RECEIPT + PROVENIÊNCIA
→ CONTRAPROVA quando material

LABEL = SINAL DE REQUISITO
LABEL_PRESENT != CHECKSUM_VALID
HASH_MATCH = BYTE_IDENTITY
CHECKSUM != PROVA_SEMÂNTICA
REALIDADE = JUIZ
```

O pombo é linguagem cultural da Casa. A integridade byte-a-byte e a continuidade verificável são o contrato técnico. **Parece resenha, mas é sério.**

## Lei do catálogo

```text
UMA_SEMÂNTICA = UMA_LABEL_CANÔNICA
LABEL_OPERACIONAL = MAIÚSCULAS
ALIAS_LEGADO = MIGRAR_ANTES_DE_APAGAR
SEM_CONSUMIDOR + SEM_ROTEAMENTO + SEM_VALOR_OPERACIONAL = REMOVER
PADRAO_OPERACIONAL_APLICA_A_TODO_PR_ELEGIVEL=true
MODEL_LABEL_IS_PROVENANCE_ONLY=true
```

`🧠 AGENTE-LOVABLE` e `assign:lovable` são obsoletos e não recebem novos trabalhos.

## Núcleo canônico

### Autoridade / estado / capacidade

- `👑 PERMITO-SEGREDO`
- `✅ PR CONFIRMADO`
- `🕊️ POMBO-CHECKSUM OBRIGATÓRIO DE PACOTE`
- `🔄 GIT`, `🔄 GIT-DIVERGÊNCIA`
- `🤖 AUTO`, `🤖 AGENTIC-DEVOPS`, `🤖 IA-DOCUMENTAR`, `🤖 IA-EXECUTAR`, `🤖 IA-FRONTEND`, `🤖 IA-INFRA`, `🤖 IA-PESQUISAR`, `🤖 IA-REVISAR`, `🤖 IA-VALIDAR`
- `🐞 BUG`, `♻️ DUPLICADO`, `✨ MELHORIA`, `❓ DÚVIDA`, `🆘 AJUDA-NECESSÁRIA`, `🌱 BOM-PARA-INICIAR`, `🎨 FRONTEND`, `📚 DOCS`
- `🔐 SEGURANÇA`, `🔧 SELF-HEAL`, `🔴 ERRO`, `🔴 FALTA-EVIDÊNCIA`, `🔴 PRIORIDADE-ALTA`, `🔴 RISCO-SERVIDOR`, `🛠️ INFRA`
- `🛡️ SENTINELA`, `🟡 ATENÇÃO`, `🟡 IA-PRECISA-REVISAR`, `🟡 PENDÊNCIA`, `🟡 PRIORIDADE-MÉDIA`
- `🟢 CORREÇÃO-SEGURA`, `🟢 PRIORIDADE-BAIXA`, `🟢 PRONTO-PARA-IA`, `🟢 SUCESSO`, `🟢 SUPABASE`
- `🕸️ GRAPHIFY`, `🚫 INVÁLIDO`, `🧊 NÃO-FAZER`, `🧊 PARADO`, `🧩 DIVERGÊNCIA`, `🧭 PAINEL`, `SUPERSEDED`

### Proveniência histórica opcional

- `🧠 AGENTE-CHATGPT`, `🧠 AGENTE-CLAUDE`, `🧠 AGENTE-CODEX`, `🧠 AGENTE-GROK`, `🧠 AGENTE-HERMES`, `🧠 AGENTE-JARVIS`, `🧠 AGENTE-SENTINELA`, `🧠 AGENTE-SUPABASE`

Essas labels não participam de decisão de autoridade, capacidade, Writer lease, roteamento obrigatório ou gate de promoção.

## Alias legado → canônico

```text
assign:chatgpt      → 🧠 AGENTE-CHATGPT   (proveniência somente)
assign:claude       → 🧠 AGENTE-CLAUDE    (proveniência somente)
assign:codex        → 🧠 AGENTE-CODEX     (proveniência somente)
assign:grok         → 🧠 AGENTE-GROK      (proveniência somente)
assign:supabase-bot → 🧠 AGENTE-SUPABASE  (proveniência somente)
auto                 → 🤖 AUTO
bug                  → 🐞 BUG
p1                   → 🔴 PRIORIDADE-ALTA
p2                   → 🟡 PRIORIDADE-MÉDIA
p3                   → 🟢 PRIORIDADE-BAIXA
sentinela            → 🛡️ SENTINELA
stale                → 🧊 PARADO
superseded           → SUPERSEDED
permito-segredo      → 👑 PERMITO-SEGREDO
📚 DOC               → 📚 DOCS
```

## Catálogo físico GitHub

No GitHub existe **uma etiqueta física por significado**. Compatibilidade com nomes antigos acontece na entrada, antes de tocar no catálogo.

```text
GITHUB_LABEL_CATALOG_CANONICAL_ONLY=true
CANONICAL_AUTHORITY_LABEL=👑 PERMITO-SEGREDO
LEGACY_AUTHORITY_TEXT_ALIAS=permito-segredo
LEGACY_AUTHORITY_PHYSICAL_LABEL=false
CANONICAL_CODEX_PROVENANCE_LABEL=🧠 AGENTE-CODEX
LEGACY_CODEX_TEXT_ALIAS=codex
LEGACY_CODEX_PHYSICAL_LABEL=false
ALIAS_COMPATIBILITY_REMAINS_AT_INGRESS=true
MIGRATE_EXISTING_USAGE_BEFORE_DELETE=true
NEVER_CREATE_SECOND_PHYSICAL_ALIAS_LABEL=true
```

Assim, agentes e integrações antigas ainda podem dizer `permito-segredo` ou `codex`; o normalizador converte para `👑 PERMITO-SEGREDO` ou `🧠 AGENTE-CODEX`. O GitHub, porém, guarda somente a forma canônica. Isso preserva compatibilidade sem manter etiquetas duplicadas.

## Enforcement global de entrada

O catálogo é único; cada superfície apenas adapta a entrada. O comportamento deve ser o mesmo para humano, bot, modelo, MCP CentralDark, HUB ou cliente futuro que passe pelo contrato da Casa.

```text
LABEL_RECEBIDA
→ trim
→ comparação case-insensitive para aliases conhecidos
→ alias conhecido: converter para destino canônico
→ alias de autoridade SEGREDO: 👑 PERMITO-SEGREDO
→ alias de autoridade HERMES: descartar
→ assign:* conhecido: preservar somente como proveniência, nunca roteamento/gate
→ assign:* desconhecido: descartar, não inventar agente
→ dedupe
→ GitHub recebe somente o conjunto normalizado
```

Regras de integração:

```text
GITHUB_UI/API/BOTS → catálogo GitHub canônico
MCP_CENTRALDARK → normaliza labels antes de criar issue no GitHub
HUB → usa o MCP canônico; não cria segundo motor de labels
AUTHORITY_APPROVAL → normaliza a label observada antes de decidir autorização
CANONICAL_VISUAL_LABEL=👑 PERMITO-SEGREDO
TEXT_ALIAS=permito-segredo
TEXT_ALIAS_IS_COMPATIBILITY_NOT_SECOND_LABEL=true
CONFIRMED_RESULT_LABEL=✅ PR CONFIRMADO
CONFIRMED_RESULT_LABEL_IS_NOT_AUTHORITY=true
OPERATIONAL_STANDARD_IS_GLOBAL=true
MODEL_NAME_IS_PROVENANCE_ONLY=true
CAPABILITY_ROUTING_IS_MODEL_NEUTRAL=true
```

O HUB já descobre ferramentas pelo MCP; portanto herda a semântica do tool GitHub existente. Não duplicar catálogo, regra de autoridade ou normalizador dentro da interface.

```text
SURFACE_IS_ADAPTER_NOT_AUTHORITY=true
LABEL_NORMALIZATION_IS_INGRESS_CONTRACT=true
ONE_LABEL_SEMANTIC_ONE_CANONICAL_NAME=true
```

## Issue não é memória

```text
EVENTO
→ fingerprint
→ existe ferida material equivalente?
   SIM → atualizar evidência existente
   NÃO → provar materialidade
         → só então criar issue

CAUSA SUMIU
→ comprovar
→ fechar quando a política permitir
```

Workflow vermelho sozinho não cria automaticamente uma nova ferida. `SKIPPED`, `UNKNOWN`, `PENDING`, ausência de erro ou alerta histórico não são `PASS`.

## Regra final

```text
LABEL = SINAL
INTENÇÃO = SEGREDO/CHEFE
ESTADO = EVIDÊNCIA
EXECUÇÃO = CAPACIDADE AUTORIZADA
MODELO = PROVENIÊNCIA SUBSTITUÍVEL
REALIDADE = JUIZ

👑 = AUTORIDADE
🔄 + 🤖 + 🟡 = PADRÃO OPERACIONAL GLOBAL
🧠 AGENTE-* = PROVENIÊNCIA OPCIONAL
🟢 / ✅ = RESULTADO (pós-prova)
```

---

## Conexões Rápidas

- [[00-LEIA-PRIMEIRO]] — portão de entrada
- [[MAPA-DO-CEREBRO]] — visão geral
- [[CONSCIENCIA]] — documento mestre