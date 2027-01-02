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

## Missão corrente — candidato Windows escolhido pelo CHEFE para validação

<!-- CD-SEGREDO-CANDIDATO-WINDOWS-20270102 -->
#OBSERVACOES#
@owner: Segredo Agente Remoto
@doc_ref: ../segredo-agente-remoto/README.md; docs/ARCHITECTURE.md; docs/INSTALLATION.md; docs/RELEASE.md; instalador/README.md
@last_updated: 2027-01-02 (Bahia)
@escopo: checkpoint único do candidato atual; preservação integral do produto anterior, fontes, capacidades, dados, instalação e histórico; nenhuma promoção de código ou troca de instalação neste registro.
@implementado: candidato atual identificado, documentação e recibos conferidos na Casa; missão anterior mantida somente como histórico, sem comandar o roteiro ativo.
@pendente: aceite visual e testes do CHEFE, reconciliar dependências/arquivos de compilação faltantes, empacotar versão atualizada, teste em outro computador, contraprova, integração/publicação autorizada e faxina autorizada.
@estado: CANDIDATO_ATUAL_EM_VALIDACAO; FIXED_POINT=PENDENTE.
@next_cursor: preservar exatamente o candidato; continuar os testes do CHEFE a partir dos recibos existentes, sem recompilar por rotina nem substituir a instalação anterior.

### Intenção vigente — decisão do CHEFE, 02/01/2027

O candidato atual é a referência única desta missão e será mantido integralmente enquanto o CHEFE realiza seus testes. A aceitação definitiva será decidida por ele depois dos testes. Preservar as capacidades, o código funcional e o histórico do Agente Remoto anterior; não ressuscitar seus roteiros antigos como missões ativas, nem descartar arquivos da fonte oficial por ausência nesta bancada. Um escritor por escopo. Não substituir a instalação em uso, publicar o candidato como release aprovado, apagar candidatos/recibos ou iniciar faxina antes da autorização e das provas aplicáveis.

### Referência exata do candidato e último PASS

- Ambiente: Casa, dispositivo SEGREDO; bancada existente `F:/.tmp/segredo-installer-unified-20270102`; fonte em `app/`, recibos em `build/`, pacote em `dist/`. O caminho é localizador, não nova fonte canônica concorrente.
- Base Git do recibo: `ea132e445661bc3ba10e7c81f391cefc05e00f65`. Owner fonte definitivo: `CentralDark-Core/apps/modulos/segredo-agente-remoto/`.
- Recibo `build/documentation-review-receipt.json`, SHA-256 `79df8344adc3119706f3615e751a53911b91302eb77a068b1acf3a1d3f76c218`; estado DOCUMENTED_LOCAL_REVIEW_PENDING; 65 diferenças inventariadas, 54 fontes com rastro interno, 5 documentos, 55 caminhos exclusivos da MAIN não presentes na bancada. Esses 55 não são autorização de exclusão; reconciliar no owner antes de integrar.
- Verificação `build/documentation-verification.json`, 2027-01-02T09:04:48.162Z, SHA-256 `fce0fa6e73bf31bd83a23a08f0f3c8f90590cbb0c157325aefbd6f5d16383e4e`: bytes originais de 54 arquivos verificados por remoção do comentário, 5 hashes de documentos, 65 referências de código, zero erros. Escopo: validateDiffCoverage/codeDocContext; CI integral e flow registry não executados.
- Contraprova atual via Remote Desktop Commander: 59/59 hashes (54 fontes + 5 documentos) correspondem exatamente ao recibo; zero divergências. Testes focais registrados no processo 44360, exit 0: nativeContextMenu, liveMotorDiagnostics, pairingCollection e typecheck.
- Documentos: `app/README.md`, `app/docs/ARCHITECTURE.md`, `app/docs/INSTALLATION.md`, `app/docs/RELEASE.md`, `app/instalador/README.md`.
- Instalador anterior preservado, não confundir com build novo: `dist/Segredo Agente Remoto_0.1.8_x64-setup.exe`, 43.248.128 bytes, SHA-256 `237d693ab1b2074e10f66cb75f63dfc3ed3e7cb0d1185fb39ec42d015a0b88cb` conferido diretamente. Recibo correspondente `.exe.receipt.json`: INSTALLER_HOST_AND_NATIVE_PAYLOAD_VERIFIED_NOT_INSTALLED, NotSigned; instalação, runtime e pareamento desse pacote não comprovados. As alterações visuais posteriores não estão nesse pacote.
- Receita existente `app/scripts/release/package-windows.ps1` e `verify-tauri-bundle-identity.mjs`: retomar artefato válido com prova da transformação NSIS do marcador Tauri, sem exigir igualdade indevida de hashes cru/empacotado nem repetir compilação sem alteração causal. A presença dos scripts não prova novo pacote.

### Delta — pareamento local antes do código (02/01/2027)

<!-- CD-SEGREDO-PAIRING-MOTOR-FIRST-20270102 -->
- Decisão do CHEFE: cristalizar a interface já aberta no monitor principal (BridgePanel e estilos reais compartilhados com a prévia); manter nome oficial Segredo Agente Remoto, sem rótulo de teste/candidato no produto ou no nome de entrega. A prévia usa adapter ilustrativo; o release usa cofre e motor nativos.
- Ordem implementada: vínculo explícito -> conta/token validados -> motor STDIO existente e logs -> prontidão local comprovada -> solicitação do código -> confirmação explícita -> execução somente autorizada. Falha de motor impede novo código.
- Arquivos alterados exclusivamente no cone de pareamento: `app/src-tauri/src/session_vault.rs`, SHA-256 `54b89c266f1f797a7750fedc35677094dcd8aa318772ee883aa86d1da71ff788`; `app/tests/pairing-collection.regression.mjs`, SHA-256 `9ee9df0155c20653de2f9ab8d0404dd0079dee277d9e686074cefa3c30d6b8fc`. README local atualizado, blob `6806819458eda0d2b18e5829d5a71d000a4c437f`.
- Regressão real da lógica Rust extraída com fixture: processo RDC 40504, exit 0. Motor pronto antes de /pair/start, zero pedidos na falha, uma solicitação após recuperação, conta/janela recusadas, consentimento e persistência preservados. Não é prova de pareamento real.
- Prévia existente preservada: Chrome PID 33112, título Segredo Agente Remoto. Motor e BridgePanel preservados nos hashes anteriores; 61 arquivos selados no preflight. TypeScript e Vite de produção passaram; build nativo/empacotamento em curso no processo RDC 6012. Aguardam-se recibos finais e leitura da pasta de entrega.
- Referência oficial: [Desktop Commander](https://github.com/wonderwhy-er/DesktopCommanderMCP/blob/main/src/remote-device/device.ts#L298-L315). Reusar builder existente, cache e verificador Tauri/NSIS. Sem substituir instalação atual; sem promoção definitiva antes do aceite humano.
- Os recibos 65/54/5 e 59/59 do delta documental anterior permanecem como baseline histórico, não como hashes atuais dos arquivos funcionalmente modificados.

### Resultado do empacotamento — 02/01/2027, 06h39 (Bahia)

<!-- CD-SEGREDO-PACKAGE-20270102-1724057f -->
- Processo RDC 6012: exit 0, PACKAGE_DONE. TypeScript, Vite, build Rust/Tauri, NSIS, identidade do executável (3 contraprovas do marcador), interface e animações do instalador, conteúdo incorporado e cópia final aprovados. 61 arquivos selados antes e conferidos depois do build, sem divergências no cone selado. Motor preservado com 2.710 arquivos verificados de 2.711 totais.
- Entrega única: `F:/.tmp/segredo-installer-unified-20270102/dist/Segredo Agente Remoto_0.1.8_x64-setup.exe`, 43.241.472 bytes, SHA-256 `1724057fe45f143b7f2a9a227cae6b344ffac7090201db512cc8547903f0d162`. Recibo adjacente `.exe.receipt.json`, verificado em 2027-01-02T09:39:08.6038693Z. Estado INSTALLER_HOST_AND_NATIVE_PAYLOAD_VERIFIED_NOT_INSTALLED. Hash final reconferido diretamente.
- Aplicativo interno: `SegredoAgenteRemoto.exe`, SHA-256 empacotado `65d8eb656ef0099587752de25b6d2814ce99c608db6d47e0b7bf317c52e9a940`. Nome oficial preservado, sem sufixos de teste. Motor com manifesto `8fa1acdbe03268749937a2bff39fc7c3004ad48ac7515fdfb8193d0a5b0eba35`.
- Pacote anterior `237d693a...` preservado no rollback interno. Prévia Chrome PID 33112 permanece aberta. Solicitação de abertura da pasta enviada ao Explorer; leitura de volta da janela não confirmada. Nenhuma instalação ou substituição do aplicativo em uso.
- Limites: instalador sem assinatura digital; instalação, funcionamento nativo e pareamento real aguardam os testes e aceite do CHEFE. Sem publicação do código candidato como produto definitivo. Não repetir o build deste artefato se suas dependências não mudarem.

### Roadmap ativo / checklist cumulativo

| Etapa | Estado |
| --- | --- |
| Documentação, inventário, rastreabilidade e testes focais | APROVADO_LOCAL — 65/54/5; zero erros; 59/59 hashes reconferidos |
| Revisão visual e testes do CHEFE | EM_ANDAMENTO / decisão final pendente |
| Reconciliar arquivos de compilação ausentes e preservar funcionalidades anteriores | PENDENTE |
| Empacotar o candidato atualizado pela receita existente | CONCLUIDO — recibo e SHA-256 final conferidos |
| Instalar/testar no outro computador, vínculo e contraprova | PENDENTE |
| Aceite final do CHEFE; consolidar candidato no owner, publicar e reler MAIN | PENDENTE |
| Faxina dos temporários autorizados, só depois de preservação e aceite | PENDENTE |

LAST_PASS: instalador atualizado empacotado, copiado e conferido; prévia e rollback preservados.
NEXT_CURSOR: testar o instalador atualizado em outro computador, confirmar instalação, pareamento e execução autorizada; aguardar decisão do CHEFE.
FIXED_POINT: PENDENTE (produto). Este checkpoint não declara integração, instalação, release novo ou aceitação humana.

### Histórico preservado

Os registros anteriores abaixo permanecem para rastreabilidade, não constituem o roteiro ativo desta missão. Não remover capacidades válidas nem modificar a instalação anterior. O histórico Git permanece intacto.

## Histórico — missão anterior: unificação e evolução da arquitetura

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
