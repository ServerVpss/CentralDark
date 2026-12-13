# Checkpoint único — Segredo Agente Remoto

> Owner: produto Segredo Agente Remoto. Este é o arquivo de continuidade da missão, não uma nova governança nem um substituto do RASTRO/HUD canônico.

## Contrato permanente de continuidade (decisão do CHEFE)

**!COMPACTAR / !CHECKPOINT / !CHECKPOINTS:** consumir [RULES — COMPACTAR](../../../RULES.md#compactar). Este é o checkpoint único do módulo: preservar intenção, critérios, estados do roadmap/checklist, último PASS, provas, recibos, pendências e NEXT_CURSOR na síntese; detalhes materiais permanecem recuperáveis no mesmo RASTRO/owner. Não substituir histórico, alterar missão ativa, criar arquivo concorrente ou declarar conclusão por compactação. Novo chat recupera o mesmo arquivo pelo BOOT e revalida somente estado material alterado. <!-- CENTRALDARK_COMPACTAR_CONTINUIDADE_20261210 -->


1. Usar sempre este mesmo arquivo, ao lado da pasta fonte do produto. Não criar CHECKLIST-2, ROADMAP-V2, arquivos por agente/data/fase ou cópias ativas concorrentes.
2. Na entrada, ler BOOT → LEIA → owner → este checkpoint → RASTRO da missão. Recuperar o último estado comprovado, HEAD, provas e NEXT_CURSOR. Se a missão estiver EM_ANDAMENTO ou PENDENTE, retomá-la sem limpar nem reiniciar o checklist.
3. Um escritor por escopo. Atualizar este arquivo após cada delta material: intenção, ação, motivo, arquivos, comando/versão, exit code, evidência, contraprova, SHA/recibo e próximo passo. Manter roadmap e checklist coerentes; UNKNOWN nunca é PASS.
4. Ao alcançar o FIXED_POINT, concluir todos os critérios obrigatórios e marcar ROADMAP=CONCLUIDO e CHECKLIST=CONCLUIDO. Preservar o estado final completo, com receitas reproduzíveis, limitações resolvidas e links de prova. Commitar pelo fluxo Git vigente, conferir a revisão publicada na MAIN e o readback. Não substituir um snapshot final ainda não preservado.
5. Uma nova arquitetura só inicia após a anterior estar concluída e preservada na fonte da verdade. Registrar o commit final anterior, recuperar a última arquitetura funcional e suas receitas. Reutilizar este MESMO caminho: substituir apenas o bloco da missão corrente por novo GOAL, roadmap e checklist do delta. Manter este contrato, links dos owners e referência ao último snapshot concluído. Não acumular roadmaps antigos no arquivo ativo. O histórico Git preserva as versões anteriores; nunca reescrever ou apagar esse histórico.
6. Consolidar aprendizado e arquitetura funcional nos owners existentes (ARCHITECTURE.md, INSTALLATION.md, testes e receitas pertinentes). Cada receita deve indicar propósito, pré-requisitos, revisão, caminho relativo, comando, resultado esperado, prova real, contraprova e rollback. Referenciar a receita, não duplicá-la nem inventar PASS. Não apagar código, dados, provas, receitas ou documentação funcional quando reiniciar o checklist.
7. Em handoff, gravar e reler o mesmo checkpoint e o RASTRO/HUD correspondente. A nova sessão lê o arquivo e continua pela primeira pendência causal; não troca de método por mudança de agente. Se MAIN ou gates estiverem bloqueados, preservar o candidato, registrar a fronteira e manter a missão PENDENTE. A publicação de documento não comprova integração do consumidor nem deploy.

8. **Checklist vivo e inventário incremental (decisão do CHEFE, 12/12/2026):** o ROADMAP ordena as fases e suas dependências; o CHECKLIST deste mesmo arquivo contém os itens executáveis e candidatos descobertos; o CHECKPOINT conserva a posição, último PASS, prova e NEXT_CURSOR. Não são três inventários. Antes de agir, ler o item e registrar escritor/ambiente; ao encontrar candidato material, anexá-lo ao item responsável com ID estável, arquivo/linha ou referência verificável, SHA/ambiente, motivo, evidência, dependência, estado e próximo passo. Deduplicar pelo owner e ID; referenciar de outro módulo sem duplicar a tarefa. 🟢 APROVADO = prova aplicável; 🟡 PENDENTE = descoberto, em execução, bloqueado ou sem prova (explicitar subestado); 🔴 FALHOU = falha observada, conservar causa/prova até correção e contraprova; ⚪ FUTURO = não iniciado. Candidato não validado não é falha nem PASS. Registrar descarte motivado com prova, não excluir silenciosamente. Atualizar após cada descoberta/delta/teste e antes de entrega ou handoff, sem depender do encerramento da missão. Respeitar sequência causal; paralelismo apenas entre itens independentes, um escritor por escopo. Informar CHEFE de bloqueios materiais e avanço consolidado, não esperar autorização redundante. A mesma versão lógica do checklist deve existir no caminho do owner em DEV CASA/DEV VPS aplicável e GitHub pelo PR equivalente; registrar ref/SHA e reler ambos, não criar arquivo concorrente nem substituir o RASTRO. Divergência de publicação, sincronização ou prova fica PENDENTE com cursor; preservar WIP e último verde. O PR registra recibos e referencia IDs/revisões do checklist, não mantém uma segunda lista autônoma. Contar critérios-pai e candidatos separadamente; só concluir o pai com todos os critérios aplicáveis comprovados.


Histórico: a partir da raiz Git, `git log --follow -- CentralDark-Core/apps/modulos/checkpoint/segredo-agente-remoto.md` e `git show <SHA-final>:CentralDark-Core/apps/modulos/checkpoint/segredo-agente-remoto.md`. Não usar reset destrutivo, force push ou apagar commits para iniciar outro ciclo.

## Missão corrente — unificação e evolução da arquitetura

```yaml
INTENT_ID: CENTRALDARK_REMOTE_AGENT_HALO_RADEON
GOAL: Unificar o Segredo Agente Remoto, compilar, testar e validar visualmente
STATUS: EM_ANDAMENTO
ROADMAP: EM_ANDAMENTO
CHECKLIST: EM_ANDAMENTO
REPO: ServerVpss/CentralDark
MAIN_BASE: 5737e152d71d65c64ec7703c662c084efa6177ea
BOOT_BLOB: 6d374990c2d143f92a41affded3ea51950d37f69
LEIA_BLOB: bf655a95352755ea97b519cec5a463d9397c31af
OWNER_CURRENT: CentralDark-Core/apps/modulos/centraldark-halo-main
OWNER_TARGET: CentralDark-Core/apps/modulos/segredo-agente-remoto
PR_RASTRO: 2236
CHECKPOINT_PATH: CentralDark-Core/apps/modulos/checkpoint/segredo-agente-remoto.md
LAST_CLOSED_MAIN_SHA: PENDENTE_PRIMEIRO_CICLO
SOURCE_CANDIDATE: F:/.tmp/cd-segredo-agente-remoto-5737e152/segredo-agente-remoto
CHECKLIST_PROVED: 9/36
FIXED_POINT: PENDENTE
R6_RECEIPT: https://github.com/ServerVpss/CentralDark/pull/2236#issuecomment-7663372455
R6_OBSERVED_MAIN: 9f3be54e9e0701b150b34dad168c340ed4a79102
R6_OBSERVED_PR_HEAD: 88882e3c891174d765e42b51c8480239afa46de6
NEXT_CURSOR: "A10.1 classificar falha de pareamento sem segredos; A17.2 contraprovar PATH; A17.3 integrar executor existente com M09.1; preservar último verde."
```

A referência CASA da bancada é observação local, não caminho obrigatório em outros ambientes. Resolver recursos por caminhos relativos ao owner e à raiz Git autorizada.

### Arquitetura-alvo e três raízes

Um produto e uma entrada React/Tauri/Rust. Halo é componente visual, não nome do produto. Preservar o motor Cua, UIA/WGC, Ragnarok, chat Hermes, Jarvis, Realtime e consentimento. SDK OpenAI, método visual inspirado no Sky e port MCP nativo são metas ainda não comprovadas; reutilizar contratos e motores existentes sem segundo executor.

```text
CentralDark-Core/apps/modulos/
  segredo-agente-remoto/
    src/
    src-tauri/
    assets/
    scripts/
    hooks/
    tests/
    docs/
  checkpoint/
    segredo-agente-remoto.md

%LOCALAPPDATA%/Programs/Segredo Agente Remoto/
  SegredoAgenteRemoto.exe
  uninstall.exe
  resources/

%LOCALAPPDATA%/CentralDark/AgenteRemoto/
  config/
  session/
  pairing/
  logs/
  state/
  receipts/
```

A raiz source definitiva e a organização persistente são TARGET, não migração já concluída. Manter com.centraldark.halo e contratos legados necessários enquanto a migração/rollback não estiverem provados. Instalação por usuário observada; escolha por máquina permanece dependente do NSIS real. Não copiar credenciais para Git, não duplicar daemon e não transformar identificação em autorização de acesso remoto.

### Roadmap

| Fase | Entrega | Estado |
| --- | --- | --- |
| 01 | Inventário e comparação das quatro fontes | APROVADO |
| 02 | MAIN recuperada e build corrigido | APROVADO |
| 03 | Identidade do executável compilado | APROVADO_BUILD |
| 04 | Consolidar funcionalidades exclusivas da C1 (A08–A12) | 🟡 EM_ANDAMENTO |
| 05 | Integrar SDK, Cua, percepção visual e motor MCP (A13–A18) | 🟡 EM_ANDAMENTO; A17.1 verde |
| 06 | Migrar estrutura e dados persistentes (A19–A23) | 🟡 PENDENTE |
| 07 | Testes integrados e validação visual nativa (A24–A31) | 🟡 EM_ANDAMENTO |
| 08 | Instalador NSIS, atualização e rollback (A32–A33) | ⚪ FUTURO |
| 09 | Reconciliação GitHub, receitas e entrega final (A34–A36) | 🟡 EM_ANDAMENTO |

### Checklist cumulativo (9/36 comprovados)

#### Fonte e identidade
- [x] 🟢 **A01** — Inventariar as quatro fontes.
- [x] 🟢 **A02** — Comparar arquivos por hash.
- [x] 🟢 **A03** — Recuperar os 167 arquivos da MAIN.
- [x] 🟢 **A04** — Corrigir os 23 erros ESLint.
- [x] 🟢 **A05** — Compilar SegredoAgenteRemoto.exe.
- [x] 🟢 **A06** — Conferir título de fonte e metadados do executável.
- [ ] 🟡 **A07** — Renomear o owner definitivo e reconciliar todas as referências.

#### Consolidação funcional
- [ ] ⚪ **A08** — Recuperar notificações exclusivas da C1.
- [ ] 🟡 **A09** — Reconciliar logs ao vivo.
- [ ] 🔴 **A10** — Reconciliar melhorias de pareamento.
  - A10.1 🔴 **Falha real de diagnóstico:** `scripts/dev-pairing-worker.mjs:29-32` usa catch vazio; `src-tauri/src/dev_pairing.rs:90-109` descarta stdout/stderr e retorna DEV_PAIR_TEST_FAILED. Revisão A04 exit 0; causa interna ainda UNKNOWN. Próximo delta: emitir código fixo permitido, saída limitada, sem tokens/mensagens brutas; testar valor inválido e falha fechada.
  - A10.2 🟡 **PAIRING-UX-01 — exibir código temporário no corpo do Agente Remoto (intenção corrigida pelo CHEFE):** [recibo corretivo #2236/7664534421](https://github.com/ServerVpss/CentralDark/pull/2236#issuecomment-7664534421) substitui o escopo proposto em #7664385667, preservado como histórico. DATA_ISO 2026-12-13T02:38:32.034Z, HEAD ff9232e48573, MAIN af69a5918edd. Owner `F:/.tmp/cd-segredo-agente-remoto-5737e152/motor-managed-candidate/overlay`: `src/components/BridgePanel.jsx:679-694,722-749` blob 51e5fc0acf8c525462e9b6361178290f0c74e65e já possui botão, `status.pairing.code`, action-receipt e pairing-options. `src-tauri/src/dev_pairing.rs:20-26,57-111` blob d9023641458f5bd597c978a8a9f06028238cce1a não entrega code no status DEV; `scripts/dev-pairing-worker.mjs:19-24` blob 137c4e5eea04fe85e811543e8d297b6c9c83b082 descarta notify, embora o motor `centraldark/pairing-test.mjs:40-65` blob 91f4d44a641771e78ac3b211c671c4a2f8486a7a gere o código. Fonte histórica CASA BridgePanel.jsx:343-361 blob aacded787964de639fb384d4bd6884459b71695d comprova a área inline. [Receita existente](../../../docs/DOMINIOS/API-CENTRALDARK.md#contraprova-real--npx-aprovado-pelo-responsável-28112026) preserva conferência, consentimento e revogação. Menor delta: reutilizar progresso/status existente, entregar somente código temporário vinculado ao owner/tentativa ativa e renderizar no campo inline já existente enquanto válido; limpar ao concluir, expirar, cancelar, falhar ou sair da conta. Sem logs de código, stdout bruto, novo botão, janela, retorno/deep link, executor ou alteração de autorização. Validar em DEV com fixture, espera/limpeza/isolamento e regressão de consentimento/revogação. Leitura CASA PIDs 51500/32408 e preflight 48208 exit0, 56 PRs, único writer #2236; hashes SHA256 no recibo. Preservar DEV_PAIR_TEST_PASSED e revogação informados no print; identidade do EXE instalado versus candidato e estado durante espera não comprovados. Implementação pendente; M07.2 só referencia este item. A10.1 e M12.3.3 permanecem independentes.
- [ ] ⚪ **A11** — Validar chat Hermes e Jarvis.
- [ ] 🟡 **A12** — Preservar e validar Ragnarok e Halo nativos.

#### Inteligência e controle
- [ ] ⚪ **A13** — Integrar SDK OpenAI no owner existente, com contrato oficial.
- [ ] ⚪ **A14** — Integrar percepção e método visual inspirado no Sky sem dependência privada não autorizada.
- [ ] 🟡 **A15** — Reutilizar Cua, UIA e WGC.
- [ ] 🟡 **A16** — Integrar Halo → Context Scope → Cua.
- [ ] 🟡 **A17** — Portar contratos do motor MCP nativo, substituindo, não duplicando, o atendimento por sessão.
  - A17.1 🟢 **Falha corrigida / teste real:** processo anterior 52356 exit 101 (tasklist not found on PATH). Candidato isolado `F:/.tmp/cd-mcp-api-motor-20261212/motor-client/src-tauri/src/managed_motor_tauri.rs`, SHA256 31b8ed98ddf01fa4998f5414ecc986ee633334064180615c6822bfa5c612ae1a. Delta mantém env_clear e expõe somente System32. PID 21584: compilação 14,77 s; teste real 1/1 PASS (519,97 s), NATIVE_MOTOR_READY PID 46824, SINGLE_CHILD_PASS, RPC_LIST_25_AND_CALL_PASS, STOP_PASS; TEST_EXIT=0, LIVE_PROCESSES_PRESERVED=True. [Recibo](https://github.com/ServerVpss/CentralDark/pull/2236#issuecomment-7663372455). Não instalado/publicado; não autoriza chamada remota.
  - A17.2 🟡 **Candidato A03:** `managed_motor_tauri.rs:247-254` valida SystemRoot absoluto/diretório existente; avaliar identidade confiável do diretório do Windows, caso inválido e isolamento do PATH, sem regressão. SHA conferido por A03 (PID 47400 exit 0).
  - A17.3 🟡 **Candidato A04:** `managed_motor_tauri.rs:181-219,378-398`; injetar callClientTool pelo mesmo filho gerenciado após autorização/claim existente (M09.1); separar resultado isError de falha de transporte. Manter guardas e remoteExecution:false até prova; não criar segundo motor. A04 PID 51092 exit 0, revisão somente leitura.
- [ ] 🟡 **A18** — Validar consentimento e revogação.
  - A18.1 🟡 **Candidato — autorização:** provar consentimento/owner e revogação no transporte existente; metadata remote só após autenticação e autorização, nunca a partir de chamada local arbitrária (M07.1/M09.1).

#### Estrutura e persistência
- [ ] ⚪ **A19** — Eliminar caminhos absolutos desnecessários.
- [ ] ⚪ **A20** — Migrar configurações e logs antigos.
- [ ] 🟡 **A21** — Preservar cofres DPAPI e pareamento.
  - A21.1 🟡 **Candidato — persistência:** `src-tauri/src/session_vault.rs:444-494,643-687,807-811` mantém device_id/owner sob DPAPI e exige heartbeat antes de PAIRED_VERIFIED; reutilizar, não converter token preview em permanente.
- [ ] ⚪ **A22** — Reconciliar instaladores, atalhos e desinstaladores.
- [ ] ⚪ **A23** — Garantir atualização sem perda de dados.

#### Compilação e validação
- [x] 🟢 **A24** — Aprovar testes Rust da base (18/18).
- [x] 🟢 **A25** — Aprovar regressão de pareamento da base.
- [x] 🟢 **A26** — Validar renderização web do login.
- [ ] 🟡 **A27** — Executar mínimo de 30 cenários integrados positivos, negativos e adversariais.
  - A27.1 🟡 **Régua integrada:** teste nativo isolado 1/1 aprovado (A17.1), não preenche por si só os 30 cenários da missão.
- [ ] 🟡 **A28** — Testar regressão e mutação controlada.
- [ ] ⚪ **A29** — Validar executável nativo no monitor 3.
- [ ] ⚪ **A30** — Validar Halo e Cua nos quatro monitores.
- [ ] ⚪ **A31** — Compilar Release e conferir SHA-256.

#### Entrega
- [ ] ⚪ **A32** — Testar instalação e atualização NSIS.
- [ ] ⚪ **A33** — Testar rollback.
- [ ] 🟡 **A34** — Registrar provas e receitas no RASTRO existente.
  - A34.1 🟢 **Recibo R6 e PONGs:** [#2236/7663372455](https://github.com/ServerVpss/CentralDark/pull/2236#issuecomment-7663372455); status de código/instalação continua WIP.
- [ ] 🟡 **A35** — Reconciliar e publicar pelo fluxo canônico.
  - A35.1 🟢 **Sincronização DEV CASA ↔ GitHub comprovada:** PID 24468 exit 0, HEAD 87acbc91d647, blob 8f193ef1b26a78a2692eac9a840ed3f5da9a080f, EXACT_BYTES=True, 2/2 arquivos. Cópia local no caminho canônico; branch CASA main anterior preservada, arquivos ainda não rastreados nessa revisão. Cada novo delta exige novo readback. DEV VPS não executou esta frente. Próximo passo de código A10.1, depois A17.3/M09.1.
- [ ] ⚪ **A36** — Confirmar FIXED_POINT com contraprova e aceite aplicável.

### Checkpoint técnico recuperável

- Comparação anterior: quatro fontes, 631 arquivos examinados; C1 com 36 exclusivos e 16 diferentes em relação ao F: inicial. A MAIN vigente possui evoluções próprias; não copiar C1 inteira sobre ela.
- Baseline 167/167 conferidos contra MAIN 5737e152. Dependências restauradas por lockfile C1 compatível com o manifesto então vigente. ESLint 23 → 0; frontend e regressão de pareamento aprovados.
- Candidato de identidade: nove arquivos corrigidos com backup conferido. O backup é local e não constitui outra fonte ativa. Pacote segredo-agente-remoto; título Segredo Agente Remoto; idioma pt-BR. Processo RDC 28760 concluído exit 0: Tauri build --debug --no-bundle exit 0; Rust tests 18/18, exit 0.
- Artefato debug observado: cargo-target/debug/SegredoAgenteRemoto.exe, 26.877.440 bytes, ProductName e FileDescription Segredo Agente Remoto, versão 0.1.8, SHA-256 edcb2ef5f9ea09508d140e0da83a88d08a66e4da5763446b00ffbc505e739cad.
- Visual: primeira captura da janela web preta; contraprova pelo DOM e render independente confirmou login antes da mudança de identidade. Preview web no monitor 3 observado. Título atualizado no dist do novo build, mas readback de janela nativa desse EXE ainda pendente. Não confundir o preview com o EXE. Instalação ativa e Sandbox de outra missão preservadas.
- Pendências materiais: C1 (notificações/logs/pareamento), SDK, integração nativa, migração de paths, instaladores legados, prova E2E/visual, release e publicação do código. O build debug aprovado não é release nem instalação aprovada.

### Receitas verificáveis e fontes (reusar, evoluir no owner)

- [BOOT](https://github.com/ServerVpss/CentralDark/blob/main/CentralDark-Core/CENTRALDARK_AI_BOOT.yaml) e [LEIA](https://github.com/ServerVpss/CentralDark/blob/main/CentralDark-Core/LEIA-ME-IA.md).
- [Arquitetura canônica atual](https://github.com/ServerVpss/CentralDark/blob/5737e152d71d65c64ec7703c662c084efa6177ea/CentralDark-Core/apps/modulos/centraldark-halo-main/docs/ARCHITECTURE.md) — blob f0afcd9618bd21e376e0d641879ff3ee499b673d; inclui owner Rust, motor MCP alvo e contratos preservados. Evoluir o mesmo documento durante a migração.
- [Instalação e migração](https://github.com/ServerVpss/CentralDark/blob/5737e152d71d65c64ec7703c662c084efa6177ea/CentralDark-Core/apps/modulos/centraldark-halo-main/docs/INSTALLATION.md) — blob 44cad8f3667b33b95c951f452dcbf0a4c3ed2b68. Reconciliar caminhos com a nova decisão; não executar instalador legado por inferência.
- [Receita visual existente](https://github.com/ServerVpss/CentralDark/blob/5737e152d71d65c64ec7703c662c084efa6177ea/CentralDark-Core/.agents/skills/centraldark-operational-method/Skills/centraldark-hermes-visual-computer-use/SKILL.md) — WGC, UIA, Cua, alvo vivo e cleanup. Usar Test-State.ps1 do owner do produto para Halo, sem alterar JSON manualmente; diferenciar aceite humano de chamada aceita.
- [Skill Mãe](https://github.com/ServerVpss/CentralDark/blob/main/CentralDark-Core/.agents/skills/centraldark-operational-method/SKILL.md), [RASTRO #2236](https://github.com/ServerVpss/CentralDark/pull/2236), [checklist diário geral](https://github.com/ServerVpss/CentralDark/blob/main/CentralDark-Core/docs/BRAIN/00-MAPA-SISTEMA/CHECK-LIST-DIARIO.md).
- Receita build Windows comprovada no candidato: raiz do source + lockfile compatível + Node/pnpm 9.1.1 e Rust/MSVC presentes. Executar `pnpm check`, `node --test tests/pairing-collection.regression.mjs`, `pnpm tauri build --debug --no-bundle`, `cargo test --locked --offline --manifest-path src-tauri/Cargo.toml`; conferir exits, 18/18 testes Rust, dist, ProductName, FileDescription e SHA-256 do EXE. Usar CARGO_TARGET_DIR isolado se necessário. Não lançar segundo renderer sobre estado/cofre ativos. Para rollback, preservar source/artefato anterior e dados, verificar hashes; não confundir backup existente com restauração testada. A próxima receita registra o novo delta, não reutiliza cegamente a aprovação histórica.

### Régua do FIXED_POINT

100% dos critérios obrigatórios comprovados; pelo menos 30 cenários integrados; testes negativos, adversariais, regressão e mutação controlada; contraprova independente; teste real dos quatro monitores, release, instalação, atualização, rollback, rastreabilidade integral. Sem falso verde, sem afrouxar gates e sem contar SDK documentado como integrado. Ao concluir, gravar e verificar o snapshot final no Git antes de abrir a missão seguinte.
