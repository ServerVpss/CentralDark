# Verificação executável (Python 3.9+)

O script `scripts/memory_cycle.py` é offline, somente leitura de entradas fornecidas e sem dependências externas. Não acessa contas, não grava memória, não chama ferramentas nem confirma operações remotas. Use as capacidades de verdade para realizar o plano. A saída `PASS` verifica apenas coerência estrutural das provas fornecidas, não a autenticidade delas. Nunca fabricar entradas para obter verde.

## Roteamento

```bash
python3 scripts/memory_cycle.py plan --intent recall --scope private --surface centraldark --available personal_context_search
python3 scripts/memory_cycle.py plan --intent remember --scope canonical --surface centraldark --available github_write --available github_read
python3 scripts/memory_cycle.py plan --intent review --scope provider --surface chatgpt --available personal_context.search
```

`--available` é repetível. Alimentar somente capacidades efetivamente descobertas e autorizadas; aliases `github_read`, `github_write`, `dream_review`, `provider_memory_settings`, `provider_memory_forget`, `brain_query`, `brain_feedback`, `personal_context_search`, `personal_context_remember`, `personal_context_stats`, `consultar_memoria_reserva` e os rótulos do ChatGPT são categorias de roteamento, não executáveis do script. Um conector anunciado não prova acesso. Para ferramentas com nomes qualificados, mapear explicitamente o alias após conferir o schema. `READY` não é execução. `PENDING` (exit 2) indica falta de rota. `FAIL` (exit 1) indica inconsistência de entrada.

## Comparação de preservação

Executar `python3 scripts/memory_cycle.py compare --input <json>`. Formato:

```json
{
  "scope": "decisao-identidade-visual",
  "baseline_evidence": "commit ou recibo observado",
  "candidate_evidence": "readback observado",
  "coverage": "scoped",
  "baseline": [{"id":"regra-a","sha256":"aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa","state":"active"}],
  "candidate": [{"id":"regra-a","sha256":"aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa","state":"active"}],
  "authorized_changes": []
}
```

Hashes do exemplo são sintéticos. Usar hashes reais ou IDs e hashes autorizados da fonte. `coverage`: `complete` para todo o escopo medido, `scoped` para subconjunto definido; nunca alegar cobertura global por subconjunto. Baseline vazio é válido apenas com evidência de levantamento e escopo explícito. Cada diferença precisa estar em `authorized_changes`, item `{ "id":"regra-b", "action":"add|correct|supersede|forget", "authorized":true, "evidence":"referencia-real" }`. `correct`: hash ou estado muda para ativo; `supersede`: estado passa a superseded, hash histórico permanece; `forget`: ID removido (somente quando autorizado; não exige salvar conteúdo antigo). Autorizações declaradas são pré-condições a verificar externamente. Alterações não realizadas, não autorizadas, inesperadas, IDs duplicados, hashes inválidos e prova ausente impedem PASS. O script não prova exclusão de outras fontes. Nunca crie novas cópias de um dado a esquecer para alimentar a comparação.

## Verificar recibo

Executar `python3 scripts/memory_cycle.py verify --input <json>`. O modelo de recibo está em `assets/receipt-template.json`. Campos:

- `operation`: `recall`, `remember`, `review`, `dreaming`, `resume`, `decision` ou `forget`.
- `scope`: `provider`, `private` ou `canonical`.
- `target`: identificador lógico e não sensível; `source_refs`: fontes observadas.
- `authorized`: autorização efetiva para `remember`, `forget` e `dreaming` quando executado; nunca um booleano inventado.
- `evidence`: dicionário de etapas com `status` (`PASS`, `PENDING`, `FAIL`, `NOT_APPLICABLE`) e `ref` (referência verificável quando PASS). `NOT_APPLICABLE` precisa ser justificado por `ref`; não vale para prova obrigatória.
- `commit_sha`: commit real de 40/64 caracteres hexadecimais para publicação canônica.
- `next_cursor`: próximo passo ou encerramento explícito.

Provas obrigatórias: recall `retrieval`; resume `retrieval,current_state,checkpoint`; review `retrieval,reconciliation`; remember `authorization,write,readback` (canonical também `comparison,publication` e `commit_sha`); dreaming `authorization,execution,readback` (manual review usa `review`, não `dreaming`); decision `confirmation` (se reivindicar aplicação, também `application`); forget `authorization,removal_readback,source_coverage` (sem isso não declarar exclusão integral). `claim_applied=true` adiciona `application` e, se canonical, exige `publication,commit_sha` e `comparison` para uma afirmação de regra implantada. O verificador só confere estrutura; uma evidência fabricada continua inválida mesmo se o JSON passar.

## Testes

```bash
python3 scripts/memory_cycle.py self-test
python3 -m unittest discover -s scripts -p 'test_*.py' -v
```

Os testes são sintéticos e não gravam memória. Cobrem rotas, ausência de acesso, preservação, alteração autorizada, remoção, duplicidade, falso verde e prova por consumidor. Depois de instalar, testar uma recuperação real de preferência em nova conversa e registrar resultado separado; se quiser testar escrita, usar escopo autorizado e uma informação verdadeira, não lixo de teste na memória do usuário.
