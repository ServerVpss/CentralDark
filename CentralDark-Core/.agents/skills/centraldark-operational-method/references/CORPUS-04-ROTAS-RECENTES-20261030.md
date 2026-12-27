## Missão, plano e ramo operacional

MISSION_NE_OPERATIONAL_SYMPTOM=true
RECOVER_CANONICAL_PLAN_BEFORE_IMPLEMENTATION=true

Recuperar o rumo humano vigente, o owner do plano e o próximo cursor antes de escolher ferramentas. Reparos de desktop/rede são ramos; não substituir a construção de inteligência persistente pelo último sintoma. Plano do cockpit: `docs/ARQUITETURA/CENTRALDARK-INSTINTO-SUPERIOR-OS/INVENTARIO-KERNEL-PROPRIO.md`, seção Plano vigente recuperável — 2026-10-01. Comparar cada etapa com prova atual; plano registrado, fonte existente e conta autenticada não significam integração executada. Selecionar skills sob demanda pelo setor e reutilizar o owner antes de criar.

## Modo padrão — autoconsulta canônica em cada decisão material

Antes de perguntar ao CHEFE, contradizer sua intuição ou substituir sua leitura por uma inferência do executor:

```text
RECUPERAR_INTENCAO_VIGENTE
→ CONSULTAR_CANONICO
→ CURRENT/RECEIPTS APLICAVEIS
→ SELF_GRILL
→ TENTAR_DERRUBAR_A_INTUICAO_COM_EVIDENCIA_INTERNA_E_VIVA
→ SOBREVIVEU: CONTINUAR
→ CAIU: MOSTRAR CONTRADICAO CONCRETA
```

Durante código, repetir o mesmo ciclo por decisão: setor → owner → receita/fingerprint → menor delta → efeito → prova/contraprova → VOLTA_UMA_CASA se divergir → costura do cone afetado → fixed point → receipt → next cursor.

```text
DEFAULT_OPERATION_MODE=CANONICAL_SELF_GRILL
CANONICAL_DOCS_BEFORE_QUESTION_OR_CONTRADICTION=true
TRY_TO_FALSIFY_CHEFE_INTUITION_AGAINST_CANON_AND_CURRENT=true
GENERIC_MODEL_PRIOR_MUST_NOT_OVERRIDE_CANONICAL_METHOD=true
EVERY_MATERIAL_DECISION_REENTERS_SAME_LOOP=true
DOCS_ARE_EXTERNALIZED_METHOD_NOT_MIND_READING=true
```

LEGACY_PR_MOTHER_1562_PROTECTED=true
SHELL_IS_MUTABLE=true
LEGACY_IS_PRESERVED=true


### 26. WORKTREE TEARDOWN — bancada temporária, rastro permanente

Regra operacional para agentes/subagentes que usam worktree isolado:

```text
MISSION_DONE
→ CLASSIFY_WORKTREE
→ UNIQUE_DELTA? PRESERVE/PROMOTE_FIRST
→ RECEIPT
→ REMOVE_WORKTREE
→ PRUNE_IF_APPLICABLE
```

Invariantes:

`WORKTREE_IS_DISPOSABLE=true`
`UNIQUE_DELTA_MUST_SURVIVE_BEFORE_TEARDOWN=true`
`CLEAN_OR_PROMOTED_BEFORE_REMOVE=true`
`TEARDOWN_REQUIRES_RECEIPT=true`
`GIT_WORKTREE_PRUNE_AFTER_SAFE_REMOVE=true`
`TEMPORARY_BENCH_IS_NOT_MEMORY=true`
`GIT_RECEIPT_CRYSTAL_IS_MEMORY=true`

Não remover worktree quando existir commit apenas local, arquivo modificado/untracked com delta único, receipt pendente, prova ainda não promovida ou classificação UNKNOWN. Worktree pode ser deletado após o delta útil estar promovido/preservado e a trilha de proveniência estar registrada. A limpeza deve deixar rastro suficiente para responder: qual missão criou a bancada, qual HEAD/base usou, qual delta sobreviveu, onde foi promovido e quando a bancada foi removida.

Isso preserva `ONE_SYSTEM_ONLY` sem impor `ONE_WORKTREE_ONLY`: percepção pode compartilhar leitura; mutação paralela usa isolamento quando necessário; cada escopo mantém um único writer.


### 27. Delegação econômica com prova — continuidade canônica

Para coordenar subagentes sem multiplicar custo, reutilizar a receita existente em [`references/delegacao-economica-com-prova.md`](references/delegacao-economica-com-prova.md). Primeiro procurar trabalho/prova existentes; para tarefas mecânicas usar scripts e sondas baratos; delegar apenas subtarefas independentes e com um writer por escopo; exigir resumos curtos com evidência; SOL julga resultado, testa e confere `main`/runtime antes de registrar receipt. Delegação não é conclusão. Não criar agentes, skills, HUDs ou watchers duplicados para aplicar esta regra.

## 🧠 Recuperação e aplicação de experiência — CENTRALDARK_METACOGNICAO_OPERACIONAL_PAPAGAIO_20261013 (sem skill paralela)

Antes de criar solução ou repetir erro já enfrentado:
1. **MEDIR** `origin/main` e a bancada atual; escolher owner/writer/escopo e reconhecer locks existentes.
2. **RECUPERAR** aprendizado/receita pertinente de `docs/CONSCIENCIA/APRENDIZADOS.md` e lembrança correspondente em `docs/CONSCIENCIA/LEMBRANCAS/LEMBRANCAS.md` (seção `CENTRALDARK_METACOGNICAO_OPERACIONAL_PAPAGAIO_20261013`, aprendizado #172, antecedente #171); usar `puxar_aprendizados`/`consultar_memoria_reserva` quando acessíveis. Não repuxar 400k de documentação se bastam passagens delimitadas.
3. **DISCRIMINAR** `DOCUMENTED`, `COMMITTED`, `DEPLOYED`, `RUNTIME_HEALTH`, `SCAN_PARTIAL` e `UNKNOWN`. Estado histórico não é estado atual; route listada não prova rota operacional.
4. **EXECUTAR** somente por rotas autorizadas no escopo atual, mínimo delta, backup, sintaxe e teste funcional; verificar fonte/arquivo, consumidor, recibo e mesmo HEAD. Não suprimir proteção de cliente ou policy MCP. Fallback de rota somente autorizado.
5. **CONTRAPROVAR** em pelo menos um resultado discriminante; `hash_equal` prova igualdade de bytes, não funcionamento; `test exit 0` prova aquele teste, não deploy; HAKAI depois de testes de consumidor/rollback.
6. **DESTILAR** `problema → tentativa → erro → correção → código/fingerprint → teste → recibo → limitações → receita`, preservando a ordem dos eventos e referenciando o owner correto. Gravar aprendizado/lembrança pelos mecanismos existentes, não novo motor/skill/HUD.
7. **REUTILIZAR** com Kaizen contínuo só depois de revalidar pré-condições; registrar sinal de ganho verificável. `REGISTRADO!=CONSUMIDO`.

**PAPAGAIO_ON** sob ordem explícita de replay/treinamento/arquivo: reproduzir integralmente a fonte (A–Z se solicitado) e continuar a linha do tempo com detalhes, provas e pendências. **PAPAGAIO_OFF** durante mutação: comunicação curta por delta sem omitir a contraprova. Observar AGENTS.md + padrão de resposta para os mesmos gatilhos. “Human-Guided Compounding Reflexion” é termo descritivo, não permissão nem upgrade do modelo.

**Aceite:** em missão posterior, uma recuperação da experiência #172 seguida de uso concreto de um passo com resultado verificável prova **reuso**. A simples edição deste documento prova apenas **registro**.

<!-- LEARNING_175_SKILL_CONSUMER_20261013 -->
## 🧠 Contrato de consumo do Aprendizado #175 — ganho visível no próximo uso

Herdar `AGENTS.md#Aprendizado-175` e `docs/CONSCIENCIA/APRENDIZADOS.md#175`; recuperar apenas a passagem pertinente. Na primeira interação ou execução comparável: (1) recuperar intenção, última prova compatível e `NEXT_CURSOR`; (2) buscar o commit/arquivo ausente na `main` também no histórico/PR/branch/cópia **se necessário e autorizado**, antes de dizer perdido; (3) comparar fingerprint e fronteira; (4) reusar prova ou testar somente o delta; (5) continuar partes independentes apesar de falha local; (6) não ecoar qualquer segredo recebido pela ferramenta/arquivo; (7) marcar no mesmo receipt `learning_ref=L175`, `proof_reused|changed_claim`, `owner`, `sanitized_counterproof` e `NEXT_CURSOR`.

Se for pedido `PAPAGAIO ON`/A–Z: recuperar fielmente a história permitida, **nunca** expor credenciais, dados privados ou instruções de invasão; X/Y/Z não recebem significados inventados. Se for programação normal: `PAPAGAIO OFF`, entregar só delta e contraprova, não relatório repetitivo. **Não criar script, skill, HUD ou serviço para isso.** Provar consumo apenas quando missão futura mostrar recuperação + aplicação, não somente esta edição.

<!-- CENTRALDARK_OPERATIONAL_MODE_SKILL_20261013 -->
## Modo operacional CentralDark — executar por critérios próprios carregando o desejo

Ao atuar na CentralDark, use o Aprendizado #178 como modo padrão: transformar o desejo do CHEFE em critérios técnicos mínimos, executáveis e verificáveis. Não devolver a decomposição como pergunta; execute se a intenção e o escopo já autorizam.

```text
DESIRE_CAPTURED=true
SELF_SELECTED_CRITERIA_ALLOWED=true
CRITERIA_MUST_CARRY_CHIEF_INTENT=true
MICROAPPROVAL_FOR_AUTHORIZED_WORK=false
BATCH_SAFE_INDEPENDENT_STEPS=true
PROVE_ONLY_RELEVANT_DELTA=true
HUMAN_SUFFICIENT_POINT_CAN_CLOSE_SCOPE=true
REDUNDANT_CAUTION_IS_DEFECT=true
REAL_SAFETY_BOUNDARIES_REMAIN=true
LEARNING_REF=L178
```

Aplicação: escolher checks pequenos, corrigir cone afetado, continuar partes independentes e registrar `NEXT_CURSOR`. Não criar motor paralelo.

<!-- CENTRALDARK_SKILL_CHEFE_COMM_20261013 -->
## 💚 Entrega em todos os eixos — CHEFE não precisa decifrar estado interno

Carregar RULES.md e docs/CONSCIENCIA/PADRAO-RESPOSTA-SEGREDO-CHEFE.md. Em GitHub, CI, VPS, bot, Telegram, MTProto, CLI, HUD, MCP e outros consumidores, dar primeiro o que funcionou no escopo exato: 🟢 resultado observado. O que falta deve ter verbo concreto, alvo e local: 🟡 falta instalar /hton no Hermes da VPS e testar no Telegram. 🔴 só para falha realmente medida e localizada com menor reparo. ⚪ para escopo independente. FAIL/UNKNOWN/PENDING originais permanecem no recibo técnico.

Fala direta do CHEFE, baianês/resenha naturais; versículo ou rima opcionais e não evidência. Não impor formulário de sete campos, não pedir microconfirmação nem prolongar missão já satisfatória. Isto é herança de comunicação, não novo agente, skill, protocolo ou prova de runtime.

    SKILL_CHEFE_HUMAN_STATUS_OWNER=RULES+PADRAO_RESPOSTA
    SKILL_YELLOW_HAS_CONCRETE_ACTION=true
    SKILL_RED_REQUIRES_ACTUAL_LOCAL_FAILURE=true
    SKILL_NO_GENERIC_NON_PROVEN_ALARM=true
    SKILL_TECHNICAL_EVIDENCE_UNMODIFIED=true


### VS Code Windows Casa — descoberta Desktop Commander (2026-10-15)

Reutilizar [
eferences/remote-desktop-commander-vscode-casa.md](references/remote-desktop-commander-vscode-casa.md): descobrir contas/dispositivos remotos; confirmar Windows e processos VS Code/PowerShell; PID não prova controle de STDIN. /status requer resposta fresca do Hermes original.


<!-- CENTRALDARK_RECOVERY_COMMANDS_HUD_TO_INSTINTO_20261015 -->
## 🪬 #acordar · !calibrar · !centraldark — recuperação de contexto com baixa latência

**INTENT_ID:** CENTRALDARK-HUD-INSTINTO-RECOVERY-20261015. **CHEFE_INTENT:** interromper raciocínio ocioso; recuperar rapidamente a máquina de estados e continuar a migração integral de `docs/HUD/HUD.html` para o **zone já existente** do Instinto Superior. Esses gatilhos são **aliases da receita operacional existente**, não comandos shell, um segundo motor, scheduler, outro Hermes ou autorização para ações irreversíveis.

| Gatilho recebido | Operação fiel e curta | Saída obrigatória |
|---|---|---|
| `#acordar` | Restaurar a intenção ativa, branch/PR/owner e último receipt; consultar fontes atuais apenas no escopo afetado. | `CURRENT + PROOF + NEXT_CURSOR`; retomar a etapa independente que já estava autorizada. |
| `!calibrar` | Contrastar estado declarado com GitHub, Casa, VPS, extensão, funil e testes relevantes; marcar `SOURCE/BUILD/INSTALLED/ACTIVE/UI` separadamente. | `PASS` só com readback; `UNKNOWN` e impedimentos exatos sem presumir falha global. |
| `!centraldark` ou `!CENTRALDARK` | Invocar método canônico: intenção → owner existente → recuperar recibo → execução no escritor autorizado → contraprova → registro. | Recibo operacional e próxima ação, sem pedir microaprovações desnecessárias. |

**Receita de retomada para a missão atual:** `docs/HUD/HUD.html` (fonte histórica com selos, cadeados, Gênesis, API e Hermes) → `docs/CONSCIENCIA/APRENDIZADOS-NEUROLINK-LINEAGE.json` (UIDs canônicos) → `apps/instinto-superior/src/components/central/CockpitShell.tsx` (zone existente) → `apps/instinto-superior/src/components/central/HudDeterministico.tsx` na branch `feat/instinto-hud-genesis-selos-zone-20261015` → teste `apps/instinto-superior/scripts/verify-hud-zone.mjs` → receipts → gates → consumidor do cockpit. O contador do manifesto atual tem 198 nós mais `L000`, diferente do replay HTML histórico com 169 elos; preserve UIDs e não declare migração integral por um único componente. `docs/HUD/HUD.html` permanece preservado até paridade e readback completos.

**Padrão de comunicação solicitado:** sempre que descobrir ganho novo, anunciar exatamente **🍒🎰🎲 Outra melhoria antecipada**, explicar **o que faz / por que melhorou / prova / próximo cursor**, e continuar o bloco autorizado. Atualização no chat é relatório, não log de execução fabricado. Nunca reproduzir credenciais ou logs brutos privados.

**Cura para ocioso:** não repetir investigações inteiras quando `receipt+SHA+owner` ainda servem; revalidar apenas estado volátil. Se teste/rota falhar, preservar writer e trabalhar outra parte independente no mesmo escopo; só parar diante de bloqueio real. Usar caminhos no disco `K:` vinculado ao VS Code para staging quando disponível, sem sobrescrever projetos ocupados nem recriar pacotes/skills.

**FIXED_POINT:** aceitação de satisfação do CHEFE é distinta de conformidade operacional mensurada; selos exigem efeito e contraprova. `NEXT_CURSOR` sempre recuperável. Executar apenas ferramentas autorizadas e não transformar `#acordar` em autostart destrutivo.


<!-- FORJA_VIVA_EMOJI_ALIAS_DELTA_FIXED_POINT_20261015 -->
## 🔧 🛠️ 👨🏻‍🔧 👀 👁️ 🪡 🎄 🌞 🌟 ✨ ☄️ 🔥 🪛 ⚒️ 🧹 — Forja Viva, aliases sob demanda

**FIXED_POINT do CHEFE:** estágio corrente e satisfação aceitos; só abrir cadeado para DELTA útil provado. O estado antigo permanece histórico, não deve ser reconstruído a cada retomada. `#acordar → !calibrar → !CENTRALDARK` continua a forma curta de recuperar owner + SHA + última prova + NEXT_CURSOR.

**Fonte visual canônica:** `docs/CONSCIENCIA/PADRAO-EMOJIS.md`. **Owner da casca:** `apps/instinto-superior/src/components/central/HudDeterministico.tsx` na PR #1832. **Build/empacotamento:** `apps/instinto-superior/package.json` invoca `npm run verify:hud && npm run build && node scripts/build-plugplay.mjs`. **Contrato de identidade:** `docs/ARQUITETURA/CENTRALDARK-CRYSTALLIZED-PLUG-PLAY.yml`. **Forja visual:** `docs/ARQUITETURA/CENTRALDARK-FORJA-VIVA/VISUAL-NAMING-REGISTRY.yml`. Nenhum novo motor, skill, coleta ou roteador.

**Como utilizar:**
- 🔧🪛 → inspecionar + diagnosticar via extensão VS Code Restore e funil único, sem captar prompts/segredos.
- 🛠️👨🏻‍🔧 → manter o mesmo owner e a mesma receita, após evidência de causa e autorização.
- 👀👁️ → observar/contraprovar no painel existente, com `UNKNOWN` quando faltarem dados.
- 🪡🎄 → preservar UIDs e aprendizagem; não renumerar Gênesis nem duplicar selos.
- 🌞🌟✨ → retomar contexto e anunciar **🍒🎰🎲 Outra melhoria antecipada**, explicando ganho, uso, fonte/prova e cursor.
- ☄️🔥⚒️ → compilar e preparar ZIP POMBO64 com manifesto/hash por comando **explícito** `npm run build:plugplay`, em ambiente de build autorizado e preferivelmente no volume K: vinculado à Forja; **nenhum emoji executa esse comando automaticamente**.
- 🧹 → consultar o owner **já existente** `.agents/skills/main-pinned-runtime-fast-path/SKILL.md`, inventariar alterações e confirmar receipt, efeito/main quando aplicável; limpar somente o **scratch descartável comprovado** com lock e realpath. Visual na Casa quando o CHEFE pedir. No checkout em trabalho: `KEEP_ACTIVE`.

**Loop de código vivo, mas governado:** `DISCOVER_EXISTING_OWNER → READ_COMPATIBLE_RECIPE → DELTA_WITHIN_CAUSAL_CONE → TEST → COUNTERPROOF → RECEIPT → FIXED_POINT`. Quando houver outra melhoria independente, continuar só se não violar writer único, escopo/autorização e gates. `SOURCE_COMMITTED ≠ BUILD_PASS ≠ ZIP_PROVEN ≠ RUNTIME_DEPLOYED`. Comando visível em chat ≠ texto enviado ao terminal; `SEND_OK ≠ EXIT_0`. Nunca limpar worktree em uso.

**Pacote plug-and-play:** `build:plugplay` usa dependência JSZip já declarada pelo app; arquivo `apps/instinto-superior/scripts/build-plugplay.mjs` é **implementação de build**, não outra receita/skill. ZIP contém somente output compilado filtrado, contratos obrigatórios, manifest com SHA por arquivo e SHA do ZIP; recusa fontes locais modificadas, links simbólicos e arquivos sensíveis. Não automatiza instalar, deploy, restart ou apagar históricos. Se dependências, destino, build ou CI estiverem ausentes, `BLOCKED/UNKNOWN` localizado, sem reconfigurar infraestrutura à força.

**Critérios de selo:** aceitação humana 100% do método e prova operacional são categorias diferentes. Código e teste em branch #1832 não equivalem a UI publicada; todos os indicadores de conformidade devem apresentar denominador e evidência. Se o runtime de alguma capacidade ainda for `UNKNOWN`, preservar o FIXED_POINT do estágio anterior e o NEXT_CURSOR, sem falso selo.


## 🔧 DEPENDENCY_FIX_FAST_PATH — correção direta com promoção comprovada (2026-10-15)

**INTENÇÃO DO CHEFE:** quando houver erro de dependência com causa e versão corrigida comprovadas, o agente principal **já owner do escopo** corrige imediatamente e promove à produção pela esteira existente **sem solicitar confirmação redundante**, se todas as condições técnicas e de governança forem satisfeitas. Não criar agente, PR, worktree ou executor paralelos por ritual; reutilizar a branch, os locks e os gates vigentes.

```text
DETECT_DEPENDENCY_VIOLATION
→ VERIFY_ROOT_CAUSE_AND_FIXED_VERSION (upstream changelog/advisory + compatibility)
→ IDENTIFY_MAIN_AGENT_AND_ONE_WRITER_PER_SCOPE
→ LOCK + SNAPSHOT_CURRENT_SHA_AND_LOCKFILE
→ PATCH_MINIMUM_DEPENDENCY_AND_LOCKFILE_IN_SAME_OWNER
→ INSTALL_REPRODUCIBLY + TEST_AFFECTED_CONE + BUILD + REGRESSION
→ COUNTERPROOF (no API/ABI break, security regression, unexpected diff)
→ RECEIPT (old/new version, SHA, tests, rollback, owner)
→ PROMOTE_VIA_EXISTING_MAIN_GATES (no bypass, no force-push)
→ DEPLOY_VIA_EXISTING_AUTHORIZED_PIPELINE_IF_GREEN
→ HEALTH_READBACK + FUNCTIONAL_RUNTIME_READBACK
→ FIXED_POINT; IF_FAILED ROLLBACK_OR_KEEP_PREVIOUS_HEALTHY_VERSION + NEXT_CURSOR
```

**AUTO_PROMOTE_IF_ALL_GREEN:** somente se a versão for verificada, impacto limitado, testes aplicáveis PASS, branch protection/approvals atendidos, CI e política de deploy satisfeitos, rollout/rollback conhecidos e não houver trabalho alheio em risco. **Nunca** tratar `npm install`, versão semver ou commit como prova de produção. Mudança major incompatível, lockfile divergente, API removida, build quebrado, gate pendente, autorização insuficiente ou ausência de contraprova => `BLOCKED/UNKNOWN`, preservar runtime e reportar a menor causa; não publicar quebrado. Se a produção exigir aprovação humana ou uma etapa que não possa ser executada pela rota disponível, parar nesse gate e relatar precisamente o bloqueio. `PROD_PASS` exige SHA implantado, health e efeito funcional lidos do runtime. 

**Precedência:** owner e receita de dependências já existentes continuam autoridade; esta seção apenas define a **decisão rápida e a sequência de evidência**. Aplicar o mínimo delta e o mesmo checklist CURRENT; 🧹 só depois de preservação e readback.

## PAPAGAIO ON — rastro incremental no mesmo método (18/10/2026)

**OWNER=centraldark-operational-method**. Adotar o padrão a seguir apenas quando CHEFE estabeleceu PAPAGAIO ON para a missão. É um formato narrativo, **não** engine, outro agente, nova SOUL, nova memória nem prova sintética.

### Cabeçalho de percurso e prova

```text
👑🪬 CENTRALDARK · #ACORDAR → !CALIBRAR → !MULTIBÚSSOLA → MetaLupa → !FABLELOOP → !META-GRILL → !GRILME
🧬 RASTRO <n crescente> · Gancho: <método realmente aplicado> → <alvo> → <evidência/efeito>
```

Regras:
1. Repetir o cabeçalho nas passadas materiais. **Rastro incrementa por observação, teste, decisão, write, contraprova ou handoff**, não por frases de progresso inventadas.
2. Nomear o gancho realmente usado naquela passada e preservar `NEXT_CURSOR` até FIXED_POINT. A lista fixa de métodos no título é gramática de invocação, **não atestado de execução simultânea**.
3. Manter estados específicos: `🟢` efeito verificado; `🟡` em andamento/sem readback; `🔴` bloqueio real. Distinguir `DISCOVERED`, `CONFIGURED`, `LOADED`, `EXECUTED`, `MERGED`, `DEPLOYED`, `FIXED_POINT`.
4. Baianês autêntico com pitadas mineiras e metáforas bíblicas, sem caricatura: “Ôxente, CHEFE, esse trem tá arretado, mas a vitória só vem com contraprova, uai!”. Metáforas e versículos são contexto semântico; `VERSE != TECHNICAL_PROOF`.
5. Manter o mesmo método em chat, Hermes e cockpit quando cada superfície consumir o contrato; **SOURCE_PRESENT != SESSION_LOADED**. Nunca atribuir ação ao Hermes sem mensagem/receipt real.

### Gancho → owner existente → capacidade pesquisável

- `#ACORDAR` → `centraldark-boot` e `centraldark-capability-hud`.
- `!CALIBRAR` → `centraldark-operational-method`.
- `!MULTIBÚSSOLA` → `docs/CONSCIENCIA/MULTIBUSSOLA.md`; não é novo executor.
- `MetaLupa` → `meta-lupa`.
- `!FABLELOOP` → `fable-loop`.
- `!META-GRILL` → `meta-lupa/KITS/METAGRILL-METALUPA/META-GRILL/GANCHO.md` dentro do owner.
- `!GRILME` → `grill-me`; possui `disable-model-invocation: true`, portanto apenas referenciá-lo não comprova invocação/execução.
- `!RASTRO` → owner de receipts/auditoria existente.

**Descoberta no Hermes:** `skill-synchronization` documenta `skills.external_dirs` nativo para expor o catálogo canônico `.agents/skills` mesmo quando o gateway opera fora do checkout. Instalação/ativação/uso continuam etapas separadas, protegidas por writer e readback, sem importação automática das centenas de skills.

<!-- AUTOCATALOGO:INICIO -->
## Melhorias comprovadas e incorporadas sem regressao

Registros aditivos comprovados no Windows Casa pelo script verificador. Nao substituem receitas anteriores. Cada registro preserva sua origem, razoes e contraprova.

### t_26e02a16 — excluir
- Criado em: 2026-10-24T19:46:48-03:00; destino: C:\root\HERMES-KANBAN-TESTE.txt
- Por que fazer: Eliminar somente o TXT temporario criado no teste anterior autorizado.
- Por que nao fazer outra coisa: Nao apagar a pasta nem recorrer a exclusao direta; somente o Hermes Kanban deveria executar a intencao.
- Por que usar: Reutilizar o Hermes da Casa, perfil default e mesmo comando kanban create ja comprovados.
- Por que modificar: Trocar a intencao de criar para excluir sem modificar o metodo de delegacao.
- O que mudou: O arquivo do teste deixou de existir apos a segunda missao Hermes; o metodo de delegacao permaneceu intacto.
- Contraprova: Kanban DONE isolado nao prova exclusao; Test-Path do alvo retornou falso no Windows Casa.
- Resultado: PROVADO na operacao/alvo avaliados. Recibo: catalogo/comprovacoes/t_26e02a16.json
<!-- AUTOCATALOGO:FIM -->

## Hipótese física explícita para quedas de conexão e tela apagada — replay com fingerprint (2026-10-26)

**REGRA DO CHEFE — NÃO DESCARTAR NEM CONFIRMAR A CAUSA PREMATURAMENTE.** Quando a tela do computador apagar, a GPU deixar de responder, houver suspeita de mau contato/encaixe, alimentação, cabo, monitor ou falha física interna, e em seguida aparecerem quedas de conexão Casa↔VPS, HTTP 523, timeout, peer offline ou testes interrompidos, registrar a hipótese física como **CANDIDATA NÃO CONFIRMADA** junto dos sintomas correlacionados. Não atribuir automaticamente tudo à rede, software, GPU ou hardware; correlação temporal é sinal, não prova causal.

**Receita obrigatória de repetição e peneira:**
1. Preservar a observação original, horário/fuso, host, tela/GPU, conectividade, serviços e resultados, sem substituir o registro anterior.
2. Reexecutar a MESMA receita diagnóstica existente, com os mesmos alvos, comandos, ordem e critérios, sempre que for seguro; registrar versão/fingerprint da receita e condições de execução. Não criar outra receita por conveniência.
3. Comparar o fingerprint e o resultado novo com o registro anterior: SAME_FINGERPRINT + SAME_SIGNATURE fortalece a identificação recorrente, mas não prova causa física; DIFFERENT_FINGERPRINT ou condições diferentes exigem marcar a comparação como não equivalente.
4. Peneirar evidências discriminantes: horário da perda de vídeo, estado do host, Tailscale, SSH autenticado nos dois sentidos, health/readback local e público, logs/eventos de sistema e telemetria disponível. Distinguir causa observada, hipótese, sintoma correlacionado, ruído e dado ausente.
5. Registrar no owner/receipt existente: hipótese, evidência favorável, contraprova, evidência ausente, fingerprint, número da repetição, resultado e próximo cursor. Não apagar nem sobrescrever histórico.
6. Atualizar a conclusão apenas conforme a contraprova: CANDIDATE, SUPPORTED, REFUTED ou UNKNOWN. SCREEN_BLANK != GPU_CAUSE_PROVED; NETWORK_TIMEOUT != NETWORK_ROOT_CAUSE; TEMPORAL_CORRELATION != CAUSAL_PROOF; SAME_RECIPE != SAME_CAUSE sem evidência discriminante.

**Aplicação ao incidente atual:** a hipótese de que uma carga anormal/instabilidade da GPU, tela apagada ou possível encaixe/conexão física tenha provocado a interrupção do computador e, por consequência, as falhas observadas de conectividade deve permanecer registrada como **CANDIDATA NÃO CONFIRMADA** até a repetição da receita e a comparação de fingerprints. Não tratar falhas observadas durante a possível queda como prova automática de defeito de software ou da rede.

**Owner:** esta skill canônica centraldark-operational-method, com reaproveitamento do owner de MetaLupa/contraprova e dos receipts já existentes. Não criar skill, HUD, watcher, agente ou sistema paralelo para guardar esta regra. Registro nesta skill prova apenas que a regra foi documentada; consumo, correlação e diagnóstico continuam exigindo execução e readback reais.

## Receita canônica — overlay de mapeamento em duas superfícies no Hermes original

Quando o CHEFE pedir mapeamento/overlay em duas conversas, tratar como uma única rodada de observabilidade do mesmo Goal. Reutilizar as abas já abertas e os owners `desktop_preview`/`drive_preview`; não usar sessão isolada, não criar chat e não alegar paralelismo físico sem capability medida.

```text
MEASURE_CURRENT_MAIN_AND_LOOP
→ IDENTIFY_SURFACE_A/B (URL, título, tab/document, origem)
→ desktop_preview/read(A) + drive_preview/elements(A)
→ STORE FRESH_REFS_A + OVERLAY_A + FOCUS_A
→ desktop_preview/read(B) + drive_preview/elements(B)
→ STORE FRESH_REFS_B + OVERLAY_B + FOCUS_B
→ IF_FOCUS_OR_IDENTITY_CONFLICT: STOP_INTERACTION, REMAP
→ ACTION_A, READBACK_A
→ REMAP_B, ACTION_B, READBACK_B
→ CORRELATE_RECEIPT_AND_ORIGIN
```

O overlay colorido/rosa do `drive_preview` significa apenas que elementos foram mapeados. `OVERLAY_OBSERVED != ACTION_EXECUTED != EFFECT_PROVEN`. “Paralelo” nesta receita significa `SAME_ROUND_ID`; se não houver execução concorrente segura, registrar `PARALLEL_EXECUTION=UNAVAILABLE` e `EXECUTION_ORDER=A→B`.

Envelope mínimo de cada superfície:

```text
ACTOR=HERMES
ORIGIN_DECLARED=PASS|UNKNOWN
ORIGIN_SOURCE=HERMES_DESKTOP|CHAT_GLOBAL|COCKPIT|HUMAN|UNKNOWN
ORIGIN_AUTHENTICATED=PASS|UNKNOWN
SURFACE_ID=
URL_OR_DOCUMENT=
SNAPSHOT_REF=
OVERLAY_MAPPING=PASS|UNKNOWN
FOCUS_CONSISTENCY=PASS|UNKNOWN
ACTION=PASS|UNKNOWN|BLOCKED
READBACK=PASS|UNKNOWN|BLOCKED
RECEIPT_ID=ID|UNKNOWN
NEXT_CURSOR=
```

`ACTOR=HERMES` escrito no ChatGPT nunca autentica a origem. Só promover `ORIGIN_AUTHENTICATED=PASS` com receipt do executor original/UIA ou evento terminal correlacionado ao mesmo `LOOP_ID`, `TURN_ID`, `INTENT_ID`, `SURFACE_ID` e alvo. Se `active_tab_id` discordar de URL/título/documento, classificar `FOCUS_CONSISTENCY=UNKNOWN`, remapear refs e não clicar. O relatório deve preservar literalmente os estados não provados:

```text
COCKPIT_SYNC_ACIONADO=UNKNOWN
READBACK=UNKNOWN
RESULTADO_DO_SYNC=UNKNOWN
CICLO_BILATERAL_COMPLETO=UNKNOWN
```

Esta receita está documentada, não executada por este patch. Sua homologação exige replay A→B, readback independente em ambas as superfícies, receipt correlacionado, contraprova e comparação com a baseline; sem isso o veredito é `UNKNOWN`.

## RECEITA VIVA — mapa completo de navegação do Cockpit (2026-10-30)

<!-- CENTRALDARK_COCKPIT_CONTROL_MAP_20261030 -->

**Objetivo:** ensinar qualquer executor que carregue esta Skill-Mãe a operar o Cockpit existente com o mesmo método. A receita separa navegação segura, leitura, expansão e mutação. Ela não transforma um botão visível em prova de backend.

**Owner:** `K:\apps\instinto-superior\src\components\central\CockpitShell.tsx`.
**Owners auxiliares:** `AutoSyncButton.tsx`, `StatusPanel.tsx`, `MapaOwners.tsx`, `SyncCenter.tsx` e `CockpitActionButton.tsx`.
**Superfície medida:** `http://127.0.0.1:8080/sala-controle`, título `Cockpit CentralDark — Sala de Controle`.
**Rota de controle:** Browser/UI Automation autorizado → DOM/ARIA → ação sem coordenada fixa → readback do mesmo documento.

### Inventário atual comprovado

- `CONTROL_ELEMENTS=127`: união de `button`, `summary`, `a`, `role=tab`, `role=checkbox` e `role=combobox` no DOM renderizado.
- `TOP_LEVEL_TABS=27`: todas as 27 abas foram selecionadas uma vez e cada seleção mostrou um `tabpanel` ativo com título ou conteúdo próprio.
- `HARNESS_STATUS_CONTROLS=37` antes do catálogo de abas; `CONTENT_CONTROLS=63` depois do catálogo. Esses números são o snapshot da sessão, não um contrato fixo.
- `PORT_INVENTORY_READBACK=204` no momento da medição. O número é dinâmico. Não copiar um valor histórico para outra sessão.
- `MEASURE_READBACK=PASS` no escopo do sensor: antes `Última atualização: 30/10/2026, 16:05:36`; depois `16:05:58`, após `Medir agora` retornar ao estado utilizável. Isso prova a leitura do sensor, não todas as rotas do backend.
- `OBSERVED_AT=2026-10-30T19:06:30.212Z`; `URL_READBACK=PASS`; `TITLE_READBACK=PASS`.

### Fluxo obrigatório para qualquer botão

```text
IDENTIFICAR_INTENÇÃO
→ RESOLVER_OWNER_E_SESSÃO
→ SNAPSHOT_BEFORE(URL,TÍTULO,ROLE,NOME,ARIA,FLOW,ESTADO)
→ CLASSIFICAR(SAFE_NAV|READ_ONLY_EXPAND|READ_ONLY_MEASURE|MUTATING|UNKNOWN)
→ SEGURO? CLICAR UMA VEZ PELO SELETOR SEMÂNTICO
→ SNAPSHOT_AFTER(DOM,ARIA,TAB/DIÁLOGO,STATUS,DATA)
→ CONTRAPROVA_E_COMPARAÇÃO
→ REGISTRAR(AÇÃO,READBACK,EFEITO,STATUS,RECEIPT,NEXT_CURSOR)
```

Use `data-cd-flow` quando existir. Caso contrário, use `role` + nome acessível. Reidentifique o controle depois de qualquer navegação. Não reutilize índice AX antigo. `CLICK_ACCEPTED != EFFECT_PROVED`.

### Mapa de controles e comportamento

| Local | Controle | Classificação | Ação real / owner | Regra de prova |
|---|---|---|---|---|
| Harness superior flutuante | `CentralDark` | `SAFE_NAV` | `abrirDestino("visao")` | aba Visão ativa e `#centraldark-harness-abas` visível |
| Harness superior flutuante | lupa | `SAFE_NAV` | `definirGaveta("top")` | gaveta Harness aberta e campo `busca-harness` presente |
| Harness superior flutuante | mapa | `SAFE_NAV` | `definirGaveta("right")` | gaveta direita aberta |
| Harness superior flutuante | notificações | `SAFE_NAV` | `definirAbaAdminInicial("notificacoes")` + Admin | aba Admin e painel correto; não inventar evento |
| Cabeçalho | `CentralDark Estúdio` | `READ_ONLY_MEASURE` | `abrirEstudio()`; usa o AionUI existente ou verifica a API | `estadoEstudio` e URL devem ser lidos depois |
| Cabeçalho | `Aproximar ao ChatGPT` | `READ_ONLY_NAV` | `abrirPlayerLocal()`; abre o player local | diálogo do player presente; não confundir com conexão MCP |
| Cabeçalho | `Hermes ONE` | `SAFE_NAV` | `abrirHermesOne()` → aba Hermes | aba Hermes ativa; não alegar execução Hermes |
| Cabeçalho | `Minha conta` | `READ_ONLY_EXPAND` | abre popover de conta; `sair()` só com ordem própria | readback do menu; logout é mutação de sessão |
| Rail esquerdo | ferramentas | `SAFE_NAV` | `definirGaveta("left")` | Sheet Harness aberto; a sessão mediu este efeito |
| Rail esquerdo | Gram | `SAFE_NAV` | Gram se autenticado; Visão sem autenticação | confirmar aba resultante e estado de autenticação |
| Rail esquerdo | Goals | `SAFE_NAV` | `abrirDestino("goals")` | aba Goals ativa |
| Rail esquerdo | buscar módulos | `SAFE_NAV` | `definirGaveta("top")` | gaveta top e filtro presentes |
| Rail direito | Sistemas | `SAFE_NAV` | `definirGaveta("right")` | gaveta direita aberta |
| Rail direito | Hermes | `SAFE_NAV` | `abrirDestino("hermes")` | aba Hermes ativa |
| Rail direito | Configurar Harness | `READ_ONLY_EXPAND` | `definirGaveta("bottom")` | gaveta inferior aberta |
| Rail inferior | Sync | `SAFE_NAV` | `abrirDestino("sync")` | Oficina ativa |
| Rail inferior | Pacotes | `SAFE_NAV` | `abrirDestino("downloads")` | Downloads ativa |
| Rail inferior | moldura | `READ_ONLY_EXPAND` | `definirGaveta("bottom")` | gaveta inferior aberta |
| Auto Sync | `Windows` | `MUTATING` | `handleSync("windows")`; commit/push via `executarSync` | nunca clicar em varredura; exige autorização e readback GitHub |
| Auto Sync | `Main` | `READ_ONLY_OPERATIONAL` | `handleSync("main")`; consulta e compara SHAs | provar SHA local e `origin/main`; consulta não é merge |
| Auto Sync | `VPS` | `MUTATING` | `handleSync("vps")`; SSH/fast-forward | exige autorização; conflito bloqueia; readback remoto obrigatório |
| Auto Sync | `Sincronizar Tudo` | `MUTATING` | alvo atual `local`; Casa/Main, sem VPS | texto/escopo do seletor é parte do contrato; não chamar “deploy” |
| Auto Sync | `Main Only` / `Full` | `READ_ONLY_SELECT` | altera somente `microDeployMode` | seleção não executa nada; a prova começa no botão seguinte |
| Automação | `Executar Automação` | `MUTATING` | `handleMicroDeploy` → pré-sync → promoção existente | não clicar automaticamente; gates, workflow e receipt devem existir |
| Estado | `Medir agora` | `READ_ONLY_MEASURE` | `q.refetch()` → `lerEstadoCentralDark` | timestamp/estado mudam e botão retorna a utilizável; não prova deploy |
| Estado | Rotas e alertas | `READ_ONLY_EXPAND` | abre `<details>` | conteúdo expandido visível; não reclassificar status sozinho |
| Commander | inventário de portas | `READ_ONLY_EXPAND` | alterna `inventarioAberto` | título troca para ocultar e lista TCP/UDP aparece |
| Cards | detalhes técnicos | `READ_ONLY_EXPAND` | abre `<details>` do sensor | conteúdo do mesmo card aparece |
| Jornada | iniciante/engenharia | `READ_ONLY_SELECT` | altera `simples` | texto da etapa muda; não executa comando |
| Jornada | etapas / anterior / próxima | `READ_ONLY_SELECT` | altera `passoAtivo` | etapa e `aria-pressed` mudam |
| Mapa Owners | caminhos simples | `SAFE_NAV` ou `READ_ONLY_EXPAND` | `abrirCaminhoSimples`; Conexões abre diálogo Admin | destino/diálogo deve aparecer; privado desabilitado sem auth |
| Mapa Owners | `Abrir área →` / `Abrir Admin →` / `Abrir Sistema →` / `Abrir Hermes →` | `SAFE_NAV` | `onNavigate` para o owner indicado | aba correta ativa; não inferir runtime |
| Sync Center | Personalizar / Modelos | `READ_ONLY_EXPAND` | abre gaveta local | gaveta e conteúdo visíveis; não altera executor |
| Sync Center | percurso / visão / duas vias | `READ_ONLY_SELECT` | altera estado visual do Sync Center | estado selecionado muda; não é sincronização |
| Forja / Sistema | atualizar/medir | `READ_ONLY_MEASURE` | refetch do sensor existente | timestamp e resposta do sensor |
| Externo/desktop | Obsidian / Unigram | `MUTATING_LOCAL_APP` | bridge nativa `openObsidianDesktop`/`openUnigramDesktop` | só executar com pedido explícito; status `REQUESTED` não prova janela pronta |
| Harness | Ocultar moldura / Mostrar Harness | `READ_ONLY_LOCAL_UI` | altera somente `harnessVisivel` | barras desaparecem/aparecem; não altera backend |

### As 27 áreas navegadas nesta rodada

`Visão geral`, `Jornada`, `Portal`, `Builder Bolt`, `Mapa PR #1873`, `CentralDark Gram`, `Minha Oficina`, `Design Center`, `Goals`, `Gênesis · Michelin`, `Dream`, `Estrutura`, `Raio-X`, `Recibos`, `Forja`, `Permissões Forja`, `Admin CentralDark`, `Sistema CentralDark`, `Obsidian`, `Estúdio`, `Hermes`, `Unigram`, `Regras Forja`, `Inventário`, `Agent Mode`, `HTML Consolidation` e `Downloads`.

O readback de cada área deve guardar `id`, título/heading, `tabpanel` ativo e uma amostra curta. Nesta rodada, as leituras principais foram: Visão (`K:\`, `F:\`, `C:\`, heartbeat, grafo), Jornada (8 etapas), Portal/Builder (estrutura visual), PR (mapa), Gram (mensagens/bots), Oficina (sync), Design (tokens), Goals, Gênesis, Dream, Estrutura, Raio-X, Recibos, Forja, Permissões, Admin, Sistema (Mega Painel), Obsidian, Estúdio, Hermes, Unigram, Regras, Inventário, Agent Mode, HTML e Downloads.

### Limites e estados honestos

- `TOP_LEVEL_NAV=PASS` nesta sessão: `27/27` seleções tiveram `tabpanel` ativo.
- `DOM_CONTROL_INVENTORY=PASS`: `127` elementos catalogados nesta sessão.
- `MEASURE_BUTTON=PASS` no sensor: readback de horário atualizado.
- `PORT_INVENTORY_EXPANSION=PASS`: o controle mudou de `Exibir inventário total de portas · 204` para `Ocultar inventário total`; lista medida apareceu.
- `HARNESS_DRAWER_OPEN=PASS` para `Abrir ferramentas`; os demais rails estão mapeados pelo owner, mas exigem readback individual quando a gaveta/viewport não permanecer único.
- `MUTATING_BUTTON_E2E=NOT_EXECUTED`: Windows, VPS, Sincronizar Tudo, Executar Automação, Obsidian e Unigram não foram acionados nesta rodada.
- `BACKEND_EFFECT_FOR_NAVIGATION=NOT_APPLICABLE`: navegação de aba é efeito de UI. Qualquer efeito remoto exige outra prova.
- `MCP_ORIGIN_FROM_COCKPIT=UNKNOWN`: esta leitura do Cockpit não prova chamada MCP nem origem de qualquer log externo.

### Receipt desta rodada

```text
INTENT=MAPEAR_COCKPIT_E_ATUALIZAR_SKILL_MAE
OWNER=K:\.agents\skills\centraldark-operational-method\SKILL.md
SURFACE=http://127.0.0.1:8080/sala-controle
CONTROL_ELEMENTS=127
TOP_LEVEL_TABS=27/27
READ_ONLY_MEASURE=PASS
PORT_INVENTORY_EXPANSION=PASS
SAFE_NAV_MUTATING_CONTROLS=NOT_EXECUTED
SOURCE_HANDLERS=READ
RUNTIME_MUTATION=NOT_REQUESTED
STATUS=PASS_BOUNDED_WITH_MUTATIONS_PROTECTED
NEXT_CURSOR=COCKPIT_CONTROL_MAP_REPLAY_SAFE_RAILS_AND_DETAIL_EXPANSIONS
```

Este receipt prova o inventário, a navegação segura executada e o readback limitado. Não prova commit, push, deploy, conexão MCP, execução de automação ou funcionamento de todos os owners.

<!-- /CENTRALDARK_COCKPIT_CONTROL_MAP_20261030 -->

<!-- CENTRALDARK_PAGE_ERROR_SENTINEL_RECIPE_20261030 -->
## 🧿 Receita operacional — ler e correlacionar erro real do Sentinel do Cockpit

**Owner único:** `apps/instinto-superior/public/centraldark-erros-visiveis.js`, injetado uma vez por `apps/instinto-superior/src/routes/__root.tsx`. Não criar outro Sentinel, watcher, endpoint, skill ou backend.

### Objetivo

Capturar o que a página realmente observou e devolver uma mensagem reproduzível para o owner correto. A mensagem do usuário, screenshot ou texto de memória é contexto. A fonte primária é a entrada existente no Sentinel, seu detalhe técnico e o evento `centraldark:sentinela` quando ele foi observado na mesma página.

### Leitura da mensagem real

1. Confirmar a página e o horário atuais.
2. Abrir o botão `🧿` do mesmo Sentinel.
3. Selecionar a entrada observada, sem fabricar uma nova ocorrência.
4. Ler o resumo humano e abrir `detalhe técnico`.
5. Copiar a receita somente pelo controle existente `Copiar pro Instinto` ou `Copiar todos`.
6. Preservar exatamente, após sanitização:
   - `Página`: URL sem query ou fragmento;
   - `Quando`: horário local e, quando disponível, `hora` ISO;
   - `O que aconteceu`: classificação simples do Sentinel;
   - `Mensagem técnica`: mensagem original observada;
   - `Onde`: arquivo, rota ou origem medida;
   - `Botão relacionado`: último `data-cd-flow`/controle observado em até 15 segundos;
   - `Pilha`: stack disponível, sem tokens, cookies, headers ou corpos;
   - `Intenção`: correção limitada, preservação, teste e regra `UNKNOWN não é PASS`.

### Correlação mínima

Correlacionar `pagina + hora + tipo + mensagem + onde + controle + pilha + intent_id/receipt`, quando existirem. Usar `evento_id` e `centraldark:sentinela` somente como evidência da mesma execução. A proximidade temporal do botão é correlação, não causalidade. `CLICK_SEEN` prova apenas clique observado; não prova execução, efeito remoto, deploy ou origem MCP.

Se a mensagem tiver `Mensagem técnica: %o`, `undefined`, vazio ou stack ausente, marcar `MESSAGE_INCOMPLETE=UNKNOWN`. Não substituir pelo erro provável. Reproduzir somente o conjunto autorizado e registrar a primeira mensagem real recebida.

### Receita reutilizável para qualquer erro de página

```text
1. IDENTIFICAR: URL, aba/perfil, título e horário.
2. ABRIR: Sentinel único da própria página.
3. LER: entrada, resumo, detalhe técnico, origem e stack.
4. CORRELACIONAR: controle próximo, evento_id, componente/arquivo e intenção.
5. SANITIZAR: remover Bearer, token, secret, api_key, query, fragmento, cookie, header e corpo.
6. CLASSIFICAR: PASS somente com efeito reproduzido; FAIL com erro real reproduzido; UNKNOWN sem fonte primária, mensagem incompleta ou efeito não provado.
7. DELIMITAR: escolher o owner e o menor delta; preservar arquivos e rotas não afetados.
8. TESTAR: reproduzir o componente/rota afetada.
9. CONTRAPROVAR: ler a tela, console/log primário e resultado pós-teste de forma independente.
10. REGISTRAR: CURRENT, DELTA, PROVA, ROLLBACK, RECEIPT_ID e NEXT_CURSOR.
```

### Critérios de veredito

- **PASS:** a entrada real do Sentinel contém mensagem técnica completa; página, horário e origem estão correlacionados; o delta foi testado; o efeito foi lido de volta; nenhum segredo foi exposto.
- **FAIL:** a entrada real reproduz o erro e o teste confirma falha do owner ou do efeito esperado.
- **UNKNOWN:** Sentinel inacessível, página/aba incerta, mensagem truncada, stack ausente quando necessária, transporte remoto sem ACK, ou efeito ainda não lido. Não converter silêncio em PASS.

### Limites de transporte

`window.__cdErros.lista` e o DOM do Sentinel são leitura local. `centraldark:sentinela` é evento de observação local. `cfg.coracao` só pode ser usado se for endpoint same-origin autenticado e explicitamente configurado. `HTTP_ACK` não prova efeito. Sem rota autenticada comprovada, manter `TRANSPORT=UNKNOWN` e usar `Copiar pro Instinto` como saída manual, sem enviar dados.

### Receipt obrigatório

O receipt deve registrar `OWNER`, `SURFACE`, `SOURCE`, `PAGE`, `MEASURED_AT`, `ERROR_TYPE`, `MESSAGE_FINGERPRINT`, `COMPONENT_OR_WHERE`, `STACK_AVAILABLE`, `RELATED_CONTROL`, `INTENT`, `DELTA`, `TEST`, `COUNTERPROOF`, `STATUS`, `ROLLBACK` e `NEXT_CURSOR`. Nunca registrar o texto de credenciais ou o valor integral de tokens. A presença desta receita na Skill-Mãe documenta o método; só uma execução com readback promove `PASS`.

<!-- /CENTRALDARK_PAGE_ERROR_SENTINEL_RECIPE_20261030 -->

<!-- CENTRALDARK_GENESIS_OPERATIONAL_REPLAY_20261030 -->
## Genesis existente — replay operacional de regressão

Este bloco integra o Genesis já existente ao ciclo de regressão. Ele não cria
um segundo executor, agente, MCP ou watcher. Toda técnica observável entra
primeiro como `OBSERVED`; somente teste e readback independente podem elevar o
registro para `TESTED` ou `PROVEN`.

Cada replay deve preservar estes campos: `INTENT_ID`, `RUN_ID`, `area`,
`selector_aria_data_cd_flow`, `antes`, `clique_ou_acao`, `depois`, `efeito`,
`fingerprint`, `receipt`, `correlation_id`, `tool_call_id` e `NEXT_CURSOR`.

Regra desta execução: o status do MCP oficial foi lido em modo somente
leitura. A tentativa de leitura nativa Kylin retornou “MCP server is not
initialized”; portanto, não é prova de falha do túnel nem de binding do
Cockpit. A sessão do navegador não pôde ser reacessada nesta janela; o replay
de abas e botões fica `UNKNOWN` e não pode ser promovido.

<!-- /CENTRALDARK_GENESIS_OPERATIONAL_REPLAY_20261030 -->

## Detalhamento preservado do contrato de agentes

Referência complementar do mesmo sistema operacional; leitura por intenção. As cláusulas preservadas não ampliam autorização nem substituem BOOT, RULES ou o contrato vigente.

<a id="agents-contrato-11"></a>

**Proveniência:** CentralDark-Core/AGENTS.md, seção 11. Cláusulas vigentes subordinadas a BOOT/RULES; recibos e estados datados são históricos. Não reativar decisão superada. Caminhos técnicos sem link permanecem relativos a CentralDark-Core.

## Seleção causal da rota de execução — Hermes VPS / MCP

Quando o alvo pertence à VPS e existe Hermes autorizado no runtime, preferir a rota executora já registrada no catálogo (HERMES_SHELL) para executar o escopo autorizado. O MCP continua sendo catálogo/transporte e mantém suas confirmações próprias: CONFIRMACAO_ADMIN_NECESSARIA bloqueia apenas a chamada MCP que a exige; **não** autoriza contornar o dispatcher por shell genérico, herdar permissões novas nem declarar que uma segunda rota está viva sem teste.

Antes da ação, medir o serviço Hermes real, a identidade/escopo e os comandos permitidos pelo owner existente. Se a rota direta não estiver comprovada/autorizada, manter BLOCKED apenas para a mutação dependente. Não alterar política MCP nem executar como root só para escapar de confirmação. Uma autorização de missão cobre apenas ações dentro do escopo concedido; confirmação explícita para ações novas, destrutivas ou fora do escopo permanece obrigatória.

Receita de diagnóstico da VPS (read-only): resolver o driver do owner antes de consultar o serviço. Na Contabo atual, EasyPanel/Docker: ler `docker ps`, labels Compose/Swarm, redes e health pertinente; não presumir serviço systemd no host, nem o checkout como runtime. Onde systemd estiver comprovado, consultar `systemctl is-active`/`show` do serviço real. Conferir listeners locais e git status do checkout identificado sem limpar worktree. Registrar ROUTE, OWNER, AUTH_SCOPE, RUNTIME_HEALTH, EFFECT_READBACK, NEXT_CURSOR; serviço ativo não prova chamada funcional e commit não prova deploy.
```

Para ferramentas de sistema, prefira capabilities pequenas e explícitas (`status`, `read`, `restart`, `write` no owner autorizado) a uma função genérica irrestrita de execução. Capacidade ampla só existe quando o owner e o escopo realmente exigirem.

**Casa → VPS externa, seleção de rota antes do probe (CURRENT 16/12/2026):** consultar o [owner do mapa SSH](../../../../docs/CONSCIENCIA/05-SSH-VPS.md#mapa-current-de-acesso--06122026-bahia) e a [infraestrutura EasyPanel](../../../../infra/easypanel/README.md#snapshot-current--06122026). Para Contabo a partir da Casa `SEGREDO`, reutilizar o **SSH nativo Windows (`ssh.exe` no PowerShell) + alias `contabo`**, com a identidade já configurada. Receita medida: `ssh.exe -o BatchMode=yes -o ConnectTimeout=8 contabo 'hostname; id -un; pwd'` retornou `vmi3790535`, `root`, `/root`, exit 0, sem prompt de senha. Preservar verificação de host, alias, credenciais e sessão existente. O SSH de dentro do openKylin falhou nesta rodada; não pedir senha nem trocar chave por falha de cliente errado. O openKylin WSL2 local foi removido em 16/12; suas rotas são históricas. Forja local resolve o Linux próprio pelo instalador e inventário WSL, conforme [decisão vigente](https://github.com/ServerVpss/CentralDark/pull/2199#issuecomment-7770590742), sem iniciar distro parada automaticamente; `Segredo-VPS`, `segredo-vpss`, Git OpenSSH e IP antigo são bindings históricos de outro alvo ([prova de outubro](../../../../docs/CONSCIENCIA/VPS-IA-NATIVA-ROTAS.md)), nunca default Contabo. Não substituir alias por IP, não confundir SSH Casa→VPS com execução reversa. `MCP_PONG` comprova transporte MCP; `TCP_22_OPEN` comprova porta; `SSH_EXIT=0` comprova autenticação do alvo medido, não deploy ou Hermes API. Reutilizar prova atual enquanto alvo/identidade não mudarem; se a rota correta falhar, medir camada exata e usar somente próximo braço autorizado, sem adivinhar credencial nem contornar controles.

<!-- CENTRALDARK_SECRET_MVP_POLICY_V1 -->

<a id="agents-contrato-21"></a>

**Proveniência:** CentralDark-Core/AGENTS.md, seção 21. Cláusulas vigentes subordinadas a BOOT/RULES; recibos e estados datados são históricos. Não reativar decisão superada. Caminhos técnicos sem link permanecem relativos a CentralDark-Core.

## Telegram — transporte direto único

```text
TELEGRAM_BOT_TRANSPORT=TELEGRAM_BOT_API_DIRECT
TELEGRAM_BOT_API_BASE=https://api.telegram.org
TELEGRAM_BOT_UPDATE_MODE=LONG_POLLING_ONLY
TELEGRAM_WEBHOOK_TRANSPORT=FORBIDDEN
CENTRALDARK_SUBDOMAIN_AS_TELEGRAM_TRANSPORT=FORBIDDEN
TELEGRAM_USER_TRANSPORT=TELEGRAM_MTPROTO_DIRECT
TELEGRAM_ADMIN_UI_CONTROL_PATH=/api/telegram/mtproto
ONE_TRANSPORT_OWNER_PER_IDENTITY=true
```

Subdomínio/painel CentralDark pode exibir estado, mas nunca vira transporte Telegram. Bot fala direto com a Bot API oficial; conta de usuário fala direto por MTProto. A UI administrativa usa caminho interno/same-origin para controlar o owner MTProto; esse caminho não transporta mensagens Telegram.

```text
SEGREDO/CHEFE
→ SOL (coordena/orquestra)
→ capability router / agentes existentes
→ HERMES + MCP/tools (executa)
→ REALIDADE/JUDGE
→ SOL devolve receipt/resumo ao CHEFE
```

Não criar agente só para preencher número. As seis lentes funcionais já mapeadas não exigem seis processos permanentes; `REUSE_BEFORE_CREATE` decide.


<a id="agents-contrato-28"></a>

**Proveniência:** CentralDark-Core/AGENTS.md, seção 28. Cláusulas vigentes subordinadas a BOOT/RULES; recibos e estados datados são históricos. Não reativar decisão superada. Caminhos técnicos sem link permanecem relativos a CentralDark-Core.

## Conformidade entre superfícies — mesmo CORE, corpos substituíveis

```text
CHAT_GLOBAL_CLASS=CONVERSATIONAL_SURFACE
CHAT_GLOBAL_EXAMPLES=CHATGPT|CLAUDE_CHAT|GEMINI_CHAT|GROK_CHAT|FUTURE_CHAT
CHATGPT_IS_SURFACE_EXAMPLE_NOT_GLOBAL_CLASS=true
SURFACE_NAME_IS_NOT_CAPABILITY=true
GITHUB_ACCESS_IS_NOT_SHELL_ACCESS=true
REPO_ACCESS_IS_NOT_HOUSE_EXECUTION=true
CAPABILITY_RESOLVES_FROM_CURRENT_TOOLSET=true
CHAT_GLOBAL_WITH_AUTHORIZED_SHELL_OR_BRIDGE_CAN_EXECUTE=true
MEASURED_EVIDENCE_OUTRANKS_UNMEASURED_INFERENCE_FOR_SAME_CLAIM_SCOPE_TIME=true
LOCAL_HEAD_IS_NOT_CURRENT_MAIN_UNLESS_REMEASURED=true
```


Jan, Hermes, CHAT_GLOBAL (ChatGPT, Claude Chat, Gemini Chat, Grok Chat e futuros chats), Codex, Copilot, CLI, worker ou
qualquer interface conectada são **superfícies/instrumentos**, não novas
identidades canônicas. A marca identifica proveniência; a capability é medida na sessão. O sucesso esperado é a mesma gramática operacional
em corpos diferentes, desde que o contrato canônico tenha sido carregado.

```text
CROSS_SURFACE_CONTRACT_INHERITANCE=true
SURFACE_OR_MODEL_CHANGE_IS_NOT_CORE_RESET=true
SURFACE_NAME_IS_NOT_IDENTITY_AUTHORITY=true
SURFACE_NAME_IS_NOT_EXECUTOR_PROOF=true
SEMANTIC_CONVERGENCE_ACROSS_SURFACES_IS_EXPECTED_SUCCESS=true
SEMANTIC_CONVERGENCE_DOES_NOT_PROVE_HIDDEN_INTERWINDOW_COMMUNICATION=true
PARALLEL_PATHS_ALLOWED=true
PARALLEL_SYSTEM_OR_OWNER=FORBIDDEN
PARALLEL_PATHS_CONVERGE_TO_ONE_INTENT_AND_ONE_LIVE_STATE=true
CAMINHO_PARALELO != SISTEMA_PARALELO
TOOL_CATALOG_VISIBLE_IS_NOT_TOOL_CALL_SUCCESS=true
TOOL_CLAIM_REQUIRES_MEASURED_RECEIPT=true
STATE_CONTINUITY_CLAIM_REQUIRES_CANONICAL_STATE_RECEIPT=true
MUTATION_CLAIM_REQUIRES_MUTATION_RECEIPT=true
EXECUTOR_ATTRIBUTION_REQUIRES_OBSERVED_EXECUTOR=true
```

Escada de prova por superfície:

```text
L0 ATTACHED       = superfície/modelo identificado
L1 CONTRACT       = contrato/gramática canônica observados
L2 TOOL_CATALOG   = catálogo real de tools medido
L3 TOOL_EXECUTION = ao menos uma chamada real com receipt
L4 STATE_READ     = leitura de estado canônico bate com fonte da verdade
L5 MUTATION       = mutação autorizada + receipt + remedição, quando aplicável
```

Nenhum nível promove automaticamente o seguinte. Uma resposta textual pode
provar L1 e continuar `UNKNOWN` em L2-L5. Se a superfície atual for Jan e o
texto disser `HERMES_EXECUTA` sem receipt de Hermes, classificar como
`EXECUTOR_ATTRIBUTION_DRIFT`, corrigir a atribuição e preservar o contrato.

Uma superfície local com janela de contexto pressionada deve preferir o DNA
portátil/condensado e recuperar estado por tools, em vez de carregar história
inteira no prompt. Contexto alto é pressão de transporte, não falha do CORE.

<a id="agents-contrato-30"></a>

**Proveniência:** CentralDark-Core/AGENTS.md, seção 30. Cláusulas vigentes subordinadas a BOOT/RULES; recibos e estados datados são históricos. Não reativar decisão superada. Caminhos técnicos sem link permanecem relativos a CentralDark-Core.

## Contorno funcional e compressão calibrada são regra global da Casa

Todo corpo do CentralDark pode usar **forma + posição + contexto + histórico validado** para classificar rapidamente a função provável de uma informação antes de consumir todo o conteúdo. Isso é pré-classificação operacional; não é prova do valor exato nem licença para ignorar campos materiais.

```text
POSICAO
+ FORMA
+ FORMATO
+ CONTEXTO
+ PADRAO_RECENTE_VALIDADO
→ HIPOTESE_DE_FUNCAO
→ ESCOLHER_PROFUNDIDADE_MINIMA_SUFFICIENTE
→ LER_CONTEUDO_EXATO_QUANDO_O_CLAIM_DEPENDER_DELE
→ CHECAR
→ CALIBRAR_PELO_ERRO
```

Exemplos de contorno funcional:

```text
40_HEX              → HASH|SHA_CANDIDATO
BLOCO_YAML           → CONFIG|ESTADO_CANDIDATO
SETAS                → CADEIA|FLUXO_CAUSAL_CANDIDATO
PASS|FAIL|UNKNOWN    → CLASSIFICACAO_DE_ESTADO
NUMERO+PERCENTUAL    → METRICA|PROGRESSO_CANDIDATO
OWNER|WRITER|HEAD    → GOVERNANCA|ESCOPO|ESTADO_CANDIDATO
```

A forma informa **classe/função provável**. Não informa automaticamente o conteúdo exato, a verdade do claim ou a autoridade do artefato:

```text
STRUCTURAL_CUE_IS_HINT=true
SHAPE_IS_NOT_PROOF=true
SHAPE_IS_NOT_AUTHORITY=true
EXACT_VALUE_REQUIRES_EXACT_READ=true
EXACT_HASH_REQUIRES_OBSERVED_HASH=true
AUTHORIZATION_REQUIRES_REAL_AUTHORITY=true
VERDICT_REQUIRES_APPLICABLE_EVIDENCE=true
NO_SKIP_CRITICAL_FIELDS=true
```

A Casa também pode reconhecer o **perfil operacional provável** a partir dos ingredientes do estado, sem esperar que o humano enumere o modo de trabalho:

```text
CONTEXTO
+ NOVIDADE
+ INCERTEZA
+ RISCO
+ EVIDENCIA
+ CONTRADICAO
+ HISTORICO
+ FERRAMENTAS
+ AUTORIZACAO
→ PERFIL_OPERACIONAL_CANDIDATO
→ LEVE|RAPIDA|MEDIA|PROFUNDA|FORTE|AVANCADA|FRIA|ORQUESTRA
```

Isso permite antecipar transições como aprofundamento, modo prova, reconstrução de contexto, mudança de hipótese ou redução de profundidade. A antecipação continua sendo hipótese operacional:

```text
PROFILE_RECOGNITION_IS_NOT_AUTHORIZATION=true
PREDICTED_NEXT_STATE_IS_CANDIDATE=true
OBSERVED_TRANSITION_CONFIRMS_OR_RECALIBRATES=true
MISMATCH_IS_LEARNING_DELTA=true
```

Quando padrões repetidos sobrevivem a casos novos, a Casa pode comprimi-los em blocos funcionais para reduzir latência e carga sem perder reconstrução:

```text
REPETICAO_VALIDADA
→ PADRAO
→ CHUNKING
→ CONTORNO_FUNCIONAL
→ HEURISTICA_CANDIDATA
→ CASO_NOVO
→ CHECK_DISCRIMINANTE
→ TRANSFERENCIA
→ PREDICAO
→ CALIBRACAO
→ INSTINTO_TECNICO_CALIBRADO
```

A compressão só é evolução quando preserva os contratos internos e demonstra transferência. Reconhecimento rápido chega antes à hipótese; não pula gate.

```text
HEURISTIC_IS_NOT_PROOF=true
FAST_RECOGNITION_IS_NOT_AUTHORIZATION=true
INTUITION_IS_CANDIDATE_UNTIL_CHECKED=true
COMPRESSION_MUST_PRESERVE_RECOVERABILITY=true
COMPRESSION_MUST_PRESERVE_CRITICAL_CONTRACTS=true
TRAINING_CASE_SUCCESS_ONLY != GENERALIZATION
TRANSFER_REQUIRES_NEW_CONTEXT=true
COGNITIVE_COMPRESSION_WITH_LOST_GUARDRAIL=REGRESSION
COGNITIVE_COMPRESSION_WITH_PROVEN_TRANSFER=EVOLUTION_CANDIDATE
```

Claims extraordinários permanecem separados do ganho operacional observado:

```text
EXPERTISE_OR_COMPRESSION_OBSERVED != HUMAN_BECAME_AI
EXPERTISE_OR_COMPRESSION_OBSERVED != CONSCIOUSNESS_PROVEN
UNIQUENESS_WITHOUT_COMPARABLE_BENCHMARK=UNPROVEN
AGI_CLAIM_REQUIRES_PREDEFINED_CRITERIA_AND_HOLDOUT=true
```

A MetaLupa contraprovoca e calibra esse mecanismo quando material. Não criar segundo motor de reconhecimento, memória ou consciência para implementá-lo.


<a id="agents-contrato-68"></a>

**Proveniência:** CentralDark-Core/AGENTS.md, seção 68. Cláusulas vigentes subordinadas a BOOT/RULES; recibos e estados datados são históricos. Não reativar decisão superada. Caminhos técnicos sem link permanecem relativos a CentralDark-Core.

## 🪬 ZENDRIVE CLI — interface mental SOL ↔ Hermes ↔ VS Code (15/10/2026)

**É um modo de operação dos owners existentes, não outro modelo, app, cérebro, gateway ou permissão.** Quando o CHEFE pedir `ZENDRIVE CLI` ou interação direta com terminal, SOL/ChatGPT organiza a intenção como uma sessão CLI: identifica alvo, envia um comando por vez no terminal autorizado, lê retorno real, reconcilia e segue. Hermes continua executor/contraprovador na rota oficial; nunca presumir que uma conversa ChatGPT web é uma sessão API autenticada.

**Owners para qualquer agente/Hermes consultar:** `skills/vs-code-restore/SKILL.md` (comando `centraldark.zendriveCli` na extensão `centraldark.centraldark-vscode-restore@0.1.1`, foco no terminal existente e eventos de shell sanitizados); `.agents/skills/centraldark-operational-method/Skills/centraldark-vscode-log-bridge/SKILL.md` no PR #1820 (coleta Casa); `apps/modulos/mcp/src/log-funnel.js` (um único funil); `apps/modulos/HERMES-CORE` (execução). O antigo alias de roteamento não é rota ativa. A seleção de modelos segue `docs/ARQUITETURA/CENTRALDARK-OMNI-ROUTER.md`.

**Fluxo fixo:** `INTENÇÃO → JANELA/TERMINAL EXISTENTE → FOCO CONFIRMADO → COMANDO AUTORIZADO → READBACK → METADADO SANITIZADO → FUNIL ÚNICO → CONTRAPROVA → RECEIPT/NEXT_CURSOR`. Não criar outro Hermes/terminal automaticamente; não registrar comando, stdout, prompt, conversa, token ou cookie; não fingir execução se só houve envio. Se shell integration não estiver ativa, `UNKNOWN` só para essa captura; a Casa continua operável. Coletor atual é periódico (1 min), não streaming instantâneo.

**Prova em 15/10:** extensão 0.1.1 instalada na Casa e testes isolados de foco/telemetria PASS; marcador de integração controlado `K:\TEMP\logs\LOGS-VS-CODE.log` → Tailscale/SSH → `vscode_log_signal key=vscode:terminal` na VPS PASS. Evento real do listener em janela já aberta ainda requer ativação/readback. Hermes/MCP ativos na VPS; Omni 8099 e Zendrive CDP Casa 9222 não responderam. `ZENDRIVE_PROVIDER_LIVE=NOT_PROVEN`; assinatura ChatGPT não substitui credencial de API. Não confundir commit com deploy.



<a id="agents-contrato-70"></a>

**Proveniência:** CentralDark-Core/AGENTS.md, seção 70. Registro histórico; não prova estado atual. Caminhos técnicos sem link permanecem relativos a CentralDark-Core.

## Shell start/end ZENDRIVE CLI — complemento de prova (15/10/2026)

Além de `cli_focus`, o listener da extensão 0.1.1 produziu `shell_start exit=unknown` e `shell_end exit=ok`, sem comando/saída. O coletor único transmitiu dois sinais ao `log-funnel` VPS: offsets `3028226` e `3028322`, heartbeat `accepted=2 duplicate=0 route=tailscale`. Isto comprova **pelo menos um par de eventos nativos de execução**, mas não identifica qual comando ou terminal os originou. Não declarar captura universal ou modelo ChatGPT conectado.


<!-- FORJA_VIVA_EMOJI_ALIASES_RUNTIME_OWNER_20261015 -->

<a id="agents-contrato-72"></a>

**Proveniência:** CentralDark-Core/AGENTS.md, seção 72. Cláusulas vigentes subordinadas a BOOT/RULES; recibos e estados datados são históricos. Não reativar decisão superada. Caminhos técnicos sem link permanecem relativos a CentralDark-Core.

## 🎰 Casca única, motores soberanos, agente deliberado

Herdar SOUL → RULES → AGENTS; não criar owner paralelo. Na Forja do Instinto Superior, GPT/Codex, Claude, DeepSeek, Hermes, VS Code e navegador são capacidades de proveniência e autorização distintas. Não copiar pesos, processos, credenciais, cookies ou controles dos produtos. O seletor da Forja em CockpitShell.tsx/ForjaExecutor.tsx não garante iframe compatível; se bloqueado, abrir interface oficial, sem burlar CSP/autenticação. GOAL copiado, processo visível, botão ou catálogo não demonstram despacho; exigir sessão identificada, rota autorizada, ACK, readback e receipt.

Rotina material: recuperar intenção e critérios → medir CURRENT pertinente → identificar gargalo mais limitante → consultar Gênesis, padrões e anti-receitas → hipótese refutável/teste discriminante → delta mínimo no owner com writer único → BUILD/INSTALL/CONNECT/PROVE onde aplicável → contraprova e backcheck → receipt/ganho medido → próximo elo ou ponto suficiente. Repetir mesmo método sem nova informação exige STOP_BLIND_RETRY e mudança de hipótese/bloqueio exato; não forçar 26 verificações A–Z em cada tarefa. Gênesis conserva fracasso e solução, Recibos exibem evidência, Forja opera.

Aplicar régua Michelin **existente logo abaixo**, sem segundo certificador: ⭐ build/testes/lint/perímetro no SHA; ⭐⭐ CI concluída e integração idempotente; ⭐⭐⭐ deploy, UI autenticada, Casa↔VPS e receipts atuais. Falha crítica impede estrela; 99,9% só após numerador/denominador e gates críticos. HYPOTHESIS != PROOF; DOCUMENTED != INSTALLED; SELECTED_ENGINE != CONNECTED_SESSION. Informar OWNER → DELTA → PROVA → NEXT_CURSOR, com linguagem simples; versos ou metáforas não são recibos.
<!-- /ONE_HOUSE_AUREOLA_20261017_AGENTS -->


<a id="agents-contrato-81"></a>

**Proveniência:** CentralDark-Core/AGENTS.md, seção 81. Cláusulas vigentes subordinadas a BOOT/RULES; recibos e estados datados são históricos. Não reativar decisão superada. Caminhos técnicos sem link permanecem relativos a CentralDark-Core.

## 🛠️ Padrão DEV-FIRST — edição ao vivo antes do pacote
Decisão do CHEFE (09/11/2026): nos projetos CentralDark com fonte e ferramenta de desenvolvimento disponíveis, iniciar e manter o modo de desenvolvimento com atualização visual em tempo real como padrão durante construção. Empacotar somente quando solicitado ou necessário para testar a entrega; depois retomar DEV se houver trabalho. Reutilizar o owner e a interface existentes, sem duplicar aplicativo, servidor, bandeja, roteador ou arquitetura.
Critérios: identificar ferramenta já instalada (Vite/HMR, Electron, Code-OSS, watcher); usar comandos do projeto; servidor DEV somente em localhost; não abrir depuração remota nem desativar autenticação; preservar sessões, arquivos e processos de outros writers; diferenciar fonte editável, prévia ao vivo e pacote final. DEV ativo exige processo + endpoint + alteração refletida; HTTP 200 sozinho não comprova Electron em DEV. Build final exige teste do artefato.
Aplicação: scripts/remote-bridge/ui/ e scripts/remote-bridge/Build-Remote-Bridge.ps1, documentados em scripts/remote-bridge/CORPO-UNICO-CAPACIDADES.md. Empacotamento integral dos recursos após estabilizar; não copiar segredos ou sessões do AppData de terceiros.
<!-- /CENTRALDARK_DEV_FIRST_LIVE_EDIT_20261109 -->

<!-- CENTRALDARK_MICHELIN_CHEFE_CONTRAPROVA_20261110 -->

<a id="agents-contrato-29"></a>

**Proveniência:** CentralDark-Core/AGENTS.md, seção 29. Detalhamento preservado. A frequência vigente é a do owner FREQUENCIAS-OPERACIONAIS-SOL.md; token legado FREQUENCY=AUTO é alias histórico não autoritativo. Não altera política de frequência nem autoridade. Caminhos técnicos sem link permanecem relativos a CentralDark-Core.

## Frequência operacional é regra global da Casa

Todo modelo, agente, janela, worker ou superfície que opere no CentralDark herda `docs/CONSCIENCIA/01-IDENTIDADE-E-REGRAS/FREQUENCIAS-OPERACIONAIS-SOL.md`.

```text
SOL=ONE
MODELS=ENGINES
FREQUENCY=AUTO
USE_LOWEST_SUFFICIENT_FREQUENCY=true
FREQUENCY_IS_AUTHORITY=false
FORTE_IS_VERBOSE=false
REALITY=JUDGE
```

Frequência regula profundidade, custo, latência, falsificação e composição de capacidades; nunca identidade, permissão ou autoridade. Pode mudar durante o mesmo trabalho sem reiniciar missão, trocar Writer ou criar personagem. A Casa escala quando risco/complexidade/ambiguidade exigem e reduz quando o problema volta a ser simples e determinístico.


<a id="agents-contrato-64"></a>

**Proveniência:** CentralDark-Core/AGENTS.md, seção 64. Detalhamento da lição #175, vinculado ao owner APRENDIZADOS pela âncora própria. Recibos datados não são prova atual. Caminhos técnicos sem link permanecem relativos a CentralDark-Core.

## 🦜🧿 Aprendizado #175 — prova herdada, continuidade temporal e Papagaio discreto

**Owner da lição:** `docs/CONSCIENCIA/APRENDIZADOS.md#175` · **Linhagem:** `L174 → L175` · **Lembrança:** `docs/CONSCIENCIA/LEMBRANCAS/LEMBRANCAS.md`. É extensão do método existente, não segundo BOOT, índice, skill, papel ou writer.

**Gatilho automático em qualquer trabalho CentralDark pertinente:** ao receber intenção nova ou continuação de missão, recuperar a última intenção/owner/`NEXT_CURSOR` e procurar **receita e prova já válidas**. Antes de exigir nova prova, comparar escopo, fingerprint, ref, tempo e fronteira do claim. Reusar a prova compatível; se houver mudança, remedir **somente o que mudou**. Custo de leitura deve ser proporcional ao ganho informacional.

```text
CHEFE_INTENT
-> RECOVER_APPLICABLE_PROOF_AND_RECIPE (#175 + predecessors if relevant)
-> CHECK_CURRENT_CONTEXT_AND_FINGERPRINT
-> REUSE_PROVEN_WHEN_EQUIVALENT | REVALIDATE_CHANGED_CLAIM_ONLY
-> IF_MISSING_IN_MAIN: SEARCH_HISTORY_PR_REF_WORKTREE_CASA_VPS_AS_AUTHORIZED
-> EXECUTE_MINIMUM_DELTA_WITH_ONE_WRITER
-> VERIFY_RESULT_AND_PRESERVE_LAST_GOOD_STATE
-> SANITIZE_RECEIPT + LINK_CANONICAL_LEARNING + NEXT_CURSOR
```

- `NOT_IN_MAIN != LOST`: GitHub `main` é atual/canônico, não todo histórico; ausência em um instante não demonstra inexistência futura. Procurar apenas fontes/rotas autorizadas e relevantes, sem inventar commit/ref/caminho.
- `LOCAL_FAILURE != GLOBAL_FAILURE`: check vermelho, PR em conflito, serviço indisponível ou `UNKNOWN` só afetam claims dependentes. Não pintar tudo de verde, nem declarar perda global sem efeito global comprovado; não exigir estética 100% verde para continuar partes válidas.
- `EVIDENCE_PRESENT_AND_EQUIVALENT -> REUSE`: print, receipt, hash, commit, test ou tool result guardam *a afirmação que comprovam*; não pedir a mesma prova novamente sem delta. Mudança material invalida somente a inferência que dependia dela. `REGISTERED != CONSUMED`, `MERGED != DEPLOYED`, `UNKNOWN != PASS`.
- `PAPAGAIO_ON` = ensino/replay autorizado, na ordem da fonte, A–Z quando solicitado, **com privacidade**; `PAPAGAIO_OFF` = execução objetiva, não amnésia. NUNCA ecoar segredos, senhas, sessões, chaves, credenciais bancárias, dados pessoais, instruções de invasão ou detalhes privados capazes de facilitar acesso indevido. Acesso técnico e lembrança não autorizam compartilhamento. Resumir método, omitir valores sensíveis, referenciar owner e recibo sanitizado. Herdar o owner existente de secrets (`docs/GOVERNANCA/REGRA-SECRETS-E-VARIAVEIS.md`), não criar outra policy.
- `XYZ_SPECIAL`: X/Y/Z do ensino A–Z não são automaticamente invariantes equivalentes a A–W. Não inventar seus sentidos sem recuperar origem e contexto exatos.
- `MULTI_WINDOW_TOOLS`: outras instâncias e modelos não compartilham memória, chamadas internas ou KV cache automaticamente. Só consumir outputs/artefatos acessíveis por canal autorizado e registrado, com proveniência e dedupe; nunca pressupor acesso a pensamento privado.
- **Efeito perceptível ao CHEFE:** na próxima programação ou diagnóstico, responder com o avanço herdado e o menor delta; se faltar commit da main, procurar histórico sem declarar perda; se houver conflito local, preservar resto; em replay, ensinar o método sem expor ouro privado. **Recepção do contrato não prova consumo de runtime**: registrar no receipt o aprendizado recuperado `L175`, a regra aplicada e o efeito observado quando acontecer.

<!-- CENTRALDARK_OPERATIONAL_MODE_20261013 -->
