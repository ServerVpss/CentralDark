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
NEXT_CURSOR: "A17.4 comparar bindings e corrigir causa do handshake Release, mantendo prova offline e último verde; A09.1 logs PT-BR com eventos reais; A10.1 classificar falha de pareamento sem segredos; A17.2 contraprovar PATH; A17.3 integrar executor existente com M09.1."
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
  - A09.1 🟡 **Requisito CHEFE — logs em PT-BR e identidade CentralDark:** traduzir somente apresentação dos eventos reais, preservando códigos estáveis e saída MCP stdio; mostrar etapas de conexão, autenticação, vínculo, presença e prontidão apenas quando provadas. Não usar log, logo ou placeholder para simular estado. A17.4 é a descoberta causal vinculada; [recibo](https://github.com/ServerVpss/CentralDark/pull/2236#issuecomment-7716214474).
- [ ] 🔴 **A10** — Reconciliar melhorias de pareamento.
  - A10.1 🔴 **Falha real de diagnóstico:** `scripts/dev-pairing-worker.mjs:29-32` usa catch vazio; `src-tauri/src/dev_pairing.rs:90-109` descarta stdout/stderr e retorna DEV_PAIR_TEST_FAILED. Revisão A04 exit 0; causa interna ainda UNKNOWN. Próximo delta: emitir código fixo permitido, saída limitada, sem tokens/mensagens brutas; testar valor inválido e falha fechada.
  - A10.2 🟡 **PAIRING-UX-01 — edição viva, produção real e vínculo persistente (escopo atualizado pelo CHEFE):** [recibo #2236/7664679859](https://github.com/ServerVpss/CentralDark/pull/2236#issuecomment-7664679859), DATA_ISO 2026-12-13T02:49:40.5043621Z, MAIN af69a5918edd, HEAD f1f03a7c796c. Preservar visual e melhorias do overlay existente `F:/.tmp/cd-segredo-agente-remoto-5737e152/motor-managed-candidate/overlay`. A janela instalada antiga não entrega esse visual; candidato debug sem perfil encerrou 101 porque `src-tauri/src/lib.rs:499-501` exige perfil isolado. Não remover proteção nem ocultar estado DEV. **Receita de edição viva:** CLI Tauri existente `npm run tauri -- dev --release`, Vite loopback 127.0.0.1:1420, Rust release, sem `CENTRALDARK_DEV_PREVIEW_ROOT` e `CENTRALDARK_DEV_LOCAL_AUTH`. PID 30144 iniciou Vite 7.3.6 e `cargo run --no-default-features --release`; nova janela e vínculo real ainda PENDENTES. A17 confirmou fluxo permanente nativo em `session_vault.rs:722-877,1060-1079`: código no corpo já existente, confirmação humana, owner_binding, heartbeat e DPAPI. Código temporário; vínculo persistente. Não confundir com execução remota: `managed_motor_tauri.rs:18,382` OFFLINE_BOOT_PROVEN=false mantém MOTOR_RELEASE_BUNDLE_PENDING. Resolver pelo owner, sem bypass. A16/antecedente: correção opcional do campo inline do teste DEV implementada no overlay (backup 4/4, PID 47332), worker 5/5, frontend exit0, Rust 3/3; hashes no recibo. Prova de stdout excedente pendente; não confundir fixture com vínculo real. Build debug superado cancelado, sem substituir instalação. [Diagnóstico histórico anterior](https://github.com/ServerVpss/CentralDark/pull/2236#issuecomment-7664534421). M07.2 apenas referência. A10.1 e M12.3.3 independentes. NEXT_CURSOR A10.2: conferir PID 30144 e janela real, preservar uma instância, aprovar vínculo pelo fluxo normal e comprovar motor separado; publicação definitiva somente no momento adequado. FIXED_POINT=PENDENTE.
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
  - A17.4 🔴 **MOTOR-RELEASE-HANDSHAKE-01 — falha real preservada; causa ainda UNKNOWN:** [recibo](https://github.com/ServerVpss/CentralDark/pull/2236#issuecomment-7716214474). Não confundir build e integridade com inicialização do motor. Aplicar !MCCC, contraprovar a causa antes de editar logs; preservar A17.1 e a prova offline R2. A17 permanece PENDENTE.

    ```yaml
    MISSION_ID: "CENTRALDARK_REMOTE_AGENT_HALO_RADEON"
    CHECKPOINT_ID: "CentralDark-Core/apps/modulos/checkpoint/segredo-agente-remoto.md"
    DELTA_ID: "CD-REMOTE-MOTOR-R2-HANDSHAKE-20261214"
    FINDING_ID: "A17.4/MOTOR-RELEASE-HANDSHAKE-01"
    DATA_ISO: "2026-12-14T22:22:55.506Z"
    AGENTE: "ChatGPT — coordenação e execução técnica autorizada"
    OWNER: "CentralDark-Core/apps/modulos/centraldark-halo-main (candidato Agente Remoto)"
    REPO: "ServerVpss/CentralDark"
    BRANCH: "fix/casa-own-engine-binding-20261204"
    MAIN_SHA: "8c42f91632ce0d9eef4bbcdce63f16a08a20afdc"
    HEAD_SHA: "3fdcbfeac8fe635488c2ef9d45ac2134d40e9ae0"
    BLOB_SHA: "UNKNOWN — fonte de runtime ainda em overlay local; SHA-256 033435ac35882ddd1bb2855b414c725441b2413a6c6b7dd07e2168e109080d89, não blob Git"
    ARQUIVO: "motor-managed-candidate/overlay/src-tauri/src/managed_motor_tauri.rs"
    LINHA: "read_response, handshake e start_impl; linhas 149–219 e 298–346 da fonte anterior ao comentário R2; localizar no SHA atual antes de editar"
    DESCOBERTA: "Release concluído em 6m57s; manifesto verificado (21.255 arquivos com hash, 21.256 totais); filho iniciou, initialize solicitado, 654 bytes stderr e MOTOR_HANDSHAKE_NO_RESPONSE. App permaneceu vivo, sem filho Node."
    HIPOTESE: "Diferença de perfil, ambiente, cwd, argumentos ou resolução de recursos entre Tauri e probe independente; não é causa comprovada."
    CAUSA: "UNKNOWN — stderr bruto não coletado; falha de transporte observada, não causa raiz demonstrada."
    BASELINE_T0: "Offline R2 1/1 PASS 46,50s, mesmo manifesto 02406abc00d012f81e53a1b88b4c3d94bc878c510a88ed8e382d581b8b44e021; prova integrada ao gate local, build Release e integridade preservados."
    MENOR_DELTA: "Nenhuma correção de código nesta etapa documental; isolar uma diferença causal por vez e corrigir apenas o owner responsável, sem enfraquecer gate ou trocar mensagem."
    TESTE: "App Release: handshake falhou. Probe separado do mesmo pacote, novo perfil, env limitado: initialize desktop-commander@0.3.3/2025-06-18, tools/list 25, stderr 0, probe exit 0. CLI própria remote --check exit 0 (somente descoberta)."
    RESULTADO_T1: "FALHOU no aplicativo; PASS restrito à inicialização e catálogo do probe independente; causa e correção no Tauri pendentes."
    CONTRAPROVA: "Mesmo pacote respondeu isoladamente; portanto falha não demonstra pacote universalmente quebrado. Probe encerrou filho após stdin/limite de 2s, não comprova shutdown natural. Repetir teste no aplicativo real após delta causal; preservar controle negativo e remoteExecution=false."
    EVIDENCIA_SHA256: "45ee3ba9609c34ab1090d72d57c0cbf8e5438dc4055a8abc7f8b99451b1faba7 — 13 linhas AGENT_DIAG managed_motor de 22:18–22:22 UTC, UTF-8 unidas por LF, sem LF final; demais hashes no recibo."
    RECIBO: "https://github.com/ServerVpss/CentralDark/pull/2236#issuecomment-7716214474"
    STATUS: "FALHOU — handshake nativo; recuperação PENDENTE"
    DEPENDENCIAS: "A17.1–A17.3; A09.1 (logs PT-BR); M06/M09 no checkpoint MCP. Pareamento A10 e autorização A18 continuam separados; não habilitar execução remota por este teste."
    ULTIMO_PASS: "Sandbox R2 1/1 e lifecycle completo; build Release concluído, integridade verificada; probe MCP initialize/list 25. Não há MOTOR_LOCAL_READY do aplicativo."
    NEXT_CURSOR: "Comparar bindings exatos do app Release com probe independente; reproduzir falha e classificar stderr por código sanitizado (sem tokens). Corrigir causa provada no owner, retestar mesmo app/manifesto, confirmar filho único, initialize/list 25, chamada permitida e shutdown; depois retomar A10/A18 e M09 conforme dependências. Preservar instância e instalador até troca DEV autorizada."
    FIXED_POINT: "PENDENTE"
    ```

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
