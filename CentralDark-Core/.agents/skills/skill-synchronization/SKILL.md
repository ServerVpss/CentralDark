---
name: skill-synchronization
description: "Keep CentralDark autonomous skills sealed between current main and Hermes runtime."
version: 0.3.0
related_skills: [centraldark-ops, reconciliacao-diaria-centraldark, centraldark-hermes-operations, centraldark-oracle-surface]
centraldark_autosync: true
centraldark_autosync_policy: main-runtime-lock
oracle_review_on_change: true
---

# Skill Synchronization

This is the single synchronization owner for CentralDark autonomous/core skills.

Canonical source:
ServerVpss/CentralDark@main under .agents/skills/**/SKILL.md

Runtime consumer/mirror:
~/.hermes/skills/<same-relative-path>/SKILL.md

## Contract

CURRENT_MAIN_IS_CANONICAL=true
RUNTIME_IS_EVIDENCE_AND_CONSUMER=true
NO_SECOND_SKILL_SYNC_ENGINE=true
ONE_WRITER_PER_SCOPE=true
NO_BLIND_OVERWRITE=true
ORACLE_REVIEW_ON_MATERIAL_SKILL_CHANGE=true
MAIN_RUNTIME_HASH_SEAL=true
MAIN_FIRST_PRECHECK=MANDATORY
FETCH_ORIGIN_BEFORE_WORK=true
REMEASURE_MAIN_BEFORE_MUTATION=true
RUNTIME_SEAL_BINDS_TO_MAIN_SHA=true

Only skills with centraldark_autosync: true are in automatic scope. This avoids bulk-enabling unrelated third-party/security skills. Resolve the pinned canonical tree at CentralDark-Core/.agents/skills (legacy .agents/skills only when it is the sole source). An additional centraldark_autosync_references: true in a skill frontmatter explicitly opts in its direct tracked regular references/*.md files; the existing hash, backup, writer lock and drift checks apply to each. No scripts, nested directories, symlinks, or other skills enter this reference scope. A previously sealed reference removed from the canonical inventory or opt-in scope is preserved if still present in the runtime, reported as ORACLE_REQUIRED_RUNTIME_RETAINED_REFERENCE, and prevents MAIN_RUNTIME_LOCK=PASS until explicitly reconciled. The seal proves current authorized targets and known retained references, not an inventory of every untracked runtime file.

**Fechamento integral transversal (CHEFE, 11/12/2026):** herdar a política comum da [Skill Mãe](../centraldark-operational-method/SKILL.md). O escopo de `--check|--apply|--seal` documentado acima continua restrito aos opt-ins existentes; não afirmar cobertura de scripts, assets ou subpastas pelo sync Markdown. Para cada skill/setor materialmente afetado, identificar os destinos autorizados e usar a receita de pacote integral existente do respectivo owner, backup, lock, inventário pinado e readback de todos os arquivos. Reconciliar os owners interdependentes na mesma missão; não habilitar opt-ins por efeito colateral nem criar novo motor. Bytes iguais não provam carregamento. Executar as etapas autorizadas disponíveis e registrar exclusivamente fronteiras reais ainda não resolvidas. A ampliação executável do sincronizador exige seu próprio teste de regressão e contraprova, não é presumida por este texto.

**Pacote integral explicitamente escopado:** para `segredo-agente-remoto`, após confirmar o SHA atual e admitido da MAIN, usar `CENTRALDARK_SKILL_SYNC_REF=<sha-completo> bash CentralDark-Core/scripts/skill-sync-check.sh --check --package segredo-agente-remoto`. Reconciliar desvios antes de usar `--apply --package segredo-agente-remoto`. Esse modo só seleciona a skill nomeada e usa o mesmo lock, backup e comparação por SHA-256. `PACKAGE_FULL=PASS` cobre os destinos de arquivo do sincronizador; não vale como selo global, pacote da biblioteca ChatGPT nem prova de consumo.

## Receita SSH visual — consumo e sync

A receita `CASA_EXISTING_SSH_TERMINAL_TO_LINUX` permanece dona da Skill Mãe/Visual/Ops; este owner **somente sincroniza bytes canônicos** das skills opt-in.

A skill `centraldark-hermes-visual-computer-use` participa de `centraldark_autosync: true`. Quando a receita canônica mudar:

```text
CANONICAL_SKILL_RECIPE_CHANGED
→ fetch exact origin/main
→ skill-sync-check.sh --check
→ classify runtime drift
→ --apply only when safe
→ hash readback
→ MAIN_RUNTIME_LOCK
→ ACTIVE_SESSION_LOAD remains UNKNOWN until observed
→ MISSION_STATE_READY_FOR_HUD
```

`SYNCED_BYTES != SESSION_LOADED != RECIPE_EXECUTED != EFFECT_PROVED`. O sync não cria sessão SSH, não executa comando Linux e não atualiza HUD por si; ele fornece o estado de sincronização que entra no mesmo feedback/readback da missão.

## Procedure

At every CentralDark Eternal Self-Heal wake and after a canonical autonomous-skill mutation:

bash scripts/skill-sync-check.sh --apply

The preflight is mandatory before any reconciliation work, not only before `--apply`: fetch `origin`, record the exact `origin/main` SHA, classify dirty/divergent state, and re-fetch immediately before mutation or runtime sealing. A PR, local branch, cached receipt, or worker result never substitutes for the current main readback.

The existing script must:
1. fetch exact origin/main and record SHA;
2. inventory opt-in skills from that exact main;
3. map each to the same relative Hermes runtime path;
4. serialize with one lock;
5. back up any runtime replacement;
6. mirror main to runtime only when runtime is missing, identical, or still equals the previously sealed canonical hash;
7. refuse independent runtime drift;
8. seal main SHA + canonical hash + runtime hash;
9. emit ORACLE_REQUIRED_RUNTIME_DRIFT when the live copy changed independently.

On ORACLE_REQUIRED_RUNTIME_DRIFT:

PRESERVE_RUNTIME_DELTA
→ centraldark-oracle-surface
→ compare CHEFE intent + CURRENT main/docs + owner + live runtime
→ counterproof
→ canonical writer promotes only surviving minimum delta
→ rerun --apply
→ seal hashes

No human /memory approve or manual file copy is required when the applicable existing gates already prove alignment. UNKNOWN remains UNKNOWN.

### Positive proof for scoped drift reconciliation

Reuse the existing Oracle and writer lock. Prefer the native checker for an
already proven ancestor or sealed hash; a sparse or renamed checkout may
not expose the full ancestry. In that case prove the exact runtime blob
against a canonical historical path, verify its commit is an ancestor of
the freshly measured main (including rename history), and pin the current
target blob. A matching name, timestamp, backup or similarity score is not
ancestry proof.

For a source-only additive change, verify strict ordered inclusion of all
old byte lines in the approved current canonical file, including line
endings, and preserve BOM/platform metadata. Inspect the inserted hunks
and frontmatter; inclusion proves preservation of old text, not semantic
equivalence or platform execution. A scoped writer may reconcile only the
proven target with the existing lock, backup, atomic replacement and exact
hash readback when the native checker cannot establish the proof. Run the
existing checker again; do not change its automatic acceptance rules.
Keep all other drift intact until its surviving material is reconciled.

Validate the owning Skill Mae catalog and active consumers after an owner
change. Inventory aliases and classify active references separately from
history and backups. Preserve unique material; do not broadcast changes
to every alias or delete an owner simply to eliminate a name collision.
For script repairs, verify the canonical script exists and retain its
relative layout and hash; opt-in Markdown sync does not reconcile an
unrelated tracked script or dirty operator checkout. Uncommitted source
is not a promoted sync target, and a partial check is never a global seal.

Proof: [Omega5 runtime reconciliation, 03/12/2026](https://github.com/ServerVpss/CentralDark/pull/1977#issuecomment-7371461414).

## Windows Casa (Git Bash)

Provado em 2026-10-21 na Forja `K:\`:

```text
HERMES_HOME_WINDOWS=%LOCALAPPDATA%\hermes      # ~/.hermes não existe na Casa
FLOCK_ABSENT_ON_GIT_BASH=true                   # script usa lock por mkdir atômico
HASH_VIA_STDIN=true                             # sha256sum com caminho "\" prefixa "\" e gera drift falso
APPLY_ON_STALE_CHECKOUT=FORBIDDEN               # --apply escreve arquivos rastreados do K:; alinhar main antes
CLAUDE_SKILL_COPY = junction -> K:\.agents\skills\<skill>   # cópia em C:\Users\...\.claude\skills envelhece
```

Este script não comenta no PR #1562 nem usa `jq`; o receipt é a saída do próprio script.

## Modes

--check = classification without changing skill files or the seal; it may fetch and acquire the existing lock.
--apply = safe main-to-runtime convergence.
--seal = apply and fail nonzero if any opt-in skill remains divergent.

Never reset a repository, delete local runtime skills or overwrite independently changed runtime files.

## Docker Hermes - existing auto-sync job, skills-only mode

When the installed artifact has no Git metadata, reuse the existing job and
the canonical scripts/hermes/centraldark-auto-sync.sh --skills-only mode.
Bind a dedicated, verified sparse main checkout through CENTRALDARK_SOURCE_ROOT
and its sibling .centraldark-source-owner marker (owner/repo readback);
never bind an operator worktree. The mode fast-forwards only, checks the
pinned checker blob, runs --check, refuses unresolved drift or identity
ambiguity, remeasures remote main, and requires --seal plus
MAIN_RUNTIME_LOCK=PASS before returning success. It performs no worktree
pruning, reset/clean, audio retention, service restart or new scheduling.
The existing no-agent job remains paused until its real binding and preflight
are proven. An exit-zero --check with PARTIAL is not an apply or cron PASS.

Canonical opt-in skill names and runtime identities must be unique before
any skill writes. The checker reports CANONICAL_NAME_CONFLICTS,
RUNTIME_NAME_CONFLICTS and RUNTIME_NAME_UNKNOWN; duplicate or unknown
identities block apply/seal without deleting either copy. Reconcile the
existing owners rather than selecting by path order or version string.
--check may classify additional file drift while reporting PARTIAL.

For a duplicate canonical name, use the explicitly indexed operational owner
or the owner designated by the existing method contract. A retained source
procedure or implementation adapter can opt out of automatic installation
without deleting, renaming or discarding its content. This resolves the sync
inventory only; independent catalog discovery and unique material still need
their own evidence. The identity and opt-in parsers accept an initial UTF-8
BOM just as Hermes does; preserve source bytes and platform metadata.



For the VPS checkout owner `scripts/vps/auto-sync-main.sh`, tracked worktree edits remain fail-closed, but known untracked runtime scopes must be quarantined automatically under `/root/CentralDark-preserve/auto-sync-untracked-<UTC>/`, fast-forward applied, and restored with a manifest after every outcome. A recurring cron entry alone is not proof: verify `VPS_HEAD == origin/main`, the exact backup path/hash, and the sync log/status readback. Never classify `BLOCKED dirty checkout` as autonomous sync success when only untracked runtime artifacts caused it.

## Hermes — autonomia delegada quando a main convergir

CHEFE autorizou **execucao operacional continua sem micro-passos** no escopo CentralDark. Essa autorizacao acompanha as skills opt-in versionadas na main; **nao equivale a desativar o sistema de aprovacoes do Hermes**.

- Numa missao ja autorizada, Hermes mede CURRENT/HEAD, localiza owner e writer, executa a menor sequencia **reversivel** (ler, editar no owner, testar scripts locais, corrigir, commitar e dar push no PR vigente), faz readback e publica receipt/VER PENDENCIA no HUD existente **sem perguntar a cada etapa**.
- Scripts de shell/Python/Node fazem parte das dependencias metabólicas das skills. A autonomia abrange o codigo e scripts **dentro do owner autorizado** em `/root/CentralDark` e os espelhos do Hermes expressamente catalogados, nunca o sistema operacional inteiro por implicacao. `root` (usuario) pode alterar a maquina toda: um caminho com prefixo `/root` **nao e sandbox**.
- O modo de approvals recomendado permanece `smart`; manter redacao de segredos e confirmacao de reload MCP. **Nao** habilitar `off`/`--yolo`, allowlist generica de exclusao recursiva, execucao de scripts remotos sem verificacao, nem modificar automaticamente `~/.hermes/config.yaml` a partir de uma skill versionada.
- Operacoes potencialmente destrutivas ou fora do owner (reset/clean, exclusao recursiva, alteracao de /etc, /boot ou unidades systemd, alteracao de cofre, desligamento/reboot, restart de servico fora da prova causal) exigem o gate especifico ja existente. Independente de smart-approvals, preservar worktrees sujas, outras canetas, segredos e material nao rastreado.
- Depois que o PR autorizado for promovido para a `main`, `scripts/vps/auto-sync-main.sh` somente executa `scripts/skill-sync-check.sh --apply` se houve **fast-forward bem-sucedido da main** com mudanca em `.agents/skills/`. O helper usa `CENTRALDARK_SKILL_SYNC_REF=<SHA_promovido>` e o lock/backup/contraprova do sync ja existente. Nenhum outro scheduler, skill-engine, restart ou servico nasce desse comportamento.
- Registro de `MAIN_RUNTIME_LOCK=PASS` prova apenas os **bytes das skills sincronizados**. Processo Hermes/Core ativo pode manter a skill anterior em cache; `ACTIVE_SESSION_LOAD=UNKNOWN` ate sessao/reload autorizados e readback do comportamento. Se checkout estiver dirty ou divergir, o auto-sync bloqueia; registrar a placa e reconciliar no owner/PR em vez de forcar clone, reset ou pull.

**NEXT_CURSOR:** `PR_HEAD_CURRENT -> SAME_SHA_TEST -> MERGE_GATE -> MAIN_FAST_FORWARD -> SKILL_SYNC_HASH_READBACK -> HERMES_SESSION_LOAD -> GOAL_EXECUTION -> RECEIPT -> HUD_SEAL`. `PR != MAIN`; `SYNCED != LOADED`; `CODE != RUNTIME`; `UNKNOWN != PASS`.

**Filhos materializados da Skill Mãe:** quando uma skill existente passa a ser filha canônica em `centraldark-operational-method/Skills/`, sincronizar o pacote integral do mesmo owner (entrypoint, metadados, assets, checkpoint e recursos realmente presentes), preservar a mesma identidade ChatGPT quando já existir e registrar explicitamente recursos referenciados mas ausentes. Não criar cópia concorrente na raiz Hermes; o runtime deve consumir o filho pela Skill Mãe/external_dirs ou mecanismo vigente.

## Success

MAIN_SHA=<current origin/main>
AUTOSYNC_SKILLS=<n>
SYNCED=<n>
ORACLE_REQUIRED=0
MAIN_RUNTIME_LOCK=PASS

SYNCED != EXECUTED.

## Hermes: catalogo nativo completo, sem instalacao massiva

O mesmo owner `scripts/skill-sync-check.sh` preserva **dois universos distintos**:

- **Sincronizacao autorizada:** `SKILL.md` da `main` com `centraldark_autosync: true` e referências Markdown diretas somente para skills com o opt-in adicional `centraldark_autosync_references: true` via `--check|--apply|--seal`, writer unico, lock, backup e contraprova SHA.
- **Descoberta ampliada:** Hermes possui `skills.external_dirs` nativo. Resolva o checkout e o `core_root` pelo BOOT; registre o caminho absoluto verificado de `CentralDark-Core/.agents/skills` nessa configuracao do perfil Hermes para que ele descubra o catalogo do projeto sem copiar todos os arquivos para `~/.hermes/skills`, preservando as skills locais e precedencia original.

**Causa observada em 18/10/2026:** `hermes serve` tinha cwd `/root/.hermes/hermes-agent`; gateway cwd `/root/.hermes`. Apesar de `/root/CentralDark` figurar em `skills.trusted_project_dirs`, o descobridor de skills de projeto nao examina o repo quando o cwd da sessao fica fora dele.

Contrato do perfil local (o cofre/config nao vai para GitHub). Substitua o exemplo pelo caminho absoluto real do Core no ambiente antes de salvar; nao use o marcador literalmente:

```yaml
skills:
  external_dirs:
    - /caminho/do/checkout/CentralDark-Core/.agents/skills
```

Nao substituir outros caminhos preexistentes; adicionar com backup privado e permissao `0600`, sem ler segredos em logs. A funcao de readback do script informa `HERMES_NATIVE_CATALOG_BINDING=CONFIGURED|NOT_CONFIGURED|CONFIG_UNAVAILABLE|SOURCE_UNAVAILABLE`. O estado `CONFIGURED` comprova apenas o cadastro do caminho, nao prova uma skill individual disponivel nem uma sessao atualizada.

**Contraprova em processo isolado na VPS:** catalogo Hermes antes: **89** skills visiveis; apos configurar a fonte, **995** visiveis, com `grill-me`, `meta-lupa`, `fable-loop` e `skill-workshop` localizados. `MAIN_SOURCE_SKILL_FILES` vem de `main` (inclui arquivo historico, por isso nao deve ser comparado diretamente a itens visiveis). O MCP `skill_listar` mede somente outra raiz `skills/`: nao confundir suas tres entradas com a descoberta nativa Hermes.

Ha drift entre `hermes-agent` e `systematic-debugging` do projeto e do runtime; preservar deltas e submeter ao owner de reconciliacao antes de qualquer overwrite.

**Estados independentes:** `CONFIGURED != VISIBLE != SESSION_LOADED != EXECUTED != EFFECT_PROVED`. `--check` nao altera config. O sincronizador de skills opt-in continua sem copiar a biblioteca inteira ou criar outro catalogo/cron.

**NEXT_CURSOR:** comprovar uma consulta da sessao Hermes viva, avaliar limite de indexacao/token, reconciliar drift com Oracle e preservar Windows Casa como fonte independente.

<!-- CENTRALDARK_MCCC_TRANSICAO_FERRAMENTAS_20261213 -->
## Transição entre superfícies: efeito, conteúdo e consumo

Apply [the Skill Mae transition/anticipation recipe](../centraldark-operational-method/references/AUTO-MELHORIA-COM-PROVA.md#cristal-transição-entre-ferramentas-e-antecipação) for F09/F10/F11/F12/F13/F15/F17 and C26–C30. A disabled save button or visible icon is only a UI observation; reopen the same entry and independently compare revision, manifest and bytes. A mismatch is not proven cache until discriminated. Package validity, missing references, sync, discovery, session loading and actual effect are separate. Identify the committed PM environment for Hermes; do not infer its dependency closure from a bare interpreter. Preserve previous proven surfaces, repair only causal drift, and continue independent authorized work while a gate is pending. Reuse the existing verification script and receipt; no second root skill or sync engine.
<!-- /CENTRALDARK_MCCC_TRANSICAO_FERRAMENTAS_20261213 -->
