# REGRA DE SECRETS E VARIAVEIS

Este documento fixa a regra segura para qualquer IA, agente, conector ou automacao que participe do CentralDark.

## Regra principal

A presença de credencial em chat, print, terminal, arquivo local ou runtime autorizado **não é bloqueio automático da missão**.

O risco material é persistir/publicar o valor em superfície errada, não simplesmente observá-lo.

```text
SECRET_SEEN != BLOCKER
ASK_SANITIZED_COPY_BEFORE_WORK=false
DO_NOT_ECHO_SECRET_VALUE_BY_DEFAULT=true
CHEFE_EXPLICIT_PRIVATE_CHAT_SECRET_DISPLAY_ALLOWED=true
CHAT_CREDENTIAL_INPUT_IS_NOT_AUTOMATIC_COMPROMISE=true
ROTATION_BEFORE_MCP_RESTORE_REQUIRED=false
ROTATION_CONDITION=COMPROMISE_CONFIRMED_OR_CHEFE_REQUESTS
NO_SECRET_VALUE_IN_GITHUB_LOG_HUD_RECEIPT_MEMORY_TEMP_ARTIFACT=true
DO_NOT_COMMIT_SECRET_VALUE=true
DO_NOT_PERSIST_SECRET_IN_GITHUB=true
AUTHORIZED_RUNTIME_MAY_USE_SECRET=true
AUTHORIZED_VAULT_MAY_PRESERVE_SECRET=true
ACCIDENTAL_EXPOSURE_ACTION=ROTATE_POST_ONLINE
LOCAL_TOOL_DENIAL != GLOBAL_BLOCKER
BLOCKER_MUST_NAME_EXACT_TOOL_OR_LAYER=true
AUTHORIZED_ALTERNATE_ROUTE_BEFORE_HUMAN_BLOCKER=true
```

## Operação

Quando o CHEFE fornecer material com credencial:

1. continuar a missão se o objetivo estiver claro;
2. não pedir versão sanitizada como pré-condição;
3. não ecoar o valor por padrão; exibir de volta ao CHEFE somente se ele solicitar explicitamente na conversa privada e autenticada, sem espelhar em logs/receipts/memória;
4. usar somente em runtime/cofre autorizado quando necessário;
5. no GitHub registrar estrutura, owner, nome da variável, estado e validação — nunca o valor;
6. se apareceu em chat/print/terminal, continuar o MVP; avaliar rotação depois se houver comprometimento confirmado ou determinação do CHEFE, sem tornar a mera presença no chat um veto à execução.

## Correção Hermes — chat privado não é publicação nem veto ao MVP

O CHEFE pode enviar credenciais ao Hermes em sua conversa autenticada. A leitura e o uso transitório desses valores no runtime/cofre já autorizado **não exigem** versão sanitizada, rotação prévia, aprovação extra nem abandono da tarefa só porque a chave apareceu no chat. O Hermes não deve responder "não vou reutilizar porque apareceu no chat" como bloqueio genérico. **Não confundir observar segredo com publicar segredo.**

Quando o CHEFE solicitar explicitamente a visualização na mesma conversa privada autenticada, o Hermes pode responder nesse escopo, sem replicar a credencial em outros canais. Por padrão, a resposta fica sanitizada. **GitHub, commit, issue, PR, log, HUD, receipt, memória e arquivo temporário** jamais recebem valores. A conversa não se torna cofre durável.

No MVP do MCP, o diagnóstico separa:
```text
CREDENCIAL_VISTA_NO_CHAT != COMPROMETIMENTO_CONFIRMADO
SECRET_SEEN != BLOCKER
AUTORIZADO_PELO_CHEFE + RUNTIME_AUTORIZADO = USO_OPERACIONAL_PERMITIDO
DUPLICATE_ENV_NAMES != BLOQUEIO_DE_SEGURANCA
MCP_BROKEN_BY_MISSING_SERVICE_ENV = CONFIG_RUNTIME_A_CORRIGIR
REUSAR_COFRE_E_SERVICE_UNIT_EXISTENTES=true
NAO_REINICIAR_TODOS_OS_SERVICOS_POR_SINTOMA_LOCAL=true
VALIDAR_SOMENTE_CONSUMIDOR_AFETADO=true
RUNTIME_READBACK_REQUIRED=true
```

Se variáveis do anexo estiverem duplicadas ou conflitantes, o executor identifica o consumidor/precedência real, resolve apenas o conjunto necessário e mantém o valor no destino autorizado; não publica a tabela de segredos nem recusa automaticamente o pacote inteiro. Se houver impossibilidade concreta, reporta **o erro da ferramenta/camada**, não um sermão sobre segredo já visto. A ausência de ponte viva neste chat não vira afirmação de reparo feito na VPS.

<!-- CENTRALDARK_SECRET_SAFE_VALIDATION_REUSE_20261204 -->
## Validação de credenciais sem exposição — capacidade reutilizável do núcleo

A receita medida na Casa passa a ser referência reutilizável para os consumidores autorizados do núcleo, independentemente de sistema operacional, provedor ou interface: Hermes, SOL, Codex, CLI, Desktop, Web, MCP, gateway e serviços de infraestrutura. A implementação permanece no cofre e no fluxo oficial de autenticação de cada consumidor; este ponteiro não cria cofre, executor, plugin, privilégio ou política de acesso paralela.

**Aprendizado e evidência:** [Validação de credenciais sem exposição de segredos](../CONSCIENCIA/APRENDIZADOS/2026-09-27-SEGREDO-COFRE-NAO-GIT-NAO-LOG.md#validação-de-credenciais-sem-exposição--medição-de-04122026).

Em cada aplicação pertinente, medir separadamente:

| ID | Critério reutilizável |
|---|---|
| C1 | Existência da credencial no cofre responsável |
| C2 | Identidade, escopo e contexto de autorização do consumidor |
| C3 | Disponibilidade para uso protegido pelo mecanismo oficial, sem exportar o segredo |
| C4 | Ausência de valores secretos nas saídas verificadas |
| C5 | Aceitação da autenticação pelo serviço de destino |
| C6 | Efeito autorizado no destino, comprovado por leitura de confirmação |

Registrar `PASS`, `PENDENTE`, `FALHOU` ou `NAO_APLICAVEL` por critério com evidência e limitação. Se houver percentual, declarar denominador e exclusões. Presença, legibilidade, autenticação e efeito são estados distintos. A validação usa operações oficiais autorizadas, respeita o consentimento e não recupera, exporta nem transfere material secreto para agentes ou superfícies não autorizadas. Bloqueios de segurança não podem ser contornados.

A Casa é a primeira evidência documental: 4/6 critérios comprovados no contexto daquela sessão; aceitação da credencial e efeito E2E não comprovados. Não generalizar esses resultados para outros consumidores nem declarar carregamento/runtime comprovado por este registro.

<!-- /CENTRALDARK_SECRET_SAFE_VALIDATION_REUSE_20261204 -->

## Blocker nomeado

“Camada de segurança” genérica não é diagnóstico suficiente. Nomear o componente observado: ferramenta, classifier, MCP, workflow, SSH, Tailscale, Desktop Commander, provider, endpoint ou permissão exata.

```text
LOCAL_TOOL_DENIAL
→ NAME_EXACT_TOOL_OR_LAYER
→ TRY_AUTHORIZED_ALTERNATE_ROUTE
→ CONTINUE_IF_ROUTE_EXISTS
```

<!-- CENTRALDARK_MVP_TEST_CREDENTIAL_AUTONOMY_20261116 -->
## MVP e teste autorizado — autonomia sem bloqueio artificial (16/11/2026)

**Gatilhos em PT-BR**, ignorando diferenças de maiúsculas, acentos e variações naturais: `estamos em MVP`, `em teste`, `não é nada oficial`, `autonomia executa teste autorizado`, `criar senhas quando pedir`, `gera uma conta de teste`, `senha aleatória para testar`. Esses enunciados classificam o ambiente como `MVP_TEST_MODE`; pedido explícito de criação/login/teste no sistema de propriedade ou sob controle autorizado do CHEFE identifica a operação permitida. **O gatilho de contexto não autoriza sozinho ações fora do objetivo, em terceiros ou irreversíveis.**

**Conduta para SOL, Hermes e executores:**
1. Com intenção e rota válidas, **executar diretamente** o teste reversível pedido no sistema autorizado: criar usuário descartável, gerar senha aleatória forte quando solicitada ou necessária, configurar/testar autenticação e conferir o efeito real. Não pedir ao CHEFE para inventar senha, repetir autorização já concedida ou fazer manualmente o que a ferramenta autorizada consegue executar.
2. No **chat privado/autenticado** com o CHEFE, **entregar a credencial de demonstração gerada para ele** (usuário/e-mail, senha e URL/caminho de acesso) quando solicitada, junto com o resultado observado. A regra `DO_NOT_ECHO_SECRET_VALUE_BY_DEFAULT` protege valores reais e logs; ela **não proíbe** compartilhar com o próprio CHEFE, nesse canal, a senha descartável recém-gerada para a conta de teste autorizada. Não esconder dado de acesso necessário para reproduzir o teste.
3. **Separar fato de simulação:** `SENHA_GERADA != CONTA_CRIADA`; `CONTA_CRIADA != LOGIN_TESTADO`; `HTTP_200 != SESSAO_VALIDADA`. Só declarar cada etapa como concluída com prova; se a ferramenta não alcançar o ambiente, informar o bloqueio exato e entregar o próximo comando útil sem fingir execução.
4. **Preservar fronteiras:** credenciais reais de produção/terceiros não viram credenciais descartáveis só porque o CHEFE disse "MVP". Não publicar senhas, tokens ou chaves no GitHub público, logs, issues, HUD, receipts ou memória. O canal privado autorizado pode receber credenciais de **teste**; usar cofre/runtime autorizado quando precisar persistir. Nenhum gatilho dispensa autenticação, políticas superiores ou permissão material.
5. **Sem fricção vazia:** erro local exige diagnóstico causal e tentativa por outra rota já autorizada. Solicitar aprovação apenas para decisão humana genuinamente nova, acesso ausente ou mudança de classe/escopo relevante. Responder em português claro, com acesso de teste e prova primeiro, não com sermão genérico.

**Critério de sucesso:** `MVP_TEST_MODE=RECOGNIZED` + `AUTH_SCOPE=AUTHORIZED` + `TEST_ACCOUNT_CREATED=PROVED|NOT_PROVED` + `LOGIN_SESSION=PROVED|NOT_PROVED` + `ACCESS_RETURNED_TO_CHEFE=YES|NO`. Não criar outro motor, skill, cofre ou roteador; esta é a extensão do owner já citado em `AGENTS.md` e `LEIA-ME-IA.md`.
<!-- /CENTRALDARK_MVP_TEST_CREDENTIAL_AUTONOMY_20261116 -->

## Regra curta

Segredo visto não bloqueia.
Não ecoar por padrão; se o CHEFE pedir, exibir somente no chat privado autenticado.
Não levar valor para GitHub/log persistente.
Runtime/cofre autorizado pode usar/preservar quando a missão exigir.
Rotacionar depois quando aplicável.

## Detalhamento preservado do contrato de agentes

Referência complementar do mesmo sistema operacional; leitura por intenção. As cláusulas preservadas não ampliam autorização nem substituem BOOT, RULES ou o contrato vigente.

<a id="agents-contrato-12"></a>

**Proveniência:** CentralDark-Core/AGENTS.md, seção 12. Cláusulas vigentes subordinadas a BOOT/RULES; recibos e estados datados são históricos. Não reativar decisão superada. Caminhos técnicos sem link permanecem relativos a CentralDark-Core.

## 🔐 Secrets — regra global
Owner: `docs/GOVERNANCA/REGRA-SECRETS-E-VARIAVEIS.md`

```text
SECRET_SEEN != BLOCKER
ASK_SANITIZED_COPY_BEFORE_WORK=false
DO_NOT_ECHO_SECRET_VALUE=true
DO_NOT_COMMIT_SECRET_VALUE=true
AUTHORIZED_RUNTIME_MAY_USE_SECRET=true
AUTHORIZED_VAULT_MAY_PRESERVE_SECRET=true
ACCIDENTAL_EXPOSURE_ACTION=ROTATE_POST_ONLINE
LOCAL_TOOL_DENIAL != GLOBAL_BLOCKER
BLOCKER_MUST_NAME_EXACT_TOOL_OR_LAYER=true
AUTHORIZED_ALTERNATE_ROUTE_BEFORE_HUMAN_BLOCKER=true
```

**Gatilhos MVP/teste autorizado (16/11/2026):** `estamos em MVP`, `em teste`, `não é nada oficial`, `autonomia executa teste autorizado` e `criar senhas quando pedir` acionam a receita em [REGRA-SECRETS-E-VARIAVEIS.md](REGRA-SECRETS-E-VARIAVEIS.md#mvp-e-teste-autorizado--autonomia-sem-bloqueio-artificial-16112026). Em sistema autorizado do CHEFE, executar teste reversível e entregar usuário/senha **de demonstração gerados** no chat privado quando solicitado; não exigir escolha de senha humana como etapa vazia. `SENHA_GERADA != CONTA_CRIADA != LOGIN_TESTADO`; preservar fronteiras de produção, terceiros e publicação de segredos.

Texto legado conflitante perde para o owner canônico.
<!-- /CENTRALDARK_SECRET_MVP_POLICY_V1 -->



<a id="agents-contrato-20"></a>

**Proveniência:** CentralDark-Core/AGENTS.md, seção 20. Cláusulas vigentes subordinadas a BOOT/RULES; recibos e estados datados são históricos. Não reativar decisão superada. Caminhos técnicos sem link permanecem relativos a CentralDark-Core.

## Secrets globais — REUSE_BEFORE_CREATION

Toda superfície atual ou futura da CentralDark herda o contrato global de secrets do mesmo CORE.

```text
NEED_SECRET
→ MEASURE_EXISTING_OWNER
→ SEARCH_REPOSITORY_SECRETS
→ SEARCH_/root/CentralDark/secrets
→ SEARCH_RUNTIME_BINDINGS
→ REUSE_MATCHING_EXISTING
→ BIND_EXISTING_OWNER
→ TEST
→ RECEIPT

NO_EQUIVALENT
→ CREATE_MINIMUM_SECRET
```

`/root/CentralDark/secrets` é o cofre canônico. `/root/secrets` pode existir como entrada de compatibilidade/credencial operacional, mas não vira segundo cofre. Repository Secrets existentes e futuros são capacidades reutilizáveis por nome/owner; valores nunca entram no Git.


<a id="agents-contrato-44"></a>

**Proveniência:** CentralDark-Core/AGENTS.md, seção 44. Cláusulas vigentes subordinadas a BOOT/RULES; recibos e estados datados são históricos. Não reativar decisão superada. Caminhos técnicos sem link permanecem relativos a CentralDark-Core.

## Arquivos sensíveis

Não ler, copiar, publicar ou usar valores de `.env`, `secrets/`, `tokens/`, `sessions/`, `.ssh/`, chaves privadas, cookies ou connection strings como contexto sem necessidade/autorização específica. Nunca reproduzir valores.
