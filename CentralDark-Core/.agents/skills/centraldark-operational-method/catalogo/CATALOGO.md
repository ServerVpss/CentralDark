# CATÁLOGO CANÔNICO CENTRALDARK — uma skill, vários módulos reutilizados

**Owner único:** `centraldark-operational-method`. Cópias importadas com SHA-256; originais preservados para manter compatibilidade.

## ROV — controles, replay e edição veloz

Reutilizar [mapa Gênesis Desktop](comprovacoes/centraldark-desktop-controls-20261129.json), [rotas UI](../references/UI-MULTIJANELA-ROTAS-CACHE-20261030.md#rov--mapa-persistente-de-controles-do-desktop-29112026) e [auto-melhoria com prova](../references/AUTO-MELHORIA-COM-PROVA.md#kaizen-por-execução--cristalização-veloz-e-organização). Revisar só o delta útil após cada execução; não converter mapa em autorização nem presença em prova. Usar indexador e scripts existentes. Vínculo autoral fora de AUTOCATALOGO.


## CentralDark Desktop - self builder (Code-OSS)

Receita operacional unica: [centraldark-builder-destop](../Skills/centraldark-builder-destop/SKILL.md). SOURCE e ZIP intactos em C:\CENTRALDAR DESKTOP; projeto aponta para F:\CentralDark e builder aponta para build/ nativo. Falha MSB4019 em node-gyp foi identificada; cada install, compile e EXE precisa de exit e readback separado. Nao confundir builder nativo com saida nem publicar etapas ainda pendentes.

## Visual Studio — programação, diagnóstico e build

Receita única: [centraldark-visual-studio-build](../Skills/centraldark-visual-studio-build/SKILL.md). Contém seis operações reutilizáveis (localizar_funcao, buscar_referencias, listar_erros_compilacao, inspecionar_falha, executar_testes, compilar_alteracoes), preflight do compilador, preservação dos builders existentes e aprendizado CentralDark-gram/WinUI. Classificação: DOCUMENTADO; pacote validado (6/6 receitas e integridade ZIP); consumo e execução de todas as rotas no Hermes PENDENTES. Não cria ferramentas MCP, motor ou catálogo paralelo.

## MCP Builder — projeto, implementação e avaliação de servidores MCP

Receita única: [mcp-builder](../Skills/mcp-builder/SKILL.md). Filho canônico da Skill Mãe para planejar, implementar, revisar, testar e avaliar servidores MCP. Em intenção CentralDark, deve reutilizar os owners e módulos MCP existentes, usar o [checkpoint do próprio owner](../Skills/mcp-builder/checkpoint/README.md) e fechar mudanças materiais pelo `skill-synchronization`; não cria gateway, runtime, servidor ou catálogo paralelo por implicação. A entrada ChatGPT existente permanece a mesma identidade `mcp-builder`; integração no catálogo não prova execução de servidor MCP.

## Diálogo Reflexivo da Intenção

[Reflective Intent Dialogue](../Skills/centraldark-dialogo-reflexivo-da-intencao/SKILL.md): escuta reflexiva, reparo conversacional, metacomunicação e continuidade da intenção. Seleção: qualquer conversa CentralDark, correção, nova ideia lateral, ou observação que não deve interromper missão ativa. Sempre conectado à Skill Mãe; operacionalmente junto de Kimetsu Remix + Michelin 3 Estrelas. Skill catalogada não comprova consumo do Hermes.

## Navegador administrativo

Gatilhos: conferir painel, botão, formulário, configuração, EasyPanel ou Cloudflare. Carregar o [Método único da Skill-Mãe](../SKILL.md#método-único-contexto-vivo-navegador-monitores-e-edição-visual-05112026) e a [receita de navegador administrativo](../references/UI-MULTIJANELA-ROTAS-CACHE-20261030.md#navegador-administrativo). Para promoção entre ambientes, seguir [centraldark-ops](../Skills/centraldark-ops/SKILL.md#easypanel-promover-da-casa-para-a-contabo).

## Roteamento por intenção

1. Ler o pedido atual: **AÇÃO**, **ALVO**, **AMBIENTE**, **CRITÉRIO DE ACEITE**.
2. Resolver `WORKSPACE_ALVO` a partir da intenção — nunca fixar C:\root ou /root.
3. Escolher o **executor** local da Casa (Windows) ou da VPS (Linux); validar que está presente no host correto.
4. Consultar `hermes kanban assignees` e escolher perfil realmente disponível.
5. Carregar **Kimetsu Remix + 17 Respirações** antes de execução material e escolher a respiração pela condição observada, não por estética.
6. Escolher modelo, provedor **e reasoning effort** por evidência da tarefa; distinguir default do perfil, override por cartão e preset de sessão/Desktop.
7. Despachar com **`hermes kanban create`**. A descrição da missão determina se a ação é criar, remover, editar ou verificar.
8. Conferir `kanban show`, `kanban runs`, `reasoning_effort` quando disponível e o **efeito real no ambiente-alvo**.

### Meta-Lupa + Kimetsu: duas mãos do mesmo método

Para auditoria de qualquer execução, usar as duas camadas do mesmo circuito:

- [Meta-Lupa](../../meta-lupa/SKILL.md) é a mão da falsificação, da contraprova,
  do XP comprovado e do selo `selo-xp/v1` no ledger existente.
- [Kimetsu](../Skills/kimetsu-brainstorm/SKILL.md) é a mão do diagnóstico e da
  escolha da técnica, sempre orientada pelo catálogo e pela condição observada.
- Este [Método Operacional CentralDark](../SKILL.md) é o owner do ciclo:
  intenção → owner → menor delta → execução → efeito → contraprova → recibo.

O catálogo somente roteia; não prova carregamento, execução ou runtime. A
seleção Kimetsu deve apontar para a técnica escolhida e a execução deve deixar
recibo no ledger Meta-Lupa. Sem evidência aceita, não há XP nem ponto fixo.
Não criar segundo roteador, ledger, agente ou skill para essa integração.

**Ordem de autoridade para Hermes Desktop/CLI/Kanban:** consultar primeiro o GitHub/documentação oficial `NousResearch/hermes-agent`; depois medir a versão instalada (`hermes --version`), o help local e o estado/config/schema da Casa. Nunca promover comportamento do upstream a capacidade local sem confronto de versão.

**Receita parametrizada e detalhada:** [Hermes Kanban universal](../references/HERMES-KANBAN-RECEITA-UNIVERSAL.md).

**HANDOFF DA MIGRAÇÃO CENTRALDARK-REMOTE PARA PRÓXIMO AGENTE:** [leitura canônica do handoff](../references/HANDOFF-CENTRALDARK-REMOTE-20261024.md). Continuar o cartão `t_5b386368` conforme estado vivo, preservar a missão antiga bloqueada como prova de preflight e não reexecutar o instalador nem disputar os arquivos do worker. A intenção do CHEFE é comum às contas; cada conta precisa consultar o mesmo arquivo de transição.

**HUD ESTILO GAME FIXO V1:** ao apresentar o placar Michelin, preservar integralmente a moldura de linhas duplas do ultimo HUD aprovado pelo usuario (cabecalho, missao, ambiente, barra 100%, painel com 13 resultados historicos, inventario, duas missoes, tres estrelas e rodape). Um unico quadro; nenhuma lista gigante; evolucao so aditiva. Metricas de missoes futuras dependem de readback real. Contrato registrado no SKILL.md canônico.

**Gatilho `!michelin` — skill Michelin 3 estrelas:** [SKILL.md](../Skills/michelin-3-estrelas/SKILL.md) + [protocolo detalhado](../references/MICHELIN-3-ESTRELAS-PROTOCOLO.md), carregados junto da receita da intenção. Fases **construir → integrar → provar**, testes e contraprova sem substituir o comando que já funcionou. Fonte histórica preservada: `docs/LEMBRANCAS/metodo-chefe-conformidade-michelin-20261019.md`; registro de aprendizado: `docs/CONSCIENCIA/APRENDIZADOS/2026-10-24-MICHELIN-3-ESTRELAS-SKILL-HERMES-CASA.md`. Hierarquia constitucional: `docs/CONSCIENCIA/01-IDENTIDADE-E-REGRAS/SOUL-SOL.md`. Selo limitado ao escopo executado.

## Rotas existentes

| Destino | Executor | Perfil | Modelo |
|---|---|---|---|
| Casa Windows | `C:\Users\Administrador\AppData\Local\hermes\bin\hermes.exe` | `default` foi comprovado na Casa | NVIDIA Nemotron comprovado; outros só após medir |
| VPS Linux | `/root/.hermes/hermes-agent/.hermes/bin/hermes` | Descobrir no host VPS | Descobrir e testar no host VPS |

O caminho VPS consta do script existente `K:\scripts\vps\neurolink-gateway-dispatch.sh`. **Leitura ao vivo:** `test -x /root/.hermes/hermes-agent/.hermes/bin/hermes` retornou `VPS_HERMES_CLI=FOUND` em 24/10/2026. Isso comprova o binário, **não** comprova perfil, provedor ou workspace na VPS; conferir esses três antes de despachar.

## Provedores medidos

| Provedor/modelo | Situação | Observação |
|---|---|---|
| `nvidia` / `nvidia/nemotron-3-ultra-550b-a55b` | **PASS Casa** | Missões de criação `t_2805243c` e remoção `t_26e02a16` concluídas |
| `custom` / `jann` (túnel Cloudflare) | **FAIL observado** | `APIConnectionError` no teste anterior, exigir nova prova |
| Qualquer outro | **UNKNOWN** | Permitido se configurado e comprovado; não declarar disponível sem teste |

## Módulos incorporados e método Michelin convertido

A skill Michelin é uma operacionalização de uma Lembrança histórica preservada. O catálogo agora contém cópias das **17 capacidades CentralDark** encontradas nos diretórios especializados (`12` no nível principal, `2` em `devops`, `3` em `software-development`). Dessas, `16` têm `SKILL.md` e uma (`centraldark-auto-sync-vscode`) contém um manifesto `package.json`. O método central permanece no `SKILL.md` da Skill-Mãe. Os scripts e as referências específicos de cada módulo ficam dentro da sua pasta integrada. **Cópia catalogada não comprova execução do runtime.** As fontes originais permanecem por compatibilidade.

| Módulo incorporado | Para qual intenção usar | Tipo de conteúdo |
|---|---|---|
| [michelin-3-estrelas](../Skills/michelin-3-estrelas/SKILL.md) | `!michelin` e execução deliberada passo a passo; carregar junto da receita da intenção | **Skill efetiva** criada a partir de Lembrança preservada; três fases, contraprova e readback |
| [intent-deploy-router](../Skills/centraldark-intent-deploy-router/SKILL.md) | Classificar a intenção antes de escolher ferramenta, escrita, deploy ou agente | Regras de roteamento |
| [capability-hud](../Skills/centraldark-capability-hud/SKILL.md) | Medir ferramentas e conectores disponíveis antes de declarar bloqueio | Diagnóstico de capacidades |
| [reuse-runtime](../Skills/centraldark-reuse-runtime/SKILL.md) | Encontrar dono e receita existentes antes de criar nova infraestrutura | Reuso e ownership |
| [boot](../Skills/centraldark-boot/SKILL.md) | Executar rotina de boot e validar HUD/receipts quando solicitado | Inicialização |
| [esteira-motor](../Skills/centraldark-esteira-motor/SKILL.md) | Distinguir Hermes/motor, deploy Actions e fila | Operação e CI |
| [autonomous-conflict-costura](../Skills/centraldark-autonomous-conflict-costura/SKILL.md) | Resolver conflitos Git/PR por método prévio | Adaptador de resolução; dono especializado permanece válido |
| [live-editing-fabric](../Skills/centraldark-live-editing-fabric/SKILL.md) | Editar e visualizar resultado sem iniciar CI desnecessária | Edição viva |
| [unified-surface-parity](../Skills/centraldark-unified-surface-parity/SKILL.md) | Alinhar interfaces Texto, Voz, Work e Desktop | Contratos de superfície |
| [hub-credential-control-plane](../Skills/centraldark-hub-credential-control-plane/SKILL.md) | Governar Hub, OAuth e conectores sem expor segredos | Credenciais e integrações |
| [vscode-log-bridge](../Skills/centraldark-vscode-log-bridge/SKILL.md) | Coletar sinais VS Code Casa via ponte existente | Observabilidade, sem exportar log bruto |
| [auto-sync-vscode](../Skills/centraldark-auto-sync-vscode/package.json) | Inspecionar dependências do auto-sync VS Code | **package.json**, não skill executável; descobrir consumidor real |

### Capacidades CentralDark incorporadas em 28/10/2026

| Pasta integrada em `../Skills/` | Quando usar | Recursos na mesma pasta |
|---|---|---|
| [centraldark-note-maintenance](../Skills/centraldark-note-maintenance/SKILL.md) | Atualizar e reconciliar notas vivas | `scripts/` com 3 scripts Python |
| [centraldark-hermes-operations](../Skills/centraldark-hermes-operations/SKILL.md) | Operar Hermes, cron, SSH e portas | `SKILL.md` |
| [reconciliacao-diaria-centraldark](../Skills/reconciliacao-diaria-centraldark/SKILL.md) | Reconciliar estado e checklist diário | `SKILL.md` |
| [centraldark-evidence-reconciliation](../Skills/centraldark-evidence-reconciliation/SKILL.md) | Comparar provas de código, runtime e HUD | `references/` com 2 receitas |
| [centraldark-ops](../Skills/centraldark-ops/SKILL.md) | Operações integradas da Casa, GitHub e VPS | `references/` com 5 receitas |
| [centraldark-oracle-surface](../Skills/centraldark-oracle-surface/SKILL.md) | Consultar a superfície Oracle já existente | `SKILL.md` |

**Sincronização deliberada e preservação:** executar `scripts/atualizar-catalogo-self-healing.ps1 -SincronizarSkillsCentralDark` a partir desta Skill-Mãe. Importa **somente** as pastas CentralDark conhecidas, preserva arquivos originais e exige destino sem edição local antes de atualizar cópias divergentes. O atualizador já existente registra SHA, datas e histórico no índice vivo. Não mover o owner original nem eliminar caminhos usados pelos loaders até que exista prova de substituição funcional.


## Demonstração comercial — CURSOR_MOUSE coordenado

**Receita:** `CENTRALDARK_CURSOR_MOUSE_DEMO`. Os comandos `!CENTRALDARK iniciar teste do mouse`, `!CENTRALDARK iniciar teste do mause`, `!CENTRALDARK iniciar teste do cursor` e `!CENTRALDARK iniciar teste do cursor_mouse` são aliases da mesma intenção.

Owner: [centraldark-hermes-visual-computer-use](../Skills/centraldark-hermes-visual-computer-use/SKILL.md). Executor: [demo_cursor_mouse.py](../Skills/centraldark-hermes-visual-computer-use/scripts/demo_cursor_mouse.py). A receita mantém **um writer**, cria quatro sessões Cua efêmeras, deixa quatro cursores virtuais visíveis, percorre a rota humana `4 → 2 → 1 → 3 → 4` e encerra todas as sessões no final. O mouse físico permanece intocado porque `move_cursor` usa `scope=window`.

No Windows, os quatro cursores podem permanecer visíveis ao mesmo tempo, mas o daemon despacha os movimentos em ordem subsequente; isso é **paralelismo visual coordenado**, não quatro inputs físicos concorrentes. A tentativa de quatro writers concorrentes em 25/11/2026 gerou timeouts e foi rejeitada. A rota aprovada preserva `ONE_WRITER_PER_SCOPE`.

Prova da Casa em 25/11/2026: replay dinâmico resolveu `DISPLAY1..4` pelo binding humano atual, criou quatro sessões, completou cinco estágios, retornou `completed=true` e `cleanup=true`. A confirmação humana da demonstração anterior do mesmo método foi positiva; cada replay novo continua exigindo prova própria antes de afirmar visibilidade humana.


### Presets de velocidade comprovados

A mesma receita `CENTRALDARK_CURSOR_MOUSE_DEMO` possui níveis verificados: **30% = DEMONSTRATIVO**, **50% = FLUIDO** e **100% = RÁPIDO**. O executor converte esses nomes/percentuais nos timings medidos; nenhum deles cria outro método ou outro writer. Prova: [cursor-mouse-speed-presets-20261125.json](comprovacoes/cursor-mouse-speed-presets-20261125.json).

## Descoberta e auditoria

- **Inventário importado**: [ARQUIVOS.json](ARQUIVOS.json), com SHA256 dos 15 arquivos de 11 módulos.
- **Índice de navegação**: [INDICE-PESQUISA.md](INDICE-PESQUISA.md), por intenção e palavra-chave.
- **Buscador próprio**: [../scripts/pesquisar-catalogo.ps1](../scripts/pesquisar-catalogo.ps1); consulta somente leitura.
- **Receita universal**: [../references/HERMES-KANBAN-RECEITA-UNIVERSAL.md](../references/HERMES-KANBAN-RECEITA-UNIVERSAL.md).
- **Provas reais**: criação `t_2805243c` DONE (TXT com conteúdo correto); exclusão `t_26e02a16` DONE (TXT ausente).
- **Fronteira**: cada ambiente tem seus próprios perfis, modelos e workspaces. Cartão `READY` sem assignee não executa. `DONE` exige confirmação do efeito.
- **Preservação**: originais mantidos; não modificar GitHub/main, VPS ou Cockpit além do escopo autorizado.

<!-- AUTOCATALOGO:INICIO -->
## Inventário vivo com horários e rastreabilidade

**Última sincronização (Casa):** 2026-11-04 23:57:26 -03:00. **Arquivos:** 146. **Skills:** 23.

Este bloco é mantido pelo script canônico. Datas vêm do sistema de arquivos; SHA indica mudança de bytes. Verificação funcional requer prova separada.

| Skill | Criada em (Casa) | Modificada em (Casa) | SHA-256 (12) |
|---|---|---|---|
| `catalogo/skills-integradas/centraldark-hub-credential-control-plane/SKILL.md` | 2026-10-24T18:41:19-03:00 | 2026-10-12T02:29:56-03:00 | f907162e7819 |
| `SKILL.md` | 2026-11-04T23:57:26-03:00 | 2026-11-04T23:57:26-03:00 | 57a11a7e6425 |
| `Skills/centraldark-autonomous-conflict-costura/SKILL.md` | 2026-11-04T04:09:28-03:00 | 2026-11-04T04:09:28-03:00 | 6b2d8b4019b4 |
| `Skills/centraldark-boot/SKILL.md` | 2026-11-04T04:09:28-03:00 | 2026-11-04T04:09:28-03:00 | c80518473e62 |
| `Skills/centraldark-capability-hud/SKILL.md` | 2026-11-04T04:09:28-03:00 | 2026-11-04T04:09:28-03:00 | e087a4fd1efa |
| `Skills/centraldark-dialogo-reflexivo-da-intencao/SKILL.md` | 2026-11-04T23:51:34-03:00 | 2026-11-04T23:55:32-03:00 | 6f36aa57d19b |
| `Skills/centraldark-esteira-motor/SKILL.md` | 2026-11-04T04:09:28-03:00 | 2026-11-04T04:09:28-03:00 | 49745155400e |
| `Skills/centraldark-evidence-reconciliation/SKILL.md` | 2026-11-04T04:09:28-03:00 | 2026-11-04T04:09:28-03:00 | 2aa36f69bf5e |
| `Skills/centraldark-hermes-operations/SKILL.md` | 2026-11-04T04:09:28-03:00 | 2026-11-04T23:55:32-03:00 | 3c951071727b |
| `Skills/centraldark-hermes-visual-computer-use/SKILL.md` | 2026-11-04T04:09:28-03:00 | 2026-11-04T04:09:28-03:00 | a9b8af89517d |
| `Skills/centraldark-hub-credential-control-plane/SKILL.md` | 2026-11-04T04:09:28-03:00 | 2026-11-04T04:09:28-03:00 | f907162e7819 |
| `Skills/centraldark-integration-verification/SKILL.md` | 2026-11-04T04:09:28-03:00 | 2026-11-04T04:09:28-03:00 | 8465c3d03342 |
| `Skills/centraldark-intent-deploy-router/SKILL.md` | 2026-11-04T04:09:28-03:00 | 2026-11-04T04:09:28-03:00 | 5d84730741eb |
| `Skills/centraldark-linux-vmware-rawdisk/SKILL.md` | 2026-11-04T04:09:28-03:00 | 2026-11-04T04:09:28-03:00 | e2bb7af00c78 |
| `Skills/centraldark-live-editing-fabric/SKILL.md` | 2026-11-04T04:09:28-03:00 | 2026-11-04T04:09:28-03:00 | 23484d80e412 |
| `Skills/centraldark-note-maintenance/SKILL.md` | 2026-11-04T04:09:28-03:00 | 2026-11-04T04:09:28-03:00 | 101065acde8a |
| `Skills/centraldark-ops/SKILL.md` | 2026-11-04T04:09:28-03:00 | 2026-11-04T04:09:28-03:00 | b7163181023d |
| `Skills/centraldark-oracle-surface/SKILL.md` | 2026-11-04T04:09:28-03:00 | 2026-11-04T04:09:28-03:00 | 4b8a7ca948be |
| `Skills/centraldark-reuse-runtime/SKILL.md` | 2026-11-04T04:09:28-03:00 | 2026-11-04T04:09:28-03:00 | 7be349147606 |
| `Skills/centraldark-unified-surface-parity/SKILL.md` | 2026-11-04T04:09:28-03:00 | 2026-11-04T04:09:28-03:00 | 1c8439a3c1f6 |
| `Skills/centraldark-vscode-log-bridge/SKILL.md` | 2026-11-04T04:09:28-03:00 | 2026-11-04T04:09:28-03:00 | d28db794b3a1 |
| `Skills/michelin-3-estrelas/SKILL.md` | 2026-11-04T04:09:28-03:00 | 2026-11-04T23:55:32-03:00 | d600f9334729 |
| `Skills/reconciliacao-diaria-centraldark/SKILL.md` | 2026-11-04T04:09:28-03:00 | 2026-11-04T04:09:28-03:00 | cdb5809ce228 |

- [Índice de todos os arquivos com datas](INDICE-VIVO.md)
- [Inventário técnico de hashes e referências](ARQUIVOS-VIVOS.json)
- [Alertas de integridade](VALIDACAO-AUTOMATICA.md)
- [Histórico das alterações](HISTORICO-MUDANCAS.jsonl)
- [Método de autorreparo e evidência](../references/AUTO-MELHORIA-COM-PROVA.md)
<!-- AUTOCATALOGO:FIM -->

<!-- CENTRALDARK_META_RSI_CATALOG_20261106 -->
## META-RSI 40/40 integrado por metodo

Consultar [META-RSI](Skills/meta-rsi/SKILL.md), [matriz 40/40](catalogo/META-RSI-40.md), [Kimetsu](Skills/kimetsu-brainstorm/SKILL.md). Todos os 40 recebem APPLIED ou NOOP_JUSTIFIED por rodada. O Hermes e o executor unico; as skills nao sao 40 processos. Os META preservam owners externos e entradas legadas ate teste de loader. RUNTIME_40_OF_40=UNKNOWN.


## CUA local — recuperação de acesso (30/12/2026)

**Gatilhos:** `cua-driver`, cursor virtual, `Access denied`, `os error 5`, `named pipe`, `\\.\pipe\cua-driver`, sessão e integridade do Windows. [Receita e prova no owner Hermes Visual Computer Use](../Skills/centraldark-hermes-visual-computer-use/SKILL.md#recuperacao-do-cua-local-quando-o-canal-retorna-erro-5-2026-12-30) + [Segredo Agente Remoto](../Skills/segredo-agente-remoto/SKILL.md). Acesso local autorizado antes da dependência de transporte remoto; preservar aprovação pontual, um input e readback. Clique comprovado; movimento visual ainda não comprovado nesta ocorrência.
