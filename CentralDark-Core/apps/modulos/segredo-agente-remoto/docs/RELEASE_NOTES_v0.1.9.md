# CentralDark Agente Remoto v0.1.9 — RASCUNHO

RELEASE_VERSION=0.1.9
RELEASE_STATUS=DRAFT_NOT_RELEASED
RELEASE_LAST_UPDATED_UTC=2026-12-31T09:22:41.000Z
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
DOC_SCOPE_REVIEW_UTC=2026-11-19T09:06:53.084Z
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
