---
name: centraldark-reuse-runtime
description: Preflight runtime CentralDark que força descoberta/reuso de decisões e owners existentes antes de criar capability, arquivo, serviço, router ou arquitetura. Deve ser selecionada no início de missões materiais e antes de criação estrutural.
trigger: /centraldark-reuse-runtime
centraldark_autosync: true
centraldark_autosync_policy: main-runtime-lock
oracle_review_on_change: true
---

# CentralDark Reuse Runtime

## Semântica

```text
AVAILABLE_ALWAYS=true
ACTIVE_ONLY_ON_DEMAND=true
AUTO_ACTIVATE_ON_DEMAND=true
STOP_AFTER_USE=true
NO_MODEL_WAKE_WITHOUT_DELTA=true
```

## Loop

```text
INTENT
→ MEASURE_CURRENT_STATE
→ SEARCH_PROVEN_DECISION
→ SAME_TARGET + SAME_PROOF_KEY + NO_CONTRADICTION ?
     YES → REUSE_DECISION → NEXT_UNPROVEN_DELTA
     NO  → SEARCH_EXISTING_OWNER
→ EXISTING_OWNER ?
     YES → REUSE_OR_EXTEND
     NO  → PROVE_GAP
→ GAP_PROVEN ?
     NO  → BLOCK_CREATE
     YES → CANDIDATE_ONLY
→ SANDBOX
→ TEST
→ NEGATIVE_TEST
→ COUNTERPROOF
→ REALITY_JUDGE
→ ELIGIBLE_PROMOTION
```

## Antes de criar

Perguntas obrigatórias:

1. Já existe capability equivalente?
2. Já existe owner que pode absorver o delta?
3. A decisão anterior ainda tem a mesma proof key?
4. HEAD/runtime/prova mudaram?
5. Existe contradição material nova?
6. O consumidor real foi medido?
7. A exposição existente foi medida em TODAS as camadas — `tailscale serve status`,
   `tailscale funnel status` e `ingress:` do Cloudflare?

Se a busca não foi executada:

```text
CREATE_NOT_AUTHORIZED
```

## Exposição existente: checar antes de criar

`cloudflared ingress != tailscale serve != funnel publico`. Uma UI local pode já estar exposta por Tailscale Serve mesmo ausente do `ingress:` do Cloudflare. Antes de afirmar "sem exposição" ou criar rota, proxy, ingress ou porta nova, medir as três camadas. Caso comprovado e contraprova:
`docs/CONSCIENCIA/05-APRENDIZADOS/EXPOSICAO-UI-TUNNEL-CLIENT-TAILSCALE-COMPROVADO.md`.

```text
RECORDED != LOADED != APPLIED != EFFECT_PROVEN
SYNCED_BYTES != ACTIVE_SESSION_LOAD
```

## Saída mínima

```text
REUSE_DECISION | REUSE_OWNER | EXTEND_OWNER | GAP_PROVEN | BLOCKED_UNKNOWN
OWNER
PROOF_KEY
EVIDENCE
NEXT_CURSOR
FIXED_POINT
```

## Canonical fixed-point funnel

Pass material reuse decisions through `software-development/centraldark-evidence-reconciliation/references/fixed-point-funnel.md`: CURRENT → owner/writer/scope → minimum delta → test → counterproof → exact readback → receipt. `UNKNOWN != PASS`; `FIXED_POINT=true` only when the reused binding and affected consumer are remeasured with no material gap.

## Reuso com fonte, fingerprint e recuperacao

Executar primeiro a recuperacao deterministica ja provada. Se restar
incerteza material, pesquisar o erro literal, documentacao oficial e codigo
da versao instalada; relatos/issue sao hipoteses ate contraprova local.
Fixar a main remota e a raiz real do checkout; preservar worktree suja e
usar o mirror limpo existente quando o owner exigir. O replay de
centraldark_full_trigger_boot.py exige o fingerprint de dependencia
selado; FINGERPRINT_REQUIRED nao autoriza reutilizacao. Nao fixar paths
de um host como universais. Persistir aprendizado no owner existente e
distinguir RECORDED, LOADED, APPLIED e EFFECT_PROVEN. Para scripts de skill,
verificar o layout relativo instalado e testar o caminho efetivo; o
sincronismo de Markdown nao prova o funcionamento do script.

No comando `replay`, usar `--claim` e `--dependency-fingerprint` medido;
`--owner` e opcional e, quando informado, deve corresponder ao registro.
Sem receita, `NO_PROVEN_PATH_RECIPE`; sem fingerprint requerido,
`FINGERPRINT_REQUIRED` (ambos UNKNOWN). Fingerprints divergentes exigem
`REVALIDATE_AFFECTED_CONE_ONLY`, nao reinterpretacao integral. A igualdade
permite `REUSE_PROVEN_PATH_NO_RETHINK`; e decisao de reuso, nao execucao da
receita nem efeito comprovado. O `cmd_replay` retorna 0 somente para PASS,
7 para os outros vereditos da funcao, 5 para claim ausente e 6 para owner
divergente. Conferir a versao instalada antes de aplicar essa sintaxe.
[Contraprova da funcao canonica, 6/6 cenarios](https://github.com/ServerVpss/CentralDark/pull/1977#issuecomment-7373850684).
