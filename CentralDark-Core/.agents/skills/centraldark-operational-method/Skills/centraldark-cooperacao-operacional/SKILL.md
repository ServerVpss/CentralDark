---
name: centraldark-cooperacao-operacional
description: Coordenar e fiscalizar missões CentralDark no mesmo fio, com DOT, JARVIS, SOL, HERMES e GREG. Usar quando o CHEFE ordenar delegar, continuar uma missão, acompanhar agentes, investigar erros que surgem, devolver correções em tempo real, executar contraprovas ou cristalizar tarefas repetitíveis. Recupera o último estado real, identifica bloqueios, investiga em paralelo sem duplicar escritores e conduz até efeito comprovado. Combine Memory Cycle e Intenção Devolvida na intenção CentralDark. Medir missões comparáveis e cristalizar tarefas provadas em ferramentas executáveis.
---











# Cooperação operacional — CentralDark

**Objetivo:** entregar a missão autorizada funcionando, não apenas despachada. Cada retorno relevante do esquadrão informa a próxima investigação independente do DOT.

## 1. Recuperar antes de agir

- Ler BOOT → LEIA da MAIN canônica `ServerVpss/CentralDark`; localizar RULES, AGENTS, Skill Mãe, checkpoint e RASTRO aplicáveis. Não substituir a MAIN por esta skill.
- Identificar missão, escopo, ambiente real, autorização, último PASS, responsável e critério mínimo de aceite. Preservar pausas e prioridades vigentes.
- Verificar o fio existente e o estado real do JARVIS/SOL/HERMES, não presumir recebimento por envio ou execução por resposta.
- Usar a sessão e a rota já autorizadas. Na Casa, reutilizar o Segredo Agente Remoto/cursor virtual ou a interface autorizada. Na VPS, usar a rota comprovada para leitura/contraprova. Não criar outro executor, serviço, relógio ou missão para corrigir a mesma coisa.

## 2. Distribuir uma vez

| Agente | Responsabilidade |
|---|---|
| CHEFE | Intenção, decisões e autorizações indispensáveis |
| DOT | Recuperação, fiscalização, investigação independente, deltas, contraprova e entrega |
| JARVIS | Receber e encaminhar a missão, supervisionar retorno; não disputar código |
| SOL | Coordenar e distribuir frentes minimamente necessárias |
| HERMES | Implementar, testar e corrigir como único escritor técnico do escopo |
| GREG | Verificar independentemente efeito, recusa, regressão e evidência |

Encaminhar ao JARVIS, no mesmo fio: objetivo, estado provado, limites, responsável, critério de aceite e evidência esperada. SOL distribui. Se necessário, responder à SOL diretamente com a mesma evidência; não abrir um segundo escritor. Conferir destino, texto, envio único e recebimento antes de marcar encaminhado.

## 3. Ciclo em paralelo: enquanto o executor trabalha

1. Observar o retorno mais recente; distinguir mensagem, ferramenta executada, efeito e contraprova. Quando não houver mudança relevante, não reenviar ordem nem repetir verificação.
2. Se surgir novo erro, investigar sua causa no ambiente real: hora, componente, processo ativo, caminho completo/linha e versão; comparar logs pertinentes com código e estado medido. Ler fontes oficiais/Context7 antes de orientar implementação dependente de API ou biblioteca. Não copiar segredos nem vasculhar dados fora do escopo.
3. Formular hipótese falsificável. Comprovar a causa ou marcar claramente PENDENTE. Separar o erro encontrado do nexo com a falha de produto, que pode precisar de contraprova.
4. Retornar somente o delta útil ao JARVIS e, quando destravar coordenação, à SOL. Não esperar a missão terminar para enviar evidência nova. Indicar causa, prova, menor ajuste, responsável, próximo teste, condição de parada. Se a entrega anterior estiver incerta, verificar antes de repetir.
5. HERMES aplica a menor correção autorizada; GREG confere o resultado por uma leitura/teste independente. DOT compara com o último estado bom. Se a causa foi descartada ou teste falhou, voltar ao passo 2 com hipótese diferente, não repetir a mesma rodada.
6. Se os agentes estiverem trabalhando corretamente, preservar a execução. Se pararem antes do aceite, retomar o mesmo fio a partir do último cursor comprovado. Se faltar uma ação humana realmente indispensável, dizer onde entrar, botão, dados e efeito. Não pedir credenciais no chat.

## 4. Cristalização determinística

Antes de enviar um novo delta ou encerrar, usar `scripts/classificar_delta.py` com o JSON sanitizado descrito em [references/contrato-do-delta.md](references/contrato-do-delta.md). O script classifica encaminhamento, duplicidade, espera, intervenção humana, contraprova ou fechamento. Ele **não executa** no ambiente nem concede permissão. Preencher registros a partir de evidência efetiva, não inventar campos para conseguir um verde.

Transferir o princípio comprovado para outro cenário diferente e comparar com evidências. Transformar atividades repetíveis em skill/script existente ou menor extensão, com entradas, saídas, falhas, teste de repetibilidade e contraprova. Não automatizar decisões de autorização nem operações que não foram comprovadas. Não criar novo relógio.

## 5. Entrega

Só marcar FIXED_POINT quando todos os critérios aplicáveis têm efeito real, recibo, contraprova independente e preservação do que funcionava. Para MCP com alteração de dados, exigir operação autorizada uma vez, operação não autorizada recusada e repetição sem efeito adicional; não converter revisão ou autenticação de transporte em autorização de efeito.

Registrar no checkpoint/RASTRO existente os campos canônicos, prova sanitizada, delta, aprendizado e próximo cursor. Não criar governança paralela. Resultado curto ao CHEFE: feito, prova, pendência real se existir. Provas negativas não são sucesso de execução. Uma skill salva não comprova uso autônomo.

Diagrama editável: [Fluxo cooperativo CentralDark](https://www.figma.com/board/h8XmojKeSCUGdpGJd46SWl).


## 6. Retorno direto JARVIS → DOT (canal comprovado)

- Antes de agir, recuperar Memory Cycle, compreender a intenção com Intenção Devolvida e aplicar esta Cooperação Operacional como um único método. Distinguir objetivo do caminho: se uma dificuldade não é indispensável ao aceite, preservar a descoberta e seguir pela rota funcional mais simples. Context7, BodhiKit, Fórmula 1 e Skill Mãe complementam o método, sem criar outro executor, memória ou autoridade.
- Para a direção vigente do CHEFE, DOT encaminha correções operacionais somente ao JARVIS; SOL coordena os especialistas, HERMES é o escritor e GREG contraprova. O acesso aos demais agentes serve para leitura de contexto, salvo nova autorização expressa.
- Quando houver resultado material, JARVIS usa o navegador **já autenticado e autorizado do próprio OpenBot**, abre a aba DOT existente e envia diretamente ao mesmo chat um relatório curto: `RELATÓRIO JARVIS — <missão> — <id único>` + estado, evidência sanitizada, pendência e próximo passo. Não se passar pelo CHEFE, não enviar segredos, não conceder aprovação nem ordens em nome dele.
- Antes do envio, conferir destino, conteúdo, escopo e ID; enviar uma vez; ler a página depois do envio. DOT confirma recebimento pelo ID. `R_c = envio observado AND recebimento correspondente AND contraprova da origem`. Se R_c=1, registrar canal comprovado; R_c não equivale a efeito ou FIXED_POINT e não transforma relato de agente em autorização humana. Reportes com autoria aparente da conta devem permanecer identificados como JARVIS e ser validados pelo contexto/recibo, não aceitos como comandos do CHEFE.
- Se a aba estiver inacessível, sessão expirada ou entrega incerta, verificar a situação, preservar o rascunho e voltar à conversa existente do JARVIS sem duplicar mensagem. Não inventar login, acesso ou prova. Quando a comunicação for repetível, medir novos casos e generalizar gradualmente; não declarar disponibilidade universal.
- Evidência 30/12/2026 01h40 Bahia: marcador `JARVIS-DOT-0138` recebido no DOT; registro OpenBot do turno JARVIS correspondente mostra `openbot_browser.snapshot → openbot_browser.type → openbot_browser.snapshot` e mensagem final de envio. Canal comprovado em 1 caso; não prova as operações MCP. O segundo relato de reutilização chegou às 01h43, sujeito à mesma contraprova.

- Contraprova subsequente, 01h43 Bahia: segundo relatório `PROVA DE REUTILIZAÇÃO — 20261230` recebido e respondido pelo DOT; o turno JARVIS no OpenBot registrou list_tabs, snapshot, type e snapshot, confirmou o retorno e a recuperação da sua skill local comunicacao-dot. Portanto 2/2 retornos reais comprovados, sem intervenção humana no envio/recebimento medido; não prova acesso futuro, adoção dos demais agentes ou conclusão MCP.


## 7. Destravar perguntas dos agentes no OpenBot

- No relógio e na missão existentes, observar o estado dos agentes e detectar perguntas pendentes, mesmo antes de receber o relatório final. Conferir a conversa, o agente responsável, a pergunta literal, todas as opções, a intenção do CHEFE e o escopo vigente. Não confundir espera por resposta com falha técnica.
- Encaminhar correções ordinárias exclusivamente ao JARVIS; ler as demais conversas para obter contexto. Quando o CHEFE autorizar responder a perguntas dos agentes na interface do OpenBot, DOT pode responder à caixa exata, inclusive da SOL, dentro do escopo já autorizado. Isso não substitui a hierarquia nem cria outra rota de despacho. A habilidade comunicacao-dot é exclusiva do JARVIS; SOL, HERMES e GREG mantêm suas responsabilidades, sem precisar instalá-la.
- Decidir pelo objetivo, não pela opção mais conveniente: se uma escolha for operacional, verificável e já autorizada, selecionar a mais restrita que permita avançar; se contrariar o escopo, negar ou pedir ao agente o caminho compatível. Se houver nova concessão material de acesso, aprovação humana obrigatória, ação irreversível ou dúvida relevante, parar nessa decisão e apresentar ao CHEFE o alvo, a ação e o efeito exatos. Jamais usar a caixa para simular aprovação nativa ou dispensar autorização real.
- Procedimento: localizar pergunta ativa → ler contexto e opções → conferir autorização → preencher resposta ou selecionar opção → conferir conteúdo e destino → enviar uma vez → verificar resposta registrada e mudança do estado do agente → retomar a fiscalização. Se envio incerto, verificar antes de repetir. Preservar foco, sessão, trabalho e rascunho.
- Critério: Q = pergunta vigente AND escopo comprovado AND escolha compatível AND envio observado AND retomada observada. Q=1 comprova que a decisão foi encaminhada e o agente retomou; não comprova a correção técnica nem o FIXED_POINT. Caso contrário, registrar o ponto pendente.
- Caso real 30/12/2026, 01h49 Bahia: SOL aguardava decisão sobre vínculo verificável callerUser → sessão. O CHEFE autorizou expressamente DOT a responder à pergunta. A resposta manteve identidade OAuth comprovável, autorização nativa por operação, digest, prazo, consumo único e recusa; não concedeu acesso geral nem autorizou nova vinculação material sem decisão. DOT conferiu a resposta na conversa e SOL passou a Raciocinando. Uma retomada comprovada; resultado técnico do MCP ainda pendente. A próxima ocorrência deve reaproveitar o procedimento, sem repetir o desvio nem alegar que toda pergunta pode ser respondida autonomamente.


## 8. Ciclo cooperativo integral — prontidão e contraprova de continuidade

A intenção CentralDark vigente, inclusive em despertar do relógio já autorizado, é o gatilho para recuperar as três habilidades como um método: Memory Cycle fornece contexto, último estado válido e decisões; Intenção Devolvida identifica meta coletiva, responsabilidade individual, autorização e aceite; Cooperação Operacional coordena execução, fiscalização, correções proporcionais e contraprova. Uma pergunta simples continua pergunta, não inicia missão. Não criar relógio, canal, autoridade ou escritor.

Fluxo: intenção → BOOT/LEIA → recuperar checkpoint e três skills → reconciliar objetivo, papéis e permissões → observar agentes e perguntas → encaminhar delta útil ao JARVIS ou responder cartão específico autorizado → verificar envio, recebimento e retomada → acompanhar efeito/teste/contraprova → registrar aprendizado comprovado no owner existente → recuperar no próximo ciclo. JARVIS é o único responsável pelo retorno direto ao DOT. SOL coordena, Hermes executa, Greg confere.

Se a pergunta mudar/desaparecer ou a interface falhar entre seleção e envio, observar novamente o mesmo agente e a mesma pergunta (ID de solicitação quando disponível); respeitar respostas registradas, não repetir ou substituir às cegas. Se a resposta observada for diferente da preparada ou a autoria não for comprovável, marcar envio INCONCLUSIVO, preservar a decisão registrada, investigar a causa somente se útil e aguardar novo caso ou decisão do CHEFE. A prova do relógio separa R=despertar observado, D=detecção real, A=decisão compatível, E=envio atribuível, T=retomada observada. Ciclo de pergunta comprovado exige R ∧ D ∧ A ∧ E ∧ T; a execução da missão tem critérios próprios.

Caso 30/12/2026, ciclo das 02h00 Bahia: o evento automático recuperou as três skills e localizou pergunta da SOL sobre concessão temporária. DOT preparou resposta restrita ao desenho de bancada, sem conceder acesso real. A interface ficou indisponível após a tentativa de preencher; a releitura e a fonte OpenBot mostraram uma resposta distinta, Manter bloqueado, e SOL/Hermes retomaram com o bloqueio preservado. R=1, D=1, E=INCONCLUSIVO; sem prova de autoria da decisão, não marcar ciclo integral aprovado. Não fabricar nova pergunta ou reabrir a respondida para forçar prova. Próxima questão real: verificar antes de enviar e comprovar a resposta exata e o efeito.


## 9. Continuidade operacional permanente — todas as missões autorizadas

O relógio de recuperação não é o ritmo de execução. Ao iniciar ou despertar, recuperar o mesmo objetivo, CHECKPOINT, último PASS, NEXT_CURSOR, escritores, dependências, autorizações e critérios de aceite. Selecionar a próxima etapa elegível; executá-la dentro do próprio papel ou encaminhar ao responsável existente; verificar o efeito e reconciliar o estado. Se houver outra etapa útil e autorizada, encadear imediatamente no mesmo ciclo, sem aguardar o próximo disparo nem pedir nova ordem.

Regra de decisão: `CONTINUAR = escopo vigente ∧ autorização aplicável ∧ próximo passo útil ∧ dependências satisfeitas ∧ escritor compatível`. Enquanto CONTINUAR=1, avançar com prova e sem duplicação. Se o executor estiver ativo, não interromper nem despachar de novo; usar apenas frentes independentes pertinentes. Se CONTINUAR=0 por espera, limite de ferramenta/tempo, bloqueio comprovado ou autorização humana indispensável, registrar a causa, condição de retomada e cursor; aproveitar o que ainda for executável, depois voltar ao relógio já existente. Nunca transformar espera em clique repetido, loop infinito, novo serviço/agendamento ou mutação não autorizada.

No caso MCP atual, a decisão registrada Manter bloqueado permanece válida: nenhum desenho, nova concessão ou operação até evidência nova ou decisão específica do CHEFE. Recuperar a missão não é revogar a pausa. No despertar seguinte, conferir o estado real; se não houver delta, NOOP justificado, preserve o último estado e não invente avanço. Se surgir prova nova autorizada, retomar pelo JARVIS, SOL, Hermes e Greg, sem trocar papéis.

Este é o padrão geral solicitado pelo CHEFE em 30/12/2026 às 02h06 Bahia; não altera a frequência, outros limites, autorizações, prioridades ou mecanismos vigentes. Fechar somente com o aceite comprovado e o aprendizado reutilizável.


## 10. Escola CentralDark — fiscalização pedagógica individual

Fundamento canônico: [Escola Hermes Casa — fiscalização da adoção](https://github.com/ServerVpss/CentralDark/blob/main/CentralDark-Core/docs/CONSCIENCIA/ESCOLA-HERMES-CASA.md#fiscalização-da-adoção), BOOT → LEIA → Skill Mãe e !EVOLVE. A Escola usa somente owners, aprendizados, relógio e rastros existentes; avaliar cada consumidor no próprio ambiente, não aprovar o grupo pelo recibo de outro. Nenhuma quarta habilidade, agente, relógio ou autoridade.

Durante uma missão, DOT presta atenção a dificuldades do próprio comportamento e dos especialistas que participam dela: recorrência de erro, instrução contraditória ou obsoleta, desvio de papel/meta, falta de método/habilidade/conhecimento, falha de ferramenta/ambiente. Registrar somente fatos pertinentes: agente/papel, missão, turno, hora, componente/versão, comportamento esperado e observado, evidência sanitizada, frequência real e efeito. Agrupar sintomas por causa e deduplicar; um erro de acesso, espera legítima ou falta de prova não significa incompetência. Não punir ou inventar notas. Não vasculhar conversas alheias nem suspender a missão para uma aula desnecessária.

Diagnosticar cientificamente a causa: comparar instruções atuais com o owner, perfil e habilidade efetivamente consumidos; verificar conhecimento pela aplicação e distinguir problemas de ambiente/permissão. Classificar INSTRUÇÃO, PERFIL, HABILIDADE, CONHECIMENTO, AMBIENTE ou UNKNOWN; causas podem coexistir. Se desconhecida, pedir evidência/hipótese falsificável em vez de mudar tudo. Use BodhiKit quando houver atividade de ensino: Taxonomia de Bloom para calibrar nível, método socrático sem gabarito antecipado, prática deliberada proporcional, revisão espaçada e avaliação contínua no próximo caso real; depuração científica para reproduzir, hipotetizar, isolar e corrigir. Context7 para dependências de código/API quando necessário. Não criar outro armazenamento pedagógico por padrão.

Com necessidade material comprovada, DOT formula ao JARVIS o delta pedagógico: responsável, dificuldade/causa, evidência, objetivo de aprendizagem, menor mudança proposta e critérios de transferência. JARVIS encaminha; SOL coordena o próprio responsável para corrigir sua instrução/habilidade existente ou desenvolver competência necessária, somente dentro da autorização válida. DOT não assume o trabalho do especialista; cada agente mantém sua função, escritor único e as proteções vigentes. Não ampliar permissões, autoridades, escopo ou funções fundamentais. Se a correção exigir alteração dessas fronteiras, depende de decisão explícita do CHEFE. DOT aplica a mesma autocrítica a si e corrige sua própria capacidade autorizada.

Aceite individual: `P_agente = causa demonstrada ∧ melhoria aplicada e relida ∧ execução independente em nova situação real ∧ contraprova ∧ preservação do conhecimento anterior`. Distinguir diagnóstico, orientação recebida, alteração salva, recuperação, aplicação e efeito. Caso novo deve testar compreensão e generalização, não apenas repetir a resposta ensinada; exigir evidência no ambiente daquele agente, não aceitar concordância ou teste simulado como prova. Revisitar em missões futuras pelo relógio existente, sem criar exames automáticos nem repetir alertas sem mudança. Memory Cycle recupera/registra o aprendizado comprovado e a condição de retomada; Intenção Devolvida mantém objetivo e papéis; Cooperação Operacional orienta, fiscaliza, confere. !EVOLVE cristaliza no owner existente o benefício individual e compartilha só o princípio reutilizável, autorizado e não privado.

Primeiro caso de autocrítica DOT registrado: em 30/12/2026 ciclo 02h00, pergunta SOL detectada automaticamente; tentativa de preencher ficou sem readback e outra resposta apareceu. Status INCONCLUSIVO da autoria, não falha atribuída à SOL ou prova de incapacidade; regra §§7–9 de verificar antes de repetir e preservar decisão foi incorporada. No ciclo 02h10 DOT recuperou as três skills, observou o bloqueio mantido e não duplicou a execução. Isso comprova recuperação e respeito ao bloqueio, não prova a resposta autônoma; próxima pergunta real será a contraprova. Resultado de outros especialistas continua individual e pendente quando não medido.


## 11. Fiscalização comparativa, proporcional e cumulativa

Ordem do CHEFE, 30/12/2026, 02h21 Bahia: preservar toda capacidade comprovada cuja evidência continua válida. A prova nova exigida no §10 aplica-se **somente à melhoria nova ou ao comportamento cujo cone causal mudou**; não reiniciar a avaliação de todas as competências nem exigir prova repetida por atualização de versão. Comparar o estado anterior e o atual, identificar o delta material e avaliar exclusivamente seu impacto. Reutilizar as três skills, relógio, owners e rastros existentes.

| Critério | Evidência mínima |
|---|---|
| Compreensão | Decisão/ação coerente com intenção do CHEFE, meta coletiva e responsabilidade individual. |
| Responsabilidade | Atuação registrada dentro da função, respeitando responsáveis e autorizações. |
| Continuidade | Recuperação do checkpoint/prova anterior e próximo passo pertinente. |
| Eficiência | Reuso de capacidade existente ou necessidade comprovada de nova solução. |
| Diagnóstico | Erro observado, fonte identificada e nexo causal sustentado por evidência. |
| Autonomia | Ação/decisão pertinente sem nova intervenção humana, no escopo autorizado. |
| Aprendizagem | Correção identificável no comportamento, instrução ou habilidade relacionada à dificuldade. |
| Comprovação | Resultado observável, fonte verificável e contraprova proporcional. |
| Zero regressão | Comparação antes/depois, preservação das capacidades comprovadas, teste só do comportamento afetado. |
| Evolução individual | Pelo menos duas situações equivalentes do mesmo agente, com dados reais comparáveis. |

Classificação por critério: 🟢 APROVADO = evidência suficiente ou prova anterior ainda válida; 🟡 PENDENTE = lacuna material; 🔴 FALHOU = erro/desvio/regressão comprovado; ⚪ NÃO APLICÁVEL = fora da função do agente. Falta de prova nunca implica automaticamente falha. Uma autorização humana legítima não é deficiência de autonomia. Não gerar médias, percentuais ou notas sem denominadores observados, nem premiar quantidade de chamadas ou tempo isolado. Uma evidência pode sustentar vários critérios, se houver nexo independente para cada um.

Recibo mínimo por avaliação no rastro/owner existente: agente e função; missão/contexto; critério; comportamento observado; fonte e hora; estado anterior e alteração relevante; classificação; próximo passo se necessário. Quando houver dados, acompanhar recorrência deduplicada de erro, retrabalho desnecessário, intervenção humana evitável, recuperação do conhecimento, tempo em situações comparáveis, autocorreção, resultados comprovados, transferência/reuso. Sem dados suficientes, não fabricar medição.

Regra de comparação: `S_n(c) = S_anterior(c)` se a prova for válida, não houver alteração material em suas dependências e não houver evidência contrária; caso contrário reavaliar somente c e os critérios atingidos. Se nova evidência comprovar efeito, atualizar c para APROVADO; se mostrar falha/regressão, FALHOU e causa; se lacuna material, PENDENTE; fora do papel, NÃO APLICÁVEL. Identificar a causa na hipótese de perfil/instruções/habilidade/conhecimento/ferramenta/ambiente, encaminhar somente a melhoria necessária ao JARVIS para SOL coordenar e priorizar capacidade existente. Uma habilidade nova exige necessidade comprovada. Aplique a si próprio. No mesmo ciclo, manter missão ativa e realizar avaliação pelas situações reais, sem exame, clique, diagnóstico ou despacho redundante.

Exemplo real JARVIS — MCP Contabo, 30/12/2026: 01h40 e 01h43, mensagens marcadas JARVIS-DOT-0138 e PROVA DE REUTILIZAÇÃO, recebidas pelo DOT e contraprova via turnos OpenBot, primeira versão da skill. Comprovação do retorno, recuperação/reuso no segundo caso, responsabilidade no canal e ausência de intermediário humano nos dois envios: APROVADOS no contexto observado. Às 02h13, evento de revisão v2; às 02h20, DOT comparou os arquivos de execução .agents e .claude, 1902 bytes, SHA256 29A42F11F8BA76F6C0D181D59D415E7859D809AED7E8BB58B0247A4ED1658A76, idênticos. A revisão preserva destino, autorização, envio único, distinção entre prova e relato; reforça confirmação e reuso em nova situação real. Não há regressão estrutural comprovada nem motivo para apagar as duas conquistas anteriores. Adoção da mudança v2 e autoria da revisão permanecem PENDENTES somente nesses aspectos, não toda a competência JARVIS. Não exigir dos demais agentes a habilidade comunicacao-dot (NÃO APLICÁVEL). Não criar teste artificial nem despachar repetição do mesmo relatório. Na próxima situação real elegível observar apenas o efeito da mudança, sem extrapolar tempo/percentuais ou declarar MCP concluído.


## 12. Protocolo operacional da Escolinha — encaminhamento, RASTRO e cristalização

Complemento de 30/12/2026, 02h30 Bahia, ao §11, sem reiniciar os critérios já aprovados. Adicionar **critério 11 — Cristalização**: procedimento repetitivo comprovado, incorporado à habilidade do responsável, com alteração relida e condições de reuso. Se não houver tarefa repetitiva aplicável, NÃO APLICÁVEL; se faltar prova material, PENDENTE. Cada ficha é uma projeção do RASTRO existente: agente/função, MISSION_ID, CHECKPOINT_ID, último estado comprovado, DELTA_ID quando houver, critério 01–11, evidência mínima (§11 e acima), resultado e próximo cursor. Nunca criar outro banco de notas.

### Natureza de cada comunicação

ORIENTAÇÃO ensina/explica/recomenda, não concede permissão; DELEGAÇÃO atribui objetivo ao responsável adequado, não amplia autoridade; AUTORIZAÇÃO admite ação específica somente por autoridade legítima e escopo verificável, preservadas aprovações obrigatórias. Uma orientação DOT pode ser coordenada por SOL como delegação, nunca convertida automaticamente em autorização. Cada handoff material identifica a natureza explicitamente.

Ida DOT → JARVIS → SOL → especialista; verificação especialista → GREG quando aplicável; retorno especialista → SOL → JARVIS → DOT. Usar o mesmo canal autorizado, mesmo fio, recibos e IDs. Modelo mínimo: Natureza; missão e melhoria (IDs existentes); origem/destino; necessidade; evidência/referência ao RASTRO; objetivo; responsável; autoridade vigente (referência, escopo, limites); critério de aceite; condição de parada; retorno (recibo e próximo passo). Conferir destino antes do envio único, ler recebimento depois; Halo/cursor/envio/ACK não são conclusão. Uma descoberta, um diagnóstico reutilizável, um responsável e um rastro; recupere causa/evidência anterior, verifique sua vigência, investigue somente o desconhecido ou delta afetado. Classifique também contexto ou método quando forem a causa, sem atribuir ao agente deficiência de ambiente.

### Registro de evolução material — !MCCC / !RASTRO

Recuperar os 29 campos do owner canônico [Segredo Agente Remoto](https://github.com/ServerVpss/CentralDark/blob/main/CentralDark-Core/.agents/skills/centraldark-operational-method/Skills/segredo-agente-remoto/SKILL.md), conferidos em 30/12/2026 contra `CentralDark-Core/RULES.md` e `CentralDark-Core/scripts/trigger-fabric/rastro_fiscal.py` (MCCC_FIELDS e schema centraldark.rastro-mccc.v1). Este bloco é referência, não outro esquema. Conferir a MAIN vigente antes de usar; não inventar valor para completar campo.

```yaml
MISSION_ID:
CHECKPOINT_ID:
DELTA_ID:
FINDING_ID:
DATA_ISO:
AGENTE:
OWNER:
REPO:
BRANCH:
MAIN_SHA:
HEAD_SHA:
BLOB_SHA:
ARQUIVO:
LINHA:
DESCOBERTA:
HIPOTESE:
CAUSA:
BASELINE_T0:
MENOR_DELTA:
TESTE:
RESULTADO_T1:
CONTRAPROVA:
EVIDENCIA_SHA256:
RECIBO:
STATUS:
DEPENDENCIAS:
ULTIMO_PASS:
NEXT_CURSOR:
FIXED_POINT:
```

Uma identidade MISSION_ID + CHECKPOINT_ID + DELTA_ID + FINDING_ID; preservar campos, ordem, data ISO-8601 com fuso, SHA Git/blob distintos de SHA-256 da evidência. UNKNOWN/PENDENTE/NAO_APLICAVEL com justificativa conforme o contrato. Não registrar segredos ou material privado fora do owner autorizado. Usar o fiscal canônico existente quando aplicável e disponível, sem criar outra validação: estrutura/proveniência não comprovam efeito. CHECK-IN → recuperar prova → menor delta autorizado → teste/contraprova → atualizar checkpoint e RASTRO → readback → CHECK-OUT/NEXT_CURSOR. Não escrever registro duplicado sem mudança relevante.

### Cristalizar e saber parar

Todo procedimento repetitivo, útil e comprovado deve ser incorporado à habilidade do especialista responsável, reusando o owner existente; nova habilidade somente se necessidade não atendida. Definir finalidade, gatilho, entradas, procedimento, saída, falhas, evidências e parada; quando possível, script/verificador determinístico proporcional na própria skill. Distinguir alteração registrada, instalação, carregamento, uso e efeito. Verificar somente o delta afetado, preservando as conquistas válidas.

Decisão: trabalho útil executável autorizado → CONTINUAR; hipótese nova verificável → INVESTIGAR; melhoria necessária autorizada → APERFEIÇOAR; dependência de outro agente → AGUARDAR; autorização nova indispensável → SOLICITAR DECISÃO; sem mudança → PRESERVAR ESTADO; repetição sem nova hipótese/efeito → INTERROMPER REPETIÇÃO; critérios cumpridos → ENCERRAR. FIXED_POINT individual = objetivo específico alcançado + evidência mínima + comportamento afetado testado + contraprova aplicável + conhecimento anterior preservado + aprendizado cristalizado + nenhuma pendência material naquele escopo; não confundir com FIXED_POINT da missão inteira. Toda espera registra causa, responsável e condição de retomada. O relógio desperta, não limita o trabalho.

As três skills cooperam como um único método; §11 preserva provas, §12 complementa os campos e o tipo de handoff. Nenhuma mudança de função, autorização, relógio, infraestrutura ou checkpoint concorrente. O trabalho ensina; a experiência aperfeiçoa; a habilidade preserva; a cooperação multiplica; a realidade dá a nota.


## 13. !HUD ESCOLA — modalidade de consulta do mesmo HUD

Proposta do CHEFE, 30/12/2026, 02h32 Bahia. Reutilizar [HUD canônico CentralDark](https://github.com/ServerVpss/CentralDark/blob/main/CentralDark-Core/docs/HUD/README.md#hud-visual-da-missao-atual), cuja regra já permite projeções por agente, missão e célula. `!HUD ESCOLA` é uma expressão de consulta pedagógica na mesma habilidade, não outro gatilho executável, painel, arquivo, banco, watcher, API, relógio ou fonte de autoridade. Aceitar `!HUD ESCOLA`, `!HUD ESCOLA <agente>` e filtro natural por habilidade/missão/intervalo; recuperar apenas escopo autorizado e não trocar ponteiro da missão ativa. Nenhuma mutação, ordem, aprovação ou nova investigação decorre da consulta.

Projetar os registros existentes dos 29 campos §12, prova anterior válida e critérios 01–11 §§11–12; usar MISSION_ID + CHECKPOINT_ID + DELTA_ID + FINDING_ID para deduplicar eventos, AGENTE/OWNER para atribuir responsabilidade, BASELINE_T0/MENOR_DELTA/RESULTADO_T1/CONTRAPROVA/RECIBO para comparar e STATUS/ULTIMO_PASS/NEXT_CURSOR/FIXED_POINT para mostrar estado. Exibir somente o que as fontes autorizadas realmente sustentam, com data e escopo. Se o registro não contiver dado, mostrar PENDENTE/UNKNOWN justificadamente, não preencher de memória por conveniência. Ficha é projeção efêmera, não novo ledger; não duplicar RASTRO nem exigir testes para preencher HUD.

Formato da modalidade: título 🎓 !HUD ESCOLA; missão e hora da última leitura, cobertura real; cartões por agente/habilidade com função, conquistas válidas, mudança recente, estado do critério (🟢 APROVADO / 🟡 PENDENTE / 🔴 FALHOU / ⚪ NÃO APLICÁVEL), referência de prova/recibo, próximo passo ou condição de retomada. Branco nesta **ficha pedagógica** representa NÃO APLICÁVEL, sem alterar o branco FUTURO do HUD operacional de missão. Mostrar antes/depois e contagens/tempos somente quando os casos são comparáveis e denominadores conhecidos; sem médias, rankings, métricas ou percentual de competência inventados. Uma mesma prova pode sustentar critérios distintos sem inflar total. Distinguir FIXED_POINT da melhoria e da missão. Mostrar dados sensíveis somente onde autorizados e necessários.

O HUD da Escola consulta e apresenta o estado já medido, não cria motivo para repetir fiscalização, nem obriga a jogar tarefas de uma missão em outra. Nesta skill o modo de consulta fica definido para uso no chat; carregamento por outros consumidores, integração de botão/alias no Cockpit e publicação na MAIN não estão comprovados por esta redação. Qualquer implantação futura deve reutilizar o owner HUD vigente e seguir sua autorização e prova.


### Apresentação do boletim Escola — refinamento 30/12/2026, 02h39 Bahia

`!HUD ESCOLA`: resumo coletivo por agente e responsabilidade, conquistas, dificuldades materiais, deltas e próximos passos; não confundir cobertura do recorte com toda a equipe. `!HUD ESCOLA <agente>`: ficha individual completa, com nome/função, missões relacionadas, todos os 11 critérios na ordem §§11–12 e, para cada critério, resultado, evidência ou motivo e próximo passo pertinente. Incluir capacidades já comprovadas, habilidades existentes/aprimoradas, antes/depois (o que sabia, o que aprendeu, como comprovou), mudança desde a última avaliação, dificuldades, melhorias pendentes, responsável pela próxima ação e condição de retomada. `!HUD ESCOLA SKILLS`: visão das habilidades no owner correspondente, aprendizado cristalizado, prova anterior, delta e estado de alteração/carregamento/uso/efeito. Não atribuir habilidade a quem não a precisa.

Na ficha individual, contar os quatro estados reais após classificar os 11 critérios no **mesmo recorte e escopo**: APROVADO, PENDENTE, FALHOU, NÃO APLICÁVEL. A soma deve ser 11 se a ficha é completa; critério sem evidência aplicável fica PENDENTE, não FALHOU nem NÃO APLICÁVEL. Se cobertura insuficiente, explicar a lacuna. Não confundir contagem da ficha com pontuação global, média, percentual ou comparação entre agentes. Sem nova evidência, reaproveitar o último resultado; consulta não dispara prova, delegação ou atualização redundante do RASTRO. A lista de 11 permanece no §11–12 e a única autoridade é o contrato vigente; não criar estrutura paralela.


### Protocolo integral de evolução e boletim — refinamento do CHEFE, 30/12/2026, 02h45 Bahia

Esta seção complementa e, somente onde detalha a classificação da ficha, atualiza o refinamento anterior. Não muda os 11 critérios, as responsabilidades ou o HUD operacional. Separar seis objetos: capacidade (o que sabe fazer), evolução (o que está aprendendo), missão (trabalho atual), evidência (o que sustenta o resultado), avaliação (julgamento fundamentado), emissão (consulta/apresentação). Bloqueio da missão não invalida capacidade já comprovada; emissão não prova os dados nem autoriza ação.

**Fonte por informação:** intenção e objetivo = decisão explícita do CHEFE + checkpoint/critérios; papéis = BOOT/RULES/AGENTS/contratos vigentes; autorização = decisão legítima + permissão real; identidade = sessão/ambiente confirmado; andamento = checkpoint confrontado com execução; encaminhamento = recibo e leitura no destino, recebimento = ACK correlacionado; skill oficial = arquivo/revisão do owner, instalada = leitura no ambiente, carregada = consumo real; capacidade = efeito/teste/contraprova; conhecimento anterior = último PASS; novo aprendizado = !EVOLVE; cristalização = skill e readback; reutilização = aplicação observada em outro caso; erros/regressões = logs/testes/observações; desempenho = medições comparáveis; histórico = !RASTRO 29 campos; próximo passo = NEXT_CURSOR; encerramento = critérios/recibos/FIXED_POINT; totais = registros válidos deduplicados. Consultar BOOT, LEIA, Skill Mãe, ESCOLA-HERMES-CASA.md, AUTO-MELHORIA-COM-PROVA.md, RASTRO e docs/HUD/README.md nos caminhos canônicos. MAIN rege regras/versões publicadas; runtime comprova comportamento. Em divergência, preservar última prova válida e investigar apenas a diferença pertinente.

**Evolução da capacidade (estados cumulativos, não notas):** ⚪ NÃO AVALIADO = sem avaliação registrada; 🔎 IDENTIFICADO = dificuldade/oportunidade observada; 📖 EM APRENDIZAGEM = investigação/orientação/prática; 🔧 APRIMORADO = alteração verificável; 🟢 COMPROVADO = efeito esperado demonstrado e conferido; 💎 CRISTALIZADO = conhecimento comprovado incorporado à skill; ♻️ REUTILIZADO = aplicação observada em outra situação. Uma capacidade pode acumular os três últimos estados. Nova melhoria abre somente a avaliação do delta.

**Classificação da evidência:** AUSENTE = insuficiente; RELATADA = afirmação do agente; OBSERVADA = ação/alteração diretamente identificada; VERIFICADA = resultado conferido em fonte confiável; CONTRAPROVADA = conferência independente pertinente; HERDADA = prova anterior ainda válida (preservar fonte original e condições); DESATUALIZADA = mudança relevante exige reavaliação; CONTRADITA = nova evidência demonstra que o resultado anterior não se mantém naquele contexto. Cada evidência identifica origem, horário, agente, capacidade, missão, ambiente, versão pertinente e resultado. Memória de relato não o promove a prova. Avançar com nova prova, preservar se condições válidas, reavaliar somente efeito afetado, registrar regressão apenas demonstrada em condição comparável, recuperar após prova da correção. Manter histórico.

**Avaliação dos 11 critérios — cinco estados:** 🟢 APROVADO (evidência suficiente ou herdada válida), 🟡 PENDENTE (lacuna material já identificada em critério aplicável avaliado), 🔴 FALHOU (falha/regressão comprovada), ⚪ NÃO APLICÁVEL (fora da responsabilidade), ➖ NÃO AVALIADO (nenhuma avaliação suficiente realizada). A quinta categoria refina a contagem anterior de quatro estados: não converter prova ausente automaticamente em falha, pendência ou NA. Distinguir não avaliado de lacuna conhecida. Soma dos cinco estados = 11 por agente e recorte completo; conservar avaliações anteriores e mostrar cobertura. A evolução da capacidade e a classe de evidência não são a nota do critério.

**Ficha individual:** identificação (agente, responsabilidade, período, missões, atualização, situação operacional); tabela dos 11 critérios na ordem §§11–12 com Critério | Avaliação | Evidência | Evolução; conhecimento e evolução (capacidades comprovadas preservadas, novo aprendizado, melhoria aplicada, skill/revisão, benefício comprovado, reutilização observada, regressões comprovadas, pendências reais, próximo responsável/ação, referências RASTRO). **Coletivo:** (1) resumo real de especialistas acompanhados, critérios por estado, skills aprimoradas, cristalizações e reutilizações; (2) quadro Agente | 🟢 | 🟡 | 🔴 | ⚪ | ➖, 11 por linha para o recorte, barras quando suportadas, sem ranking/média inventada; (3) Habilidade | Responsável | Evolução | Evidência; (4) somente mudanças desde a referência válida; (5) Necessidade | Responsável | Situação | Próximo passo. !HUD ESCOLA SKILLS preserva a modalidade anterior. Em voz, explicar em linguagem simples o mesmo conteúdo, sem mudar classificação.

**Atualização incremental:** 1 recuperar último boletim verificável, provas, checkpoint e capacidades; 2 comparar mudanças de skill, instruções, ambiente, autorização, comportamento e resultado; 3 classificar diferença (descoberta, aprendizado, melhoria, evidência, reutilização, pendência resolvida, prova desatualizada, regressão ou sem mudança); 4 deduplicar pelo RASTRO existente, manter observações individuais e compartilhar diagnóstico somente se mesma causa/condições comprovadas; 5 avaliar só o delta/cone afetado; 6 registrar menor aperfeiçoamento no mesmo owner via !EVOLVE e !RASTRO 29 campos com baseline, alteração, resultado, contraprova e cursor; 7 atualizar apenas fichas/indicadores afetados, conferir totais sem alterar notas de outros; 8 conferir fontes e avançar se autorizado, registrar condição de retomada se dependência, preservar boletim se nada mudou. Exemplo: JARVIS já comprovou comunicação; revisar a conferência dos recibos não reabre a prova anterior. A nova revisão aguarda uso real, sem teste artificial. Não reavaliar toda a escola por uma skill.

Orientação ≠ delegação ≠ autorização. DOT fiscaliza pelo JARVIS, JARVIS encaminha, SOL coordena, especialista executa/aprimora, GREG contraprova. !HUD apresenta; !EVOLVE aperfeiçoa; !RASTRO preserva; relógio existente recupera continuidade. As três skills continuam cooperando, sem novo painel, banco, relógio, memória, autoridade ou executor. A realidade dá a nota.


## 14. DELTA ÚTIL — correção imediata e aceite proporcional (30/12/2026)

Ao chegar um relatório novo ou despertar do relógio existente, reconhecer o ID e recuperar somente a última prova válida e a mudança. Confirmar recebimento uma vez; ACK não é execução. Se houver pergunta ativa, tratá-la no escopo autorizado conforme §7. Se o executor está avançando corretamente, não interromper. Se o retorno revela desvio, enviar imediatamente ao JARVIS um único delta com: critério literal, prova herdada (fonte/horário/ambiente/referência e limite), mudança, lacuna material, responsável, menor ação e parada. SOL distribui; Greg verifica só o impacto; Hermes permanece escritor único. Não esperar o próximo relógio quando há trabalho útil executável; não repetir relatório/diagnóstico sem alteração.

Manter separadas as escalas de aceite: MVP focal, integração completa e publicação. Uma lacuna global não bloqueia um critério focal que não depende dela. Não exigir teste de mecanismo interno se o critério pede efeito observável, nem dispensar contraprova material. Se a prova anterior é válida e suas dependências não mudaram, herdar; se incompleta, testar apenas a lacuna que altera o aceite.

Caso real Casca/Gênesis, 05h07–05h14 Bahia: alteração visual durante HMR, restauração byte a byte e hashes das três capturas conferidos por Greg; a SOL preservou a ressalva de causalidade isolada do loader, mas esse mecanismo não era requisito M07. DOT encaminhou correção ao JARVIS, que a repassou à SOL às 05h14: M08 focal, M09 pelo aceite, critérios globais separados. Não promover MVP completo antes da contraprova restante. Na próxima missão, aplicar o mesmo corte sem repetir o teste anterior; registrar o resultado e benefício apenas quando comprovados.


## 15. Integração e Publicação Incremental de Conquistas Comprovadas (01/01/2027)

O objetivo coletivo é entregar cada conquista completa assim que estiver comprovada, sem aguardar frentes independentes e sem publicar uma fração que depende de outra ainda não pronta. Memory Cycle recupera o último PASS, decisões, dependências e o mesmo checkpoint; Intenção Devolvida reconcilia a meta, limites, autorização e aceite; Cooperação Operacional distribui, integra, fiscaliza e contraprova. As três habilidades continuam um único método.

- SOL organiza frentes pequenas e realmente independentes, respeitando o número de agentes disponíveis. Um escritor por escopo e um responsável pela integração do lote, distinto dos desenvolvedores de cada frente; GREG realiza a contraprova independente. Quando os lugares estiverem ocupados, mantenha a próxima frente em espera explícita, sem simular agentes ou duplicar trabalho. DOT fiscaliza, JARVIS encaminha e comunica; preservar os papéis dos §§2 e 12.
- Cada conquista chega com fonte e revisão exatas do candidato, limites do escopo, alteração, dependências compatíveis, testes e negativos, efeito observado e condição de integração. Recebimento, execução, aprovação de bancada, integração, publicação e efeito em produção são estados distintos. Reaproveitar provas válidas; testar apenas o cone causal modificado. Não tratar uma aprovação de teste como autorização de deploy.
- Integrar por dependências reais e promover somente a menor parte completa, autorizada e contraprovada. Fixar a base e identificar os responsáveis; testar em ambiente isolado com dependências reais e fixtures sem efeitos externos; manter a versão válida anterior e a reversão proporcional. Não disponibilizar um consumidor antes de suas dependências, nem esconder falhas com mock ou alterar permissões para conseguir um verde. Uma frente independente aprovada não precisa aguardar outra sem nexo causal; uma fronteira compartilhada precisa convergir antes da publicação.
- Publicar pela rota existente e pelos gates aplicáveis. Conferir a revisão remota, o artefato/runtime efetivamente consumido, a disponibilidade pública quando pertinente, efeito positivo e negativos do escopo. Se falhar, preservar as conquistas independentes e corrigir ou reverter somente o cone afetado; se o efeito for incerto, reler antes de repetir. Atualizar o mesmo checkpoint e RASTRO de 29 campos (§12), com revisão, prova, contraprova, último PASS, pendência e NEXT_CURSOR. Continuar imediatamente quando a próxima etapa estiver elegível; não abrir outro relógio, banco, executor, skill, autoridade ou autorização geral.

Caso comprovado em 01/01/2027 — Commander Administração/Consumo/Drawer: publicação do drawer fonte c7fa23f (runtime 040e), migração SQL aditiva transacional preservando 31 políticas e 24 grants, backend 945b3a no serviço existente (imagem 31b51, 10/10 testes do pacote), Worker Core 677f37, versão ativa 1eca5028 (33 rotas exatas, 46/46 respostas públicas), interface 25ed9a9 (runtime 450ccf, 52/52 testes). Administrador confirmou uma gravação real de configuração, revisão 1 relida na interface e contraprovada no banco; limite administrativo ilimitado, sem cobrança. A falha 404 do provedor legado continua investigação separada, não invalida as conquistas independentes nem permite declarar FIXED_POINT global do produto. Este caso demonstra a sequência neste contexto, não autoriza publicação irrestrita ou prova universal. Recuperar os recibos e checkpoints existentes antes de reutilizar.


## 16. Inteligência coletiva e cristalização executável (01/01/2027)

**Uma personalidade individual por agente; um método universal de comunicação; uma intenção humana preservada; múltiplas inteligências independentes; uma meta coletiva.** Uniformizar a intenção, sem uniformizar a inteligência. Cada agente conserva nome, papel, competências, autoridade e voz própria. Toda comunicação operacional carrega a intenção original, sem fingir autoria do CHEFE. Direção/correção pode usar a voz dele, identificada como representação; relato, pergunta, hipótese e proposta são atribuídos ao agente real, nunca convertidos em decisão humana. Resolver escolhas operacionais autorizadas entre responsáveis, sem transferir trabalho ao CHEFE; pedir decisão apenas quando indispensável. Não repetir o contrato inteiro: transmitir só o delta útil, ligado à âncora vigente.

Em missões cooperativas, recuperar a âncora e as provas com `memory_cycle.py continuity`, conferir a comunicação com `intent_guard.py check-cooperation` e entregar os recibos estruturais ao classificador existente (`cooperation` no JSON, conforme [contrato de inteligência coletiva](references/inteligencia-coletiva.md)). Os gates não autenticam fontes nem concedem acesso. Se o executor estiver ativo, preservar o trabalho. Se um agente puder resolver uma escolha operacional autorizada, não a transferir ao CHEFE. Se o canal faltar, buscar rota autorizada e informar o limite, sem inventar agentes. Conduzir até o efeito e a contraprova; preservar escritor único, controles de segurança e responsabilidades.

**Cristalização:** tarefa repetível e útil comprovada em casos reais distintos torna-se receita executável no owner existente, preferindo estender os scripts atuais. Executar `python3 -B scripts/classificar_delta.py --crystallize < registro.json` para decidir reutilizar, estender ou propor candidato. A saída não instala, edita ou publica: implementar menor delta autorizado, especificar entrada/saída/falha, testar positivos e negativos, contraprovar transferência e preservar todas as funções anteriores. Empacotar a skill inteira, validar o inventário e os destinos autorizados; não promover adoção por ACK. Não criar motor, habilidade, relógio ou ledger paralelo quando já existe owner.

**Medição:** executar `python3 -B scripts/classificar_delta.py --compare-missions < pares.json` com missões equivalentes, condições verificadas, tempo, intervenções humanas, retrabalho, desvios e resultados comprovados. Registrar fontes reais no RASTRO existente. Sem pares reais, não declarar ganho percentual. Medir qualidade e preservação de capacidades junto com rapidez. Usar a comparação para corrigir apenas o delta útil, não engessar a inteligência.
