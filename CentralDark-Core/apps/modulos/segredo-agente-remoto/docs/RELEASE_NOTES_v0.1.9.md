# CentralDark Agente Remoto v0.1.9 — RASCUNHO

RELEASE_VERSION=0.1.9
RELEASE_STATUS=DRAFT_NOT_RELEASED
RELEASE_LAST_UPDATED_UTC=2027-01-01T03:05:06.331Z
SOURCE_MANIFEST_VERSION=0.1.8
RELEASE_TAG=NOT_CREATED
RELEASE_INSTALLER=NOT_BUILT
RELEASE_SHA256=UNKNOWN
WINDOWS_TREE_OWNER=docs/INSTALLATION.md
WINDOWS_TREE_DOCUMENTATION=TARGET_SPEC_ONLY
WINDOWS_TREE_NATIVE_MCP=NOT_IMPLEMENTED
WINDOWS_TREE_APPDATA_MIGRATION=NOT_IMPLEMENTED
WINDOWS_TREE_NSIS_DUAL_TEST=NOT_RUN
WINDOWS_TREE_100_PERCENT_RUNTIME=NOT_PROVEN
DOC_SCOPE_UPDATED=docs/RELEASE.md,docs/RELEASE_NOTES_v0.1.9.md
DOC_SCOPE_REVIEW_UTC=2027-01-01T03:05:06.331Z
DOC_SCOPE_REVIEWED_NOOP=CONTRIBUTING.md,CODE_OF_CONDUCT.md,docs/RELEASE_NOTES_v0.1.8.md
DOC_SCOPE_NOOP_REASON=contributing ja rege o writer, codigo de conduta sem mudanca, notas da release 0.1.8 historicas e congeladas.
DOC_WRITER_OWNER=centraldark-halo-main (owner existente; metodo self-documentation)
HUD_MISSION_ID=CENTRALDARK_REMOTE_AGENT_HALO_RADEON
HUD_RECEIPT_REF=https://github.com/ServerVpss/CentralDark/pull/1977#issuecomment-6888674883
CODE_SEAL_RULE=TOUCHED_FUNCTION_ONLY
WORKFLOW_GATE=LOCAL_TEST_REQUIRED_REMOTE_CI_UNKNOWN


## Mudancas candidatas ja implementadas em DEV local

- Migracao da interface do Bridge existente para React + Tauri/Rust, preservando Halo e o Bridge Electron antigo.
- Moldura do cliente com arraste, minimizar, maximizar/restaurar, redimensionar e ocultar para bandeja.
- Nome exibido CentralDark Agente Remoto, sem termos internos como RUST / TAURI ou Remote Bridge.
- Responsividade do painel e login em janelas estreitas, com rolagem e cartoes sem compressao.
- Leituras de conexoes local, Tailscale e MCP separadas por estado; login Supabase e cofre DPAPI existentes preservados.

## Provas DEV existentes (nao sao prova de Release)

- npm run lint: PASS. npm run build e TypeScript: PASS.
- Tauri DEV compilou e a janela foi aberta; bandeja e quatro overlays observados em logs.
- Botoes da janela testados via UIAutomation; ocultar manteve processo vivo.
- Captura visual de layout estreito confirmou correcao da responsividade; Vite local :1420 respondeu HTTP 200.
- Rastro da etapa visual e nomes: docs/RELEASE.md e comentario no funil HUD #1977.

## Gates pendentes

- [ ] Reconciliar fonte local C: e owner versionado F:, publicar codigo e documentos no mesmo SHA.
- [ ] Provar persistencia/renovacao da sessao DPAPI apos reiniciar, logout e revogacao.
- [ ] Testar pareamento consentido e motor remoto autorizado com ferramentas do Hermes, sem segundo executor.
- [ ] Passar cargo fmt, clippy, test, seguranca e regressao no conteudo de release.
- [ ] Compilar Release/NSIS, testar UAC usuario/todos, rollback, SHA-256 e readback.
- [ ] Promover juntos os tres manifests de 0.1.8 para 0.1.9 somente no gate de release.
- [ ] Gerar tag e Release oficial, confirmar links/artefatos e so entao marcar RELEASE_STATUS=RELEASED.

## Historico de atualizacoes desta candidata

- 2027-01-01T03:05:06.331Z: RC3 intermediario normal (PE app asInvoker/setup highestAvailable, uiAccess=false; selo integral e bytes confirmados), sem instalacao, admin persistente nem publicacao; detalhes e hashes abaixo. NEXT_CURSOR=PROVAR_INSTALACAO_E_PAREAMENTO_NO_NOTEBOOK_SEM_AFETAR_CASA.

- 2027-01-01T02:21:01.972Z: baseline NSIS extraido/verificado, delta final de recibo nativo em session_vault.rs e provas 80 Rust, 28 API/MCP, 17 SQL/biblioteca; ver detalhes abaixo. Novo build incremental pendente, nenhuma instalacao ou publicacao.

- 2027-01-01T01:51:56.929Z: C13.8 candidato visual 24 + 7, receita deterministica no owner `scripts/release/managed-motor-c13/`, manifesto final `90c10d20bcd14f98ca6bd7c934773b890f0e4e335bbe6d81bc72bd404475953e`. Recibos locais: selo 21.258/21.258, API+MCP 17/17 e SQL historico 13/13; detalhes e limites no bloco C13.8 abaixo. Nao ha tag, instalacao nem prova dos sete via MCP remoto nesta rodada. NEXT_CURSOR=VALIDAR_RUST_FINAL_NSIS_E_MCP_REMOTO_SEM_REGRESSAO.

- 2026-11-15T04:14:35.517Z: unica arvore Windows TARGET documentada em docs/INSTALLATION.md; writer revisou os 10 documentos pertinentes, registrou CURRENT versus TARGET, NSIS both, dados por usuario e gates de DPAPI/migracao/rollback. Nenhum motor Rust/instalador v0.1.9 foi implementado nem arquivo existente movido. NEXT_CURSOR=NATIVE_RUST_MCP_AND_NONDESTRUCTIVE_MIGRATION_THEN_DUAL_NSIS_TEST.

- 2026-11-15T04:01:54.242Z: fork oficial criado ServerVpss/DesktopCommanderMCP (parent wonderwhy-er/DesktopCommanderMCP, MIT, HEAD bce370e9395f5bc74eda34913e5ae1dee48df8f8). Mapeada divergencia: Casa adapter usa 0.2.48, fork tem 0.3.3; health Casa HTTP 200 com engine_connected=false. Port do motor MCP ao Tauri Rust e pacote de .exe nativo NAO IMPLEMENTADOS; nao mudar adaptador antigo nem habilitar atendimento. Architecture e RELEASE atualizados; docs restantes preservados com motivo. NEXT_CURSOR=PORT_FIRST_AUTHORIZED_READ_ONLY_TOOL_AND_PROVE.

- 2026-11-15T03:52:20.307Z: CONTRAPROVA do gate final: Bash -n PASS; fixture Git isolada com selo+docs+scope+HUD PASS (exit 0); codigo sem selo BLOQUEADO (exit 1); CHANGELOG alterado com timestamp antigo BLOQUEADO (exit 1); CHANGELOG fora de DOC_SCOPE_UPDATED BLOQUEADO (exit 1). Writer continua responsavel por revisar a semantica e a completude do escopo; CI local nao impede digitacao no editor, e nao foi publicado no GitHub. Testes em fixtures isoladas apagadas ao terminar. NEXT_CURSOR=HUD_RECEIPT_AND_RECONCILE_F_WHEN_CHEFE_AUTHORIZES.

- 2026-11-15T03:50:18.521Z: correção da contraprova do gate. A lista DOC_SCOPE_UPDATED pode ser reutilizada quando a causa e os documentos sao os mesmos; DOC_SCOPE_REVIEW_UTC renovado no diff e igual ao RELEASE_LAST_UPDATED_UTC e obrigatorio. Assim, gate bloqueia revisao ausente sem forcar escrita inutil na lista. Sintaxe CI deve ser revalidada; sem CI publicado.

- 2026-11-15T03:48:20.365Z: cristalizada a lei do selo incremental no mesmo writer e nos owners existentes. Gate do CI local ampliado: selo e campos no diff por fonte tocada, escopo e data por documento, referencia do HUD; Git/main e runtime ainda nao provados. Escopo documental: CONTRIBUTING.md, docs/RELEASE.md, docs/RELEASE_NOTES_v0.1.9.md, CHANGELOG.md. Preservados por escopo: docs/ARCHITECTURE.md, docs/PRIVACY.md, docs/INSTALLATION.md, docs/TROUBLESHOOTING.md, README.md, README_CN.md, SECURITY.md, CODE_OF_CONDUCT.md e release historica v0.1.8. NEXT_CURSOR=SMOKE_GATE_SEQ_AND_KEEP_DRAFT_019.

- 2026-11-15T03:38:48.768Z: contraprova final do novo gate semantico no mesmo CI existente: bash -n PASS; delta codigo+docs+comentario exit 0; delta com docs mas sem @rastro exit 1; delta com @rastro mas sem docs exit 1. Fixture Git temporaria removida. Frontend ESLint/TypeScript/Vite PASS (1699 modulos). cargo fmt --check retornou divergencias de formatacao no Rust, por isso RUSTFMT=FAIL; nenhuma reformatacao geral aplicada. Tauri DEV com 4 overlays e tray observado em log. Versao ainda 0.1.8 nos manifests; v0.1.9 DRAFT; no commit/push. NEXT_CURSOR=REVIEW_REMAINING_FUNCTIONS_INCREMENTALLY_AND_RECONCILE_C_F.

- 2026-11-15T03:36:02.899Z: auditoria semantica: 34 arquivos-fonte, 22 documentos e 152 declaracoes de funcoes aproximadas (regex, nao AST). Comentarios de intencao em React (App, BridgePanel, RemoteAgentLogin), Rust (lib, session_vault, watcher) e CSS dos mesmos owners; sem mudar logica. CONTRIBUTING e RELEASE atualizados. CI verifica marcador por arquivo, nao semantica por funcao. NEXT_CURSOR=TESTAR_GATE_E_TESTES_DO_CODIGO; CI remoto e release ainda pendentes.

- 2026-11-15T03:18:45.001Z: reconciliados os documentos raiz CHANGELOG, CONTRIBUTING, README, README_CN e SECURITY com os fatos DEV da candidata 0.1.9; CODE_OF_CONDUCT lido e preservado. Nenhum build, release ou commit executado por esta edição. NEXT_CURSOR=RECONCILE_C_TO_F_GIT_AND_VERIFY_CI.

- 2026-11-15T03:13:14.227Z: verificado gate em repo Git temporario isolado: delta com codigo+docs EXIT=0 (PASS), codigo sem docs EXIT=1 (bloqueado), Bash -n PASS; fixture temporaria removida. A ativacao do workflow em CI remoto continua NOT_RUN.

- 2026-11-15T03:09:47.661Z: gate adicionado em .github/workflows/ci.yml; PR com mudanca de codigo precisa atualizar RELEASE.md e notas da candidata com timestamps no mesmo diff. Validacao CI em runner ainda NOT_RUN.

- 2026-11-15T03:08:29.426Z: criado DRAFT da v0.1.9 e regra documental obrigatoria. Esta nota nao afirma build nem publicacao de 0.1.9.

**A cada delta posterior:** atualizar RELEASE_LAST_UPDATED_UTC e acrescentar uma linha causal com arquivos, testes e NEXT_CURSOR, preservando este historico.

<!-- CENTRALDARK_AGENT_WINDOWS_TREE_20261115 -->
## Estado da arvore proposta
TREE_LAST_UPDATED_UTC=2026-11-15T04:14:35.517Z
TREE_CANONICAL=docs/INSTALLATION.md
O contrato documental do target esta atualizado, mas o
instalador, migracao e motor MCP Rust estao NOT_PROVEN.
<!-- /CENTRALDARK_AGENT_WINDOWS_TREE_20261115 -->

<!-- CENTRALDARK_HALO_FOCUS_CUA_20261119 -->
## Nova capacidade candidata — foco por monitor/janela + cursor virtual

RECORDED_UTC=2026-11-19T09:06:53.084Z
CANDIDATE=0.1.9-DRAFT
AUTHORITATIVE_SOURCE=centraldark-halo-main
DOC_SCOPE_UPDATED=docs/RELEASE.md,docs/RELEASE_NOTES_v0.1.9.md
DOC_SCOPE_REVIEWED_NOOP=docs/RELEASE_NOTES_v0.1.8.md
RELEASE_INSTALLER=NOT_BUILT
RELEASE_TAG=NOT_CREATED
SOURCE_COMMIT=NOT_CREATED

- Preservado o `working` legado em todos os monitores quando `target` esta ausente.
- Adicionados `target.monitor` (bounds da topologia humana confirmada) e `target.window` (PID/HWND Win32 vivo, visivel e foreground); outras telas permanecem apagadas.
- Cua blink 3 ciclos nativo acionado na mesma instancia via `blinkCursor`, sem Python e sem overlay Hermes. Nenhuma dependencia de copia do codigo do OpenBot.
- Receita reproduzivel gravada em `scripts/windows/Test-State.ps1` e em `docs/RELEASE.md`.
- Rust cargo check offline PASS depois de aplicar a LIB do MSVC OneCore da instalacao existente, 14 unit tests PASS; npm lint PASS; npm build PASS; parser PowerShell PASS; cargo build debug PASS.
- Compilacao de release nativa, teste real de selecao de janela, readback do Cua, assentimento visual e sincronizacao Git ficam separadamente pendentes ate medicao real. Binario de tray aprovado nao foi sobrescrito.
- NEXT_CURSOR: validar build de release, observar ALL/MONITOR/WINDOW e rollback; depois sincronizar delta no owner versionado com gates e SHA.
<!-- /CENTRALDARK_HALO_FOCUS_CUA_20261119 -->

## Cursor do Agente Remoto — 60 px, restrito ao agent-control

- Owner: centraldark-halo-main; componente RagnarokCursor montado somente em AgentWindowChrome, sem cursor global ou sprite sobreposto a interface.
- Seta e mao animadas: 60 x 60, hotspot (0,0), sequencias de 100 ms e 200 ms preservadas. Os oito quadros PNG usados pela implementacao aprovada na Casa ficam versionados em src/assets/ragnarok-cursor, por autorizacao expressa do CHEFE. Origem declarada nos metadados locais: Ragnarok Offline local GRF runtime; licenca externa nao verificada.
- Prova local: Agente Remoto PID 3384; GetCursorInfo confirmou seta e mao customizadas de 60 x 60, hotspot 0,0, com quadros distintos enquanto o ponteiro permanecia parado. Fora da janela, STOCK_32512, 32 x 32. Bridge 9101 manteve PID 18188 e health ok. CHEFE aprovou o resultado visual.
- Contraprova deste candidato sobre main 196f4bf9: npm run build (TypeScript + Vite) PASS com os mesmos arquivos do componente e os oito sprites usados na Casa. A montagem em App.tsx foi aplicada a main sem sobrescrever as demais alteracoes da copia local.
- Escopo: somente cursor. O painel de logs ao vivo da copia local diverge da main e nao foi promovido aqui. Nao houve novo instalador, release, deploy ou teste individual nos quatro monitores.
- NEXT_CURSOR: sincronizar a Casa preservando deltas alheios e reconciliar painel de logs no owner existente.
RECORDED_UTC=2026-12-02T23:37:15.5700077Z

## C13 — motor gerenciado Windows (candidato)

- Owner de release: docs/RELEASE.md, secao CENTRALDARK_MANAGED_MOTOR_C13, e scripts/release/managed-motor-c13/.
- Selo C13 final: 2eb45353e94fb85e13029975e02b81968fb7cc6271e6c9b0ea9cb5eabdd8c441. 21.259 arquivos totais; 12 JS substituidos, 3 JS novos e 1 binario Windows rg.exe oficial substituido. Prova real isolada: search/pager/stop e negacao de outro dono no ambiente limpo, catalogo 24 preservado.
- PASS: patch historico aplicado isoladamente, reproducao exata de 15 JS, verificacao dos 21.258 itens, entrada real dist/index.js com bootstrap/preflight HMAC, catalogo 24, leitura sintetica assinada, rejeicoes. Sem alteracao de producao.
- PENDENTE: NSIS funcional e verificador de extracao, installer/build completo, instalacao isolada, pareamento real, escopos remotos e reconexao, rollback, tag/readback. Versionamento atual preservado. Nao declarar release.


- Reconciliacao canonica sem excluir arquivos MAIN; Tao 119 arquivos reproduzidos via patch/arquivo oficial pinados, Cargo resolucao locked/offline 348 pacotes PASS, pnpm 17 importers confirmados, typecheck + Vite producao PASS. A prova nativa isolada C13 assinada incluiu a leitura legada; instalador e deploy permanecem pendentes.

- Gate final de fonte: ESLint 0 erros/avisos, typecheck/Vite 1725 modulos PASS; fixture do restore lifecycle e fixture de concorrencia/owner/bearer/consentimento PASS. Instalacao/pareamento remoto real nao executados neste lote de fonte.

- Formatacao das 15 fontes Rust alteradas PASS; fixture pairing apos formatacao PASS. Gate global fmt ainda aponta somente ragnarok_cursor.rs preexistente, preservado fora do escopo; nao declarado verde global.

- Compilacao canonica formatada cargo check --locked --offline PASS; duas imagens de notificacao incorporadas iguais ao build nativo. 34 warnings compilador permanecem, clippy nao executado. Nenhuma alteracao do binario/recursos reais, sem NSIS/deploy.


## C13.8 — pacote visual nativo e telemetria (candidato de bancada)

RECORDED_UTC=2027-01-01T01:51:56.929Z
CANDIDATE=0.1.9-DRAFT
MOTOR_CANDIDATE=C13.8
MOTOR_BASE_MANIFEST_SHA256=bd500c9619d2a0bd032981dbcac2b6efbfb744d177dd75d7edc9fa3dc3e81e2f
MOTOR_CANDIDATE_MANIFEST_SHA256=90c10d20bcd14f98ca6bd7c934773b890f0e4e335bbe6d81bc72bd404475953e
RELEASE_INSTALLER=NOT_BUILT
RELEASE_TAG=NOT_CREATED

- Fonte e reproducao: `docs/RELEASE.md`, secao CENTRALDARK_MANAGED_MOTOR_C13, com patch `scripts/release/managed-motor-c13/C13.8-source.patch`, recibos e verificadores existentes. Cinco JS do motor reproduzidos; 21.252 entradas do motor intactas e runtime Node v26.5.1 preservado. Nenhum novo executor ou payload pesado versionado. O motor comercial C13.5 anterior permanece como referencia comprovada; a selagem C13.8 nao demonstra implantacao.
- Catalogo candidato: quatro leituras (`list_monitors`, `list_windows`, `get_window_state`, `capture_window`) e tres efeitos (`set_halo_state`, `move_agent_cursor`, `interact_with_window`). O par autenticado existente e a cadeia assinada preflight/claim/recibo permanecem; somente os dois sinais visuais podem usar concessao persistente especifica, sem auto-grant. Interacao requer autoridade especifica e nao repete efeito incerto. Captura observa os limites de alvo, formato e tamanho; nenhuma ampliacao automatica de escopos existentes.
- Contraprovas locais relatadas pelo executor do lote, sem chamada de producao: selo integral 21.258/21.258; API+MCP 17/17; SQL historico 13/13 com definicoes reais capturadas e identidades sinteticas. Fixture PGlite da migracao preservou 24 grants, catalogo 31 ainda pendente de autorizacao, 28 casos negativos e dois sinais.
- Interface e telemetria: suite de diagnostico 3/3, incluindo geracao e replay tardio; Realtime 3/3; Vite 1.726 modulos. Rust focal de isolamento de logging PASS; suite Rust integral final: 79 PASS, 0 falhas, 3 ignorados, 102,15 s. `cargo build --offline --locked --bin segredo-agente-remoto` exit 0 em 1 min 58 s (perfil debug DEV, nao instalador). Fixture de lifecycle do terminal retornou exit code 7 local, sem aplicativo vivo; nao prova lifecycle em producao.
- PENDENTE: gates de release/NSIS, extracao e verificador independente, instalacao isolada, rollback, reconexao e sete capacidades pelo cliente MCP remoto autorizado; regressao das 24 e concessoes em producao. Os testes de SQL, efeitos locais e interface nao substituem a contraprova real ponta a ponta. Nenhuma tag, release ou implantacao C13.8 declarada. FIXED_POINT=PENDENTE.
- NEXT_CURSOR: reconciliar os recibos finais no checkpoint existente `CentralDark-Core/apps/modulos/checkpoint/segredo-agente-remoto.md`, validar o mesmo candidato exato e preservar a base comprovada ate o aceite.

 
#### C13.8 - refinamento final de telemetria e baseline NSIS

- Baseline NSIS de bancada anterior ao refinamento final: compilacao Release otimizada PASS (6m35s); receita oficial completou em 876,63 s, extracao 7-Zip e verificacao de 21.258/21.258 entradas PASS, selo C13.8 inalterado. Setup SHA-256 `98dbb297cb8d9eba7e0b2e550b6e372b83c28388fd8a1a7a1e4ff9b4574ee89a`, ZIP SHA-256 `a5d904cdf16c5741b7dc185c6db1dfad81fcef5e35de06eaae8e28edcaac9b39`, recibo SHA-256 `17183457a4a96f45299584e07c31293208584312f5342b10c644bdaad85d34e1`, estado INSTALLER_CONTENT_VERIFIED_NOT_INSTALLED. Instalacao e runtime NAO provados. Artefatos preservados como baseline distinto.
- Delta final estritamente em `src-tauri/src/session_vault.rs` SHA-256 `e6eb7aab1f5636a3a32386845d84024a2f8e0411ef224f51b412245c8744dd26`: recibo `native_dispatch_v1` com tempo real de dispatch medido, aceito apenas para terminal completed/failed e intervalo 0 a 45.000 ms; amostra fora da faixa permanece somente no log local, sem inventar ou truncar metrica persistida. Sem motor novo, tabela duplicada, alteracao de grants ou exposicao de credenciais.
- Provas de bancada fornecidas pelo owner deste lote: suite Rust final 80 PASS/0 fail/3 ignored, API/MCP 28 aprovadas, SQL/biblioteca de recibos 17/17. O resultado refere-se a fixture e contratos auditados, nao a implantacao. Novo instalador com este delta pendente de build incremental e contraprova de extracao; publicacao, instalacao e sete ferramentas remotas continuam pendentes. NEXT_CURSOR=REBUILD_NSIS_EXACT_NATIVE_RECEIPT_AND_VERIFY; FIXED_POINT=PENDENTE.

 
#### C13.8 RC3 intermediario - Windows normal, sem elevacao persistente

- Base canonica do lote: `ServerVpss/CentralDark@e7e70248bbde5108ad093b25f159a6aa97c9acd1`, owner `CentralDark-Core/apps/modulos/segredo-agente-remoto`. A fonte historica do motor e os selos C13/C13.5/C13.8 continuam os mesmos; nenhuma alteracao no catalogo ou na autorizacao por este delta PE. A copia de fonte RC3 apresentou 194 arquivos com readback SHA-256; fonte testada documentada no recibo de bancada, sem copiar payload de 21 mil arquivos nem registrar caminhos locais de desenvolvimento em Git.
- Dois arquivos do app esclarecem explicitamente sua identidade PE: `src-tauri/build.rs` SHA-256 `834f848bb560c4fffe8d7b98511a31794cab1b88fc04cd50726f18b0a3dec764` e `src-tauri/windows-app-manifest.xml` SHA-256 `debbc886d79228c211ae063f3b1d230b59bb39768c9ff3b574c08c7a10a4ccab`. Manifesto validado por `mt.exe` no EXE bruto e extraido: `asInvoker` e `uiAccess=false`. Setup NSIS `highestAvailable` e `uiAccess=false`, preservando `installMode:"both"`; elevacao eventual do instalador nao implica elevacao permanente do aplicativo. Sem hooks extras, tarefa elevada ou alteracao de UAC.
- O segundo NSIS de telemetria, anterior ao manifesto explicito, ficou preservado: setup SHA-256 `943efe0ac6121fe3a0d8ddbf2704c539d0c78e0fc68ef2349bc34dee6353b201`; ZIP `ced8cda891639d7d7b11559de7b3415687fff640ee3cba48332c9084a77303cb`; recibo `9232c48cd31204799c90145f52f98b45a4816a2b24db00b4f579a0e50cc97da2`. Verificacao de 21.258 entradas e leitura de retorno PASS, sem instalacao.
- RC3 oficial candidato v0.1.8: setup SHA-256 `ab90bddad57c21b3befd90ae64810224dc3b91a729819e942843eff7d81c9041`; ZIP `048dd0e888dad3198754f3d549500c08554711b836a94e8722663142bc5f8b7b`; recibo oficial `b20375a718011d4840b4ba3a360e8569f373770cfe5c2457ba9f1b11317a8f4d`, recibo PE complementar `31e2173927bc0040c32f7c3271ba7b8ecd17a8050e965f00219ce84698947b90`. A receita oficial `package-windows.ps1` ficou inalterada. Estado INSTALLER_CONTENT_VERIFIED_NOT_INSTALLED; extracao 7-Zip e verificador integral conferiram 21.258/21.258 entradas, 21.259 arquivos totais, manifesto `90c10d20bcd14f98ca6bd7c934773b890f0e4e335bbe6d81bc72bd404475953e`.
- Contraprova independente do EXE: 18.491.904 bytes em bruto e extraido, SHA-256 bruto `11e6c213a159c3c1909c17e0c37d5e5d10085006fdf6e9a008c67ae67c95c9dd`, empacotado `ef3e66b09b7d3c162cac6b951e7b1d0aba986c24e901776eb234d6ae1f8f9769`. A unica diferenca sao os tres bytes do token oficial `__TAURI_BUNDLE_TYPE_VAR_UNK` -> `__TAURI_BUNDLE_TYPE_VAR_NSS`, inicio do token no offset 14.250.298. A [fonte Tauri CLI 2.11.4](https://github.com/tauri-apps/tauri/blob/tauri-cli-v2.11.4/crates/tauri-bundler/src/bundle.rs) blob `8c6735bf2da9f7c2f7713a49747db92b3a7bdd24` define essa marcacao e a restauracao do binario bruto. Reproduzindo somente a substituicao em memoria, a comparacao ficou byte a byte identica ao EXE extraido, sem modificar arquivo.
- Gates: Rust integral 80 PASS/0 falhas/3 ignorados, API/MCP 28 aprovadas, SQL/biblioteca de recibos 17/17 e interface 6/6 na bancada do lote; TypeScript e Vite 1.726 modulos PASS no RC3, compilacao Release otimizada 2m20s (36 warnings; nao se afirma clippy verde), receita build+extração 576,37 s. A primeira tentativa com raiz app e motor em volumes distintos falhou na resolucao de recurso Tauri; retomada isolada no mesmo volume do motor passou. Os originais dos dois candidatos anteriores e configuracoes de build ficaram intactos/restaurados.
- Limites: RC3 intermediario entregue para prova normal no notebook separado; instalacao real, login/pareamento, reboot/reconexao, revogacao, desinstalacao/rollback e 7/7 novas capacidades remotas ainda precisam de provas correspondentes. Administracao persistente nao implementada nem declarada funcional; nenhuma tarefa elevada de logon foi criada. O v0.1.9 continua DRAFT, sem tag ou Release publicada; a versao dos manifests permanece v0.1.8. NEXT_CURSOR=PROVAR_INSTALACAO_E_PAREAMENTO_NO_NOTEBOOK_SEM_AFETAR_CASA; FIXED_POINT=PENDENTE.
