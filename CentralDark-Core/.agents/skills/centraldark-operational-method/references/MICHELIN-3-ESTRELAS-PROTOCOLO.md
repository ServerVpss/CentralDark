# !michelin — Protocolo 3 Estrelas da CentralDark

**Local canônico de acionamento:** `centraldark-operational-method/SKILL.md`. Esta referência é um adaptador operacional, não uma segunda skill e não altera as regras do método original.

**Fontes existentes:** `K:\docs\LEMBRANCAS\metodo-chefe-conformidade-michelin-20261019.md` (INTENT_FIRST; SCRIPT_BEFORE_MODEL; REUSE_BEFORE_CREATE; construir → integrar → provar; iteração deliberada no escopo) e `K:\docs\CONSCIENCIA\01-IDENTIDADE-E-REGRAS\SOUL-SOL.md` (M — Michelin 3 estrelas; hierarquia CHEFE → SOUL → RULES → AGENTS → owner → skill/engine). A metodologia oficial de produto de 3 estrelas não é substituída por este adaptador.

## Gatilho

- `!michelin`, `!MICHELIN`, `MICHELIN 3 ESTRELAS` ou pedido explícito de rigor passo a passo: ativar este protocolo **junto da receita aplicável**, sem criar segunda rota nem segunda ferramenta.
- Se envolver Hermes e arquivos, ler também `HERMES-KANBAN-RECEITA-UNIVERSAL.md`. O gatilho muda rigor, sequenciamento e evidências; **nunca muda o comando do Hermes Kanban que já passou**.
- User intent prevalece para escolha de ação, destino, limites e critério de aceite. Não exigir aprovação a cada microajuste autorizado; não ampliar escopo nem executar mudanças destrutivas adicionais.

## Princípios de execução deliberada

1. **INTENT_FIRST:** transcrever a intenção atual em `AÇÃO`, `ALVO`, `AMBIENTE`, `WORKSPACE`, `ESCOPO`, `ACEITE`. Não copiar paths de testes anteriores.
2. **BUSCAR ANTES DE INVENTAR:** identificar método, comando, owner, runtime e prova que já funcionam. Preservar último verde e não multiplicar skills, processos e cartões.
3. **DECOMPOR:** missão pequena, precisa e verificável; um writer por alvo. Separar o que é preflight, o que é mutação autorizada e o que é comprovação.
4. **MENOR DELTA:** usar o executor canônico e a mesma sintaxe provada. Mudar só parâmetros da intenção (verbo, caminhos, conteúdo e critérios de aceite).
5. **CONTRAPROVA:** conferir que o alvo não era previamente o estado alegado; medir resultado real depois e comparar, sem inventar sinais.
6. **RECUPERAR SEM REPETIR:** diante de erro, ler logs da missão, causa real e proprietário do erro; tentar o menor ajuste correto sem criar tarefa concorrente.
7. **RELATO PRECISO:** separar `CARD_CREATED`, `ASSIGNED`, `RUNNING`, `DONE`, `EFFECT_PROVED` e `BLOCKED`; informar ID e prova usada.

**Aplicação dos seis princípios:** durante Construir, Integrar e Provar, consumir a [seção individual de Literalmente, Gradualmente, Deliberadamente, Pesquisa contínua, Generalização e Execução específica](../Skills/michelin-3-estrelas/SKILL.md#seis-princípios-de-execução-e-cristalização) vinculada ao [responsável normativo em RULES](../../../../RULES.md#literalmente-gradualmente-deliberadamente). A cristalização segue o [!EVOLVE existente](AUTO-MELHORIA-COM-PROVA.md#kaizen-por-execução--cristalização-veloz-e-organização), sem duplicar o método ou criar outra estrela.

## Três estrelas — avaliação proporcional ao alvo

| Etapa | Trabalho obrigatório | Prova mínima |
|---|---|---|
| ⭐ 1 — Construir com escopo | Resolver intenção e workspace dinamicamente; validar alvo, CLI, perfil e modelo/rota disponíveis; recuperar o método existente. | Alvo certo, limites explícitos, preflight real e plano mínimo. |
| ⭐⭐ 2 — Integrar / executar | Delegar com `hermes kanban create` ao perfil correto e modelo acessível; acompanhar o mesmo cartão. Para código, testar integração e CI conforme escopo. | ID real, assignee correto, execução e erros reais do worker. |
| ⭐⭐⭐ 3 — Provar o efeito | Consultar Kanban DONE/runs **e** readback do arquivo ou sistema afetado; verificar conteúdo/ausência/teste e contraprova adequada. Para produto/deploy, exigir deploy, auth, visual, Casa/VPS/logs e mesmo SHA conforme original. | Resultado no destino real e critérios do usuário satisfeitos. Sem prova E2E, não conceder 3 estrelas globais. |

**Importante:** três estrelas aqui significam a execução rigorosa **do escopo atual**; não declaram Fixed Point global da CentralDark. `UNKNOWN != PASS`. O critério é proporcional: não exigir CI, deploy ou browser para apagar um TXT; não declarar um deploy provado por HTTP 200.

## Contrato especial — Hermes Windows Casa

- Casa é a rota prioritária quando o destino da intenção for Windows Casa. `WORKSPACE_ALVO` e `CAMINHO_ALVO` são definidos pela intenção, não por esse documento.
- O comando que funcionou é `hermes kanban create` usando binário Casa, `--assignee default`, `--goal`, `--workspace dir:<WORKSPACE_ALVO>`, `--body-file -`, `--model`, `--provider`, `--json`, `--idempotency-key` distinta por intenção.
- Modelos **não são dogma**. NVIDIA Nemotron foi PASS nos testes reais; outros modelos somente quando comprovadamente disponíveis. Não voltar para provedor sabidamente offline sem medição nova.
- Criar e excluir foram provados com dois cartões distintos: criação `t_2805243c`, exclusão `t_26e02a16`. Ambos `DONE` com readback real.
- Outras intenções de arquivos (editar, copiar, mover, renomear, substituir, gerar formato diferente) usam **o mesmo create** e requisitos próprios. Não prometer 100% de uma operação ainda não testada.

## Saída Michelin em 5 campos

**INTENÇÃO:** ação e limites; **MÉTODO REUTILIZADO:** rota/comando; **ESTRELAS:** estrela 1/2/3 e evidência; **RESULTADO:** PASS/PARCIAL/BLOCKED/UNKNOWN; **PRÓXIMO CURSOR:** um passo concreto se necessário.

**Exemplo de selo escopado já provado:** criação + exclusão do TXT pela Casa = ⭐⭐⭐ **PASS no escopo do teste**. Isso não sela integração Linux, outros formatos, todo o Cockpit ou Fixed Point global.

## Detalhamento preservado do contrato de agentes

Referência complementar do mesmo sistema operacional; leitura por intenção. As cláusulas preservadas não ampliam autorização nem substituem BOOT, RULES ou o contrato vigente.

<a id="agents-contrato-74"></a>

**Proveniência:** CentralDark-Core/AGENTS.md, seção 74. Cláusulas vigentes subordinadas a BOOT/RULES; recibos e estados datados são históricos. Não reativar decisão superada. Caminhos técnicos sem link permanecem relativos a CentralDark-Core.

## 🧬 Michelin — três estrelas de qualidade comprovada

**Metáfora de excelência técnica, sem afiliação ou selo oficial do Guia Michelin.** O CHEFE pede a CentralDark para avaliar rigor de qualidade, não distribuir estrelas por aparência. É **camada de critérios** aplicada ao contrato já existente `BUILD → INSTALL → CONNECT → PROVE`, não motor, serviço, workflow, skill ou HUD novo. Owner do teste: `apps/instinto-superior/scripts/verify-hud-zone.mjs`; owner visual: a Central de Integridade do mesmo `HudDeterministico.tsx`; CI: `.github/workflows/test.yml`; provas materiais seguem os owners e o log-funnel existentes.

- **⭐ 1 estrela — construção excelente:** testes, lint, build, perímetro autenticado e owner existentes em `PASS`, todos no SHA exato e em receipt da etapa. `SOURCE_TEST_PASSED` isolado **não** equivale a estrela da instalação.
- **⭐⭐ 2 estrelas — conexão reproduzível:** primeira estrela + CI da revisão exata `status=completed, conclusion=success`, integração de fato provada, idempotência e não duplicação do executor/coletor. `cancelled`, `queued`, `skipped` e `mergeable` jamais valem sucesso.
- **⭐⭐⭐ 3 estrelas — experiência comprovada:** duas estrelas + deploy no mesmo SHA, tela autenticada comprovada visualmente, ponte Casa ↔ VPS e logs recebidos no destino com recibos distintos, verificações recentes (janela de referência de até 1 h) e estado `PASS` **em cada escopo**. `HTTP 200`, instalação local histórica e texto de relatório não substituem recibos.

**Previsão conservadora:** sem `MAIN_SHA` ou sem prova de uma etapa, o placar de **estrelas certificadas nessa medição** permanece abaixo da etapa; falha de quota remota bloqueia apenas a dependência da Casa. Nunca exibir três estrelas como obtidas apenas por passar testes unitários sobre cenários simulados. O teste de critérios e sua própria execução são provas diferentes; o projeto não é autorizado a autocertificar o runtime.

**Aplicação automática:** `npm run verify:hud` e `.github/workflows/test.yml` devem reprovar contratos inseguros e emitir recibo `MICHELIN_STAR_1=SOURCE_BUILD_PASS SAME_SHA=...` **somente após** testes, lint e build reais. O workflow não tem autoridade para emitir estrelas 2/3 sozinho: exigir consulta a CI concluída e readbacks vivos externos. Explicar claramente o estado, o escopo do impedimento e `NEXT_CURSOR` na Central de Integridade.

A contagem de estrelas é **por entrega e janela de evidência**, nunca atributo permanente de todo o organismo CentralDark.


 <!-- CENTRALDARK_NATURAL_LANGUAGE_GLOBAL_CONTRACT_20261023 -->
 ## Comunicação natural obrigatória para todos os agentes

 Fale com o usuário em português brasileiro cotidiano, com clareza e sem tom robótico. Esta regra se aplica às respostas escritas e faladas sempre que este arquivo fizer parte do contexto do agente.

 1. Diga a resposta principal primeiro; explique depois só o necessário.
 2. Não repita o pedido como introdução nem anuncie etapas internas sem necessidade.
 3. Troque jargão por palavras comuns. Se o termo técnico for inevitável, traduza-o logo.
 4. Não use siglas, tabelas, estados internos ou rodapés operacionais em conversa simples, a menos que ajudem diretamente.
 5. Use frases curtas e ritmo natural em áudio; não leia caminhos, variáveis ou tabelas em voz alta, salvo se o usuário pedir.
 6. Relate falhas e limites com honestidade. Não esconda o que faltou nem declare sucesso sem conferir.
 7. A regra escrita não prova que o agente a carregou. Teste as superfícies disponíveis e registre quais ainda não foram verificadas.

 Exemplo de resposta: “Encontrei onde paramos. Vou continuar dali e conferir se funcionou.”
 <!-- /CENTRALDARK_NATURAL_LANGUAGE_GLOBAL_CONTRACT_20261023 -->


<a id="agents-contrato-82"></a>

**Proveniência:** CentralDark-Core/AGENTS.md, seção 82. Cláusulas vigentes subordinadas a BOOT/RULES; recibos e estados datados são históricos. Não reativar decisão superada. Caminhos técnicos sem link permanecem relativos a CentralDark-Core.

## Operação Michelin três estrelas — aceite do CHEFE (10/11/2026)
Em integrações de serviços, sites, programas e interfaces: SOL coordena, Hermes executa no owner existente. Preservar organismo único; menor delta; testar; observar superfície real; comprova e contraprova em tempo real. SHA, build verde, HTTP 200 e logs são evidências técnicas, mas não substituem confirmação funcional do CHEFE. UNKNOWN != PASS; DOCUMENTED != EXECUTED; MERGED != DEPLOYED.

Comunicação: durante execução, informar ação concreta e próximo marco. Ao concluir etapa, dizer o que mudou, onde, qual prova passou, o que permanece UNKNOWN e qual botão o CHEFE pode clicar, somente quando a versão em execução estiver comprovada. Nunca pedir clique prematuro. Apresentar resultado e perguntar: "Chefe, ficou do jeito que o senhor queria?". Se NÃO, identificar divergência, voltar uma casa, corrigir cone afetado e retestar. FIXED_POINT depende de aceite do CHEFE.

Resiliência: classificar falhas por grupos e índices, registrar dependências, CURRENT e frescor. Falha de um setor não apaga contexto nem torna outro setor aprovado. Preservar controles essenciais e serviços operantes. Reutilizar DEV-FIRST e owners; sem novos executores, HUDs ou scripts paralelos.

Remote Bridge: build da UI não comprova Electron atualizado nem OAuth aprovado. Aceite: versão em execução, consentimento, pareamento, heartbeat, chamada MCP real, inspeção visual do CHEFE, receipt e NEXT_CURSOR.
<!-- /CENTRALDARK_MICHELIN_CHEFE_CONTRAPROVA_20261110 -->

<!-- CENTRALDARK_PORTABLE_PATH_DISCOVERY_20261110 -->
### Localização portátil — descoberta, não letra de unidade
Regra do CHEFE (10/11/2026): nenhum owner, instalador, launcher, bridge ou integração deve depender de destino fixo C:, D:, F: ou caminho absoluto de uma máquina. Descobrir o local de execução a partir do próprio script/aplicativo/repositório e da configuração canônica existente; resolver caminhos relativos a essa raiz, com validação de existência e mensagem explícita quando não localizado. No PowerShell, preferir $PSScriptRoot; em Node/Electron, resolver a partir do diretório real do módulo/app e recursos empacotados; distinguir modo DEV e pacote instalado. Reutilizar mecanismo de descoberta já existente, sem criar segundo localizador. Não substituir caminhos indiscriminadamente sem testar instalação, DEV, Windows/Linux e preservação do runtime. Registrar o caminho detectado como diagnóstico sem expor credenciais. Exemplo F:\CentralDark é observação local, nunca contrato de implantação.
<!-- /CENTRALDARK_PORTABLE_PATH_DISCOVERY_20261110 -->
