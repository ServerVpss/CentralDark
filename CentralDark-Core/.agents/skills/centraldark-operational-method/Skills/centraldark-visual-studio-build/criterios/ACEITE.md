# Régua de aceite e prova

- Exigir 100% dos critérios aplicáveis comprovados. Calcular PASS / aplicáveis; FAIL, PENDING e NOT_RUN permanecem no denominador. N/A só com justificativa verificável. Zero regressões detectadas no cone de testes declarado; não prometer ausência absoluta de defeitos fora da cobertura.
- Preservar o último verde. Comparar baseline/candidato na mesma revisão/alvo/configuração ou declarar diferença. Equivalência exige resultado observável, efeitos, saída, exit e invariantes; comparar receitas apenas quando a função for equivalente.
- Registrar no próprio checklist ou referências da Skill: ID, caso de uso, alvo, pré-condições, comando reproduzível, resultado esperado, resultado real, exit, duração medida, revisão/hash, caminho de evidência sanitizada, contraprova, limites, responsável e NEXT_CURSOR.
- Para testes novos, usar o runner nativo; validar sintaxe, caso positivo, caso negativo pertinente e readback. Nunca enfraquecer guardrails, pular falhas ou tratar ausência de erro como aprovação.
- Consultar documentação oficial e issues upstream pela Busca na Web para o erro exato e versões pertinentes; registrar URL, data e relação com o diagnóstico. Distinguir evidência local de informação externa. Sem acesso, declarar lacuna, não inventar.
- Aplicar !EVOLVE: recuperar cristal pertinente, medir baseline, executar menor delta, medir candidato, contraprovar, classificar MELHOR/IGUAL/PIOR/UNKNOWN, registrar no mesmo owner e reler.
- Michelin: herdar a régua de RULES.md / AGENTS.md e do verificador canônico, não criar selo paralelo. Uma estrela: testes/lint/build/perímetro na revisão; duas: CI e integração reproduzível/idempotente; três: deploy, UI autenticada, Casa↔VPS, logs/receipts recentes da mesma entrega quando exigidos. Não atribuir estrela sem prova do gate aplicável.
- DOCUMENTADO != CONSUMIDO; BUILD != INSTALADOR; HTTP 200 != E2E AUTENTICADO; MERGED != DEPLOYED; UNKNOWN != PASS.
- Empacotamento suspenso. Validação de estrutura é distinta de instalar a Skill no ChatGPT e invocá-la efetivamente. Não considerar FIXED_POINT global antes de resolver as fronteiras críticas e provar os critérios aplicáveis.

## Gate pos-uso

Em todo uso, revisar os quatro documentos, receita utilizada, evidencia e correlacao com a Mae. Atualizar os afetados; sem delta ou acesso registrar NOOP_JUSTIFIED/BLOCKED no rastro vigente. Corrigir falhas comprovadas com teste focal e contraprova, sem alterar expectativas. Escrita no owner e consumo pelo ChatGPT/Hermes exigem provas distintas.
