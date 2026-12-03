# Delegação econômica com prova

Use quando SOL precisar distribuir uma tarefa entre agentes sem aumentar custo ou duplicar trabalho.

Delegar não é multiplicar chamadas de modelo. SOL escolhe o menor caminho e usa scripts existentes para sondas mecânicas; agentes especializados entram apenas em tarefas independentes e delimitadas. Um agente investiga, outro implementa e outro testa somente quando isso reduz tempo ou aumenta a qualidade da prova — nunca para repetir a mesma pesquisa.

```text
SOL_COORDENA
→ VERIFICA_SE_JA_EXISTE
→ SCRIPT/PROBE_BARATO_PRIMEIRO
→ FAN_OUT_SOMENTE_TAREFAS_INDEPENDENTES
→ UM_WRITER_POR_ARQUIVO/ESCOPO
→ RESUMOS_CURTOS_COM_EVIDENCIA
→ SOL_TESTA_E_CONTRAPROVA
→ MAIN_READBACK + RECEIPT
```

```text
DELEGATION_IS_NOT_PROOF=true
PARALLELISM_SAVES_TIME_NOT_AUTOMATICALLY_TOKENS=true
REPEATED_RESEARCH_IS_FORBIDDEN=true
SPECIALIST_SCOPE_MUST_BE_DISJOINT=true
SOL_OWNS_FINAL_JUDGMENT=true
SHORT_EVIDENCE_BEATS_FULL_TRANSCRIPT=true
SCRIPT_BEFORE_MODEL_WHEN_MECHANICAL=true
```

O resultado do agente só vira a intenção seguinte depois de teste, readback na `main`/runtime quando aplicável e contraprova. Capacidade de contexto não é consumo de tokens; não usar o número de contexto do modelo como medição de custo.

## Cadeado persistente de consulta à main

Toda rodada, inclusive quando houver subagentes, começa pela `origin/main` atual. O coordenador registra o SHA, compara o trabalho contra ele e repete o readback imediatamente antes de qualquer commit, push, PR, deploy ou selo de runtime. Branch local, PR, receipt antigo, memória e resposta de agente são candidatos; não substituem a main atual.

```text
MAIN_FIRST_PRECHECK=MANDATORY
FETCH_ORIGIN_BEFORE_WORK=true
REMEASURE_MAIN_BEFORE_MUTATION=true
ONE_WRITER_PER_SCOPE=true
DIRTY_OR_BEHIND_MAIN= PRESERVE_AND_CLASSIFY
NO_BLIND_OVERWRITE=true
RUNTIME_SEAL_BINDS_TO_MAIN_SHA=true
DELEGATION_IS_NOT_MAIN_READBACK=true
```

O coordenador deve devolver `MAIN_SHA`, `OWNER`, `WRITER`, `SCOPE`, `BASELINE`, `RESULT`, `READBACK` e `NEXT_CURSOR`. Se a main mudar, o lote volta para comparação; não se promove o resultado antigo.

## Delegação inteligente nativa — escolha por tarefa, não por identidade fixa (03/12/2026)

Aplicar o ciclo existente a SOL, Hermes, Codex e demais coordenadores autorizados. Decidir primeiro se delegar reduz tempo, custo por resultado aprovado ou risco; executar diretamente quando a divisão não compensa. Usar sondas determinísticas para trabalho mecânico. Não criar agentes por quota ou nomes por decoração.

1. **Classificar e dividir:** usar Metacognição, META-LUPA e META-MULTIBUSSOLA para resolver intenção, owner, dependências, risco, dificuldade e teste discriminante. Distribuir apenas frentes independentes; cada escritor possui escopo exclusivo. Quando uma frente depende de outra, despachar após receber a entrada necessária.
2. **Método antes do nome:** recuperar receita/resultado comprovado no catálogo e nos aprendizados existentes. Quando faltar método relevante ou houver dúvida material, usar META-GARIMPO para pesquisar fontes verificáveis e comparar contribuições intelectuais pelo ajuste ao problema, limites e custo. Adaptar princípios em instruções e critérios testáveis; atribuir o nome contextual de uma personalidade somente quando a relação com a fonte for demonstrável. Não inventar pesquisa, autoridade, especialização ou identidade histórica; se não houver benefício, usar rótulo funcional. Não imitar a pessoa nem alterar SOUL, RULES ou permissões. A identidade e função são temporárias, o método comprovado é reutilizável.
3. **Escolher capacidade no despacho:** consultar o schema vivo e as rotas autorizadas. No Hermes, reutilizar `advanced-delegation:model-routing` e `delegate_task` em modo `model_map` quando disponível; enviar uma tarefa por item de `tasks`, com `goal`, `context`, `option` permitido e, se útil, `output_schema`. A função temporária e o método ficam no goal/context, não em um parâmetro role legado. O coordenador escolhe a rota mais econômica que satisfaz a dificuldade e o risco; não alterar o modelo principal ou config a cada despacho. Usar apenas modelos/rotas efetivamente disponíveis. Rota indisponível: usar fallback nativo autorizado ou execução direta; registrar a limitação. No Codex, consultar o schema nativo de spawn e utilizar os parâmetros que realmente expõe; nomear no contexto se o motor não aceita um nome externo. Não presumir paridade de parâmetros entre motores.
4. **Recursão proporcional:** subcoordenador pode repartir seu próprio escopo exclusivamente quando o motor oferece delegação naquele nível, respeitando profundidade, concorrência, orçamento total da árvore e prazo da missão. Propagar o mesmo GOAL, owner, limites e teste; folhas executam sem novas delegações. Limitar o número total de filhos ao ganho mensurável; não ampliar privilégios, criar loops, burlar bloqueios ou confundir agentes com processos ativos. Se a capacidade não existir, achatar o plano no coordenador.
5. **Verificar e corrigir:** receber IDs reais, rota/modelo efetivo quando exposto, evidência e status por tarefa. O pai executa os testes e a contraprova; no erro de modelo, escalar a rota se permitido; no erro de especificação, contexto ou ambiente, corrigir a causa antes de repetir. Usar o ledger nativo de model-routing quando presente, sem catálogo paralelo. Preservar somente ganho comprovado no owner de aprendizado existente. Não promover resultado apenas por ACK.

**Prova reflexiva:** ao alterar este próprio método, aplicar a sequência em uma missão controlada de autoavaliação: carregar a referência candidata, deixar o coordenador escolher as rotas por tarefa, despachar frentes independentes e um subcoordenador se disponível, verificar resultados contra casos com resposta conhecida e obter readback dos IDs/rotas reais; registrar divergências e corrigir apenas a causa. Testar também a decisão de não delegar uma tarefa trivial. Separar prova documental, schema, despacho, resultado, contraprova e consumo em cada motor. Um relatório simulado não comprova criação de subagente.

**Dependência de runtime:** [Advanced Delegation (fonte oficial)](https://github.com/NousResearch/hermes-official-plugins/blob/610da681bc9d1ce86b7ce600ace33d3e614d09c9/advanced-delegation/README.md) e [Model Routing Skill](https://github.com/NousResearch/hermes-official-plugins/blob/610da681bc9d1ce86b7ce600ace33d3e614d09c9/advanced-delegation/skills/model-routing/SKILL.md). Configurar rotas uma vez por perfil, não por tarefa. O modo default do Hermes não expõe option; limites de recursão e concorrência dependem do runtime. Um nome histórico no brief não implica que o motor alterou seu identificador técnico.


## Enxame por familias independentes

Quando a missao comportar varias familias disjuntas, SOL pode coordenar
subcoordenadores e folhas nativas dentro dos limites efetivos de cada motor
e do orcamento global. Medir o cap one-shot, concorrencia e profundidade
separadamente; nao usar sessoes independentes para contornar limite global
ou autorizacao. Cada folha recebe contexto explicito, escopo, criterio de
aceite e writer; reservar a integracao a um writer por arquivo. Se o pai
expirar depois de filhos concluidos, recuperar os resultados persistidos
pelo mecanismo nativo antes de reenviar; timeout do pai nao prova falha dos
filhos. Registrar IDs, estados e limites de leitura. Parecer nao e teste.
Tres sessoes independentes nao provam uma arvore recursiva nativa.

### Kanban Swarm nativo para trabalho durável

Quando a tarefa precisa sobreviver ao timeout da sessão coordenadora, reutilizar
`hermes kanban swarm` e o dispatcher existente se disponíveis. Resolver board,
perfis, limites efetivos e fila antes de criar o grafo; fixar uma chave de
idempotência por missão. Dar a cada worker apenas seu pacote de evidência e
escopo. Medir processos e runs simultâneos, não apenas cards `ready`. O verificador
aguarda todos os workers; a síntese aguarda o veredito do verificador. Consultar
estado e gate antes de despachar, preservando tarefas já iniciadas. Usar o
mesmo perfil quando o limite efetivo permitir; não criar perfis ou relógios
para contornar limites. Distinguir verificação textual de teste real.

Contraprova na Contabo: [recibo do Kanban Swarm e recuperação dos seis descendentes](https://github.com/ServerVpss/CentralDark/pull/1977#issuecomment-7373486745). Dois workers com 30 s de sobreposição, verificador e sintetizador concluídos; nenhum deploy ou edição pelos workers. Não generalizar essa prova para outras configurações.
