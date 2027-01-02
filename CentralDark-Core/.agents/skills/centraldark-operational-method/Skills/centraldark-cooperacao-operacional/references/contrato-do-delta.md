# Contrato de decisão do DOT

Usar somente dados sanitizados obtidos na missão vigente. Envio ≠ recebimento ≠ execução ≠ efeito ≠ contraprova.

Entradas JSON do classificador:
- `mission_id`, `scope`: identificadores estáveis do trabalho.
- `intent_authorized`, `scope_matches`, `paused`: booleanos; não presumir autorização.
- `delta_key`: identificador estável do erro/componente/versão/estado material. Não incluir simples timestamp, token ou credencial. Mudar quando mudar a causa ou o estado relevante.
- `delivered_delta_keys`: lista das chaves já recebidas no mesmo fio e escopo, recuperadas do checkpoint/histórico (nenhum segundo banco).
- `delivery_uncertain`: envio anterior do mesmo delta incerto; verificar antes de tentar novamente.
- `writer_state`: active, idle, unknown. `writer`: nome do responsável técnico confirmado. `needs_human`: ação humana realmente indispensável; `human_action`: instrução exata.
- `cause_proven`: hipótese confirmada? `evidence`: lista de objetos com kind (runtime, log, source, test, receipt, independent), ref (origem sanitizada), observation (fato medido), verified (booleano). Para encaminhar causa comprovada, exigir runtime e log/source; para encerrar, receipt e independent reais.
- `state`: observed, blocked, working, implemented, tested, complete_candidate.
- `criteria`: lista dos critérios de aceite com id e result (pass, fail, pending, unknown). `effect_verified`, `counterproof_verified`, `receipt_verified`, `baseline_preserved`: booleanos baseados em provas reais.

O classificador nunca escreve no sistema remoto. Exemplo mínimo:
```json
{
  "mission_id": "missao-existente",
  "scope": "servico-ativo",
  "intent_authorized": true,
  "scope_matches": true,
  "paused": false,
  "delta_key": "servico|registro|uid-divergente|rev-atual",
  "delivered_delta_keys": [],
  "delivery_uncertain": false,
  "writer_state": "active",
  "writer": "HERMES",
  "state": "blocked",
  "cause_proven": true,
  "evidence": [
    {"kind": "runtime", "ref": "stat/processo", "observation": "UID divergente", "verified": true},
    {"kind": "log", "ref": "journal do serviço", "observation": "registro recusado", "verified": true}
  ],
  "needs_human": false,
  "criteria": []
}
```
Saída esperada: ENCAMINHAR_DELTA, não FIXED_POINT. Encaminhar ao JARVIS (e SOL se útil), com o HERMES como único escritor. Provar a correção e a reconexão, não assumir que o erro do registro já explica todo o fluxo. Nunca alterar permissões gerais para passar teste.

Transferência: um CI testa uma função, falha por parâmetro acima do limite; comprovar no log real e no contrato vigente, devolver o delta exato ao coordenador; somente o escritor altera o arquivo e roda o CI correspondente. O princípio é o mesmo, sem depender do UID ou de serviço específico.

Executar `python3 scripts/classificar_delta.py --self-test` para validar as regras determinísticas. Esses testes não são provas da VPS, do Figma ou de execução autônoma.
