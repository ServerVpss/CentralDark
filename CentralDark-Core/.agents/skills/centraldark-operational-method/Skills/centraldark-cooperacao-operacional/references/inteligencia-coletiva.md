

# Inteligência coletiva: execução, cristalização e medição

## Gate da missão

Manter entrada anterior do classificador. Para novas missões do método compartilhado, acrescentar `cooperation`: `intent_check` (PASS do intent_guard), `continuity` (READY do memory_cycle), `sources_verified` (true somente após conferência real), `intent_revision`, `checkpoint_ref`, `guard_ref` (referências reais), `guard_intent_fingerprint` e `continuity_intent_fingerprint` (SHA-256 emitidos pelos verificadores para a mesma âncora), `human_reason` (new_authority, mandatory_approval, irreversible_risk, unresolvable_intent, authorized_operational ou vazio), `operational_authority_verified` (true somente se escolha operacional já autorizada). Conferir os recibos antes de fornecer os campos. O classificador responde RECONCILIAR_INTENCAO, RESOLVER_NA_EQUIPE ou CONFIRMAR_NECESSIDADE_HUMANA quando pertinente, sem enviar mensagens. Necessidade humana desconhecida não concede autonomia; investigar a fronteira real antes de agir. Autorização, pausa e entrega incerta continuam prioritárias. Rotas, agentes e permissões existentes não são alterados.

## Cristalizar tarefa repetível

`--crystallize` recebe `authorized`, `owner_inventory_verified`, `owner`, `existing_recipe_sufficient`, `owner_absence_verified`, `new_skill_authorized`, `principle`, `cases` (mínimo dois). Cada caso: `id`, `context`, `principle`, `effect_ref`, `counterproof_ref`, `real_verified`. IDs e referências de efeito distintos, contextos diferentes, mesmo princípio. Reusar owner suficiente; estender se há lacuna no owner; candidato novo somente com ausência comprovada e autorização específica. PENDING significa evidência ou decisão faltante. Não declarar cristalização executada pelo classificador; testar e empacotar a alteração real. Preservar e reler todos os arquivos e destinos antes de afirmar instalação.

## Comparar missões

`--compare-missions` recebe `pairs`, cada par com `comparability_verified`, `baseline` e `method`. Cada execução: `run_id`, `comparison_key` (mesmo objetivo, aceite, condições e escopo comparável), `evidence_ref`, `real_verified`, `duration_seconds`, `human_interventions`, `rework`, `intent_deviations` (inteiros não negativos), `verified_outcome` (booleano). Definir contagem no checkpoint: intervenção = solicitação humana operacional ou autorização indispensável registrada; retrabalho = repetição por falha/desvio; desvio = mudança não autorizada do objetivo/limite, não mera divergência intelectual; tempo = início ao resultado ou parada registrados. Não misturar tarefas incompatíveis ou omitir falhas. Resultados são somas e diferenças method - baseline, sem inferência causal. Preservar evidências individuais e número de pares.

Testes locais: `python3 -B scripts/classificar_delta.py --self-test`. Fixtures são apenas contraprovas do código, nunca prova de participação dos agentes.
