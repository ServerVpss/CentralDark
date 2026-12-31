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
