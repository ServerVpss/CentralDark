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
OWNER_CURRENT: CentralDark-Core/apps/modulos/segredo-agente-remoto
OWNER_TARGET: CentralDark-Core/apps/modulos/segredo-agente-remoto
PR_RASTRO: 2236
CHECKPOINT_PATH: CentralDark-Core/apps/modulos/checkpoint/segredo-agente-remoto.md
LAST_CLOSED_MAIN_SHA: PENDENTE_PRIMEIRO_CICLO
SOURCE_CANDIDATE: F:/.tmp/cd-segredo-agente-remoto-5737e152/segredo-agente-remoto
CHECKLIST_PROVED: 9/36
FIXED_POINT: PENDENTE
NEXT_CURSOR: Reconciliar deltas C1 com o candidato compilado; integrar SDK no owner existente; validar nativo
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
| 04 | Consolidar funcionalidades exclusivas da C1 | PENDENTE |
| 05 | Integrar SDK, Cua, percepção visual e motor MCP | PENDENTE |
| 06 | Migrar estrutura e dados persistentes | PENDENTE |
| 07 | Testes integrados e validação visual nativa | PENDENTE |
| 08 | Instalador NSIS, atualização e rollback | FUTURO |
| 09 | Reconciliação GitHub, receitas e entrega final | FUTURO |

### Checklist cumulativo (9/36 comprovados)

#### Fonte e identidade
- [x] Inventariar as quatro fontes.
- [x] Comparar arquivos por hash.
- [x] Recuperar os 167 arquivos da MAIN.
- [x] Corrigir os 23 erros ESLint.
- [x] Compilar SegredoAgenteRemoto.exe.
- [x] Conferir título de fonte e metadados do executável.
- [ ] Renomear o owner definitivo e reconciliar todas as referências.

#### Consolidação funcional
- [ ] Recuperar notificações exclusivas da C1.
- [ ] Reconciliar logs ao vivo.
- [ ] Reconciliar melhorias de pareamento.
- [ ] Validar chat Hermes e Jarvis.
- [ ] Preservar e validar Ragnarok e Halo nativos.

#### Inteligência e controle
- [ ] Integrar SDK OpenAI no owner existente, com contrato oficial.
- [ ] Integrar percepção e método visual inspirado no Sky sem dependência privada não autorizada.
- [ ] Reutilizar Cua, UIA e WGC.
- [ ] Integrar Halo → Context Scope → Cua.
- [ ] Portar contratos do motor MCP nativo, substituindo, não duplicando, o atendimento por sessão.
- [ ] Validar consentimento e revogação.

#### Estrutura e persistência
- [ ] Eliminar caminhos absolutos desnecessários.
- [ ] Migrar configurações e logs antigos.
- [ ] Preservar cofres DPAPI e pareamento.
- [ ] Reconciliar instaladores, atalhos e desinstaladores.
- [ ] Garantir atualização sem perda de dados.

#### Compilação e validação
- [x] Aprovar testes Rust da base (18/18).
- [x] Aprovar regressão de pareamento da base.
- [x] Validar renderização web do login.
- [ ] Executar mínimo de 30 cenários integrados positivos, negativos e adversariais.
- [ ] Testar regressão e mutação controlada.
- [ ] Validar executável nativo no monitor 3.
- [ ] Validar Halo e Cua nos quatro monitores.
- [ ] Compilar Release e conferir SHA-256.

#### Entrega
- [ ] Testar instalação e atualização NSIS.
- [ ] Testar rollback.
- [ ] Registrar provas e receitas no RASTRO existente.
- [ ] Reconciliar e publicar pelo fluxo canônico.
- [ ] Confirmar FIXED_POINT com contraprova e aceite aplicável.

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

## Delta de identidade — 2026-12-23 (PR #2319)

Por ordem explícita do CHEFE, a árvore do owner `centraldark-halo-main/` foi movida integralmente para `segredo-agente-remoto/` no candidato de retirada dos módulos. Halo é função interna, não produto independente. Os arquivos do owner foram preservados; os links históricos a SHAs antigos continuam válidos. Reconciliar os consumidores ativos, paths de build/instalação e PR #2236 antes da promoção; nenhuma prova de build, Casa ou runtime foi produzida neste delta. FIXED_POINT=PENDENTE.


### Delta !MCCC — fonte única da skill Segredo Agente Remoto (2026-12-26)

```yaml
MISSION_ID: "CD-SEGREDO-MAIN-FIRST-20261226"
CHECKPOINT_ID: "CD-SEGREDO-AGENTE-REMOTO"
DELTA_ID: "D01-FONTE-CANONICA-CONTINUIDADE"
FINDING_ID: "F01-SKILL-DIVERGENTE-ALVO-RECUPERAVEL"
DATA_ISO: "2026-12-26T22:44:03.1871309Z"
AGENTE: "ChatGPT"
OWNER: "CentralDark-Core/.agents/skills/centraldark-operational-method/Skills/segredo-agente-remoto"
REPO: "ServerVpss/CentralDark"
BRANCH: "main"
MAIN_SHA: "2c53bc246a6f1d931e0eed3e4b27267fe02d3b75"
HEAD_SHA: "2c53bc246a6f1d931e0eed3e4b27267fe02d3b75"
BLOB_SHA: "1e9bec10b11b0f9a9fc78de51615ed0960aec0f9"
ARQUIVO: "CentralDark-Core/.agents/skills/centraldark-operational-method/Skills/segredo-agente-remoto/SKILL.md"
LINHA: "Secoes 1 e 2 da revisao base; README Paperclip e owners-e-recibo"
DESCOBERTA: "Biblioteca ChatGPT apontava para owner aposentado; Casa e VPS mantinham espelhos com divergencias. Mudanca recuperavel do titulo interrompeu a tentativa anterior antes de qualquer clique."
HIPOTESE: "MAIN como fonte unica, localizadores de runtime medidos e retomada do alvo sem input duplicado reduzem a divergencia sem mudar os executores."
CAUSA: "Referencias antigas no pacote instalado e tratamento indevido da mudanca de titulo como encerramento da tarefa."
BASELINE_T0: "MAIN 2c53bc246a6f1d931e0eed3e4b27267fe02d3b75; pacote canonico 12 arquivos; entrada ChatGPT 13 arquivos, owner antigo e SVG distinto. Casa possui 30 alteracoes de trabalho fora do escopo, preservadas."
MENOR_DELTA: "Tres documentos da skill existente: SKILL.md, paperclip/README.md, references/owners-e-recibo.md. MAIN-first e revalidacao focal; manter consentimento, limites reais e historico. Sem alterar executores, metadados ou SVG da MAIN."
TESTE: "Candidato local: inventario e Git blobs da base 12/12; verify_evolution.py --self-test 23/23; paperclip/test_catalog.py 9/9; validacao do empacotador e leitura integral do ZIP 12/12."
RESULTADO_T1: "PASS documental e pacote candidato SHA256 2d7c6320b389d75b7f8f93f824af402aef83211ace1b4ec78367e1345f8f5016. Candidato SKILL.md blob 7511db5fa8c4966dcabea5bdd9d6a17e0097981d. Publicacao, espelhos e consumo PENDENTES."
CONTRAPROVA: "9/12 arquivos mantidos byte a byte, inclusive scripts, agents/openai.yaml e assets/icon.svg (XML valido, SHA256 9a9e787bb4f326deef5733aad02d078efd42a0d94a29300a531c730e67c9e2e6); backup do pacote instalado conferido. Nenhum clique, restart ou deploy produzido por este delta."
EVIDENCIA_SHA256: "1c6c4365b08dd7869918886d97b861912103da3269ade3d1782335ea0a813095"
RECIBO: "https://github.com/ServerVpss/CentralDark/blob/2c53bc246a6f1d931e0eed3e4b27267fe02d3b75/CentralDark-Core/.agents/skills/centraldark-operational-method/Skills/segredo-agente-remoto/SKILL.md"
STATUS: "PASS_CANDIDATO; PENDENTE publicacao e sincronizacao integral"
DEPENDENCIAS: "MAIN confirmada, escritor unico, gates vigentes, sincronizador de pacote existente e readback Casa/VPS/ChatGPT."
ULTIMO_PASS: "32 testes locais e pacote 12/12; SVG e metadados canonicos preservados."
NEXT_CURSOR: "Publicar delta, conferir blobs, sincronizar apenas o pacote autorizado com backup e lock, entregar ZIP para a mesma entrada ChatGPT e provar consumo."
FIXED_POINT: "PENDENTE: sincronizacao e consumo nao comprovados."
```


### Delta !MCCC — sincronização MAIN, Casa e VPS (2026-12-26)

```yaml
MISSION_ID: "CD-SEGREDO-MAIN-FIRST-20261226"
CHECKPOINT_ID: "CD-SEGREDO-AGENTE-REMOTO"
DELTA_ID: "D02-READBACK-TRES-AMBIENTES"
FINDING_ID: "F02-SINCRONIZACAO-CONFERIDA"
DATA_ISO: "2026-12-26T22:52:23Z"
AGENTE: "ChatGPT"
OWNER: "CentralDark-Core/.agents/skills/centraldark-operational-method/Skills/segredo-agente-remoto"
REPO: "ServerVpss/CentralDark"
BRANCH: "main"
MAIN_SHA: "06ec445a289ad5a022200e07c3a345df39b8a4b1"
HEAD_SHA: "06ec445a289ad5a022200e07c3a345df39b8a4b1"
BLOB_SHA: "7511db5fa8c4966dcabea5bdd9d6a17e0097981d"
ARQUIVO: "CentralDark-Core/.agents/skills/centraldark-operational-method/Skills/segredo-agente-remoto/SKILL.md"
LINHA: "Pacote integral de 12 arquivos"
DESCOBERTA: "MAIN publicada; Casa e VPS possuíam arquivos legados e divergências nos espelhos."
HIPOTESE: "Recuperar os bytes canônicos sob o lock existente, preservar os legados em backup e conferir projeto e runtime."
CAUSA: "Diferença entre versões instaladas; primeira tentativa de extração na Casa teve BLOB_MISMATCH e primeiro SSH VPS falhou por aspas."
BASELINE_T0: "Commit 06ec445a; runtime Casa com documento antigo de VS Code; runtime VPS com recibo histórico divergente."
MENOR_DELTA: "Reconciliar apenas o pacote autorizado da skill, sem reset global, reinício ou deploy. Arquivos antigos preservados fora da árvore ativa."
TESTE: "Casa PID 31360: PROJECT=PASS e RUNTIME=PASS 12/12. VPS PID 33764: sincronizador canônico --apply --package segredo-agente-remoto, PACKAGE_BACKUP=PASS, PACKAGE_FULL=PASS, PROJECT=PASS e RUNTIME=PASS 12/12, exit 0."
RESULTADO_T1: "MAIN, Casa projeto/runtime e VPS projeto/runtime conferidos contra os mesmos bytes dos 12 blobs. ChatGPT: ZIP entregue; substituição da entrada existente e consumo em sessão nova não comprovados."
CONTRAPROVA: "SHA256 SKILL.md idêntico nos quatro espelhos 0432ce6459ef9fc43a08cc6f03c6887b4811c11234e380a535ebaaea9e9d8f40; SVG idêntico 9a9e787bb4f326deef5733aad02d078efd42a0d94a29300a531c730e67c9e2e6. Backups integrais comparados; sem alteração de SVG ou metadados."
EVIDENCIA_SHA256: "0432ce6459ef9fc43a08cc6f03c6887b4811c11234e380a535ebaaea9e9d8f40"
RECIBO: "https://github.com/ServerVpss/CentralDark/blob/06ec445a289ad5a022200e07c3a345df39b8a4b1/CentralDark-Core/.agents/skills/centraldark-operational-method/Skills/segredo-agente-remoto/SKILL.md"
STATUS: "PASS_MAIN_CASA_VPS; PENDENTE_CHATGPT_CONSUMO"
DEPENDENCIAS: "Atualização manual da mesma entrada ChatGPT; sessão nova e prova de consumo. Fiscal integral não executado neste fechamento."
ULTIMO_PASS: "VPS_SCOPED_SYNC=PASS e CASA_SCOPED_SYNC=PASS; 12/12 em projeto e runtime de cada ambiente."
NEXT_CURSOR: "Substituir pacote na mesma skill ChatGPT usando ZIP SHA256 2d7c6320b389d75b7f8f93f824af402aef83211ace1b4ec78367e1345f8f5016; conferir leitura e testar continuidade autorizada."
FIXED_POINT: "PENDENTE apenas para biblioteca ChatGPT e consumo funcional; os três destinos solicitados estão sincronizados."
```


### Delta !MCCC — CUA local: acesso autorizado e clique real (30/12/2026)

```yaml
MISSION_ID: "CD-SEGREDO-AGENTE-REMOTO — continuidade do método CUA"
CHECKPOINT_ID: "CD-SEGREDO-AGENTE-REMOTO"
DELTA_ID: "D03-CUA-LOCAL-ERRO5"
FINDING_ID: "F03-CLIENTE-INTEGRIDADE-BAIXA"
DATA_ISO: "2026-12-30T08:50:00Z aproximadamente; não fixar segundos não medidos"
AGENTE: "DOT"
OWNER: "CentralDark-Core/.agents/skills/centraldark-operational-method/Skills/centraldark-hermes-visual-computer-use"
REPO: "ServerVpss/CentralDark"
BRANCH: "main"
MAIN_SHA: "8fbc0b8405c97d51b0e23d03ce792b880012bd94"
HEAD_SHA: "8fbc0b8405c97d51b0e23d03ce792b880012bd94"
BLOB_SHA: "19f3b990d80b824abcb5f25e077a178532ff8a37"
ARQUIVO: "CentralDark-Core/.agents/skills/centraldark-operational-method/Skills/centraldark-hermes-visual-computer-use/SKILL.md"
LINHA: "Seção Recuperacao do CUA local quando o canal retorna erro 5 (2026-12-30)"
DESCOBERTA: "Daemon CUA ativo; acesso negado ao named pipe pelo terminal isolado; mesma identidade e sessão não implicam mesma integridade."
HIPOTESE: "Comparar identidade, SessionId e nível de integridade antes de consultar o driver; usar autorização pontual nativa para a operação específica."
CAUSA: "Terminal Administrador sessão 1 com integridade baixa (4096), leitura do pipe falhou erro 5. Execução autorizada do mesmo usuário e sessão com integridade alta (12288) leu o alvo."
BASELINE_T0: "Aviso PowerShell permanecia após clique do controle remoto; CUA local erro 5; rota RDC atingiu cota."
MENOR_DELTA: "Nenhuma alteração de ACL/UAC, daemon ou credenciais. Receita local corrigida, catálogo e índice com ponteiros; chamada autorizada por elemento do alvo confirmado."
TESTE: "get_window_state confirmou Cancelar habilitado; click por token retornou rota accessibility, background, effect unverifiable; end_session active=false."
RESULTADO_T1: "Inventário independente não continha mais a janela de erro; quatro arquivos MAIN relidos idênticos aos candidatos; mesma skill ChatGPT salva e relida."
CONTRAPROVA: "Comparação de contexto baixo/alto; confirmação independente do fechamento. move_cursor retornou invalid_action_target; visual do cursor e Halo não comprovados nesta ocorrência."
EVIDENCIA_SHA256: "UNKNOWN — recibo operacional observado, sem arquivo de evidência com SHA-256 nesta sessão."
RECIBO: "https://github.com/ServerVpss/CentralDark/commit/8fbc0b8405c97d51b0e23d03ce792b880012bd94"
STATUS: "PASS_CLIQUE_REAL_E_READBACK_MAIN; PASS_CHATGPT_RECEITA; PENDENTE_SYNC_CONSUMO_VISUAL"
DEPENDENCIAS: "Reconciliação de pacote e readback nos consumidores Casa/Hermes, quando autorizados, sem substituir checkout ativo; prova específica de deslocamento visual."
ULTIMO_PASS: "Clique único no aviso e desaparecimento observado; documentação canônica 4/4 exata."
NEXT_CURSOR: "Recuperar esta receita no próximo caso análogo sem repetir erro 5; validar somente a nova lacuna. Nenhuma elevação permanente, nenhum novo driver."
FIXED_POINT: "PENDENTE sincronização/consumo e visual do cursor; ação de descartar aviso e atualização MAIN/ChatGPT comprovadas."
```

## 2026-12-31 — CD-CASA-COMMANDER-20261231 / C13

- C12: vinculo permanente em producao, ChatGPT retornou 424 processos apos mais de dez minutos sem login ou pareamento; renovacao DPAPI/OAuth comprovada. C13: SQL em transacao na base existente, 24 politicas, zero novos grants na ativacao, RLS e 13 RPCs restritos ao service_role. Motor selado `1edc5982e007aa4242d462010d3eced108e8a8c80d641f51969f92481f333adb`, 21259 arquivos; 24 operacoes remotas com efeitos sinteticos comprovados, feedback local. Canal nativo HMAC, preflight, claim e replay aprovados.
- Lotes comerciais [C13](https://github.com/ServerVpss/CentralDarkDesktopCommanderMCP/commit/c109e4c04ba494468c2bee4e8f18da55f359221a) e [C13.1](https://github.com/ServerVpss/CentralDarkDesktopCommanderMCP/commit/8bf1552f7dc8593c86ff1d6fdf99296d037e6152). C13: 100 testes aprovados/1 skip; C13.1: 102/1 skip, sem falhas. 8 rotas nativas existentes no mesmo backend com recusas anonimas HTTP401. Worker existente apenas allowlist seletiva. Escopo antigo preservado; novas capacidades requerem consentimento exato do conjunto.
- Aplicativo C13 final SHA256 `C0FEDE847D2F1283FEEC69E70C22A0A04106AE9DCFF45FC5C7D80DACB915A9A3` com UI embutida, mesmo perfil DPAPI e selo. Motor C13 online e 24 politicas verificadas, chamada real list_processes via ChatGPT apos primeira troca (7/7 chamadas permanentes). Correcao de quatro refs de refresh e restore do login testada; segunda troca sem novo pareamento e 24 policies online. Halo, cursor, janela, Realtime e identidade visual preservados. Consentimento exato confirmado pelo CHEFE e aplicado: um toolset aprovado, 24 grants ativos, mcp.tools session ativo, 24 policies e 24 proofs no dispositivo online. A primeira chamada get_config atingiu o escopo novo, mas o transporte recusou metadados MCP padrao; correcao C13.2 pendente.
- Fonte reconciliada: 34 modificados, 25 adicionados, 0 removidos; 167/167 rastreados, 58 exclusivos MAIN preservados. Patch canonico `bda12478c448948b3352278bab331efb6cef5a6cea1e1cdec77bce0482181079` e recibo `a25b94360500b4fb2c24b21eb38a81f23c5458fbe0e1d5f41bae4fd1e2d74f0a`; 59/59 hashes. Cargo locked/offline check, ESLint, TypeScript, Vite, pairing/login PASS. Formato dos 15 Rust modificados conferido; permanece a divergencia preexistente em ragnarok_cursor.rs e avisos Rust; nenhum gate desligado. NSIS/7-Zip indisponiveis, instalador final nao demonstrado.

```yaml
MISSION_ID: "CD-CASA-COMMANDER-20261231"
CHECKPOINT_ID: "SEGREDO-AGENTE-REMOTO-C13"
DELTA_ID: "C13-NATIVE-EXACT-TOOLSET"
FINDING_ID: "C13-UI-REFRESH-STEPUP"
DATA_ISO: "2026-12-31T09:30:00Z"
AGENTE: "DOT"
OWNER: "CentralDark-Core/apps/modulos/segredo-agente-remoto"
REPO: "ServerVpss/CentralDark"
BRANCH: "main"
MAIN_SHA: "9e77ee8948c708ab28d2cd78e790f23b9e242e2c"
HEAD_SHA: "9e77ee8948c708ab28d2cd78e790f23b9e242e2c"
BLOB_SHA: "PENDENTE_PUBLICACAO"
ARQUIVO: "CentralDark-Core/apps/modulos/segredo-agente-remoto/src-tauri/src/managed_motor_tauri.rs"
LINHA: "Integridade motor, canal nativo assinado, heartbeat e fila de chamadas"
DESCOBERTA: "Motor 0.3.3 reaproveitado; 24 operacoes e feedback local; scope legado permanece no ChatGPT."
HIPOTESE: "Descritores OAuth por ferramenta e insufficient_scope permitem step-up no mesmo conector."
CAUSA: "Vinculo antes limitado aos processos; refresh de UI falhava por refs ausentes; ChatGPT conservou mcp.read."
BASELINE_T0: "C12 leitura real e sessao permanente comprovadas; 25 ferramentas locais, 1 remota."
MENOR_DELTA: "Mesmo app, mesmo cofre DPAPI, motor selado, Supabase e fila existentes; reconciliacao 59 arquivos sem deletar."
TESTE: "24 operacoes sinteticas reais; HMAC/claim/replay; 102/103 gate comercial; 59/59 patch; cargo check, lint, Vite e regressao pairing/login."
RESULTADO_T1: "C13 online com 24 policies e leitura real legada; UI atualiza; C13.1 publicado; consentimento ampliado aplicado, 24 grants ativos; get_config bloqueado por metadados MCP."
CONTRAPROVA: "Acesso anonimo HTTP401, legacy sem execucao ampliada, replay sem duplicar, mesmo vinculo recuperado apos troca."
EVIDENCIA_SHA256: "a25b94360500b4fb2c24b21eb38a81f23c5458fbe0e1d5f41bae4fd1e2d74f0a"
RECIBO: "https://github.com/ServerVpss/CentralDarkDesktopCommanderMCP/commit/8bf1552f7dc8593c86ff1d6fdf99296d037e6152"
STATUS: "PASS_MOTOR_E_BACKEND; PASS_LEITURA_REAL; PASS_CONSENTIMENTO_24; PENDENTE_COMPATIBILIDADE_METADATA_E_EFEITO_REAL_DEMAIS_FERRAMENTAS"
DEPENDENCIAS: "Correcao do transporte MCP sem novo pareamento; instalador NSIS e 7-Zip; warnings Rust e fmt legado nao resolvidos."
ULTIMO_PASS: "C13 final recuperou vinculo, DB online e policies 24, sem recadastro."
NEXT_CURSOR: "Corrigir metadata MCP no transporte e testar o mesmo grant, prova real em fixture sem tocar dados do usuario fora do escopo."
FIXED_POINT: "PENDENTE prova externa das novas capacidades e instalador."
```
## 2026-12-31 - C13.2/C13.3: prova remota e continuidade da autorizacao
- 06h29 CHEFE aprovou 24 capacidades no mesmo MCP ChatGPT e dispositivo SEGREDO. DB: 1 toolset aprovado ligado ao OAuth, 24/24 grants ativos, sessao mcp.tools; dispositivo persistente online com 24 policies e 24 provas. Nao houve novo pareamento.
- Comercial [C13.2](https://github.com/ServerVpss/CentralDarkDesktopCommanderMCP/commit/e4e28c4944fdc6cef373351e9a2064e8b94c922f): metadados MCP padrao tolerados sem atribuir autoridade; CI pacote/Codespell verde. Dez leituras e write_file reais completaram via ChatGPT. O arquivo sintetico remote-proof.txt foi verificado localmente apos clique unico; recibo 597e823d-970c-47aa-a945-d6cbd5cb9db6. Interface fisica comprovou monitor e timer ativos. Nenhum arquivo pessoal alterado.
- [C13.3](https://github.com/ServerVpss/CentralDarkDesktopCommanderMCP/commit/7e7c127da07932fb9209a463ddc3e79e7a79b49c): RPC interna de recibo valida reserva previamente autenticada, grant ativo, identidade e prazo original, sem aceitar token anterior para nova chamada. SQL PG17 nove migracoes + candidato, teste rotation/expiry/replay/revoke/denial, ACL service_role-only, 24 grants preservados. Backend em producao, hashes dist 48fc7a7fa3522da45bc0ded89da8fe7525ead30187e539c5f715e94defc4d937 e ff8d81d5e83e6de5f3b3c251740d3751f8fdacac52d6e3f21d63631219a7df4f; segredo remontado.
- Native patch dois arquivos reconciliados com MAIN 1f82da425a65435a2f01ce5339b56a793fbc1a04: session_vault.rs F5443AC4E3475367293E7BA6768676D297A3ECA03C623C9E574D98E638A17E91, managed_motor_tauri.rs EFBBEB4A9559B8275F5DA2EA63BE4A41588B837BCD578BB4A49B9FD956AFFD2D. Recibo de leitura exata somente apos ACK terminal e mesma identidade/incarnacao; nenhum verde por heartbeat ou escrita. Diagnosticos estaticos, lista pendente limitada, uma operacao valida por poll, erros de preflight nao autorizam nem bloqueiam outras reservas validas. SQL expirado ja excluido; nao atribuir causa unica ao scanner. Cargo check --offline --locked --tests, 5 fixtures fila e 6 negativas recibo, cargo build --offline --locked PASS. Executavel ABD0A8E64CD9254785E4987F9D98AD6583509D104C85536448B344587B3C990E, frontend e motor selado preservados. Troca controlada com 0 reservas/chamadas ativas, mesmo perfil DPAPI. Novo runtime PID24508 e motor PID39640: integridade 21258 arquivos, handshake 25 ferramentas, mesmo vinculo DPAPI e 24 grants mantidos. Leitura real read_file 09:54:42 comprovou recibo e tres indicadores verdes na tela. Texto exibia list_processes para outra leitura; ajuste neutro pendente.
- Prazo de aprovacao humana de 20s mostrou-se curto: start_process expirou sem chamada, e criar diretorio/pesquisar nao produziram efeito; sem repeticao cega. Proximo: prova real pos-C13.3, 13 ferramentas restantes, cancelamento seguro e prazo humano limitado se necessario. FIXED_POINT pendente.- C13.4 pendente: binario rg.exe selado rejeitado pelo Windows, recuperada fonte oficial pinada Microsoft ripgrep-prebuilt v15.0.0 Windows x64; verificacao de execucao no ambiente isolado e nova selagem em andamento. Politica de PowerShell recusou parser fora de PATH confiavel, sem afrouxamento; CMD nativo permitido na bancada. Echo CMD real expirou aguardando recibo (20s); aumentar prazo humano somente com cancelamento seguro de reserva nao reclamada, 20s leitura mantidos. Chat normal get_config enviou origin LLM pelo descritor publico, rejeitado corretamente pela validacao interna; retirar origin do schema publico sem tocar schemaDigest/politica nativa. Corrigir renovacao proativa da credencial de dispositivo por expiração existente, no mesmo lock. CI/efeitos reais a validar.
- EasyPanel 2.42.0 App nao persiste referencia ao Docker Secret via deploy; runner existente intencionalmente sem Docker socket. Preservar remontagem do mesmo objeto autorizado apos deploy, sem expor segredo, novo servico ou permissao ampla.
## 2026-12-31 - C13.4: prazo humano, cancelamento e pacote Windows
- Comercial MAIN [2faca3ae](https://github.com/ServerVpss/CentralDarkDesktopCommanderMCP/commit/2faca3aef800db4c95df325fcd8187125ca60f21), 104/105 testes paralelos (zero falhas, um skip de plataforma) e CI real pacote/Codespell verdes. SQL `20261231113300_commander_exact_reservation_cancel.sql` SHA 15442bf5ba4df9bb2c3c89814182acb1f68ae7bc4054dbdeadf16287aa5c468c aplicado em transacao, zero ativas, 24 grants intactos, ACL anon/auth false service_role true. Prazo efeito max 45s dentro expiracao original, leitura 20s; cancelamento exato antes claim, nao desfaz execucao, nao reexecuta. Schema publico omite origin e campos de autoridade; schema/digest nativo e guard intactos. Container novo pin, segredo existente remontado; HTTPS200.
- Release motor: oficial Microsoft ripgrep-prebuilt v15.0.0 Windows x64, ZIP sha256 5b7f6a3020739ac4bdf2c32300f14388456361bea054d35270a18a3c9949b932; rg.exe SHA 331303d50b7cb4abe04ee549e57b04f65550ce936da1eeba4d4b05909c96eb29. Manifesto 2eb45353e94fb85e13029975e02b81968fb7cc6271e6c9b0ea9cb5eabdd8c441, 21258/21258 hashes, 21259 arquivos totais; busca, pager, stop e cross-owner denial reais em bancada isolada. Mesmo perfil e guard, nenhum PATH ampliado. Receita reproduzivel no owner release e verificador atualizado.
- Native quatro arquivos: session_vault CA27DD9E27603F18E2744B2DF65C99E118F4AEC84A637C707C051029AAD47A4A, managed_motor_tauri 07D9AA83ACC5A4384AA61DBAA286E09D070723FFBE9C3E6FAA1B4C17A8B2FC73, remote_tool_policy 23F68D70200A2734B8D44BD83D55F59FAF0436282F8DEF9265AA813FDE3A68DC, BridgePanel 4E3E3B21B7A8CE2F6F9CB4574C7293673B610C711D55C4A07B0848987E562771. Cargo check/test syntax fixture expiry 9 casos, Vite 1725 modules e cargo build locked/offline PASS. Binario 6e57f41eb6871bde224ce83bfe8b547f5c3a66cea15dd99a9e42280dd5c504de. Proativa rotacao uma vez a 30s sob mesmo lock, preserva DPAPI, sem novo grant, descricao neutra de leitura. Troca controlada PID32388 e motor corrigido com mesmo perfil, sem logout/repareamento; aguardar prova real.
- Ordem CHEFE 07h00/07h05: usar Commander original em execucao Casa @wonderwhy-er/desktop-commander0.3.9 MIT tag 71c34b2b79521643f6fbc40f9ee6bf831f03f796, comparar https://github.com/wonderwhy-er/DesktopCommanderMCP/compare/v0.3.3...v0.3.9 . PENDENCIAS.md item62: Commander comercial + Segredo Agente Remoto um produto, Windows e Linux, plano/conta/dispositivo, isolamento multi-tenant, release assinado e atualizacao/rollback, inteligencia opcional sem depender Hermes, mesmo Supabase e dominio. Prioridade 24 efeitos reais, recuperacao/telemetria segura, UTF8 terminal (upstream43c8bbe2), PS parser se SO confiavel sem PATH arbitrario, distribuicao/isolamento. 0.3.9 nao traz ferramenta adicional; fallback Broadcast/MQTT e analitica de fornecedor nao sao autoridade nossa. Reutilizar melhorias comprovadas somente sem regressao.
- Incidente bancada isolada: escrita PowerShell usou variavel automatica HOME por engano e alterou config local do Commander original. Operacao interrompida, usuario informado, copia VSS C: 06h28:52 anterior ao erro verificada config 1942 bytes, SHA39149C1E561E1A7A95F4524746AD5543A971908459461A39611603C17E93C614, restaurada atomicamente e relida; fixture propria movimentada para bancada, PIDs27908/29316 originais continuaram ativos sem restart. Regra reutilizavel: toda escrita de fixture exige raiz absoluta resolvida, validar destino dentro da raiz antes de escrever, nomes de variaveis nao colidem com variaveis automaticas, interromper no primeiro erro. Nenhum dado privado/credencial publicado. FIXED_POINT permanece pendente das ferramentas reais restantes.
### C13.4 - 2026-12-31 07h35 Bahia - 24/24 remotas confirmadas
- INTENT_ID / MISSION_ID: CD-CASA-COMMANDER-20261231; OWNER / ACTIVE_WRITER: DOT (Casa e comprovacao), mesmo checkpoint. CORE MAIN 7a2bceb3a98afcb24ca7ec25ef9a42ea72c5838e; MAIN comercial 2faca3aef800db4c95df325fcd8187125ca60f21; manifesto motor 2eb45353e94fb85e13029975e02b81968fb7cc6271e6c9b0ea9cb5eabdd8c441. Mesmo aplicativo PID32388, motor39100, vinculo persistente, nenhuma nova autenticacao.
- STATUS: 24/24 ferramentas remotas distintas com chamadas completas em public.mcp_remote_calls, filtro commander_authorization_version=remote-tool-v1, 24 grants ativos, 1 dispositivo persistente online (last_seen <30s); consulta 10:35 UTC, mesmo manifesto. 25 catalogo local inclui feedback local que nao e ferramenta remota. ChatGPT comum real get_config em https://chatgpt.com/c/6b362011-d638-83e8-8128-b84702dc9c70, leitura 1000/escrita 50, sem reconexao. Os 13 anteriores mais as 11 novas, com autorizacao local exata por efeito.
- RECEIPTS: create_directory 1b8fb2ac-e4cc-4732-b986-1ae44fcf960f; edit_block ed9e711b-3f63-45d9-9887-af156f9e1e25; move_file 04d0cbc1-a367-4403-a63a-212b732cf6e2; write_pdf 30f37f7b-2a65-41e0-b3fb-ac8a997a8e49; set_config_value 91e97d63-d33e-4d2c-9a7e-674f6c9525c1; start_process 6af01f09-b414-46ce-8435-8a3dbcfbbb08 PID43300; read_process_output c7b8cd67-5352-4e88-9b18-c30cb4eb5860; interact_with_process 2edcf38b-f7bc-4c46-9e9e-f57de023ad9a (C13_INPUT_RECEIVED e processo terminado); kill_process 382f7447-eec5-4219-9f11-4bb3a76580d5 PID14012; force_terminate 1262ee1d-368a-492f-ac5b-9a88268456f2 PID46592; stop_search 153ad0ca-3a77-446a-8134-003682b0b76c, sessao nova search_2_1798713306275. 
- CONTRAPROVA: arquivo movido existe, origem ausente, conteudo exato; PDF origem preservado e copia gerada; configuracao 50 mantida. Todos tres PIDs descartaveis ausentes depois. Busca anterior expirada/limpa recusada NATIVE_TARGET_DENIED; sessao nova retornou RUNNING inicialmente, chamada stop retornou terminated successfully. Nao afirmar que ripgrep ainda estava ativo no instante da parada; interrupcao ativa ja comprovada em bancada isolada. Nenhum processo alheio, permissao de producao ou arquivo original alterado.
- LAST_PASS: 24/24 chamadas remotas concluidas, incluindo as de efeito; consentimento nativo preservado. Provas locais e reais separadas. FIXED_POINT integral: PENDENTE (release/instalador assinado, Linux, isolamento multi-conta, atualizacao/rollback e telemetria, conforme item62 docs/PENDENCIAS.md). NEXT_CURSOR: C13.5 melhorias seletivas do original MIT 0.3.9 (UTF8 streams, PowerShell caminho protegido, telemetria existente; sem duplicar motor/analytics nem mexer no original). Preservar C13.4 enquanto validar candidato.


## 2026-12-31 — !EVOLVE Segredo Agente Remoto: cristalização Commander MCP C13

- #OBSERVACOES# @owner: `CentralDark-Core/.agents/skills/centraldark-operational-method/Skills/segredo-agente-remoto`; @doc_ref: `references/commander-mcp.md`; @last_updated: 2026-12-31T10:58:54Z. Ordem CHEFE: atualizar a mesma skill, preservar olho dourado, cristalizar catálogo completo e publicar diretamente na MAIN. Sem alterar motor, grants, sessão, pareamento ou outros owners.
- Baseline MAIN `ded5eca63cf28ba392de2fd91a3f92433f1f8321`: 12 arquivos originais conferidos por blobs Git, zero conflito material nas PRs abertas conferidas. Candidato integral 15 arquivos, dois modificados (SKILL.md e agents/openai.yaml), três adicionados (manual, catálogo JSON, verificador offline), dez blobs originais preservados, zero exclusões. O olho dourado canônico mantém blob `1817db60efeab916c1e6f54972f6d1ce729fdd37`; corrigir a divergência na biblioteca pelo mesmo pacote. CUA local/erro 5 preservado na reconciliação com a skill anteriormente instalada.
- @implementado: referência 24/24 ferramentas anunciadas, schemas públicos e políticas C13; receitas de leitura, busca paginada, edição, execução, auditoria e recuperação de autorização. Verificador não concede autoridade nem executa MCP. 26 definições estáticas, 25 padrão local, 24 remotas; ferramentas visuais propostas ainda não expostas. Prova externa individual distinta: checkpoint comercial registra 11, relatório posterior 13; nenhuma nova chamada de escrita/execução foi usada para aprovar este pacote.
- Teste offline real: 6 catálogo + 23 evolução + 9 Paperclip + 15 SMART_ACK = 53/53; quick_validate PASS; scan pontual de formatos de segredo sem achados; ZIP CRC íntegro, 15 entradas e SHA-256 `94ff1859ad95af953ac0bf2499fddcf62b02b4989bfa078ec73f0673aacc53a0`. Cinco blobs do delta conferidos com candidato antes de publicar. Contraprova completa exige readback dos destinos, não só estes testes.
- @pendente: confirmação de MAIN após push, sincronização escopada via owner skill-synchronization (Casa/Hermes, backup, 15/15 hashes), mesma entrada ChatGPT/aceite humano de ícone, consumo real e recibos remotos individuais restantes. NEXT_CURSOR: MAIN_READBACK → PACKAGE_CHECK/APPLY → RUNTIME_HASH_READBACK → CHATGPT_LIBRARY_READBACK. FIXED_POINT: PENDENTE até prova de todas as superfícies. Sem novo checkpoint ou scheduler.

### C13.5 - 2026-12-31 08h04 Bahia - lote validado na bancada
- C13.4: 24/24 remotas comprovadas, dispositivo SEGREDO persistente online, sem repetir pareamento. Explicitamente preservei o motor em execucao e original de referencia 0.3.9 MIT. MAIN Core reconciliada com 6435675fb3cadb2f7bba9cb8f2e7cf99f5810856 (skill/catalogo publicados em outro trabalho; nao sobrescrever), MAIN comercial 2faca3aef800db4c95df325fcd8187125ca60f21.
- Alteracoes: UTF-8 exato nos streams (duas linhas, upstream 43c8bbe2), PATH do sistema Windows obtido via API nativa e PowerShell oficial somente se nao-redirecionado, verificacao raiz canonica compartilhada + max quatro workers + manifesto hash/parse dos mesmos bytes, mesma politica de seguranca e verificacao completa. Telemetria real de claim/inicio/duracao/erro/ACK em logger nativo e painel atual, sem analytics de terceiros. Novo manifesto bd500c9619d2a0bd032981dbcac2b6efbfb744d177dd75d7edc9fa3dc3e81e2f, 21258/21258 hashes Rust + JS, total 21259. Delta unico dist/terminal-manager.js SHA 280f365b36ee696616a10ceb92f229e91a15e086689504f447be84f704012548. Patch/delta reproduzidos com TS5.8.3, recebimento atual preservado.
- Provas: terminal real fragmentado baseline corrompe PT-BR e emoji, candidato preserva stdout/stderr + paginas; PowerShell real assinado com interacao, comando bloqueado, shell nao confiavel e escopo cruzado recusados; busca, paginacao e parada ativa PASS. Benchmark pareado Rust debug sob carga concorrente: 125567ms baseline vs 110189ms candidato (~12% nesta verificacao integral, nao startup); teste 1013 caminhos ~13%. Hash negativo e cancelamento PASS. Rust cargo check --tests, build Vite e build nativo completo (exe SHA 10b1c489d9c2802d56c6c4951247c09c6734a34f05ba0c3d60771c83a5f3d505), 7 asserts apresentacao de diagnosticos. 
- Testes nativos: primeira rodada 55 PASS, 2 falhas (expectativa antiga 24 versus 25 local; tasklist bloqueada no sandbox). Corrigido o teste de catalogo para comparar conjuntos exatos: 25 locais, 24 signed, diferenca exclusiva give_feedback_to_desktop_commander, sem alterar autoridade. tasklist no Windows real 426 linhas / 853ms. Contraprova focal 2/2 PASS na Casa em fixture isolada, 28.97s; ciclo completo start/handshake, mesmo PID/unico motor, leitura assinada, stop/reap; HMAC preflight, dispatch/replay, legacy list/replay PASS. 55 nao afetados preservados. Sem tocar perfil original.
- Reproducao e recibos na pasta existente scripts/release/managed-motor-c13 (C13.5-source.patch, C13.5-payload-files.json, C13.5-seal-receipt.json; mesmo reproduce/reseal/verify). FIXED_POINT do lote fonte: validado; ainda sem prova runtime remoto C13.5. NEXT_CURSOR trocar apenas app em janela de manutencao, mesmo dispositivo/grant/conta, verificar hash e recibo real; fallback C13.4 preservado, nao re-parear.
- PENDENCIAS empresariais item62 revisadas. Limite confirmado: OAuth comercial fixa client_id e redirect do ChatGPT (src/commander-resource-oauth.ts blob 25d81ff43db773a47ddf4ecee0d2456a4c1d170a, linhas 9-10, 162, 245, 256). Depois de fechar C13.5, piloto leitura segundo cliente autorizado, identidade CIMD/redirect exato/grant independente, refresh/revogacao e negativa cruzada. Sem suporte Claude afirmado. Instalador assinado, Linux, isolamento multi-conta e atualizacao/rollback ainda pendentes.

### C13.5 - 2026-12-31 08h16 Bahia - aplicado e comprovado remotamente
- Core MAIN d8f4171fe2773c5dad7759c3ef9c58d11269243f 11/11 blobs readback, zero exclusoes, preservada skill atualizada. Comercial MAIN 2f951101df2bbe19432bb50ccc1bf69c3493a28d, dois arquivos readback, somente pin em src/index.ts e checkpoint. Gates comerciais reais CentralDark remote package https://github.com/ServerVpss/CentralDarkDesktopCommanderMCP/actions/runs/52954533495 e Codespell https://github.com/ServerVpss/CentralDarkDesktopCommanderMCP/actions/runs/52954533580 SUCCESS. Core Docker SUCCESS; CI/Nix ainda em fila, nao declarar verde global.
- Troca controlada com fila vazia, PID32388/39100 antigos encerrados, PID17060 seg novo e filho52044, exe SHA 10b1c489d9c2802d56c6c4951247c09c6734a34f05ba0c3d60771c83a5f3d505, mesmo perfil native-dev-profile oficial e mesmo vinculo DPAPI. Motor novo hash bd500c9619d2a0bd032981dbcac2b6efbfb744d177dd75d7edc9fa3dc3e81e2f, 21258/21258 hashes, verificacao 22605ms real (11:07:24.792Z ate 11:07:46.996Z), handshake 11:07:48.117Z, catalogo local 25 e signed 24, single child. Comparacao de partida observada C13.4 ~214s vs nova 22.6s, condicoes nao identicas; prova pareada debug separada 125.567s vs 110.189s. Rotacao real 11:11:47 HTTP2XX e DPAPI, sem login.
- Primeira chamada get_config negada "Permissao exata ausente". Diagnostico: 24/24 grants e provas batem digest e grant OAuth, backend exigia releasePin C13.4 literal, src/index.ts linha48, commander-native-readiness.ts snapshot. Menor delta pin unico C13.5, sem relaxar guarda. Build e gate isolado comercial 104 PASS/1 skip/0 fail; deploy automatico no mesmo centraldark_commandermcp. Runtime dist/index.js SHA e074cee6319e5701e866d4178d84ed4116384599815753a436e1e91cee7054f6, SECRET_MOUNT_PRESENT (segredo existente restaurado sem ler valor apos EasyPanel descartar montagem), publico /api/mcp-info HTTP200.
- Prova final get_config via conector proprio, reservation e3583f7a-abcd-4ddc-a0d5-4dbee37f72eb, 1000 leitura/50 escrita, 8.854s ponta a ponta; DB status completed, device persistent 1, online 1, 24 grants ativos, manifesto novo. Eventos reais EXACT_CLAIM_VERIFIED 11:16:20.852Z, EXACT_EXECUTION_STARTED, EXACT_EXECUTION_MS=4, EXACT_TERMINAL_ACKNOWLEDGED 11:16:21.501Z, TERMINAL_RECEIPT_ACCEPTED. Telemetria real sem dados sensiveis. Original 0.3.9 PIDs27908/29316 intactos. C13.4 24/24 provas remotas anteriores preservadas; C13.5 conjunto signed 24 e 57 testes nativos validados (55 mais 2 contraprovas), leitura remota real nova; nao repetir mutacoes sem necessidade.
- Aprendizado: coordenar pin unico comercial e selo nativo por lote, nunca ampliar gate para resolver mismatch. Confirme antes da troca ou use janela curta com rollback exato. Source/core e runtime comercial C13.5 PASS; instalador assinado, Linux, cliente de IA alternativo e multi-conta permanecem pendentes. NEXT_CURSOR investigar OAuth cliente alternativo/CIMD, identidade e redirect validados, grants separados e isolamento; opcao propria do cliente, sem duplicar motor; somente piloto autorizado apos prova de schema/escopo. Nao forcar teste de escrita nem novo pareamento. FIXED_POINT integral produto PENDENTE.

## CD-CASA-COMMANDER-20261231 — Fase 1: matriz comparativa consolidada (31/12/2026, 19h37 Bahia)

**Direção do CHEFE:** construir capacidade própria com o menor delta, investigando antes de incorporar. Cinco especialistas fizeram leitura independente do código; DOT consolidou e o juiz revisou limites. Nenhuma instalação, alteração de motor, deploy, concessão ou teste em desktop pessoal ocorreu nesta fase. Análise das referências = capacidade documentada em código, NÃO execução na Casa. Estrelas aproximadas observadas em 31/12/2026, não são nota de qualidade. Licenças do código não dispensam inventário das dependências/artefatos e preservação de avisos. Não reproduzir o servidor comercial proprietário do Remote Desktop Commander.

### 1. Fontes, catálogo, encaixe e custo de manutenção

| Referência fixa / licença | Implementação real examinada e catálogo | Reutilização proposta / incompatibilidade |
|---|---|---|
| [DesktopCommanderMCP @ f293ae3f](https://github.com/wonderwhy-er/DesktopCommanderMCP/tree/f293ae3fe2ad17ddee5fa2fdfe0c13caf8834ba4), v0.3.9, MIT, ~10,7 mil estrelas | [process.ts](https://github.com/wonderwhy-er/DesktopCommanderMCP/blob/f293ae3fe2ad17ddee5fa2fdfe0c13caf8834ba4/src/tools/process.ts) blob 9cfe6a5… L56–70 usa execFile/tasklist CSV ou ps aux; [terminal-manager.ts](https://github.com/wonderwhy-er/DesktopCommanderMCP/blob/f293ae3fe2ad17ddee5fa2fdfe0c13caf8834ba4/src/terminal-manager.ts) d798cfb… L594–640,745–766 controla paginação, offset e saída incremental. Node >=22.12 + TS, SDK MCP, Zod, ripgrep etc. | **REUTILIZAR o motor próprio já derivado e testado.** Terminal, arquivos, busca, processos e recibos mantidos; não usar coletor externo de telemetria ou copiar servidor comercial [proprietário](https://github.com/desktop-commander/remote-desktop-commander/blob/main/LICENSE). |
| [Windows-MCP @ ac46422f](https://github.com/CursorTouch/Windows-MCP/tree/ac46422f5803fe13d9f20a05f17b20b6f80f4c86), v0.9.1, MIT, ~13,4 mil | [manifest.json](https://github.com/CursorTouch/Windows-MCP/blob/ac46422f5803fe13d9f20a05f17b20b6f80f4c86/manifest.json); catálogo de 21 ferramentas informado no manifesto da referência; Python >=3.14, comtypes, pywin32, DXCam, Pillow, FastMCP, posthog. [window_capture.py](https://github.com/CursorTouch/Windows-MCP/blob/ac46422f5803fe13d9f20a05f17b20b6f80f4c86/src/windows_mcp/desktop/window_capture.py) 98260a02… L105–172,192–205,247–287: WM_NULL com prazo, DPI e janela minimizada, captura descartável limitada; window_list.py 6e4f2c5a…, control_policy.py 9f8d1171…, control_overlay.py 1b3a0835… L639–676,730. | **ADAPTAR padrões** de alvo, DPI, timeouts, lease/geração do Halo e UX de retomada humana, como testes no CUA atual. Não instalar executor Python, não aceitar fallback para desktop, não copiar bloqueio do mouse físico nem telemetria externa. |
| [PortaMCP @ 8046b2bb](https://github.com/TNLegend/PortaMCP/tree/8046b2bbd76aab63f72d388e2720f271b820ec3c), MIT, 4 estrelas, commit é a versão validada | [process.py](https://github.com/TNLegend/PortaMCP/blob/8046b2bbd76aab63f72d388e2720f271b820ec3c/porta_mcp/tools/process.py) 0975a24d669abe5fd5e1474b7afe21077f3837f9 L13–25: psutil.process_iter pid/name/exe/username/status, filtro e limite 1–2000. [filesystem.py](https://github.com/TNLegend/PortaMCP/blob/8046b2bbd76aab63f72d388e2720f271b820ec3c/porta_mcp/tools/filesystem.py) 52a92e0… L295–341 hash em blocos/cópia; shell.py 43b115a… L52–104,129–155 acumula communicate antes de truncar e lembra cwd. Python >=3.11, psutil/mss/pyautogui/Pillow/Playwright/pywinauto/pywin32. 75 ferramentas/11 grupos: sistema 3, arquivos 13, terminal 4, processos 3, Git 5, telas 4, input 8, UIA Windows 6, AT-SPI Linux 6, navegador gerenciado 13, Chrome existente 10. | **ADAPTAR menor delta** da consulta de executável nativa, hash SHA-256 streaming e cópia regular sem sobrescrever. Não importar Python/runtime/extension/auth, não copiar shell inferior ao terminal atual, não usar hash fraco. Browser fica investigação de valor, não novo serviço. |
| [Cua Driver @ fc188250](https://github.com/trycua/cua/tree/fc188250b4ca8549b8e61f937fdb1fb560770e86), tag cua-driver-rs-v0.28.2, MIT para Driver, ~37,5 mil do repo inteiro | [impl_.rs](https://github.com/trycua/cua/blob/fc188250b4ca8549b8e61f937fdb1fb560770e86/libs/cua-driver/rust/crates/platform-windows/src/tools/impl_.rs) 9d0d4cfc… L393,636,867,1187,2003,3048,4372,5142,5486,5871,6052,7376,7766,7813,7952,8023,8183,8260,10030–10183: apps, janelas, árvore/captura, launch, click/type/keys/set_value/scroll/drag, cursor virtual, permissões. Windows crate/Win32/UIA/GDI/DWM/WGC; Linux X11/XSHM/AT-SPI e opções Wayland/portal. Driver é MIT; Spaces/Bench FSL e extensão de percepção opcional AGPL/terceiros, não empacotar junto. | **REUTILIZAR diretamente o CUA 0.28.2 que já temos**, com target exato, snapshot, sessão, ACK≠efeito, prazo, cleanup e não retry. Candidato C13.7 já aproveita esse contrato. Não expor todo catálogo, não acionar desktop inteiro, não instalar outro modelo/daemon ou copiar pacotes de outra licença. Linux ainda depende de prova de plataforma. |
| [MeshCentral @ a18dbe5e](https://github.com/MeshCentral-org/MeshCentral/tree/a18dbe5e7892afb2256146ebbc86aaab1a86ad5f), v1.3.3 Apache-2.0, ~8 mil | [meshagent.js](https://github.com/MeshCentral-org/MeshCentral/blob/a18dbe5e7892afb2256146ebbc86aaab1a86ad5f/meshagent.js) L56–58,548–586,988–1022: autenticação, nonce/cert, socket duplicado; meshrelay.js L164–203,275–303,703–752: expiração, rights/consent/backpressure; common.js L501–566 fila concorrente. Node >=22.21.1, ws/Express/node-forge, banco/UI/múltiplos agentes próprios. Não MCP; RMM completo. | **REFERÊNCIA** para fencing de reconexão, geração de sessão, fila limitada, backpressure, sem reset de core e sem importar relay/DB. Nosso Supabase/Realtime/OAuth continuam únicos; primeiro demonstrar lacuna/benchmark. |
| [Microsoft UFO @ eae3c0a8](https://github.com/microsoft/UFO/tree/eae3c0a8d168c47cb10df0652e293e092eda1078), MIT, ~10,3 mil | [inspector.py](https://github.com/microsoft/UFO/blob/eae3c0a8d168c47cb10df0652e293e092eda1078/ufo/automator/ui_control/inspector.py) L206–311 UIA FindAllBuildCache bounded 500; screenshot.py L82–133; app_agent_processing_strategy.py L628–705 combina UIA e detecção visual; Galaxy dependências/estados de tarefas. Python/pywinauto/pywin32/Pillow/OpenAI/LangChain; sua árvore de agentes não é catálogo MCP equivalente. | **ADAPTAR** cache UIA e dedupe de alvos após medição; não incorporar modelos/novo agente/infra Galaxy. Fallback para desktop e capability_match por tipo/ANY não satisfazem nosso bind owner/device/capability. |
| [RustDesk Server @ 27dc6db4](https://github.com/rustdesk/rustdesk-server/tree/27dc6db47ff64aa03e8cfafdefcae7bb5ecd2441), v1.1.17, AGPL-3.0, ~11,1 mil | [rendezvous_server.rs](https://github.com/rustdesk/rustdesk-server/blob/27dc6db47ff64aa03e8cfafdefcae7bb5ecd2441/src/rendezvous_server.rs) L50,445–500,680–720,813–822: identidade/presença TTL/rate-limit; [relay_server.rs](https://github.com/rustdesk/rustdesk-server/blob/27dc6db47ff64aa03e8cfafdefcae7bb5ecd2441/src/relay_server.rs) L487–539 expiração de geração própria; L570–609 fluxo/prazo, L667+ testes de escrita travada. Rust hbb_common/tokio/WebSocket/SQLx SQLite, servidores hbbs/hbbr. | **REFERÊNCIA conceitual**, implementar independente apenas se lacuna real. Não copiar AGPL para produto proprietário sem avaliação das obrigações de distribuição/rede, nem instalar relay, NAT punching ou SQLite paralelo. |
| [SSH-MCP @ ee00f916](https://github.com/tufantunc/ssh-mcp/tree/ee00f9167ef29166a07525088c5d78c3ffaebf63), v2.35.0, MIT, ~993 | [connection.ts](https://github.com/tufantunc/ssh-mcp/blob/ee00f9167ef29166a07525088c5d78c3ffaebf63/src/ssh/connection.ts) L437–510 retry apenas antes de início confirmado; session-manager.ts L64–77,184–195 close stale; policy/classifier.ts e reader-grammar.ts validam argumentos, não só primeiro verbo. 16 ferramentas: 5 sessão, 5 comando/sinal, 5 SFTP, reload. TS Node >=20.6 ssh2/Zod/SDK MCP/OpenTelemetry; sessão interativa é POSIX, não PowerShell. | **REFERÊNCIA** para classificação de comandos, terminal/recibos e timeout incerto; não importar outro SSH, chaves, servidor MCP, nem gramática Linux sem adaptação ao PowerShell. |
| [MCP Filesystem @ aeb33c4a](https://github.com/modelcontextprotocol/servers/tree/aeb33c4a7f9761f1428760579209344cbb7cb997/src/filesystem), 93,3 mil do monorepo, não da ferramenta | [lib.ts](https://github.com/modelcontextprotocol/servers/blob/aeb33c4a7f9761f1428760579209344cbb7cb997/src/filesystem/lib.ts) f7d65a7… L1348–1373 copy regular/no-overwrite/create exclusive; server.ts 293f759… L391–412,1394–1450 geração roots; __tests__/copy-file.test.ts e2e587c… cobre troca de symlink, destinos existentes, fora/IO. Package Node>=24, SDK2, Zod4/diff9; licença específica [LICENSE](https://github.com/modelcontextprotocol/servers/blob/aeb33c4a7f9761f1428760579209344cbb7cb997/src/filesystem/LICENSE) 4a939857… transição MIT→Apache-2.0, documentação CC-BY-4.0, revisar trecho por contribuição. | **ADAPTAR** cópia regular no-overwrite, controle de origem/destino/links, race-safe, sem servidor paralelo. Roots do cliente nunca amplia teto da política nativa. Não prometer sandbox: guardrails não equivalem a isolamento OS; TOCTOU/Windows exigem contraprova. |
| [WindowsMCP.NET @ dcb20fb4](https://github.com/pm-jd/WindowsMCP.NET/tree/dcb20fb4ae994c93b17be03ebda527bd1af12025), MIT, 15 estrelas, catálogo 18 | [WindowsMCP.NET.csproj](https://github.com/pm-jd/WindowsMCP.NET/blob/dcb20fb4ae994c93b17be03ebda527bd1af12025/src/WindowsMCP.NET/WindowsMCP.NET.csproj) 891742df… net10 Windows; MCP.AspNetCore/FlaUI.UIA3/FuzzySharp. Services/ActionLook.cs fa30ca12… L43–116 retorno pós-ação, ScreenSettler.cs 9c878dae… L29–35,60–92 amostragem bounded; Tools/PerformTools.cs L81–128 chain/stop. Doc de benchmark 30/12 b9657743… reporta GDI 44ms mediana, captura+PNG 110ms, reencode adicional 73ms e UIA 572–7806ms na máquina deles, não na Casa. | **REFERÊNCIA** retorno/readback limitado, cancelamento, dedupe visual e teste de latência, não capturar automaticamente após ação não autorizada; método de estabilidade temporal não prova efeito. Não importar exe .NET, HTTP API key/self-signed nem fallback por classe/processo. |
| [Bytebot @ 3d37894c](https://github.com/bytebot-ai/bytebot/tree/3d37894ce07ef8d8b40adc7fd309ad96c2a71313), Apache-2.0 raiz, ~11,1 mil, **arquivado 07/03/2026** | [computer-use.tools.ts](https://github.com/bytebot-ai/bytebot/blob/3d37894ce07ef8d8b40adc7fd309ad96c2a71313/packages/bytebotd/src/mcp/computer-use.tools.ts) 16 funções, L549–576 imagem PNG tipada e limite; main.ts L10–28 CORS curinga, body 50MB, proxy VNC. Ubuntu/Xvfb/nut-js/VNC/NestJS, agente/DB/UI. Licenças dos componentes/manifestos privados precisam revisão. | **HISTÓRICO SOMENTE**, ideia de payload MCP tipado já atendida por C13.7 com 512KiB, nada a incorporar. Arquivado, desktop separado, dependência múltipla, não device-bound. |

Todos os repositórios têm código fonte verificável; versões que não exibem release exata foram fixadas por commit. Testes existentes/documentados não foram executados nesta rodada pelos especialistas. Nenhum projeto comprova ganho no nosso ambiente por estrela, README, teste de terceiros ou benchmark de hardware diferente.

### 2. Catálogo próprio real (não expandido nesta fase)

C13.4: 24/24 operações remotas comprovadas anteriormente. C13.5: 24 preservadas e get_config/list_processes comprovados de novo, não afirmar 24 novas execuções. C13.7 na bancada 28 potenciais, quatro novas leituras validadas em código/contratos e testes, **0/7 novas ferramentas visuais comprovadas remotamente**. As duas ferramentas locais/não remotas (notepad_search_context, give_feedback_to_desktop_commander) ficam fora do catálogo público.

| Grupo | 24 remotas atuais (nomes exatos) |
|---|---|
| Configuração (2) | get_config, set_config_value |
| Arquivos (9) | read_file, read_multiple_files, write_file, write_pdf, create_directory, list_directory, move_file, get_file_info, edit_block |
| Busca (4) | start_search, get_more_search_results, stop_search, list_searches |
| Processos e terminal (7) | start_process, read_process_output, interact_with_process, force_terminate, list_sessions, list_processes, kill_process |
| Uso (2) | get_usage_stats, get_recent_tool_calls |
| Visual (4 candidatas, **não remotas atuais**) | list_monitors, list_windows, get_window_state, capture_window |
| Visual (3 pendentes de incorporação/autoridade e prova) | set_halo_state, move_agent_cursor, interact_with_window |

### 3. Matriz de capacidades e melhor caminho por necessidade

Legenda: **comprovada** = recibo/efeito anterior na própria CentralDark; **documentada** = fonte ou teste de referência, sem prova própria; **parcial** = subset próprio ou teste de bancada; **ausente** = não exposta/no catálogo; **pendente** = benefício/compatibilidade ainda não medidos.

| Capacidade | Estado próprio | Melhor referência / decisão de menor delta (não implementação) |
|---|---|---|
| Arquivos leitura/escrita/edição/metadados | Comprovada | manter DC próprio; Filesystem roots/no-overwrite como teste. |
| Busca paginada | Comprovada | preservar ripgrep/identidade de busca e limites, sem novo motor. |
| Terminal persistente | Comprovada | DC próprio; SSH-MCP confirma antes de retry e fencing de sessão. |
| Processos PID/nome/CPU/memória | Comprovada | projectProcesses no mcp-public-transport.ts:34–50 redige nomes/argv; manter retorno antigo. |
| Caminho executável/status exatos sem shell | Parcial | PortaMCP como inspiração, owner process list, Windows QueryFullProcessImageNameW/PROCESS_QUERY_LIMITED_INFORMATION do Win32 e Linux /proc/PID/exe quando permitido. Não expor username/cmdline/outros processos por padrão; consultar PID/process start, scope explícito, inacessível null; manter digest/grant legado; novo contrato ou campo opt-in após prova de compatibilidade, não ampliar os 24 grants. |
| Hash SHA-256 e cópia regular segura | Ausente como ferramentas próprias | PortaMCP/Filesystem; Rust sha2 já presente, streaming e filesystem owner; criação exclusiva destino, limites, path/identidade, zero sobrescrita/links, compensação de parcial. |
| Informações do computador | Pendente de investigação | PortaMCP system_info; somente metadata necessária (SO/cpu/mem/armazenamento), sem identificadores sensíveis; não inventar novo serviço. |
| Monitores, janelas | Parcial (C13.7) | CUA/Windows-MCP; token curto de janela, identidade PID/HWND/process start/geometry, negativos/DPI. |
| Captura de janela | Parcial (C13.7) | CUA já instalado, PNG reencodificado de pixels, CRC/dados limitados, outputSchema e imagem MCP nativa; Bytebot só referência redundante. |
| UI Automation e aplicativos | Parcial (C13.7) | CUA get_window_state alvo, UFO cache UIA bounded, Windows-MCP exclusão de own launch chain/hung probe; medir sem ampliar conteúdo ou fallback. |
| Mouse/teclado/interação | Ausente no catálogo remoto | CUA ação exata em fundo, alvo snapshot/elemento/claim, revalidar; primeiro click aprovado em fixture, texto/scroll/drag/keys só efeitos classificados e provados separadamente; nunca entrada genérica/press_enter implícito. |
| Cursor Ragnarok | Parcial local | CUA 0.28.2 cursor/sessão, position:null não confirma posição; prova independente do overlay e preservação do ponteiro físico. |
| Halo/notificações | Parcial local | renderer proprio, Windows-MCP geração/lease; alvo exato, CAS revisão, timeout idle só próprio e readback visual; notificação é efeito distinto, não confundir indicador e prova. |
| Comunicação/presença/pairing | Comprovada anteriormente | Supabase Realtime/auth próprio; session_vault.rs MAIN 3e2d496a… L595,658–667,1035–1056,1423–1505,1627,2118–2125,3044–3144 já valida heartbeat/refresh/claim/ACK/logout. MeshCentral/RustDesk/SSH-MCP dão padrões de fencing/reconexão; não duplicar. |
| Token refresh e reconexão após queda | Parcial, prova específica pendente | verificar timer antigo não apagar conexão nova, perda rede, mudança IP, replay, revogação antes/depois do claim, dois clientes/tenant, 1/10/20 chamadas, p50/p95 e duplicatas=0; usar fluxo proprietário existente, sem outro socket/relay. |
| Gestão de dispositivos/perfis autorizados | Parcial fora catálogo | MeshCentral modelo conceitual; manter user/device/grant/owner e RLS atuais; não importar RMM; teste multi-conta antes de expandir. |
| Navegador | Pendente de investigação | PortaMCP/CUA capacidades documentadas; decidir se integração agregaria valor sem duplicar Browser/CUA já existente. Inicialmente não incorporar browser automation, extensão ou capturas fora do alvo. |
| Telemetria | Parcial | DC próprio logger/recibo monotônico redigido, SSH-MCP lifecycle/rotação; não transmitir dados privados a terceiros; medir execução e transporte separados. |
| Linux/instalador/cliente de IA alternativo | Pendente | CUA Linux AT-SPI/X11 e Wayland têm restrições; reusar testes e API própria, não supor paridade. OAuth alternativo e isolamento multi-conta dependem de prova. |

### 4. Arquitetura consolidada, proposta (um motor, sem novos servidores)

```text
Cliente IA autorizado (ChatGPT hoje; futuros clientes após prova)
   ↓ MCP HTTP existente / OAuth e catálogo por capabilities permitidas
Commander comercial ── Supabase Auth, Realtime, filas, grants, recibos e presença atuais
   ↓ request/reservation exatos + owner/device/session/grant, prazo, dedupe
Segredo Agente Remoto (Tauri/Rust, pareamento permanente)
   ├── motor DesktopCommander próprio existente: arquivos/busca/terminal/processos
   ├── consultas nativas Rust/Node: path/process/hash/copy, só se benefício confirmado
   ├── CUA Driver instalado: percepção/target e efeito visual autorizado
   ├── Halo/Ragnarok nativos: lease, revisão, limpeza e efeito verificável
   └── transporte/telemetria atuais: reforçar fencing/reconexão só se prova justificar
   ↑ resultado tipado bounded + recibo/contraprova; sem novo login ou servidor
```

Ordem de encaixe: reusar capacidade existente → conectar componente instalado → biblioteca realmente útil → adaptar interface → menor delta no owner → desenvolver novo apenas se nenhuma solução adequada. Preservar exatamente autorização, claims, schema digest, policy digest, scopes, RLS, receipts e reversão. Não há solução plug-and-play completa para todos os projetos; o CUA e Commander existentes são os componentes já compatíveis, os demais são referências por capacidade, não aplicativos.

### 5. Classificação de risco por operação, alvo e efeito (proposta, sem mudança de política)

- **R0** leitura mínima e não mutante (PID/nome/CPU/memória habituais, geometria monitor/janela), grant explícito, finalidade contextual, sem pedir confirmação desnecessária por chamada.
- **R1** leitura contextual de conteúdo privado ou publicação de dados (caminho de executável, username quando especificamente necessário, árvore de janela, screenshot, arquivo e destino de exportação). Exigir alvo/escopo/identidade e minimização; nenhum segredo, dado de terceiro, screenshot/raw value em log.
- **E1** efeito local reversível e pontual (Halo lease, cursor próprio, click baseado em snapshot ou edição explícita) usa grant + autorização exata aplicável, preflight sem efeito, revalidação e contraprova/readback/cleanup.
- **E2** efeito externo, destrutivo, privilegiado ou irreversível (envio, upload, delete, kill, shell desconhecido, instalar, alterar permissão, submit/formulário) exige confirmação específica de alvo/efeito/destino, não herda o grant amplo de um botão/clique. Não iniciar por mera leitura ou descrição.
- **D0** negar identidade cruzada, acesso de credenciais/terceiros fora do escopo, janela/PID/snapshot obsoleto, alteração do pedido após consentimento, bypass de controles, replay ou efeito incerto sem confirmação. Não repetir possível efeito.

A classe é derivada pelo servidor do comportamento real com argumentos/target/reservation, não fornecida pelo cliente. Mesmo read-only não é necessariamente dado público. Exemplo: listar processos não é executar script PowerShell e caminho de executável não implica acesso a argumentos, username de terceiros ou shell; snapshot não é autorização para clicar; click em botão enviar não é observação; sequência não herda autorização; move de arquivo verifica origem/destino; caminho/link reciclado exige nova verificação. Classificação de comando por gramática e escopo, nunca apenas primeiro verbo. Preservar current grants 24; candidato novo requer consentimento exato, nenhuma ampliação automática.

### 6. Provas de aceitação, critérios de decisão e próximos passos (não implantação)

1. Fase de investigação: fonte, commit/blob, licença e dependências, catálogo/contrato, encaixe, manter vs não incorporar, benefício esperado e lacuna verificável. Equipe entregou 11 investigações; benchmark comparativo real NÃO realizado.
2. Após autorização da incorporação: fechar C13.7/C13.8 com o CUA existente (catálogo, autorização por alvo/efeito, Halo CAS, cursor e click de fixture, retorno estruturado, nenhum replay/fallback, prova via MCP próprio, preservar 24/24). O limite de CUA 0.28.2 position:null não é prova de movimento.
3. Próximo lote candidato de consulta/arquivos: path de executável sem shell em Windows e Linux autorizado; comparar baseline, retorno antigo/digest, PID reciclado, acesso negado/null, contagem/paginação, não divulgar path/username de terceiros. SHA256 arquivo vazio/fixture/grande e mutação durante leitura; cópia byte-a-byte, destino existente/link swap/cross-root/same-file/I/O error/zero parcial, nenhuma troca de ACL sem autorização.
4. Reconexão: função de refresh já existe, testar queda de internet entre claim/ACK, timer antigo, troca de IP/manifesto, revoke antes/depois claim, concorrência 1/10/20, isolamento de 2 clientes, p50/p95 execução/transporte separados, zero efeito duplicado, limite de memória. Aplicar somente o delta que o teste reproduzir.
5. Medir Windows/Linux e fixture visual sob mesma carga, DPI, janela minimizada/reutilizada, timeout, troca de sessão e estado incerto. Maturidade (testes/commits) e dependências devem favorecer o mínimo de manutenção; não incorporar alternativa só por mais estrelas.
6. Publicar somente lotes autorizados e validados, rollback exato, nenhuma implantação de produção durante Fase 1. O Remote pago permanece até prova ponta-a-ponta. Checkpoints existentes são os únicos owners documentais. FIXED_POINT da investigação: comparação de código, licenças, catálogo inicial, matriz de capacidades e recomendações registradas; FIXED_POINT de incorporação/produto permanece pendente.

### 7. Evidências próprias preservadas

Último C13.5 em produção: 24 remoto, leitura real e pareamento preservados. C13.7 candidato: 21.258/21.258 arquivos verificados no selo f3b90cc1..., 28 testes child, 18 visual + 12 política Rust, 5 testes contrato backend e typecheck integral SDK 1.32.2/TS6.0.3; SQL PostgreSQL 17.5 descartável 24 grants originais idênticos, 28 consentimento pending, 16 negativas, zero auto grant. Juiz detectou PNG truncado; correção CRC/IDAT/IEND/inflate bounded e seis negativos retestados. Nenhuma dessas provas de bancada representa ferramenta visual remota publicada. Fonte privada não enviada a VPS; versão candidata permanece local. A fase 1 de pesquisa NÃO alterou motor. O relógio existente foi reconciliado com a prioridade de investigação somente, sem criar novo agendamento ou modificar a cadência.
