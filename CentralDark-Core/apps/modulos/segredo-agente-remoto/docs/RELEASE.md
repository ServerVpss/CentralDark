# Release guide

## Gates

- `pnpm check`
- `cargo fmt --manifest-path src-tauri/Cargo.toml --check`
- `cargo clippy --manifest-path src-tauri/Cargo.toml --all-targets -- -D warnings`
- `cargo test --manifest-path src-tauri/Cargo.toml`
- isolated Hook install → reinstall → uninstall preservation tests on both OSes
- macOS Intel packaged-app smoke test (overlay, click-through, tray, Demo,
  settings, logs, notification, quit)
- macOS install/verify/uninstall cycle repeated three times
- Universal binary verified with `lipo <binary> -verify_arch x86_64 arm64`
- Windows x64 and macOS target workflows green
- README claims match actual device versus CI evidence

## Build artifacts

```bash
bash scripts/release/package-macos.sh 0.1.8
```

This runs the complete Tauri Universal app bundler, verifies both architectures,
then stages the app, installers, adapter, hook manager, state test, and release
README into `CentralDark-Halo-macOS-Universal-v0.1.8.zip`. It does not hand-assemble an
incomplete `.app`.

From Windows PowerShell:

```powershell
./scripts/release/package-windows.ps1 0.1.8
```

Output: `CentralDark-Halo-Windows-x64-v0.1.8.zip`.

## Version and publish

Version values in `package.json`, `src-tauri/Cargo.toml`, and
`src-tauri/tauri.conf.json` must match. Push reviewed `main`, wait for CI, then:

```bash
git tag -a v0.1.8 -m "CentralDark Halo v0.1.8"
git push origin v0.1.8
```

The tag workflow independently rebuilds both packages and creates the GitHub
Release from `docs/RELEASE_NOTES_v0.1.8.md`.

## Honest validation labels

- **Real-device tested**: exercised on that physical OS/architecture.
- **CI build validated**: compiled/packaged and statically checked in Actions.
- **Universal verified**: the packaged Mach-O contains both architecture slices.

These labels are not interchangeable.

## Known v0.1 boundaries

- unsigned/not notarized;
- primary monitor only;
- ZIP rather than DMG/MSI;
- real-device validation on macOS Intel; Apple Silicon/Windows await community
  or dedicated hardware smoke tests.

<!-- CENTRALDARK_REMOTE_AGENT_DEV_20261114 -->
## Gates adicionais do Agente Remoto Rust/Tauri (14/11/2026)

O ZIP e os scripts 0.1.8 acima são históricos. Alterar o React em DEV não publica um novo executável.

1. Frontend: npm run typecheck; npm run lint; npm run build. Conferir que BridgePanel.jsx seja validado e não apenas ignorado pelo ESLint. Uma entrada dist/index.html.
2. Rust: cargo fmt --manifest-path src-tauri/Cargo.toml --check, cargo check --manifest-path src-tauri/Cargo.toml, cargo test e auditoria do cofre DPAPI e endpoints MCP. Medição anterior: cargo check --offline falhou porque encoding_rs não estava disponível.
3. DEV nativo: npm run tauri -- dev, com porta 1420 livre antes do início. Inspecionar janela, bandeja, React HMR, rebuild Rust, login, recuperação após reabrir, logout e efeitos Halo sem regressão.
4. Suporte remoto: aprovação explícita, heartbeat PAIRED_VERIFIED, tools/list autenticado e chamada de leitura com recibo; login não é prova de execução.
5. Distribuição: construir NSIS no Tauri, testar as opções de instalação (usuário/todos) e o UAC, assinar quando aplicável, conferir SHA/readback, desinstalar e voltar ao binário antigo em teste isolado antes de promover.

**STATUS (14/11/2026):** fonte React e Rust/Tauri DEV compilados e janela BridgePanel renderizada; 4 overlays Halo e bandeja registrados no log. Isso NÃO é release empacotada. Novo instalador NSIS, persistência DPAPI após reinício, consentimento, heartbeat e E2E de suporte remoto continuam PENDENTES. **NEXT_CURSOR:** validar sessões e permissões, executar gates de release, empacotar/testar com rollback e só então publicar com SHA/readback.
<!-- /CENTRALDARK_REMOTE_AGENT_DEV_20261114 -->


<!-- CENTRALDARK_NATIVE_WINDOW_20261114 -->
### Recibo de build DEV — moldura Bridge/Tauri (14/11/2026, Bahia)

- npm run lint e npm run build: PASS; TypeScript PASS; um dist/index.html.
- Tauri DEV Rust: compilou e executou com janela sem barra branca, bandeja e quatro overlays registrados em logs.
- Botões da moldura testados pelo próprio renderer: maximizar PASS; restaurar PASS; minimizar PASS; ocultar para bandeja PASS com processo vivo; janela restaurada após teste.
- Debug EXE: src-tauri/target/debug/centraldark-halo-lite.exe, 26.114.048 bytes (26,11 MB), SHA-256 BD5AE5E2156B64EB5022F99A6044B09C088EADE9D80A5E3BB1A8C2CD1CB1D2BC.
- Conectores: Casa Agent, Tailscale e MCP públicos observados; rotas de leitura integradas ao código nativo. O painel ainda não foi testado em uma sessão Supabase autenticada após o último build.
- Sem prova: renovação DPAPI após reinício, pareamento nativo E2E, autorização de ferramenta remota, motor de start Bridge, Release otimizada e instalador NSIS.

Nenhum instalador antigo foi substituído, nenhum commit/push declarado. NEXT_CURSOR: completar funcionalidades e gates restantes, teste de cliente autorizado, release com SHA/readback e rollback.
<!-- /CENTRALDARK_NATIVE_WINDOW_20261114 -->


<!-- CENTRALDARK_CLIENT_UI_RESPONSIVE_20261114 -->
### Recibo do delta de nomenclatura e responsividade — 14/11/2026

- npm run lint: PASS.
- npm run build (inclui tsc --noEmit): PASS, 1699 módulos Vite.
- HMR React no Tauri: HTTP 200 na porta 1420, interface reapresentada.
- UIAutomation: Agente Remoto, Iniciar atendimento e Abrir painel encontrados; Remote Bridge, Iniciar Bridge e RUST / TAURI não encontrados. Confirmação de pareamento duplicada eliminada.
- Contraprova visual: largura estreita mostrou uma coluna; após ajuste anti-encolhimento, hero, cabeçalho, cartões e botões legíveis e roláveis; geometria anterior da janela restaurada exatamente.
- Escopo: frontend e CSS, sem reinstalar/recompilar Rust, sem trocar motor, executor, HTML ou janela. Binário nativo DEV existente continua em execução; NSIS Release não comprovado.

**NEXT_CURSOR:** manter a interface final, validar sessão nativa e autorização remota, depois empacotar e testar Release com recibos e rollback.
<!-- /CENTRALDARK_CLIENT_UI_RESPONSIVE_20261114 -->


<!-- CENTRALDARK_RELEASE_DOCUMENTATION_GATE_20261115 -->
## Contrato fixo: codigo + documentacao de release no mesmo delta

OWNER: este docs/RELEASE.md define a regra; docs/RELEASE_NOTES_vX.Y.Z.md e o registro individual de cada versao. Herdar tambem RULES.md e AGENTS.md da CentralDark quando o modulo estiver no repositorio principal.

**OBRIGACAO DE QUEM ALTERAR CODIGO:**
1. Todo delta material de codigo, UI, configuracao, dependencias, instalacao ou testes deve atualizar NO MESMO COMMIT este docs/RELEASE.md e as notas da versao candidata, com timestamp UTC real, arquivos/efeito, resultado de teste, limitacoes, owner e NEXT_CURSOR. Mudar apenas a data, sem evidencias, nao cumpre.
2. Atualizar o campo LAST_UPDATED_UTC deste guia e RELEASE_LAST_UPDATED_UTC nas notas da candidata usando ISO-8601 UTC com milissegundos. Nunca inventar hora ou declarar release sem tag, instalador e readback. Nao apagar entradas anteriores.
3. Cada release possui um unico docs/RELEASE_NOTES_vX.Y.Z.md. Durante desenvolvimento ele fica DRAFT. Depois de tag + publicacao e readback, suas notas sao historicas e congeladas. Mudancas posteriores entram na proxima candidata.
4. O CI/PR deve barrar mudanca de codigo sem o mesmo diff alterar docs/RELEASE.md e RELEASE_NOTES_vX.Y.Z.md com seus campos de atualizacao. Gate sera checado no workflow .github/workflows/ci.yml do mesmo owner. Enquanto este projeto local nao for versionado/sincronizado com CI efetivo, CI_GATE=NOT_PROVEN.
5. Para empacotar, as versoes de package.json, src-tauri/Cargo.toml e src-tauri/tauri.conf.json precisam coincidir. Exigir testes React, Rust, seguranca, permissao, instalacao, rollback, SHA-256, tag e readback; a simples compilacao DEV nao e release.
6. Se codigo e notas nao estiverem no mesmo commit, marcar RELEASE_DOC_SYNC=PENDING e FIXED_POINT=NO; nao criar outro ledger ou forjar green.

7. RASTRO SEMANTICO: documentar no proprio owner o proposito, motivo,
   contrato, limites, dependencias, efeitos e testes de cada funcao publica,
   de estado, I/O ou seguranca nao obvia. JSDoc com @rastro (JS/TS),
   Rustdoc com !RASTRO (Rust) e comentarios nativos nos scripts.
   A documentacao externa nao substitui esse contrato no codigo.
8. O CI existente exige marcador em arquivo fonte alterado e as notas da
   release no mesmo diff, mas nao mede qualidade semantica por funcao.
   Revisao humana/IA precisa comprovar o motivo real do codigo.
   Codigo historico sera reconciliado incrementalmente, sem comentarios
   genericos para fazer contagem artificial.

### Cadeado sequencial do writer (fase atual da v0.1.9)

PRE_EDIT -> OWNER_READ -> CODE_SEAL -> DOC_SCOPE_REVIEW -> DOC_DATES ->
TEST_COUNTERPROOF -> HUD_RASTRO_READBACK -> AUTHORIZED_COMMIT ->
MAIN_SHA_READBACK. Se qualquer prova faltar, STATE=BLOCKED/PENDING,
nao FIXED_POINT. O writer unico do owner e responsavel por 100% do
escopo documental MATERIAL, identificando caminho de cada nota necessaria.
Documento nao atingido pelo delta deve permanecer intacto com
NOOP_JUSTIFIED. Nao reescrever os 22 documentos legados em massa.

Para cada arquivo fonte COMENTAVEL alterado, o mesmo diff precisa
adicionar ou atualizar o selo adjacente @rastro/!RASTRO, @owner,
@doc_ref e @last_updated. Comentario generico ou selo em funcao nao
relacionada nao satisfaz revisao semantica. Para JSON/config sem
comentarios, registrar a semantica no documento proprietario.

Para cada documento alterado, registrar em seu proprio arquivo
LAST_UPDATED_UTC (ou RELEASE_LAST_UPDATED_UTC para notas da versao),
com UTC real. As notas da candidata listam DOC_SCOPE_REVIEW_UTC (igual ao timestamp da release), DOC_SCOPE_UPDATED com
todos os caminhos atualizados e DOC_SCOPE_REVIEWED_NOOP com os
documentos analisados e preservados. O gate confere estrutura e diff;
revisor confere necessidade, cronologia e qualidade.

O campo HUD_RECEIPT_REF referencia a missao existente; nao criar
segundo HUD, PR, writer ou checkout. Antes de commitar, exigir recibo
da mudanca real e autorizacao. Depois: CI no MESMO HEAD, SHA/readback
em main e atualizacao do funil. Em C: sem Git, apenas preflight e
teste local podem ser provados; CI remoto = NOT_RUN.
CODE_SEMANTIC_TRACE=CRITICAL_OWNERS_DOCUMENTED_PARTIAL_AUDIT
CODE_SEMANTIC_TRACE_GATE_LOCAL_SMOKE=PASS_POSITIVE_AND_3_NEGATIVE_CASES
SEMANTIC_MARKER_QUALITY_REVIEW=MANUAL_REQUIRED
DOC_SCOPE_GATE_LOCAL_SMOKE=PASS_STALE_DATE_AND_OMITTED_PATH_BLOCKED
EDITOR_PRE_WRITE_INTERCEPTION=NOT_AVAILABLE_CI_BLOCKS_PROMOTION
FRONTEND_ESLINT=PASS
FRONTEND_TYPESCRIPT_VITE_BUILD=PASS
RUSTFMT_CHECK=FAIL_FORMAT_DIFF_EXISTING_CODE_NOT_REFORMATTED
CARGO_CHECK_AFTER_COMMENT_DELTA=NOT_RUN
REMOTE_GITHUB_CI=NOT_RUN
RELEASE_SOURCE_SYNC=LOCAL_ONLY_NOT_COMMITTED
HEURISTIC_SOURCE_FILES=34
HEURISTIC_FUNCTION_DECLARATIONS=152
HEURISTIC_DOCUMENT_FILES=22
### Registro de versoes — CURRENT e candidata

| Versao | Estado | Ultima atualizacao registrada (UTC) | Fonte |
| --- | --- | --- | --- |
| v0.1.8 | Ultima versao dos manifests e notas historicas | UNKNOWN; nao inferir timestamp de publicacao por mtime | docs/RELEASE_NOTES_v0.1.8.md |
| v0.1.9 | Candidata de desenvolvimento, NAO publicada | 2026-11-15T04:14:35.517Z (rascunho local) | docs/RELEASE_NOTES_v0.1.9.md |

CURRENT_MANIFEST_VERSION=0.1.8
NEXT_RELEASE_CANDIDATE=0.1.9
RELEASE_CANDIDATE_STATUS=DRAFT_NOT_RELEASED
LAST_UPDATED_UTC=2027-01-01T03:05:06.331Z
RELEASE_DOC_SYNC=LOCAL_ONLY_NOT_COMMITTED

**Delta documentado:** regra de release por owner/versao criada. Workflow PR e push main atualizado com gate de rastreabilidade; smoke local positivo/negativo PASS, sintaxe Bash PASS; CI remoto ainda NOT_RUN. Historico v0.1.8 preservado; nenhum manifesto, instalador ou versao distribuida foi alterado.

**NEXT_CURSOR:** verificar gate e notas, reconciliar C: com owner versionado em F: sem perder mudancas, publicar codigo+docs no mesmo SHA por fluxo protegido e entao testar Release real.
<!-- /CENTRALDARK_RELEASE_DOCUMENTATION_GATE_20261115 -->
<!-- CENTRALDARK_ROOT_DOCS_SYNC_20261115 -->
### Sincronização dos documentos da raiz (candidata v0.1.9)

LAST_ROOT_DOCS_SYNC_UTC=2026-11-15T03:18:45.001Z

- CHANGELOG.md: seção Unreleased v0.1.9 com fatos DEV e limites.
- CONTRIBUTING.md: instrução de atualizar código e documentação no mesmo commit, com provas.
- README.md / README_CN.md: candidato v0.1.9 distinguido dos pacotes históricos 0.1.8.
- SECURITY.md: separação entre Halo somente local e o Agente Remoto com conta, DPAPI e consentimento.
- CODE_OF_CONDUCT.md: lido e preservado; não houve mudança de conduta que justificasse edição.
- Não alterar manifests, instalador, tags, políticas ou código apenas por atualização documental.

**Prova:** inspeção de conteúdo e readback de hashes na Casa; release/CI efetivo e sincronização no GitHub continuam pendentes. **NEXT_CURSOR:** reconciliar com owner Git F: e publicar no fluxo protegido apenas os arquivos comprovados junto ao código, executando gate real.
<!-- /CENTRALDARK_ROOT_DOCS_SYNC_20261115 -->
<!-- CENTRALDARK_DESKTOP_COMMANDER_FORK_NATIVE_PORT_20261115 -->
### Fonte do motor nativo (15/11/2026)

LAST_FORK_SOURCE_REVIEW_UTC=2026-11-15T04:01:54.242Z
FORK_REPO=ServerVpss/DesktopCommanderMCP
FORK_SOURCE_SHA=bce370e9395f5bc74eda34913e5ae1dee48df8f8
FORK_PARENT=wonderwhy-er/DesktopCommanderMCP
FORK_LICENSE=MIT
CASA_PINNED_ENGINE=0.2.48
FORK_HEAD_ENGINE=0.3.3
FORK_CREATED=PASS
NATIVE_MCP_ENGINE_IN_TAURI=NOT_IMPLEMENTED
SINGLE_EXE_NATIVE_RUNTIME=NOT_PROVEN

O fork nao foi acoplado ao build: copiar JS nao equivale a motor Rust.
Documentacao de origem: docs/ARCHITECTURE.md. A cada funcao MCP
portada, selar o codigo (@owner/@doc_ref/@last_updated), atualizar
o escopo documental e testar tools/list/tools/call e a autorizacao
da sessao. Nao modificar o adaptador Casa funcional nem o fork
sem comparar contratos. Sem CI GitHub/commit/release nesta etapa.
<!-- /CENTRALDARK_DESKTOP_COMMANDER_FORK_NATIVE_PORT_20261115 -->

<!-- CENTRALDARK_AGENT_WINDOWS_TREE_20261115 -->
## Gate final da arvore Windows v0.1.9
TREE_LAST_UPDATED_UTC=2026-11-15T04:14:35.517Z
TREE_CANONICAL=docs/INSTALLATION.md
TREE_SPEC=DOCUMENTED_TARGET
TREE_RUNTIME_CONFORMITY=NOT_PROVEN
CURRENT_NSIS_INSTALLMODE=both
NATIVE_MCP_IN_EXE=NOT_IMPLEMENTED
NSIS_BOTH_MODES_TESTED=NO
Verificar motor unico no exe, instalacao por usuario e maquina,
caminho efetivo em cada modo, UAC, LocalAppData e ACL/DPAPI,
migracao com rollback, upgrade/uninstall/purge, operacao MCP
com consentimento, logs sem segredos, hashes e readback.
Instalador ZIP legado Halo nao equivale ao NSIS v0.1.9.
<!-- /CENTRALDARK_AGENT_WINDOWS_TREE_20261115 -->

<!-- CENTRALDARK_HALO_FOCUS_CUA_20261119 -->
## Halo escopado e cursor Cua no mesmo binario — 19/11/2026

LAST_HALO_FOCUS_REVIEW_UTC=2026-11-19T09:06:53.084Z
OWNER=src-tauri/src/lib.rs + src-tauri/src/halo_focus.rs + src-tauri/src/state.rs
RECIPE_OWNER=scripts/windows/Test-State.ps1
SOURCE=segredo-agente-remoto (mesmo projeto de compilacao, sem daemon paralelo)
OPENBOT_REFERENCE=https://github.com/nightly-labs/openbot/blob/main/docs/architecture/computer-use.md
COPY_OF_OPENBOT_CODE=NONE

Receita original aprovada: estado `working` colore todas as telas; cursor Cua virtual funciona separadamente. Este delta preserva ALL como padrao sem campo novo e agrega monitor/janela especificos. Apenas o Halo pinta: nunca chamar `show_overlay` do Hermes Visual. Cua e o atuador do cursor, nao o renderer da borda.

PowerShell dentro desta arvore (depois de iniciar um binario compilado desta fonte):

```powershell
# ALL: compatibilidade total (sem target no JSON)
& .\scripts\windows\Test-State.ps1 -State working
& .\scripts\windows\Test-State.ps1 -State completed
& .\scripts\windows\Test-State.ps1 -State idle

# Monitor humano 1, direita (4 monitores na topologia confirmada)
& .\scripts\windows\Test-State.ps1 -State working -Monitor 1 -BlinkCursor
& .\scripts\windows\Test-State.ps1 -State idle

# SOMENTE janela do aplicativo, se titulo for unico e janela ativa
& .\scripts\windows\Test-State.ps1 -State working -WindowTitle 'OpenBot' -BlinkCursor
& .\scripts\windows\Test-State.ps1 -State idle
```

Regras: `target.kind` = all | monitor | window; monitor recebe bounds fisicos validos; window recebe PID + HWND especificos e confirmados no Win32. Nao usar DISPLAY1 como numero humano. Janela perde destaque ao minimizar, ocultar ou ficar em segundo plano; o tracker da mesma instancia Halo acompanha movimento sem acionar mouse fisico. Topologia alterada e alvos invalidos falham fechados; sem selecionado nao pintar tela errada. Um so cursor Cua por vez, 3 ciclos com encerramento de sessao. Sem driver ou daemon novo.

O script original `blink_cursor.py` e o overlay Hermes nao sao empacotados neste binario; apenas os comportamentos nativos de Cua foram integrados ao Halo. A escolha automatica de alvo por agente externo precisa emitir o alvo no evento existente, nao e inferida de uma mera mudanca de estado. A imagem do app instalado nao foi substituida.

VALIDATION_LOCAL_RUST_CHECK=PASS
VALIDATION_LOCAL_RUST_TESTS=14_PASS
VALIDATION_LOCAL_FRONTEND_LINT=PASS
VALIDATION_LOCAL_FRONTEND_BUILD=PASS
VALIDATION_TEST_STATE_PS_PARSER=PASS
EXE_DEBUG_BUILD=PASS
EXE_RELEASE_BUILD=PENDING_AT_2026-11-19T09:06:53.084Z
WINDOW_VISUAL_TEST=PENDING
RELEASE_SOURCE_SYNC=LOCAL_ONLY_NOT_COMMITTED
NEXT_CURSOR=FINISH_RELEASE_EXE_THEN_REAL_DEVICE_TARGET_TEST_AND_PRESERVE_OLD_BINARY
<!-- /CENTRALDARK_HALO_FOCUS_CUA_20261119 -->


<!-- CENTRALDARK_HALO_ROV_PDF_GATE_20261119 -->
## ROV · Halo + Cua · descoberta Windows e foco visual (19/11/2026)

@owner: segredo-agente-remoto
@recipe: scripts/windows/Test-State.ps1
@pdf_gate: F:/CentralDark/docs/CONSCIENCIA/01-IDENTIDADE-E-REGRAS/PDF-GATE-GLOBAL-CENTRALDARK.md
@tlc23: F:/CentralDark/docs/CONSCIENCIA/04-MCP-E-CONECTORES/tlc23.pdf
@tlc23_sha256: b4e2a0655b7e0c85ca329c33971b377299dde6358779270c573f014f3aa606d1
@last_updated: 2026-11-19T10:34:52Z
@scope: LOCAL_CASA_CANDIDATE_NOT_RELEASED

**Intencao consolidada (CHEFE):** o Halo e o unico renderer da cor de atividade; o
Cua e o cursor virtual. O overlay antigo Hermes nao participa. O alvo pode ser
todas as telas, um DISPLAY real do Windows, o monitor humano legado da Casa ou
a janela ativa (PID + HWND). Um unico app/renderer/processo; sem novo writer.

### ROV: reproduzir a receita, observar o efeito, verificar o mesmo escopo

1. Descoberta sem mutacao: `scripts/windows/Test-State.ps1 -ListDisplays` lista
   quantidade, IDs DISPLAYn, geometria (x,y,largura,altura) e tela principal.
2. Selecionar so um display real: `-State working -DisplayId 1 -BlinkCursor`.
   `-Monitor 1..4` e o binding humano especifico da Casa e NAO significa
   necessariamente DISPLAY1..4 nem serve como topologia de outro Windows.
3. Para a janela ativa, `-State working -ForegroundWindow -BlinkCursor`;
   captura PID+HWND atual, nunca rouba foreground, e a moldura acompanha somente
   a janela selecionada enquanto ela continuar valida e ativa.
4. Sem alvo, `-State working` preserva ALL legado em todas as telas.
5. Sequencia comum: WORKING -> Cua virtual 3 piscadas -> COMPLETED -> IDLE.
   Em falha, usar finally para IDLE. Consultar state.json + log do Halo e
   comparar resultado, formato e efeito, sem declarar PASS so por comando aceito.
6. Contraprovas: DISPLAY inexistente deve falhar fechado; alvo simultaneo
   monitor/janela e listagem combinada com mutacao devem ser rejeitados.
   Nao tocar mouse fisico nem exibir overlay Hermes.
7. Ao mudar o hardware, redescobrir binding do Windows e repetir o MESMO teste.
   Falta de prova em outro computador = UNKNOWN, nao reprovar nem fingir PASS.

### Prova observada, distinta de promessas de automacao

- Casa SEGREDO: monitor humano 1=DISPLAY1 direita (1920,-840,1080x1920);
  2=DISPLAY4 superior (0,-1080,1920x1080); 3=DISPLAY2 esquerda
  (-1080,-840,1080x1920); 4=DISPLAY3 inferior (0,0,1920x1080).
- 4/4 ciclos legados, 12 piscadas Cua em logs, quatro limpezas/idle: PASS.
- Descoberta -ListDisplays: 4/4 alvos Windows: PASS.
- -DisplayId 99: rejeicao fail-closed, estado idle preservado: PASS.
- -DisplayId 1 + BlinkCursor: alvo correto, 3 piscadas no log, idle: PASS.
- -ForegroundWindow: PID + HWND do proprio Halo; 3 piscadas e idle: PASS.
- Parser PowerShell: 0 erros; guards de alvo ambiguo e listagem: PASS.
- CHEFE confirmou visualmente os testes de all, individual e janela no ambiente
  avaliado. A portabilidade para maquinas com topologia diferente segue UNKNOWN.
- Processo observado: centraldark-halo-lite.exe (PID 32488); executavel
  preservado. Mudanca de receita PowerShell nao implica rebuild nem pacote final.

### PDF Gate matematico (TLC23 original lido ANTES deste adendo)

Fonte: formulas/clausulas de Horn, propagacao de fatos, deteccao de contradicao,
modelo minimo e ponto fixo. Aplicar a condicoes booleanas medidas, sem alegar
que o PDF melhora sozinho os modelos/servicos.

```text
OWNER_EXISTE & ALVO_WINDOWS_VALIDO & EVENT_WORKING & CUA_CLEANUP & IDLE
  -> PASS_TECNICO_ESCOPADO
PASS_TECNICO_ESCOPADO & VISUAL_CONFIRMADO & ZERO_REGRESSAO
  -> FIXED_POINT_DO_TESTE
ALVO_INVALIDO | ALVO_AMBIGUO | FALHA_CLEANUP | CONTRADICAO
  -> FAIL_CLOSED (nenhuma promocao)
SEM_OBSERVACAO -> UNKNOWN (nao PASS)
```

Propagar apenas fatos demonstrados ate nao surgir nenhum fato novo.
`!self_refineament`: comparar falha e impacto; `!self_correction`: corrigir
somente o cone; `!self_aprimorament`: aperfeicoar o owner existente;
`!self_critiquismo`: buscar contraprova; `!self_cristalization`: selar a
receita com proveniencia/hash e rerodar teste. Sao gatilhos semanticos,
nao demonstracao de autoexecucao independente.
REUSE_BEFORE_CREATION=true; REUSE_BEFORE_CRYSTALLIZATION=true.
SOURCE_ONLY != RELEASED; DOCUMENTED != EXECUTED; UNKNOWN != PASS.

NEXT_CURSOR: reconciliar apenas o delta do Test-State.ps1 (Casa C:) com owner
versionado em F:/CentralDark, validar gates no mesmo HEAD, build/instalacao
em computador adicional e demonstrar selecao automatica por tarefa real.
<!-- /CENTRALDARK_HALO_ROV_PDF_GATE_20261119 -->


<!-- CENTRALDARK_HALO_CANONICAL_VISUAL_20261126 -->
## 26/11/2026 - Halo nativo oficial da Skill Mae (confirmacao humana)

Owner de renderizacao: segredo-agente-remoto, aplicativo ja em execucao.
A Skill Mae e os agentes reutilizam a entrada de estado existente do Halo;
Cua e o atuador de mouse virtual e input; Blink e a sinalizacao do alvo.
Nao criar outro aplicativo, renderer, cursor, daemon ou API concorrente.
Nao sobrepor HermesVisual e Halo na mesma tela.

Receita aprovada no ambiente Casa (build DEV do Segredo Agente Remoto):
`scripts/windows/Test-State.ps1 -State working -Monitor 1 -BlinkCursor`;
depois `-State attention -Monitor 1`, `-State completed -Monitor 1`
e `-State idle` no encerramento. Reutilizar o mesmo alvo vivo; usar
PID/HWND ou monitor confirmado e redescobrir somente se mudar.
A rota existente grava atomicamente o evento de ciclo de vida em state.json,
no diretorio .centraldark-halo ou fallback .codex-halo ja selecionado.
Preservar writer ativo, rascunhos, permissoes e mouse fisico; nao fabricar
estados ou escrever sobre operacao de outro agente. Azul = trabalho real;
amarelo = atencao realmente necessaria; verde = etapa comprovada; idle =
fim da propria operacao. A sequencia completa de cores e apenas teste,
nao uma simulacao de atividade para cada operacao real.

Recibo tecnico do teste 26/11: monitor humano 1, processo
centraldark-halo-lite PID 25260; log UTC 21:38:06.686 idle -> working,
21:38:10.769 working -> attention, 21:38:12.798 attention -> completed,
21:38:14.767 completed -> idle. Exit 0, runtime 10.27 s, state final idle.
O CHEFE confirmou visualmente a sequencia de cores no monitor 1.
VISUAL_STATES=PASS; CUA_BLINK_VISIBLE=UNKNOWN (nao foi confirmado
separadamente neste teste). Nenhum servico reiniciado.

Limite: o executavel testado pertence ao checkout DEV em C: e sua fonte
diverge da arvore F:; nesta ainda falta halo_focus.rs. Este registro nao
prova paridade, build, deploy ou integracao com o envio compacto.
Proximo passo: reconciliar o owner nativo do Halo, preservar os gates e
testar o fluxo de envio compacto integrado ao mesmo Halo, sem renderer
duplicado. Medir latencia real; nao extrapolar ganho percentual.
<!-- /CENTRALDARK_HALO_CANONICAL_VISUAL_20261126 -->

<!-- CENTRALDARK_RAGNAROK_CURSOR_MONITOR4_20261130 -->
## Cursor Ragnarok real no Monitor 4 — opt-in local

Owner de lifecycle: `segredo-agente-remoto`, o mesmo processo Tauri já responsável pelos monitores. Não existe daemon adicional.

Quando `%APPDATA%\CentralDark\assets\ragnarok-cursor\metadata.json` e `ragnarok-default-monitor4.ani` existem e são válidos, o Halo acompanha apenas a posição física do ponteiro. Ao entrar nos bounds locais do Monitor 4, aplica o ANI materializado aos IDs padrão do cursor do Windows; ao sair, chama `SPI_SETCURSORS` para restaurar o esquema configurado pelo usuário. Panic, ExitRequested e `quit_app` também restauram antes de encerrar. Falta de asset/bounds válidos falha fechado e não altera cursor.

O repositório não contém SPR, ACT, PNG ou ANI do jogo. A materialização local observada na Casa deriva dos arquivos do próprio usuário; a integração somente referencia o asset. O processo ativo local em `C:\CentralDark-Harnes-projeto\CentralDark-RemoteDesktop-Comander\centraldark-halo-main` divergia da MAIN antes deste delta, portanto a prova runtime é feita em binário candidato separado e o executável anterior é preservado para rollback.

**FIXED_POINT:** só promover após `cargo check/build`, entrada Monitor4, animação observável e restauração fora do Monitor4.
<!-- /CENTRALDARK_RAGNAROK_CURSOR_MONITOR4_20261130 -->

### Prova física final — 30/11/2026

- Build isolado: `cargo check` e `cargo build` PASS; candidato `centraldark-halo-lite.exe` responsivo.
- O primeiro boot com metadata escrito por PowerShell encontrou BOM UTF-8 e falhou fechado (`expected value at line 1 column 1`). O parser foi endurecido para aceitar metadata com ou sem BOM; o asset local também foi normalizado sem BOM.
- Contraprova de Monitor 4 com o Ragnarok temporariamente minimizado: cursor nativo antes SHA256 `a6966be507853d529ebf7707d5e2887dbee5b39739adb21697e53f2f87a20d45`; no DISPLAY4 o ANI real expôs frame 0 SHA256 `2396cc8e3b4e1fe6aed2cd93a440a673d659997fcb71f71822433007df73b645` e frame 1 `7a18c1232cad31d9e202e8c0ad9c4bd7636ac4042a2007449d1039288947e20c`; ao sair para o monitor principal, o cursor nativo restaurou exatamente para `a6966be5...`.
- O log do Halo registrou `Cursor Ragnarok real ativo no Monitor 4 em 0,-1080 1920x1080` e `Cursor do Windows restaurado fora do Monitor 4`.
- A prova não exige modificar o jogo; a janela Ragnarok foi restaurada após o teste. O candidato permaneceu vivo/responsivo.
- O asset proprietário continua local e fora do Git.

**FIXED_POINT deste subescopo (cursor real + Monitor 4): APROVADO.** O FIXED_POINT global do instalador unificado permanece separado.

### Cutover persistente na Casa — Monitor 4

- Binário aprovado copiado para o caminho normal do Halo: `C:\CentralDark-Harnes-projeto\CentralDark-RemoteDesktop-Comander\centraldark-halo-main\src-tauri\target\debug\centraldark-halo-lite.exe`.
- SHA256 do binário implantado: `93280f876f9cd99cb4a38ba6cd3eee26581d4eb184013e58c363b18c360535d7`; hash conferido igual ao candidato antes da troca.
- Processo produtivo após cutover: PID `43992`, vivo e responsivo. O executável anterior permanece em `%APPDATA%\CentralDark\backups\halo-ragnarok-cursor\centraldark-halo-lite.before.exe`.
- Contraprova determinística: cursor nativo antes `a6966be507853d529ebf7707d5e2887dbee5b39739adb21697e53f2f87a20d45`; DISPLAY4 expôs ANI frame0 `2396cc8e3b4e1fe6aed2cd93a440a673d659997fcb71f71822433007df73b645` e frame1 `7a18c1232cad31d9e202e8c0ad9c4bd7636ac4042a2007449d1039288947e20c`; fora do DISPLAY4 o cursor voltou exatamente ao hash nativo inicial.
- Log pós-cutover registrou novamente `Cursor Ragnarok real ativo no Monitor 4 em 0,-1080 1920x1080` e `Cursor do Windows restaurado fora do Monitor 4`.
- Ragnarok Offline foi apenas minimizado durante a prova e restaurado ao final. Nenhum clique de jogo ou mutação de estado foi executado.

**FIXED_POINT_CURSOR_RAGNAROK_MONITOR4=APROVADO.**

<!-- CENTRALDARK_RAGNAROK_CURSOR_ALL_MONITORS_20261130 -->
### Correção da cobertura — quatro monitores da Casa (30/11/2026, 17:53 BRT)

O CHEFE observou que o mesmo cursor não estava visível no monitor principal e em toda a esquerda. A restrição anterior ao DISPLAY4 era intencional no código e não atendia à nova abrangência. A prova anterior continua válida apenas para seu escopo histórico; não deve ser extrapolada.

O mesmo owner Halo aceita `cursor_scope: "all_monitors"` em `%APPDATA%\CentralDark\assets\ragnarok-cursor\metadata.json`. Nesse modo aplica o ANI local original uma única vez aos cursores padrão do Windows na sessão, sem polling de coordenadas nem restauração ao cruzar monitores. A configuração legada sem esse campo mantém o modo Monitor4, com validação dos bounds. O fluxo existente de restauração no encerramento permanece. Nenhum daemon novo, nenhuma gravação do esquema no Registro, nenhum asset do jogo no Git.

Prova da Casa:
- Build isolado: `cargo check` PASS, 5,57 s; `cargo build` PASS, 33,33 s; saída 0.
- Halo implantado no caminho produtivo existente, PID 32556 responsivo, SHA256 `99f06c409c75f06c676befbf61c1a2b1e6ac6fd3adcbddc230e508266296337a`; log às 20:53:26.045Z: `Cursor Ragnarok real ativo em todos os monitores (ALL_MONITORS)`.
- Cursor visível medido via GetCursorInfo e DrawIconEx em DISPLAY1 direita (1930,-830; ChatGPT), DISPLAY2 esquerda (-1070,-830; Explorer), DISPLAY3 principal (25,68; Chrome), DISPLAY4 superior (294,-1003; Explorer). Todos os quatro: frame0 SHA256 `2396cc8e3b4e1fe6aed2cd93a440a673d659997fcb71f71822433007df73b645`, frame1 SHA256 `7a18c1232cad31d9e202e8c0ad9c4bd7636ac4042a2007449d1039288947e20c`, idênticos à referência ANI do Ragnarok. SYSTEM_AFTER_SCREEN_CROSSING=PASS.
- Posição original do ponteiro restaurada após a prova; sem clique. Backup do binário, metadata e fontes anteriores preservado em `%APPDATA%\CentralDark\backups\halo-ragnarok-all-monitors`. O asset original e o instalador não foram alterados neste delta.

**Cobertura física 4/4=PASS; aceite visual do CHEFE=PENDENTE.** A prova cobre cursores nativos nas quatro telas e nas superfícies amostradas. Aplicativos que desenham um cursor próprio podem substituir a imagem nativa; não se afirma cobertura de todos os controles/aplicativos. Reinício do Windows e restauração em encerramento neste novo modo não foram retestados neste delta. O checkout DEV ativo continua divergente da MAIN fora deste cone.
<!-- /CENTRALDARK_RAGNAROK_CURSOR_ALL_MONITORS_20261130 -->

<!-- CENTRALDARK_RAGNAROK_CLICK_ALL_MONITORS_20261130 -->
### Cursor CLICK real — seta e mão em quatro telas (30/11/2026)

O modo anterior aplicava o mesmo ANI da seta a todos os IDs do Windows; este delta preserva a seta em OCR_NORMAL (32512), usa o ANI CLICK original em OCR_HAND (32649), e deixa I-beam, espera, resize e outros tipos especiais no esquema nativo. Configuração `all_monitors` preservada; sem daemon adicional. O asset `ragnarok-click.ani` é local, 872 bytes, SHA256 `9c9feae9b7bd7ccdafe85dc2b2172fbbb4f531aadefefdda112be62e88e873a8`; sequência local 0,1,1 (folha 13,14,14), hotspot (0,0), 12 jiffies por slot, 600 ms por ciclo. Ausência do ANI CLICK mantém a mão nativa. Não distribuir os assets do jogo.

Build `cargo check` e `cargo build` PASS, PID17832. Antes de cutover, a restauração do esquema original foi executada para retirar a substituição anterior de todos os tipos. O candidato foi implantado no caminho produtivo preexistente, PID28008 responsivo, SHA256 `b5933f1cca43108273d82f876674a9b296bb5e16095a433a2d521cf35ce40c5d`. Backup do binário e metadata em `%APPDATA%\CentralDark\backups\halo-ragnarok-hand`.

Prova independente Windows PID31360, saída 0:
- `WINDOWS_CURSOR_IDS=PASS; NATIVE_TEXT_WAIT=PASS` (comparação antes/depois dos tipos especiais).
- Quadro 0 CLICK `b76e0aa3c50cf27750852e189e77e65fca74526a73a6869135ab50607013776f`; quadro 1 e 2 `136e5b272e12a51a98f146c6c98aa416eeef69ca08eb18e92b94273f1a89f05a`. Os dois quadros da seta mantêm os hashes 2396cc8e… e 7a18c123… da prova anterior.
- `NATIVE_WM_SETCURSOR_ARROW_HAND_ARROW=PASS` para DISPLAY1, DISPLAY2, DISPLAY3, DISPLAY4, em janela de teste nativa com WM_SETCURSOR, usando identificadores reais do Windows. A amostra fixou temporariamente a posição do ponteiro por 200 ms, restaurando o limite e a posição inicial. Janela de prova fechada.
- `HALO_PRODUCTION=PASS`. Readback PID28008 e DEV HTTP200 em PID29056.

Contraprovas: WinForms Cursors.Hand usou cursor próprio e não reproduziu o ANI; uma segunda prova sofreu divergência do cursor e rollback; a prova nativa inicial teve colisão de nome C# e outra leitura registrou deslocamento físico do ponteiro. Todos os cutovers que falharam restauraram o Halo anterior. A prova final isolou a posição e observou WM_SETCURSOR. Não extrapolar para aplicativos que desenham ou fornecem cursor próprio; a integração no instalador foi testada à parte. Reboot, Tauri nativo visual e aceite humano continuam pendentes.

**Subescopo:** mão no instalador DEV e IDs nativos nas quatro telas APROVADO. FIXED_POINT global do instalador unificado PENDENTE.
<!-- /CENTRALDARK_RAGNAROK_CLICK_ALL_MONITORS_20261130 -->
## Cursor do Agente Remoto — 60 px, restrito ao agent-control

- Owner: segredo-agente-remoto; componente RagnarokCursor montado somente em AgentWindowChrome, sem cursor global ou sprite sobreposto a interface.
- Seta e mao animadas: 60 x 60, hotspot (0,0), sequencias de 100 ms e 200 ms preservadas. Os oito quadros PNG usados pela implementacao aprovada na Casa ficam versionados em src/assets/ragnarok-cursor, por autorizacao expressa do CHEFE. Origem declarada nos metadados locais: Ragnarok Offline local GRF runtime; licenca externa nao verificada.
- Prova local: Agente Remoto PID 3384; GetCursorInfo confirmou seta e mao customizadas de 60 x 60, hotspot 0,0, com quadros distintos enquanto o ponteiro permanecia parado. Fora da janela, STOCK_32512, 32 x 32. Bridge 9101 manteve PID 18188 e health ok. CHEFE aprovou o resultado visual.
- Contraprova deste candidato sobre main 196f4bf9: npm run build (TypeScript + Vite) PASS com os mesmos arquivos do componente e os oito sprites usados na Casa. A montagem em App.tsx foi aplicada a main sem sobrescrever as demais alteracoes da copia local.
- Escopo: somente cursor. O painel de logs ao vivo da copia local diverge da main e nao foi promovido aqui. Nao houve novo instalador, release, deploy ou teste individual nos quatro monitores.
- NEXT_CURSOR: sincronizar a Casa preservando deltas alheios e reconciliar painel de logs no owner existente.
RECORDED_UTC=2026-12-02T23:37:15.5700077Z

<!-- CENTRALDARK_MANAGED_MOTOR_C13 -->
## Motor Windows C13 — candidato, nao publicado

Owner: scripts/release/managed-motor-c13/ (receita), scripts/release/package-windows.ps1 (empacotamento), scripts/release/verify-managed-motor.mjs (selo). Fonte historica do motor local: ServerVpss/CentralDarkDesktopCommanderMCP, tag plugin-v0.1.5, commit 7d41836afcd6758c4c6b302699e4768563b5de02 (motor 0.3.3). O backend comercial MAIN atual nao e substituido.

O artefato base A01 e uma entrada de release externa, imutavel e previamente selada: manifesto SHA-256 02406abc00d012f81e53a1b88b4c3d94bc878c510a88ed8e382d581b8b44e021; 21.256 arquivos totais. Nao versionar node_modules, dist completo nem Node.exe no Git. Manter artefato original em armazenamento autorizado. A reproducao integral desse artefato base a partir do Git historico nao foi comprovada; o delta C13 sobre ele foi.

1. Em checkout descartavel da tag historica, validar HEAD exato e aplicar somente C13-source.patch com git apply --check antes de git apply. Nao aplicar na MAIN comercial. O source-receipt.json guarda hashes dos 12 blobs originais e dos 15 arquivos fonte finais.
2. Fornecer o modulo TypeScript 5.8.3 (typescript/lib/typescript.js SHA-256 dd17428736a07e1db1a138d8a14295ddb2699ba780ee15038acdd2c6da5373a0). Executar reproduce-managed-motor-delta.mjs com os quatro caminhos absolutos: checkout historico alterado, modulo do compilador, payload-files.json, diretorio novo de saida. A receita normaliza CRLF para LF e exige os 15 hashes e tamanhos exatos. Transpila apenas os modulos do delta; nao e teste TypeScript integral do repo historico.
3. Copiar o artefato A01 verificado uma unica vez para um diretorio isolado chamado managed-motor-c13. Executar reseal-managed-motor.mjs com tres caminhos absolutos: candidato isolado, saida compilada do passo anterior, payload-files.json. A receita rejeita base divergente e aplica somente os 12 arquivos substituidos e 3 novos; atualiza o manifesto completo.
4. O selo C13 intermediario acima do delta JS e 1edc5982e007aa4242d462010d3eced108e8a8c80d641f51969f92481f333adb. O binario Windows rg.exe dessa entrada e invalido pelo carregador. Renomeie somente a copia isolada de bancada para managed-motor-rg-candidate; execute `node scripts/release/managed-motor-c13/repair-ripgrep-and-reseal.mjs <caminho-absoluto-do-candidato> [<zip-oficial-absoluto>]`. A receita obtem o ZIP oficial microsoft/ripgrep-prebuilt v15.0.0 x86_64-pc-windows-msvc pinado por @vscode/ripgrep 1.17.0, verifica SHA-256 do ZIP e EXE, PE AMD64 e carregador Windows `--version` com PATH System32. Substitui somente node_modules/@vscode/ripgrep/bin/rg.exe e recalcula o manifesto, sem modificar codigo/politica/contagem. Selo intermediario C13.4: 2eb45353e94fb85e13029975e02b81968fb7cc6271e6c9b0ea9cb5eabdd8c441; 21.257 arquivos do motor, 21.258 entradas incluindo Node, 21.259 arquivos totais. Execute `node scripts/release/verify-managed-motor.mjs <motor-candidato>` (obrigatorio, 100% SHA) e `prove-managed-stdio.mjs <motor-candidato>` em perfil isolado. Nenhuma copia adicional pesada, nenhum download sem hash pinado, nenhuma publicacao/instalacao nesta receita.
5. Com o motor candidato comprovado, no diretorio do app, executar ./scripts/release/package-windows.ps1 -Version <versao-dos-manifests> -MotorRoot <motor-candidato> -PreflightOnly. Remover -PreflightOnly apenas quando a toolchain local estiver funcional. A receita usa o Tauri CLI 2.11.4 e mapeia a entrada externa para resources/motor/ dentro do NSIS, sem copiar payload no codigo. Extrai o instalador sem executar e verifica novamente o selo antes de emitir ZIP+recibo. O recibo nao comprova instalacao ou runtime real.
6. Gate final separado: NSIS real extraido/verificado, instalacao isolada autorizada, DPAPI/pareamento/reconexao, HMR/visual, 24 ferramentas novas em escopo e leitura legada existente, chamada real autorizada e contraprovas; rollback e publicacao somente apos provas.

Provas C13: patch historico aplicado em fixture isolada; 15/15 JS reproduzidos byte a byte com TypeScript 5.8.3; selo completo PASS; Node 26.5.1 OpenJS (runtime SHA-256 b48b0224081224cda1f49374e2fc63d143041ade51754f0cc6608fe8510ba29e). Entrada real dist/index.js com runtime/node.exe: HMAC bootstrap, preflight HMAC (arquivo sintetico aprovado, URL remota negada), leitura assinada get_config, catalogo 24, seis contraprovas de assinatura/escopo/replay/politica, nenhuma linha stdout nao-JSON. Nenhuma producao, programa instalado ou tag alterada. NSIS real continua bloqueado por makensis inoperante e verificador 7-Zip ausente; novo instalador NAO construido, instalacao/readback/execucao remota real NAO comprovados neste delta.

### Preparacao de build canonica Windows

- Antes de comandos Cargo diretos: `pnpm prepare:tao` (ou `node scripts/release/prepare-tao-backport.mjs` para usar somente cache local). Arquivo oficial Tao 0.35.3 SHA-256 d1c93047acf68669466a34690ac58cca7010bd1b201e1ec86f1fd0a75d3dd4a9. A receita aceita CENTRALDARK_TAO_CRATE absoluto ou cache Cargo; `--fetch` e opcao explicita para obter apenas o arquivo oficial, validado pelo SHA. Patch local SHA-256 ddba08c5943fc244a9144f3b4c7b29538a74681a861e13cafc6bfd3ed844cd1f (inclui upstream #1264 e as duas mitigacoes locais de AppBar/COM). Materializar apenas `src-tauri/vendor/tao-0.35.3` ignorado; selo integral 119 arquivos SHA 450bc03c134e651c94c551de70e3bfe7fa1b80dfed1d88342fad761c41630284. Cargo.toml aponta relativo. Reutilizar a mesma receita no script Tauri e no build Windows; nao introduzir caminhos temporarios da Casa.
- O lock pnpm 9.0 usado na bancada tem 17/17 dependencias diretas/dev com specifiers e versoes instaladas exatos; SHA 8cda3828195ca280eca1d7d9d2f4470ebd86318e4d741227f2a39ea098d2397c. Preservar `--frozen-lockfile` e gates existentes.
- Reconciliacao de fonte: 167 arquivos MAIN preservados, inclusive 58 ausentes do overlay; nenhuma exclusao. Regra de recurso Tauri: manter nome SegredoAgenteRemoto e Hermes-chat na base; o motor selado entra em resources/motor/ pelo config de build verificavel, sem recurso temporario fixo. Base de app 1fe36222ed983c2f020d027561cbecaa1dc569f5. Metadados Cargo locked/offline resolveram 348 pacotes e Tao local exato; Vite build de producao 1725 modulos e typecheck PASS. Em bancada com junction de dependencias somente leitura usar `npm run build -- --configLoader runner` para nao escrever .vite-temp em outra fonte.
- O candidato nativo C13 separado compilou com recursos reais e executou prova Rust assinada de get_config/preflight/replay e leitura legada/replay. Instalador continua pendente. Nao confundir build nativo isolado com deploy da Casa.

- Gate de fonte reconciliada: ESLint 0 erros/avisos; typecheck e Vite producao 1725 modulos PASS apos corrigir refs de deduplicacao ausentes no BridgePanel. RemoteAgentLogin preserva restauracao unica no mount/Fast Refresh com EffectEvent nao reativo e cancelamento de efeito descartado; fixture do callback real PASS (sem rotacao repetida, sem update apos cleanup, sem restore nativo no browser). Fixture existente pairing-collection atualizada para contrato atual, mantendo e reforcando todas as assercoes: uma coleta/save, recuperacao no segundo heartbeat, owner/janela negados, token nao persistido antes da prova do dono, rede/pending/incompleto/owner/consentimento distinguidos. Ambos fixtures PASS e entram na rotina CI existente. O painel e o login finais continuam candidatos, sem declaracao de deploy.

- Formatacao preservada por escopo: 15 fontes Rust alteradas C12/C13 formatadas com rustfmt 1.11.0 stable; `scripts/release/managed-motor-c13/format-source-mapping.json` guarda hashes antes/depois, prova original nao alterada. Fixture pairing apos formatacao PASS. O gate global `cargo fmt --check` permanece com uma unica divergencia preexistente fora do escopo em `src-tauri/src/ragnarok_cursor.rs`, SHA 0d949867b6e6efccf40ab57c76ab33558989c774036f7c65d567378228bda290 preservado. Nao suprimir gate nem declarar verde global.

- Compilacao da fonte canonica formatada: `cargo check --locked --offline --manifest-path src-tauri/Cargo.toml` PASS (incremental 7,02 s), com pacote Tao 0.35.3 verificado. Incluidas apenas as duas imagens de notificacao exigidas pelo include_bytes! e identicas ao build nativo de referencia: notification-eye.png SHA 97eca9e3345aba20a463e78d9ddea9770072a502061734f4d6a5cfb972e6e789 e notification-eye.ico SHA 639d80ebecf1909910756ecc3ba806745c67170aa100dab8bffa4b60b6ccae1f. Removido binding local nao utilizado, mantendo integralmente a expressao de validacao do access token. Compilador reportou 34 warnings restantes (predominantemente helpers nao usados); clippy -D warnings nao executado e nao declarado verde. Binario nativo e manifesto do motor da bancada anterior permaneceram byte-identicos durante a compilacao. NSIS real segue bloqueado pela toolchain; nenhum deploy.

#### C13.5 - melhoria incremental do motor e interface

- Base C13.4 (ripgrep oficial): manifesto `2eb45353e94fb85e13029975e02b81968fb7cc6271e6c9b0ea9cb5eabdd8c441`. A receita anterior fica como etapa reproduzivel, nao como selo final. As 24 ferramentas reais do C13.4 foram comprovadas; preserve o aplicativo ativo ate aceitar o candidato C13.5.
- Aplique `scripts/release/managed-motor-c13/C13.5-source.patch` sobre a fonte C13 ja reproduzida. O delta UTF-8 dos dois streams corresponde a melhoria upstream MIT de DesktopCommanderMCP (commit 43c8bbe2); mantenha a licenca original. Use o mesmo `reproduce-managed-motor-delta.mjs` com `C13.5-payload-files.json` (um JS, 35.325 bytes). O compilador TypeScript 5.8.3 e o recibo de saida continuam pinados.
- Em copia isolada do pacote C13.4, nomeada `managed-motor-c13-5`, use o mesmo `reseal-managed-motor.mjs <candidato-absoluto> <saidas-absoluto> <C13.5-payload-files.json-absoluto>`. Apenas `dist/terminal-manager.js` muda. Selo C13.5 `bd500c9619d2a0bd032981dbcac2b6efbfb744d177dd75d7edc9fa3dc3e81e2f`; 21.257 arquivos motor, 21.258 verificados com runtime, 21.259 totais. Use `verify-managed-motor.mjs` na copia C13.5. Native Rust confere os mesmos hashes e contagem, captura a raiz canonica uma vez, usa ate quatro workers e so inicia apos todos confirmarem; os bytes do manifesto validados sao os mesmos que sao interpretados. Permissoes e rejeicoes nao mudam.
- PATH nativo: diretorio de sistema obtido do Windows, PowerShell oficial em subdiretorio nao-redirecionado quando instalado; sem PATH herdado. Telemetria usa somente o logger local e recibos existentes, estados e duracoes reais, sem copiar analytics de fornecedor. O painel traduz as novas mensagens e diferencia falha de execucao e recibo incerto. Sem nova porta, servico, banco, login ou mecanismo de autorizacao.
- Provas isoladas: reproducao JS exata, terminal real stdout/stderr fragmentado antes corrompia PT-BR e emoji, depois preserva texto e paginacao. Assinaturas de protocolo e catalogo 24, PowerShell, interacao, busca/pagina/parada ativa, seis negativas, escopo cruzado e comando proibido continuam testados. Rust `cargo check --offline --locked --tests`, build Vite e binario nativo completo aprovados; testes nativos 55 aprovados inicialmente e dois contraprovas focais aprovadas apos corrigir expectativa 25 local/24 signed e usar bancada Casa autorizada para tasklist; verificador Rust integral 125.567 ms baseline / 110.189 ms candidato nesta bancada, carga concorrente, comparacao unica; verificador JS independente 21.258/21.258. Instalador comercial, runtime nativo C13.5 em producao e contraprova remota pos-deploy sao etapas separadas e ainda nao aprovadas por estes testes.
#### C13.8 - pacote visual nativo candidato (24 + 7)

- Base de pacote: C13.5, manifesto `bd500c9619d2a0bd032981dbcac2b6efbfb744d177dd75d7edc9fa3dc3e81e2f`. A fonte historica permanece `ServerVpss/CentralDarkDesktopCommanderMCP@7d41836afcd6758c4c6b302699e4768563b5de02` (tag `plugin-v0.1.5`), com os patches C13 e C13.5 ja aplicados. C13.6/C13.7 foram etapas de bancada, nao sao pre-requisitos de implantacao nem novos motores.
- Receita deterministica no owner `CentralDark-Core/apps/modulos/segredo-agente-remoto/scripts/release/managed-motor-c13/`: `C13.8-source.patch` SHA-256 `92939a8679554804b136e76bbaa1c1f762a08072cd54d3aa980fb1d30f1692b3`; `C13.8-payload-files.json` SHA-256 `bccc821c2459f20cff3a346783f04cb5da60cddae1d10fae63e922e819efdacc`; `C13.8-seal-receipt.json` SHA-256 `30c64ca58175224bf6f581d4f89d26ca30fdeb98d2caf1590b64ccbcbc7e03c1`.
- Em checkout descartavel da fonte historica com os deltas anteriores, conferir os hashes dos tres recibos/patch acima; executar `git apply --check <C13.8-source.patch-absoluto>` e somente entao `git apply <C13.8-source.patch-absoluto>`. Executar `node scripts/release/managed-motor-c13/reproduce-managed-motor-delta.mjs <fonte-absoluta> <typescript.js-absoluto> <C13.8-payload-files.json-absoluto> <saida-nova-absoluta>` a partir da raiz do app, usando o compilador TypeScript 5.8.3 SHA-256 `dd17428736a07e1db1a138d8a14295ddb2699ba780ee15038acdd2c6da5373a0`. O compilador reproduz cinco JS com ES2020/ES2022/strict e normalizacao LF; nao substitui typecheck integral.
- Copiar o pacote C13.5 autenticado uma unica vez para uma raiz isolada `managed-motor-c13-8`, sem arquivos hardlinked ou symlinks. Executar `node scripts/release/managed-motor-c13/reseal-managed-motor.mjs <candidato-absoluto> <saida-absoluta> <C13.8-payload-files.json-absoluto>`. A selagem confere manifesto base, formato/identidade dos cinco outputs e arquivos base, rejeita hardlink do manifesto e dos cinco JS alvo, recusa inclusao de caminho novo e exige o selo final antes de gravar. Em caso de erro de selagem, descartar somente esta copia de bancada e recuperar a base autentica; nunca promover uma copia incompleta.
- Selo final candidato `90c10d20bcd14f98ca6bd7c934773b890f0e4e335bbe6d81bc72bd404475953e`. Motor 21.257 arquivos, 21.258 verificados incluindo runtime, 21.259 totais incluindo manifesto. Runtime Node v26.5.1 SHA-256 `b48b0224081224cda1f49374e2fc63d143041ade51754f0cc6608fe8510ba29e` inalterado; 21.252 linhas do inventario do motor permanecem identicas. Somente cinco entradas mudam:

| Caminho no pacote | Bytes | SHA-256 novo |
| --- | ---: | --- |
| `dist/native-operation-context.js` | 7.688 | `d437e0eaab8a48edac5554c777a073889f52a795a1f2658bb52e57c75b25c83b` |
| `dist/native-preflight.js` | 5.144 | `0de46b72e23c52a5dc3e3f65c4c419edadc5eaee31d19e9466e164afcc4c0889` |
| `dist/native-stdio-claims.js` | 9.418 | `7761f148a08e502c588ad866bde23030ea737c9f2d855130798e1cbb8f8d26a7` |
| `dist/server.js` | 85.782 | `b6751d5480a7c77872f56d802a1235b3aac85659477db4e43bb6acaac17007bd` |
| `dist/tools/schemas.js` | 12.286 | `b64909340cfb48f13746a377c8810ccea6afff1a70c7e5e575961458994be110` |

- Verificar todos os bytes, independentemente da selagem: `node scripts/release/verify-managed-motor.mjs <candidato-absoluto>`. O pin final deve coincidir com `src-tauri/src/managed_motor_tauri.rs` e o contrato comercial existente. A contagem permanece igual; o empacotador existente `scripts/release/package-windows.ps1 -Version <versao-dos-manifests> -MotorRoot <candidato-absoluto> -PreflightOnly` continua sendo o gate de entrada; nenhum payload pesado, Node.exe ou node_modules novo entra no Git. O verificador final pinado em C13.8 nao aprova C13.5; preservar os recibos historicos e os pins anteriores sem reclassificar seu PASS.
- Quatro leituras candidatas: `list_monitors`, `list_windows`, `get_window_state`, `capture_window`. Tres efeitos candidatos: `set_halo_state`, `move_agent_cursor`, `interact_with_window`. A cadeia de preflight, claim, HMAC entre pai/filho, dispositivo, conta, alvo e recibo continua unica. Consentimento persistente exato e validado pode autorizar apenas os dois sinais visuais conforme contrato; interacao de janela exige autorizacao especifica, nao ha garantia de um efeito incerto nem repeticao automatica. Captura deve respeitar alvo, formato, tamanho e escopo; nenhuma exposicao de marcador privado, credencial ou captura de terceiros. Nao ampliar grants antigos automaticamente; manter as 24 ferramentas anteriores e rejeitar fontes/escopos nao autorizados.
- Gates antes de promover: reproducao 5/5 byte a byte e selo completo 21.258/21.258; contraprova da selagem com manifesto ou JS alvo hardlinked/rejeicao antes de gravar, base preservada; testes assinados positivos e negativos de identidade, assinatura, replay, alvo, politica, cleanup e efeitos incertos; prova de regressao das 24 ferramentas e contrato comercial 31, sem auto-grant; build nativo, empacotamento NSIS extraido e verificado, instalacao isolada e rollback; por ultimo prova das sete novas capacidades pelo mesmo MCP em cliente autorizado, pareamento/reconexao, recibos e regressao em producao, separadas dos testes de bancada.
- Estado desta receita: DRAFT, artefato candidato reproduzido e hashes locais dos cinco outputs/recibos conferidos. Contraprova hardlink em fixture privada: manifesto C13.5 copiado e vinculado somente a sua copia; selador recusou com exit 1 `CANDIDATE_MANIFEST_INVALID` antes de gravar. Readback dos hashes do manifesto e cinco JS da fixture e do manifesto C13.5 real permaneceu identico. A prova de integracao remota 7/7, instalacao e publicacao C13.8 nao sao inferidas da selagem nem declaradas por este documento. O checkpoint existente `CentralDark-Core/apps/modulos/checkpoint/segredo-agente-remoto.md` e os recibos do owner registram as provas efetivamente realizadas. NEXT_CURSOR: executar/reconciliar somente gates restantes no mesmo candidato exato e manter a base comprovada ativa ate aceite. FIXED_POINT=PENDENTE.

 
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
<!-- /CENTRALDARK_MANAGED_MOTOR_C13 -->

