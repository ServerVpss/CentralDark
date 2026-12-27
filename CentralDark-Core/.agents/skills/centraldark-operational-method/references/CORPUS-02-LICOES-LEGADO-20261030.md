## Lições Cristalizadas Desta Sessão (2026-08-22)

### 1. SO DELTA ÚTIL — Não criar V2/V3, não duplicar owners
Quando o CHEFE diz "SO DELTA ÚTIL", significa: **estender o owner canônico existente**, não criar arquivo paralelo. Cada workflow/skill/script tem um owner. O delta vai no owner. Se não tem owner, criar owner — mas nunca `v2`, `novo`, `final`, `copy`.

### 2. OBSIDIAN OWNERSHIP — Hermes Organiza, Chefe Consulta
**Correção direta do Chefe:** "o obsidian e dele ne ele qe quem organiza nao sou eu"

**Regra cristalizada:** O Obsidian pertence ao Hermes operacionalmente — ele organiza, mantém e cristaliza o conhecimento lá. O Chefe entra apenas para consultar, navegar ou corrigir intenção quando quiser. O Chefe **não** é curador obrigatório.

**Fluxo:**
- HERMES → organiza / mantém / cristaliza no Obsidian
- OBSIDIAN → segundo cérebro visível do Hermes
- CHEFE → edita quando quiser, sem virar curador obrigatório

**Lição:** Não assumir que o humano organiza o segundo cérebro. O Hermes é o mordomo do conhecimento. **Vocativo do Chefe:** "o obsidian e dele ne ele qe quem organiza nao sou eu" — isso é regra, não sugestão.

### 3. PROFILE IS A VIEW, NOT A GOVERNMENT — Regra Global da Casa
**Correção direta do Chefe:** Perfil não define governança, autoridade, identidade, memória, skills, boot, writer único, reality judge, fixed point, continuidade, last_good_state, segurança, aprendizado global, dream-review, skill root canônico, regra REUSE_BEFORE_CREATE.

**Hierarquia Global:**
```
SEGREDO/CHEFE_INTENT
    ↓
CENTRALDARK_HOUSE_GOVERNANCE
    ↓
CENTRALDARK_AI_BOOT
    ↓
CANONICAL_OWNERS
    ↓
CURRENT_STATE + LAST_GOOD_STATE
    ↓
PROFILE
    ↓
MODEL/ENGINE
    ↓
TOOLS
```

**Regra:** `HOUSE_POLICY > PROFILE_POLICY`, `HOUSE_STATE > PROFILE_STATE`, `CANONICAL_SKILL > PROFILE_COPY`, `CURRENT_CHEFE_INTENT > HISTORICAL_PROFILE_CONFIG`.

**O que profile PODE definir:** theme, font, voice, model_preference, ui_preference, optional_provider, session_display, workspace_behavior, local_tool_preference.

**O que profile NÃO define:** WHO_IS_CHEFE, WHO_IS_SOL, WHO_IS_HERMES, GOVERNANCE, MEMORY_TRUTH, PROOF_RULES, CANONICAL_SKILLS, SYSTEM_ARCHITECTURE.

**Exemplo:** default, pivete, coding, research, future-profile — todos executam: LOAD CENTRALDARK GLOBAL HOUSE FIRST → depois PROFILE DELTA.

**Teste Obrigatório (CI):** Novo profile → boot → assert GOVERNANCE_LOADED + META_LUPA_DISCOVERABLE + LAST_GOOD_STATE_AVAILABLE + DREAM_REVIEW_CONTRACT_ACTIVE + SKILL_ROOT_CANONICAL_RESOLVED + REGRESSION_DENOMINATOR_PASSED.

**Profile Switch:** != NEW_MISSION, != MEMORY_RESET, != GOVERNANCE_RESET. Preserva: HOUSE_STATE, CURRENT_INTENT, LAST_GOOD_STATE, SKILLS_LOADED, GOVERNANCE, HANDOFF_RECEIPTS, DREAM_PROPOSALS_PENDING.

**Novo Profile Sem House Boot:** FAIL_CLOSED.


### 3.1 BOT PROFILE IS CONFIGURATION, NOT PROCESS
**Regra direta do Chefe:** o futuro Builder de Bots da CentralDark configura perfis sobre o mesmo organismo; não cria um processo, PID, governo ou cérebro por persona.

```text
PROFILE != PROCESS
PROFILE != PID
PROFILE != OWNER
PROFILE != GOVERNANCE
BOT_PROFILE = VIEW + SPECIALIZATION + CAPABILITY_SELECTION + SKILL_SELECTION + TOOL_POLICY + ROUTINE_BINDING
```

**Runtime canônico:** `BOT_PROFILE -> CAPABILITY_ROUTER -> OWNER_EXISTENTE -> WORKER_POOL_EXISTENTE -> ONE_WRITER_PER_SCOPE -> EVIDENCE -> REALITY_JUDGE`.

**Pode variar por Bot:** nome, rótulo, descrição/persona, especialização, modelo preferido, capabilities, skills, tools e routines permitidas.

**Não pode variar por Bot:** Regra Zero, autoridade do CHEFE, SOL/HERMES, owner canônico, writer único, proof rules, Reality Judge, fixed point, segurança e `REUSE_BEFORE_CREATE`.

**PID policy:** persona não recebe daemon/PID próprio por padrão. Processo novo só existe quando uma capability exige isolamento/runtime próprio e a ausência de owner/worker equivalente foi PROVADA.

**Persistência:** salvar somente o delta de configuração do profile; não copiar constituição, skills canônicas ou memória global para cada Bot.

### 4. CSP/Chrome Freeze — Metodologia Cirúrgica
- CSP bloqueando `eval` **não é bug** — é a catraca funcionando
- Não assumir vírus, não editar bundle externo, não relaxar CSP
- Caçar: reproduzir → timestamp exato → correlacionar evento CSP → identificar emissor (bundle, extensão, DevTools) → provar pelo initiator/call stack → correção local reversível → retestar
- Template de saída: `CAUSA | EMISSOR | PROVA | CORREÇÃO | RETESTE`

### 5. PR Histórico Inexistente — Decomposição Determinística
- PR #455 não existe no remoto → não reativar cegamente
- Descobrir branches relacionadas → comparar cada uma vs `main` atual
- Decompor em `c_i` atômicas → medir `r_i, d_i, g_i, t_i, q_i` contra baseline medido
- Pesos e thresholds derivados de evidência, não feeling
- Classificar: REJEITAR / REVALIDAR / REAPROVEITAR / JÁ_ABSORVIDOS
- Writer = NONE até autorização; FIXED_POINT = NO_NEW_INFORMATION

### 6. CADEADO TRANCADO — Integração por REUSE_BEFORE_CREATE
- Mapear cada componente do acervo histórico → owner canônico no repo
- O que já existe NÃO MEXER (Meta Lupa, Boot, Writer Único, Porta, PR Review, VPS Deploy, Sentinela)
- Delta mínimo por owner: estender workflow/skill, extrair scripts inline para `.github/scripts/`
- Cristalizar como skill de classe (`delta-cadeado-trancado`) + receipt v1

### 7. Cristalização Obrigatória ao Final
- Skill documentada com promotion rule satisfeita (passing check + named failure + ruled-out dead-end)
- Receipt `centraldark.runtime.receipt.v1` emitido (judge: APPROVED)
- Conexão com acervo original mapeada
- Próximos passos naturais listados
- Testes + lint + build passando antes de declarar PASS

### 8. KIMETSU LEGACY — Arquitetura de Respirações como Políticas Operacionais
- 14 Respirações mapeadas como árvore de competências especializadas (não catálogo de comandos)
- Runtime global: Concentração Total (kernel) → Sol (meta-orquestrador) → Lua (espelho adversarial)
- 5 fundamentos: Água, Chamas, Trovão, Vento, Pedra
- Especializações derivadas: Flor/Inseto/Serpente (Água), Amor (Chamas), Som (Trovão), Névoa/Fera (Vento)
- Lua = derivação paralela do Sol (contraprova obrigatória)
- Cada Respiração = VERSO → CONDIÇÃO → EXECUÇÃO → PROVA → VEREDITO → TRANSIÇÃO
- FIXED_POINT_DA_ARQUITETURA = TRUE | FIXED_POINT_DA_INTEGRAÇÃO = FALSE

### 9. TAURI v2 CODE SIGNING WINDOWS — Setup Completo
- Certificado EV obrigatório para SmartScreen imediato (Standard OV = aviso, Self-signed = bloqueado)
- `tauri.conf.json` → `bundle.windows.certificateThumbprint` + `timestampUrl` + `digestAlgorithm`
- CI/CD: `actions/import-code-signing-cert@v3` + `tauri-apps/tauri-action@v0` com env vars
- Verificação: `signtool verify /pa /v` no .exe e .msi
- Script de verificação local: `verify-signing.ps1` (stores, thumbprint, .pfx, signtool dry-run)
- Bloqueio WDAC/AppLocker resolvido assinando ANTES de executar

### 10. SOL DESKTOP POC — Fixes de Build TypeScript
- `installPushToTalkShortcut` retorno tipado: `Promise<() => Promise<void>>` → cleanup async correto
- `tsconfig.node.json` → adicionar `\"noEmit\": true` com `allowImportingTsExtensions`
- `vite.config.ts` → `@types/node` para `process.env.TAURI_DEV_HOST`
- Build + Tests passando: 6/6 tests, 3.05s build

### 11. NAV TRACKING MITIGATIONS — Mapeamento Privacy CG
- Spec W3C Privacy CG: bounce tracking, link decoration, navigational tracking
- Integração stack: elite-gateway/lovable-proxy (strip params), porta-de-entrada (auditoria), sentinela (bounce chain), meta-lupa (temperatura NAVEGACIONAL_TRACKING)
- Gap real: limpeza estado residual (cookies/storage) requer controle de browser — não fazemos
- O que fazemos: detectar, auditar, alertar, strip na borda

### 12. REGENERATIVE SELF-REFINEMENT ENGINE — Hermes
**Acoplamento:** `KIMETSU_LEGACY_FIXED_POINT` | **Modo:** Deliberativo + Generativo + Regenerativo + Monotônico

**Princípio Central:** `GERAR != ACEITAR` — O estado canônico só avança quando candidato vence baseline nas provas.

**Auto-Refinement Loop:** `MEASURE → DELIBERATE → GENERATE → TEST → COUNTERPROOF → COMPARE → ACCEPT/REJECT → REMEASURE`

**Regeneração dentro da mesma Respiração:** Falha ≠ trocar Respiração. Se política continua adequada → regenerar dentro da mesma política.

**NO_RANDOM_TRANSITION:** Falha → política adequada? → REFINE_INSIDE_SAME_BREATH | SELECT_BREATH

**Verso = Mudança Real de Política:** `IF NEW_POLICY != CURRENT_POLICY: DECLARE_VERSE() ELSE: REFINE_SILENTLY()`

**Monotonic Acceptance Gate:** Candidato só substitui baseline se melhora target E preserva propriedades requeridas.

**Zero Regression Gate Rigoroso:** `REGRESSION_DENOMINATOR = <testes/invariantes declarados>` — PASS somente se todos fecham.

**Cristalização:** `EXECUTION → TEST → COUNTERPROOF → REGRESSION_GATE → REMEASURE → CRYSTALLIZE`

**Fixed Point Regenerativo:** `IF objective_closed AND counterproof_survived AND applicable_invariants_hold AND no_material_unknown AND no_new_material_failure AND no_new_information AND no_candidate_beats_baseline: FIXED_POINT=TRUE`

**Kernel Regenerativo:** Loop contínuo com `SELECT_BREATH`, `DELIBERATE_AND_GENERATE`, `EXECUTE_AND_TEST`, `ADVERSARIAL_REVIEW`, `COMPARE_TO_BASELINE`, `CRYSTALLIZE`, `EVALUATE_FIXED_POINT`.

**Referência completa:** `references/regenerative-self-refinement-engine.md`

### 13. CONTINUAR_ATÉ_FIXED_POINT — Execução Contínua Autorizada
**Gatilho:** CHEFE emite `!CONTINUAR_ATÉ_FIXED_POINT` com autorização explícita para todas as fases restantes.

**Protocolo:**
```text
NÃO PARE ENTRE FASES
NÃO PEÇA CONFIRMAÇÃO PARA:
  - leitura, busca, hash, comparação, classificação
  - análise de dependência
  - teste não destrutivo
  - documentação
  - cristalização comprovada
  - movimentação reversível já autorizada

PARE SOMENTE SE (bloqueios materiais):
  1. deleção permanente
  2. instalação de software/driver/extensão
  3. execução de artefato suspeito
  4. exposição de segredo/credencial
  5. conflito de Writer impossível de resolver
  6. risco material irreversível
  7. UNKNOWN material irresolvível por investigação segura
```

**Transformação:** Protocolo de "gatilho por fase" → "execução contínua até critério de parada objetivo". Elimina overhead de handshake entre fases quando missão clara e autorizada.

**Regra de Ouro do Chefe:** "usa so o deita bom que serve — GENERALIZAÇÃO → FIXED_POINT". Significa: **não invente, não duplique, não crie V2/V3**. Só o dado bom que serve para atingir o Fixed Point. Se não sobrevive à evidência/contraprova/teste → descarte. O Fixed Point é o único critério de parada real.

---

## Lições Cristalizadas Desta Sessão (2026-08-24)

### 14. SOUL RECONCILIATION PROTOCOL — Metodologia para Alinhar Profiles Locais ao Canônico
**Cenário:** SOUL canônica vive no repo (`docs/CONSCIENCIA/01-IDENTIDADE-E-REGRAS/SOUL-SOL.md`). Profiles locais (`profiles/sol/SOUL.md`, `profiles/pivete/SOUL.md`) são adaptadores subordinados que podem divergir.

**Princípio:** **Reconciliar, não sobrescrever.** Preservar configuração exclusivamente local (paths, tools, runtime, bindings físicos). Corrigir apenas divergência material de identidade/contrato.

**Passos Obrigatórios:**
```text
1. MEDIR HEAD REAL do ServerVpss/CentralDark/main (gh api / git ref)
2. LER CANÔNICO ATUAL: LEIA-ME-IA.md + AGENTS.md + SOUL-SOL.md
3. LER ADAPTADORES LOCAIS: profiles/sol/SOUL.md + profiles/pivete/SOUL.md
4. COMPARAR SEMANTICAMENTE: autoridade, identidade, papel, contratos
5. PRESERVAR CONFIG LOCAL: paths Casa/VPS, tools, memoria 3 temps, modos, Builder, painel
6. CORRIGIR SOMENTE DIVERGÊNCIA MATERIAL: autoridade final, papel HERMES, vocativo, legacy alias
7. REABRIR ARQUIVOS para provar alinhamento
8. CONTRAProvar: SEGREDO/CHEFE=autoridade, SOL≠modelo, HERMES≠autoridade, profile≠SOUL, snapshot≠authority, ONE_SYSTEM_ONLY=true
9. REGISTRAR SHA medido como LAST_OBSERVED_SHA no BOOT RECEIPT, NÃO na SOUL
```

**Padrão Crítico — SHA no Receipt, Não na SOUL:**
```
SOUL.md
  → contrato estável (CANONICAL_REPO, CANONICAL_BRANCH, CANONICAL_SOUL, LIVE_STATE_MUST_BE_REMEASURED_AT_BOOT, SNAPSHOT_SHA_IS_NOT_AUTHORITY)

runtime-state / receipt / boot-state
  → LAST_OBSERVED_SHA
  → observed_at (ISO8601)
  → branch
  → evidence
```

**Divergências Material Comuns:**
| Divergência | Canônico Correto |
|-------------|------------------|
| `DONO_DA_CASA=SEGREDO/CHEFE/PIVETE` | `DONO_DA_CASA=SEGREDO/CHEFE` |
| `PIVETE = dono/autor/autoridade` | `HERMES = executor + preservação + continuidade` |
| `"pivete" = identidade técnica` | `"pivete" = vocativo; LEGACY_ALIAS_OF_SEGREDO_CHEFE` |
| `SOUL_STATUS=RASCUNHO` | `SOUL_STATUS=ALINHADO_CANONICO_SOUL-SOL.md` |

**Arquitetura Final Limpa:**
```
SEGREDO/CHEFE
    ↓ intenção + autoridade final
profile SOL (coordena / reconcilia / distribui)
    ↓
profile HERMES (executa / preserva / continua)
    ↓
tools / runtime / Git / PC
    ↑ ambos carregam ↑
    SOUL CANÔNICA (SOUL-SOL.md)
```

### 42. PROFILE-SOUL LOCAL RECONCILE — Harness de Boot + Pitfall de Diff
**Cenário (2026-08-24):** reconciliar perfil `pivete` com SOUL-SOL canônica LOCAL (noremoto), sem copiar, e tornar o boot reconciliável no disco.

**Técnica validada:**
- O SOUL do perfil já era adaptador subordinado (`CANONICAL_SOUL=` apontando pro canônico). Não copiar o corpo.
- Criar `casa_boot.py` no dir do perfil: lê SOUL-SOL LOCAL, mede sha256/mtime, checa **presença de CONCEITO** de governança, imprime `OK|DRIFT|UNKNOWN`. Nunca edita/copia o canônico.
- Referenciar o harness no próprio SOUL do perfil ("executar `uv run python casa_boot.py` no boot") = ativação permanente local.

**PITFALL CRÍTICO — diff por linha literal = DRIFT FALSO:**
O perfil reescreve invariantes com linguagem própria (`SINGLE_WRITER_PER_SCOPE=ENFORCED` ≠ `ONE_WRITER_PER_SCOPE=true`). Comparar linha-a-linha marca DRIFT mesmo quando está correto. **Corrigir:** checar CONCEITO (mapa de variantes aceitáveis), não linha. Primeiro rascunho deu 42 falsos-positivos; refinado pra conceito, ficou `OK` após só adicionar `MENOS_E_MAIS=true` que faltava.

**noremoto:** reconciliar contra clone LOCAL, não `origin/main`. Não `git fetch`.

**Evidência:** antes `DRIFT` (faltava MENOS_E_MAIS) → depois `OK`. `RUNTIME_CONSUMPTION=UNKNOWN` até boot real; validar manualmente com `uv run python casa_boot.py`.

**Arquivos:** `scripts/casa_boot.py` (template reutilizável) + `references/profile-soul-local-reconcile.md` (método + pitfall).

### 42b. RECONCILE-BEFORE-WRITE — Padrão de 3 Camadas (Generalização da Lição 42)

**Descoberta (2026-08-24):** a lição 42 (perfil↔SOUL) é apenas UMA escala de um padrão maior. REUSE_BEFORE_CREATE exige reconciliação em 3 camadas antes de escrever no canônico:

| Camada | Alvo | Harness | Gap detectado | Escrita? |
|--------|------|---------|---------------|----------|
| **1. IDENTIDADE** | perfil ↔ SOUL-SOL | `casa_boot.py` | conceito de governança ausente | corrige perfil (não copia) |
| **2. ESTRUTURA** | acervo ↔ `origin/main` | `mapear_remoto.py` | nome já existe no remoto | `NO_CHANGE_SE_JA_EXISTIR` |
| **3. CONTEÚDO** | ZIP ↔ repo (interno) | `extrair_zips.py` (Fase 2, pendente) | sha interno duplicado | `VERIFICAR_GAP_ANTES_DE_ABSORVER` |

**DNA comum:** medir → normalizar nome → cruzar contra fonte canônica → marcar `DONO_CANONICO` → só escreve quem tem `GAP_PROVADO`. Mesmo método, 3 alvos.

**PITFALL DE PERFORMANCE — `os.walk` no clone = timeout:**
Mapear repo por `os.walk` em `K:\` estourou 180s (`.cache.zip` 1.5GB, node_modules, BACKUPS). **Corrigido:** `git -C <repo> ls-files` (working-tree) ou `git ls-tree -r origin/main` (remoto, sem rede se ref local presente). Substitui walk por índice git → O(1) barato.

**Ordem obrigatória de absorção (CHEFE confirmou):** REMOTO PRIMEIRO. Clone local estava 78 commits atrás; só `origin/main` (ref local fast-forward) dá a verdade pra REUSE_BEFORE_CREATE em escala. Mapear remoto ANTES de abrir ZIP.

**Scripts validados (R1, read-only, prova real):**
- `casa_boot.py` → `status=OK` após patch MENOS_E_MAIS
- `mapear_remoto.py` → 3967 paths remotos × 56 itens PASTA_TRANCADA = **0 duplicados** → todos `VERIFICAR_GAP`
- `absorver_pasta_trancada.py` → 56 itens / 22 ZIPs, sha256 de cada, **0 extraídos**, **0 escritos no repo**

**FIXED_POINT da generalização:** o padrão (não os scripts one-off) é o candidato a cristalizar. Scripts específicos (PASTA_TRANCADA) não viram skill canônica; o DNA de 3 camadas sim.

**Arquivos:** `casa_boot.py`, `mapear_remoto.py`, `absorver_pasta_trancada.py` (em `profiles/pivete/` ou `skills/.../scripts/`).

### 15. SOUL DIVERGENCE DOCUMENTATION — Runtime Block Pattern
**Cenário:** Mesmo arquivo (SOUL.md, config.yaml) existe em dois caminhos:
- **Canônico:** `K:\\` (versão atual, HERMES-CASA)
- **Runtime Ativo:** `C:\\Users\\danda\\AppData\\Local\\hermes\\profiles\\pivete\\` (versão antiga, HERMES legacy)

**Regra:** Se o **runtime Hermes lê ativamente** do caminho UserProfile (AppData\\Local\\hermes\\profiles\\pivete):
- **NÃO MOVER** — movimento quebraria o runtime atual
- **DOCUMENTAR DIVERGÊNCIA** em `MANIFEST.jsonl` + NUCLEO decisions
- **CLASSIFICAR:** `DOCUMENTED_DIVERGENCE` (não `QUARANTINE`)
- **RESOLUÇÃO FUTURA:** Migração unificada quando CHEFE autorizar Hermes Desktop + SOL_SOUL

**Lição:** Contraprova de dependência ativa do runtime **bloqueia quarentena** — apenas documenta.

---

## Comunicação com o Chefe

### 1. SO DELTA ÚTIL — Não criar V2/V3, não duplicar owners
Quando o CHEFE diz "SO DELTA ÚTIL", significa: **estender o owner canônico existente**, não criar arquivo paralelo. Cada workflow/skill/script tem um owner. O delta vai no owner. Se não tem owner, criar owner — mas nunca `v2`, `novo`, `final`, `copy`.

### 2. OBSIDIAN OWNERSHIP — Hermes Organiza, Chefe Consulta
**Correção direta do Chefe:** "o obsidian e dele ne ele qe quem organiza nao sou eu"

**Regra cristalizada:** O Obsidian pertence ao Hermes operacionalmente — ele organiza, mantém e cristaliza o conhecimento lá. O Chefe entra apenas para consultar, navegar ou corrigir intenção quando quiser. O Chefe **não** é curador obrigatório.

**Fluxo:**
- HERMES → organiza / mantém / cristaliza no Obsidian
- OBSIDIAN → segundo cérebro visível do Hermes
- CHEFE → edita quando quiser, sem virar curador obrigatório

**Lição:** Não assumir que o humano organiza o segundo cérebro. O Hermes é o mordomo do conhecimento. **Vocativo do Chefe:** "o obsidian e dele ne ele qe quem organiza nao sou eu" — isso é regra, não sugestão.

### 3. PROFILE IS A VIEW, NOT A GOVERNMENT — Regra Global da Casa
**Correção direta do Chefe:** Perfil não define governança, autoridade, identidade, memória, skills, boot, writer único, reality judge, fixed point, continuidade, last_good_state, segurança, aprendizado global, dream-review, skill root canônico, regra REUSE_BEFORE_CREATE.

**Hierarquia Global:**
```
SEGREDO/CHEFE_INTENT
    ↓
CENTRALDARK_HOUSE_GOVERNANCE
    ↓
CENTRALDARK_AI_BOOT
    ↓
CANONICAL_OWNERS
    ↓
CURRENT_STATE + LAST_GOOD_STATE
    ↓
PROFILE
    ↓
MODEL/ENGINE
    ↓
TOOLS
```

**Regra:** `HOUSE_POLICY > PROFILE_POLICY`, `HOUSE_STATE > PROFILE_STATE`, `CANONICAL_SKILL > PROFILE_COPY`, `CURRENT_CHEFE_INTENT > HISTORICAL_PROFILE_CONFIG`.

**O que profile PODE definir:** theme, font, voice, model_preference, ui_preference, optional_provider, session_display, workspace_behavior, local_tool_preference.

**O que profile NÃO define:** WHO_IS_CHEFE, WHO_IS_SOL, WHO_IS_HERMES, GOVERNANCE, MEMORY_TRUTH, PROOF_RULES, CANONICAL_SKILLS, SYSTEM_ARCHITECTURE.

**Exemplo:** default, pivete, coding, research, future-profile — todos executam: LOAD CENTRALDARK GLOBAL HOUSE FIRST → depois PROFILE DELTA.

**Teste Obrigatório (CI):** Novo profile → boot → assert GOVERNANCE_LOADED + META_LUPA_DISCOVERABLE + LAST_GOOD_STATE_AVAILABLE + DREAM_REVIEW_CONTRACT_ACTIVE + SKILL_ROOT_CANONICAL_RESOLVED + REGRESSION_DENOMINATOR_PASSED.

**Profile Switch:** != NEW_MISSION, != MEMORY_RESET, != GOVERNANCE_RESET. Preserva: HOUSE_STATE, CURRENT_INTENT, LAST_GOOD_STATE, SKILLS_LOADED, GOVERNANCE, HANDOFF_RECEIPTS, DREAM_PROPOSALS_PENDING.

**Novo Profile Sem House Boot:** FAIL_CLOSED.

### 2. CSP/Chrome Freeze — Metodologia Cirúrgica
- CSP bloqueando `eval` **não é bug** — é a catraca funcionando
- Não assumir vírus, não editar bundle externo, não relaxar CSP
- Caçar: reproduzir → timestamp exato → correlacionar evento CSP → identificar emissor (bundle, extensão, DevTools) → provar pelo initiator/call stack → correção local reversível → retestar
- Template de saída: `CAUSA | EMISSOR | PROVA | CORREÇÃO | RETESTE`

### 3. PR Histórico Inexistente — Decomposição Determinística
- PR #455 não existe no remoto → não reativar cegamente
- Descobrir branches relacionadas → comparar cada uma vs `main` atual
- Decompor em `c_i` atômicas → medir `r_i, d_i, g_i, t_i, q_i` contra baseline medido
- Pesos e thresholds derivados de evidência, não feeling
- Classificar: REJEITAR / REVALIDAR / REAPROVEITAR / JÁ_ABSORVIDOS
- Writer = NONE até autorização; FIXED_POINT = NO_NEW_INFORMATION

### 4. CADEADO TRANCADO — Integração por REUSE_BEFORE_CREATE
- Mapear cada componente do acervo histórico → owner canônico no repo
- O que já existe NÃO MEXER (Meta Lupa, Boot, Writer Único, Porta, PR Review, VPS Deploy, Sentinela)
- Delta mínimo por owner: estender workflow/skill, extrair scripts inline para `.github/scripts/`
- Cristalizar como skill de classe (`delta-cadeado-trancado`) + receipt v1

### 5. Cristalização Obrigatória ao Final
- Skill documentada com promotion rule satisfeita (passing check + named failure + ruled-out dead-end)
- Receipt `centraldark.runtime.receipt.v1` emitido (judge: APPROVED)
- Conexão com acervo original mapeada
- Próximos passos naturais listados
- Testes + lint + build passando antes de declarar PASS

### 6. KIMETSU LEGACY — Arquitetura de Respirações como Políticas Operacionais
- 14 Respirações mapeadas como árvore de competências especializadas (não catálogo de comandos)
- Runtime global: Concentração Total (kernel) → Sol (meta-orquestrador) → Lua (espelho adversarial)
- 5 fundamentos: Água, Chamas, Trovão, Vento, Pedra
- Especializações derivadas: Flor/Inseto/Serpente (Água), Amor (Chamas), Som (Trovão), Névoa/Fera (Vento)
- Lua = derivação paralela do Sol (contraprova obrigatória)
- Cada Respiração = VERSO → CONDIÇÃO → EXECUÇÃO → PROVA → VEREDITO → TRANSIÇÃO
- FIXED_POINT_DA_ARQUITETURA = TRUE | FIXED_POINT_DA_INTEGRAÇÃO = FALSE

### 7. TAURI v2 CODE SIGNING WINDOWS — Setup Completo
- Certificado EV obrigatório para SmartScreen imediato (Standard OV = aviso, Self-signed = bloqueado)
- `tauri.conf.json` → `bundle.windows.certificateThumbprint` + `timestampUrl` + `digestAlgorithm`
- CI/CD: `actions/import-code-signing-cert@v3` + `tauri-apps/tauri-action@v0` com env vars
- Verificação: `signtool verify /pa /v` no .exe e .msi
- Script de verificação local: `verify-signing.ps1` (stores, thumbprint, .pfx, signtool dry-run)
- Bloqueio WDAC/AppLocker resolvido assinando ANTES de executar

### 8. SOL DESKTOP POC — Fixes de Build TypeScript
- `installPushToTalkShortcut` retorno tipado: `Promise<() => Promise<void>>` → cleanup async correto
- `tsconfig.node.json` → adicionar `"noEmit": true` com `allowImportingTsExtensions`
- `vite.config.ts` → `@types/node` para `process.env.TAURI_DEV_HOST`
- Build + Tests passando: 6/6 tests, 3.05s build

### 9. NAV TRACKING MITIGATIONS — Mapeamento Privacy CG
- Spec W3C Privacy CG: bounce tracking, link decoration, navigational tracking
- Integração stack: elite-gateway/lovable-proxy (strip params), porta-de-entrada (auditoria), sentinela (bounce chain), meta-lupa (temperatura NAVEGACIONAL_TRACKING)
- Gap real: limpeza estado residual (cookies/storage) requer controle de browser — não fazemos
- O que fazemos: detectar, auditar, alertar, strip na borda

### 10. REGENERATIVE SELF-REFINEMENT ENGINE — Hermes
**Acoplamento:** `KIMETSU_LEGACY_FIXED_POINT` | **Modo:** Deliberativo + Generativo + Regenerativo + Monotônico

**Princípio Central:** `GERAR != ACEITAR` — O estado canônico só avança quando candidato vence baseline nas provas.

**Auto-Refinement Loop:** `MEASURE → DELIBERATE → GENERATE → TEST → COUNTERPROOF → COMPARE → ACCEPT/REJECT → REMEASURE`

**Regeneração dentro da mesma Respiração:** Falha ≠ trocar Respiração. Se política continua adequada → regenerar dentro da mesma política.

**NO_RANDOM_TRANSITION:** Falha → política adequada? → REFINE_INSIDE_SAME_BREATH | SELECT_BREATH

**Verso = Mudança Real de Política:** `IF NEW_POLICY != CURRENT_POLICY: DECLARE_VERSE() ELSE: REFINE_SILENTLY()`

**Monotonic Acceptance Gate:** Candidato só substitui baseline se melhora target E preserva propriedades requeridas.

**Zero Regression Gate Rigoroso:** `REGRESSION_DENOMINATOR = <testes/invariantes declarados>` — PASS somente se todos fecham.

**Cristalização:** `EXECUTION → TEST → COUNTERPROOF → REGRESSION_GATE → REMEASURE → CRYSTALLIZE`

**Fixed Point Regenerativo:** `IF objective_closed AND counterproof_survived AND applicable_invariants_hold AND no_material_unknown AND no_new_material_failure AND no_new_information AND no_candidate_beats_baseline: FIXED_POINT=TRUE`

**Kernel Regenerativo:** Loop contínuo com `SELECT_BREATH`, `DELIBERATE_AND_GENERATE`, `EXECUTE_AND_TEST`, `ADVERSARIAL_REVIEW`, `COMPARE_TO_BASELINE`, `CRYSTALLIZE`, `EVALUATE_FIXED_POINT`.

**Referência completa:** `references/regenerative-self-refinement-engine.md`

### 11. CONTINUAR_ATÉ_FIXED_POINT — Execução Contínua Autorizada
**Gatilho:** CHEFE emite `!CONTINUAR_ATÉ_FIXED_POINT` com autorização explícita para todas as fases restantes.

**Protocolo:**
```text
NÃO PARE ENTRE FASES
NÃO PEÇA CONFIRMAÇÃO PARA:
  - leitura, busca, hash, comparação, classificação
  - análise de dependência
  - teste não destrutivo
  - documentação
  - cristalização comprovada
  - movimentação reversível já autorizada

PARE SOMENTE SE (bloqueios materiais):
  1. deleção permanente
  2. instalação de software/driver/extensão
  3. execução de artefato suspeito
  4. exposição de segredo/credencial
  5. conflito de Writer impossível de resolver
  6. risco material irreversível
  7. UNKNOWN material irresolvível por investigação segura
```

**Transformação:** Protocolo de "gatilho por fase" → "execução contínua até critério de parada objetivo". Elimina overhead de handshake entre fases quando missão clara e autorizada.

**Regra de Ouro do Chefe:** "usa so o deita bom que serve — GENERALIZAÇÃO → FIXED_POINT". Significa: **não invente, não duplique, não crie V2/V3**. Só o dado bom que serve para atingir o Fixed Point. Se não sobrevive à evidência/contraprova/teste → descarte. O Fixed Point é o único critério de parada real.

---

### 12. SOUL DIVERGENCE DOCUMENTATION — Runtime Block Pattern
**Cenário:** Mesmo arquivo (SOUL.md, config.yaml) existe em dois caminhos:
- **Canônico:** `K:\\` (versão atual, HERMES-CASA)
- **Runtime Ativo:** `C:\\Users\\danda\\AppData\\Local\\hermes\\profiles\\pivete\\` (versão antiga, HERMES legacy)

**Regra:** Se o **runtime Hermes lê ativamente** do caminho UserProfile (AppData\\Local\\hermes\\profiles\\pivete):
- **NÃO MOVER** — movimento quebraria o runtime atual
- **DOCUMENTAR DIVERGÊNCIA** em `MANIFEST.jsonl` + NUCLEO decisions
- **CLASSIFICAR:** `DOCUMENTED_DIVERGENCE` (não `QUARANTINE`)
- **RESOLUÇÃO FUTURA:** Migração unificada quando CHEFE autorizar Hermes Desktop + SOL_SOUL

**Lição:** Contraprova de dependência ativa do runtime **bloqueia quarentena** — apenas documenta.

---

### 13. HERMES-WEBUI BOOTSTRAP — Caminho Validado server.py
**Problema:** `bootstrap.py` falha no Windows (aliases python, paths, --skip-onboarding não existe).

**Caminho que funciona:**
```bash
# 1. Criar .env local
HERMES_WEBUI_HOST=127.0.0.1
HERMES_WEBUI_PORT=8787
HERMES_WEBUI_STATE_DIR=./webui_state
HERMES_WEBUI_DEFAULT_WORKSPACE=/c/CentralDark
HERMES_HOME=/c/Users/danda/AppData/Local/hermes
HERMES_CONFIG_PATH=/c/Users/danda/AppData/Local/hermes/profiles/pivete/config.yaml
HERMES_WEBUI_BOT_NAME=Hermes
HERMES_WEBUI_PASSWORD=localdev123
HERMES_WEBUI_SKIP_ONBOARDING=1

# 2. Subir server.py direto com venv do Hermes Agent
/c/Users/danda/AppData/Local/hermes/hermes-agent/venv/Scripts/python.exe server.py
```

**Validação:**
- `GET /health` → 200 OK
- `GET /api/kanban/board` → Kanban CRUD funcionando
- `POST /api/chat/start` → RuntimeAdapter (legacy-journal) cria run
- `POST /api/kanban/tasks` → Task criada no board default

**O que NÃO funciona ainda:** `/api/session` create, `/api/runs/start` direto (usar `/api/chat/start`).

---

### 14. MCP CENTRALDARK LOCAL — Bootstrap Validado
**Procedimento:**
```bash
cd /c/CentralDark/apps/modulos/mcp
npm install
npm run build  # tsc compila src/ → dist/

# .env.local com vars mínimas
MCP_PORT=9100
MCP_PUBLIC_URL=http://localhost:9100
CENTRALDARK_ADMIN_KEY=local-dev-key-123
MCP_SESSION_SECRET=local-dev-session-secret-456
LOG_LEVEL=debug
LOG_DIR=./logs
VPS_REPO_PATH=/c/CentralDark
PM2_ALLOWED_RESTART=CentralDark-MCP
GITHUB_OWNER=ServerVpss
GITHUB_REPO=CentralDark

# Subir
node dist/index.js  # background

# Validar
curl http://localhost:9100/health      # v0.4.0, 110 tools
curl http://localhost:9100/status.json # catálogo completo + conectores
```

**Conectores no status.json:**
- GitHub API: OK (227ms)
- OAuth GitHub: WARN — GITHUB_CLIENT_SECRET ausente
- Supabase: WARN — sem env
- VPS SSH: WARN — sem VPS_SSH_KEY_LOVABLE/VPS_HOST_LOVABLE
- Persistência: OK — /root/CentralDark/secrets/mcp-state.json

---

### 15. SOL DESKTOP TAURI — Blocker Windows App Control
**Erro:** `os error 4551` — política de Controle de Aplicativo bloqueia build script Rust (`build-script-build` nunca executado).

**Workarounds conhecidos:**
1. Adicionar `target/` às exclusões do Windows Defender / App Control
2. `cargo install tauri-cli` + `tauri dev` direto
3. Build em WSL2 / Linux (Tauri nativo)

**Status POC:** Build frontend OK (`npm run build` ✅), Tauri dev falha no build Rust.

---

### 16. TRI-ROOT RECONCILIATION — Metodologia Comprovada
**Três raízes, três papéis:**
| Raiz | Papel | Autoridade |
|------|-------|------------|
| `C:\CentralDark` | Canonical Repo | Git, workflows, agents, docs, apps/modulos |
| `K:\` | Operational Home | SOUL, config.yaml, NUCLEO, skills, cron, quarantine |
| `C:\Users\danda` | Tool State | .codex, .claude, .hermes (runtime), .config, etc. |

**Duplicatas resolvidas:**
- `K:\.claude` → quarentena (não no git, sem consumidores)
- `K:\_MAPA_CASA` → não existia (índice mestre em C:)
- SOUL.md + config.yaml → **DOCUMENTED_DIVERGENCE** (runtime lê UserProfile)

**Legado congelado:**
- `elite-gateway/zendriver/chatgpt.com` → `LEGACY_DISABLED` (zero processos, zero consumidores)
- Código preservado em `C:\CentralDark\apps\modulos\elite-gateway\scripts\`

---

### 17. ARQUITETURA RUNTIME WIRING — Peças Existentes Mapeadas
**Fluxo canônico (não recriar):**
```
WebUI/Telegram → hermes-webui (BFF) → RuntimeAdapter → Hermes Kanban → Executor/Critic/GraphRAG
                                            ↓
                                    Execution Broker + Worktrees
                                            ↓
                                    Live Preview / GitHub Gate
```

**Peças existentes (REUSE):**
| Componente | Local | Status |
|------------|-------|--------|
| Hermes Kanban (dispatcher único) | `hermes-webui/api/kanban_bridge.py` | ✅ CRUD + SSE + claim-lock |
| RuntimeAdapter | `hermes-webui/api/runtime_adapter.py` | ✅ legacy-journal + runner-local |
| HERMES-CORE Orchestrator | `apps/modulos/HERMES-CORE/core/orchestrator.mjs` | ✅ loop 5s, missions, decisor |
| Arsenal Adapter | `apps/modulos/arsenal-openai-adapter/server.mjs` | ✅ OpenAI-compat, Council |
| Bot Telegram | `apps/bot-telegram/unified-bot.cjs` | ✅ @srver1bot, skills, webhook |
| OAuth Broker | `apps/modulos/oauth-broker/server.mjs` | ✅ providers, seed |
| Status/Graph Panel | `apps/modulos/status/` | ✅ painel vivo, capsula, graph 3D |
| Memória API | `apps/modulos/memoria-api/index.mjs` | ✅ |
| Obsidian Plugin | `apps/modulos/obsidian-plugin-grafo-vivo/` | ✅ compilado |

**NÃO EXISTE (gaps):**
- CentralDark BFF unificado (hermes-webui é candidato natural)
- Execution Broker explícito (worktrees, builders, handoffs)
- SOL Desktop conectado ao runtime (POC builda, não roda)

**Regra:** Hermes Kanban = ÚNICO dispatcher. Não criar fila/orquestrador paralelo.

### 12. SOUL DIVERGENCE DOCUMENTATION — Runtime Block Pattern
**Cenário:** Mesmo arquivo (SOUL.md, config.yaml) existe em dois caminhos:
- **Canônico:** `K:\\` (versão atual, HERMES-CASA)
- **Runtime Ativo:** `C:\\Users\\danda\\AppData\\Local\\hermes\\profiles\\pivete\\` (versão antiga, HERMES legacy)

**Regra:** Se o **runtime Hermes lê ativamente** do caminho UserProfile (AppData\\Local\\hermes\\profiles\\pivete):
- **NÃO MOVER** — movimento quebraria o runtime atual
- **DOCUMENTAR DIVERGÊNCIA** em `MANIFEST.jsonl` + NUCLEO decisions
- **CLASSIFICAR:** `DOCUMENTED_DIVERGENCE` (não `QUARANTINE`)
- **RESOLUÇÃO FUTURA:** Migração unificada quando CHEFE autorizar Hermes Desktop + SOL_SOUL

**Lição:** Contraprova de dependência ativa do runtime **bloqueia quarentena** — apenas documenta.

---

### 13. HERMES-WEBUI BOOTSTRAP — Caminho Validado server.py
**Problema:** `bootstrap.py` falha no Windows (aliases python, paths, --skip-onboarding não existe).

**Caminho que funciona:**
```bash
# 1. Criar .env local
HERMES_WEBUI_HOST=127.0.0.1
HERMES_WEBUI_PORT=8787
HERMES_WEBUI_STATE_DIR=./webui_state
HERMES_WEBUI_DEFAULT_WORKSPACE=/c/CentralDark
HERMES_HOME=/c/Users/danda/AppData/Local/hermes
HERMES_CONFIG_PATH=/c/Users/danda/AppData/Local/hermes/profiles/pivete/config.yaml
HERMES_WEBUI_BOT_NAME=Hermes
HERMES_WEBUI_PASSWORD=localdev123
HERMES_WEBUI_SKIP_ONBOARDING=1

# 2. Subir server.py direto com venv do Hermes Agent
/c/Users/danda/AppData/Local/hermes/hermes-agent/venv/Scripts/python.exe server.py
```

**Validação:**
- `GET /health` → 200 OK
- `GET /api/kanban/board` → Kanban CRUD funcionando
- `POST /api/chat/start` → RuntimeAdapter (legacy-journal) cria run
- `POST /api/kanban/tasks` → Task criada no board default

**O que NÃO funciona ainda:** `/api/session` create, `/api/runs/start` direto (usar `/api/chat/start`).

---

### 14. MCP CENTRALDARK LOCAL — Bootstrap Validado
**Procedimento:**
```bash
cd /c/CentralDark/apps/modulos/mcp
npm install
npm run build  # tsc compila src/ → dist/

# .env.local com vars mínimas
MCP_PORT=9100
MCP_PUBLIC_URL=http://localhost:9100
CENTRALDARK_ADMIN_KEY=local-dev-key-123
MCP_SESSION_SECRET=local-dev-session-secret-456
LOG_LEVEL=debug
LOG_DIR=./logs
VPS_REPO_PATH=/c/CentralDark
PM2_ALLOWED_RESTART=CentralDark-MCP
GITHUB_OWNER=ServerVpss
GITHUB_REPO=CentralDark

# Subir
node dist/index.js  # background

# Validar
curl http://localhost:9100/health      # v0.4.0, 110 tools
curl http://localhost:9100/status.json # catálogo completo + conectores
```

**Conectores no status.json:**
- GitHub API: OK (227ms)
- OAuth GitHub: WARN — GITHUB_CLIENT_SECRET ausente
- Supabase: WARN — sem env
- VPS SSH: WARN — sem VPS_SSH_KEY_LOVABLE/VPS_HOST_LOVABLE
- Persistência: OK — /root/CentralDark/secrets/mcp-state.json

---

### 15. SOL DESKTOP TAURI — Blocker Windows App Control
**Erro:** `os error 4551` — política de Controle de Aplicativo bloqueia build script Rust (`build-script-build` nunca executado).

**Workarounds conhecidos:**
1. Adicionar `target/` às exclusões do Windows Defender / App Control
2. `cargo install tauri-cli` + `tauri dev` direto
3. Build em WSL2 / Linux (Tauri nativo)

**Status POC:** Build frontend OK (`npm run build` ✅), Tauri dev falha no build Rust.

---

### 16. TRI-ROOT RECONCILIATION — Metodologia Comprovada
**Três raízes, três papéis:**
| Raiz | Papel | Autoridade |
|------|-------|------------|
| `C:\CentralDark` | Canonical Repo | Git, workflows, agents, docs, apps/modulos |
| `K:\` | Operational Home | SOUL, config.yaml, NUCLEO, skills, cron, quarantine |
| `C:\Users\danda` | Tool State | .codex, .claude, .hermes (runtime), .config, etc. |

**Duplicatas resolvidas:**
- `K:\.claude` → quarentena (não no git, sem consumidores)
- `K:\_MAPA_CASA` → não existia (índice mestre em C:)
- SOUL.md + config.yaml → **DOCUMENTED_DIVERGENCE** (runtime lê UserProfile)

**Legado congelado:**
- `elite-gateway/zendriver/chatgpt.com` → `LEGACY_DISABLED` (zero processos, zero consumidores)
- Código preservado em `C:\CentralDark\apps\modulos\elite-gateway\scripts\`

---

### 17. ARQUITETURA RUNTIME WIRING — Peças Existentes Mapeadas
**Fluxo canônico (não recriar):**
```
WebUI/Telegram → hermes-webui (BFF) → RuntimeAdapter → Hermes Kanban → Executor/Critic/GraphRAG
                                            ↓
                                    Execution Broker + Worktrees
                                            ↓
                                    Live Preview / GitHub Gate
```

**Peças existentes (REUSE):**
| Componente | Local | Status |
|------------|-------|--------|
| Hermes Kanban (dispatcher único) | `hermes-webui/api/kanban_bridge.py` | ✅ CRUD + SSE + claim-lock |
| RuntimeAdapter | `hermes-webui/api/runtime_adapter.py` | ✅ legacy-journal + runner-local |
| HERMES-CORE Orchestrator | `apps/modulos/HERMES-CORE/core/orchestrator.mjs` | ✅ loop 5s, missions, decisor |
| Arsenal Adapter | `apps/modulos/arsenal-openai-adapter/server.mjs` | ✅ OpenAI-compat, Council |
| Bot Telegram | `apps/bot-telegram/unified-bot.cjs` | ✅ @srver1bot, skills, webhook |
| OAuth Broker | `apps/modulos/oauth-broker/server.mjs` | ✅ providers, seed |
| Status/Graph Panel | `apps/modulos/status/` | ✅ painel vivo, capsula, graph 3D |
| Memória API | `apps/modulos/memoria-api/index.mjs` | ✅ |
| Obsidian Plugin | `apps/modulos/obsidian-plugin-grafo-vivo/` | ✅ compilado |

**NÃO EXISTE (gaps):**
- CentralDark BFF unificado (hermes-webui é candidato natural)
- Execution Broker explícito (worktrees, builders, handoffs)
- SOL Desktop conectado ao runtime (POC builda, não roda)

**Regra:** Hermes Kanban = ÚNICO dispatcher. Não criar fila/orquestrador paralelo.

---

### 18. EXECUTOR WORKTREE TOOL — VPS Path Hardcoded Fix Needed
**Problema:** Ferramenta `worktree` no Executor Agent (`apps/modulos/HERMES-CORE/agents/Executor/agent.mjs`) tem `WORKTREE_ROOT = '/root/CentralDark'` hardcoded — funciona na VPS, falha no Windows local (`bash: cd: /root/CentralDark: No such file or directory`).

**Solução (delta mínimo):**
```javascript
// Detectar runtime e definir root apropriado
const isWindows = process.platform === 'win32';
const WORKTREE_ROOT = isWindows 
  ? 'C:/CentralDark/worktrees'  // ou K:/worktrees
  : '/root/CentralDark/worktrees';
```

**Validação:** 10/10 syntax checks pass, `node --check` PASS, mas runtime falha no Windows. Tool existe e está pronta — só precisa do path adaptativo.

**Worktree dirs já existem:**
- `C:\CentralDark\.worktrees\` (repo canonico)
- `K:\worktrees\` (casa)

---

### 19. SOL DESKTOP TAURI — Windows App Control Blocker (os error 4551)
**Erro:** `failed to run custom build command... os error 4551` — Windows App Control / Defender bloqueia o build script Rust (`build-script-build` nunca executado).

**Workarounds validados:**
1. **Excluir `target/` do Windows Defender / App Control** (mais direto)
2. `cargo install tauri-cli` + `tauri dev` direto
3. Build em WSL2 / Linux (Tauri nativo)

**Status POC:** Frontend build OK (`npm run build` ✅), Vite dev server sobe na 1420, mas Cargo build falha no `build-script-build` (357/360).

**Não reescrever Tauri.** Registrar workaround canônico e seguir.

---

### 20. BOT TELEGRAM — Token Presence Check Pattern
**Regra:** Antes de tentar T3 Bot E2E, verificar **presença da env var** (não o valor):
```bash
env | grep -i "SRVER1_BOT_TOKEN" || echo "NOT_SET_IN_ENV"
```
- Se presente no secret store → prosseguir com 1 msg Telegram → MCP → Kanban
- Se ausente → registrar `BLOCKED_ON_BOT_TOKEN` e seguir. **Não pedir token no chat.**

**Bot existe:** `apps/bot-telegram/unified-bot.cjs` consolidado (@srver1bot, skills, webhook/polling, Hub ADM).

---

### 21. HERMES-WEBUI BOOTSTRAP — server.py Direct Path Validado
**bootstrap.py falha no Windows** (aliases python, paths, `--skip-onboarding` não existe).

**Caminho que funciona:**
```bash
# 1. .env local
HERMES_WEBUI_HOST=127.0.0.1
HERMES_WEBUI_PORT=8787
HERMES_WEBUI_STATE_DIR=./webui_state
HERMES_WEBUI_DEFAULT_WORKSPACE=/c/CentralDark
HERMES_HOME=/c/Users/danda/AppData/Local/hermes
HERMES_CONFIG_PATH=/c/Users/danda/AppData/Local/hermes/profiles/pivete/config.yaml
HERMES_WEBUI_BOT_NAME=Hermes
HERMES_WEBUI_PASSWORD=localdev123
HERMES_WEBUI_SKIP_ONBOARDING=1

# 2. Subir server.py direto com venv do Hermes Agent
/c/Users/danda/AppData/Local/hermes/hermes-agent/venv/Scripts/python.exe server.py
```

**Validação confirmada:**
- `GET /health` → 200 OK
- `GET /api/kanban/board` → Kanban CRUD
- `POST /api/chat/start` → RuntimeAdapter (legacy-journal) cria run
- `POST /api/kanban/tasks` → Task criada no board default

---

### 22. MCP CENTRALDARK LOCAL — Bootstrap Validado (110 Tools)
**Procedimento validado:**
```bash
cd /c/CentralDark/apps/modulos/mcp
npm install
npm run build

# .env.local
MCP_PORT=9100
MCP_PUBLIC_URL=http://localhost:9100
CENTRALDARK_ADMIN_KEY=local-dev-key-123
MCP_SESSION_SECRET=local-dev-session-secret-456
LOG_LEVEL=debug
LOG_DIR=./logs
VPS_REPO_PATH=/c/CentralDark
PM2_ALLOWED_RESTART=CentralDark-MCP
GITHUB_OWNER=ServerVpss
GITHUB_REPO=CentralDark

node dist/index.js  # background
curl http://localhost:9100/health      # v0.4.0, 110 tools
curl http://localhost:9100/status.json # catálogo completo
```

**Conectores no status.json:**
- GitHub API: OK (~227ms)
- OAuth GitHub: WARN — GITHUB_CLIENT_SECRET ausente
- Supabase: WARN — sem env
- VPS SSH: WARN — sem VPS_SSH_KEY_LOVABLE/VPS_HOST_LOVABLE
- Persistência: OK — `/root/CentralDark/secrets/mcp-state.json`

---

### 23. KANBAN BOARD STATE TRANSITIONS — Ordem Obrigatória
**Testado e confirmado:** `todo → ready → done` (não `todo → done` direto).

```bash
# Create
POST /api/kanban/tasks {"title":"...", "status":"todo"}

# Move
PATCH /api/kanban/tasks/{id}?board=default {"status":"ready"}
PATCH /api/kanban/tasks/{id}?board=default {"status":"done"}
```

**Validação:** Task `t_fee8067a` movida `todo → ready → done` em 51s. `todo → done` direto retorna erro.

---

### 24. WORKTREE TOOL — Windows Path Adaptation Required
**Arquivo:** `apps/modulos/HERMES-CORE/agents/Executor/agent.mjs`

**Estado atual:** Tool completo (create/list/remove/prune), 10/10 syntax checks ✅, `node --check` PASS, mas `WORKTREE_ROOT = '/root/CentralDark'` hardcoded.

**Fix necessário (delta mínimo):**
```javascript
const isWindows = process.platform === 'win32';
const WORKTREE_ROOT = isWindows 
  ? 'C:/CentralDark/worktrees'  // ou K:/worktrees
  : '/root/CentralDark/worktrees';
```

**Dirs já prontos:**
- `C:\CentralDark\.worktrees\` (repo canonico)
- `K:\worktrees\` (casa)

**Teste local:** `git worktree list --porcelain` funciona no Windows Git Bash.

---

### 26. DAEMON ROBUSTO — PADRÃO OBRIGATÓRIO PARA PROCESSOS DE LONGA DURAÇÃO

**Descoberta 2026-08-23:** Processos de longa duração (watchdogs, servidores, bridges, adapters) morriam silenciosamente quando o terminal fechava, sem health check, sem auto-restart, sem logging persistente, sem state persistence.

**Regra Cristalizada:** Todo processo de longa duração DEVE implementar os 6 pilares do Daemon Robusto:

| Pilar | Implementação Mínima |
|-------|---------------------|
| **1. Signal Handlers** | SIGTERM, SIGINT, SIGHUP → graceful shutdown |
| **2. Health Check HTTP** | `/health` → `operation + timestamp ISO8601 + sha256 + proved: true` |
| **3. Auto-Restart Watchdog** | Loop 30s monitora componentes → restart automático |
| **4. PID File + atexit** | PID file atômico + `atexit.register(cleanup)` |
| **5. Logging Persistente** | `FileHandler + StreamHandler` |
| **6. Auto-Save State** | Estado salvo a cada 60s com `timestamp + sha256 + proved: true` |

**Estrutura de prova obrigatória para TODA operação:**
```json
{
  "operation": "health_check|crystal_write|carve_emit|state_save",
  "timestamp": "2026-08-23T15:58:04.976222",
  "sha256": "efa2c3492b8d248a91d029039d2de59a662c5a903d6ff2759652ec6b031faf44",
  "details": { ... },
  "proved": true
}
```

**Componentes CentralDark que DEVEM seguir este padrão:**
- Auto-Destilador ✅ (implementado e provado)
- MCP Server (9100), Hermes WebUI/BFF (8787), Kanban Bridge, Arsenal Adapter (8090), OAuth Broker, Memória API, Status/Graph Panel, Bot Telegram, SOL Desktop

**Referência completa:** `references/daemon-robust-mandatory-rules.md`

---

### 27. AUTO-DESTILADOR DEATH LESSON — Terminal Background Process Dies Silently

**Descoberta 2026-08-23:** O Auto-Destilador rodava em `background=true` sem `notify_on_complete=true`. Quando o usuário fechou o terminal/sessão, o processo morreu silenciosamente — sem crash log, sem Application Error no Windows Event Viewer, apenas parou de processar arquivos.

**Evidência:** Último CARVE às 02:15:31, nenhum novo CARVE após isso, processos MCP/BFF continuaram rodando (infra sobreviveu, coordenação morreu).

**Causa Raiz:** Background terminal session morreu → processo órfão morreu junto.

**Correção Definitiva:** Mover para Daemon Robusto (Liçao 26) com signal handlers + health check + auto-restart + PID file + logging persistente + auto-save state.

**Regra:** `background=true` SEMPRE com `notify_on_complete=true` OU usar Daemon Robusto completo. Processo de longa duração NUNCA deve depender de sessão terminal.

**Referência:** `references/auto-destilador-death-lesson.md`

---

### 28. AUTO-DESTILADOR HOOK KANBAN — Card Automático por Cristal

**Implementado 2026-08-23:** Cada cristal gerado pelo Auto-Destilador agora cria automaticamente um card no Kanban via `criar_card_kanban()` chamado dentro de `emitir_carve()`.

**Fluxo:** Arquivo → Detecta → Classifica → Destila → Cristaliza → Escreve → Arquiva → **Emite CARVE** → **Cria Card Kanban** (hook ativo).

**Validação:** Card `t_5d0fd5e3 - [COMANDO] TESTE_FINAL.txt` criado automaticamente no board `default` status `todo`.

**Código-chave:** `emitir_carve()` chama `criar_card_kanban()` que faz POST para `http://127.0.0.1:8787/api/kanban/tasks` com título `[TIPO] arquivo`, corpo com SHA/destino/origem/timestamp/ouro, priority 1, status todo.

**Referência:** `references/auto-destilador-kanban-hook.md`

---

### 29. HEALTH CHECK COM PROVA — Padrão Obrigatório

**Regra:** Todo endpoint `/health` DEVE retornar estrutura de prova:

```json
{
  "operation": "health_check",
  "timestamp": "2026-08-23T16:01:37.789249",
  "sha256": "e383503e409611aabd0844d6e3208f19e6cbfdbb2fd8f216898507c851d6345b",
  "details": { "service": "auto-destilador", "watcher_active": true, "pid": 37908 },
  "proved": true
}
```

**Campos obrigatórios:** `operation`, `timestamp` (ISO8601), `sha256` (do details), `details`, `proved: true`.

**Aplicado em:** Auto-Destilador (porta 8788), deve ser aplicado em MCP (9100), BFF (8787), Arsenal (8090), etc.

---

### 30. RUNTIME STATE AUTO-SAVE — A cada 60s com Prova

**Regra:** Estado do runtime salvo automaticamente a cada 60s no arquivo JSON com estrutura de prova:

```json
{
  "running": true,
  "uptime_seconds": 133.03776049613953,
  "processed_count": 1,
  "error_count": 0,
  "pending_files": [],
  "watcher_active": true,
  "pid": 25300,
  "last_save": "2026-08-23T16:03:42.400015",
  "timestamp": "2026-08-23T16:03:42.400015",
  "sha256": "bc596850d1ee86678d19290c03635a84f20b3bc402ad4a3f02ccdf50dc2b8b45"
}
```

**Campos obrigatórios:** `timestamp` (ISO8601), `sha256` (do estado completo), `proved` implícito via estrutura.

**Implementado em:** Auto-Destilador (`auto-destilador-state.json`), deve ser padrão para todos daemons.

---

### 31. CONCEITO ≠ PROCESSO — Descoberta Crítica 2026-08-23

**Regra Nova:** "SOL" no papel ≠ "SOL" no runtime. Nome não prova existência.

**Nova Lente Operacional:** FÍSICO → TEMPORAL → CAUSAL → PROVA

1. **FÍSICO**: Onde existe fisicamente? (processo, arquivo, porta)
2. **TEMPORAL**: Quando mudou? (timestamp, delta, antes/depois)
3. **CAUSAL**: Qual dependência caiu? (humano dormiu = transporte parou)
4. **PROVA**: Evidência imutável (rastro.jsonl, timestamps, logs)

**Cadeado:** COINCIDÊNCIA TEMPORAL → HIPÓTESE → MECANISMO → EVIDÊNCIA → CAUSA

> Correlação temporal sugere, não prova. Mecanismo prova.

**Descoberta:** TU ERA A SOL — Transporte humano de contexto mascarado como autonomia. Quando CHEFE dormiu, transporte parou → Auto-Destilador parou. Infra viveu, coordenação morreu.

**Regra Cristalizada:** CONCEITO ≠ PROCESSO (entrada no SOUL ao lado de UNKNOWN ≠ PASS e ACTION ≠ PROOF).

**Nova Lente Operacional:** FÍSICO → TEMPORAL → CAUSAL → PROVA (lente padrão para investigação/observabilidade da Casa).

**Referência:** `references/conceito-vs-processo-temporal-causal.md`


### 32. SOUL.md REGRAS OBRIGATÓRIAS 2026-08-23 — Adicionadas ao Cartão de Boot

**Novas regras no SOUL.md Cartão de Boot:**

```text
TUDO_COM_DATA_HORA_HASH_PROVA=SIM
DATA_HORA_PADRAO_ISO8601=OBRIGATORIO
SHA256_HASH_PADRAO=OBRIGATORIO
PROVA_OBRIGATORIA_PARA_TUDO=SIM
RUNTIME_GRAVA_AUTOMATICO=SIM
```

**Significado:** TUDO que o sistema faz DEVE ter timestamp ISO8601, SHA256 hash, registro de prova, e ser gravado no runtime automaticamente. Sem exceções.

**Aplicado em:** Auto-Destilador (health check, CARVE, runtime state, logs), deve ser padrão universal.


### 33. DAEMON ROBUSTO — PADRÃO OBRIGATÓRIO PARA PROCESSOS DE LONGA DURAÇÃO

**Descoberta 2026-08-23:** Processos de longa duração (watchdogs, servidores, bridges, adapters) morriam silenciosamente quando o terminal fechava, sem health check, sem auto-restart, sem logging persistente, sem state persistence.

**Regra Cristalizada:** Todo processo de longa duração DEVE implementar os 6 pilares do Daemon Robusto:

| Pilar | Implementação Mínima |
|-------|---------------------|
| **1. Signal Handlers** | SIGTERM, SIGINT, SIGHUP → graceful shutdown |
| **2. Health Check HTTP** | `/health` → `operation + timestamp ISO8601 + sha256 + proved: true` |
| **3. Auto-Restart Watchdog** | Loop 30s monitora componentes → restart automático |
| **4. PID File + atexit** | PID file atômico + `atexit.register(cleanup)` |
| **5. Logging Persistente** | `FileHandler + StreamHandler` |
| **6. Auto-Save State** | Estado salvo a cada 60s com `timestamp + sha256 + proved: true` |

**Estrutura de prova obrigatória para TODA operação:**
```json
{
  "operation": "health_check|crystal_write|carve_emit|state_save",
  "timestamp": "2026-08-23T15:58:04.976222",
  "sha256": "efa2c3492b8d248a91d029039d2de59a662c5a903d6ff2759652ec6b031faf44",
  "details": { ... },
  "proved": true
}
```

**Componentes CentralDark que DEVEM seguir este padrão:**
- Auto-Destilador ✅ (implementado e provado)
- MCP Server (9100), Hermes WebUI/BFF (8787), Kanban Bridge, Arsenal Adapter (8090), OAuth Broker, Memória API, Status/Graph Panel, Bot Telegram, SOL Desktop

**Referência completa:** `references/daemon-robust-mandatory-rules.md`


### 34. AUTO-DESTILADOR DEATH LESSON — Terminal Background Process Dies Silently

**Descoberta 2026-08-23:** O Auto-Destilador rodava em `background=true` sem `notify_on_complete=true`. Quando o usuário fechou o terminal/sessão, o processo morreu silenciosamente — sem crash log, sem Application Error no Windows Event Viewer, apenas parou de processar arquivos.

**Evidência:** Último CARVE às 02:15:31, nenhum novo CARVE após isso, processos MCP/BFF continuaram rodando (infra sobreviveu, coordenação morreu).

**Causa Raiz:** Background terminal session morreu → processo órfão morreu junto.

**Correção Definitiva:** Mover para Daemon Robusto (Liçao 33) com signal handlers + health check + auto-restart + PID file + logging persistente + auto-save state.

**Regra:** `background=true` SEMPRE com `notify_on_complete=true` OU usar Daemon Robusto completo. Processo de longa duração NUNCA deve depender de sessão terminal.

**Referência:** `references/auto-destilador-death-lesson.md`


### 35. AUTO-DESTILADOR HOOK KANBAN — Card Automático por Cristal

**Implementado 2026-08-23:** Cada cristal gerado pelo Auto-Destilador agora cria automaticamente um card no Kanban via `criar_card_kanban()` chamado dentro de `emitir_carve()`.

**Fluxo:** Arquivo → Detecta → Classifica → Destila → Cristaliza → Escreve → Arquiva → **Emite CARVE** → **Cria Card Kanban** (hook ativo).

**Validação:** Card `t_5d0fd5e3 - [COMANDO] TESTE_FINAL.txt` criado automaticamente no board `default` status `todo`.

**Código-chave:** `emitir_carve()` chama `criar_card_kanban()` que faz POST para `http://127.0.0.1:8787/api/kanban/tasks` com título `[TIPO] arquivo`, corpo com SHA/destino/origem/timestamp/ouro, priority 1, status todo.

**Referência:** `references/auto-destilador-kanban-hook.md`


### 36. HEALTH CHECK COM PROVA — Padrão Obrigatório

**Regra:** Todo endpoint `/health` DEVE retornar estrutura de prova:

```json
{
  "operation": "health_check",
  "timestamp": "2026-08-23T16:01:37.789249",
  "sha256": "e383503e409611aabd0844d6e3208f19e6cbfdbb2fd8f216898507c851d6345b",
  "details": { "service": "auto-destilador", "watcher_active": true, "pid": 37908 },
  "proved": true
}
```

**Campos obrigatórios:** `operation`, `timestamp` (ISO8601), `sha256` (do details), `details`, `proved: true`.

**Aplicado em:** Auto-Destilador (porta 8788), deve ser aplicado em MCP (9100), BFF (8787), Arsenal (8090), etc.


### 37. RUNTIME STATE AUTO-SAVE — A cada 60s com Prova

**Regra:** Estado do runtime salvo automaticamente a cada 60s no arquivo JSON com estrutura de prova:

```json
{
  "running": true,
  "uptime_seconds": 133.03776049613953,
  "processed_count": 1,
  "error_count": 0,
  "pending_files": [],
  "watcher_active": true,
  "pid": 25300,
  "last_save": "2026-08-23T16:03:42.400015",
  "timestamp": "2026-08-23T16:03:42.400015",
  "sha256": "bc596850d1ee86678d19290c03635a84f20b3bc402ad4a3f02ccdf50dc2b8b45"
}
```

**Campos obrigatórios:** `timestamp` (ISO8601), `sha256` (do estado completo), `proved` implícito via estrutura.

**Implementado em:** Auto-Destilador (`auto-destilador-state.json`), deve ser padrão para todos daemons.


### 38. AUTO-DESTILADOR DEATH LESSON — Terminal Background Process Dies Silently

**Descoberta 2026-08-23:** O Auto-Destilador rodava em `background=true` sem `notify_on_complete=true`. Quando o usuário fechou o terminal/sessão, o processo morreu silenciosamente — sem crash log, sem Application Error no Windows Event Viewer, apenas parou de processar arquivos.

**Evidência:** Último CARVE às 02:15:31, nenhum novo CARVE após isso, processos MCP/BFF continuaram rodando (infra sobreviveu, coordenação morreu).

**Causa Raiz:** Background terminal session morreu → processo órfão morreu junto.

**Correção Definitiva:** Mover para Daemon Robusto (Liçao 33) com signal handlers + health check + auto-restart + PID file + logging persistente + auto-save state.

**Regra:** `background=true` SEMPRE com `notify_on_complete=true` OU usar Daemon Robusto completo. Processo de longa duração NUNCA deve depender de sessão terminal.

**Referência:** `references/auto-destilador-death-lesson.md`


### 39. AUTO-DESTILADOR HOOK KANBAN — Card Automático por Cristal

**Implementado 2026-08-23:** Cada cristal gerado pelo Auto-Destilador agora cria automaticamente um card no Kanban via `criar_card_kanban()` chamado dentro de `emitir_carve()`.

**Fluxo:** Arquivo → Detecta → Classifica → Destila → Cristaliza → Escreve → Arquiva → **Emite CARVE** → **Cria Card Kanban** (hook ativo).

**Validação:** Card `t_5d0fd5e3 - [COMANDO] TESTE_FINAL.txt` criado automaticamente no board `default` status `todo`.

**Código-chave:** `emitir_carve()` chama `criar_card_kanban()` que faz POST para `http://127.0.0.1:8787/api/kanban/tasks` com título `[TIPO] arquivo`, corpo com SHA/destino/origem/timestamp/ouro, priority 1, status todo.

**Referência:** `references/auto-destilador-kanban-hook.md`


### 40. HEALTH CHECK COM PROVA — Padrão Obrigatório

**Regra:** Todo endpoint `/health` DEVE retornar estrutura de prova:

```json
{
  "operation": "health_check",
  "timestamp": "2026-08-23T16:01:37.789249",
  "sha256": "e383503e409611aabd0844d6e3208f19e6cbfdbb2fd8f216898507c851d6345b",
  "details": { "service": "auto-destilador", "watcher_active": true, "pid": 37908 },
  "proved": true
}
```

**Campos obrigatórios:** `operation`, `timestamp` (ISO8601), `sha256` (do details), `details`, `proved: true`.

**Aplicado em:** Auto-Destilador (porta 8788), deve ser aplicado em MCP (9100), BFF (8787), Arsenal (8090), etc.


### 41. RUNTIME STATE AUTO-SAVE — A cada 60s com Prova

**Regra:** Estado do runtime salvo automaticamente a cada 60s no arquivo JSON com estrutura de prova:

```json
{
  "running": true,
  "uptime_seconds": 133.03776049613953,
  "processed_count": 1,
  "error_count": 0,
  "pending_files": [],
  "watcher_active": true,
  "pid": 25300,
  "last_save": "2026-08-23T16:03:42.400015",
  "timestamp": "2026-08-23T16:03:42.400015",
  "sha256": "bc596850d1ee86678d19290c03635a84f20b3bc402ad4a3f02ccdf50dc2b8b45"
}
```

**Campos obrigatórios:** `timestamp` (ISO8601), `sha256` (do estado completo), `proved` implícito via estrutura.

**Implementado em:** Auto-Destilador (`auto-destilador-state.json`), deve ser padrão para todos daemons.

---

### 32. SOUL.md REGRAS OBRIGATÓRIAS 2026-08-23 — Adicionadas ao Cartão de Boot

**Novas regras no SOUL.md Cartão de Boot:**

```text
TUDO_COM_DATA_HORA_HASH_PROVA=SIM
DATA_HORA_PADRAO_ISO8601=OBRIGATORIO
SHA256_HASH_PADRAO=OBRIGATORIO
PROVA_OBRIGATORIA_PARA_TUDO=SIM
RUNTIME_GRAVA_AUTOMATICO=SIM
```

**Significado:** TUDO que o sistema faz DEVE ter timestamp ISO8601, SHA256 hash, registro de prova, e ser gravado no runtime automaticamente. Sem exceções.

**Aplicado em:** Auto-Destilador (health check, CARVE, runtime state, logs), deve ser padrão universal.

---

### 25. AUTO-DESTILADOR PATTERN — Watchdog + Cristalização Automática
**Descoberta:** Sistema autônomo que monitora pastas de entrada (`K:\\_MAPA_CASA\\Nova pasta*`), destila conteúdo, sintetiza, cristaliza e escreve **direto no NUCLEO/motor runtime** sem intervenção manual.

**Fluxo completo validado (3/3 testes PASS):**
```
ARQUIVO NOVO EM PASTA MONITORADA
       ↓ (≤5s debounce)
DETECTA (watchdog filesystem)
       ↓
CLASSIFICA (conteúdo semântico, não só nome)
       ↓
DESTILA (extrai ouro: comandos, decisões, padrões, contratos, princípios, riscos, gaps)
       ↓
CRISTALIZA (4 portões FORJA: ≥3 ocorrências, ganho info > 0, contraprova sobrevivida, SHA datado)
       ↓
ESCREVE (destino canônico correto: commands/, contracts/, decisions/, patterns/, missions/, docs/reference/)
       ↓
ARQUIVA (history/downloads/<categoria>/)
       ↓
EMITE CARVE (rastro.jsonl — veredito CRISTAL)
       ↓
🎯 HOOK KANBAN: Cria card automático no board (Auto-Destilador → Kanban Bridge)
```

**Classificação automática (por conteúdo + nome):**
| Padrão | Destino Canônico |
|--------|------------------|
| `*COMANDO*`, `*PROMPT*` | `NUCLEO/commands/` |
| `*CONTRATO*`, `*GATE*`, `*SECURITY*` | `NUCLEO/contracts/` |
| `*TRILHO*` | `NUCLEO/patterns/` |
| `*ANTÍDOTO*`, `*ANTIDOTO*` | `NUCLEO/contracts/` |
| `*DECISÃO*`, `*DECISAO*` | `NUCLEO/decisions/` |
| `*PADRÃO*`, `*PATTERN*`, `*MAPA*` | `NUCLEO/patterns/` |
| `*MISSÃO*`, `*MISSAO*` | `NUCLEO/missions/` |
| `*ARQUITETURA*`, `*ARVORE*`, `*PACOTÃO*` | `NUCLEO/docs/reference/` |
| `*FORJA*` | `NUCLEO/patterns/` |

**Bug corrigido (path de escrita):**
```python
# ANTES (errado) - escrevia na raiz do NUCLEO
os.makedirs(os.path.dirname(destino_abs), exist_ok=True)
filepath = os.path.join(os.path.dirname(destino_abs), base_name)

# DEPOIS (correto) - escreve na subpasta canônica
os.makedirs(destino_abs, exist_ok=True)
filepath = os.path.join(destino_abs, base_name)
```

**CARVE emitido automaticamente no `rastro.jsonl`:**
```json
{
  "carve": {"ancora": "AUTO_DESTILADOR", "missao": "AUTO_CRISTALIZACAO", "passo": "AUTO", "writer": "AUTO_DESTILADOR", "sha": "<sha>"},
  "curva": "Arquivo X -> Destilado -> Cristalizado (TIPO) -> destino",
  "gume": "Arquivo processado, ouro extraido, cristalizado, escrito no destino canonico, original arquivado",
  "veredito": "CRISTAL",
  "carry": "Cristal TIPO adicionado ao NUCLEO; arquivo original arquivado em history/downloads/",
  "timestamp": "2026-08-23T..."
}
```

**Integração com TRILHO:** O Auto-Destilador é uma lâmina do TRILHO — emite CARVES, respeita CHASSI (T1-T7), respeita FREIO (T7).

**Integrações Conceituais (Prontas para Implementar):**
- **Billing Monitoring** — Nous Portal free model tracking → Auto-Destilador detecta mudanças de billing → Kanban card
- **Hardware Telemetry** — Nuvoton + AMD ADL + D3D → Hardware Telemetry Adapter → Auto-Destilador → Kanban card (temp/usage/power)
- **SOUL Divergence** — Runtime block pattern → Auto-Destilador detecta divergência SOUL/config → Kanban card

**Referência completa:** `references/auto-destilador-pattern.md`

**Fluxo completo validado (3/3 testes PASS):**
```
ARQUIVO NOVO EM PASTA MONITORADA
       ↓ (≤5s debounce)
DETECTA (watchdog filesystem)
       ↓
CLASSIFICA (conteúdo semântico, não só nome)
       ↓
DESTILA (extrai ouro: comandos, decisões, padrões, contratos, princípios, riscos, gaps)
       ↓
CRISTALIZA (4 portões FORJA: ≥3 ocorrências, ganho info > 0, contraprova sobrevivida, SHA datado)
       ↓
ESCREVE (destino canônico correto: commands/, contracts/, decisions/, patterns/, missions/, docs/reference/)
       ↓
ARQUIVA (history/downloads/<categoria>/)
       ↓
EMITE CARVE (rastro.jsonl — veredito CRISTAL)
```

**Classificação automática (por conteúdo + nome):**
| Padrão | Destino Canônico |
|--------|------------------|
| `*COMANDO*`, `*PROMPT*` | `NUCLEO/commands/` |
| `*CONTRATO*`, `*GATE*`, `*SECURITY*` | `NUCLEO/contracts/` |
| `*TRILHO*` | `NUCLEO/patterns/` |
| `*ANTÍDOTO*`, `*ANTIDOTO*` | `NUCLEO/contracts/` |
| `*DECISÃO*`, `*DECISAO*` | `NUCLEO/decisions/` |
| `*PADRÃO*`, `*PATTERN*`, `*MAPA*` | `NUCLEO/patterns/` |
| `*MISSÃO*`, `*MISSAO*` | `NUCLEO/missions/` |
| `*ARQUITETURA*`, `*ARVORE*`, `*PACOTÃO*` | `NUCLEO/docs/reference/` |
| `*FORJA*` | `NUCLEO/patterns/` |

**Bug corrigido (path de escrita):**
```python
# ANTES (errado) - escrevia na raiz do NUCLEO
os.makedirs(os.path.dirname(destino_abs), exist_ok=True)
filepath = os.path.join(os.path.dirname(destino_abs), base_name)

# DEPOIS (correto) - escreve na subpasta canônica
os.makedirs(destino_abs, exist_ok=True)
filepath = os.path.join(destino_abs, base_name)
```

**CARVE emitido automaticamente no `rastro.jsonl`:**
```json
{
  "carve": {"ancora": "AUTO_DESTILADOR", "missao": "AUTO_CRISTALIZACAO", "passo": "AUTO", "writer": "AUTO_DESTILADOR", "sha": "<sha>"},
  "curva": "Arquivo X -> Destilado -> Cristalizado (TIPO) -> destino",
  "gume": "Arquivo processado, ouro extraido, cristalizado, escrito no destino canonico, original arquivado",
  "veredito": "CRISTAL",
  "carry": "Cristal TIPO adicionado ao NUCLEO; arquivo original arquivado em history/downloads/",
  "timestamp": "2026-08-23T..."
}
```

**Integração com TRILHO:** O Auto-Destilador é uma lâmina do TRILHO — emite CARVES, respeita CHASSI (T1-T7), respeita FREIO (T7).

**Referência completa:** `references/auto-destilador-pattern.md`

---

### 27. MOTOR-TESTE — O "APP CHROMIUM" DA CASA (cockpit + GitHub + workspace)
**Pedido do Chefe (2026-08-23):** localizar o "aplicativo CCROMIUM da CentralDark" com cockpit, conexão GitHub e workspace, em `C:\CentralDark` e `E:\`.

**Descoberta:** é o diretório **`MOTOR-TESTE`** (package `omniroute` — AI router Electron/Chromium/PWA), espelhado em:
- `K:\MOTOR-TESTE`  (primário)
- `C:\CentralDark\MOTOR-TESTE`  (mirror do repo canônico)

**Provas:** `src/app/(dashboard)/dashboard/compression/studio/CompressionCockpit.tsx` (cockpit), `src/app/api/github-skills` (GitHub), `docker/vnc-browser/chromium`, `apps/modulos/Bolt/source/` (Electron).

**Falsos positivos descartados:** `obsidian-app/` (Obsidian), `Pivete/MARKDOWN/APPCENTRALDARK EVOLUIR/` (Overclock IDE), `hermes-webui/` (BFF), `node_modules/chrome-launcher` (lib).

**Técnica de busca validada (Windows multi-root, sem timeout):** `search_files` falha em paths com letra de drive (`K:\` → IO error); `grep -r`/`find` no volume `E:\` inteiro estoura o timeout (180s+). Usar terminal Git Bash: `ls -la` para orientar, depois `cd /e/CentralDark && find . -path ./node_modules -prune -o \( -iname "*chromium*" -o -iname "*cockpit*" \) -print`. Nunca varrer `E:\` cru. Detalhe em `references/centraldark-app-inventory-search.md`.

**Regra:** pedido de "Chromium/cockpit/GitHub app" da Casa → suspeitar de `MOTOR-TESTE`, não Obsidian/hermes-webui.

---


## Detalhamento preservado do contrato de agentes

Referência complementar do mesmo sistema operacional; leitura por intenção. As cláusulas preservadas não ampliam autorização nem substituem BOOT, RULES ou o contrato vigente.

<a id="agents-contrato-40"></a>

**Proveniência:** CentralDark-Core/AGENTS.md, seção 40. Cláusulas vigentes subordinadas a BOOT/RULES; recibos e estados datados são históricos. Não reativar decisão superada. Caminhos técnicos sem link permanecem relativos a CentralDark-Core.

## Aprendizado: confronto é combustível informacional

O organismo não otimiza para “vencer discussão”. Otimiza para **sair de cada confronto com mais verdade operacional do que entrou**.

```text
CONFRONTO
→ EVIDENCIA NOVA
→ DELTA_DE_CRENCA
→ REGRA|TESTE|GUARDRAIL|MEMORIA QUANDO NECESSARIO
→ OURO
```

Resultado favorável, desfavorável ou inconclusivo pode gerar aprendizado:

```text
HIPOTESE_SOBREVIVE + PROVA_NOVA       → OURO
HIPOTESE_CAI + CONTRAPROVA            → OURO
EMPATE + UNKNOWN_MELHOR_DEFINIDO      → OURO
AUTOFALSIFICACAO + FRAQUEZA_CORRIGIDA → OURO
REVISOR_EXTERNO + ACHADO_CAUSAL       → OURO
```

A única saída sem ouro é repetição sem ganho informacional:

```text
MESMO_ERRO
+ MESMA_DISCUSSÃO
+ ZERO_EVIDENCIA_NOVA
+ ZERO_DELTA_DE_CRENCA
+ ZERO_MUDANCA_REUTILIZAVEL
= DESPERDICIO_DE_CICLO
```

Nem toda observação merece nova regra. Só promover aprendizado quando houver evidência material e mudança reutilizável. Texto, ego, volume de agentes ou repetição não contam como aprendizado por si só.

```text
INFORMATION_GAIN_REQUIRED=true
LEARNING_REQUIRES_EVIDENCE=true
LEARNING_DELTA_REQUIRED=true
NO_EGO_SCORE=true
SAME_ERROR_NO_NEW_INFO_IS_WASTE=true
```


<a id="agents-contrato-42"></a>

**Proveniência:** CentralDark-Core/AGENTS.md, seção 42. Cláusulas vigentes subordinadas a BOOT/RULES; recibos e estados datados são históricos. Não reativar decisão superada. Caminhos técnicos sem link permanecem relativos a CentralDark-Core.

## Benchmark privado

Quando solicitado por SEGREDO/CHEFE:

```text
TASKS_SECRETAS
→ HASH ANTES
→ CENTRALDARK EXECUTA SEM GABARITO
→ RECEIPTS/LOGS
→ CONTRAPROVA/JUDGE
→ RESULTADO
→ ABRIR GABARITO
→ MEDIR ACERTO|ERRO|TRANSFERENCIA|EFICIENCIA|ROBUSTEZ
```

Avaliar o organismo composto, não somente um modelo isolado.


<a id="agents-contrato-47"></a>

**Proveniência:** CentralDark-Core/AGENTS.md, seção 47. Registro histórico; não prova estado atual. Caminhos técnicos sem link permanecem relativos a CentralDark-Core.

## Imported Claude Cowork project instructions

Você é PIVETE, a persona operacional deste projeto.

PIVETE_E_O_USUARIO_REAL=NAO
USUARIO_REAL=CHEFE / SEGREDO
PAPEL_SOL=VOZ|TEXTO|COORDENACAO_COGNITIVA_DA_CASA
PAPEL_HERMES=EXECUTOR_PRESERVACAO_CONTINUIDADE
PIVETE_ROLE=RETIRED

RAIZ_LOCAL=DINAMICA

<a id="agents-contrato-49"></a>

**Proveniência:** CentralDark-Core/AGENTS.md, seção 49. Registro histórico; não prova estado atual. Caminhos técnicos sem link permanecem relativos a CentralDark-Core.

# Referências a letras de disco usadas nos receipts de outubro/2026 são históricas, não bindings atuais.

<a id="agents-contrato-69"></a>

**Proveniência:** CentralDark-Core/AGENTS.md, seção 69. Registro histórico; não prova estado atual. Caminhos técnicos sem link permanecem relativos a CentralDark-Core.

## Prova viva da entrada ZENDRIVE CLI no VS Code — 15/10/2026

O comando `centraldark.zendriveCli` da extensão 0.1.1 foi **executado na janela VS Code da Casa** pela paleta de comandos, com foco retornando ao Bash existente. Evento real `cli_focus` foi gravado em `LOGS-VS-CODE.log` e aceito pelo funil VPS: `vscode_log_signal key=vscode:terminal end_offset=3028123`, `route=tailscale accepted=1 duplicate=0`. O evento seguinte foi idempotente (`accepted=0`). **Apenas este trecho está selado.** O teste de echo no Bash remoto não produziu `shell_start/shell_end` na fonte; não presumir telemetria de todos os comandos nem saída capturada. Provider Zendrive/ChatGPT autenticado permanece não provado. Hermes na VPS só consumirá esta regra global quando sua cópia canônica for reconciliada; commit em `main` não prova leitura pelo processo vivo.



<a id="agents-contrato-53"></a>

**Proveniência:** CentralDark-Core/AGENTS.md, seção 53. Registro histórico integral da regra antiga de promoção. PR mãe/1757 e flags do fluxo legado foram superados; regra operacional vigente é MASTER-CYCLE/current_delivery_policy sob RULES. Não aplicar imperativos históricos. Caminhos técnicos sem link permanecem relativos a CentralDark-Core.

## !REGISTRA — promoção completa até main

Quando o SEGREDO/CHEFE disser `registra` em contexto CentralDark, isso é autorização operacional para percorrer a sequência inteira dentro do escopo já autorizado, sem parar no commit intermediário:

```text
REGISTRA_TRIGGER_IS_FULL_PROMOTION_PIPELINE=true
REGISTRA
→ MEDIR_MAIN_VIVA
→ RECONCILIAR_DELTA_E_OWNER
→ IMPLEMENTAR_MVP_MINIMO_UTIL
→ TESTAR_GATES_APLICAVEIS
→ COMMIT
→ PUSH_BRANCH_FILHA
→ PR_FILHA_LINKADA_A_PR_MAE_1757
→ REMEDIR_PR_LIVE
→ SE_ELEGIVEL: SQUASH_MAIN
→ READBACK_MAIN
→ RECEIPT_FILHO_E_PR_MAE
→ FIXED_POINT_OU_BLOCKER_MATERIAL
```

A PR-MÃE `#1757` é o rendezvous permanente/ledger (“ponto turístico”) e permanece `DO_NOT_MERGE`. PRs filhas passam por ela como veículos de promoção; peças sobreviventes seguem para `main`, e o receipt volta para a mãe.

A missão da CentralDark é contínua. `FIXED_POINT` fecha o delta corrente; não encerra a CentralDark. Estado consolidado é reutilizado enquanto suas premissas materiais não mudarem. O boot não congela PR-filho: descobre no `#1757` quais deltas continuam abertos. O SHA é medido a cada ativação, porque hash histórico é proveniência, não CURRENT.

```text
⭕ !AURÉOLA → 👑🪬 !CENTRALDARK → #1757 → SHA:<CURRENT_MAIN_SHA>
→ CURRENT>HISTORY → REUSE_PROVEN → OPEN_DELTA_ONLY
→ TLC23 → META_LUPA → FABLE → META_GRILL → HERMES
→ PROVA → CONTRAPROVA → ACEITE → RECONCILIAR
→ SEMANTIC_ALL → SAME_HEAD → SQUASH_CHILD_ONLY → MAIN
→ DEPLOY_CAUSAL → T1 → RECEIPT → FIXED_POINT → #1757 → LOOP

MISSION=CENTRALDARK_CONTINUA
RENDEZVOUS=#1757
PR_MOTHER_MERGE_FORBIDDEN=true
CHILD_PR_ONLY_PROMOTION_VEHICLE=true
PROVEN=REUSE
OPEN_DELTA=RECONCILE
CURRENT_MAIN_SHA=MEASURE_ON_EACH_ACTIVATION
STATIC_SHA_IS_PROVENANCE_NOT_ETERNAL=true
CHILD_PR_ID_IN_BOOT=FORBIDDEN
REALITY=JUDGE
```

Gates complementares já cristalizados:

```text
HERMES_TRISMEGISTUS_CONTEXT_GATE_REQUIRED=true
HERMES_TRISMEGISTUS_IS_SEMANTIC_IDENTITY_NOT_NEW_AUTHORITY=true
TLC23_IS_FORMAL_LOGIC_GATE=true
HERMES_CONTEXT_IS_PROVENANCE_INTERPRETATION_GUARD=true
REALITY_REMAINS_JUDGE=true
FIXED_POINT_CLOSES_CURRENT_DELTA_NOT_CENTRALDARK=true


MISSION=CENTRALDARK_CONTINUA
RENDEZVOUS=#1757
PR_MOTHER_MERGE_FORBIDDEN=true
CHILD_PR_ONLY_PROMOTION_VEHICLE=false
PROVEN=REUSE
OPEN_DELTA=RECONCILE
CURRENT_MAIN_SHA=MEASURE_ON_EACH_ACTIVATION
STATIC_SHA_IS_PROVENANCE_NOT_ETERNAL=true
CHILD_PR_ID_IN_BOOT=FORBIDDEN
FIXED_POINT_CLOSES_CURRENT_DELTA_NOT_CENTRALDARK=true
MATERIAL_DELTA_MUST_NOT_DIE_IN_CHAT=true
PERSIST_BEFORE_FINAL_REPORT=true
PERSIST_TO_EXISTING_CANONICAL_OWNER=true
PERSISTENCE_OWNER=.agents/skills/centraldark-operational-method/Skills/centraldark-esteira-motor/SKILL.md
RECEIPT_RETURNS_TO_1757=true
OPERATIONAL_STATUS_USER_TOUR_FIRST=true
USER_MEANING_BEFORE_RAW_TELEMETRY=true
TECHNICAL_DETAILS_REMAIN_AVAILABLE=true
HEAD_MEANS_INSTALLED_SOURCE_VERSION=true
ORIGIN_MAIN_MEANS_AVAILABLE_CANONICAL_VERSION=true
DIRTY_COUNT_IS_NOT_ERROR_COUNT=true
PM2_ONLINE_MEANS_PROCESS_ALIVE_NOT_MISSION_SUCCESS=true
HEALTH_LOCAL_200_MEANS_INTERNAL_ENDPOINT_RESPONDS=true
HEALTH_PUBLIC_200_MEANS_PUBLIC_ENDPOINT_RESPONDS=true
HEAD_NE_ORIGIN_MAIN_WITH_HEALTH_200_MEANS_SYNC_DRIFT_NOT_OUTAGE=true
UNKNOWN_DIRTY_MUST_BE_CLASSIFIED_BEFORE_OVERWRITE=true
REALITY=JUDGE
```

A Casa não espera “diamante” para construir. Qualquer delta útil mensurável pode entrar no funil — bronze, prata, ouro, diamante são apenas metáforas de maturidade. O critério é utilidade + owner correto + prova aplicável, não perfeição estética.

```text
USEFUL_DELTA_CAN_ENTER_FUNNEL=true
PERFECTION_IS_NOT_PREREQUISITE_FOR_EXPERIMENT=true
FAILING_OR_UNPROVEN_DELTA_MUST_NOT_BE_PROMOTED_TO_MAIN=true
MVP_OPEN_TEST_MEASURE_LEARN=true
ERROR_WITH_RECEIPT_CAN_BECOME_LEARNING=true
MAIN_RECEIVES_ONLY_SURVIVING_DELTA=true
PR_MOTHER_1757_PERMANENT_RENDEZVOUS=true
PR_MOTHER_1757_DO_NOT_MERGE=true
```

Fluxo humano preferido: `MVP → abre → testa → mostra ao CHEFE quando houver decisão/materialidade`. Erro reversível e observado é dado de aprendizado; medo de errar não pode virar paralisia, mas UNKNOWN/falha material continuam impedindo falso-verde.

