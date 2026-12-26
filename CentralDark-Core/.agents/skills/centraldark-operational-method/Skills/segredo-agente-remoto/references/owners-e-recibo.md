# Owners e recibo de replay

## Fonte canonica

Repositorio [ServerVpss/CentralDark@main](https://github.com/ServerVpss/CentralDark/tree/main/CentralDark-Core). MAIN e a unica fonte canonica; caminhos locais e recibos antigos apenas descrevem onde a versao foi observada. Resolver a raiz e a revisao atuais no ambiente antes de usar os helpers. Caminhos relativos a `CentralDark-Core/`:

| Recurso | Caminho |
| --- | --- |
| Skill Mae | `.agents/skills/centraldark-operational-method/SKILL.md` |
| Receita Halo | `.agents/skills/centraldark-operational-method/Skills/centraldark-hermes-visual-computer-use/SKILL.md` (secoes 26/11 e 29/11) |
| Cursor nativo Cua | `.agents/skills/centraldark-operational-method/Skills/centraldark-hermes-visual-computer-use/scripts/blink_cursor.py` + `references/native-cursor.md` |
| Mapa de monitores | `.agents/skills/centraldark-operational-method/scripts/Identify-CentralDarkMonitors.ps1` |
| Continuidade de janelas | `.agents/skills/centraldark-operational-method/references/UI-MULTIJANELA-ROTAS-CACHE-20261030.md` |
| Renderer e emissor | `apps/modulos/segredo-agente-remoto/` (scripts/windows/Test-State.ps1, src-tauri/src/lib.rs, watcher.rs, halo_focus.rs) |
| Aprendizados | `docs/CONSCIENCIA/APRENDIZADOS.md` |
| Lembrancas | `docs/CONSCIENCIA/LEMBRANCAS/README.md` |

Na Casa, o checkout ativo observado em 08/12/2026 foi:

`C:\CentralDark-Harnes-projeto\CentralDark-RemoteDesktop-Comander\centraldark-halo-main`

O executavel ativo estava em `src-tauri\target\debug\centraldark-halo-lite.exe`. O checkout F: e a fonte C: podem divergir; confirmar o owner ativo antes de agir. Nao sincronizar, substituir ou compilar automaticamente. O caminho acima e uma pista historica, nao uma constante universal.

## Matriz de escolha

| Pedido | Owner | Acao |
| --- | --- | --- |
| Acender Halo, azul/amarelo/verde | Halo Test-State.ps1 | Estado do renderer nativo |
| Piscar moldura Hermes / mouse virtual | Hermes Visual / blink_cursor.py | Cua + overlay Hermes |
| Identificar telas | Identify-CentralDarkMonitors.ps1 | Inventario read-only |
| Reconhecer/digitar/enviar/delegar em interface | Halo Test-State.ps1 + Hermes Visual/Cua + Remote Desktop Commander/UIA | Halo marca destino, cursor aponta controle real, UIA executa somente a intencao autorizada e readback confere efeito |
| Enviar ordem e receber ACK | RASTRO/PR e receita multijanelas | Transporte autorizado e readback |

Nao substituir a primeira linha pela segunda. Nao sobrepor os dois overlays.

## Recibo 2026-12-08 - replay Halo nativo

BOOT blob `1685142f42fe41ae5371f1f7ee62da75089a427e`; LEIA blob `3b5ec5ebe78dc219317755d4d4db1f72fd5d00f4`; Skill Mae `4ff2e3d61a5fc86bf81edba24a878ec0fa40e4c8`; receita visual `f193a2c01d8a3f3ecd8e08668a61b96fd1d7bd55`.

- O primeiro replay errado executou Cua Visual Blink nos quatro monitores, terminou RC=0 e cleanup=completed. O CHEFE rejeitou a substituicao: "NAO E ESSE O HALLO ESSE AI E CUA DRIVE VISUAL BLINKL".
- A receita correta foi recuperada nas secoes Halo de 26/11 e 29/11 do owner visual. Estado inicial idle; nenhuma outra moldura operacional observada. Uma primeira checagem bloqueou janelas auxiliares de 16x16 como se fossem overlays. A leitura de classe e geometria distinguiu as auxiliares da moldura real; nao houve escrita nesse primeiro bloqueio.
- Replay nativo pelo script Test-State.ps1, evento ManualTest, sem BlinkCursor. Monitor 4: working -> attention -> completed, retangulo (0,0,1920,1080), uma janela do renderer por estado; idle -> zero overlays. Monitor 3: mesma sequencia, retangulo (-1080,-840,1080,1920), uma janela do renderer por estado; idle -> zero overlays.
- Final: FINAL_STATE=idle; FINAL_VISIBLE_EXTRA_HALO_WINDOWS=0; NATIVE_HALO_TEST_FINISHED; CUA=NOT_REQUESTED; exit code 0; runtime 32,48 s. Nao houve alteracao de codigo, restart ou deploy.
- Resposta do CHEFE: "AGORA SIM"; confirma que o metodo correto foi reconhecido. Nao extrapolar para verificacao independente de cada pixel/cor, nem para automatizacao permanente do ping-pong.

## Rastro e continuidade

O transporte documental foi comprovado na PR #2252: [PING](https://github.com/ServerVpss/CentralDark/pull/2252#issuecomment-7509123912), [ACK](https://github.com/ServerVpss/CentralDark/pull/2252#issuecomment-7509236450), [novo PING](https://github.com/ServerVpss/CentralDark/pull/2252#issuecomment-7509273383). O segundo PONG e o acoplamento automatico Halo/transporte nao foram comprovados pelo replay visual. A PR tecnica permanece bloqueada; nao misturar com o aceite deste teste.

## Recibo 2026-12-08 - delegacao visual sequencial (delta)

Fonte de continuidade: receita multijanelas, blob `cc309caa109b2028a1696e81dba4fe64391559bf`, linhas 100-145; receita Halo, blob `f193a2c01d8a3f3ecd8e08668a61b96fd1d7bd55`, secoes 26/11 e 29/11. A primeira rodada documental da PR #2252 ja possui ACK; nao confundir esse ACK com o segundo PING.

- Consulta direta da PR encontrou quatro comentarios. `CD-2252-VISUAL-01`, [PING #7509273383](https://github.com/ServerVpss/CentralDark/pull/2252#issuecomment-7509273383), seguia sem PONG na leitura. Nenhuma nova ordem foi despachada.
- Na Casa, janela de destino `Auditoria da PR 2252` confirmada por UIA/HWND no monitor humano 3, DISPLAY2. Renderer Halo ativo; estado inicial idle; sem overlay operacional concorrente observado. Nao ler o conteudo bloqueado do chat nem contornar a restricao.
- Chamada nativa `Test-State.ps1 -State attention -Monitor 3`, evento ManualTest, sem Cua. Readback: um overlay no retangulo (-1080,-840,1080,1920), correlacionado localmente ao PING existente. Final `idle`, zero overlays, exit 0, 10,92 s. Nenhum reenvio, restart, alteracao de codigo do renderer ou publicacao.
- `HALO_TARGET_PROOF=PASS`; `HALO_PENDING_CORRELATION=PASS` (orquestracao manual); `HUMAN_VISUAL_THIS_REPLAY=PENDING`; `NEW_SEND=0`; `ACK_VISUAL_01=PENDING`; `SEQUENTIAL_HANDOFF_END_TO_END=PENDING`. O resultado prova apenas a marcacao da pendencia real no destino e o cleanup, nao automatizacao, ACK novo ou conclusao da PR tecnica.
- NEXT_CURSOR: receber/reler PONG do PING vigente; confirmar o ACK no mesmo fio; aplicar o sinal correspondente; depois testar retorno autorizado sem duplicar a missao.

## Recibo 2026-12-08 - calibracao integral e ancora de compositor

Fonte: BOOT blob `1685142f42fe41ae5371f1f7ee62da75089a427e`, LEIA `3b5ec5ebe78dc219317755d4d4db1f72fd5d00f4`, Skill Mae `4ff2e3d61a5fc86bf81edba24a878ec0fa40e4c8`, mapa multijanelas `cc309caa109b2028a1696e81dba4fe64391559bf`, resolvedor `Identify-CentralDarkMonitors.ps1` `805d5a8c44ad9f64f646d5c0a184fe96d32c5a4c` (blob normalizado conferido na Casa). Pesquisa oficial: [UIA BoundingRectangle](https://learn.microsoft.com/en-us/dotnet/api/system.windows.automation.automationelement.boundingrectangleproperty?view=windowsdesktop-11.0), [UIA IsOffscreen e propriedades](https://learn.microsoft.com/en-us/windows/win32/winauto/uiauto-automation-element-propids), [Playwright Locator](https://playwright.dev/docs/api/class-locator). UIA bounding rectangle nao garante clique; IsOffscreen nao detecta toda oclusao.

- Casa: 4/4 dispositivos ativos reconhecidos; 20/20 pontos na leitura inicial; 8/8 etapas do Halo nativo na ordem 4,3,2,1,1,2,3,4; 72/72 amostras geometricas (9 por etapa). Cada etapa conferiu um unico overlay no retangulo esperado e encerrou em idle. Runtime 44,12 s; exit 0; estado final idle, zero overlays, CUA=NOT_REQUESTED, INPUT=0. Geometria e readback de janela comprovados; aceite humano da sequencia atual PENDENTE. Nao houve clique, digitacao, envio, reinicio ou deploy.
- ChatGPT Chrome em M3 e M4: `Pergunte ao ChatGPT`/ProseMirror identificado; 3/3 pontos internos de cada composer retornaram o HWND correspondente na segunda leitura. M4 estava ocluido inicialmente por outra janela; a releitura mostrou desobstrucao, sem acao de layout da coordenacao. Nao ler valores do editor; DRAFT_FREE e input nao testados.
- M1: ChatGPT desktop maximizado em configuracoes (IDs `settings-search`, `plugins-page-manage-search`), sem composer identificado. Outro Chrome for Testing possui `Pergunte ao ChatGPT`, mas o hit-test no centro falhou: OCLUIDA. M2: janela do Agente Remoto Tauri, um Edit inferior, 3/3 hit-tests da janela; fonte local `src/components/NativeConversation.jsx` linha 262 declara placeholder `Escreva uma mensagem...`; o Edit nao expunha nome semantico reconhecido, portanto CANDIDATA, nao pronta para input. M3: Harness Electron com `Mensagem` identificado, 0/3 hit-tests no HWND do Harness devido ao Chrome na frente: OCLUIDA. Roles dos agentes novos nao atribuidos. IDs efemeros/retangulos especificos nao sao constantes do produto.
- `MAP_4_OF_4=PASS`; `HALO_ROUNDTRIP_8_OF_8=PASS`; `GEOMETRY_72_OF_72=PASS`; `CHATGPT_CHROME_ANCHORS_2=PASS_READONLY`; `M1_READY=NO`; `M2_SEMANTIC_ANCHOR=PENDING`; `HARNESS_OCCLUDED=YES`; `HUMAN_VISUAL=PENDING`; `SEND_TEST=NOT_RUN`; `APP_LOADER=NOT_TESTED`; `CORE_MAIN=NOT_PUBLISHED`. NEXT_CURSOR: aceite humano da calibracao; trazer somente chats escolhidos para primeiro plano; validar rotulo semantico do composer Tauri; provar rodada de input/ACK autorizada e consumo do pacote no app existente.

## Recibo 2026-12-08 - Halo + mouse virtual, ida e volta (SEGREDO-HALO-CUA-01)

- BOOT `1685142f42fe41ae5371f1f7ee62da75089a427e`; LEIA `3b5ec5ebe78dc219317755d4d4db1f72fd5d00f4`; owner visual `f193a2c01d8a3f3ecd8e08668a61b96fd1d7bd55`. Helper nativo ativo Test-State.ps1 SHA256 `0ce6d2e46ebc8841f2819283a828ff2623a15f653d539ddf785d951891e7983d`. Baseline idle; um renderer; topologia viva reconfirmada. O primeiro preflight parou porque Get-FileHash estava indisponivel; leitura SHA256 por .NET corrigiu a medicao, sem alterar o owner.
- M3: `working -Monitor 3 -BlinkCursor`, evento ManualTest, um overlay no retangulo esperado. 13 amostras da moldura durante a janela do Cua; log nativo 08:25:45.841Z confirmou 3 piscadas e sessao limpa; 15,633 s ate confirmacao. Idle e zero overlays comprovados antes do retorno.
- M4: mesma receita com `-Monitor 4`, 16 amostras; log 08:26:08.101Z confirmou 3 piscadas e sessao limpa; 20,825 s. Final idle, zero overlays, 2/2 etapas, exit 0, runtime 42,54 s. Sem clique, digitacao, movimento do mouse fisico solicitado, alteracao do renderer ou deploy.
- Pergunta de contraprova durante a execucao; aceite explicito do CHEFE: "FUNCINOU SALA O METODO ! ATUALZA SKIL!". `HUMAN_VISUAL=PASS` para a demonstracao combinada solicitada. `HALO_TARGET_PROOF=PASS`; `CUA_NATIVE_COMPLETION=PASS`; `VISUAL_ROUNDTRIP=2/2`; `BROWSER_SEND=0`; `PING_PONG_ACK=NOT_TESTED`. O helper aceita BlinkCursor somente em working. O log comprova conclusao da sessao; o aceite confirma o efeito observado, nao latencia exata de sincronismo ou cada pixel/posicao do cursor.
- Acesso automatizado aos chats ChatGPT bloqueado pela rota do navegador. Nao contornar a restricao. NEXT_CURSOR: prova de PING/PONG real pelo transporte permitido, correlacionando o sinal de cada destino ao envio e ao ACK correspondente; preservar os verdes visuais e nao reenviar uma missao pendente.

## Recibo 2026-12-08 - lacuna do executor da digitacao

- Fonte de governanca relida: BOOT blob `1685142f42fe41ae5371f1f7ee62da75089a427e`; LEIA blob `3b5ec5ebe78dc219317755d4d4db1f72fd5d00f4`; Skill Mae blob `4ff2e3d61a5fc86bf81edba24a878ec0fa40e4c8`.
- Falha de instrucao identificada: a receita visual definia o processo `centraldark-halo-lite` para Halo, mas a skill nao nomeava o executor de digitacao; UIA era descrita apenas no modo de calibracao read-only. O CHEFE determinou que a skill reconheca aplicativo/monitor/campo informado e reutilize o metodo de entrada existente, sem novo motor.
- Prova no historico do Remote Desktop Commander da Casa em 07/12/2026, conversa Dot-Guardiao da Memoria: 20:56:14 `DRAFT_INSERTED` via `ValuePattern.SetValue`; 20:56:27 `MATCH_CHARS=1637` e `SEND_INVOKED_ONCE` via `InvokePattern.Invoke`; 20:56:36 `dotDocument=1`, `editorClear=true`, `historyFound=true`, `markerCount=1` e `ack` lido. Segunda rodada repetiu insercao/envio/readback as 21:01:06, 21:01:18 e 21:01:27. Estes sao recibos historicos: nao representam novo envio no chat atual.
- Ajuste: documentar Remote Desktop Commander -> processo `powershell.exe` -> Windows UI Automation, reconhecimento por sessao/monitor/PID+HWND, campo semantico, separacao entre `digitar` e `enviar`, readback e ACK correlacionado, mantendo os bloqueios por politica aplicaveis ao destino. O runner do Halo permanece separado.
- NEXT_CURSOR: provar novo input na superficie explicitamente autorizada, conferir campo correto, rascunho e recibo; se Browser Use negar `chatgpt.com`, preservar o bloqueio sem desvio. `CURRENT_CHAT_SEND=NOT_TESTED`; `CURRENT_PING_PONG=NOT_TESTED`; `HUMAN_VISUAL_NEW_INPUT=PENDING`. A prova documental e o pacote nao equivalem a execucao da nova rodada.

## Recibo 2026-12-08 - SOL -> DOT -> SOL, pendencias do dia

ROUND_ID `CD-DOT-PENDENCIAS-20261208-0603`. Fonte lida: BOOT `1685142f42fe41ae5371f1f7ee62da75089a427e`, LEIA `3b5ec5ebe78dc219317755d4d4db1f72fd5d00f4`, Skill Mae `4ff2e3d61a5fc86bf81edba24a878ec0fa40e4c8`. O CHEFE autorizou delegar ao Dot no monitor humano 1 e depois explicitou que o proprio Dot deve devolver a resposta no chat SOL de origem, alem de preservar o resultado no seu fio.

- Inventario `Identify-CentralDarkMonitors.ps1 -Target 'monitor um' -ListWindows` confirmou M1 direita e janela ChatGPT Desktop. UIA confirmou documento Dot-Guardiao da Memoria, editor Mensagem/ProseMirror, botao Enviar. Uma verificacao inicial `AMBIGUOUS` nao escreveu; a classe dinamica `ProseMirror-focused` exigiu match de prefixo. ValuePattern retornou placeholder de 19 caracteres com botao desabilitado; verificacao distinguiu placeholder de rascunho. Seletores efemeros permanecem fora do Git.
- RDC/PowerShell/UIA: Halo nativo `working -Monitor 1`, ManualTest e uma moldura no alvo; SetValue e readback de 684 caracteres; `SEND_ATTEMPT=1`, `SEND_INVOKED_ONCE=1`, `DELIVERY_READBACK=True`, `ACK_READBACK=PENDING` na primeira sonda; `HALO_CLEANUP=True`, zero overlays, exit 0. Leitura independente posterior encontrou exatamente um ACK correlacionado no documento Dot. Halo `completed -Monitor 1` com uma moldura e cleanup confirmado, exit 0.
- O PING inicial solicitou resposta no fio Dot mas nao retorno ao chat SOL. Corrigir somente o delta: resolver aba SOL existente por `Browser.list_tabs` (titulo e URL exatos, omitidos aqui); enviar `CD-DOT-PENDENCIAS-20261208-0603/RETURN` ao Dot, uma vez, pedindo que o proprio Dot devolva o PONG na origem sem refazer a consulta, mantendo o original no fio Dot. `HALO_TARGET=PASS`, `SEND_ATTEMPT=1`, `SEND_INVOKED_ONCE=1`, `DELIVERY_READBACK=True`, `CLEANUP=True`, exit 0. Nenhum reenvio do PING.
- O chat SOL recebeu a mensagem `PONG | ROUND_ID=CD-DOT-PENDENCIAS-20261208-0603 | ORIGEM=DOT | DESTINO=SOL | ACK=PEDIDO_RECEBIDO`, contendo o relatorio de pendencias datado de 08/12/2026, 06h10 Bahia. O mesmo round foi correlacionado. O relatorio aponta P0 Hermes/Forja e P1 paridade #2237, entre outras pendencias; nao reproduzir dados internos desnecessarios no pacote. Fatos tecnicos sao alegacoes recebidas, nao contraprova da SOL.
- `PING_DELIVERY=PASS`, `ACK_READBACK=PASS`, `PONG_ORIGIN_RECEIPT=PASS`, `ROUND_CORRELATION=PASS`, `CLEANUP=PASS` na ida e delta, `PONG_SENDER_PROOF=UNKNOWN` (nao houve recibo independente da chamada de envio do Dot), `RETURN_HALO=UNKNOWN`, `TASK_EFFECT=UNKNOWN` quanto aos fatos do relatorio, `HUMAN_VISUAL=UNKNOWN`. O CHEFE pediu salvar o metodo. O ciclo textual tem 3/3 mensagens observadas; nao prova autoria automatizada, visual de retorno, vigilancia continua ou autonomia. `NEXT_CURSOR=REPLAY_SINGLE_ROUND_WITH_EXECUTOR_SEND_RECEIPT_AND_RETURN_HALO_IF_AUTHORIZED`.

Aprendizado: incluir o destino de retorno no PING inicial; tratar ACK e PONG como eventos distintos; reutilizar conversa/owner, preservar rascunhos, aceitar variacao da classe do editor e verificar placeholder + estado do botao. Se o usuario corrigir o retorno, emitir somente o delta correlacionado. Nao criar outro dispatcher, scheduler, skill ou motor.

## Recibo 2026-12-08 - metodo visual integrado + estado comum do compositor

- **Decisao do CHEFE:** ao acionar `segredo-agente-remoto` para operacao de interface, a intencao define O QUE fazer e a skill define COMO: identificar alvo -> Halo azul -> cursor virtual Cua no controle real -> classificar compositor -> executar acao autorizada -> readback -> Halo verde -> idle/cleanup. `DIGITAR` nao envia; `SOMENTE HALO` nao adiciona cursor/input. Nao tratar Halo, cursor e input como alternativas arbitrarias.
- **Causa 1 - compositor:** a distincao placeholder/rascunho existia na receita SOL -> DOT -> SOL, mas nao no executor geral. Na tentativa `DIGITA OI`, o agente classificou texto nao vazio de `ValuePattern` como rascunho. O placeholder atual observado no ChatGPT Desktop foi `Envie uma mensagem`, 19 caracteres, com `ValuePattern == TextPattern`, editor enabled/focusable e `Enviar` desabilitado. Isso e `PLACEHOLDER`, nao rascunho.
- **Causa 2 - metodo visual:** secoes 3/5/6 permitiam cursor opcional ou centro do monitor, enquanto o owner visual ja possui a receita forte `TARGET -> UIA_CONTROL -> Halo/overlay -> Cua cursor -> ACTION -> READBACK -> CLEANUP`. O owner recuperado e `centraldark-hermes-visual-computer-use`, script `blink_cursor.py` blob `03611043fbca3f906727f9fd63c33a6e7e832523`, referencia `native-cursor.md` blob `872ce18fd2103ebb152163ef41e23414160e1b24`.
- **Contraprova viva DIGITAR OI, monitor 1 / Dot:** janela e campo `Mensagem` atuais resolvidos; 18/18 pontos amostrados dentro do retangulo do editor confirmaram root HWND e `ControlType.Edit/Mensagem`; ponto usado no teste foi derivado em runtime e nao e constante. Estado inicial `PLACEHOLDER`. Halo nativo `working` por PID+HWND; sessao Cua propria abriu pelo owner existente e `move_cursor(scope=window)` recebeu o ponto do compositor; o mesmo ponto foi revalidado por UIA/Win32 antes do input. `SetValue('Oi')`; readback final `ValuePattern='Oi'` e `TextPattern='Oi'`. `SEND_INVOKED=0`. Halo `completed` somente apos readback, depois `idle`; sessao Cua encerrada. Processo exit 0. Resultado tecnico: `HALO_WORKING=PASS | CURSOR_TARGET_ANCHOR=PASS | INPUT_READBACK=PASS | SEND=0 | HALO_COMPLETED=PASS | CLEANUP=PASS`.
- **Falhas discriminantes durante a bancada:** (a) primeiro readback do Halo apontou para caminho errado; a propria chamada revelou o owner real `%USERPROFILE%\.centraldark-halo\state.json`, Halo proprio foi limpo para idle antes de repetir; (b) PowerShell removeu aspas do JSON da CLI Cua, portanto nenhuma digitacao ocorreu; recuperou-se o owner `blink_cursor.py::call`, que usa subprocess com JSON correto, sem criar outro driver/motor. Repeticoes ocorreram somente apos causa identificada e cleanup.
- **Classificacao comum:** `CAMPO_LIVRE | PLACEHOLDER | RASCUNHO_REAL | UNKNOWN`. Texto nao vazio sozinho nao prova rascunho; `Enviar` desabilitado sozinho nao prova campo livre. Texto igual ao placeholder com estado de conteudo real (por exemplo `Enviar` habilitado) e rascunho. Divergencia/blocked/oclusao => UNKNOWN.
- **Readback:** se a leitura imediata divergir, reler o mesmo editor antes de qualquer nova escrita. A execucao original anterior ja demonstrou o caso `READBACK_MISMATCH` seguido de releitura `ValuePattern='Oi'` e `TextPattern='Oi'` sem segunda digitacao; essa regra agora fica explicita.
- **Backup pre-edicao:** Casa e Hermes, 4/4 arquivos cada, copiados e conferidos por SHA-256 em `C:\Users\Administrador\AppData\Local\hermes\backups\segredo-agente-remoto-pre-composer-state-20261208-3c3b9903-full`. O primeiro intento de hash falhou por ausencia de `Get-FileHash`; a contraprova correta usou SHA-256 .NET, sem alterar skills ativas.
- **Limite:** o recibo do driver prova despacho Cua no ponto ancorado e a UIA/Win32 prova que esse ponto pertence ao compositor; a confirmacao humana de aparencia do cursor/Halo desta rodada permanece separada. Nao fixar PID/HWND/coordenadas deste replay. Nao ampliar `DIGITAR` para envio/delegacao.



## Identidade atual do renderer - 08/12/2026

- Produto instalado e processo vivo: `Segredo Agente Remoto`, `SegredoAgenteRemoto.exe`, ProductVersion/FileVersion `0.1.8`. O antigo `centraldark-halo-lite` nao estava ativo e o caminho de autostart legado para `CentralDarkHalo.exe` nao existia. Isso nao constitui falha do renderer atual. Nao restaurar o legado por nome.
- Fonte: `CentralDark-Core/apps/modulos/centraldark-halo-main/src-tauri/tauri.conf.json` blob `395ce823bd95de00c3011ba31e81cf02e87db91c` (produto e identificador `com.centraldark.halo` preservados); `src-tauri/src/lib.rs` blob `b49bf15d38d24e81026e81e14b0f7d8b451cc514` (setup cria overlays e inicia watcher do mesmo processo); `apps/bootstrap-installer/profiles/segredo/native/remote_setup.rs` blob `5339d37e42bcafa2765631658f961dfed07388bd` (imagem Windows).
- Prova viva via Remote Desktop Commander: unico processo atual confirmado por imagem e VersionInfo. Helper existente `CentralDark-Core/apps/modulos/centraldark-halo-main/scripts/windows/Test-State.ps1` SHA256 `6b8c0e39ca69706d98cd3b7a0ee93616b5b583f49ed9abcc4326380b8fdd8087`; destino Paperclip Chrome resolvido por PID/HWND reais. Baseline idle; `working` ManualTest com alvo window correto; UIA mostrou uma janela adicional visivel do PID do aplicativo com retangulo identico ao alvo (-8;-8;1936;1048); `idle` no finally, janela adicional desapareceu, zero overlays ativos, exit 0 em 3,44 s. Nenhum restart, instalacao, clique ou input; nenhuma mudanca no renderer, registro de autostart ou credenciais. A prova e tecnica, nao aceite humano de cor/pixels; Cua e rotina Paperclip nao foram exercitados neste teste.
- Receita reutilizavel: preferir o produto atual; localizar helper no owner canonico, nao no diretorio instalado; provar o evento consumido pela janela real e cleanup. Preservar nomes historicos apenas como contexto ou candidatos de instalacoes realmente legadas. O setor paperclip da PR #2266 ainda era candidato na medicao; ausencia desse setor na Casa/Hermes e independente da saude do Halo. NEXT_CURSOR=validar pacote completo, promover pelo gate da PR existente, sincronizar somente esta skill e retomar a rotina do Sentinela.


<!-- CENTRALDARK_SEGREDO_HANDOFF_10R_CRYSTAL_20261208 -->
## Recibo de cristalizacao - SOL / DOT, 10 rodadas (08/12/2026)

Fonte: [RASTRO #2266 - checklist e consolidado](https://github.com/ServerVpss/CentralDark/pull/2266#issuecomment-7533988194), [correcao causal R02](https://github.com/ServerVpss/CentralDark/pull/2266#issuecomment-7534383976), [HUD #1977](https://github.com/ServerVpss/CentralDark/pull/1977#issuecomment-7534009613). O CHEFE aprovou a comunicacao visual observada e a cristalizacao cumulativa. Sequencia finita R01-R10: PING/PONG textuais correlacionados 10/10; nao executar R11. Evidencia de autoria automatizada, overlay/cleanup de retorno e autonomia entre turnos permanece distinta; nao elevar oportunidade opcional a gate da missao textual.

| Rodada | Poll nominal (ms) | Ida SOL (ms) | Retorno DOT sem espera (ms, relatado) |
| --- | ---: | ---: | ---: |
| R01 | 500 | 8992 | nao comparavel |
| R02 | 400 | 8026 | 7952 |
| R03 | 300 | 8828 | 7851 |
| R04 | 250 | 8701 | 8928 |
| R05 | 200 | 7545 | 7272 |
| R06 | 150 | 7622 | 6784 |
| R07 | 125 | 7501 | 6681 |
| R08 | 100 | 7442 | 6816 |
| R09 | 75 | 7512 | 7943 |
| R10 | 50 | 7899 | 7097 |

- Reconhecimento de duas ancoras em bancada (sem input): 177,85 -> 9,39 ms na ultima amostra, 20/20 ancoras; nao e velocidade de transporte.
- Ida real R01 -> R10: 8992 -> 7899 ms (-12,16%); reconhecimento 780 -> 454 ms (-41,79%). Melhor ida R08, 7442 ms; melhor retorno completo sem espera relatado R07, 6681 ms. A serie nao foi monotonicamente mais rapida. R10: Cua 4485 ms + cleanup 2123 ms (83,66% da ida); espera DOT 25318 ms, retorno total relatado 32415 ms. R01 nao separou cleanup do retorno, logo nao comparar seu subtotal com os totais posteriores.
- R10 nominal 50 ms; oito intervalos de readback SOL: media 71,52 ms, min 61,74 ms, max 77,13 ms. Bancada DOT sem trafego reportou 62,43 ms; retorno nao mediu intervalo efetivo. Cadencia efetiva de 50 ms e latencia integral de 50 ms nao demonstradas. Nao repetir envio so para obter medicao.
- R02: falso bloqueio de foco corrigido ao recuperar `SetFocus()` da receita anterior. R05: lista vazia de janelas contrariada pela observacao direta do chat aberto no monitor designado; causa exata do enumerador nao medida. Correcao: REUSE_BEFORE_CREATION, remapeamento apenas da ancora afetada, filtros nativos e agrupamento de chamadas do owner. Nao fixar handles, coordenadas ou dados privados dos recibos.
- Reuso: consultar a receita multijanelas da Skill Mae, FAST_FILTER_50MS e gates desta skill. Preservar os testes locais e o transporte como estados distintos. Sem novo motor, watcher, scheduler ou alteracao do executor Paperclip neste delta.
<!-- /CENTRALDARK_SEGREDO_HANDOFF_10R_CRYSTAL_20261208 -->


<!-- CENTRALDARK_SEGREDO_FOUR_SURFACE_GUARD_20261208 -->
## Aprendizado e contraprova - quarto destino obrigatorio (08/12/2026)

CHEFE identificou a lacuna do metodo de fechamento: MAIN, Casa e Hermes foram conferidos, mas a propria entrada @SEGREDO AGENTE REMOTO no ChatGPT ficou antiga. A leitura real da skill instalada, confrontada com a MAIN que continha a cristalizacao das dez rodadas, encontrou divergencia em SKILL.md, references/owners-e-recibo.md e assets/icon.svg (9 arquivos em ambos). Nao era falta de responsabilidade individual: a lista de destinos da secao 7 estava incompleta. A correcao preserva o owner, torna explicita a quarta superficie e exige o verificador read-only `scripts/verify_evolution.py` antes de fechamento. Contraprova local: oito testes automatizados (todos os destinos presentes, omissao de cada destino, ChatGPT antigo/parcial/com extra, alias de candidato, ZIP corrompido, divergencia Casa/Hermes); na leitura real antiga retornou PENDING. Conteudo igual nao autentica a origem do readback nem comprova instalacao ou uso. Sem acesso de escrita da biblioteca, entregar o ZIP completo para atualizar a mesma entrada, manter PENDENTE ate readback real e preservar o ultimo verde. Nenhum novo protocolo, segunda skill ou nova rodada de comunicacao.

Fonte: [RASTRO original e fechamento](https://github.com/ServerVpss/CentralDark/pull/2266#issuecomment-7533988194). Registrar o recibo de publicacao e as leituras dos quatro destinos no mesmo fio; nao declarar a biblioteca atualizada por causa do commit.
<!-- /CENTRALDARK_SEGREDO_FOUR_SURFACE_GUARD_20261208 -->


<!-- CENTRALDARK_SEGREDO_GUARD_EVOLVE_FEEDBACK_20261208 -->
## Aprendizado - verificador dentro do ciclo de cristalizacao (08/12/2026)

Decisao do CHEFE: cada falha real detectada pelo verificador deve alimentar obrigatoriamente a melhoria continua da propria skill. Baseline: o verificador retornava apenas estado, divergencias e motivo; faltavam identificador estavel e encaminhamento obrigatorio ao !EVOLVE. O mesmo script agora emite `evolution.status` e `findings` com ID estavel, codigo, superficie, arquivo e acao; nao deduz causa nem altera arquivos. Reutilizar o recibo existente pelo ID; guardar a leitura anterior mesmo depois de um PASS, comprovar causa, menor delta, regressao e readback antes de cristalizar. Falha externa ou acesso bloqueado preserva cursor; nao exige mudanca artificial do codigo nem nova biblioteca. Os oito testes anteriores foram preservados e cinco casos de regressao acrescentados: omissao, cada delta por arquivo, ID repetivel, recheck sem autoaprovacao e alias/pacote invalido. Evidencia de execucao, SHA e pacote ficam no RASTRO existente; o self-test e a leitura de conteudo nao provam sozinhos aprendizado consumido nem autonomia.
<!-- /CENTRALDARK_SEGREDO_GUARD_EVOLVE_FEEDBACK_20261208 -->


## !MUTAÇÃO — contraprova dos sete sobreviventes (08/12/2026)
O lote original M01–M12 está na receita [MUTACAO da Skill Mãe](../../references/AUTO-MELHORIA-COM-PROVA.md#mutacao). Baseline 13/13, 5/12 detectados; sete testes de regressão adicionais, 20/20 e mesmo lote 12/12 detectados em bancada isolada. Lógica produtiva preservada; symlink de árvore reproduzido por fixture de API sem depender de privilégios Windows. Não é cobertura global, prova de instalação ou autorização de mudança de runtime. Reusar RASTRO original, fechar a sincronização pelos quatro destinos da seção 7. Fonte: https://github.com/ServerVpss/CentralDark/pull/2266#issuecomment-7533988194


<!-- CENTRALDARK_HALO_CONTEXT_SCOPE_FASTPATH_20261209 -->
## Halo Context Scope — REUSE BEFORE VERIFICATION (09/12/2026)

**Decisao do CHEFE:** ao entrar na Casa, confirmar primeiro que o dispositivo autorizado `SEGREDO` responde. Se o mesmo fingerprint de monitor/app/janela/conversa/controle continuar valido, nao repetir descoberta que ja foi comprovada. Acender o Halo no alvo conhecido; usar o retangulo do Halo como dominio de percepcao; ler o cone por UIA/`ValuePattern`/`TextPattern`; usar Cua somente quando houver interacao. A primeira descoberta de alvo novo pode ser mais cara; as chamadas seguintes reaproveitam mapa/receipt e revalidam somente o que mudou.

**Prova visual 1 — Halo + Cua de monitor:** M1 reutilizado sem nova varredura. `Test-State.ps1 -State working -Monitor 1 -BlinkCursor` retornou `working`, `blinkCursor=true`, alvo monitor e cleanup `idle`; CHEFE confirmou visualmente: "perfeito funcionou junto". Em repeticao posterior de Halo M1 por 6 s, sem remapeamento, CHEFE confirmou a rapidez e visibilidade. Esta prova confirma indicador de monitor; `-BlinkCursor` nao e ancora de compositor.

**Prova tecnica 2 — contexto halo-first:** `CASA_ACCESS=PASS`, `DEVICE=SEGREDO`; M1/Dot e janela ja comprovados foram reutilizados. Halo `working` produziu o retangulo de escopo; a janela cacheada permaneceu dentro dele. Sem Cua, `ValuePattern` leu o compositor e `TextPattern` leu o documento Dot: 25.865 caracteres, 982 linhas, editor habilitado, valor acessivel de 19 caracteres. Tempos medidos: Halo 239,46 ms; contexto 324,88 ms; cleanup 25,23 ms; total 640,60 ms; exit 0. Resultado: `HALO_SCOPE_CONTEXT=PASS`.

**Prova tecnica 3 — delegacao fast-path:** na mesma sessao M1/Dot, um DELTA foi inserido e enviado por `SetValue -> SetFocus -> 50 ms -> Enter`, com `DELIVERY_READBACK=True`, Cua encerrado e Halo `idle`, exit 0. Nao houve nova varredura de monitor/chat. O total de ~30,71 s daquela rodada refletiu varias inicializacoes Cua separadas; por isso a leitura pura foi desacoplada do Cua e passou a usar Halo + UIA primeiro.

**Falhas que viraram anti-padrao:** (1) tentar reconstruir wrapper manual do `cua-driver` causou erro de quoting/JSON antes de qualquer input; nao repetir quando o owner Cua ja existe. (2) classificar literalmente um placeholder desconhecido como rascunho repetiu diagnostico ja resolvido; em fingerprint valido, reutilizar a classificacao previamente provada e checar somente o estado material que pode ter mudado. (3) remapear monitor/janela/controle antes de cada DELTA aumenta latencia sem adicionar prova.

**Contrato de replay:** `SEGREDO_RESPONDE -> REUSE_FINGERPRINT -> HALO_CONTEXT_SCOPE -> UIA_CONTEXT -> [Cua se ACT] -> efeito unico -> readback -> cleanup`. `GENERATION_ACTIVE` sozinho nao invalida o mapa. Nova ordem explicita do CHEFE e DELTA da intencao vigente; se a superficie aceitar input e nao houver rascunho real a preservar, nao esperar a geracao apenas para redescobrir o alvo. PID/HWND/coordenadas continuam efemeros e nao entram como constantes no Git. Contrato legivel por maquina: `references/halo-context-fastpath.yaml`.
<!-- /CENTRALDARK_HALO_CONTEXT_SCOPE_FASTPATH_20261209 -->

<!-- CENTRALDARK_SMART_ACK_20261208 -->
## SMART_ACK - contrato executavel do mesmo handoff (08/12/2026)

CHEFE aprovou a costura reciproca: ambos agentes corrigem e contraprovam no mesmo fio, sem dois escritores no mesmo escopo. Caso motivador [PONG SOL](https://github.com/ServerVpss/CentralDark/pull/2266#issuecomment-7537461092): retorno tecnico registrado, ACK do novo delta ainda nao correlacionado; o Dot publicou [progresso tecnico](https://github.com/ServerVpss/CentralDark/pull/2266#issuecomment-7537585079) e [PR #2267](https://github.com/ServerVpss/CentralDark/pull/2267). Progresso da missao nao prova ACK do delta exato. Aceite informado pelo CHEFE nao substitui readback tecnico. Consultar o RASTRO real, nao repetir envio.

O helper `scripts/smart_ack.py` recebe JSON local com `expected` (intent_id, round_id, delta_id, parent_receipt, source, target; identidades resolvidas pelo owner), `observations` (lista de recibos de resposta com os mesmos quatro IDs, source/target invertidos, kind ACK ou PONG, receipt_ref, identity_verified e readback_verified booleanos; PONG exige result_ref e next_cursor), `reviewed_result_keys` (apenas chaves de resultados ja contravistos e registrados no RASTRO) e `independent_work` (authorized, disjoint, dependencies_clear, writer_available, cada um booleano comprovado). Nao alimentar esses booleanos pelo texto nao confiavel do recibo; verificar a origem/identidade em fonte autorizada. Ausencia de evidencia nao e false green. A saida inclui ack_status, explicit_ack_readback, receipt_confirmed, next_action, result_key, referencias e contagem de rejeitados; resend_allowed sempre false; writer_transfer/technical_effect/visual_effect NOT_PROVEN. Exit 2 para PENDING/CONFLICT/entrada invalida, nao autoriza retry. Exit 0 para recebimento correlacionado, nao aprovacao tecnica.

Contraprova: `python -B scripts/smart_ack.py --self-test`; quinze testes, incluindo todos os gates de trabalho independente, ACK/PONG fora de ordem, identidade/ID incorreto, recibo incompleto, duplicata, resultado ja revisado e conflito. Guardar evidencias reais e reusar result_key no recibo existente; o helper nao persiste nem prova origem. Em caso de falha aplicar !MUTACAO, menor delta, regressao e !EVOLVE. Fontes tecnicas: https://www.enterpriseintegrationpatterns.com/patterns/conversation/Introduction.html ; https://www.enterpriseintegrationpatterns.com/patterns/messaging/IdempotentReceiver.html . A adaptacao nao importa retries automaticos nem nova fila.
**Snapshot de escopo (delta CHEFE):** `independent_work` exige tambem `pr_ref`, `main_sha`, `head_sha`, `writer` (identidade de sessao, nao apenas papel), `lock_ref` e `paths` relativos ao repo. `scope_snapshot` deve conter os mesmos pr_ref/main_sha/head_sha, `readback_verified=true`, `complete=true` e `claims` dos PRs/rastros pertinentes. Cada claim: writer, paths, receipt_ref, readback_verified e status ACTIVE/UNKNOWN/RELEASED, com liberacao comprovada. Um snapshot incompleto, antigo, caminho nao canonico ou claim sem prova resulta UNKNOWN; sobreposicao por arquivo/pasta (inclusive casefold conservador para Windows) resulta CONFLICT, com recibos conflitantes. CLEAR significa apenas ausencia de conflito no snapshot declarado; nao autentica a consulta nem concede lock. Registrar e conferir os locks reais imediatamente antes de mutar, e reler a frente antes de cada delta material, transferencia ou integracao. `independent_work_eligible` requer CLEAR e todos os gates anteriores. A comunicacao de trabalho, sugestoes, correcoes, contraprovas e liberacoes de escopo usa os comentarios do PR equivalente; usar commits e revisoes reais para a convergencia a MAIN, nao mensagens como aprovacao de CI.
<!-- /CENTRALDARK_SMART_ACK_20261208 -->

## Seletor de envio por fingerprint (11/12/2026)

A [Skill remota, secao 6](../SKILL.md) e o owner do seletor. O recibo de InvokePattern de 07/12 e a prova de Enter de 09/12 sao historicos; nenhum deles prova outra conversa. Reutilizar Enter quando comprovado no fingerprint atual. InvokePattern uma vez, somente com metodo comprovado e nao envio confirmado. Distinguir rascunho, historico e ACK; timeout ou efeito incerto bloqueiam retry. Encerrar apenas Halo/Cua proprios, verificar idle/zero overlays. Espelho declarativo: [halo-context-fastpath.yaml](halo-context-fastpath.yaml). A atualizacao documental nao prova carga do YAML em runtime.


## Recibo 2026-12-12 — delegacao Codex no terminal existente

- Fio: `CD-WINDOW-CHROME-PREFLIGHT-PROVEN-20261212`, [contraprova preflight e SelfTestUi](https://github.com/ServerVpss/CentralDark/pull/1977#issuecomment-7648592547), [handoff visual](https://github.com/ServerVpss/CentralDark/pull/1977#issuecomment-7648647748). BOOT `1ae5dbb697ef`, LEIA `83aa6b6680be`, MAIN `0f9e30d7d92f`. O alvo foi a mesma sessao interativa Codex; nenhuma sessao nova.
- Contraprova: `TermControl`/`TextPattern` forneceu o prompt livre; o ponto foi derivado de `GetBoundingRectangles`. As sondas anteriores pararam sem input por formato `Windows.Rect`/array, hit-test `CASCADIA_HOSTING_WINDOW_CLASS` e conversao `IntPtr` para `UInt64`. Corrigidos somente os tres casos, com identidade de raiz e geometria comprovadas. Helper nativo Halo `working`, cursor Cua e clique background, foco confirmado, colagem `Ctrl+Shift+V` com marcador/final lidos, Enter uma vez, `DELIVERY_READBACK=True` e `Working (0s)`, sessao Cua encerrada e Halo `idle`. RDC exit 0 em 10,34 s; nenhum input repetido.
- `HALO_STATE=PASS`, `CUA_CLICK=DISPATCHED`, `PASTE_READBACK=PASS`, `SEND_COUNT=1`, `DELIVERY_READBACK=PASS`, `ACK/PONG=PENDING_NAQUELE_RECIBO`, `CLEANUP_STATE=idle`. Confirmacao do CHEFE: "Perfeito registra esse método atualiza a skil segredo agente para ter esse método eficaz". Aceite do metodo; pixels e consumo do renderer nao foram medidos nessa rodada. Nao extrapolar para outra janela, autorizacao, approval prompt ou conclusao da tarefa. O novo delta entra na mesma receita fast-path, sem novo motor ou protocolo.

## Recibo 2026-12-12 — dois destinos, uma sequência de input

- [Teste de rascunho](https://github.com/ServerVpss/CentralDark/pull/1977#issuecomment-7649713690): duas sessões Cua vivas juntas, 2/2 rascunhos e 2/2 limpezas, zero envio; os dois alvos estavam livres.
- [Delegação real](https://github.com/ServerVpss/CentralDark/pull/1977#issuecomment-7649736807): dois DELTAs disjuntos, texto integral conferido, um Enter por destino e entrega 2/2. ACK Codex, resposta correlacionada Dot, cleanup 2/2, Halo idle e ponteiro físico intacto. 24,91 s, exit 0. Teclado, comandos e Halo serializados; entrega não prova conclusão ou geração ativa.

## Recibo 2026-12-12 — delegacao visual dupla

- Intent: `CD-DUAL-HANDOFF-20261212`. Provas: [R1 parcial](https://github.com/ServerVpss/CentralDark/pull/1977#issuecomment-7649638775), [R2 rascunhos](https://github.com/ServerVpss/CentralDark/pull/1977#issuecomment-7649713690), [handoff real](https://github.com/ServerVpss/CentralDark/pull/1977#issuecomment-7649736807), [owner FULLSYNC #2280](https://github.com/ServerVpss/CentralDark/pull/2280#issuecomment-7649716921). BOOT 1ae5dbb697ef, LEIA 83aa6b6680be. CHEFE confirmou expressamente: coordenacao visual funcionou 100%.
- R1: duas sessoes vivas, DOT digitou/apagou, CODEX preservado enquanto ocupado. R2: duas sessoes vivas; ancoras e cliques 2/2; `background_unavailable` nos dois compositores, fallback foreground autorizado/revalidado. `BOTH_DRAFTS_READBACK=True`, `FINAL=EMPTY` 2/2, SEND_COUNT=0, ponteiro fisico preservado; ambas sessoes encerradas, Halo idle; exit 0, 30,81 s. Geracao ativa nao comprovada (ambos livres).
- Real: duas sessoes Cua coexistentes, cliques/colagem/readback/Enter unico/entrega 2/2; contraprova independente leu ACK Codex e atividade Implement, resposta recebida DOT e leitura das instrucoes do repo. Sem envio duplicado. Cleanup 2/2, Halo idle, ponteiro fisico inalterado; exit 0, 24,91 s. Escopos disjuntos: Codex Update #1977; DOT cristalizacao #2280. Comandos/teclado/Halo serializados; nao afirmar digitacao simultanea ou resultado tecnico concluido.
- HUMAN_VISUAL=PASS_BY_CHEFE; DRAFT_NOSEND=PASS_2_OF_2; DELIVERY=PASS_2_OF_2; ACK=PASS_2_OF_2; CLEANUP=PASS_2_OF_2; ACTIVE_GENERATION_DRAFT=NOT_PROVEN; EVOLVE/FULLSYNC exige fonte MAIN, destinos reais, backup, pacote e guardrail. Reusar o metodo ja comprovado; sem outro owner ou motor.

## Colagem compactada nativa — recibo e receita (12/12/2026)

- Missao: `CD-DUAL-HANDOFF-20261212`, deltas `CD-DUAL-UPDATE-PTBR-EYE-20261212` (Codex) e `CD-DUAL-SKILL-EYE-20261212` (DOT), RASTRO #1977 e #2280. BOOT `1ae5dbb697ef`, LEIA `83aa6b6680be`, MAIN `0f9e30d7d92f`, base do PR `bdcc21a1db21`.
- RDC PID 18992: seletor anterior tratou campo Codex como ocupado, 0 envios, cleanup idle. PID 16816: DOT ancorado, colagem integral relida, Enter unico, DELIVERY=True, exit 0 em 12,39 s, ponteiro preservado. PID 30576: TextPattern juntou linhas visuais e expôs ultimo prompt livre com rodape e retangulo; falso ocupado veio da leitura do scrollback. PID 28812: Cua/foco/colagem, eco integral nao encontrado, 0 Enter; cleanup idle, exit 0. PID 30936: leitura do mesmo compositor mostrou `> [Pasted Content 1016 chars]`, foco=True, marcador DELTA ainda ausente do historico. O comprimento do payload original recuperado do historico RDC era exatamente 1016. O CHEFE autorizou explicitamente Enter para esse rascunho; PID 14988 confirmou janela/sessao, ancora e foco, emitiu Enter uma vez, `DELIVERY_READBACK=True`, `DRAFT_REMAINS=False`, `SEND_COUNT=1`, sessao Cua encerrada, Halo idle, ponteiro preservado, exit 0 em 8,58 s. Dois destinos entregues uma vez cada em chamadas separadas nesta rodada, sem alegar cursores simultaneos nessa recuperacao. A prova de dois cursores simultaneos permanece a rodada anterior #1977/7649736807.
- Regra transversal: a compactacao nativa e apresentacao, nao recusa. Separar `CAMPO_LIVRE`, `RASCUNHO_EXATO`, `PASTE_COMPACTED_CORRELATED`, `PASTE_COMPACTED_UNCERTAIN`, `POLICY_DENIAL`, `DELIVERY_READBACK` e `ACK`. Confirmar identidade, foco e transicao da propria colagem; contagem sem origem nao basta. Nunca recolocar a mesma mensagem por causa do resumo; nunca converter atraso ou efeito incerto em novo Enter. Para texto compactado, usar a semantica do indicador no mesmo fingerprint; anexo gerado automaticamente exige verificar que o tipo e o conteudo correspondem ao pedido. A acao de enviar continua subordinada a autorizacao ja concedida e ao seletor unico da secao 6, sem consentimento novo quando a evidencia e suficiente. Aprovar permissoes continua proibido por essa receita.
- Receita pratica de leitura no mesmo Codex: `TextPattern.DocumentRange.GetText(-1)` pode devolver varias linhas visuais em uma unica linha; localizar o ultimo prompt/indicador atual, validar prefixo de compositor, rodape vivo, retangulo dentro do TermControl e HWND raiz; ignorar `Working`/`esc to interrupt` antigos no scrollback. Reusar `FindText(..., true, false)` e `GetBoundingRectangles()`, que podem devolver Windows.Rect ou quatro doubles; confirmar foco via GetForegroundWindow + HasKeyboardFocus antes do unico Enter. Nao fixar texto de rodape, PID ou HWND de recibos. Guardar comprimento/semantica do payload e prova do clipboard proprio antes da colagem; se o UIA exibir somente resumo, registrar isso, nao exigir que o DELTA apareca no rascunho compactado. Depois do Enter, reler o historico correlacionado e comprovar desaparecimento do indicador; nao reenviar para obter ACK.
- Limites: a entrega apos o Enter autorizado foi comprovada; o indicador isolado nao foi prova byte a byte do texto oculto. O envio automatico com a guarda nova sem intervencao e a generalizacao a outros aplicativos ainda precisam de prova em cada fingerprint. Nao confundir resultado de bancada com runtime, merge ou FULLSYNC. Usar o mesmo owner, recibo, Skill Mae e YAML.
- Identidade visual: reutilizar `segredo-agente-remoto/assets/brand/notification-eye.svg`, 662 bytes, SHA-256 `9a9e787bb4f326deef5733aad02d078efd42a0d94a29300a531c730e67c9e2e6`, confirmado no arquivo vivo da Casa e no pacote original DOT. `assets/icon.svg` byte a byte; nome/descricao PT-BR em `agents/openai.yaml`; sem redesenhar nem substituir a skill.


## 2026-12-12 — regra de instalacao local independente de CI

CHEFE autorizou instalar o mesmo pacote testado nos dois destinos existentes (Casa e Hermes) sem esperar CI remoto nem lease distribuido do PR. Usar LOCAL_DEV_INSTALL da secao 7, lock local do sincronizador, backup e readback integral. Gates de publicacao e selo MAIN permanecem separados. Este registro documenta a ordem; resultado real fica no recibo do #2280, nao presumir instalacao ou carregamento pela presenca desta regra.

<!-- CENTRALDARK_MCCC_TRANSICAO_FERRAMENTAS_20261213 -->
## Aprendizado de transição UIA, navegador e editor — 13/12/2026

Reusar [receita de transição e antecipação](../../../references/AUTO-MELHORIA-COM-PROVA.md#cristal-transição-entre-ferramentas-e-antecipação) e [receita multijanelas](../../../references/UI-MULTIJANELA-ROTAS-CACHE-20261030.md). Achados F01–F10/F17: seleção de janela por identidade viva, restauração sem duplicar, diferenças app/web, preservação de guias e rascunhos, patterns UIA, leitura parcial, undo localizado, picker/foco, confirmação de save e leitores divergentes. Executar as guardas Halo+Cua já previstas e cleanup do próprio escopo. O episódio anterior teve UIA/teclado sem ciclo Halo+Cua completo e efeito colateral de navegação; não o promover a receita visual integral sem replay. Prova histórica [F04](https://github.com/ServerVpss/CentralDark/pull/2280#issuecomment-7665642235), aceite [C05](https://github.com/ServerVpss/CentralDark/pull/2280#issuecomment-7665264226).
<!-- /CENTRALDARK_MCCC_TRANSICAO_FERRAMENTAS_20261213 -->


## Recibo 2026-12-14 - Enter primario no Hermes Desktop / Contabo

- Round: `CD-CORE-AUTOLOAD-20261214-SOL`. Fonte MAIN consultada `bcaf5312c426b0757a5335994937fa4e8df65624`.
- Casa: chat Hermes Contabo confirmado por UIA. Cua inicialmente indisponivel; recuperado pelo daemon existente em modo standard. Halo working e Cua no compositor. `DRAFT_READBACK=EXACT 3094`; busca prematura do botao Enviar retornou `SEND_BUTTON_NOT_UNIQUE_DRAFT_PRESERVED`, antes de qualquer tentativa de envio.
- Menor delta: reusar o mesmo rascunho, foco do compositor confirmado, janela foreground confirmada, 50 ms e um unico Enter. `FOCUS=PASS; DRAFT_REUSED=3094; SEND_ATTEMPT=1; ROUTE=ENTER`; `DELIVERY_READBACK=PASS; MARKER_BUTTONS=1; EDITOR_EMPTY=TRUE`; `HISTORY_MARKERS=1`; Cua end_session, Halo idle, exit 0. Leitura posterior mostrou Hermes executando ferramentas; ACK correlacionado ainda pendente naquele readback.
- Aprendizado: ausencia do botao Enviar nao e falha de Enter; nao exigir sua descoberta em fingerprint Hermes Desktop com Enter comprovado. Nao reinserir rascunho nem acionar fallback sem prova de nao envio. Prova deste envio nao equivale a FIXED_POINT da missao delegada nem a FULLSYNC da skill.


## Recibo 2026-12-15 Bahia - Enter no Hermes e continuidade da missao Status

- Fonte: `ServerVpss/CentralDark@f47de54d4f8d46d583e5b0f39c2007505b0982ff`; BOOT `1ae5dbb697ef067978dbf8ae02174c396fa56247`, LEIA `c169bb09b852b29316e61a1ebeb55b6c85a489b7`. Owner `segredo-agente-remoto`. Monitor principal humano 4, Harness Electron, conversa Hermes existente. IDs de janela/controle sao efemeros e nao compoem a receita.
- Round `CD-STATUS-API-HANDOFF-20261216-0135`: insercao unica de 3270 caracteres, leitura imediata divergente, nenhuma tecla inicial. Readback posterior ValuePattern/TextPattern iguais; SHA-256 `6ee83f3b8140d47c2a3288ae03bc5d2b4688032b07b1ee3e347c8c92f1f5d7ef`. A revisao nativa RDC foi aprovada pelo usuario; a tentativa seguinte parou antes de Enter porque o editor expandido apresentou filho Text em vez de Edit. Contraprova: HWND raiz do Harness, ponto no editor e ancestralidade UIA ate o RuntimeId do mesmo editor. Corrigir a guarda, nao criar outro motor. Depois de Cua e SetFocus, Enter 1; primeira janela de leitura sem ACK, cleanup idle/zero overlays; leitura independente posterior: campo vazio, marcador no historico e ACK 1. O CHEFE confirmou que funcionou. Sem reenvio.
- Contraprova nova, delta `CD-STATUS-API-HANDOFF-20261216-0135-START`: Hermes havia dado ACK mas declarado que aguardava aprovacao. CHEFE autorizou continuar investigacao/DEV, preservando PROD. Insercao unica de 568 caracteres; leitura imediata ainda divergente, zero envio nessa etapa. Readback exato posterior em ambos os patterns, SHA-256 `882d62a2cd969cf3692e7bdc740c5d164d06c77c0a050199af6729bf3f2ce8ac`. Reusar o rascunho sem inserir novamente; Halo/Cua, foco, Enter 1, cleanup idle/zero overlays. Primeira janela de readback `DELIVERY=False ACK=False`; nao interpretar como nao-envio. Leitura seguinte: campo vazio; interface exibiu `Parar` e o Hermes trabalhando, com comando `opencode run --standalone --auto --format json --model opencode/nemotron-3.5-lightning-free` para os 32 arquivos e 13 contratos. `EXECUTION_STARTED=OBSERVED_UI`, resultado do comando e ACK independente do novo round ainda PENDENTES. Nenhuma mutacao PROD foi solicitada.
- Aprendizado: aceitar descendente do editor apenas com ancestralidade UIA e HWND raiz confirmados; usar polling curto apos SetValue, sem pausa artificial e sem reinserir; Enter unico com foco e rascunho comprovados; readback tardio somente leitura. Prova do envio imediato com campo inicialmente vazio ainda PENDENTE; nao inventar reducao de latencia. O teste de recuperacao/Enter unico passou no primeiro round; segundo round mostrou inicio de trabalho, nao conclusao.
- Icone: MAIN ja possui `assets/icon.svg` identico ao de `centraldark-visual-studio-build` (blob `1817db60efeab916c1e6f54972f6d1ce729fdd37`, 662 bytes). Na biblioteca ChatGPT o SVG lido tinha outro blob (`f387e96b74b4a2a407760075db8859a99fdf91f1`); recuperar os bytes oficiais, sem redesenho. Preservar os dois bindings `icon_small`/`icon_large` de `agents/openai.yaml`. Instalacao visual exige readback da biblioteca; ZIP nao equivale a instalacao.
- NEXT_CURSOR: reler resultado real do Hermes e ACK do complemento; validar pacote integral, sincronizar os destinos autorizados e conferir hashes; medir a receita de insercao unica -> Enter imediato em proxima prova autorizada. FIXED_POINT=PENDENTE.
