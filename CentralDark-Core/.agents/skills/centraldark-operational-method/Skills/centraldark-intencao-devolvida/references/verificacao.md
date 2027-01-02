# Verificação estrutural de handoff

Use o guard somente para missões materiais ou para avaliar a skill. O arquivo de entrada é transitório e deve conter somente metadados e resumos permitidos. Não copiar conversas privadas, credenciais ou dados pedidos para esquecer. O guard não chama agentes, serviços ou memória, não cria permissões e não consegue provar fidelidade semântica ou autenticidade de uma evidência.

## Exemplo válido (rascunho)

```json
{
  "mode": "delegate",
  "goal": "Comprovar BUSCAR e EXECUTAR no escopo autorizado",
  "role": "Fiscalizar o responsável existente, sem tomar a execução",
  "constraints": ["Um escritor por escopo", "Não ampliar permissões"],
  "acceptance": ["Efeito comprovado", "Recusa sem autorização"],
  "unknowns": ["Estado vivo do Gateway"],
  "method": "recipient_context",
  "delivery": "draft",
  "authorization": {"send": false, "schedule": false},
  "scheduled": false,
  "schedule_existing_verified": false,
  "outcome": "draft",
  "evidence": []
}
```

`mode`: `question`, `teach`, `delegate`, `correct`, `rewrite`. `method`: `recipient_context` ou `specified` (neste caso incluir `specified_method` com a exigência do CHEFE). `delivery`: `draft` ou `send`; `send` exige autorização e `recipient_verified: true`. `scheduled: true` descreve uma alteração ou uso de rotina pretendido, exige autorização explícita, rotina existente verificada e `stop_condition` não vazio. Não transformar um rascunho sobre rotina em alteração de agenda. Para `question`, não emitir envio, agenda ou execução.

`outcome`: `draft`, `reported`, `delivered`, `verified`, `blocked`. `delivered` exige envio autorizado e uma evidência `readback`; `verified` exige evidência `effect`, `counterproof` e, se afirmar entrega, `readback`. `reported` nunca equivale a verificação. Referências de evidência são strings não vazias, provenientes das ferramentas reais. Um teste local com fixtures pode usar identificadores sintéticos, mas não como provas operacionais.

```bash
python3 scripts/intent_guard.py check registro.json
python3 -m unittest discover -s scripts -p 'test_*.py'
```

Exit 0 e `PASS` significam apenas coerência estrutural do registro. Exit 2 e `FAIL` indicam campos incompatíveis ou insuficientes; corrigir o registro conforme a realidade, não inventar uma evidência para satisfazer o script. Se não existir ambiente de execução, usar a lista de autocrítica do SKILL.md e marcar o teste automatizado como não executado.
