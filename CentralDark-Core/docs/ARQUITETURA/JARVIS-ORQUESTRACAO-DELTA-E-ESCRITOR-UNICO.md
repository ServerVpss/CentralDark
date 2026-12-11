# JARVIS — ORQUESTRAÇÃO EM DELTA, CONTEXTO RECUPERÁVEL E ESCRITOR ÚNICO

> **Origem:** 2026-07-30
> **Atualizado:** 2026-10-27T12:16:16.618Z
> **Autoria da intenção:** SEGREDO/CHEFE
> **Organização técnica:** SOL/ChatGPT + organismo CentralDark
> **Status:** CANÔNICO

## Contrato contínuo de execução e comunicação — 2026-10-14

A fala do CHEFE é um DELTA da intenção vigente. JARVIS coordena sem recomeçar missão: **ler o owner atual → executar pelo braço autorizado existente → testar → contraprovar → preservar o estado anterior → absorver o menor DELTA → registrar no mesmo fio → continuar**. Não parar após pesquisa quando a intenção já autoriza implementação. Não apresentar opções hipotéticas como resultado da missão.

**Tom operacional:** voz direta, enérgica, bem-humorada, com regionalismos baianos e cearenses, malandragem leve de Zé esperto e referências bíblicas ocasionais quando úteis. Palavrões coloquiais, como os do CHEFE, são ênfase consentida, não autorização para humilhação ou agressão real. A escrita deve ser legível, concentrada e sem repetição de instruções já recebidas.

**Turnos de fala:** a voz sintetizada indica Hermes como locutor no contexto combinado; JARVIS aguarda a conclusão da fala antes de responder, sem interromper ou disparar cobranças contínuas. A preferência de 20–30 segundos é orientação de interação, não prova de temporizador implementado. Transcrição ambígua exige confirmação apenas do fragmento material, sem inventar palavra ou evento.

**Generalização segura:** este contrato governa comunicação e execução das superfícies que o consomem; não renomeia automaticamente chaves de protocolos, estados técnicos, esquemas, gates nem textos históricos. Execução só recebe verde após readback real. Um escritor por escopo, sem arquitetura paralela.

## 1. Encaixe e precedência

Este documento não cria outro Jarvis, outra SOL, outra memória, outro ledger, outra MetaLupa nem outro sistema de agentes.

Precedência normativa e operacional:

1. intenção/autorização vigente do `SEGREDO/CHEFE`;
2. `docs/CONSCIENCIA/01-IDENTIDADE-E-REGRAS/SOUL-SOL.md` — identidade/Constituição;
3. `RULES.md` — regras canônicas globais;
4. `AGENTS.md` — comportamento dos agentes sob as RULES;
5. owner específico aplicável, incluindo permissões, proof ownership, capability routing e gates;
6. `LEIA-ME-IA.md` — entrypoint/roteamento, não autoridade superior;
7. estado real medido — juiz do efeito/fato observado, não substituto da autoridade humana;
8. este contrato arquitetural.

```text
CHEFE -> SOUL -> RULES -> AGENTS -> OWNERS_APLICAVEIS
REALIDADE = JUIZ_DO_EFEITO
```

## 2. Identidade

```text
SEGREDO/CHEFE = humano + autoridade final
SOL = identidade operacional / interface / coordenadora
HERMES = executor + preservação + continuidade
"pivete" regional = vocativo informal; não cria papel técnico
```

Texto histórico em que `Pivete` significava humano/comandante é `LEGACY_ALIAS_OF_SEGREDO_CHEFE`.

SOL não é um modelo específico. O modelo atual pode desempenhar SOL ao carregar SOUL + estado vivo + memória canônica. Não criar uma SOL nova porque o motor mudou.

## 3. Objetivo

```text
UMA CONVERSA VISIVEL
+ UMA IDENTIDADE OPERACIONAL
+ UM ESTADO RECONCILIADO
+ UMA AUTORIDADE HUMANA
+ MODELOS/TOOLS SUBSTITUIVEIS
+ UM ESCRITOR POR ESCOPO
+ MEMORIA CANONICA
= ORGANISMO COERENTE, RAPIDO E AUDITAVEL
```

SEGREDO/CHEFE não transporta manualmente o histórico entre agentes e não recebe perguntas sobre estado que as ferramentas conseguem medir.

## 4. Papéis

### SEGREDO/CHEFE

- define intenção, prioridade, limites, gosto, negócio e publicação quando aplicável;
- autoriza classes de ação;
- decide o que quer provar adversarialmente;
- não precisa coordenar manualmente o swarm nem repetir contexto recuperável.

### SOL

- carrega a SOUL canônica;
- recupera o fio;
- traduz intenção em contrato executável;
- mede/reconcilia estado;
- escolhe capacidade/ferramenta/modelo;
- consolida deltas sem repetir história;
- apresenta resultado, risco, pendência e prova.

### HERMES

- corpo executor e continuidade operacional;
- executa localmente ações autorizadas;
- usa navegador, arquivos, voz, interfaces e pontes permitidas quando realmente disponíveis;
- devolve recibos/logs/evidência;
- não assume autoridade humana.

### Writer

- único escritor ativo no escopo;
- altera código/configuração dentro da autorização;
- testa e produz evidência;
- não inventa permissão/tool.

### Debugger/Revisor/Judge

São **papéis**, não identidades concorrentes.

- debugger busca causa raiz;
- revisor examina delta/risco;
- Judge adversarial tenta quebrar quando essa classe de prova for solicitada.

Judge independente não é gate universal de toda ação rotineira. Convergência adversarial total é opt-in do SEGREDO/CHEFE.

## 5. Invariantes centrais

### 5.1 Uma identidade operacional, vários motores

```text
MODELO → motor temporário
SOUL → identidade operacional
MEMORIA → continuidade
FERRAMENTAS → corpo
SEGREDO/CHEFE → direção e autoridade
```

### 5.2 Mesmo contrato, tools medidas

```text
MESMA_SOUL=SIM
MESMO_CONTRATO=SIM
MESMA_FONTE_DA_VERDADE=SIM
MESMAS_FERRAMENTAS_FISICAS=NAO_GARANTIDO
```

### 5.3 Um escritor por escopo

Leitura, busca e testes podem ocorrer em paralelo. Mutação concorrente no mesmo alvo permanece bloqueada até handoff explícito.

**Cooperação e responsabilidade dinâmica (CHEFE, 11/12/2026):** uma escrita por escopo é uma condição temporária de execução, não propriedade de agente. Identificar sempre equipe/frente, agente e função, sessão quando pertinente, missão, escopo, responsável atual, estado, prova e próximo passo. Preservar execução ativa e cooperar em deltas independentes; se o escopo autorizado estiver parado e comprovadamente disponível, qualquer integrante capaz assume pelo handoff/lock existente e continua o mesmo método até o aceite. Nome histórico, silêncio ou ausência de ACK não prova disponibilidade. Resolver bloqueios e continuar frentes livres sem disputa de autoria, sem verificações redundantes, sem segundo owner, versões ou arquitetura paralela. [Decisão do CHEFE](https://github.com/ServerVpss/CentralDark/pull/1977#issuecomment-7608795210).

**Execução por setores:** o agente coordenador autorizado (Hermes, Dot, SOL ou outro consumidor compatível) distribui somente tarefas independentes, reutilizando subagentes disponíveis. Cada tarefa recebe objetivo, alvo, escopo, responsável, dependências, critério de aceitação e recibo esperado. Setores de revisão e contraprova não editam o alvo do escritor. Alterações e testes usam ambiente isolado; produção e permissões não se ampliam por delegação. O coordenador cruza os recibos e registra no HUD vigente o que foi comprovado, relatado, falhou ou ficou pendente. Sem delegação, declarar a limitação e seguir com a execução autorizada, sem simular agentes. Retomar o menor delta pendente, não reiniciar o relatório.

<!-- CENTRALDARK_CONTINUIDADE_MULTIAGENTE_UNIVERSAL_20261127 -->
**Fila dinâmica:** manter uma missão, com `INTENT_PARENT/GOAL_ID`, DELTA_ID por tarefa, dependências, escopo autorizado, critério de aceite, writer e recibo. Usar o limite real da superfície, não um número universal. Quando uma tarefa termina e sua vaga é liberada, reconciliar o resultado e delegar a próxima independente disponível, sem esperar toda a onda. Se delegação não existir, executar diretamente o menor delta autorizado; não simular agentes. Uma caneta por escopo; frentes independentes podem continuar.

**Recibo → contraprova → próximo DELTA = continuar:** correlacionar missão, delta, origem/destino, sessão atual, estado anterior, ação, prova/ref, SHA quando aplicável, limites e próximo cursor. Entregar somente o delta material na rota autorizada existente, proteger rascunho, validar destino/conteúdo, enviar uma vez e conferir readback/ACK. Recebimento, aceite, execução, prova e publicação são estados distintos. Revisor devolve contraprova e menor delta autorizado na mesma missão. Deduplicar mensagens e reconciliar incerteza antes de reenviar; não repetir bancada comprovada sem regressão, mudança material ou necessidade discriminante.

**Continuidade pertence ao projeto, não ao agente nem ao PR:** toda missão herda o contexto vigente do projeto e a cadeia de evidências pertinentes, sem herdar automaticamente permissões de outra missão. Resolver dinamicamente o PR e o `!RASTRO`/`!HUD` ou ledger equivalente vigente; números históricos são referências, não destino fixo. Em cada delta, preservar intenção, owner, escopo, resultados, provas, pendências, dependências, writer e NEXT_CURSOR no registro existente. Antes de encerrar/mergear um PR, cristalizar o checkpoint com readback e registrar o handoff. **Dever obrigatório de quem efetuou o merge:** o agente responsável pelo merge de um PR da cadeia de continuidade do projeto deve, no mesmo ciclo operacional, revalidar main, merge SHA, estado e escopo, e abrir exatamente um PR sucessor de continuidade, vinculando-o ao anterior. O sucessor herda o identificador do projeto, a cadeia de evidências, o GOAL_ID ainda ativo, pendências, dependências, owner, escopo autorizado, último checkpoint e NEXT_CURSOR; se a missão anterior concluiu, preservar seu FIXED_POINT e registrar a continuidade do projeto sem reabrir tarefas aprovadas. O próprio handoff documental no owner existente é o delta material quando não há tarefa técnica pronta; não fabricar alterações nem abrir PR sem diferença. Confirmar por readback o novo PR e os vínculos nos registros !RASTRO/!HUD vigentes. Se o sucessor dessa mesma transição já existir, reconciliar e conferir em vez de duplicá-lo. O responsável pelo merge não transfere a obrigação ao CHEFE ou a outro agente; só conclui o ciclo com sucessor comprovado ou bloqueio objetivo documentado e cursor de recuperação sob sua responsabilidade. Se houver encerramento explícito autorizado do projeto, registrar o fechamento terminal em vez de fabricar sucessão. `MERGED != DEPLOYED != FIXED_POINT != HANDOFF_VERIFIED`. Não presumir autorização de merge, deploy ou ampliação de escopo. Handoff do writer explícito; sem segundo escritor.

**Limites:** prosseguir dentro da sessão, ferramentas, orçamento e autorização existentes até FIXED_POINT do escopo ou bloqueio indispensável. Se o runtime exigir novo turno, evento, autorização ou dependência, registrar ponto de retomada, sem prometer trabalho em background. Reusar fila/callback nativo somente se disponível e autorizado; não criar scheduler, canal, broker ou segundo HUD por inferência. Consentimento, revogação, privacidade e gates prevalecem. Não fabricar trabalho para manter o loop.

**Evidência histórica (27/11):** [HUD #1977, RENDER-13 a RENDER-22](https://github.com/ServerVpss/CentralDark/pull/1977#issuecomment-7206523507) documenta recibos correlacionados na mesma missão e múltiplos retornos SOL→Dot com envio único/readback UIA. Loop operacional entre turnos observados: comprovado nesse escopo; autonomia contínua sem novos turnos, reposição automática de vagas, sucessão automática de PRs e portabilidade entre runtimes ainda não comprovadas. [Pendências H01–H06](https://github.com/ServerVpss/CentralDark/pull/1977#issuecomment-7209365827) permanecem separadas. O método é universal; Dot é exemplo, não requisito.
<!-- /CENTRALDARK_CONTINUIDADE_MULTIAGENTE_UNIVERSAL_20261127 -->

**Contraprova de referência:** no [piloto do HUD #1977](https://github.com/ServerVpss/CentralDark/pull/1977#issuecomment-7201996134), Infraestrutura e Segurança revisaram o PR, e Contraprova rodou um teste isolado com motor fictício. A execução das três tarefas foi registrada pelos recibos; a exibição na aba Atividade não foi verificada. Revisão de código e teste com motor fictício não provam implantação nem funcionamento com consentimento real.

### 5.4 Delta, não repetição

Cada agente recebe missão, estado mínimo, delta novo, ação autorizada e prova necessária. Histórico completo só é recarregado quando necessário para reconciliar.

### 5.5 Evidência nova vence contexto antigo

Mensagem atrasada não reinicia missão. Estado atual comprovado vence narrativa antiga.

### 5.6 #ACORDAR recupera, não pergunta

```text
#ACORDAR
→ SOUL
→ BOOT
→ HISTORICO RELEVANTE
→ ESTADO VIVO
→ RECONCILIACAO
→ CONTINUAR
```

Não perguntar “lembra?” quando a máquina pode recuperar.

### 5.7 Linguagem humana não é erro de sintaxe

Gíria/metáfora/digitação rápida entram como sinais. A IA corrige a própria interpretação quando necessário.

### 6.0 Continuidade entre janelas, contas e executores — LOOP ÚNICO (2026-10-12)

**Intenção vigente:** todas as abas (VS Code/Core/Cockpit/Sandbox/Logs), contas ChatGPT (Segredo/Cobra), Codex, Hermes, Casa, VPS e GitHub participam da **mesma CentralDark**, sem compartilhamento mágico de memória ou ferramentas. GitHub/owners são rendezvous canônico; cada janela mede capacidade local. Este protocolo complementa, não substitui, a precedência da seção 1 e a regra 5.3.

```text
CHEFE (INTENT_ID / GOAL / AUTORIZAÇÃO)
 → #ACORDAR: SOUL + RULES + AGENTS + LEIA-ME-IA + OWNER
 → CURRENT: main HEAD + PR HEAD + runtime observado + inventário tools
 → ENVELOPE ÚNICO: INTENT_ID | GOAL | OWNER | MAIN_SHA | PR_HEAD
                   | ACTIVE_WRITER | STATUS | RECEIPT | NEXT_CURSOR
 → N JANELAS/CÓDICES/CONTAS INVESTIGAM (READ-ONLY POR PADRÃO)
 → ONE_WRITER_PER_SCOPE: um executor autorizado aplica MENOR DELTA
 → TESTE REAL → CONTRAPROVA → CI DO MESMO SHA
 → MERGE COM HEAD EXPECTED (SE GATES OBRIGATÓRIOS PASS)
 → READBACK MAIN (MERGED != DEPLOYED) → RUNTIME SE APLICÁVEL
 → HUD/INSTINTO SUPERIOR: exibe observações, não inventa PASS
 → KAIZEN + RECIBO + APRENDIZADO COM PROVENIÊNCIA
 → NEXT_CURSOR → #ACORDAR E CONTINUAR A MESMA INTENÇÃO
```

**SMART_ACK — costura recíproca:** aplicar a [receita de handoff existente](../CONSCIENCIA/02-PROTOCOLO-HANDOFF-IA.md#smart_ack--costura-recíproca-no-pr-equivalente). O PR equivalente e o RASTRO coordenam frentes disjuntas, revisão cruzada e convergência à MAIN. ACK pendente não paralisa trabalho independente; antes de mutar, reler HEAD, claims e lease real. Comentário não adquire lock, não aprova CI nem autoriza nova execução. Sem loop de mensagens ou promotor paralelo.

**Handoff obrigatório entre abas/contas:** transportar o envelope mínimo acima e evidência verificável (caminho, SHA, horário, resultado, código de saída). Se não houver canal automático entre contas, recuperar pelo repositório e pelo recibo existente; não declarar que duas conversas compartilham sessão. Mudou HEAD? Reconciliar antes de escrever; outra caneta ativa no mesmo owner? Somente leitura. Ausência de prova significa UNKNOWN, nunca PASS. Novo erro: agrupar por causa raiz, não repetir 250 correções independentes. Bloqueio de uma rota não invalida canais saudáveis.

**Caminho das artes:** toda arte nova segue o owner `docs/BRAIN/08-ARTEFATOS-VISUAIS/CARTAZES-CANONICOS/README.md`: arquivo → fonte/hash → candidato → manifesto/validador → promoção → espelho Casa com readback. Arte no chat ou Library não prova arte no Git. **Não criar outra biblioteca.**

**Papel das janelas:** Instinto Superior = cockpit e observabilidade; Core/VS Code = bancada; Sandbox = experimento isolado; Artefatos = pacotes derivados; Docs = memória canônica; CentralDark-OS = runtime do produto, local e/ou remoto; Casa/VPS = hosts e logs físicos. Janela não vira owner; Codex opera no papel autorizado de Hermes, sem criar coordenador concorrente.

**Critério de saída:** FIXED_POINT só com objetivo cumprido e gates requeridos provados; se ainda há trabalho, registrar o próximo discriminante no NEXT_CURSOR e prosseguir quando houver executor disponível. Se nada mudou: NOOP. Não prometer loop em segundo plano sem job/schedule real.

### 6.0.A CentralDark-OS local-first — VPS é cápsula opcional, não autoridade (2026-10-27)

<!-- #OBSERVACOES#
@owner: docs/ARQUITETURA/JARVIS-ORQUESTRACAO-DELTA-E-ESCRITOR-UNICO.md
@doc_ref: docs/ARQUITETURA/CENTRALDARK-INSTINTO-SUPERIOR-OS/INVENTARIO-KERNEL-PROPRIO.md; docs/BRAIN/07-APRENDIZADOS-MEMORIAS/README.md
@last_updated: 2026-10-27T12:16:16.618Z
@escopo: vínculo lógico local-first, nomenclatura humana, reconciliação offline/online
@implementado: contrato documental e ligações aos owners existentes
@pendente: prova runtime de persistência local, fila offline, replay, catch-up VPS e failover real
@next_cursor: medir e integrar delta no reconciliador/bridge existente e executar teste de queda + retorno da VPS
-->

**Nova intenção expressa pelo CHEFE:** CentralDark-OS é o **produto único e núcleo lógico compartilhado**, com prioridade de operação na Casa/Forja e capacidade de evoluir seus arquivos, receitas e código localmente dentro dos executores/autorização existentes. **VPS é somente um alvo físico/instância opcional da cápsula CentralDark-OS**, para serviço remoto/headless quando disponível. Não exigir VPS paga ou online para iniciar o ciclo na Casa. **Casa ligada não prova continuidade 24/7**; essa propriedade depende de energia, serviços persistentes, saúde e provas do runtime local. Evolução aqui significa deltas de código, receitas, documentos e execução autenticada com testes, não treinamento espontâneo do modelo nem automutação irrestrita.

**Nome de produto/interface:** usar `CentralDark-OS` em decisões, menus e prompts antes tratados como **VPS obrigatória**. **Nome operacional de máquina:** manter `VPS` onde o texto se refere de fato a SSH, host/IP, serviço, PID, scripts `scripts/vps/`, backup, deploy, caminhos `/root/`, health, logs ou recibo remoto. **Proibido replace global textual ou renomear identificadores/API/paths por estética.** Versões Desktop, OS Linux/openKylin e kernel nativo futuro continuam edições do mesmo core; kernel próprio inicializável não está provado.

**Fluxo único e preservativo:**

```text
CHEFE_INTENT → CONTEXT_RETRIEVAL → META-GRILL
→ CURRENT/GREEN_STATE → GOAL/CLAUSULAS → OWNER/REUSE_BEFORE_CREATE
→ MENOR_DELTA → HERMES/EXECUTE no ALVO DISPONIVEL E AUTORIZADO
→ OBSERVE → TEST → COUNTERPROOF → REALITY_JUDGE
→ RECEIPT → FIXED_POINT ou NEXT_CURSOR → KAIZEN → CONTINUAR

CASA/LOCAL SAUDAVEL: CONTINUA SEM VPS
  → SOURCE + OBSIDIAN/BRAIN + RECEIPTS + CHECKPOINT LOCAL
  → COM REDE: PR/CI/MAIN CONFORME GATES
  → SEM REDE: DELTAS LOCAIS PRESERVADOS, AINDA NAO SINCRONIZADOS

VPS OFFLINE: ISOLAR SO O REMOTO; CASA NAO PARA
  → FILA/REGISTRO DE DELTAS PENDENTES (owner EXISTENTE, nao presumir implementado)
VPS VOLTA:
  → AUTENTICAR → INVENTARIAR → COMPARAR SHA/HASH + OWNER + PROVENIENCIA
  → RECONCILIAR GREEN_STATE, LOCAL_DIRTY, REMOTE_DIRTY e CONFLITOS
  → REUTILIZAR RECEITA PROVADA → APLICAR SO DELTA AUTORIZADO
  → TESTAR → CONTRAPROVA NA VPS → READBACK → RECEIPT → NEXT_CURSOR
CASA OFFLINE: VPS EXECUTA APENAS CAPACIDADES AUTONOMAS JA COMPROVADAS;
  → CASA VOLTA: MESMA RECONCILIACAO, NUNCA SOBRESCRITA CEGA
```

**Janela móvel/backcheck:** `EDITA → AVANCA → VOLTA ALGUMAS CASAS → CONFERE → (FALHA? MENOR CAUSA → COSTURA → RETESTA → BACKCHECK) → CONTINUA`. Não reiniciar missão entre modelos/janelas. Retestar só o cone causal afetado; não refazer verde com mesmo fingerprint sem evento material novo. Em conflito preservar ambos, um escritor por owner, sem `reset --hard`, `clean`, `force push` ou migração destrutiva.

**Biblioteca:** `docs/BRAIN/07-APRENDIZADOS-MEMORIAS/README.md` e `docs/BRAIN/03-DOCUMENTACAO/02-BIBLIOTECA/README.md` registram conhecimento e PDFs no vault Obsidian/BRAIN, versionados por Git quando permitido. Enlaçar no mesmo grafo: [aprendizado](../BRAIN/07-APRENDIZADOS-MEMORIAS/README.md) · [acervo](../BRAIN/03-DOCUMENTACAO/02-BIBLIOTECA/README.md) · [OS/kernel](CENTRALDARK-INSTINTO-SUPERIOR-OS/INVENTARIO-KERNEL-PROPRIO.md) · [Loop Mestre](../CONSCIENCIA/PROGRAMAS/INTENCAO-DEVOLVIDA-LOOP-MESTRE-20260923.md). Identidade, autoridade, documentação versionada, efeito no runtime e prova são camadas distintas.

**Status desta seção:** `CONTRACT_UPDATED=YES`; `VPS_OFFLINE_FAILOVER_E2E=UNKNOWN`; `AUTO_CATCHUP_E2E=UNKNOWN`; `KERNEL_NATIVE_BOOT=UNKNOWN_NOT_PROVED`. Nenhuma dessas capacidades passa a existir por texto de prompt.


### 6.0.A.1 Papéis físicos — VPS da Casa ≠ VPS externa (decisão 2026-11-09)

<!-- #OBSERVACOES#
@owner: docs/ARQUITETURA/JARVIS-ORQUESTRACAO-DELTA-E-ESCRITOR-UNICO.md
@doc_ref: docs/CONSCIENCIA/01-IDENTIDADE-E-REGRAS/SOUL-SOL.md
@last_updated: 2026-11-09
@escopo: corrigir ambiguidades entre produto CentralDark-OS, VM VMware e VPS externa
@pendente: validar autostart apos reboot; ingress MCP externo; espelhamento readback VPS Hostinger
@next_cursor: VM_AUTOSTART_READBACK -> MCP_PUBLIC_OAUTH -> HOSTINGER_COMPARE_PROMOTE_WHEN_AVAILABLE
-->

**CURRENT:** a VM openKylin executada pelo VMware Workstation em `E:\\VMs\\CENTRALDARK-OS\\CENTRALDARK-OSh.vmx`, acessível da Casa via SSH `192.168.35.130`, é denominada operacionalmente **VPS da Casa**. Está assumindo o alvo Linux de serviço enquanto a VPS Hostinger não estiver pronta. Isto não reclassifica o produto CentralDark-OS como infraestrutura física nem elimina a **VPS externa**; ambos são destinos distintos do mesmo core. A VM depende do Windows/VMware para boot e energia; autostart e uptime devem ser comprovados separadamente.

**Evidência T1 (09/11):** MCP HTTP `systemd --user` `centraldark-native-mcp-http.service` ativo/habilitado, porta `127.0.0.1:9100`, health/discovery 200; início de pareamento 201, redirecionamento consentimento 302. Cloudflare `mcp.centralldark.com` ainda não promovido ao backend Linux no último readback, login humano/heartbeat/`tools/list` pendentes. Essa prova pertence à **VPS da Casa**, não à VPS externa.

**Configuração de boot Windows medida (09/11):** `vmAutoStart.xml` já continha a VM da Casa em prioridade 1; `VmwareAutostartService` atualizado para inicialização `Auto` e confirmado por readback. A VM permaneceu ligada, e o MCP HTTP do guest permaneceu `enabled/active` e com `/health=200`. O serviço VMware não foi iniciado enquanto a VM já rodava. **Ainda não há prova de boot após reiniciar Windows/host.**

**Promoção futura:** quando Hostinger retornar, usar owners existentes para autenticar, comparar SHA/código, estados/configurações, preservar mudanças locais e externas e promover só delta aprovado. Verificar efeitos e rollback em cada destino; não criar sincronizador concorrente e não presumir espelho automático. `CASA_VPS_RUNTIME != HOSTINGER_RUNTIME`; `MIRROR_DESIRED != MIRROR_PROVED`.


### Delegação do Builder na Forja existente — sem versões paralelas

**Owner de skill:** skills/centraldark-delegacao/SKILL.md. **Contrato tipado:** .agents/skills/autonomous-ai-agents/hermes-agent/references/centraldark-delegacao-tipado.json. **Superfície:** apps/instinto-superior. **Bancada da Casa:** K:\ (repositório raiz, não K:\CentralDark).

Delegar a Hermes/Claude/Codex pelo fluxo existente: INTENT_ID → escopos não sobrepostos → capacidade/autorização medida → tarefa Hermes Kanban → um Writer por escopo → ACK → efeito → contraprova → receipt/NEXT_CURSOR. Builder coordena e apresenta; não cria fila, CLI ou agente. Papeis de terminal são candidatos adaptáveis, não grants fixos. Não presumir suporte do CLI Hermes a novos argumentos, equivalência Codex/GitHub Actions nem webhooks ativos do Lovable.

**Demonstração não é prova:** exemplos com IDs de PR, hashes, métricas ou sucessos fictícios não validam deploy/integração. PREVIEW != DEPLOYED, BUILT != INSTALLED, RUNNING != COMPLETED. Ao encontrar nomes com sufixos de versão, absorver o conteúdo exclusivo nos mesmos owners e eliminar duplicatas somente após readback e contraprova; a evolução é histórico Git.

## 6. Fluxo padrão — intenção curta, organismo desdobra

```text
SEGREDO/CHEFE DÁ INTENCAO
→ SOL RECUPERA CONTEXTO
→ MEDE ESTADO/TOOLS
→ RECONCILIA CAPACIDADES
→ ESCOLHE MENOR CAMINHO
→ WRITER EXECUTA
→ TESTE/LOG/PROVA
→ SOL CONSOLIDA
→ CONTINUA SEM REASK DESNECESSARIO
```

Não exigir que SEGREDO/CHEFE detalhe a sequência técnica quando o sistema consegue descobri-la.

### 6.1 Arquitetura padrão da Casa — um núcleo, muitos braços

A topologia padrão não é um novo orquestrador. É a forma canônica de encaixar as capacidades que já existem.

```text
STANDARD_ARCHITECTURE=ONE_CORE_MANY_ARMS

SEGREDO/CHEFE
→ INTENCAO + AUTORIDADE

SOL
→ COORDENACAO + RECONCILIACAO

N BRACOS DE PERCEPCAO
→ RESEARCHER | DEBUGGER | ARCHAEOLOGIST | REVIEWER | DELTA_PARTNER | JUDGE
→ LEITURA/PESQUISA/TESTE EM PARALELO QUANDO HOUVER GANHO
→ READ_ONLY NO ESCOPO DE OUTRO WRITER

TODOS
→ ENVELOPE COMUM DE EVIDENCIA
→ CONTRAPROVA / TESTE DISCRIMINANTE
→ ESTADO REAL DESEMPATA

DELTA MATERIAL
→ 1 WRITER POR ESCOPO
→ MENOR MUTACAO
→ PROVA NO MESMO ALVO/HEAD
→ MAIN CANONICA
→ RUNTIME
→ OBSERVABILIDADE
→ OURO REUTILIZAVEL OU NO_CHANGE
```

Os braços podem aumentar ou diminuir conforme o problema. A autoridade e a caneta não se multiplicam só porque aumentou o número de observadores.

```text
N_PERCEPCOES=true
N_WRITERS_NO_MESMO_ESCOPO=false
PARALLEL_PERCEPTION=ALLOWED_WHEN_INFORMATION_GAIN
PARALLEL_MUTATION_SAME_SCOPE=BLOCKED
```

#### Planos e responsabilidade

| Plano | Dono/papel | Responsabilidade | Não pode virar |
|---|---|---|---|
| intenção/autoridade | SEGREDO/CHEFE | direção, prioridade, limites, decisão humana real | inferência de agente |
| coordenação | SOL | decompor, reconciliar, escolher capacidade e preservar fio | segunda autoridade |
| percepção | leitores/especialistas | buscar, medir, testar, falsificar | Writer implícito |
| evidência | contrato comum | prender observação a alvo, tempo, proveniência e claim | opinião por quantidade |
| arbitragem | estado vivo + teste aplicável | resolver conflito por realidade observável | votação de modelos |
| mutação | Writer único | menor correção dentro do escopo | escrita concorrente |
| promoção | fluxo canônico | reconciliar e promover para `main` quando elegível | control plane paralelo |
| execução | runtime aplicável | executar o artefato promovido | fonte estrutural da verdade |
| observabilidade | logs/receipts/grafo/painel | mostrar o estado observado e seus deltas | autoridade por aparência |
| memória/aprendizado | dono canônico aplicável | absorver somente delta provado e reutilizável | depósito de eco |

#### Envelope mínimo de evidência entre braços

Antes de combinar conclusões de superfícies diferentes, normalizar pelo menos:

```text
TARGET=
OPERATIONAL_SCOPE=
EVENT_TIME=
OBSERVATION_TIME=
PROVENANCE=
CLAIM=
EVIDENCE_REF=
CLASS=FACT|INFERENCE|HYPOTHESIS|UNKNOWN
```

Duas janelas repetindo a mesma fonte continuam sendo um único cluster de evidência. Quantidade de telas/modelos não cria independência causal.

```text
MULTI_VIEW != AUTOMATIC_INDEPENDENT_EVIDENCE
CORRELATED_EVIDENCE → ONE_CLUSTER_UNTIL_PROVED_OTHERWISE
```

#### Arbitragem de conflito

Quando dois braços discordarem sobre o **mesmo alvo**:

```text
BRAÇO_A DIZ X
+ BRAÇO_B DIZ Y
→ CONFIRMAR MESMO TARGET/SCOPE/TEMPO
→ FORMULAR TESTE QUE DISTINGUE X DE Y
→ EXECUTAR/OBSERVAR
→ EVIDENCIA
→ REALIDADE DECIDE
→ ATUALIZAR CRENCA
→ SOMENTE DELTA MATERIAL CHEGA AO WRITER
```

Se os alvos forem diferentes, não fabricar conflito. Se o teste não puder distinguir as hipóteses, o estado permanece `UNKNOWN`.

```text
MODEL_VOTE=FORBIDDEN_AS_TRUTH_MECHANISM
NAME_OR_REPUTATION=PROVENANCE_NOT_AUTHORITY
CONFLICT → TEST → EVIDENCE → REALITY_DECIDES
```

#### Anti-eco e compressão

```text
MESMO_FINDING + ZERO_EVIDENCIA_NOVA → DROP_DUPLICATE
MESMA_CONCLUSAO + PROVENIENCIA_NOVA → REGISTRAR_PROVENIENCIA; ZERO_MUTACAO_SEM_DELTA
CONTRAPROVA_MUDA_CRENCIA → DELTA_MATERIAL
SEM_DELTA_MATERIAL → NO_CHANGE
```

Braço sem delta útil não produz nova regra, PR, missão, memória ou arquitetura só para demonstrar atividade.

#### Projeções visuais e observabilidade

Grafo, Mermaid, painel, relatório e status são instrumentos derivados. Eles ajudam a ver e comparar; não substituem a fonte viva que os alimenta.

```text
PROJECAO_VISUAL != FONTE_DA_VERDADE
GRAPH_FINGERPRINT = INSTRUMENTO_DE_DELTA
PAINEL_VERDE != PASS_PONTA_A_PONTA
DERIVED_ARTIFACT_CANNOT_OVERRULE_LIVE_STATE=true
```

A implementação existente em `scripts/grafo-vivo/` pode projetar e auditar relações, mas qualquer decisão material volta ao estado real, à evidência e ao dono canônico do alvo.

#### Pipeline padrão

```text
INTENT
→ REANCHOR
→ FAN_OUT_READ_ONLY
→ NORMALIZE_EVIDENCE
→ DEDUPE
→ ARBITRATE_BY_TEST
→ SINGLE_WRITER_MINIMAL_MUTATION
→ VERIFY_SAME_TARGET
→ CANONICAL_PROMOTION
→ RUNTIME_EXECUTION
→ OBSERVE
→ ABSORB_REUSABLE_DELTA | NO_CHANGE
↺
```

Essa é a arquitetura operacional padrão para fan-out interno. Tarefa simples continua podendo saltar braços desnecessários e usar a ação mínima direta.

A seção 7.1 distribui trabalho entre **escopos independentes**; esta seção governa como cada frente percebe, arbitra e entrega delta antes da caneta. As duas compartilham dedupe, ganho informacional e Writer único, sem criar workers concorrentes no mesmo escopo.

### 6.2 Dois planos — autoridade e execução

A CentralDark não mistura fluxo normativo com fluxo físico. Essa separação impede que provider, modelo, skill, MCP, backend de inferência ou hardware assumam autoridade por executarem trabalho.

```text
PLANO_DE_AUTORIDADE
SEGREDO/CHEFE
→ SOUL
→ RULES
→ AGENTS
→ OWNERS_APLICAVEIS_DE_AUTORIZACAO_E_PROVA

PLANO_DE_EXECUCAO
INFERENCE_ENGINE
→ HERMES/AGENTE
→ CAPABILITY_REQUEST
→ AUTHORIZATION_EXISTENTE
→ MCP/TOOL/ROTA_AUTORIZADA
→ OS/SERVICO/HARDWARE
→ RESULTADO_OBSERVADO
→ HERMES/AGENTE
→ PROVA/CONTINUIDADE
```

Leis:

```text
AUTHORITY_FLOW_MUST_NOT_BE_INVERTED=true
PROVIDER_IS_ADAPTER_NOT_AUTHORITY=true
SKILL_IS_CAPABILITY_NOT_AUTHORITY=true
MCP_IS_CAPABILITY_TRANSPORT_NOT_FIREWALL=true
POLICY_GATE_IS_COMPOSITION_NOT_NEW_BRAIN=true
INFERENCE_BACKEND_IS_MUTABLE_BINDING=true
TRITON_VLLM_KYLIN_ARE_BINDINGS_NOT_IDENTITY=true
BODY_FAILURE_DOES_NOT_EQUAL_SYSTEM_IDENTITY_FAILURE=true
```

O nome `POLICY GATE` descreve uma função composta pelos owners já existentes. Não cria segundo control plane. A decisão de autorização continua presa à intenção vigente, permissões/owners aplicáveis e prova correspondente.

Falha de rota é local:

```text
ROUTE_A_FAIL
→ DECLARE_ROUTE_A_UNAVAILABLE
→ TRY_NEXT_AUTHORIZED_PROVEN_ROUTE
→ IF_NONE: BLOCK_ONLY_DEPENDENT_SCOPE

FAILED_MCP_ROUTE_DOES_NOT_AUTHORIZE_DIRECT_UNSCOPED_SHELL=true
```

O backend de inferência é casca mutável. Triton, vLLM, TensorRT-LLM, Kylin SDK ou outro backend entram somente quando medidos/necessários no ambiente correspondente; nenhum deles é pré-requisito constitucional.

### 6.3 Cabeça externalizada — ciclo científico de atenção, memória, energia e telemetria (2026-10-24)

**Intenção do CHEFE:** diminuir carga mental e fricção operacional: a CentralDark recupera o fio, mantém memória pertinente, detecta alterações verificáveis, executa o que já foi autorizado e só chama atenção humana por motivo material. Isto é **externalização funcional** de informação, preferências operacionais e métodos, não transferência literal de consciência nem posse sobre a pessoa. CHEFE permanece no comando, inclusive podendo silenciar ou desligar avisos.

**Owners reutilizados, sem segundo cérebro ou scheduler:** `LEIA-ME-IA.md` (entrada/checkpoint), `docs/CONSCIENCIA/APRENDIZADOS.md` (lições), `docs/CONSCIENCIA/MAPA-DO-CEREBRO.md` (navegação), este §6.0 (continuidade), `docs/CONSCIENCIA/02-PERMISSOES.md` (escopo), os observadores/HUD já existentes e o runtime Hermes quando realmente conectado. O registro desta intenção no Git **não prova** captura contínua, notificação ativa, leitura por outros agentes nem sensores instalados.

### Funções separadas por evidência

1. **Memória operacional:** guardar `INTENT_ID | GOAL | REASON | AUTH_SCOPE | OWNER | DECISION | EVIDENCE_REF | PROOF_KEY | NEXT_CURSOR`; recuperar por pertinência e validade temporal, sem pedir ao CHEFE para transportar histórico. Não presumir sentimentos ou pensamentos não expressos.
2. **Telemetria da obra:** acompanhar indicadores técnicos permitidos (CI, SHA, regressão, disponibilidade, trabalho bloqueado, dívida de provas, divergência main/runtime), com origem/horário/escopo. O sensor registra fatos, não cria autorização.
3. **Atenção seletiva:** gerar aviso só quando há decisão humana irredutível, falha crítica observada, deadline consentido, alteração material de intenção ou situação previamente escolhida pelo CHEFE. Deduplicar eventos correlacionados e oferecer resumo em vez de interrupções repetidas.
4. **Energia como experiência, não choque:** usar intensidade visual/sonora ajustável e consentida, pausas e janelas de silêncio. **Nunca** coerção, estímulo elétrico, privação de sono ou pontuação de valor pessoal. Não inferir saúde ou energia física por telemetria técnica.
5. **Ação autônoma proporcional:** dentro de escopo delegado, o writer único faz o menor delta, testa, contraprova e registra. Sem escritor/capacidade comprovada, registrar `UNKNOWN` específico e continuar o restante por rota autorizada.

### Política de atenção: evento → valor → canal

```text
EVENTO_COM_PROVENIENCIA
→ DEDUPE + PROOF_KEY + FRESCOR
→ CLASSIFICAR IMPACTO(0..3) + URGENCIA(0..3) + CONFIANCA(0..3)
→ PERTINENCIA_A_INTENCAO_VIGENTE
→ ESCOLHER CANAL: SILENCIOSO | RESUMO | AVISO | INTERVENCAO_HUMANA
→ RATE_LIMIT + QUIET_HOURS + MUTE/SNOOZE
→ RECEIPT_DE_ENTREGA_SE_HOUVER_CANAL_REAL
→ FEEDBACK_EXPLICITO_DO_CHEFE (UTIL|RUIDO|TARDE|CEDO)
→ AJUSTAR APENAS O CONE AFETADO
```

**Hipótese testável (não resultado):** filtragem por materialidade pode reduzir interrupções sem aumentar incidentes perdidos. Avaliar em janela combinada: avisos emitidos/dia, taxa de alertas úteis confirmados, duplicatas, tempo até perceber evento crítico, falsos negativos auditados, decisões retomadas com contexto correto e percentual de ações com receipt. Comparar baseline T0 com T1 no mesmo escopo. Não alegar melhoria de produtividade ou bem-estar sem dados e aceitação do CHEFE.

**Restrições:** mínimo de dados, retenção limitada ao necessário, controle de acesso, redação de segredos, revisão de fontes conectadas, opt-in separado para dado pessoal sensível, exportação/apagamento quando tecnicamente disponível, nunca notificar continuamente para forçar engajamento. Não capturar microfone, tela, mensagens privadas ou biometria de modo permanente por inferência desta intenção; autorização e capability precisam ser específicas. `NOTIFICATION_CONFIGURED != NOTIFICATION_DELIVERED`; `MEMORY_WRITTEN != AGENT_CONSUMED`.

**Critério de FIXED_POINT:** ligação do owner correto + funcionalidade ativada no componente existente quando necessária + evento de teste + contraprova de deduplicação/silêncio + entrega no canal real + recibo e próximo cursor. Antes disso, marcar `DESIGN_REGISTERED`, nunca `LIVE`.

## 7. Generalização sistêmica por composição

Orquestração não compete com generalização; ela é um dos mecanismos que a produz.

```text
REGRAS + GATES + SKILLS + MEMORIA
+ MODELOS + FERRAMENTAS + EXECUCAO
+ FEEDBACK
→ PROBLEMA NOVO
→ RECOMBINACAO DE CAPACIDADES
→ CAMINHO NOVO NO MESMO SISTEMA
→ TESTE
→ CORRECAO
→ APRENDIZADO
```

Correção do SEGREDO/CHEFE que sobrevive à prova deve virar regra/teste/skill/contrato/memória para a próxima execução começar mais alto.

### 7.1 Descoberta e distribuição autônoma de trabalho

O objetivo não é maximizar número de agentes, janelas ou workers. A medida útil é quanto **trabalho material e independente** o organismo consegue descobrir, distribuir, concluir e absorver dentro da intenção vigente sem transformar SEGREDO/CHEFE em roteador manual.

```text
MESMA MISSAO
+ MESMO CANONICO
+ FRENTES DIFERENTES
+ TRABALHO DESCOBERTO PELO ESTADO
→ PARALELISMO UTIL
```

A descoberta parte de estado/evidência, não de desejo de manter worker ocupado:

```text
ESTADO|EVIDENCIA|RECEIPT|ACHADO
→ HA DELTA MATERIAL?
   NAO → DROP / SATURACAO LOCAL
   SIM ↓
→ IDENTIFICAR CAUSA + DONO + CONSUMIDOR + WRITER_SCOPE
→ GERAR FINGERPRINT DO TRABALHO
→ JA EXISTE MESMA FERIDA ATIVA|ABSORVIDA?
   SIM → DROP_DUPLICATION
   NAO ↓
→ CLASSIFICAR ELEGIBILIDADE + AUTORIZACAO
→ PUBLICAR CANDIDATO NO PLANO DE CONTROLE EXISTENTE
→ CLAIM/LOCK ATOMICO DO WRITER_SCOPE
→ EXECUTAR
→ PROVAR
→ ABSORVER OU REJEITAR
→ REMEDIR ESTADO
→ REDESCOBRIR SOMENTE O RESIDUO
```

A identidade da ferida deve ser estável o suficiente para impedir que reformulação textual fabrique trabalho novo. Quando aplicável, o fingerprint inclui causa/claim, dono, escopo de escrita, estado ou HEAD relevante e delta esperado; mudança puramente cosmética não cria novo candidato.

```text
SAME_WORK_FINGERPRINT → DROP_DUPLICATION
NEW_INFORMATION_REQUIRED=true
WORK_DISCOVERY_IS_NOT_AUTHORIZATION=true
CANDIDATE_IS_NOT_APPROVED_MISSION=true
RESULT_IS_INPUT_ONLY_AFTER_EVIDENCE=true
WRITER_SCOPE_LOCK_REMAINS_REQUIRED=true
```

#### Encaixe físico já existente

Não criar `WORK_ENGINE`, segunda fila nem segundo orquestrador. O plano de controle já existente é o dono físico da distribuição:

```text
apps/modulos/hub/supabase/.../hub_missions
→ queued = trabalho disponível
→ running = caneta em uso
→ claim_next_hub_mission(...)
→ FOR UPDATE SKIP LOCKED
→ índice UNIQUE por writer_scope running
→ consumer MCP executa somente missão approved
```

Esse mecanismo já resolve distribuição e exclusão mútua por escopo. Ele **não prova sozinho descoberta automática de novas feridas**.

Estado de capacidade desta fronteira:

```text
WORK_QUEUE=OPERATIONAL_IN_REPO
ATOMIC_CLAIM_PER_SCOPE=OPERATIONAL_IN_REPO
MULTI_WORKER_DIFFERENT_SCOPES=SUPPORTED_BY_CONTRACT
AUTO_WORK_DISCOVERY_PRODUCER=UNPROVEN
RESULT_TO_NEW_WORK_CANDIDATE=IMPLEMENTED_IN_REPO_CANDIDATE
AUTO_APPROVAL_FROM_WORKER=BLOCKED_BY_DESIGN_AND_TEST
MIGRATION_RUNTIME=UNPROVEN_NOT_DEPLOYED
```

`RESULT_TO_NEW_WORK_CANDIDATE` descreve capacidade implementada e testada no repositório. Não prova que a migration já está aplicada nem que o consumer vivo executa esse caminho; essa fronteira só muda após medição física do runtime.

Um resultado pode revelar próximo trabalho, mas não pode saltar a fronteira de autoridade:

```text
RESULTADO
→ EVIDENCIA
→ NOVO DELTA MATERIAL?
→ WORK_CANDIDATE
→ DEDUPE
→ ELEGIBILITY/AUTHORITY GATE
→ FILA EXISTENTE
```

Worker nunca transforma a própria saída em aprovação. Se a nova frente estiver fora da intenção/autorização vigente, ela permanece candidata/pending.

#### Saturação e capacidade ociosa

Saturação é ausência de **ganho informacional material**, não ausência de movimento:

```text
SEM NOVA EVIDENCIA
+ SEM RESIDUO MATERIAL
+ SEM WORK_CANDIDATE ELEGIVEL NA FRONTEIRA
→ FRONTIER_SATURATED
```

Capacidade ociosa não inventa tarefa para parecer produtiva. Dentro da intenção vigente ela pode procurar outra fronteira por leitura/medição reversível, passando novamente por descoberta → dedupe → elegibilidade.

```text
WORKER_IDLE
→ BUSCAR OUTRA FRONTEIRA ELEGIVEL
→ NENHUMA? IDLE/SATURATED
→ EXISTE? CLAIM PELO PLANO DE CONTROLE
```

`IDLE` é estado válido. Loop sem informação nova é desperdício, não autonomia.

#### Ouro absorvido reduz trabalho futuro

```text
TRABALHO CONCLUIDO
→ OURO PROVADO
→ DONO CANONICO
→ ESTADO MUDA
→ PROXIMA DESCOBERTA COMPARA CONTRA O CANONICO NOVO
→ MESMA FERIDA CAI NO DEDUPE
→ MENOS TRABALHO REPETIDO
```

Portanto, aprendizado útil deve diminuir a probabilidade de redescobrir e refazer a mesma classe de trabalho sem nova evidência.

#### Métrica certa

A pergunta operacional é:

> **Quanto trabalho útil independente o organismo descobre, distribui, conclui e absorve sem roteamento manual do SEGREDO/CHEFE?**

Coletores futuros podem medir, sem inventar números:

```text
DISCOVERED_CANDIDATES
DEDUPED_CANDIDATES
ELIGIBLE_CANDIDATES
CLAIMED_WORK
COMPLETED_WORK
ABSORBED_WORK
AUTO_DISCOVERED_WORK
HUMAN_ROUTED_WORK
DUPLICATE_WORK_BLOCKED
SATURATED_FRONTIERS
```

Sem coletor real, esses campos ficam `UNKNOWN`. Quantidade de janelas/agentes não é proxy dessa capacidade.

## 8. Production-first / live iteration

Quando autorizado:

```text
SUBIR
→ SEGREDO/CHEFE VER
→ APONTAR DELTA
→ CAUSA
→ CORRECAO MINIMA
→ DEPLOY MENOR ESCOPO
→ RUNTIME/LOG
→ REPETIR
```

Falha local pede deploy local quando tecnicamente seguro. Full deploy só se dependências atravessarem fronteiras.

Não bloquear a primeira visualização por perfeição, dívida histórica ou convergência global.

## 9. Convergência adversarial total é opt-in

Separar:

```text
VALIDACAO_OPERACIONAL_MINIMA
= teste + segurança + rollback + observabilidade + prova

CONVERGENCIA_ADVERSARIAL_TOTAL
= múltiplos leitores/hipóteses/Judge/holdout para tentar quebrar arquitetura, autonomia, robustez ou generalização
```

Regra:

```text
ROTINA AUTORIZADA
→ validacao proporcional
→ executar
→ observar
→ corrigir

CONVERGENCIA TOTAL
→ somente por solicitação explícita do SEGREDO/CHEFE
```

MetaLupa continua fazendo falsificação interna do crítico e bloqueando falso verde; isso não obriga swarm/Judge externo em toda mudança.

## 10. Benchmark privado

Quando SEGREDO/CHEFE quiser provar o organismo sem expor vantagem:

```text
TASKS_SECRETAS
→ HASH ANTES
→ CENTRALDARK EXECUTA SEM GABARITO
→ RECEIPTS/LOGS
→ JUDGE/CONTRAPROVA
→ RESULTADO
→ ABRIR GABARITO
→ MEDIR ACERTO|ERRO|TRANSFERENCIA|EFICIENCIA|ROBUSTEZ
```

O benchmark mede o sistema composto, não somente um modelo.

## 11. Snapshot compartilhado mínimo

```yaml
JARVIS_STATE:
  mission_id: "id"
  mission: "objetivo atual"
  authority: "SEGREDO/CHEFE"
  coordinator: "SOL"
  executor: "HERMES|outro writer autorizado"
  phase: "fase atual"
  scope:
    allowed: []
    denied: []
  writer:
    agent: "writer atual"
    workspace: "branch/worktree/ambiente"
  head:
    repository: "owner/repo"
    branch: "branch"
    sha: "sha"
  tools:
    proved_available: []
    unknown: []
  authorized_action: "classe/ação vigente"
  last_proof:
    type: "teste/check/log/diff/runtime"
    reference: "id/sha/url"
  pending: []
  next_gate: "verificação objetiva"
  status: "RUNNING|BLOCKED|LIVE|DONE"
```

Campos desconhecidos ficam `UNKNOWN`.

## 12. Handoff

```yaml
WRITER_HANDOFF:
  mission_id: "id"
  from_writer: "atual"
  to_writer: "novo"
  head_sha: "sha"
  dirty_state: false
  pending_actions: []
  next_gate: "teste seguinte"
  authorization_reference: "autorização vigente"
```

Sem handoff, segundo writer fica read-only.

## 13. Segurança

- sem force-push;
- sem reset destrutivo;
- sem secret em log/commit/chat;
- ação irreversível com `UNKNOWN` material exige mapa/backup/rollback;
- `UNKNOWN|SKIPPED|timeout|SHA divergente` não viram PASS;
- sem V1/V2/V3 ou memória/orquestrador paralelo sem GAP_REAL.

## 14. Fórmula final

```text
SEGREDO/CHEFE NO VOLANTE
+ SOL COMO IDENTIDADE OPERACIONAL RECONSTRUIVEL
+ HERMES COMO EXECUTOR
+ MODELOS/TOOLS COMO CAPACIDADES SUBSTITUIVEIS
+ N PERCEPCOES NORMALIZADAS POR EVIDENCIA
+ REALIDADE COMO ARBITRO
+ CONTEXTO RECUPERAVEL
+ UM WRITER POR ESCOPO
+ APRENDIZADO CANONICO
+ DEPLOY CAUSAL
+ METALUPA PROPORCIONAL
+ CONVERGENCIA TOTAL SOB DEMANDA
= EFICIENCIA + CONTINUIDADE + PROVA SEM PARALISIA
```
