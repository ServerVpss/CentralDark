---
name: centraldark-memory-cycle
description: Recuperar, registrar, revisar e reutilizar memória com prova e zero regressão no ChatGPT e CentralDark. Use em pedidos de lembrar/salvar, retomada, revisão, Dreaming, Context Retrieval, Memory Review, Zero Regression, !MEMORY, !DREAMING, !CONTEXT-RETRIEVAL, !MEMORY-REVIEW, correções, aprendizado entre agentes e decisões visuais. Na intenção CentralDark, coopere com Intenção Devolvida e Cooperação Operacional. Reuse brain-memory, Personal Context, Dream Review e owners existentes. Recuperar âncora coletiva e reutilizar provas por dependências verificadas.
---



# CentralDark Memory Cycle

## Resultado e escopo

Transformar conhecimento pertinente em continuidade recuperável e verificável. Usar a habilidade como adaptador de entrada e revisão, não como outro cérebro, ferramenta de persistência, motor de busca ou substituto de `brain-memory`. Não copiar históricos inteiros, raciocínio privado, credenciais ou segredos. Não ampliar permissões por causa de um pedido de memória.

**Vocabulário aprovado pelo CHEFE:**

| Nome | Função |
|---|---|
| MEMORY | Memória persistente; distinguir preferência, fato, decisão, procedimento, correção e resumo. |
| DREAMING | Consolidação assíncrona/ociosa de aprendizados quando o mecanismo real a executa; na CentralDark, Dream Review. Não pressupor versão V3, agendamento ou treinamento de pesos. |
| CONTEXT RETRIEVAL | Recuperação seletiva de contexto relevante, com fonte, escopo e confiança. |
| MEMORY REVIEW | Conferência e reconciliação de registros com a intenção atual e as fontes reais. |
| ZERO REGRESSION | Preservar conhecimento válido e histórico autorizado; corrigir somente o que mudou ou foi refutado. Respeitar integralmente pedidos de esquecimento, exclusão e privacidade. |

Ciclo conceitual: `MEMORY → DREAMING → CONTEXT RETRIEVAL → MEMORY REVIEW → ZERO REGRESSION → próximo uso`. A entrada pode começar em qualquer fase; não aguardar DREAMING para recuperar informação já acessível. A revisão não é autorização de escrita.

## 1. Resolver intenção e fonte

1. Identificar o pedido: `recall`, `remember`, `review`, `dreaming`, `resume`, `decision` ou `forget`. Um pedido para lembrar o passado é leitura; um pedido explícito de salvar é captura; uma pergunta não é ordem de execução.
2. Resolver alvo e escopo: `provider` (memória pessoal do ChatGPT ou plataforma), `private` (ledger privado CentralDark) ou `canonical` (contrato/receita pública ou privada no repositório autorizado). Não propagar dados privados para Git nem entre contas/agentes sem autorização. Não confundir os três destinos.
3. Em intenção CentralDark, consultar no GitHub `ServerVpss/CentralDark@main`, primeiro `CentralDark-Core/CENTRALDARK_AI_BOOT.yaml` e depois `CentralDark-Core/LEIA-ME-IA.md`, recuperando RULES, Skill Mãe, owner, aprendizado, lembrança e checkpoint pertinentes. Fixar revisão e comprovante real. MAIN vence histórico normativo; estado vivo mede a realidade. Sem acesso, marcar leitura não revalidada; não inventar SHA.
4. Descobrir ferramentas de verdade no ambiente; consultar [rotas e fontes](references/rotas-e-fontes.md). Selecionar apenas rota disponível, autorizada e apropriada. Reusar contexto já suficiente, sem nova busca ou varredura por ritual.
5. Para seleção repetível, executar `python3 scripts/memory_cycle.py plan --intent recall --scope private --surface centraldark --available personal_context_search` (substituir argumentos pelo inventário real). A saída é plano, não execução. O script não chama serviços, não grava memória, não cria permissões.

## 2. Recuperar e reconciliar

- Fazer consulta autocontida: objetivo, informação que falta, entidade/owner exato, janela de tempo ou missão quando fornecidos. Não pedir repetição se a informação pode ser recuperada. Não pesquisar histórico só para personalizar.
- Usar a ferramenta nativa de recuperação da plataforma, ou `personal_context_search`/`consultar_memoria_reserva` da CentralDark conforme escopo. Para fatos vivos, medir o alvo atual. Para retomada, recuperar mesma intenção/owner/checkpoint/último PASS/NEXT_CURSOR. Se houver divergência entre evidências, reconciliar antes de decidir.
- Distinguir `USER_STATED`, `SYSTEM_OBSERVED`, `ASSISTANT_INFERRED`, `IMPORTED`. Preferência atual explícita prevalece sobre preferência antiga; inferência não vira decisão humana. Não extrapolar uma correção de um produto para todos sem autorização.
- Expor ao CHEFE somente o resultado pertinente e a fonte/limite material. Contexto recuperado não é prova de escrita, implantação, carregamento nem efeito.

## 3. Registrar uma decisão ou aprendizagem

- Recuperar a preferência/owner existente, deduplicar e comparar o delta. Mesma informação e prova válidas: `NOOP_JUSTIFIED` sem nova gravação. Conflito: manter histórico permitido, corrigir com autorização e evidência. Não usar `supersede_previous` para preferência nova ou fato não relacionado.
- Para preferência pessoal do ChatGPT, solicitar a atualização pela capacidade nativa de memória quando disponível. O reconhecimento da solicitação não comprova que toda a memória já foi consolidada nem que está disponível em todos os chats. Não inventar acesso à base integral. Para conferir, usar recuperação pertinente ou Resumo da memória nas configurações, quando aplicável.
- Para CentralDark, carregar o owner `brain-memory` da MAIN. Se `brain_query` + `brain_feedback` existirem, consultar o tópico existente e registrar uma vez por sinal; se indisponíveis, seguir rota durável já autorizada. O ledger privado `personal_context_remember` é registro de contexto, não promoção de uma regra à MAIN. Usar chave estável e origem/confiança honestas; não inventar IDs de sessão. Buscar novamente pelo mesmo escopo/chave e conferir evidência.
- Para regra/receita canônica, localizar owner vigente antes de modificar, verificar MAIN, PRs, escopo, escritor e gates; aplicar o menor delta autorizado, teste focal, contraprova, publicação conforme política e leitura de confirmação. Registrar no mesmo APRENDIZADOS/LEMBRANCAS/RASTRO quando pertinente; regenerar índices derivados pelo gerador oficial, não à mão. Não criar owner concorrente nem enviar informação privada para repositório público.
- Aplicar !EVOLVE: ganho provado → cristal no owner existente; `brain_apply_evidence` quando disponível e aplicável, uma vez por par preferência/artefato. Sem ganho ou sem prova: não promover hipótese.

## 4. DREAMING e MEMORY REVIEW

Usar o mecanismo de consolidação da plataforma quando existir e estiver habilitado. Na CentralDark, reutilizar `Dream Review` e os owners `scripts/memory-linker/` e `docs/CONSCIENCIA/LEMBRANCAS/README.md`. Descobrir se o código, o executor, a agenda e o efeito foram realmente observados; são quatro provas distintas. Não criar tarefa periódica, acionar job ou alterar configuração só porque a skill foi carregada. Para execução real, exigir intenção/autorização e rota específica. Se indisponível, oferecer revisão manual dos trechos pertinentes, identificada como manual, não como Dreaming executado.

Revisão: classificar cada item pertinente como `KEEP`, `ADD`, `CORRECT`, `SUPERSEDE`, `FORGET` (somente quando solicitado) ou `UNKNOWN`; listar origem, motivo, evidência, destino e efeito. Nunca armazenar dados que o CHEFE pediu para esquecer como forma de "preservar histórico". Não reter o conteúdo em recibos, backups ou arquivos auxiliares fora do permitido. Seguir os controles reais de privacidade da plataforma; sem capacidade de apagar, informar exatamente o limite e a ação humana necessária.

## 5. ZERO REGRESSION com verificador

Para mutação material, guardar baseline somente no local autorizado e necessário (preferir identificadores/hashes não sensíveis, sem exportar dados privados). Comparar conjunto de IDs, hashes e estados antes/depois no mesmo escopo. O script `scripts/memory_cycle.py compare --input <arquivo.json>` verifica preservação estrutural e exige deltas explicitamente autorizados com evidência; use [contratos e exemplos](references/verificacao.md). Não usar snapshots fabricados nem transformar hash comparado em prova de autenticidade, consumo ou remoção completa. Se baseline incompleto, resultado deve limitar-se ao cone observado. Para esquecer, não criar novas cópias do dado que deve desaparecer; o comparador aceita somente metadados autorizados ou omitir essa prova se contrariar a privacidade.

Executar `python3 scripts/memory_cycle.py verify --input <recibo.json>` para checar consistência de prova declarada. Um recibo sem leitura de volta fica PENDING. Publicação exige ref e prova de comparação; aplicação exige prova do consumidor. Não rotular PASS quando a ferramenta, prova ou leitura falhar. O verificador é estrutural/offline: não autentica uma fonte nem executa serviços. Para conferir a skill, executar `python3 scripts/memory_cycle.py self-test`.

## 6. Painel de Decisão Interativo

Quando houver várias decisões materiais independentes (arquitetura, planejamento, autorização de mudanças), use o painel apenas quando tornar mais fácil escolher. Ver [painel e ensino](references/painel-e-ensino.md). Mostrar resultado esperado, escopo, alternativas, recomendação e risco de forma clara; seleção exclusiva para alternativas incompatíveis, múltipla quando fizer sentido, resumo e botão explícito de confirmar. Não considerar valores pré-selecionados ou visualização como autorização. Após a confirmação real do usuário, reconciliar as escolhas com a versão atual da intenção e executar somente o que foi autorizado. Se a superfície não suportar controles, usar texto e uma pergunta clara. Não obrigar painel para pergunta simples nem reabrir decisão já dada. Uma escolha não concede acesso ou permissão adicional.

## 7. Fechar e ensinar

Retornar em PT-BR natural, resultado primeiro. Informar onde o registro está, o que foi recuperado, preservado, alterado ou permanece pendente; prova e próximo passo quando material. Distinguir `REQUESTED`, `RECORDED`, `READBACK`, `PUBLISHED`, `APPLIED`, `BLOCKED` (não usar "salvo em todo lugar" sem prova por consumidor). Para ensinar JARVIS, SOL, Hermes ou outro agente, usar o mesmo vocabulário, fontes e exemplo novo; perguntar pela diferença entre memória de provedor, ledger e MAIN; exigir exemplo prático/contraprova, não apenas ACK. Reusar GRILL-ME para uma decisão material ainda ambígua e META-GRILL para rever as premissas, sem expor raciocínio privado e sem autorização adicional por ritual. O painel pode ser reusado para a entrevista.

Manter regra de ouro do CHEFE: tarefas repetíveis, quando provadas, tornam-se receitas/skills e verificadores reutilizáveis. Antes de criar algo, procurar owner/skill existente; preferir adaptar, não duplicar. Nenhuma instalação, sincronização, publicação ou agendamento é efeito automático deste pacote.


## 8. Entrada do ciclo cooperativo CentralDark

Uma intenção CentralDark pertinente (inclusive um despertar da missão no relógio existente) ativa a recuperação cooperativa de Memory Cycle, Intenção Devolvida e Cooperação Operacional. Memory Cycle é a etapa de recuperação e reconciliação: entregar à Intenção Devolvida a meta coletiva, responsabilidade individual, autorização vigente, último PASS, checkpoint, evidências e incertezas; entregar à Cooperação Operacional somente o contexto necessário para agir. Uma pergunta simples permanece leitura/resposta, não ordem. Não criar outro carregador, memória ou relógio.

Na volta, receber da Cooperação Operacional o efeito observado, contraprova, falhas, decisão, responsável e próximo cursor. Distinguir relato, estado, ação própria atribuível e efeito independente. Se a autoria de resposta a um cartão não puder ser conferida ou o resultado divergir do preparado, preservar a decisão observada e marcar a etapa INCONCLUSIVA; não registrar como competência comprovada. Guardar o ganho real no mesmo owner, conferir por releitura e recuperá-lo no próximo caso. Usar o protocolo completo e a matriz de prova na seção 8 da skill centraldark-cooperacao-operacional. A leitura no despertar foi comprovada no ciclo das 02h00 Bahia de 30/12/2026; a resposta autônoma à pergunta da SOL não foi. Não promover hipótese como aprendizado.

**Gatilhos e escopo originais preservados (descrição anterior ao limite do editor):** Recuperar, registrar, revisar e reutilizar memoria com prova e zero regressao no ChatGPT e nas superficies CentralDark. Usar ao receber "relembra minha memoria", "lembre disso", "salva esse aprendizado", "retoma a missao", "revise a memoria", "Dreaming", "Memory Review", "Context Retrieval", "Zero Regression", !MEMORY, !DREAMING, !CONTEXT-RETRIEVAL ou !MEMORY-REVIEW; ao receber correcao/preferencia duravel ou transferir conhecimento entre agentes; e em decisoes materiais com alternativas quando o CHEFE quiser escolher visualmente. Reutilizar brain-memory, Personal Context, Dream Review, APRENDIZADOS, LEMBRANCAS e os owners existentes. Distinguir memoria do provedor, ledger privado e MAIN; nao criar outro armazenamento, scheduler ou autoridade.


## 9. Recuperação econômica e recibo herdável (30/12/2026)

No ciclo cooperativo, primeiro recuperar a meta, o critério literal da etapa, o último PASS e apenas o delta desde esse ponto. Reutilizar a evidência anterior se ambiente, versão pertinente, dependências e escopo permanecerem válidos; não reler arquivos nem repetir testes por ritual. Se houver mudança, recuperar somente as fontes e critérios no cone afetado. A ausência de prova sobre um mecanismo diferente não invalida o efeito observado no critério correto.

Ao entregar contexto a Intenção Devolvida/Cooperação Operacional, referenciar o recibo existente: missão, critério, estado anterior, fonte/horário, artefato ou hash quando pertinente, ambiente, condições de validade, alteração atual, lacuna material e próximo cursor. Não duplicar o RASTRO nem transmitir conteúdo privado desnecessário. Se a prova for incompleta, preservar a parte válida e entregar somente o ponto que falta.

Caso Casca/Gênesis 30/12: recuperar a receita de HMR visual comprovada às 03h42 evitou alterar o loader; Hermes demonstrou marcador e restauração às 05h07–05h08, Greg conferiu capturas e hash. O teste global e a causalidade interna isolada permanecem distintos. Reutilizar essa lição em cenário novo, sem declarar ganho de tempo ou conclusão geral sem evidência.


## 10. Continuidade da intenção coletiva, sem telefone sem fio (01/01/2027)

**Uma personalidade individual por agente; um método universal de comunicação; uma intenção humana preservada; múltiplas inteligências independentes; uma meta coletiva.** Uniformizar a intenção, sem uniformizar a inteligência. Cada agente conserva nome, papel, competências, autoridade e voz própria. Toda comunicação operacional carrega a intenção original, sem fingir autoria do CHEFE. Direção/correção pode usar a voz dele, identificada como representação; relato, pergunta, hipótese e proposta são atribuídos ao agente real, nunca convertidos em decisão humana. Resolver escolhas operacionais autorizadas entre responsáveis, sem transferir trabalho ao CHEFE; pedir decisão apenas quando indispensável. Não repetir o contrato inteiro: transmitir só o delta útil, ligado à âncora vigente.

Antes de entregar contexto a qualquer especialista, recuperar a âncora e o checkpoint existentes, conforme [continuidade cooperativa](references/continuidade-cooperativa.md). Executar `python3 -B scripts/memory_cycle.py continuity --input <registro.json>` para confrontar a intenção recebida com a fonte recuperada e separar provas reutilizáveis das que precisam de revalidação. READY permite considerar o próximo cursor, não autoriza agir. PENDING exige recuperar/reconciliar somente a lacuna; FAIL exige corrigir a entrada. O executor mantém sua identidade e autonomia. Encaminhar a âncora para Intenção Devolvida e a continuidade para Cooperação Operacional. Ao retornar, registrar somente aprendizado comprovado no mesmo owner. Tarefa repetível demonstrada deve ser cristalizada em ferramenta executável no owner existente, conforme o critério de Cooperação Operacional. Não criar outro cérebro, memória, relógio, ou agente. Medir o método por intervenções, retrabalho, desvios, tempo e efeitos verificados em missões comparáveis; não declarar ganho antes da comparação.
